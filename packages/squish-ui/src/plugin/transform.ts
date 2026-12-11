import { parse } from '@babel/parser'
import * as traverseModule from '@babel/traverse'
import type { Node as BabelNode, NodePath, Visitor } from '@babel/traverse'
import MagicString from 'magic-string'
import type { SourceMap } from 'magic-string'
import type { File, JSXAttribute, JSXOpeningElement, Node, ObjectExpression } from '@babel/types'
import { stylePropsMap, pseudoMap } from '../system/propsMap'
import {
  resolveStyleProps,
  resolveScalarValue,
  lookupTokenVar,
  type Declaration,
} from '../system/resolver'
import { declarationsToRules, stableHash, makeClassName } from '../system/css'
import { recipeFromTheme } from '../recipes-core'
import type { Theme } from '../theme/types'
import {
  classifyTree,
  treeHasDynamic,
  treeFullyStatic,
  treeToValue,
  treeToStaticValue,
  type ClassifiedTree,
} from './classify'

type TraverseFn = (parent: BabelNode | NodePath | null, visitor: Visitor) => void

// @babel/traverse is CJS and its ESM interop wraps it twice (namespace default
// -> module.exports -> exports.default). Resolve the callable defensively.
function resolveTraverse(): TraverseFn {
  const mod = traverseModule as unknown as Record<string, unknown>
  const candidates: unknown[] = [
    mod,
    mod.default,
    (mod.default as Record<string, unknown> | undefined)?.default,
    (mod.default as Record<string, unknown> | undefined)?.traverse,
    mod.traverse,
  ]
  for (const candidate of candidates) {
    if (typeof candidate === 'function') return candidate as TraverseFn
  }
  throw new Error('[squish-ui] unable to resolve the @babel/traverse callable')
}

const traverse: TraverseFn = resolveTraverse()

const KNOWN_COMPONENTS = new Set(['Box', 'Flex', 'HStack', 'VStack', 'Typo', 'Button', 'IconButton'])

export interface TransformResult {
  code: string
  map: SourceMap
  css: string
}

interface SqBaseInfo {
  staticProps: Record<string, unknown>
  dynamicKeys: Set<string>
}

type ExistingClassName =
  | { kind: 'static'; value: string }
  | { kind: 'expr'; src: string }

interface ElementContext {
  opening: JSXOpeningElement
  importedName: string | null
  sqBase: SqBaseInfo | undefined
}

export interface TransformOptions {
  /** Dev mode: 🐻 prefixes for static classes (Kuma-style), `sq-` otherwise. */
  dev?: boolean
}

/**
 * The core build-time transform:
 * 1. collects `sq()` declarations and their static base styles;
 * 2. walks JSX, classifies every style-prop value;
 * 3. strips provably-static props (incl. responsive objects/arrays and
 *    `_pseudo` props), compiles them to atomic classes, and keeps genuinely
 *    dynamic props for the runtime engine;
 * 4. static-branch conditionals (`cond ? 'a' : 'b'`) are expanded into CSS
 *    custom properties: the class gets `prop: var(--sq-x)`, the element gets
 *    `__sqVars={{ '--sq-x': cond ? 'a' : 'b' }}` — no CSS-in-JS at runtime.
 */
