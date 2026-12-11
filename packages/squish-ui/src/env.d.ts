// Ambient declarations for Vite's environment injection. Vite replaces
// `import.meta.env.DEV` at build time; outside Vite the field is undefined
// and the runtime falls back to NODE_ENV.
interface ImportMetaEnv {
  readonly DEV?: boolean
  readonly PROD?: boolean
  readonly MODE?: string
}

interface ImportMeta {
  readonly env?: ImportMetaEnv
}
