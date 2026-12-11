import { getTheme } from './theme/runtime'
import { recipeFromTheme, type RecipeQuery } from './recipes-core'

/** Runtime recipe resolution (uses the registered theme). */
export function getRecipeStyles(component: string, query: RecipeQuery): Record<string, unknown> {
  return recipeFromTheme(getTheme(), component, query)
}

export { recipeFromTheme } from './recipes-core'
export type { RecipeQuery } from './recipes-core'
