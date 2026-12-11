import { defaultTheme } from '../theme/defaultTheme'
import type { ComponentRecipe } from '../theme/types'
import type {
  UserBreakpoints,
  UserColors,
  UserComponents,
  UserFonts,
  UserFontSizes,
  UserFontWeights,
  UserLetterSpacings,
  UserLineHeights,
  UserRadii,
  UserSemantic,
  UserShadows,
  UserSizes,
  UserSpace,
} from '../register'

type D = typeof defaultTheme

/**
 * Autocomplete-friendly unions: token keys come first for IDE suggestions,
 * `(string & {})` keeps arbitrary CSS values valid without killing completions.
 */
export type LiteralUnion<T extends string | number | symbol> = T | (string & {})

type DottedKeys<T> = T extends string
  ? never
  : {
      [K in keyof T & string]: T[K] extends string ? K : K | `${K}.${DottedKeys<T[K]>}`
    }[keyof T & string]

// -- breakpoint / responsive -------------------------------------------------

export type Breakpoint = 'base' | keyof (D['breakpoints'] & UserBreakpoints)

export type Responsive<T> = T | { [K in Breakpoint]?: T } | T[]

// -- token unions per scale ----------------------------------------------------
// LiteralUnion keeps token keys first for IDE suggestions while still
// accepting arbitrary valid CSS values.

export type SpaceToken = LiteralUnion<keyof (D['space'] & UserSpace)> | number
export type SizeToken = LiteralUnion<keyof (D['sizes'] & UserSizes)> | number
export type RadiusToken = LiteralUnion<keyof (D['radii'] & UserRadii)> | number
export type ShadowToken = LiteralUnion<keyof (D['shadows'] & UserShadows)>
export type FontToken = LiteralUnion<keyof (D['fonts'] & UserFonts)>
export type FontSizeToken = LiteralUnion<keyof (D['fontSizes'] & UserFontSizes)> | number
export type FontWeightToken = LiteralUnion<keyof (D['fontWeights'] & UserFontWeights)> | number
export type LineHeightToken = LiteralUnion<keyof (D['lineHeights'] & UserLineHeights)> | number
export type LetterSpacingToken = LiteralUnion<keyof (D['letterSpacings'] & UserLetterSpacings)>
export type ColorToken =
  | DottedKeys<D['colors'] & UserColors>
  | DottedKeys<D['semantic'] & UserSemantic>
  | (string & {})

// -- component variant tokens ----------------------------------------------------

type Defined<T> = Exclude<T, undefined>

type ComponentDefaults = typeof defaultTheme['components'] & Record<string, ComponentRecipe>

type RecipeMap<C extends string, K extends 'variants' | 'sizes'> =
  [Defined<UserComponents extends { [P in C]?: { [Q in K]?: infer V } } ? V : never>] extends [never]
    ? NonNullable<ComponentDefaults[C][K]>
    : Defined<UserComponents extends { [P in C]?: { [Q in K]?: infer V } } ? V : never> &
        NonNullable<ComponentDefaults[C][K]>

type ButtonVariantsMap = RecipeMap<'Button', 'variants'>
type ButtonSizesMap = RecipeMap<'Button', 'sizes'>
type TypoVariantsMap = RecipeMap<'Typo', 'variants'>

export type ButtonVariant = LiteralUnion<keyof ButtonVariantsMap>
export type ButtonSize = LiteralUnion<keyof ButtonSizesMap>
export type TypoVariant = LiteralUnion<keyof TypoVariantsMap>

// -- CSS literal unions (autocomplete for common values) ---------------------------

