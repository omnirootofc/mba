import { stylePropKeys } from '../system/propsMap'
import { resolveAndInjectStyles } from '../system/engine'
import { isValidElement, type CSSProperties, type ElementType, type ReactElement, type ReactNode } from 'react'
import type { PolymorphicProps, SquishInternalProps } from '../types/index'
import type { SquishStyleProps } from '../types/props'
import { joinClasses, renderAsChild } from '../utils'

export interface BoxOwnProps extends SquishStyleProps, SquishInternalProps {}

export type BoxProps<C extends ElementType = 'div'> = PolymorphicProps<C, BoxOwnProps>

/**
 * The fundamental component: every style prop, responsive object/array syntax,
 * pseudo-selector props, the polymorphic `as` prop and `asChild` (styles are
 * merged onto the child element instead of rendering a wrapper). When the
 * Vite plugin is active it pre-extracts static props into build-time CSS;
 * whatever reaches Box here is resolved by the lightweight runtime engine.
 */
export function Box<C extends ElementType = 'div'>(props: BoxProps<C>) {
  const {
    as,
    asChild,
    className,
    style,
    css: cssProp,
    __sqVars,
    __sqBase,
    __sqRecipe,
    ref,
    children,
    ...rest
  } = props as BoxProps<ElementType> & {
    ref?: unknown
    asChild?: boolean
    children?: ReactNode
  } & Record<string, unknown>

  const Tag = (as ?? 'div') as ElementType

  const styleProps: Record<string, unknown> = {}
  const htmlProps: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(rest as Record<string, unknown>)) {
    if (stylePropKeys.has(key)) styleProps[key] = value
    else htmlProps[key] = value
  }
  if (cssProp) styleProps.css = cssProp

  const { classes } = resolveAndInjectStyles([__sqBase, styleProps])

  const slotClassName = joinClasses(classes, className as string | undefined)
  const slotStyle = (
    __sqVars
      ? { ...__sqVars, ...((style ?? {}) as Record<string, unknown>) }
      : style
  ) as CSSProperties | undefined

  if (asChild && isValidElement(children)) {
    return renderAsChild(children as ReactElement<Record<string, unknown>>, {
      className: slotClassName || undefined,
      style: slotStyle,
      ref,
      ...htmlProps,
    })
  }

  return (
    <Tag ref={ref} className={slotClassName} style={slotStyle} {...htmlProps}>
      {children}
    </Tag>
  )
}
