import { Box } from './Box'
import { getRecipeStyles } from '../recipes'
import { ensureSpinnerCss, Spinner } from './Button'
import type { ElementType, ReactNode } from 'react'
import type { PolymorphicProps } from '../types/index'
import type { ButtonSize, ButtonVariant } from '../types/props'

export interface IconButtonOwnProps {
  /** Required at the type level — icon-only buttons must stay accessible. */
  'aria-label': string
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  isDisabled?: boolean
  spinner?: ReactNode
}

export type IconButtonProps<C extends ElementType = 'button'> = PolymorphicProps<
  C,
  IconButtonOwnProps
>

/** Square icon button. Inherits the Button recipe; sizes map to equal width/height. */
export function IconButton<C extends ElementType = 'button'>(props: IconButtonProps<C>) {
  const {
    'aria-label': ariaLabel,
    variant,
    size,
    isLoading,
    isDisabled,
    spinner,
    asChild,
    as,
    children,
    ref,
    ...rest
  } = props as IconButtonProps<ElementType> & { ref?: unknown; asChild?: boolean } & Record<string, unknown>

  // Same contract as Button: theme owns the defaults; the plugin suppresses
  // this base via props (`__sqBase={{}}`) when the recipe is already extracted.
  const recipe = getRecipeStyles('IconButton', { variant, size })
  if (isLoading && !asChild) ensureSpinnerCss()

  return (
    <Box
      asChild={asChild}
      as={(as ?? 'button') as ElementType}
      __sqBase={recipe}
      ref={ref}
      aria-label={ariaLabel}
      disabled={isDisabled || isLoading || undefined}
      aria-busy={isLoading || undefined}
      aria-disabled={isDisabled || undefined}
      {...rest}
    >
      {isLoading && !asChild ? (spinner ?? <Spinner />) : children}
    </Box>
  )
}
