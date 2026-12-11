/**
 * Diagnostics (no dev server needed): run transformSource against the
 * playground App.tsx with different module ids (no query / ?t=1 / ?t=999999 —
 * like fresh load, first HMR, later HMR) and assert that every squish class
 * in the transformed JSX has a rule in the produced CSS, and vice versa.
 * This is the exact guarantee "no ghost classes in devtools" depends on.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const { transformSource } = await import(path.join(repoRoot, 'dist', 'plugin.mjs'))
const { mergeTheme } = await import(path.join(repoRoot, 'src', 'theme', 'types.ts'))
const { defaultTheme } = await import(path.join(repoRoot, 'src', 'theme', 'defaultTheme.ts'))
const { evaluateTheme } = await import(path.join(repoRoot, 'src', 'plugin', 'theme-eval.ts'))

const evaluated = await evaluateTheme({ root: path.join(repoRoot, 'playground') })
const theme = mergeTheme(defaultTheme, evaluated.theme)

const file = path.join(repoRoot, 'playground', 'src', 'App.tsx')
const code = fs.readFileSync(file, 'utf8')

const ids = [file, `${file}?t=1`, `${file}?t=999999`]
let failed = false

for (const id of ids) {
  const result = transformSource(code, id, theme, { dev: true })
  // "prefixed" comes from the playground caption TEXT (🐻-prefixed), not a class.
  const codeClasses = [...new Set([...result.code.matchAll(/🐻-([a-z0-9]+)/g)].map((m) => m[1]))].filter((c) => c !== 'prefixed')
  const cssClasses = [...new Set([...result.css.matchAll(/🐻-([a-z0-9]+)/g)].map((m) => m[1]))]
  const varNamesInCode = [...new Set([...result.code.matchAll(/--sq-[a-z0-9]+/g)].map((m) => m[0]))]
  const varNamesInCss = [...new Set([...result.css.matchAll(/--sq-[a-z0-9]+/g)].map((m) => m[0]))]
  const onlyInCode = codeClasses.filter((c) => !cssClasses.includes(c))
  const onlyInCss = cssClasses.filter((c) => !codeClasses.includes(c))
  const okClasses = onlyInCode.length === 0 && onlyInCss.length === 0
  const okVars = varNamesInCode.every((v) => varNamesInCss.includes(v))
  if (!okClasses || !okVars) failed = true
  console.log(`id=${id === file ? '<no query>' : id.split('?')[1]}  classes code/css: ${codeClasses.length}/${cssClasses.length}  ghost:${onlyInCode.length} orphan:${onlyInCss.length}  vars ok:${okVars}`)
  if (!okClasses) console.log('  only in code:', onlyInCode, ' only in css:', onlyInCss)
  if (!okVars) console.log('  code vars:', varNamesInCode, ' css vars:', varNamesInCss)
}

console.log(failed ? 'DIAG FAILED' : 'DIAG OK — JSX classes and CSS rules stay in sync for every id')
process.exit(failed ? 1 : 0)
