# SquishUI

**Zero-runtime-first UI-кит для React со встроенным Vite-плагином.** Стилизация через пропсы (в духе Chakra UI v3), статическое извлечение CSS на этапе сборки (в духе Kuma UI) и типизация темы через `declare module` без CLI-кодогенерации (в духе TanStack Router).

## Структура (один пакет, без монорепы)

```
squish-ui/
├── src/                # исходники: runtime + плагин одним пакетом
│   ├── index.ts        #   публичный API рантайма (экспорт "." и "./react")
│   ├── components/ system/ theme/ types/
│   ├── provider/       #   SquishUIProvider + useColorMode
│   └── plugin/         #   Vite-плагин (исходники)
├── dist/plugin.mjs     # prebuilt node-часть плагина (экспорт "./plugin")
├── scripts/            # check.mjs (58 проверок), diag-css.mjs
└── playground/         # демо: потребляет пакет через exports, как обычное приложение
```

| Экспорт | Что это | Как потребляется |
| --- | --- | --- |
| `squish-ui` (и алиас `squish-ui/react`) | Рантайм: тема, токены, движок, `Box`/`Flex`/`HStack`/`VStack`/`Typo`/`Button`/`IconButton`/`sq()`, `SquishUIProvider` | **Напрямую из `src/*.ts`** — сборщик вашего приложения компилирует TS сам, пересборка ui-kit не нужна |
| `squish-ui/plugin` | Vite-плагин: AST-анализ (Babel), извлечение статики в CSS, виртуальные CSS-модули, HMR | **`dist/plugin.mjs`** (esbuild-бандл ~45 KB) — vite.config грузится нативным Node, который не умеет TS |

## Быстрый старт

```bash
bun install
bun run build       # typecheck + пересборка dist/plugin.mjs (~50 мс)
bun run dev         # playground на http://localhost:5173
bun run verify      # typecheck + сборка playground + 58 проверок (scripts/check.mjs)
```

### Подключение к существующей монорепе

```bash
# вариант 1: установить из каталога (bun поддерживает локальные пакеты)
bun add ./squish-ui
# вариант 2: скопировать каталог и указать в package.json
#   "squish-ui": "file:../libs/squish-ui"
```

```ts
// vite.config.ts
import { squish } from 'squish-ui/plugin'

export default defineConfig({
  plugins: [squish()], // тема ищется в src/squish.theme.{ts,tsx,js,jsx,mjs}
})
```

```tsx
// любой компонент
import { Box, Button, SquishUIProvider } from 'squish-ui'
// тема + автокомплит токенов:
import { defineTheme } from 'squish-ui'
import './squish.theme'
```

Требования к потребителю: сборщик с bundler-резолвингом (Vite/esbuild) — он компилирует `src/*.ts` самостоятельно; относительные импорты внутри библиотеки бесрасширенийные, поэтому `allowImportingTsExtensions` не нужен. `react` — peer-зависимость, `vite` — опциональный peer (только для плагина); Babel-стек, `magic-string` и `esbuild` — обычные зависимости пакета.

## Именование классов (в стиле Kuma UI)

В development статические и динамические стили различаются эмодзи-префиксами:

- **🐻** — стили, извлечённые на этапе сборки (`🐻-2lzt0q`);
- **🦄** — стили, добавленные рантаймом (`🦄-hh999h`);
- **продакшен** — все классы короткие с префиксом `sq-` (`sq-1a2b3c`), без эмодзи.

Классы — короткий контент-хэш (как `css-14kvu66` в Chakra), без длинных читаемых имён.
**Один класс на элемент** (Chakra-style): все группы стилей элемента (base, брейкпоинты,
псевдо-классы) живут в одном правиле с одним классом. Максимум два наших класса на элемент:
один статический (`🐻`) и один динамический (`🦄`), если динамика есть; ваш `className`
просто добавляется рядом.

## Как это работает

```tsx
// До трансформации (ваш код)
<Box p={4} bg="brand.500" radius="pill" _hover={{ bg: 'brand.600' }} color={isHot ? 'red.600' : 'gray.600'}>
  hello
</Box>

// После трансформации Vite-плагина (dev)
<Box
  className="🐻-2lzt0q"
  __sqVars={{ '--sq-1m9': isHot ? 'var(--sq-colors-red-600)' : 'var(--sq-colors-gray-600)' }}
>
  hello
</Box>
```

