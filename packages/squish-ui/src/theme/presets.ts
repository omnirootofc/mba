import type { ThemeInput } from './types'

/**
 * Built-in theme presets.
 *
 * All presets share the same *structural* scales (space, sizes, typography…)
 * and the same semantic dictionary (`bg.*`, `fg.*`, `border.*`, `accent.*`,
 * `destructive.*`). Keeping the dictionary stable is what makes runtime theme
 * switching work even in extraction mode: extracted CSS references
 * `var(--sq-sem-…)` / `var(--sq-colors-…)`, so swapping the values of the
 * active theme re-colors every component instantly.
 *
 * What differs between presets:
 * - `empty`   — no component recipes at all (components render bare);
 * - `minimal` — neutral shadcn-style palette (zinc + red) with solid,
 *               well-padded component recipes;
 * - `vivid`   — expressive violet/fuchsia theme for demos and stress-testing.
 */

/** Structural scales shared by every preset (breakpoints, spacing, type…). */
const baseScales = {
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
  space: {
    '0': '0px',
    '1': '4px',
    '2': '8px',
    '3': '12px',
    '4': '16px',
    '5': '20px',
    '6': '24px',
    '7': '28px',
    '8': '32px',
    '9': '36px',
    '10': '40px',
    '11': '44px',
    '12': '48px',
    '14': '56px',
    '16': '64px',
    '20': '80px',
    '24': '96px',
    px: '1px',
  },
  sizes: {
    '1': '4px',
    '2': '8px',
    '3': '12px',
    '4': '16px',
    '5': '20px',
    '6': '24px',
    '7': '28px',
    '8': '32px',
    '9': '36px',
    '10': '40px',
    '12': '48px',
    '14': '56px',
    '16': '64px',
    '20': '80px',
    '24': '96px',
    '32': '128px',
    '40': '160px',
    full: '100%',
    'min-content': 'min-content',
    'max-content': 'max-content',
    'fit-content': 'fit-content',
  },
  radii: {
    none: '0px',
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    '2xl': '24px',
    '3xl': '32px',
    full: '9999px',
  },
  shadows: {
    none: 'none',
    xs: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    sm: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
    inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)',
    ring: '0 0 0 3px var(--sq-sem-accent-soft)',
  },
  fonts: {
    sans: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    serif: "ui-serif, Georgia, Cambria, 'Times New Roman', Times, serif",
    mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace",
  },
  fontSizes: {
    xs: '12px',
    sm: '14px',
    md: '16px',
    lg: '18px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '30px',
    '4xl': '36px',
    '5xl': '48px',
    '6xl': '60px',
  },
  fontWeights: {
    hairline: '100',
    thin: '200',
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
    black: '900',
  },
  lineHeights: {
    none: '1',
    shorter: '1.25',
    short: '1.375',
    base: '1.5',
    tall: '1.75',
    taller: '2',
  },
  letterSpacings: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0em',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em',
  },
} satisfies ThemeInput

/**
 * The semantic dictionary every preset must implement. Values are token
 * references resolved against each preset's `colors`. Keeping names stable is
 * the contract that makes runtime theme switching possible.
 */
const neutralSemantic = {
  bg: {
    surface: { light: 'gray.50', dark: 'gray.900' },
    raised: { light: 'white', dark: 'gray.800' },
    subtle: { light: 'gray.100', dark: 'gray.800' },
  },
  fg: {
    primary: { light: 'gray.900', dark: 'gray.50' },
    muted: { light: 'gray.600', dark: 'gray.400' },
    subtle: { light: 'gray.400', dark: 'gray.500' },
    onAccent: { light: 'white', dark: 'white' },
  },
  border: {
    subtle: { light: 'gray.200', dark: 'gray.700' },
    strong: { light: 'gray.400', dark: 'gray.500' },
  },
  accent: {
    solid: { light: 'gray.700', dark: 'gray.300' },
    solidHover: { light: 'gray.800', dark: 'gray.200' },
    soft: { light: 'gray.100', dark: 'gray.800' },
    softHover: { light: 'gray.200', dark: 'gray.700' },
    contrast: { light: 'gray.800', dark: 'gray.200' },
    muted: { light: 'gray.300', dark: 'gray.600' },
  },
  destructive: {
    solid: { light: 'red.600', dark: 'red.500' },
    soft: { light: 'red.100', dark: 'red.900' },
    contrast: { light: 'red.700', dark: 'red.300' },
  },
} satisfies ThemeInput['semantic']

/**
 * Empty theme: structural scales + a neutral semantic dictionary, but **no**
 * component recipes. Components render bare — a starting point for building
 * a design system from scratch.
 */
