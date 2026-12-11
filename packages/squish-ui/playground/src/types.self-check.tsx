/**
 * Type-level self-tests. `tsc --noEmit` (part of `pnpm build`) must pass —
 * each `@ts-expect-error` proves the compiler really flags these mistakes,
 * and every assertion below depends on the `Register` augmentation working.
 */
import { Box, IconButton } from 'squish-ui'

// aria-label is required on IconButton at the type level:
// @ts-expect-error — missing required "aria-label"
export const missingAriaLabel = <IconButton>+</IconButton>

// Responsive objects only accept breakpoint keys ('base', 'sm', 'md', ...):
// @ts-expect-error — "wrong" is not a breakpoint key
export const badBreakpointKey = <Box p={{ base: 2, wrong: 4 }} />

// Positive cases (must compile):
export const validUsage = (
  <>
    {/* custom token from the registered theme + arbitrary CSS value */}
    <Box p="18" m="-2" gap={[1, 2]} bg="brand.500" color="not-a-token-but-valid-css">
      ok
    </Box>
    {/* aria-label provided — no error */}
    <IconButton aria-label="close">×</IconButton>
  </>
)