- **Статика** (`p={4}`, токены, объекты `{ base: 2, md: 8 }`, массивы `[1, 2]`, `_hover`, статические объекты) вырезается из пропсов и компилируется в CSS на этапе сборки — все группы одним правилом.
- **Условные выражения с известными ветками** (`cond ? 'a' : 'b'`, `cond && 'x'`) разворачиваются в CSS-переменные: класс получает `color: var(--sq-…)`, а элемент — `__sqVars` с обычным inline-выражением. Имена переменных хэшируются от содержимого условия, поэтому классы в JSX и в CSS всегда совпадают. Никакого CSS-in-JS-парсинга в браузере.
- **Динамика** (значения из state/props, неизвестные на сборке) остаётся в JS и разрешается лёгким рантайм-движком с мемоизацией — он генерирует **один** динамический класс на элемент и инжектит его правило целиком.
- **Работа без плагина**: библиотека полностью функциональна в рантайм-режиме (тесты, песочницы, другие сборщики) — движок сам генерирует и инжектит те же классы.
- **HMR**: виртуальный CSS-модуль каждого файла адресуется хэшем своего содержимого — изменился файл → новый URL → браузер сам подтягивает свежий CSS при выполнении обновлённого модуля. Без инвалидаций, гонок и «классов без правил».

## Тема и типы без кодогенерации

```ts
// src/squish.theme.ts
import { defineTheme } from 'squish-ui'

export const theme = defineTheme({
  colors: { brand: { '50': '…', /* … */ '900': '…' } },
  semantic: { accent: { solid: { light: 'brand.600', dark: 'brand.500' } } },
  space: { '18': '72px' },
  radii: { pill: '999px' },
})

// TanStack-Router-style аугментация — автокомплит подхватывается мгновенно
declare module 'squish-ui' {
  interface Register {
    theme: typeof theme
  }
}
```

```tsx
// main.tsx — импорт темы регистрирует её в рантайме (CSS-переменные на :root)
import './squish.theme'
```

- Автокомплит по токенам темы **и** свобода произвольных CSS-значений — благодаря паттерну `LiteralUnion` (`token | (string & {})`).
- Семантические токены (`bg.surface`, `fg.primary`, `accent.solid`) автоматически становятся CSS-переменными; светлая/тёмная темы переключаются атрибутом `data-theme="dark"` на `<html>` — без пересчёта стилей.
- Плагин на этапе сборки бандлит и вычисляет файл темы (esbuild) и, кроме того, эмитит те же переменные как статический CSS — тема отрисовывается даже без рантайм-JS (SSR-дружелюбно).
- Пропсы `variant`/`size` компонентов резолвятся через «рецепты» в теме (`theme.components.Button`); дефолты (`variant: 'solid'`, `size: 'md'`) задаются `defaultProps` в теме — сами компоненты остаются простыми, а статический рецепт целиком уезжает в CSS (плагин подавляет рантайм-рецепт через `__sqBase={{}}`). Динамический `variant`/`size` («рецепт как целое») резолвится рантаймом одним классом.

## SquishUIProvider: темы и светлая/тёмная схема в реалтайме

```tsx
import { SquishUIProvider } from 'squish-ui'

// baseTheme — на чём строимся: 'default' | 'minimal' | 'empty' | 'vivid'
//   или свой объект темы (смержится поверх defaultTheme);
// theme — патч поверх базы; colorMode — 'light' | 'dark' | 'system'.
<SquishUIProvider baseTheme="minimal" theme={{ colors: { brand: { '500': '#0ea5e9' } } }} colorMode="system">
  <App />
</SquishUIProvider>
```

Всё меняется в реалтайме, без перезагрузки страницы, и из провайдера (пропсы), и из хуков:

```tsx
import { useSquishTheme, useColorMode } from 'squish-ui'

function ThemeControls() {
  const { baseTheme, setBaseTheme, theme, setTheme } = useSquishTheme()
  const { colorMode, resolvedColorMode, setColorMode } = useColorMode()

  return (
    <>
      <Button onClick={() => setBaseTheme('vivid')}>vivid</Button>
      <Button onClick={() => setColorMode('dark')}>dark</Button>       {/* или 'light' / 'system' */}
      <Button onClick={() => setTheme({ semantic: { accent: { solid: { light: 'pink.600', dark: 'pink.400' } } } })}>
        pink accent
      </Button>
    </>
  )
}
```

Как это работает механически: активная тема компилируется в CSS-переменные и записывается в `<style id="sq-theme-vars">` (тег всегда держится последним в `<head>`, поэтому перебивает статические vars плагина), а режим — в `<html data-theme="…">`. Весь извлечённый CSS ссылается на `var(--sq-…)`, поэтому перекраска мгновенная. В режиме `'system'` провайдер слушает `prefers-color-scheme` и живо реагирует на смену темы ОС.

Встроенные пресеты (один и тот же семантический словарь `bg.*` / `fg.*` / `border.*` / `accent.*` / `destructive.*` — это контракт, благодаря которому переключение тем работает на лету):