export type DisplayValue = LiteralUnion<'block' | 'inline' | 'inline-block' | 'flex' | 'inline-flex' | 'grid' | 'inline-grid' | 'none'>
export type PositionValue = LiteralUnion<'static' | 'relative' | 'absolute' | 'fixed' | 'sticky'>
export type FlexDirValue = LiteralUnion<'row' | 'row-reverse' | 'column' | 'column-reverse'>
export type AlignValue = LiteralUnion<'stretch' | 'flex-start' | 'flex-end' | 'center' | 'baseline' | 'normal'>
export type JustifyValue = LiteralUnion<'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly'>
export type WrapValue = LiteralUnion<'nowrap' | 'wrap' | 'wrap-reverse'>
type TextAlignValue = LiteralUnion<'left' | 'center' | 'right' | 'justify' | 'start' | 'end'>
type WhiteSpaceValue = LiteralUnion<'normal' | 'nowrap' | 'pre' | 'pre-wrap' | 'pre-line'>
type OverflowValue = LiteralUnion<'visible' | 'hidden' | 'clip' | 'scroll' | 'auto'>
type CursorValue = LiteralUnion<'auto' | 'default' | 'pointer' | 'not-allowed' | 'wait' | 'text' | 'move' | 'grab' | 'grabbing' | 'crosshair' | 'progress'>
type UserSelectValue = LiteralUnion<'none' | 'auto' | 'text' | 'all' | 'contain'>
type TextTransformValue = LiteralUnion<'none' | 'uppercase' | 'lowercase' | 'capitalize'>
type TextDecorationValue = LiteralUnion<'none' | 'underline' | 'overline' | 'line-through'>
type BorderStyleValue = LiteralUnion<'none' | 'solid' | 'dashed' | 'dotted' | 'double' | 'hidden'>
type ObjectFitValue = LiteralUnion<'contain' | 'cover' | 'fill' | 'none' | 'scale-down'>
type VisibilityValue = LiteralUnion<'visible' | 'hidden' | 'collapse'>
type WordBreakValue = LiteralUnion<'normal' | 'break-all' | 'keep-all' | 'break-word'>

// -- the style props surface --------------------------------------------------------

export interface SquishStyleProps {
  // spacing
  p?: Responsive<SpaceToken>
  px?: Responsive<SpaceToken>
  py?: Responsive<SpaceToken>
  pt?: Responsive<SpaceToken>
  pr?: Responsive<SpaceToken>
  pb?: Responsive<SpaceToken>
  pl?: Responsive<SpaceToken>
  padding?: Responsive<SpaceToken>
  paddingTop?: Responsive<SpaceToken>
  paddingRight?: Responsive<SpaceToken>
  paddingBottom?: Responsive<SpaceToken>
  paddingLeft?: Responsive<SpaceToken>
  m?: Responsive<SpaceToken>
  mx?: Responsive<SpaceToken>
  my?: Responsive<SpaceToken>
  mt?: Responsive<SpaceToken>
  mr?: Responsive<SpaceToken>
  mb?: Responsive<SpaceToken>
  ml?: Responsive<SpaceToken>
  margin?: Responsive<SpaceToken>
  marginTop?: Responsive<SpaceToken>
  marginRight?: Responsive<SpaceToken>
  marginBottom?: Responsive<SpaceToken>
  marginLeft?: Responsive<SpaceToken>
  gap?: Responsive<SpaceToken>
  gapX?: Responsive<SpaceToken>
  gapY?: Responsive<SpaceToken>

  // sizing
  w?: Responsive<SizeToken>
  width?: Responsive<SizeToken>
  h?: Responsive<SizeToken>
  height?: Responsive<SizeToken>
  size?: Responsive<SizeToken>
  minW?: Responsive<SizeToken>
  minH?: Responsive<SizeToken>
  maxW?: Responsive<SizeToken>
  maxH?: Responsive<SizeToken>
  basis?: Responsive<SizeToken>
  top?: Responsive<SizeToken>
  right?: Responsive<SizeToken>
  bottom?: Responsive<SizeToken>
  left?: Responsive<SizeToken>
  inset?: Responsive<SizeToken>

