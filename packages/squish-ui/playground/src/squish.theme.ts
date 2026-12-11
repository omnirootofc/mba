import { defineTheme } from 'squish-ui'

/**
 * Custom theme. Pure data — the Vite plugin bundles + evaluates this file at
 * build time for static token resolution, while `defineTheme` registers it at
 * runtime (CSS variables) even without the plugin.
 */
export const theme = defineTheme({
  colors: {
    brand: {
      '50': '#f0f9ff',
      '100': '#e0f2fe',
      '200': '#bae6fd',
      '300': '#7dd3fc',
      '400': '#38bdf8',
      '500': '#0ea5e9',
      '600': '#0284c7',
      '700': '#0369a1',
      '800': '#075985',
      '900': '#0c4a6e',
    },
  },
  semantic: {
    accent: {
      solid: { light: 'brand.600', dark: 'brand.500' },
      solidHover: { light: 'brand.700', dark: 'brand.400' },
      soft: { light: 'brand.100', dark: 'brand.900' },
      softHover: { light: 'brand.200', dark: 'brand.800' },
      contrast: { light: 'brand.800', dark: 'brand.200' },
      muted: { light: 'brand.400', dark: 'brand.400' },
    },
  },
  space: {
    '18': '72px',
  },
  radii: {
    pill: '999px',
  },
})

type SquishTheme = typeof theme

// TanStack-Router-style augmentation: no CLI, no generated files. From here
// every style prop autocompletes `brand.500`, `p="18"`, `radius="pill"`, …
// while still accepting arbitrary CSS values.
declare module 'squish-ui' {
  interface Register {
    theme: SquishTheme
  }
}
