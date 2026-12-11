import type { SemanticValue, Theme } from './types'
import { isPlainObject } from './types'
import { lookupTokenVar } from '../system/resolver'

const SECTION_NAMES = [
  'space',
  'sizes',
  'radii',
  'shadows',
  'fonts',
  'fontSizes',
  'fontWeights',
  'lineHeights',
  'letterSpacings',
] as const

/**
 * Turns a theme into CSS custom properties:
 *
 * - scales      -> `:root { --sq-space-4: 16px; ... }`
 * - colors      -> `:root { --sq-colors-gray-500: #6b7280; ... }`
 * - semantic    -> light values on `:root`, dark overrides on `[data-theme="dark"]`
 *
 * Extracted/runtime CSS always references these vars, so switching themes or
 * toggling `data-theme` re-themes everything without recomputing styles.
 */
export function generateThemeCss(theme: Theme): string {
  const rootVars: string[] = []
  const darkVars: string[] = []

  for (const section of SECTION_NAMES) {
    const map = (theme as unknown as Record<string, Record<string, unknown>>)[section]
    if (!isPlainObject(map)) continue
    for (const [key, value] of Object.entries(map)) {
      rootVars.push(`--sq-${section}-${key.replace(/\./g, '-')}:${String(value)}`)
    }
  }

  emitColors(theme.colors, 'colors', rootVars)

  for (const [group, tokens] of Object.entries(theme.semantic ?? {}) as Array<
    [string, Record<string, SemanticValue>]
  >) {
    if (!isPlainObject(tokens)) continue
    for (const [name, value] of Object.entries(tokens)) {
      const varName = `--sq-sem-${group}-${name.replace(/\./g, '-')}`
      if (typeof value === 'string') {
        rootVars.push(`${varName}:${resolveSemanticRef(theme, value)}`)
        continue
      }
      if (value && typeof value === 'object') {
        if (value.light !== undefined) rootVars.push(`${varName}:${resolveSemanticRef(theme, value.light)}`)
        if (value.dark !== undefined) darkVars.push(`${varName}:${resolveSemanticRef(theme, value.dark)}`)
      }
    }
  }

  const root = `:root{${rootVars.join(';')}}`
  const dark = darkVars.length > 0 ? `\n[data-theme="dark"]{${darkVars.join(';')}}` : ''
  return root + dark
}

function emitColors(colors: Theme['colors'], prefix: string, out: string[]): void {
  for (const [key, value] of Object.entries(colors ?? {})) {
    const name = `--sq-${prefix}-${key.replace(/\./g, '-')}`
    if (typeof value === 'string') {
      out.push(`${name}:${value}`)
    } else if (isPlainObject(value)) {
      const nested = value as Record<string, unknown>
      for (const [sub, subValue] of Object.entries(nested)) {
        out.push(`${name}-${sub.replace(/\./g, '-')}:${String(subValue)}`)
      }
    }
  }
}

function resolveSemanticRef(theme: Theme, ref: string): string {
  const varName = lookupTokenVar(theme, 'colors', ref)
  if (varName) return `var(${varName})`
  return ref
}
