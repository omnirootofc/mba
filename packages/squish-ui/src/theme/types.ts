/**
 * Theme data structures. A theme is pure data (no functions) so that the
 * Vite plugin can bundle + evaluate the user theme file at build time.
 */

export type SemanticValue = string | { light: string; dark?: string }

export interface ComponentRecipe {
  base?: Record<string, unknown>
  variants?: Record<string, Record<string, unknown>>
  sizes?: Record<string, Record<string, unknown>>
  /** Chakra-style defaults applied when variant/size are not passed. */
  defaultProps?: Record<string, string>
}

export interface Theme {
  breakpoints: Record<string, string>
  colors: Record<string, Record<string, string> | string>
  space: Record<string, string>
  sizes: Record<string, string>
  radii: Record<string, string>
  shadows: Record<string, string>
  fonts: Record<string, string>
  fontSizes: Record<string, string>
  fontWeights: Record<string, string | number>
  lineHeights: Record<string, string | number>
  letterSpacings: Record<string, string>
  semantic: Record<string, Record<string, SemanticValue>>
  components: Record<string, ComponentRecipe>
}

/** What users pass to `defineTheme` — every section is optional. */
export type ThemeInput = {
  [K in keyof Theme]?: Theme[K]
} & {
  components?: Record<string, Partial<ComponentRecipe>>
}

/** Deeply merge plain-object sections; scalars from `patch` win. */
export function mergeTheme<T>(base: T, patch: unknown): T {
  if (patch === null || patch === undefined) return base
  if (!isPlainObject(base) || !isPlainObject(patch)) return patch as T
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) }
  for (const [key, value] of Object.entries(patch as Record<string, unknown>)) {
    const current = out[key]
    out[key] = isPlainObject(current) && isPlainObject(value) ? mergeTheme(current, value) : value
  }
  return out as T
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