  // display / flex
  display?: Responsive<DisplayValue>
  direction?: Responsive<FlexDirValue>
  flexDirection?: Responsive<FlexDirValue>
  align?: Responsive<AlignValue>
  alignItems?: Responsive<AlignValue>
  justify?: Responsive<JustifyValue>
  justifyContent?: Responsive<JustifyValue>
  wrap?: Responsive<WrapValue>
  flexWrap?: Responsive<WrapValue>
  alignContent?: Responsive<AlignValue>
  alignSelf?: Responsive<AlignValue>
  flex?: Responsive<number | (string & {})>
  grow?: Responsive<number>
  shrink?: Responsive<number>
  order?: Responsive<number>

  // position / misc layout
  pos?: Responsive<PositionValue>
  position?: Responsive<PositionValue>
  zIndex?: Responsive<number | (string & {})>
  overflow?: Responsive<OverflowValue>
  overflowX?: Responsive<OverflowValue>
  overflowY?: Responsive<OverflowValue>
  objectFit?: Responsive<ObjectFitValue>
  aspectRatio?: Responsive<number>
  visibility?: Responsive<VisibilityValue>

  // colors
  bg?: Responsive<ColorToken>
  backgroundColor?: Responsive<ColorToken>
  color?: Responsive<ColorToken>
  opacity?: Responsive<number | (string & {})>
  caretColor?: Responsive<ColorToken>
  accentColor?: Responsive<ColorToken>
  outlineColor?: Responsive<ColorToken>

  // borders
  border?: Responsive<string>
  borderWidth?: Responsive<number | (string & {})>
  borderStyle?: Responsive<BorderStyleValue>
  borderColor?: Responsive<ColorToken>
  radius?: Responsive<RadiusToken>
  borderRadius?: Responsive<RadiusToken>
  outline?: Responsive<string>
  outlineOffset?: Responsive<number | (string & {})>

  // shadows
  shadow?: Responsive<ShadowToken | (string & {})>
  boxShadow?: Responsive<ShadowToken | (string & {})>
  textShadow?: Responsive<ShadowToken | (string & {})>

  // typography
  fontSize?: Responsive<FontSizeToken>
  fontWeight?: Responsive<FontWeightToken>
  fontFamily?: Responsive<FontToken>
  lineHeight?: Responsive<LineHeightToken>
  letterSpacing?: Responsive<LetterSpacingToken>
  textAlign?: Responsive<TextAlignValue>
  textTransform?: Responsive<TextTransformValue>
  textDecoration?: Responsive<TextDecorationValue>
  whiteSpace?: Responsive<WhiteSpaceValue>
  wordBreak?: Responsive<WordBreakValue>

  // effects
  cursor?: Responsive<CursorValue>
  userSelect?: Responsive<UserSelectValue>
  pointerEvents?: Responsive<LiteralUnion<'none' | 'auto'>>
  transition?: Responsive<string>
  transform?: Responsive<string>
  filter?: Responsive<string>

  // component-level typography utils
  noOfLines?: Responsive<number>
  truncate?: boolean

  // pseudo-selector props (nested style props, extracted by the plugin)
  _hover?: SquishStyleProps
  _focus?: SquishStyleProps
  _focusVisible?: SquishStyleProps
  _focusWithin?: SquishStyleProps
  _active?: SquishStyleProps
  _visited?: SquishStyleProps
  _disabled?: SquishStyleProps
  _readOnly?: SquishStyleProps
  _checked?: SquishStyleProps
  _invalid?: SquishStyleProps
  _required?: SquishStyleProps
  _first?: SquishStyleProps
  _last?: SquishStyleProps
  _odd?: SquishStyleProps
  _even?: SquishStyleProps
  _before?: SquishStyleProps
  _after?: SquishStyleProps
  _placeholder?: SquishStyleProps
  _selection?: SquishStyleProps

  /** Escape hatch: nested style props (also extracted by the Vite plugin). */
  css?: SquishStyleProps
}
