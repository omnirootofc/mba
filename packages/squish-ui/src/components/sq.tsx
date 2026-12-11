import { Box } from './Box'
import type { ElementType } from 'react'
import type { PolymorphicProps } from '../types/index'
import type { SquishStyleProps } from '../types/props'

export interface SqComponentOwnProps extends SquishStyleProps {
  as?: ElementType
}

export type SqComponentProps<C extends ElementType> = PolymorphicProps<C, SqComponentOwnProps>

/**
 * Styled-component factory in the spirit of Kuma UI's `k.div`:
 *
 * ```tsx
 * const Card = sq('div', { p: 4, radius: 'lg', bg: 'bg.raised', shadow: 'md' })
 * <Card color="fg.muted">...</Card>
 * ```
 *
 * The Vite plugin recognizes `sq(...)` declarations, extracts static base
 * styles to build-time CSS and merges instance props on top. Without the
 * plugin the base styles are resolved by the runtime engine.
 */
export function sq<C extends ElementType = 'div'>(tag: C, styles?: SquishStyleProps) {
  const base = styles

  function SqComponent(props: SqComponentProps<C>) {
    const { as, ref, ...rest } = props as SqComponentProps<C> & { ref?: unknown } & Record<string, unknown>
    return (
      <Box
        as={(as ?? tag) as ElementType}
        __sqBase={base as Record<string, unknown> | undefined}
        ref={ref}
        {...rest}
      />
    )
  }

  SqComponent.displayName = 'SqComponent'
  return SqComponent
}
