import { mergeTheme, type ThemeInput } from './types'

/**
 * Pure factory for building a theme from scratch (or from a literal). Unlike
 * `defineTheme` it does not register anything — pass the result to
 * `<SquishUIProvider theme={...}>` or `registerTheme`.
 */
export function createTheme(input: ThemeInput = {}): ThemeInput {
  return input
}

/**
 * Deeply merge `patch` over `base` (right side wins). The idiomatic way to
 * extend a preset: `extendTheme(minimalTheme, { colors: { brand: ... } })`.
 */
export function extendTheme(base: ThemeInput, patch: ThemeInput): ThemeInput {
  return mergeTheme(base, patch) as ThemeInput
}
