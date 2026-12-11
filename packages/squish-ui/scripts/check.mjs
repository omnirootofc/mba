/**
 * SquishUI verification:
 * 1. unit-tests transformSource (static extraction, conditionals, recipes, sq());
 * 2. asserts the built playground bundle really contains extracted CSS and
 *    no leftover static props (the "plugin actually works" check).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const pluginSrc = path.join(repoRoot, 'dist', 'plugin.mjs')
const playgroundDist = path.join(repoRoot, 'playground', 'dist')

const { transformSource } = await import(pluginSrc)
const { mergeTheme } = await import(path.join(repoRoot, 'src', 'theme', 'types.ts'))
const { defaultTheme } = await import(path.join(repoRoot, 'src', 'theme', 'defaultTheme.ts'))

const theme = mergeTheme(defaultTheme, {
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
})

let passed = 0
let failed = 0

function check(name, condition) {
  if (condition) {
    passed++
    console.log(`  ✓ ${name}`)
  } else {
    failed++
    console.log(`  ✗ ${name}`)
  }
}

function runTransform(code, id = '/virtual/test.tsx', opts) {
  return transformSource(code, id, theme, opts)
}

console.log('\n— transformSource unit tests (dev: 🐻 static / 🦄 dynamic naming) —')
{
  const res = runTransform(
    `import { Box } from 'squish-ui'\nexport const A = () => <Box p={4} bg="brand.500">x</Box>`,
  )
  check('static props produce CSS', Boolean(res?.css) && res.css.includes('.🐻-'))
  check('padding uses scale var', res.css.includes('padding:var(--sq-space-4)'))
  check('bg uses custom token var', res.css.includes('background:var(--sq-colors-brand-500)'))
  check('p={4} removed from JSX', !res.code.includes('p={4}'))
  check('bg="brand.500" removed from JSX', !res.code.includes('bg="brand.500"'))
  check('ONE class injected (🐻-<hash>)', /className="🐻-[a-z0-9]+"/.test(res.code))
  check('no second squish class on the element', !/className="🐻-[a-z0-9]+ 🐻/.test(res.code))
}
{
  const res = runTransform(
    `import { Box } from 'squish-ui'\nexport const B = (p) => <Box p={p.dynamic}>x</Box>`,
  )
  check('dynamic prop left in JS (no extraction)', res === null)
}
{
  const res = runTransform(
    `import { Box } from 'squish-ui'\nexport const C = (f) => <Box color={f ? 'brand.600' : 'gray.600'}>x</Box>`,
  )
  check('conditional prop removed from JSX', !res.code.includes('color={f'))
  check('__sqVars injected', res.code.includes('__sqVars'))
  check('class references the CSS var', /color:var\(--sq-[a-z0-9]+\)/.test(res.css))
  check('both branches inlined as token vars', res.code.includes('var(--sq-colors-brand-600)') && res.code.includes('var(--sq-colors-gray-600)'))
}
{
  const res = runTransform(
    `import { Box } from 'squish-ui'\nexport const D = () => <Box p={{ base: 2, md: 8 }} _hover={{ bg: 'gray.100' }}>x</Box>`,
  )
  check('responsive object → media query', res.css.includes('@media (min-width: 768px)'))
  check('pseudo prop → :hover rule', /\.🐻-[^{]+:hover\{/.test(res.css))
  check('responsive attr removed', !res.code.includes('base: 2'))
  check('_hover attr removed', !res.code.includes('_hover'))
}
{
  const res = runTransform(
    `import { Button } from 'squish-ui'\nexport const E = () => <Button variant="soft" size="lg">ok</Button>`,
  )
  check('soft variant compiled (bg accent.soft)', res.css.includes('background:var(--sq-sem-accent-soft)'))
  check('lg size compiled (height)', res.css.includes('height:var(--sq-sizes-12)'))
  check('variant attr removed', !res.code.includes('variant="soft"'))
  check('size attr removed', !res.code.includes('size="lg"'))
  check('recipe suppressed via __sqBase={{}}', res.code.includes('__sqBase={{}}'))
}
{
  const res = runTransform(
    `import { Button } from 'squish-ui'\nexport const E2 = (p) => <Button variant={p.v} size="lg">ok</Button>`,
  )
  check('dynamic variant → transform skips (fully runtime)', res === null)
}
{
  const res = runTransform(
    `import { sq } from 'squish-ui'\nconst Card = sq('div', { p: 4, radius: 'lg' })\nexport const F = () => <Card m={2}>x</Card>`,
  )
  check('sq() base styles rewritten to {}', res.code.includes("sq('div', {})"))
  check('base+instance statics merged into ONE class', res.css.split('.🐻-').filter(Boolean).length === 1)
  check('base statics in CSS', res.css.includes('padding:var(--sq-space-4)'))
  check('instance statics in CSS', res.css.includes('margin:var(--sq-space-2)'))
  check('usage gets className', /<Card\s+className="🐻-/.test(res.code))
}
{
  const res = runTransform(
    `import { Box } from 'squish-ui'\nexport const G = () => <Box p={4} className="foo">x</Box>`,
  )
  check('existing className merged', res.code.includes('className="') && res.code.includes('foo'))
}
{
  const res = runTransform(
    `import { Box } from 'squish-ui'\nexport const H = (c) => <Box p={4} className={c.cls}>x</Box>`,
  )
  check('dynamic className merged via filter/join', res.code.includes('.filter(Boolean).join'))
}
{
  const res = runTransform(
    `import { Typo } from 'squish-ui'\nexport const I = () => <Typo variant="h1">T</Typo>`,
  )
  check('Typo recipe compiled (fontSize 4xl)', res.css.includes('font-size:var(--sq-fontSizes-4xl)'))
  check('variant attr removed', !res.code.includes('variant="h1"'))
  check('semantic as="h1" injected', res.code.includes('as="h1"'))
}
{
  const src = `import { Box } from 'squish-ui'\nexport const J = () => <Box p={4}>x</Box>`
  const dev = runTransform(src, '/virtual/dev.tsx')
  const prod = runTransform(src, '/virtual/prod.tsx', { dev: false })
  check('dev static classes use 🐻 prefix', dev.code.includes('🐻-') && dev.css.includes('.🐻-'))
  check('dev classes have no sq- prefix', !dev.code.includes('className="sq-'))
  check('prod classes use sq- prefix', /className="sq-[^"]+"/.test(prod.code) && prod.css.includes('.sq-'))
  check('prod has no emoji prefixes', !prod.code.includes('🐻') && !prod.code.includes('🦄') && !prod.css.includes('🐻') && !prod.css.includes('🦄'))
  check('prod class is compact (sq-<hash>)', /className="sq-[a-z0-9]{4,8}"/.test(prod.code))
}

console.log('\n— playground production bundle —')
const assetsDir = path.join(playgroundDist, 'assets')
const cssFiles = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.css'))
const jsFiles = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js'))
const css = cssFiles.map((f) => fs.readFileSync(path.join(assetsDir, f), 'utf8')).join('\n')
const js = jsFiles.map((f) => fs.readFileSync(path.join(assetsDir, f), 'utf8')).join('\n')

check('CSS asset emitted', cssFiles.length > 0)
check('atomic classes present', /\.sq-[a-z0-9]+\{/.test(css))
check('compact class names (no verbose hints)', !/\.sq-[a-z0-9]+-[a-z0-9]+\{/.test(css))
check('ONE class per element (no sq- class chains)', !/className="sq-[a-z0-9]+ sq-/.test(js))
check('prod CSS has no emoji prefixes', !css.includes('🐻') && !css.includes('🦄'))
check('theme scale vars (:root, emitted by plugin)', css.includes('--sq-space-4:'))
check('custom brand token var', css.includes('--sq-colors-brand-500:'))
check('semantic token vars', css.includes('--sq-sem-bg-surface:'))
check('dark mode block [data-theme="dark"]', /data-theme=.?dark/.test(css))
check('responsive media queries', /@media[^{]*min-width:\s*768px/.test(css))
check(':hover rules', /\.sq-[^{]*:hover\{/.test(css))
check('-webkit-line-clamp extracted', css.includes('-webkit-line-clamp:2'))
check('recipe padding extracted', css.includes('padding:var(--sq-space-4)'))
check('conditional var referenced in CSS', /var\(--sq-[a-z0-9]{6,}\)/.test(css))
check('__sqVars kept in JS (conditional)', js.includes('__sqVars'))
check('static bg="brand.500" NOT in JS', !js.includes('bg:"brand.500"'))
check('responsive object NOT in JS', !js.includes('base:2,md:8'))
check('theme presets shipped as DATA (provider realtime switching)', js.includes('violet.600'))
check('variant:"soft" NOT in JS (recipe extracted)', !js.includes('variant:"soft"'))
check('variant:"outline" NOT in JS (recipe extracted)', !js.includes('variant:"outline"'))
check('variant:"ghost" NOT in JS (recipe extracted)', !js.includes('variant:"ghost"'))

console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed === 0 ? 0 : 1)
