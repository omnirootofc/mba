import type { Node } from '@babel/types'

/**
 * Classification of style-prop value expressions.
 *
 * - `static`      — fully known at build time (literals, static objects/arrays)
 * - `conditional` — both branches are static but the test is not; expanded to
 *                   a CSS custom property + inline style var (no CSS-in-JS)
 * - `dynamic`     — must stay in JS and be resolved by the runtime engine
 */
export type Classified =
  | { kind: 'static'; value: string | number | boolean }
  | { kind: 'conditional'; testSrc: string; values: Array<string | number | boolean> }
  | { kind: 'dynamic' }

export type ClassifiedTree =
  | { type: 'leaf'; data: Classified }
  | { type: 'arr'; items: ClassifiedTree[]; hasDynamic: boolean }
  | { type: 'obj'; entries: Array<[string, ClassifiedTree]>; hasDynamic: boolean }
  | { type: 'dynamic' }

function scalarClassified(value: string | number | boolean): Classified {
  return { kind: 'static', value }
}

function slice(code: string, node: Node): string {
  return code.slice(node.start ?? 0, node.end ?? 0)
}

/** Classifies a single expression node into static / conditional / dynamic. */
export function classifyExpression(node: Node, code: string): Classified {
  switch (node.type) {
    case 'StringLiteral':
    case 'NumericLiteral':
    case 'BooleanLiteral':
      return scalarClassified((node as { value: string | number | boolean }).value)

    case 'TemplateLiteral': {
      const template = node as { expressions: Node[]; quasis: Array<{ value: { cooked: string | null } }> }
      if (template.expressions.length === 0) {
        return scalarClassified(template.quasis.map((q) => q.value.cooked ?? '').join(''))
      }
      return { kind: 'dynamic' }
    }

    case 'UnaryExpression': {
      const unary = node as { operator: string; argument: Node; prefix: boolean }
      if (unary.operator === '-' && unary.argument.type === 'NumericLiteral') {
        return scalarClassified(-unary.argument.value)
      }
      return { kind: 'dynamic' }
    }

    case 'ConditionalExpression': {
      const cond = node as { test: Node; consequent: Node; alternate: Node }
      const consequent = classifyExpression(cond.consequent, code)
      const alternate = classifyExpression(cond.alternate, code)
      if (consequent.kind === 'static' && alternate.kind === 'static') {
        return { kind: 'conditional', testSrc: slice(code, cond.test), values: [consequent.value, alternate.value] }
      }
      return { kind: 'dynamic' }
    }

    case 'LogicalExpression': {
      const logic = node as { operator: string; left: Node; right: Node }
      if (logic.operator === '&&') {
        const right = classifyExpression(logic.right, code)
        if (right.kind === 'static') {
          return { kind: 'conditional', testSrc: slice(code, logic.left), values: [right.value] }
        }
      }
      return { kind: 'dynamic' }
    }

    default:
      return { kind: 'dynamic' }
  }
}

/** Classifies arbitrarily nested responsive/pseudo structures. */
export function classifyTree(node: Node, code: string): ClassifiedTree {
  const leaf = classifyExpression(node, code)
  if (leaf.kind !== 'dynamic') return { type: 'leaf', data: leaf }

  if (node.type === 'ObjectExpression') {
    const obj = node as { properties: Node[] }
    const entries: Array<[string, ClassifiedTree]> = []
    let hasDynamic = false
    for (const prop of obj.properties) {
      if (prop.type !== 'ObjectProperty' || prop.computed) {
        hasDynamic = true
        continue
      }
      const keyNode = prop.key as { type: string; name?: string; value?: string }
      const key = keyNode.type === 'Identifier' ? (keyNode.name ?? '') : String(keyNode.value ?? '')
      const valueTree = classifyTree(prop.value as Node, code)
      if (valueTree.type === 'dynamic') hasDynamic = true
      entries.push([key, valueTree])
    }
    return { type: 'obj', entries, hasDynamic }
  }

  if (node.type === 'ArrayExpression') {
    const arr = node as { elements: Array<Node | null> }
    const items: ClassifiedTree[] = []
    let hasDynamic = false
    for (const el of arr.elements) {
      if (!el) {
        hasDynamic = true
        items.push({ type: 'dynamic' })
        continue
      }
      const itemTree = classifyTree(el, code)
      if (itemTree.type === 'dynamic') hasDynamic = true
      items.push(itemTree)
    }
    return { type: 'arr', items, hasDynamic }
  }

  return { type: 'dynamic' }
}

export function treeHasDynamic(tree: ClassifiedTree): boolean {
  if (tree.type === 'dynamic') return true
  if (tree.type === 'leaf') return tree.data.kind === 'dynamic'
  if (tree.type === 'arr') return tree.hasDynamic
  return tree.hasDynamic
}

/** True when every leaf is plain static (conditionals excluded). */
export function treeFullyStatic(tree: ClassifiedTree): boolean {
  if (tree.type === 'dynamic') return false
  if (tree.type === 'leaf') return tree.data.kind === 'static'
  if (tree.type === 'arr') return tree.items.every(treeFullyStatic)
  return tree.entries.every(([, v]) => treeFullyStatic(v))
}

/**
 * Converts a static tree into a plain JS value. Conditional leaves become
 * `var(--sq-...)` references and their runtime expressions are collected
 * into `vars` for the `__sqVars` prop. `resolveLeaf` converts token values
 * inside conditional branches to their final CSS form.
 */
export function treeToValue(
  tree: ClassifiedTree,
  vars: Array<[string, string]>,
  makeVarName: (tree: ClassifiedTree) => string,
  resolveLeaf?: (value: string | number | boolean) => string,
): string | number | boolean | Record<string, unknown> | Array<unknown> | null {
  switch (tree.type) {
    case 'dynamic':
      return null
    case 'leaf': {
      const data = tree.data
      if (data.kind === 'static') return data.value
      if (data.kind === 'conditional') {
        // The name is derived from the tree itself (see the plugin callback),
        // so JSX class hashes and the CSS module always agree.
        const varName = makeVarName(tree)
        const render = (value: string | number | boolean): string =>
          JSON.stringify(resolveLeaf ? resolveLeaf(value) : value)
        const expr =
          data.values.length === 2
            ? `${data.testSrc} ? ${render(data.values[0])} : ${render(data.values[1])}`
            : `${data.testSrc} ? ${render(data.values[0])} : undefined`
        vars.push([varName, expr])
        return `var(${varName})`
      }
      return null
    }
    case 'arr':
      return tree.items.map((item) => treeToValue(item, vars, makeVarName, resolveLeaf))
    case 'obj': {
      const out: Record<string, unknown> = {}
      for (const [key, value] of tree.entries) {
        out[key] = treeToValue(value, vars, makeVarName, resolveLeaf)
      }
      return out
    }
  }
}

/** Value of a fully static tree (no vars); returns null when not fully static. */
export function treeToStaticValue(tree: ClassifiedTree): unknown {
  switch (tree.type) {
    case 'leaf':
      return tree.data.kind === 'static' ? tree.data.value : null
    case 'arr': {
      if (!tree.items.every(treeFullyStatic)) return null
      return tree.items.map((item) => treeToStaticValue(item))
    }
    case 'obj': {
      if (!tree.entries.every(([, v]) => treeFullyStatic(v))) return null
      const out: Record<string, unknown> = {}
      for (const [key, value] of tree.entries) out[key] = treeToStaticValue(value)
      return out
    }
    default:
      return null
  }
}