| Пресет | Палитра | Компоненты |
| --- | --- | --- |
| `defaultTheme` | Tailwind-шкалы + фиолетовый акцент | Button/IconButton/Typo |
| `minimalTheme` | **shadcn-нейтраль** (zinc + red, значения из [v3.shadcn.com/colors](https://v3.shadcn.com/colors)) | пристойные рецепты: паддинги, hover, focus-ring, disabled, 5 вариантов Button |
| `emptyTheme` | нейтральный серый + red | **без рецептов** — компоненты голые, с нуля строите своё |
| `vividTheme` | violet/fuchsia, крупные радиусы, тени | выразительные рецепты, `_active`-масштаб |

Фабрики для своих тем: `createTheme({ … })` — чистая фабрика без регистрации; `extendTheme(minimalTheme, patch)` — глубокое расширение пресета. Ограничение extraction-режима: в реалтайме меняются **токены** (все значения через CSS-переменные), а структура рецептов компонентов запекается при сборке из статической темы; для полностью рантайм-переключаемых рецептов используйте `extract: false` (или компонуйте вариант динамическим пропсом).

## Стилёвые возможности

- Спейсинг `p/px/py/pt/…`, `m/…`, `gap/gapX/gapY`; размеры `w/h/size/minW/maxW/…`;
- флекс-шорткаты `direction/align/justify/wrap` и `display/flexDirection/…`;
- цвета `bg/color/borderColor/…` (скейлы + семантика), `radius`, `shadow`, типографика `fontSize/fontWeight/lineHeight/…`;
- позиционирование, `overflow`, `opacity`, `zIndex`, `transition`, `transform` и др. (~70 пропсов);
- псевдо-пропсы `_hover`, `_focus`, `_focusVisible`, `_active`, `_disabled`, `_before/_after`, `_placeholder` и др.;
- респонсив-синтаксис: `p={{ base: 2, md: 8 }}` или `p={[2, 8]}` (порядок = `base` + брейкпоинты темы, mobile-first);
- полиморфный `as` с корректным выводом типов HTML-тегов и атрибутов;
- **`asChild`** (Radix-Slot-семантика): стили/className мержатся на дочерний элемент вместо обёртки — ребёнок побеждает в конфликтах пропсов, `className`/`style` объединяются, обработчики и `ref` сцепляются (слот первым, ребёнок последним):
  ```tsx
  <Button asChild variant="soft">
    <a href="/docs">link styled as button</a>
  </Button>
  ```
- `Typo`: варианты `h1…h6` (тег выводится автоматически), `body/caption/label/overline`, `noOfLines`, `truncate`;
- `Button`: варианты `solid/soft/outline/ghost`, размеры, `isLoading`, `isDisabled`;
- `IconButton`: обязательный `aria-label` на уровне типов, квадратные пропорции;
- `sq('div', { … })` — фабрика styled-компонентов (статическая база извлекается плагином).

## Проверка, что плагин реально работает

`bun run verify` собирает playground и запускает `scripts/check-dist.mjs` (53 проверки):

- unit-тесты `transformSource`: статика/динамика/условия/рецепты/`sq()`/`className`/подавление `__sqBase`/имена классов dev (🐻) и prod (`sq-`); один класс на элемент;
- `scripts/diag-css.mjs`: инвариант «каждый класс в трансформированном JSX имеет правило в CSS и наоборот» на трёх вариантах id модуля (без query / `?t=1` / `?t=999999`) — гарантия отсутствия «классов-призраков» после HMR;
- анализ прод-бандла: компактные атомарные классы и `@media` в CSS; отсутствие вырезанной статики (`bg:"brand.500"`, `variant:"soft"`, `_hover`, респонсив-объектов) в JS-чанке; наличие `__sqVars` для условных выражений.

## Опции плагина

```ts
// vite.config.ts
import { squish } from 'squish-ui/plugin'

export default defineConfig({
  plugins: [
    react(),
    squish({
      themePath: 'src/squish.theme.ts', // или авто-детект src/squish.theme.*
      extract: true,                    // false → только рантайм-режим
      emitThemeVars: true,              // статические CSS-переменные темы
    }),
  ],
})
```

## Ограничения v0.1

- Базовые стили `sq()` учитываются плагином при использовании в том же файле; cross-file база разрешается рантаймом (классы всё равно корректны).
- Изменение файла темы требует перезапуска dev-сервера (тема вычисляется один раз при `configResolved`); при правке исходников самих пакетов (`dist`) тоже перезапустите dev — Vite кэширует pre-bundle зависимостей (`node_modules/.vite`).
- `asChild` + `isLoading`: спиннер не оборачивает дочерний элемент, состояние загрузки доступно через `aria-busy`.
- SSR в рантайм-режиме (без плагина): инжектированные стили доступны через `getRuntimeCss()` / `getThemeVarsCss()` для ручной вставки в `<head>`; с плагином SSR работает «из коробки».

## Лицензия

MIT — см. [LICENSE](./LICENSE).
