import { Box } from './Box'
import { getRecipeStyles } from '../recipes'
import { injectCss } from '../system/css'
import type { ElementType, ReactNode } from 'react'
import type { PolymorphicProps } from '../types/index'
import type { ButtonSize, ButtonVariant } from '../types/props'

export interface ButtonOwnProps {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  isDisabled?: boolean
  /** Custom spinner node rendered while loading. */
  spinner?: ReactNode
}

export type ButtonProps<C extends ElementType = 'button'> = PolymorphicProps<C, ButtonOwnProps>

let spinnerCssInjected = false
export function ensureSpinnerCss(): void {
  if (spinnerCssInjected) return
  spinnerCssInjected = true
  injectCss('@keyframes sq-spin{to{transform:rotate(360deg)}}')
}

const spinnerStyle: React.CSSProperties = {
  display: 'inline-block',
  width: '1em',
  height: '1em',
  borderRadius: '9999px',
  border: '2px solid currentColor',
  borderRightColor: 'transparent',
  animation: 'sq-spin 600ms linear infinite',
}

export function Spinner() {
  return <span style={spinnerStyle} aria-hidden="true" />
}

/** Recipe-driven button: variants (solid/soft/outline/ghost), sizes, loading state. */
export function Button<C extends ElementType = 'button'>(props: ButtonProps<C>) {
  const {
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
  } = props as ButtonProps<ElementType> & { ref?: unknown; asChild?: boolean } & Record<string, unknown>

  // Defaults (solid/md) live in the theme recipe (`defaultProps`). The plugin
  // overwrites this base with `__sqBase={{}}` via props when the whole recipe
  // is already extracted into build-time CSS — Button stays dumb.
  const recipe = getRecipeStyles('Button', { variant, size })
  if (isLoading && !asChild) ensureSpinnerCss()

  // With asChild the spinner cannot wrap the child element; the busy state is
  // still exposed through aria-busy / disabled on the merged child.
  const content =
    isLoading && !asChild ? (
      <>
        {spinner ?? <Spinner />}
        {children}
      </>
    ) : (
      children
    )

  return (
    <Box
      asChild={asChild}
      as={(as ?? 'button') as ElementType}
      __sqBase={recipe}
      ref={ref}
      disabled={isDisabled || isLoading || undefined}
      aria-busy={isLoading || undefined}
      aria-disabled={isDisabled || undefined}
      {...rest}
    >
      {content}
    </Box>
  )
}
