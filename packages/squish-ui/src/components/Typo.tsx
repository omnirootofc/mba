import { Box } from './Box'
import { getRecipeStyles } from '../recipes'
import type { ElementType } from 'react'
import type { PolymorphicProps } from '../types/index'
import type { TypoVariant } from '../types/props'

export interface TypoOwnProps {
  variant?: TypoVariant
}

export type TypoProps<C extends ElementType = 'p'> = PolymorphicProps<C, TypoOwnProps>

/**
 * Typography component. `variant` resolves through the Typo recipe in the
 * theme (h1..h6, body, caption, label, overline). `as` stays fully
 * polymorphic; for `h1..h6` variants the matching tag is inferred unless
 * overridden. `noOfLines` / `truncate` are extracted statically by the plugin.
 */
export function Typo<C extends ElementType = 'p'>(props: TypoProps<C>) {
  const { variant, as, ...rest } = props as TypoProps<ElementType> & Record<string, unknown>

  const recipe = variant ? getRecipeStyles('Typo', { variant }) : undefined
  const inferredAs = as ?? (variant && /^h[1-6]$/.test(variant) ? variant : 'p')

  return <Box as={inferredAs as ElementType} __sqBase={recipe} {...rest} />
}
