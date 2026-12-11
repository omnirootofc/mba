import { pseudoMap, stylePropsMap, type PropDef, type ScaleName } from './propsMap'
import { isPlainObject } from '../theme/types'
import type { Theme } from '../theme/types'

/**
 * One resolved declaration group: which breakpoint, which pseudo-selector and
 * which CSS declarations. Produced identically by the runtime engine and the
 * Vite plugin.
 */
export interface Declaration {
  bp: string
  pseudo: string | null
  decls: Array<[string, string]>
}

export function breakpointOrder(theme: Theme): string[] {
  return ['base', ...Object.keys(theme.breakpoints ?? {})]
}

/** Resolves a color/scale token reference (`gray.500`, `bg.surface`, `4`) to a CSS var name. */
export function lookupTokenVar(theme: Theme, scale: ScaleName, token: string): string | null {
  if (!token) return null
  const varToken = token.replace(/\./g, '-')
  if (scale === 'colors') {
    if (colorTokenExists(theme, token)) return `--sq-colors-${varToken}`
    if (semanticTokenExists(theme, token)) return `--sq-sem-${varToken}`
    return null
  }
  const section = (theme as unknown as Record<string, unknown>)[scale]
  if (isPlainObject(section) && token in section) return `--sq-${scale}-${varToken}`
  return null
}

function colorTokenExists(theme: Theme, token: string): boolean {
  const parts = token.split('.')
  let cursor: unknown = theme.colors
  for (const part of parts) {
    if (!isPlainObject(cursor)) return false
    if (!(part in cursor)) return false
    cursor = cursor[part]
  }
  return typeof cursor === 'string' || isPlainObject(cursor)
}

function semanticTokenExists(theme: Theme, token: string): boolean {
  const parts = token.split('.')
  let cursor: unknown = theme.semantic
  for (const part of parts) {
    if (!isPlainObject(cursor)) return false
    if (!(part in cursor)) return false
    cursor = cursor[part]
  }
  return true
}

/** Resolves one scalar leaf (token -> var ref, numbers -> units, strings). */
export function resolveScalarValue(def: PropDef, leaf: unknown, theme: Theme): string | null {
  if (leaf === null || leaf === undefined || typeof leaf === 'boolean') return null

  if (typeof leaf === 'number') {
    if (def.numeric) return String(leaf)
    if (def.scale) {
      const varName = lookupTokenVar(theme, def.scale, String(leaf))
      if (varName) return `var(${varName})`
    }
    return typeof def.unit === 'string' ? `${leaf}${def.unit}` : `${leaf * 4}px`
  }

  const s = String(leaf).trim()
  if (s === '') return null

  if (def.scale) {
    // negative space token: "-2" -> calc(-1 * var(--sq-space-2))
    if (/^-\d+(?:\.\d+)?$/.test(s) && !def.numeric) {
      const varName = lookupTokenVar(theme, def.scale, s.slice(1))
      if (varName) return `calc(-1 * var(${varName}))`
      return s
    }
    const varName = lookupTokenVar(theme, def.scale, s)
    if (varName) return `var(${varName})`
  }
  return s
}

function expandValue(
  value: unknown,
  bp: string,
  pseudo: string | null,
  bps: string[],
  theme: Theme,
  cb: (leaf: unknown, bp: string, pseudo: string | null) => void,
): void {
  if (value === null || value === undefined || value === false) return

  if (Array.isArray(value)) {
    value.forEach((v, i) => expandValue(v, bps[Math.min(i + 1, bps.length - 1)], pseudo, bps, theme, cb))
    return
  }

  if (isPlainObject(value)) {
    const entries = Object.entries(value)
    if (entries.length === 0) return
    if (entries.every(([k]) => k === 'base' || k in (theme.breakpoints ?? {}))) {
      entries.forEach(([k, v]) => expandValue(v, k, pseudo, bps, theme, cb))
      return
    }
    if (entries.every(([k]) => k in pseudoMap)) {
      entries.forEach(([k, v]) => expandValue(v, bp, k, bps, theme, cb))
      return
    }
    // Mixed or unknown objects are left to the runtime (ignored here).
    return
  }

  cb(value, bp, pseudo)
}

/**
 * Resolves a flat record of style props (may include `css`, responsive
 * objects/arrays and `_pseudo` objects) into ordered CSS declarations.
 */
export function resolveStyleProps(props: Record<string, unknown>, theme: Theme): Declaration[] {
  const out: Declaration[] = []
  const bps = breakpointOrder(theme)

  const pushLeaf = (def: PropDef, leaf: unknown, bp: string, pseudo: string | null) => {
    if (def.custom) {
      const decls = def.custom(leaf, theme)
      if (decls.length > 0) out.push({ bp, pseudo, decls })
      return
    }
    const value = resolveScalarValue(def, leaf, theme)
    if (value === null) return
    out.push({ bp, pseudo, decls: def.decls.map((d) => [d, value]) })
  }

  for (const [key, raw] of Object.entries(props)) {
    if (key === 'css' && isPlainObject(raw)) {
      out.push(...resolveStyleProps(raw, theme))
      continue
    }
    // Top-level pseudo prop: `_hover={{ bg: 'x' }}` — the value is a regular
    // style-props object resolved under the pseudo selector. Nested pseudos
    // chain (`:hover:active`).
    if (key in pseudoMap && isPlainObject(raw)) {
      const inner = resolveStyleProps(raw, theme)
      for (const d of inner) {
        out.push({ bp: d.bp, pseudo: pseudoMap[key] + (d.pseudo ?? ''), decls: d.decls })
      }
      continue
    }
    const def = stylePropsMap[key]
    if (!def) continue
    expandValue(raw, 'base', null, bps, theme, (leaf, bp, pseudo) => pushLeaf(def, leaf, bp, pseudo))
  }

  return out
}
