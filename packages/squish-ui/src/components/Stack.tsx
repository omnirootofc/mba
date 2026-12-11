import { Flex } from './Flex'
import type { ElementType } from 'react'
import type { FlexProps } from './Flex'
import type { SpaceToken } from '../types/props'
import type { Responsive } from '../types/props'

export interface StackOwnProps {
  gap?: Responsive<SpaceToken>
}

export type HStackProps<C extends ElementType = 'div'> = FlexProps<C> & StackOwnProps
export type VStackProps<C extends ElementType = 'div'> = FlexProps<C> & StackOwnProps

/** Horizontal stack: row direction, centered items, default gap of 2 (8px). */
export function HStack<C extends ElementType = 'div'>(props: HStackProps<C>) {
  const { gap = 2, ...rest } = props as HStackProps<ElementType> & Record<string, unknown>
  return <Flex direction="row" align="center" gap={gap} {...rest} />
}

/** Vertical stack: column direction, centered items, default gap of 2 (8px). */
export function VStack<C extends ElementType = 'div'>(props: VStackProps<C>) {
  const { gap = 2, ...rest } = props as VStackProps<ElementType> & Record<string, unknown>
  return <Flex direction="column" align="center" gap={gap} {...rest} />
}
