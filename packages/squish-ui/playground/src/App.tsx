import { useState } from 'react'
import {
  Box, Flex, HStack, VStack, Typo, Button, IconButton, sq,
  SquishUIProvider, useSquishTheme,
  type BaseThemeName, type ColorMode, type ThemeInput,
} from 'squish-ui'

/**
 * sq() factory — static base styles here are compiled to build-time CSS by
 * the plugin and rewritten to `sq('div', {})`; instance props merge on top.
 */
const Card = sq('div', {
  p: 4,
  radius: 'lg',
  bg: 'bg.raised',
  shadow: 'md',
  border: '1px solid var(--sq-sem-border-subtle)',
})

/** A self-contained brand patch — works with any base theme (it brings its own colors). */
const brandPatch: ThemeInput = {
  colors: {
    brand: {
      '50': '#fdf2f8',
      '100': '#fce7f3',
      '200': '#fbcfe8',
      '300': '#f9a8d4',
      '400': '#f472b6',
      '500': '#ec4899',
      '600': '#db2777',
      '700': '#be185d',
      '800': '#9d174d',
      '900': '#831843',
      '950': '#500724',
    },
  },
  semantic: {
    accent: {
      solid: { light: 'brand.600', dark: 'brand.400' },
      solidHover: { light: 'brand.700', dark: 'brand.300' },
      soft: { light: 'brand.100', dark: 'brand.950' },
      softHover: { light: 'brand.200', dark: 'brand.900' },
      contrast: { light: 'brand.700', dark: 'brand.200' },
      muted: { light: 'brand.300', dark: 'brand.700' },
    },
  },
}

const PRESETS: BaseThemeName[] = ['default', 'minimal', 'empty', 'vivid']
const MODES: ColorMode[] = ['light', 'dark', 'system']

/**
 * Theme lab: switches the base theme, the color mode and a runtime theme
 * patch — all realtime, no page reload.
 */
function ThemeLab() {
  const { baseTheme, setBaseTheme, colorMode, resolvedColorMode, setColorMode, setTheme } = useSquishTheme()
  const [branded, setBranded] = useState(false)

  const toggleBrand = () => {
    setTheme(branded ? {} : brandPatch)
    setBranded(!branded)
  }

  return (
    <Card>
      <VStack gap={3} align="stretch">
        <Typo variant="h3">0 · Theme provider</Typo>
        <Typo variant="caption">
          Realtime theme switching through SquishUIProvider + hooks: pick a base theme, a color
          mode (system follows the OS) or inject a brand patch. The runtime rewrites its CSS
          variables in place — extracted styles reference tokens, so everything re-themes instantly.
        </Typo>
        <HStack gap={2} wrap="wrap" align="center">
          {PRESETS.map((preset) => (
            <Button
              key={preset}
              size="sm"
              variant={String(baseTheme) === preset ? 'solid' : 'ghost'}
              onClick={() => setBaseTheme(preset)}
            >
              {preset}
            </Button>
          ))}
          <Button size="sm" variant={branded ? 'solid' : 'soft'} onClick={toggleBrand}>
            {branded ? 'reset brand accent' : 'brand accent →'}
          </Button>
        </HStack>
        <HStack gap={2} wrap="wrap" align="center">
          {MODES.map((mode) => (
            <Button
              key={mode}
              size="sm"
              variant={colorMode === mode ? 'solid' : 'outline'}
              onClick={() => setColorMode(mode)}
            >
              {mode}
            </Button>
          ))}
          <Typo variant="label" color="fg.muted">
            resolved: {resolvedColorMode} · html[data-theme="{resolvedColorMode}"]
          </Typo>
        </HStack>
      </VStack>
    </Card>
  )
}