export const emptyTheme = {
  ...baseScales,
  colors: {
    white: '#ffffff',
    black: '#000000',
    transparent: 'transparent',
    gray: {
      '50': '#f9fafb',
      '100': '#f3f4f6',
      '200': '#e5e7eb',
      '300': '#d1d5db',
      '400': '#9ca3af',
      '500': '#6b7280',
      '600': '#4b5563',
      '700': '#374151',
      '800': '#1f2937',
      '900': '#111827',
      '950': '#030712',
    },
    red: {
      '50': '#fef2f2',
      '100': '#fee2e2',
      '200': '#fecaca',
      '300': '#fca5a5',
      '400': '#f87171',
      '500': '#ef4444',
      '600': '#dc2626',
      '700': '#b91c1c',
      '800': '#991b1b',
      '900': '#7f1d1d',
      '950': '#450a0a',
    },
  },
  semantic: neutralSemantic,
  components: {},
} satisfies ThemeInput

/** Tailwind "zinc" scale — the neutral palette used by shadcn/ui. */
const zinc = {
  '50': '#fafafa',
  '100': '#f4f4f5',
  '200': '#e4e4e7',
  '300': '#d4d4d8',
  '400': '#a1a1aa',
  '500': '#71717a',
  '600': '#52525b',
  '700': '#3f3f46',
  '800': '#27272a',
  '900': '#18181b',
  '950': '#09090b',
} as const

/** Tailwind "red" scale — shadcn's destructive color. */
const red = {
  '50': '#fef2f2',
  '100': '#fee2e2',
  '200': '#fecaca',
  '300': '#fca5a5',
  '400': '#f87171',
  '500': '#ef4444',
  '600': '#dc2626',
  '700': '#b91c1c',
  '800': '#991b1b',
  '900': '#7f1d1d',
  '950': '#450a0a',
} as const

/** shadcn-style light/dark mapping expressed through our semantic groups. */
const shadcnSemantic = {
  bg: {
    surface: { light: 'zinc.50', dark: 'zinc.950' },
    raised: { light: 'white', dark: 'zinc.900' },
    subtle: { light: 'zinc.100', dark: 'zinc.800' },
  },
  fg: {
    primary: { light: 'zinc.950', dark: 'zinc.50' },
    muted: { light: 'zinc.500', dark: 'zinc.400' },
    subtle: { light: 'zinc.400', dark: 'zinc.600' },
    onAccent: { light: 'zinc.50', dark: 'zinc.950' },
  },
  border: {
    subtle: { light: 'zinc.200', dark: 'zinc.800' },
    strong: { light: 'zinc.300', dark: 'zinc.600' },
  },
  accent: {
    solid: { light: 'zinc.900', dark: 'zinc.50' },
    solidHover: { light: 'zinc.800', dark: 'zinc.200' },
    soft: { light: 'zinc.100', dark: 'zinc.800' },
    softHover: { light: 'zinc.200', dark: 'zinc.700' },
    contrast: { light: 'zinc.950', dark: 'zinc.50' },
    muted: { light: 'zinc.300', dark: 'zinc.700' },
  },
  destructive: {
    solid: { light: 'red.600', dark: 'red.500' },
    soft: { light: 'red.100', dark: 'red.950' },
    contrast: { light: 'red.700', dark: 'red.300' },
  },
} satisfies ThemeInput['semantic']

/**
 * Minimal theme: shadcn-style neutral palette (zinc + red) and **real**
 * component recipes — buttons with proper padding, hover, focus ring and
 * disabled states, headings with rhythm. A sane, quiet starting point that
 * does not look unfinished.
 */
