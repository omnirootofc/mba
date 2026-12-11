import { Box } from './Box'
import type { ElementType } from 'react'
import type { PolymorphicProps } from '../types/index'
import type { FlexDirValue, AlignValue, JustifyValue, WrapValue, SpaceToken } from '../types/props'
import type { Responsive } from '../types/props'

export interface FlexOwnProps {
  direction?: Responsive<FlexDirValue>
  align?: Responsive<AlignValue>
  justify?: Responsive<JustifyValue>
  wrap?: Responsive<WrapValue>
  gap?: Responsive<SpaceToken>
}

export type FlexProps<C extends ElementType = 'div'> = PolymorphicProps<C, FlexOwnProps>

/** Box with `display: flex` and flex shortcuts. */
export function Flex<C extends ElementType = 'div'>(props: FlexProps<C>) {
  const { direction, align, justify, wrap, gap, ...rest } = props as FlexProps<ElementType> & Record<string, unknown>
  return (
    <Box display="flex" direction={direction} align={align} justify={justify} wrap={wrap} gap={gap} {...rest} />
  )
}