export function transformSource(
  code: string,
  id: string,
  theme: Theme,
  options: TransformOptions = {},
): TransformResult | null {
  const dev = options.dev ?? true
  const pathOnly = id.split('?')[0]
  if (pathOnly.endsWith('.d.ts')) return null
  if (!/\.(tsx|jsx|ts|js|mjs)$/.test(pathOnly)) return null
  if (!/['"]squish-ui(\/[a-z-]+)?['"]/.test(code)) return null

  const isTsLike = /\.tsx?(\?|$)/.test(pathOnly)
  const isJsxLike = /\.(tsx|jsx)(\?|$)/.test(pathOnly) || /\.m?jsx?(\?|$)/.test(pathOnly)
  const parserPlugins: Array<'typescript' | 'jsx'> = []
  if (isTsLike) parserPlugins.push('typescript')
  if (isJsxLike) parserPlugins.push('jsx')

  let ast: File
  try {
    ast = parse(code, { sourceType: 'module', plugins: parserPlugins, sourceFilename: id })
  } catch {
    return null
  }

  const ms = new MagicString(code)
  const cssParts: string[] = []
  let siteCounter = 0
  const sqBases = new Map<string, SqBaseInfo>()

  // -- resolve squish imports ---------------------------------------------------
  const squishLocals = new Map<string, string>() // local name -> imported name
  for (const stmt of ast.program.body) {
    if (
      stmt.type === 'ImportDeclaration' &&
      typeof stmt.source.value === 'string' &&
      (stmt.source.value === 'squish-ui' || stmt.source.value.startsWith('squish-ui/'))
    ) {
      for (const spec of stmt.specifiers) {
        if (spec.type === 'ImportSpecifier') {
          const imported = spec.imported.type === 'Identifier' ? spec.imported.name : String(spec.imported.value)
          squishLocals.set(spec.local.name, imported)
        }
      }
    }
  }
  const componentLocals = new Map<string, string>() // local -> component name
  for (const [local, imported] of squishLocals) {
    if (KNOWN_COMPONENTS.has(imported)) componentLocals.set(local, imported)
  }
  const sqLocal = [...squishLocals.entries()].find(([, imported]) => imported === 'sq')?.[0]

  if (componentLocals.size === 0 && !sqLocal) return null

  // -- pass 1: collect sq() declarations -----------------------------------------
  if (sqLocal) {
    traverse(ast, {
      VariableDeclarator(path) {
        const node = path.node
        if (node.id.type !== 'Identifier' || !node.init || node.init.type !== 'CallExpression') return
        const call = node.init
        if (call.callee.type !== 'Identifier' || call.callee.name !== sqLocal) return
        const stylesArg = call.arguments[1]
        if (!stylesArg || stylesArg.type !== 'ObjectExpression') return

        const info: SqBaseInfo = { staticProps: {}, dynamicKeys: new Set() }
        for (const prop of (stylesArg as ObjectExpression).properties) {
          if (prop.type !== 'ObjectProperty' || prop.computed) {
            info.dynamicKeys.add('*')
            continue
          }
          const key = objectKey(prop.key)
          if (!key) {
            info.dynamicKeys.add('*')
            continue
          }
          const tree = classifyTree(prop.value as Node, code)
          if (treeFullyStatic(tree)) info.staticProps[key] = treeToStaticValue(tree)
          else info.dynamicKeys.add(key)
        }
        sqBases.set(node.id.name, info)

        // Fully static base styles move completely to build-time CSS.
        if (Object.keys(info.staticProps).length > 0 && info.dynamicKeys.size === 0) {
          ms.overwrite(stylesArg.start ?? 0, stylesArg.end ?? 0, '{}')
        }
      },
    })
  }

  // -- pass 2: JSX elements --------------------------------------------------------
  traverse(ast, {
    JSXOpeningElement(path) {
      const nameNode = path.node.name
      if (nameNode.type !== 'JSXIdentifier') return
      const localName = nameNode.name

      const importedName = componentLocals.get(localName)
      const sqBase = sqBases.get(localName)
      if (!importedName && !sqBase) return

      const element: ElementContext = {
        opening: path.node,
        importedName: importedName ?? null,
        sqBase,
      }
      processElement(element, code, ms, theme, pathOnly, cssParts, dev, (tree) => {
        siteCounter += 1
        // Var names hash the CONDITION CONTENT (+ stable position), never the
        // module id: after an HMR update vite re-transforms the importer with
        // a `?t=` timestamp id, and an id-dependent name would produce
        // different class hashes in the JSX and in the virtual CSS module,
        // leaving conditional-style elements with classes that have no rules.
        const data = tree.type === 'leaf' ? tree.data : null
        return `--sq-${stableHash(JSON.stringify([pathOnly, path.node.start, siteCounter, data]))}`
      })
    },
  })

  if (!ms.hasChanged() && cssParts.length === 0) return null

  return {
    code: ms.toString(),
    map: ms.generateMap({ file: id, source: id, includeContent: true, hires: 'boundary' }),
    css: cssParts.join('\n'),
  }
}

// ---------------------------------------------------------------------------

function objectKey(key: Node): string | null {
  if (key.type === 'Identifier') return key.name
  if (key.type === 'StringLiteral') return key.value
  return null
}

/**
 * Builds a leaf resolver for conditional-branch values: tokens become CSS
 * var references so inline `__sqVars` expressions emit valid CSS. For props
 * without a direct def (nested in `css`/pseudo containers) fall back to
 * color-scale resolution, then to the raw value.
 */
function makeLeafResolver(attrName: string, theme: Theme) {
  const def = stylePropsMap[attrName]
  return (raw: string | number | boolean): string => {
    if (def) {
      const resolved = resolveScalarValue(def, raw, theme)
      if (resolved !== null) return resolved
      return String(raw)
    }
    if (typeof raw === 'string') {
      const varName = lookupTokenVar(theme, 'colors', raw)
      if (varName) return `var(${varName})`
    }
    return String(raw)
  }
}

function processElement(
  ctx: ElementContext,
  code: string,
  ms: MagicString,
  theme: Theme,
  fileId: string,
  cssParts: string[],
  dev: boolean,
  makeVarName: (tree: ClassifiedTree) => string,
): boolean {
  const { opening, importedName, sqBase } = ctx
  const component = importedName

  const statics: Record<string, unknown> = {}
  const varEntries: Array<[string, string]> = []
  const removals: Array<[number, number]> = []
  const recipeRemovals: Array<[number, number]> = []
  const styleRemovals: Array<[number, number]> = []
  const recipeQuery: { variant?: string; size?: string } = {}
  let recipeDynamic = false
  let typoVariant: string | undefined
  let hasAsAttr = false
  let existingClassName: ExistingClassName | null = null
  let classNameAttr: JSXAttribute | null = null

  // Props whose base (sq) counterpart is dynamic at runtime: extracting the
  // static instance value would be overridden by the later-injected runtime
  // base class, so those props are left to the runtime entirely.
  const conflictingKeys = sqBase?.dynamicKeys ?? new Set<string>()

  for (const attr of opening.attributes) {
    if (attr.type !== 'JSXAttribute') continue
    if (attr.name.type !== 'JSXIdentifier') continue
    const attrName = attr.name.name

    if (attrName === 'as') {
      hasAsAttr = true
      continue
    }
    if (attrName === 'className') {
      classNameAttr = attr as JSXAttribute
      existingClassName = readClassName(attr as JSXAttribute, code)
      continue
    }

    const isStyleProp =
      stylePropsMap[attrName] !== undefined || attrName in pseudoMap || attrName === 'css'
    const isRecipeProp =
      (component === 'Button' || component === 'IconButton') &&
      (attrName === 'variant' || attrName === 'size')
    const isTypoVariant = component === 'Typo' && attrName === 'variant'
    if (!isStyleProp && !isRecipeProp && !isTypoVariant) continue

    const valueNode = (attr as JSXAttribute).value
    let tree: ClassifiedTree
    if (valueNode === null || valueNode === undefined) {
      // JSX shorthand: <Box truncate />
      tree = { type: 'leaf', data: { kind: 'static', value: true } }
    } else if (valueNode.type === 'StringLiteral') {
      tree = { type: 'leaf', data: { kind: 'static', value: valueNode.value } }
    } else if (valueNode.type === 'JSXExpressionContainer') {
      if (valueNode.expression.type === 'JSXEmptyExpression') continue
      tree = classifyTree(valueNode.expression as Node, code)
    } else {
      continue
    }

    // Recipe props take priority: on Button/IconButton, `size` is a recipe
    // key, NOT the square `size` style prop (same for variant on Typo).
    if (isRecipeProp) {
      if (tree.type === 'leaf' && tree.data.kind === 'static' && typeof tree.data.value === 'string') {
        recipeQuery[attrName as 'variant' | 'size'] = tree.data.value
        recipeRemovals.push([attr.start ?? 0, attr.end ?? 0])
      } else {
        // A dynamic variant or size makes the recipe a runtime concern as a
        // whole: variant/size stay in the JSX for the runtime engine.
        recipeDynamic = true
      }
    } else if (isTypoVariant) {
      if (tree.type === 'leaf' && tree.data.kind === 'static' && typeof tree.data.value === 'string') {
        typoVariant = tree.data.value
        removals.push([attr.start ?? 0, attr.end ?? 0])
      }
    } else if (isStyleProp) {
      if (treeHasDynamic(tree)) continue // genuinely dynamic — stays for the runtime
      if (conflictingKeys.has(attrName) || conflictingKeys.has('*')) continue
      const value = treeToValue(tree, varEntries, makeVarName, makeLeafResolver(attrName, theme))
      if (value === null) continue
      statics[attrName] = value
      styleRemovals.push([attr.start ?? 0, attr.end ?? 0])
    }
  }

  // -- build the prop pipeline: recipe -> sq base -> instance -------------------
  // A dynamic variant/size keeps the whole recipe at runtime; instance static
  // style props are skipped as well, so the element gets a single runtime
  // class instead of competing build-time CSS.
  const instanceStatics = recipeDynamic ? {} : statics

  const propLists: Array<Record<string, unknown>> = []
  if (component === 'Button' || component === 'IconButton') {
    if (!recipeDynamic) {
      // Static recipe: variant/size from the JSX (or the theme's defaultProps
      // when absent) — the full recipe goes into build-time CSS.
      propLists.push(recipeFromTheme(theme, component, { variant: recipeQuery.variant, size: recipeQuery.size }))
    }
  } else if (component === 'Typo' && typoVariant) {
    propLists.push(recipeFromTheme(theme, 'Typo', { variant: typoVariant }))
  }
  if (sqBase && Object.keys(sqBase.staticProps).length > 0) {
    propLists.push(sqBase.staticProps)
  }
  if (Object.keys(instanceStatics).length > 0) propLists.push(instanceStatics)

  if (propLists.length === 0) return false

  const mergedProps: Record<string, unknown> = Object.assign({}, ...propLists)
  const decls = resolveStyleProps(mergedProps, theme)

  // -- one class per element (Chakra-style) --------------------------------------
  // Merge declarations per (breakpoint, pseudo), order groups canonically
  // (base first, breakpoints ascending, pseudos alphabetically) so identical
  // prop sets produce identical class hashes; the single rule carries every
  // group for the element.
  const groups = new Map<string, Array<[string, string]>>()
  for (const d of decls) {
    const key = `${d.bp}|${d.pseudo ?? ''}`
    const list = groups.get(key)
    if (list) {
      for (const [prop, value] of d.decls) {
        const index = list.findIndex(([p]) => p === prop)
        if (index >= 0) list[index] = [prop, value]
        else list.push([prop, value])
      }
    } else {
      groups.set(key, [...d.decls])
    }
  }
  const bpKeys = ['base', ...Object.keys(theme.breakpoints).filter((k) => k !== 'base')]
  const bpIndex = (bp: string) => {
    const i = bpKeys.indexOf(bp)
    return i === -1 ? bpKeys.length : i
  }
  const ordered: Declaration[] = []
  for (const [key, list] of groups) {
    const [bp, pseudo] = key.split('|')
    ordered.push({ bp, pseudo: pseudo === '' ? null : pseudo, decls: list })
  }
  ordered.sort((a, b) => bpIndex(a.bp) - bpIndex(b.bp) || (a.pseudo ?? '').localeCompare(b.pseudo ?? ''))

  const cls = makeClassName(stableHash(JSON.stringify(ordered)), 'static', dev)
  cssParts.push(declarationsToRules(cls, ordered, theme.breakpoints))
  const classes = [cls]

  const typoAs =
    component === 'Typo' && typoVariant && /^h[1-6]$/.test(typoVariant) && !hasAsAttr
      ? `as="${typoVariant}"`
      : ''

  if (classes.length === 0 && varEntries.length === 0 && !typoAs) return false

  // -- rewrite the JSX -------------------------------------------------------------
  for (const [start, end] of removals) ms.remove(start, end)
  if (!recipeDynamic) {
    // Recipe/style attrs are only stripped when the recipe stays static.
    for (const [start, end] of [...recipeRemovals, ...styleRemovals]) ms.remove(start, end)
  }

  const generated: string[] = []

  if (classes.length > 0 || existingClassName) {
    const generatedCls = classes.join(' ')
    if (!existingClassName) {
      if (generatedCls) generated.push(`className="${generatedCls}"`)
    } else if (existingClassName.kind === 'static') {
      const merged = [generatedCls, existingClassName.value].filter(Boolean).join(' ')
      generated.push(`className="${merged}"`)
      if (classNameAttr) ms.remove(classNameAttr.start ?? 0, classNameAttr.end ?? 0)
    } else {
      generated.push(
        `className={[${JSON.stringify(generatedCls)}, (${existingClassName.src}) ?? ''].filter(Boolean).join(' ')}`,
      )
      if (classNameAttr) ms.remove(classNameAttr.start ?? 0, classNameAttr.end ?? 0)
    }
  }

  if (varEntries.length > 0) {
    const entries = varEntries.map(([name, expr]) => `${JSON.stringify(name)}: ${expr}`).join(', ')
    generated.push(`__sqVars={{ ${entries} }}`)
  }

  // A fully static recipe is already in build-time CSS — suppress the runtime
  // recipe base (theme defaultProps would otherwise re-apply it). The spread
  // order inside Button/IconButton (`{...rest}` last) makes this overwrite
  // their `__sqBase={recipe}`.
  if ((component === 'Button' || component === 'IconButton') && !recipeDynamic) {
    generated.push('__sqBase={{}}')
  }

  if (typoAs) generated.push(typoAs)

  if (generated.length > 0) {
    const selfClosing = opening.selfClosing
    const insertAt = (opening.end ?? 0) - (selfClosing ? 2 : 1)
    ms.appendLeft(Math.max(insertAt, opening.name.end ?? 0), ` ${generated.join(' ')}`)
  }

  return true
}

function readClassName(attr: JSXAttribute, code: string): ExistingClassName | null {
  const value = attr.value
  if (!value) return null
  if (value.type === 'StringLiteral') return { kind: 'static', value: value.value }
  if (value.type === 'JSXExpressionContainer' && value.expression.type !== 'JSXEmptyExpression') {
    return { kind: 'expr', src: code.slice(value.expression.start ?? 0, value.expression.end ?? 0) }
  }
  return null
}