export const minimalTheme = {
  ...baseScales,
  colors: {
    white: '#ffffff',
    black: '#000000',
    transparent: 'transparent',
    zinc: { ...zinc },
    red: { ...red },
  },
  semantic: shadcnSemantic,
  components: {
    Button: {
      defaultProps: { variant: 'solid', size: 'md' },
      base: {
        display: 'inline-flex',
        align: 'center',
        justify: 'center',
        gap: '2',
        radius: 'md',
        fontWeight: 'medium',
        fontFamily: 'sans',
        lineHeight: 'none',
        whiteSpace: 'nowrap',
        cursor: 'pointer',
        transition: 'background-color 150ms ease, color 150ms ease, box-shadow 150ms ease, border-color 150ms ease',
        outline: 'none',
        border: 'none',
        _focusVisible: { shadow: 'ring' },
        _disabled: { opacity: '0.5', cursor: 'not-allowed' },
      },
      variants: {
        solid: {
          bg: 'accent.solid',
          color: 'fg.onAccent',
          _hover: { bg: 'accent.solidHover' },
        },
        soft: {
          bg: 'accent.soft',
          color: 'accent.contrast',
          _hover: { bg: 'accent.softHover' },
        },
        outline: {
          bg: 'transparent',
          color: 'accent.contrast',
          border: '1px solid',
          borderColor: 'border.subtle',
          _hover: { bg: 'accent.soft' },
        },
        ghost: {
          bg: 'transparent',
          color: 'fg.primary',
          _hover: { bg: 'bg.subtle' },
        },
        destructive: {
          bg: 'destructive.solid',
          color: 'white',
          _hover: { bg: 'destructive.contrast' },
        },
      },
      sizes: {
        sm: { h: '8', px: '3', fontSize: 'sm' },
        md: { h: '10', px: '4', fontSize: 'md' },
        lg: { h: '12', px: '6', fontSize: 'lg' },
      },
    },
    IconButton: {
      defaultProps: { variant: 'solid', size: 'md' },
      base: {
        display: 'inline-flex',
        align: 'center',
        justify: 'center',
        radius: 'md',
        cursor: 'pointer',
        outline: 'none',
        border: 'none',
        transition: 'background-color 150ms ease, color 150ms ease, box-shadow 150ms ease',
        _focusVisible: { shadow: 'ring' },
        _disabled: { opacity: '0.5', cursor: 'not-allowed' },
      },
      sizes: {
        sm: { size: '8', fontSize: 'sm' },
        md: { size: '10', fontSize: 'md' },
        lg: { size: '12', fontSize: 'lg' },
      },
    },
    Typo: {
      variants: {
        h1: { fontSize: '4xl', fontWeight: 'bold', lineHeight: 'shorter', letterSpacing: 'tight' },
        h2: { fontSize: '3xl', fontWeight: 'bold', lineHeight: 'shorter', letterSpacing: 'tight' },
        h3: { fontSize: '2xl', fontWeight: 'semibold', lineHeight: 'short' },
        h4: { fontSize: 'xl', fontWeight: 'semibold', lineHeight: 'short' },
        h5: { fontSize: 'lg', fontWeight: 'semibold', lineHeight: 'base' },
        h6: { fontSize: 'md', fontWeight: 'semibold', lineHeight: 'base' },
        body: { fontSize: 'md', fontWeight: 'normal', lineHeight: 'base', color: 'fg.primary' },
        caption: { fontSize: 'sm', fontWeight: 'normal', lineHeight: 'base', color: 'fg.muted' },
        label: { fontSize: 'sm', fontWeight: 'medium', lineHeight: 'base' },
        overline: { fontSize: 'xs', fontWeight: 'semibold', lineHeight: 'base', letterSpacing: 'wide', textTransform: 'uppercase', color: 'fg.muted' },
      },
    },
  },
} satisfies ThemeInput

/** Tailwind "violet" scale — the accent of the vivid demo theme. */
const violet = {
  '50': '#f5f3ff',
  '100': '#ede9fe',
  '200': '#ddd6fe',
  '300': '#c4b5fd',
  '400': '#a78bfa',
  '500': '#8b5cf6',
  '600': '#7c3aed',
  '700': '#6d28d9',
  '800': '#5b21b6',
  '900': '#4c1d95',
  '950': '#2e1065',
} as const

/** Tailwind "fuchsia" scale — secondary accent of the vivid theme. */
const fuchsia = {
  '50': '#fdf4ff',
  '100': '#fae8ff',
  '200': '#f5d0fe',
  '300': '#f0abfc',
  '400': '#e879f9',
  '500': '#d946ef',
  '600': '#c026d3',
  '700': '#a21caf',
  '800': '#86198f',
  '900': '#701a75',
  '950': '#4a044e',
} as const

/**
 * Vivid theme: an expressive violet/fuchsia demo theme — larger radii,
 * stronger shadows, gradient-ready accent scale. Useful for visually
 * stress-testing theme switching and dark mode.
 */
