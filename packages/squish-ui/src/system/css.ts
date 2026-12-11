import type { Declaration } from './resolver'

const RUNTIME_STYLE_ID = 'sq-runtime-css'

let styleEl: HTMLStyleElement | null = null
let ssrCss = ''

/**
 * Appends generated CSS to the managed runtime stylesheet. On the server the
 * rules accumulate and can be flushed via `getRuntimeCss()`.
 */
export function injectCss(css: string): void {
  if (!css) return
  if (typeof document === 'undefined') {
    ssrCss += css + '\n'
    return
  }
  if (!styleEl || !styleEl.isConnected) {
    styleEl = document.createElement('style')
    styleEl.id = RUNTIME_STYLE_ID
    document.head.appendChild(styleEl)
  }
  styleEl.appendChild(document.createTextNode(css))
}

/** CSS accumulated on the server (fallback mode); render it into <head>. */
export function getRuntimeCss(): string {
  return ssrCss
}

/** FNV-1a 32-bit hash, base36 — short, deterministic, dependency-free. */
export function stableHash(input: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(36)
}

/**
 * Emits flat CSS rules for one class from resolved declarations.
 * Base rules first, then ascending min-width media queries (mobile-first);
 * pseudo selectors are attached to the class (comma lists supported).
 */
export function declarationsToRules(
  className: string,
  decls: Declaration[],
  breakpoints: Record<string, string>,
): string {
  const groups = new Map<string, Array<[string, string]>>()
  for (const d of decls) {
    const key = `${d.bp}|${d.pseudo ?? ''}`
    const existing = groups.get(key)
    if (existing) existing.push(...d.decls)
    else groups.set(key, [...d.decls])
  }

  const rules: string[] = []
  for (const [key, list] of groups) {
    const [bp, pseudo] = key.split('|')
    const baseSelector = `.${className}`
    const selectors = pseudo
      ? pseudo
          .split(',')
          .map((p) => `${baseSelector}${p.trim()}`)
          .join(',')
      : baseSelector
    let rule = `${selectors}{${list.map(([p, v]) => `${p}:${v}`).join(';')}}`
    if (bp !== 'base') rule = `@media (min-width: ${breakpoints[bp] ?? '0px'}){${rule}}`
    rules.push(rule)
  }
  return rules.join('\n')
}

export type ClassKind = 'static' | 'dynamic'

/**
 * Kuma-UI-style naming: during development static (build-time) and dynamic
 * (runtime-generated) styles are distinguished by emoji prefixes — 🐻 for
 * statically interpreted styles, 🦄 for dynamically added ones. In production
 * all class names are prefixed with `sq` + a short content hash.
 */
export function makeClassName(hash: string, kind: ClassKind, dev: boolean): string {
  if (dev) return `${kind === 'static' ? '🐻' : '🦄'}-${hash}`
  return `sq-${hash}`
}

/**
 * Dev detection for the runtime engine. Vite replaces `import.meta.env.DEV`
 * at build/prebundle time; outside Vite we fall back to NODE_ENV.
 */
export function isDevRuntime(): boolean {
  try {
    if (import.meta.env && typeof import.meta.env.DEV === 'boolean') return import.meta.env.DEV
  } catch {
    // no import.meta.env here — fall through to process.env
  }
  const proc = (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process
  if (proc?.env?.NODE_ENV) {
    return proc.env.NODE_ENV !== 'production'
  }
  return true
}
