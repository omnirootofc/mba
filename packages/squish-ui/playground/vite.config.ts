import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { squish } from 'squish-ui/plugin'

export default defineConfig({
  // The demo consumes the library exactly like a real app: through the
  // package `exports` (which point at `src/*.ts` — no build step needed).
  // `fs.allow` lets the dev server read the linked package sources.
  server: {
    fs: { allow: ['..'] },
  },
  plugins: [
    react(),
    squish({
      // Explicit theme path (auto-detection of src/squish.theme.* also works).
      themePath: 'src/squish.theme.ts',
      // Set to false to compare runtime-fallback mode (no extraction).
      // extract: false,
    }),
  ],
})
