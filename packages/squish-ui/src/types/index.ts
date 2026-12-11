import type { ComponentPropsWithoutRef, CSSProperties, ElementType, Ref } from 'react'
import type { SquishStyleProps } from './props'

export type {
  SquishStyleProps,
  Responsive,
  Breakpoint,
  ColorToken,
  SpaceToken,
  SizeToken,
  RadiusToken,
  ShadowToken,
  FontToken,
  FontSizeToken,
  FontWeightToken,
  LineHeightToken,
  LetterSpacingToken,
  ButtonVariant,
  ButtonSize,
  TypoVariant,
  LiteralUnion,
} from './props'

/** Props injected by the Vite plugin (invisible normally, honored by Box). */
export interface SquishInternalProps {
  /** CSS custom properties for "static branches, dynamic condition" props. */
  __sqVars?: Record<string, string | number | undefined>
  /** Base style props from `sq()` factories / component recipes. */
  __sqBase?: SquishStyleProps
}

/**
 * Polymorphic props: own props + the full style-prop surface (every SquishUI
 * component is styleable) + `as`/`asChild` + the internal plugin-injected
 * props + the HTML attributes of the rendered tag (minus everything style
 * props already claim), with a typed ref.
 */
export type PolymorphicProps<
  C extends ElementType,
  Own extends object = {},
> = Own &
  SquishStyleProps &
  Partial<SquishInternalProps> &
  { as?: C; asChild?: boolean } &
  { style?: CSSProperties; className?: string; ref?: Ref<Element | undefined> } &
  Omit<
    ComponentPropsWithoutRef<C>,
    keyof Own | keyof SquishStyleProps | 'as' | 'style' | 'className' | 'ref'
  >
