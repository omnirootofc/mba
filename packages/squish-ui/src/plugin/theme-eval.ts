import { build } from 'esbuild'
import type { Plugin as EsbuildPlugin } from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import { isPlainObject, type ThemeInput } from '../theme/types'

const THEME_CANDIDATES = [
  'src/squish.theme.ts',
  'src/squish.theme.tsx',
  'src/squish.theme.js',
  'src/squish.theme.jsx',
  'src/squish.theme.mjs',
  'squish.theme.ts',
  'squish.theme.tsx',
  'squish.theme.js',
  'squish.theme.jsx',
  'squish.theme.mjs',
]

export interface ThemeEvalResult {
  theme: ThemeInput
  path: string | null
}

/**
 * Locates (or takes the explicitly configured) theme module, bundles it with
 * esbuild and evaluates it in-process. Imports of `@squish-ui/*` are stubbed
 * so `defineTheme` stays a pure identity function inside the sandbox.
 */
export async function evaluateTheme(options: { root: string; themePath?: string }): Promise<ThemeEvalResult> {
  const file = options.themePath
    ? path.resolve(options.root, options.themePath)
    : autoDetect(options.root)

  if (!file || !fs.existsSync(file)) return { theme: {}, path: null }

  try {
    const result = await build({
      entryPoints: [file],
      bundle: true,
      write: false,
      format: 'cjs',
      platform: 'node',
      target: 'node16',
      logLevel: 'silent',
      plugins: [stubSquishPlugin()],
    })

    const code = result.outputFiles?.[0]?.text ?? ''
    const moduleShim = { exports: {} as Record<string, unknown> }
    const requireShim = (id: string): unknown => {
      if (id === 'squish-ui' || id.startsWith('squish-ui/')) {
        return {
          defineTheme: (input: unknown) => input,
          registerTheme: () => undefined,
        }
      }
      if (id === 'react') return {}
      throw new Error(`SquishUI theme evaluation: unsupported import "${id}" in ${file}`)
    }

    new Function('module', 'exports', 'require', code)(moduleShim, moduleShim.exports, requireShim)

    const exported = moduleShim.exports
    const theme =
      (isPlainObject(exported) && isPlainObject(exported.theme) && exported.theme) ||
      (isPlainObject((exported as { default?: unknown }).default) &&
        (exported as { default: Record<string, unknown> }).default) ||
      {}

    return { theme: theme as ThemeInput, path: file }
  } catch (error) {
    // A broken theme module must not break the whole build: fall back to defaults.
    console.warn(`[squish-ui] Failed to evaluate theme at ${file}:`, error)
    return { theme: {}, path: file }
  }
}

function autoDetect(root: string): string | null {
  for (const candidate of THEME_CANDIDATES) {
    const full = path.resolve(root, candidate)
    if (fs.existsSync(full)) return full
  }
  return null
}

function stubSquishPlugin(): EsbuildPlugin {
  return {
    name: 'squish-ui-theme-stub',
    setup(buildApi) {
      buildApi.onResolve({ filter: /^squish-ui(\/.*)?$/ }, (args) => ({
        path: args.path,
        namespace: 'squish-stub',
      }))
      buildApi.onLoad({ filter: /.*/, namespace: 'squish-stub' }, () => ({
        contents: 'module.exports = { defineTheme: (t) => t, registerTheme: () => {} };',
        loader: 'js',
      }))
    },
  }
}
