/**
 * Type registration point (TanStack Router style).
 *
 * Users augment this interface in their theme file — no CLI codegen needed:
 *
 * ```ts
 * import { defineTheme } from 'squish-ui'
 *
 * export const theme = defineTheme({ ... })
 *
 * declare module 'squish-ui' {
 *   interface Register {
 *     theme: typeof theme
 *   }
 * }
 * ```
 *
 * The core never re-declares `theme` with a concrete type, so interface
 * merging is always conflict-free. If no augmentation happens, every helper
 * below falls back to the default theme tokens.
 */
export interface Register {}

/** The user theme registered via `declare module`, or `never` when absent. */
export type CustomTheme = Register extends { theme: infer T } ? T : never

// ---------------------------------------------------------------------------
// Section accessors: intersect default tokens with user tokens so that
// autocomplete always contains the built-in scale *plus* custom tokens.
// The tuple guard keeps defaults intact when nothing was ever augmented
// (infer against `never` would otherwise swallow the built-in tokens).
// ---------------------------------------------------------------------------

type Empty = Record<never, never>

type PickSection<K extends string> =
  CustomTheme extends { [P in K]?: infer S } ? Exclude<S, undefined> : never

type UserSection<K extends string> = [PickSection<K>] extends [never] ? Empty : PickSection<K>

export type UserSpace = UserSection<'space'>
export type UserSizes = UserSection<'sizes'>
export type UserRadii = UserSection<'radii'>
export type UserShadows = UserSection<'shadows'>
export type UserFonts = UserSection<'fonts'>
export type UserFontSizes = UserSection<'fontSizes'>
export type UserFontWeights = UserSection<'fontWeights'>
export type UserLineHeights = UserSection<'lineHeights'>
export type UserLetterSpacings = UserSection<'letterSpacings'>
export type UserBreakpoints = UserSection<'breakpoints'>
export type UserColors = UserSection<'colors'>
export type UserSemantic = UserSection<'semantic'>

export type UserComponents = [PickSection<'components'>] extends [never]
  ? Empty
  : PickSection<'components'>
