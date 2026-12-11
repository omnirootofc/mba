import type { Plugin } from 'vite'
import { stableHash } from '../system/css'
import { defaultTheme } from '../theme/defaultTheme'
import { generateThemeCss } from '../theme/vars'
import { mergeTheme, type Theme } from '../theme/types'
import { evaluateTheme } from './theme-eval'
import { transformSource } from './transform'

export { transformSource } from './transform'
export type { TransformResult } from './transform'

export interface SquishPluginOptions {
  /**
   * Path to the theme module (relative to the Vite root). Defaults to
   * auto-detection of `src/squish.theme.{ts,tsx,js,jsx,mjs}`.
   */
  themePath?: string
  /** Set to `false` to disable build-time extraction (runtime fallback only). */
  extract?: boolean
  /**
   * Emit the evaluated theme as static CSS variables (`:root` +
   * `[data-theme="dark"]`) so the theme renders without any runtime JS.
   * Runtime registration still happens and stays authoritative.
   */
  emitThemeVars?: boolean
}

const VIRTUAL_PREFIX = 'virtual:squish-ui/css/'
const THEME_VIRTUAL = `${VIRTUAL_PREFIX}__theme.css`

/**
 * SquishUI Vite plugin.
 *
 * - parses `.tsx/.jsx/.ts/.js` with Babel (`enforce: 'pre'`, before React
 *   fast-refresh transforms);
 * - extracts static style props into atomic CSS served through per-file
 *   virtual CSS modules (full HMR, no page reload, no FOUC);
 * - expands static-branch conditionals into CSS custom properties;
 * - leaves genuinely dynamic props to the lightweight runtime engine;
 * - works with the evaluated user theme (tokens resolve to CSS variables).
 */
export function squish(options: SquishPluginOptions = {}): Plugin[] {
  const cssByModule = new Map<string, string>()
  let theme: Theme = defaultTheme
  let themeVarsCss: string | null = null
  let themeReady: Promise<void> | null = null
  let devMode = true

  const plugin: Plugin = {
    name: 'squish-ui',
    enforce: 'pre',

    configResolved(config) {
      themeReady = (async () => {
        const result = await evaluateTheme({ root: config.root, themePath: options.themePath })
        theme = mergeTheme(defaultTheme, result.theme) as Theme
        themeVarsCss = generateThemeCss(theme)
        // Kuma-style naming: 🐻 emoji prefixes only in development.
        devMode = config.mode !== 'production'
        if (result.path) {
          config.logger.info(`[squish-ui] theme loaded: ${result.path}`)
        } else {
          config.logger.info('[squish-ui] no theme module found, using defaults')
        }
      })()
    },

    resolveId(source) {
      if (source.startsWith(VIRTUAL_PREFIX)) return source
      return null
    },

    load(id) {
      if (id === THEME_VIRTUAL) return themeVarsCss ?? ''
      if (id.startsWith(VIRTUAL_PREFIX)) return cssByModule.get(id) ?? ''
      return null
    },

    async transform(code, id) {
      if (options.extract === false) return null
      if (id.startsWith(VIRTUAL_PREFIX) || id.startsWith('\0')) return null

      // Make sure the evaluated theme is available even for very early transforms.
      if (themeReady) await themeReady

      const result = transformSource(code, id, theme, { dev: devMode })
      if (!result) return null

      let extraImports = ''
      if (options.emitThemeVars !== false) {
        // Imported by every squish-transformed module; Vite deduplicates it to
        // a single CSS module, so theme variables exist even without runtime JS.
        extraImports += `\nimport ${JSON.stringify(THEME_VIRTUAL)};`
      }
      if (result.css) {
        // Content-addressed virtual module: the id is a hash of the CSS itself,
        // so a changed importer produces a NEW module URL. The browser then
        // fetches it naturally while executing the re-transformed importer —
        // no invalidation, no hotUpdate hooks, no races between the parallel
        // importer/CSS fetches, and JSX class hashes always match the served
        // CSS. Old HMR versions simply linger as extra style tags in dev;
        // in a production build every file yields exactly one module.
        const virtualId = `${VIRTUAL_PREFIX}${stableHash(result.css)}.css`
        cssByModule.set(virtualId, result.css)
        extraImports += `\nimport ${JSON.stringify(virtualId)};`
      }
      if (!extraImports) return { code: result.code, map: result.map }
      return { code: result.code + extraImports + '\n', map: result.map }
    },
  }

  return [plugin]
}
