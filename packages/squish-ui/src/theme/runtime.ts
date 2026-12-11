import { defaultTheme } from './defaultTheme'
import { generateThemeCss } from './vars'
import { mergeTheme, type Theme, type ThemeInput } from './types'

/**
 * Theme registration. `defineTheme` is called inside the user's theme module
 * (e.g. `src/squish.theme.ts`) and both customizes tokens *and* provides the
 * value that the app registers through `declare module` for typing.
 */
let userTheme: ThemeInput | null = null
let resolvedTheme: Theme = defaultTheme
let themeStyleEl: HTMLStyleElement | null = null

export function defineTheme<T extends ThemeInput>(input: T): T {
  registerTheme(input)
  return input
}

export function registerTheme(input: ThemeInput): void {
  userTheme = input
  resolvedTheme = mergeTheme(defaultTheme, userTheme) as Theme
  applyThemeVars()
}

/**
 * Install a fully resolved theme as the active one (no merging). Used by
 * `<SquishUIProvider>` for realtime theme switching: the `<style>` tag with
 * the theme vars is rewritten in place, and because extracted CSS references
 * `var(--sq-…)` tokens every component re-themes instantly.
 */
export function setActiveTheme(theme: Theme): void {
  resolvedTheme = theme
  applyThemeVars()
}

export function getTheme(): Theme {
  return resolvedTheme
}

/** The theme registered via `defineTheme` (the user's theme module), if any. */
export function getRegisteredTheme(): ThemeInput | null {
  return userTheme
}

/** Hook-like accessor kept intentionally cheap (no context, no subscription). */
export function useTheme(): Theme {
  return resolvedTheme
}

function applyThemeVars(): void {
  if (typeof document === 'undefined') return
  if (!themeStyleEl || !themeStyleEl.isConnected) {
    themeStyleEl = document.createElement('style')
    themeStyleEl.id = 'sq-theme-vars'
  }
  themeStyleEl.textContent = generateThemeCss(resolvedTheme)
  // Keep the tag LAST in <head>: the plugin's static vars <style> may land in
  // the document after mount, and equal-specificity `:root` declarations
  // resolve in document order — the active (runtime) theme must win.
  // appendChild on an already-attached node just moves it to the end.
  document.head.appendChild(themeStyleEl)
}

/** For SSR: render this string into <head> when not using the Vite plugin. */
export function getThemeVarsCss(): string {
  return generateThemeCss(resolvedTheme)
}
