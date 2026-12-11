import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { defaultTheme } from '../theme/defaultTheme'
import { emptyTheme, minimalTheme, vividTheme } from '../theme/presets'
import { getRegisteredTheme, setActiveTheme } from '../theme/runtime'
import { mergeTheme, type Theme, type ThemeInput } from '../theme/types'

/**
 * SquishUIProvider: the place where the active theme and color mode live.
 *
 * - `baseTheme` picks the foundation: 'default' | 'minimal' | 'empty' | 'vivid'
 *   (or a fully custom `ThemeInput` passed as `baseTheme` — it is merged over
 *   `defaultTheme` in that case).
 * - `theme` is a patch merged over the base; changing it re-themes everything
 *   in realtime (the runtime rewrites its `<style>` tag with the new token
 *   values — extracted CSS only references `var(--sq-…)` tokens).
 * - `colorMode` is 'light' | 'dark' | 'system' ('system' follows
 *   `prefers-color-scheme` live). The resolved mode is written to
 *   `<html data-theme="…">`, which drives the dark semantic tokens.
 *
 * The same values are switchable at runtime through hooks:
 * `useSquishTheme()` (everything) or `useColorMode()` (mode only).
 */

export type ColorMode = 'light' | 'dark' | 'system'
export type BaseThemeName = 'default' | 'minimal' | 'empty' | 'vivid'
/** Either a preset name or a custom theme merged over `defaultTheme`. */
export type BaseTheme = BaseThemeName | ThemeInput

const BASE_PRESETS: Record<BaseThemeName, ThemeInput> = {
  default: defaultTheme,
  minimal: minimalTheme,
  empty: emptyTheme,
  vivid: vividTheme,
}

function resolveBase(base: BaseTheme): ThemeInput {
  if (typeof base === 'string') {
    // The 'default' preset respects the theme registered via `defineTheme`
    // (the user's `squish.theme` module) so provider and plugin agree.
    if (base === 'default') {
      const registered = getRegisteredTheme()
      if (registered) return mergeTheme(defaultTheme, registered) as ThemeInput
    }
    return BASE_PRESETS[base]
  }
  return mergeTheme(defaultTheme, base) as ThemeInput
}

export interface SquishContextValue {
  /** The fully resolved active theme (base + patch). */
  theme: Theme
  baseTheme: BaseThemeName | ThemeInput
  setBaseTheme: (base: BaseTheme) => void
  /** Extend the active theme at runtime — merged over the base. */
  setTheme: (patch: ThemeInput) => void
  colorMode: ColorMode
  resolvedColorMode: 'light' | 'dark'
  setColorMode: (mode: ColorMode) => void
}

const SquishContext = createContext<SquishContextValue | null>(null)

const fallbackContext: SquishContextValue = {
  theme: defaultTheme,
  baseTheme: 'default',
  setBaseTheme: () => undefined,
  setTheme: () => undefined,
  colorMode: 'system',
  resolvedColorMode: 'light',
  setColorMode: () => undefined,
}

export interface SquishUIProviderProps {
  children?: ReactNode
  /** Theme patch merged over the base theme. */
  theme?: ThemeInput
  /** Built-in preset name or a custom base theme. Default `'default'`. */
  baseTheme?: BaseTheme
  /** `'light'`, `'dark'` or `'system'` (follows the OS). Default `'system'`. */
  colorMode?: ColorMode
}

export function SquishUIProvider(props: SquishUIProviderProps) {
  const { children, theme: themePatch, baseTheme: baseProp = 'default' } = props

  const [base, setBase] = useState<BaseTheme>(baseProp)
  const [extra, setExtra] = useState<ThemeInput>(themePatch ?? {})
  const [colorMode, setColorMode] = useState<ColorMode>(props.colorMode ?? 'system')
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  )

  // Controlled props win whenever the consumer changes them.
  useEffect(() => { setBase(baseProp) }, [baseProp])
  useEffect(() => { setExtra(themePatch ?? {}) }, [themePatch])
  useEffect(() => { setColorMode(props.colorMode ?? 'system') }, [props.colorMode])

  // Follow the OS color scheme live while in 'system' mode.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event: MediaQueryListEvent): void => setSystemDark(event.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  const resolvedColorMode: 'light' | 'dark' =
    colorMode === 'system' ? (systemDark ? 'dark' : 'light') : colorMode

  const theme = useMemo(
    () => mergeTheme(resolveBase(base), extra) as Theme,
    [base, extra],
  )

  // Push the active theme into the runtime: the vars <style> tag is rewritten
  // in place and every component re-themes instantly (no page reload).
  useEffect(() => { setActiveTheme(theme) }, [theme])

  // Flip `data-theme` on <html> — drives the dark semantic token overrides.
  useEffect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.setAttribute('data-theme', resolvedColorMode)
  }, [resolvedColorMode])

  const value = useMemo<SquishContextValue>(
    () => ({
      theme,
      baseTheme: base,
      setBaseTheme: setBase,
      setTheme: setExtra,
      colorMode,
      resolvedColorMode,
      setColorMode,
    }),
    [theme, base, colorMode, resolvedColorMode],
  )

  return <SquishContext.Provider value={value}>{children}</SquishContext.Provider>
}

/** Full access to the theme/color-mode context. Safe outside a provider (no-op setters). */
export function useSquishTheme(): SquishContextValue {
  return useContext(SquishContext) ?? fallbackContext
}

/** Color-mode convenience hook: current mode, resolved mode, setter. */
export function useColorMode() {
  const ctx = useSquishTheme()
  return {
    colorMode: ctx.colorMode,
    resolvedColorMode: ctx.resolvedColorMode,
    setColorMode: ctx.setColorMode,
  }
}
