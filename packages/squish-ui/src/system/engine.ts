import { resolveStyleProps, type Declaration } from './resolver'
import { declarationsToRules, injectCss, isDevRuntime, makeClassName, stableHash } from './css'
import { getTheme } from '../theme/runtime'
import type { Theme } from '../theme/types'

export interface ResolvedStyles {
  classes: string[]
  css: string
}

interface MemoEntry {
  classes: string[]
  ruleByContent: string[]
}

const memo = new Map<string, MemoEntry>()
const injectedRules = new Set<string>()
const MEMO_LIMIT = 3000

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue)
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      out[key] = sortValue((value as Record<string, unknown>)[key])
    }
    return out
  }
  return value
}

function canonicalJson(value: unknown): string {
  return JSON.stringify(sortValue(value))
}

/**
 * Merges declaration groups: later prop lists override earlier ones per CSS
 * property within the same (breakpoint, pseudo) context. This is how `sq()`
 * base styles lose against instance props.
 */
function mergeDeclarations(all: Declaration[]): Declaration[] {
  const groups = new Map<string, Map<string, string>>()
  const order: Array<[string, string]> = []
  for (const d of all) {
    const key = `${d.bp}|${d.pseudo ?? ''}`
    let map = groups.get(key)
    if (!map) {
      map = new Map()
      groups.set(key, map)
      order.push([d.bp, d.pseudo ?? ''])
    }
    for (const [prop, value] of d.decls) map.set(prop, value)
  }
  return order.map(([bp, pseudo]) => ({
    bp,
    pseudo: pseudo === '' ? null : pseudo,
    decls: [...groups.get(`${bp}|${pseudo}`)!.entries()],
  }))
}

/**
 * Canonical group order: base first, then ascending breakpoints, pseudos
 * alphabetically inside each breakpoint. Keeps hashes stable regardless of
 * the order props were resolved in.
 */
function orderGroups(groups: Declaration[], breakpoints: Record<string, string>): Declaration[] {
  const bpKeys = ['base', ...Object.keys(breakpoints).filter((k) => k !== 'base')]
  const bpIndex = (bp: string) => {
    const i = bpKeys.indexOf(bp)
    return i === -1 ? bpKeys.length : i
  }
  return [...groups].sort(
    (a, b) => bpIndex(a.bp) - bpIndex(b.bp) || (a.pseudo ?? '').localeCompare(b.pseudo ?? ''),
  )
}

/**
 * Core runtime entry: resolves style prop lists (base first, instance last)
 * into ONE dynamic class per element (Chakra-style — all merged groups live
 * in a single rule) and injects the required CSS. Memoized; used both as the
 * no-plugin fallback and for dynamic props when the plugin is active.
 */
export function resolveAndInjectStyles(
  propsList: Array<object | undefined | null>,
  theme: Theme = getTheme(),
): ResolvedStyles {
  const present = propsList.filter(
    (p): p is Record<string, unknown> => Boolean(p) && Object.keys(p as object).length > 0,
  )
  if (present.length === 0) return { classes: [], css: '' }

  const key = canonicalJson(present)
  const cached = memo.get(key)
  if (cached) return { classes: cached.classes, css: cached.ruleByContent.join('\n') }

  const all: Declaration[] = []
  for (const props of present) all.push(...resolveStyleProps(props, theme))
  const merged = orderGroups(mergeDeclarations(all), theme.breakpoints)

  // Runtime-generated styles are the "dynamic" kind — 🦄 during development.
  const cls = makeClassName(stableHash(canonicalJson(merged)), 'dynamic', isDevRuntime())
  const rule = declarationsToRules(cls, merged, theme.breakpoints)
  if (!injectedRules.has(rule)) {
    injectedRules.add(rule)
    injectCss(rule)
  }

  const classes = [cls]
  const ruleByContent = [rule]
  if (memo.size < MEMO_LIMIT) memo.set(key, { classes, ruleByContent })
  return { classes, css: rule }
}
