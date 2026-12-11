import { isPlainObject } from './theme/types'
import type { Theme } from './theme/types'

export interface RecipeQuery {
  variant?: string | number | symbol
  size?: string | number | symbol
}

/**
 * Pure (theme-only) recipe resolution — shared by the runtime and the Vite
 * plugin. Component recipes come ONLY from the theme passed in (the caller
 * resolves it: `defaultTheme`, a preset or the active provider theme), so an
 * empty preset really renders bare components. IconButton inherits the
 * Button recipe when it does not define its own variants/sizes.
 */
export function recipeFromTheme(
  theme: Theme,
  component: string,
  query: RecipeQuery,
): Record<string, unknown> {
  const own = theme.components?.[component]
  const inheritsButton = component === 'IconButton'
  const fallback = inheritsButton ? theme.components?.['Button'] : undefined

  const base: Record<string, unknown> = {
    ...(fallback?.base ?? {}),
    ...(own?.base ?? {}),
  }
  const variants = {
    ...(fallback?.variants ?? {}),
    ...(own?.variants ?? {}),
  }
  const sizes = {
    ...(fallback?.sizes ?? {}),
    ...(own?.sizes ?? {}),
  }
  const defaultProps = {
    ...(fallback?.defaultProps ?? {}),
    ...(own?.defaultProps ?? {}),
  }

  const styleProps: Record<string, unknown> = { ...base }
  // Chakra-style defaults: the theme owns solid/md, components stay dumb.
  const variantKey = typeof (query.variant ?? defaultProps.variant) === 'string'
    ? (query.variant ?? defaultProps.variant) as string
    : undefined
  const sizeKey = typeof (query.size ?? defaultProps.size) === 'string'
    ? (query.size ?? defaultProps.size) as string
    : undefined
  const variant = variantKey && isPlainObject(variants[variantKey]) ? variants[variantKey] : undefined
  if (variant) Object.assign(styleProps, variant)
  const size = sizeKey && isPlainObject(sizes[sizeKey]) ? sizes[sizeKey] : undefined
  if (size) Object.assign(styleProps, size)
  return styleProps
}