export const vividTheme = {
  ...baseScales,
  radii: { ...baseScales.radii, md: '10px', lg: '14px', xl: '20px' },
  colors: {
    white: '#ffffff',
    black: '#0a0412',
    transparent: 'transparent',
    violet: { ...violet },
    fuchsia: { ...fuchsia },
    zinc: { ...zinc },
    red: { ...red },
  },
  semantic: {
    bg: {
      surface: { light: 'violet.50', dark: '#0b0616' },
      raised: { light: 'white', dark: '#150a26' },
      subtle: { light: 'violet.100', dark: '#1e1033' },
    },
    fg: {
      primary: { light: 'violet.950', dark: 'violet.100' },
      muted: { light: 'violet.700', dark: 'violet.300' },
      subtle: { light: 'violet.400', dark: 'violet.500' },
      onAccent: { light: 'white', dark: 'white' },
    },
    border: {
      subtle: { light: 'violet.200', dark: '#2a1650' },
      strong: { light: 'violet.400', dark: 'violet.500' },
    },
    accent: {
      solid: { light: 'violet.600', dark: 'violet.500' },
      solidHover: { light: 'violet.700', dark: 'violet.400' },
      soft: { light: 'violet.100', dark: 'violet.900' },
      softHover: { light: 'violet.200', dark: 'violet.800' },
      contrast: { light: 'violet.800', dark: 'violet.200' },
      muted: { light: 'fuchsia.400', dark: 'fuchsia.500' },
    },
    destructive: {
      solid: { light: 'red.600', dark: 'red.500' },
      soft: { light: 'red.100', dark: 'red.950' },
      contrast: { light: 'red.700', dark: 'red.300' },
    },
  } satisfies ThemeInput['semantic'],
  components: {
    Button: {
      defaultProps: { variant: 'solid', size: 'md' },
      base: {
        display: 'inline-flex',
        align: 'center',
        justify: 'center',
        gap: '2',
        radius: 'lg',
        fontWeight: 'semibold',
        fontFamily: 'sans',
        lineHeight: 'none',
        whiteSpace: 'nowrap',
        cursor: 'pointer',
        transition: 'background-color 150ms ease, color 150ms ease, box-shadow 150ms ease, transform 150ms ease',
        outline: 'none',
        border: 'none',
        _focusVisible: { shadow: 'ring' },
        _disabled: { opacity: '0.5', cursor: 'not-allowed' },
        _active: { transform: 'scale(0.97)' },
      },
      variants: {
        solid: {
          bg: 'accent.solid',
          color: 'fg.onAccent',
          shadow: 'md',
          _hover: { bg: 'accent.solidHover', shadow: 'lg' },
        },
        soft: {
          bg: 'accent.soft',
          color: 'accent.contrast',
          _hover: { bg: 'accent.softHover' },
        },
        outline: {
          bg: 'transparent',
          color: 'accent.contrast',
          border: '1px solid',
          borderColor: 'accent.muted',
          _hover: { bg: 'accent.soft' },
        },
        ghost: {
          bg: 'transparent',
          color: 'fg.primary',
          _hover: { bg: 'bg.subtle' },
        },
        destructive: {
          bg: 'destructive.solid',
          color: 'white',
          shadow: 'md',
          _hover: { bg: 'destructive.contrast' },
        },
      },
      sizes: {
        sm: { h: '8', px: '3', fontSize: 'sm' },
        md: { h: '10', px: '4', fontSize: 'md' },
        lg: { h: '12', px: '6', fontSize: 'lg' },
      },
    },
    IconButton: {
      defaultProps: { variant: 'solid', size: 'md' },
      base: {
        display: 'inline-flex',
        align: 'center',
        justify: 'center',
        radius: 'lg',
        cursor: 'pointer',
        outline: 'none',
        border: 'none',
        transition: 'background-color 150ms ease, color 150ms ease, box-shadow 150ms ease, transform 150ms ease',
        _focusVisible: { shadow: 'ring' },
        _disabled: { opacity: '0.5', cursor: 'not-allowed' },
        _active: { transform: 'scale(0.94)' },
      },
      sizes: {
        sm: { size: '8', fontSize: 'sm' },
        md: { size: '10', fontSize: 'md' },
        lg: { size: '12', fontSize: 'lg' },
      },
    },
    Typo: {
      variants: {
        h1: { fontSize: '5xl', fontWeight: 'black', lineHeight: 'shorter', letterSpacing: 'tighter' },
        h2: { fontSize: '4xl', fontWeight: 'extrabold', lineHeight: 'shorter', letterSpacing: 'tight' },
        h3: { fontSize: '3xl', fontWeight: 'bold', lineHeight: 'short' },
        h4: { fontSize: 'xl', fontWeight: 'semibold', lineHeight: 'short' },
        h5: { fontSize: 'lg', fontWeight: 'semibold', lineHeight: 'base' },
        h6: { fontSize: 'md', fontWeight: 'semibold', lineHeight: 'base' },
        body: { fontSize: 'md', fontWeight: 'normal', lineHeight: 'base', color: 'fg.primary' },
        caption: { fontSize: 'sm', fontWeight: 'normal', lineHeight: 'base', color: 'fg.muted' },
        label: { fontSize: 'sm', fontWeight: 'medium', lineHeight: 'base' },
        overline: { fontSize: 'xs', fontWeight: 'bold', lineHeight: 'base', letterSpacing: 'widest', textTransform: 'uppercase', color: 'accent.contrast' },
      },
    },
  },
} satisfies ThemeInput