export default function App() {
  const [count, setCount] = useState(2)
  const [loading, setLoading] = useState(false)
  const [tone, setTone] = useState<'brand' | 'teal'>('brand')

  return (
    <SquishUIProvider>
      <Box
        minH="100vh"
        bg="bg.surface"
        color="fg.primary"
        fontFamily="sans"
        p={{ base: 4, md: 8 }}
        transition="background-color 200ms ease, color 200ms ease"
      >
        <VStack gap={6} maxW="760px" mx="auto" align="stretch">
          {/* ---------------- header ---------------- */}
          <HStack justify="space-between" align="center">
            <Typo variant="h1">SquishUI Playground</Typo>
          </HStack>
          <Typo variant="body" color="fg.muted">
            Zero-runtime-first props-driven styling. Static props below are compiled into atomic CSS
            by the Vite plugin, dynamic ones resolve through the tiny runtime engine. The provider
            above re-themes everything live — semantic tokens flip via CSS variables.
          </Typo>

          {/* ---------------- 0. theme provider ---------------- */}
          <ThemeLab />

          {/* ---------------- 1. static extraction ---------------- */}
          <Card>
            <VStack gap={3} align="stretch">
              <Typo variant="h3">1 · Static extraction</Typo>
              <Typo variant="caption">
                p="4", bg="brand.500", radius="pill", responsive objects, _hover — all removed from
                the JSX and compiled to atomic CSS at build time. Devtools: static classes are
                🐻-prefixed (dev) or sq-hashed (prod); dynamic runtime classes are 🦄-prefixed.
              </Typo>
              <HStack gap={3} wrap="wrap">
                <Box p="4" bg="brand.500" color="white" radius="pill" fontWeight="semibold">
                  p="4" bg="brand.500"
                </Box>
                <Box p={{ base: 2, md: 8 }} bg="bg.subtle" radius="md" textAlign="center">
                  responsive p
                </Box>
                <Box
                  p={3}
                  bg="accent.soft"
                  color="accent.contrast"
                  radius="md"
                  cursor="pointer"
                  _hover={{ bg: 'accent.softHover' }}
                  _active={{ bg: 'accent.solid' }}
                >
                  hover me
                </Box>
                <Box w={24} h={6} bg="teal.500" radius="sm" />
              </HStack>
              <Flex gap={2} direction={{ base: 'column', md: 'row' }}>
                <Box p={2} bg="purple.100" radius="sm" color="purple.800">column → row</Box>
                <Box p={2} bg="purple.200" radius="sm" color="purple.900">responsive direction</Box>
              </Flex>
              <Box w="160px" h="160px" bg="teal.500" radius="pill" />
            </VStack>
          </Card>

          {/* ---------------- 2. dynamic props ---------------- */}
          <Card>
            <VStack gap={3} align="stretch">
              <Typo variant="h3">2 · Dynamic props (runtime)</Typo>
              <Typo variant="caption">
                Values from state cannot be extracted: they resolve through the lightweight runtime
                engine (🦄-prefixed atomic classes, no CSS-in-JS parsing). Static-branch conditionals
                become CSS custom properties (__sqVars) instead.
              </Typo>
              <HStack gap={4} align="center" wrap="wrap">
                <Box p={count} bg="bg.subtle" radius="md" fontWeight="medium">
                  padding = {count}
                </Box>
                <Button size="sm" onClick={() => setCount((c) => Math.min(c + 1, 8))}>
                  +1 padding
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setCount((c) => Math.max(c - 1, 0))}>
                  −1
                </Button>
              </HStack>
              <HStack gap={4} align="center" wrap="wrap">
                <Box color={tone === 'brand' ? 'teal.700' : 'purple.700'} fontWeight="semibold">
                  conditional color → var(--sq-…)
                </Box>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setTone((t) => (t === 'brand' ? 'teal' : 'brand'))}
                >
                  flip color
                </Button>
              </HStack>
            </VStack>
          </Card>

          {/* ---------------- 3. buttons ---------------- */}
          <Card>
            <VStack gap={3} align="stretch">
              <Typo variant="h3">3 · Button &amp; IconButton</Typo>
              <Typo variant="caption">
                variant / size resolve through the theme recipe; statically known values are
                extracted into classes at build time.
              </Typo>
              <HStack gap={3} wrap="wrap">
                <Button variant="solid">solid</Button>
                <Button variant="soft">soft</Button>
                <Button variant="outline">outline</Button>
                <Button variant="ghost">ghost</Button>
                <Button variant="destructive">destructive</Button>
              </HStack>
              <HStack gap={3} wrap="wrap">
                <Button size="sm">sm</Button>
                <Button size="md">md</Button>
                <Button size="lg">lg</Button>
              </HStack>
              <HStack gap={3} wrap="wrap">
                <Button isLoading={loading} onClick={() => setLoading((v) => !v)}>
                  {loading ? 'Loading…' : 'Toggle loading'}
                </Button>
                <Button variant="soft" isDisabled>
                  disabled
                </Button>
                <IconButton
                  variant="outline"
                  aria-label="Add item"
                  onClick={() => setCount((c) => Math.min(c + 1, 8))}
                >
                  ＋
                </IconButton>
                <IconButton variant="ghost" aria-label="Reset counter" onClick={() => setCount(2)}>
                  ↺
                </IconButton>
              </HStack>
            </VStack>
          </Card>

          {/* ---------------- 4. typography ---------------- */}
          <Card>
            <VStack gap={3} align="stretch">
              <Typo variant="h3">4 · Typo</Typo>
              <HStack gap={4} align="baseline" wrap="wrap">
                <Typo variant="h2" as="span">h2</Typo>
                <Typo variant="h5" as="span">h5</Typo>
                <Typo variant="overline" as="span">overline</Typo>
                <Typo variant="caption" as="span">caption</Typo>
              </HStack>
              <Typo variant="body" noOfLines={2} bg="bg.subtle" p={3} radius="md">
                noOfLines={'{2}'} clamps this paragraph to two lines with -webkit-line-clamp. The
                value is static, so the Vite plugin compiles it into CSS and strips the prop from
                the bundle entirely. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam,
                quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
              </Typo>
              <Box maxW="320px">
                <Typo variant="label" truncate>
                  truncate — single line with ellipsis when it overflows the container
                </Typo>
              </Box>
            </VStack>
          </Card>

          {/* ---------------- 5. asChild ---------------- */}
          <Card>
            <VStack gap={3} align="stretch">
              <Typo variant="h3">5 · asChild</Typo>
              <Typo variant="caption">
                Radix-Slot semantics: styles/className are merged onto the child element instead of
                rendering a wrapper — the child wins on conflicting props, className/style compose,
                handlers and refs chain (slot first, child last).
              </Typo>
              <HStack gap={3} wrap="wrap">
                <Button asChild variant="soft">
                  <a href="#as-child">link styled as button</a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  onClick={() => setCount((c) => Math.min(c + 1, 8))}
                >
                  <a href="#as-child" onClick={() => setTone((t) => (t === 'brand' ? 'teal' : 'brand'))}>
                    handlers compose
                  </a>
                </Button>
                <Typo asChild variant="label" color="accent.contrast" _hover={{ color: 'accent.solid' }}>
                  <a href="#as-child">Typo asChild</a>
                </Typo>
              </HStack>
            </VStack>
          </Card>

          {/* ---------------- footer ---------------- */}
          <Typo variant="caption" textAlign="center" color="fg.subtle">
            Custom theme registered via defineTheme + declare module — zero CLI codegen. Edit this
            file to watch HMR extract new styles without a page reload.
          </Typo>
        </VStack>
      </Box>
    </SquishUIProvider>
  )
}
