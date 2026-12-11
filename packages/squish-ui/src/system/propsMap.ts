/**
 * Map of supported style props to CSS declarations + the theme scale used to
 * resolve token values. Shared by the runtime engine and the Vite plugin so
 * both produce identical CSS.
 */

export type ScaleName =
  | 'space'
  | 'sizes'
  | 'colors'
  | 'radii'
  | 'shadows'
  | 'fonts'
  | 'fontSizes'
  | 'fontWeights'
  | 'lineHeights'
  | 'letterSpacings'

export interface PropDef {
  /** Theme scale used for token lookups (e.g. `p="4"` -> `--sq-space-4`). */
  scale?: ScaleName
  /** Numbers are used verbatim (opacity, fontWeight, ...) instead of scale lookup. */
  numeric?: boolean
  /** Out-of-scale numbers get this unit instead of the 4px multiplier. */
  unit?: 'px'
  /** CSS longhand declarations emitted for this prop. */
  decls: string[]
  /** Component-level props with custom resolution (noOfLines, truncate). */
  custom?: (leaf: unknown, theme: unknown) => Array<[string, string]>
}

export const pseudoMap: Record<string, string> = {
  _hover: ':hover',
  _focus: ':focus',
  _focusVisible: ':focus-visible',
  _focusWithin: ':focus-within',
  _active: ':active',
  _visited: ':visited',
  _disabled: ':disabled',
  _readOnly: ':read-only',
  _checked: ':checked',
  _invalid: ':invalid',
  _required: ':required',
  _first: ':first-child',
  _last: ':last-child',
  _odd: ':nth-child(odd)',
  _even: ':nth-child(even)',
  _before: '::before',
  _after: '::after',
  _placeholder: '::placeholder',
  _selection: '::selection',
}

const space = (decls: string[]): PropDef => ({ scale: 'space', decls })
const sizes = (decls: string[]): PropDef => ({ scale: 'sizes', decls })
const colors = (decls: string[]): PropDef => ({ scale: 'colors', decls })

export const stylePropsMap: Record<string, PropDef> = {
  // -- spacing ---------------------------------------------------------------
  p: space(['padding']),
  px: space(['padding-left', 'padding-right']),
  py: space(['padding-top', 'padding-bottom']),
  pt: space(['padding-top']),
  pr: space(['padding-right']),
  pb: space(['padding-bottom']),
  pl: space(['padding-left']),
  padding: space(['padding']),
  paddingTop: space(['padding-top']),
  paddingRight: space(['padding-right']),
  paddingBottom: space(['padding-bottom']),
  paddingLeft: space(['padding-left']),
  m: space(['margin']),
  mx: space(['margin-left', 'margin-right']),
  my: space(['margin-top', 'margin-bottom']),
  mt: space(['margin-top']),
  mr: space(['margin-right']),
  mb: space(['margin-bottom']),
  ml: space(['margin-left']),
  margin: space(['margin']),
  marginTop: space(['margin-top']),
  marginRight: space(['margin-right']),
  marginBottom: space(['margin-bottom']),
  marginLeft: space(['margin-left']),
  gap: space(['gap']),
  gapX: space(['column-gap']),
  gapY: space(['row-gap']),
  columnGap: space(['column-gap']),
  rowGap: space(['row-gap']),

  // -- sizing ----------------------------------------------------------------
  w: sizes(['width']),
  width: sizes(['width']),
  h: sizes(['height']),
  height: sizes(['height']),
  size: sizes(['width', 'height']),
  minW: sizes(['min-width']),
  minWidth: sizes(['min-width']),
  minH: sizes(['min-height']),
  minHeight: sizes(['min-height']),
  maxW: sizes(['max-width']),
  maxWidth: sizes(['max-width']),
  maxH: sizes(['max-height']),
  maxHeight: sizes(['max-height']),
  basis: sizes(['flex-basis']),
  top: sizes(['top']),
  right: sizes(['right']),
  bottom: sizes(['bottom']),
  left: sizes(['left']),
  inset: sizes(['inset']),

  // -- display / flex ----------------------------------------------------------
  display: { decls: ['display'] },
  direction: { decls: ['flex-direction'] },
  flexDirection: { decls: ['flex-direction'] },
  align: { decls: ['align-items'] },
  alignItems: { decls: ['align-items'] },
  justify: { decls: ['justify-content'] },
  justifyContent: { decls: ['justify-content'] },
  wrap: { decls: ['flex-wrap'] },
  flexWrap: { decls: ['flex-wrap'] },
  alignContent: { decls: ['align-content'] },
  alignSelf: { decls: ['align-self'] },
  flex: { numeric: true, decls: ['flex'] },
  grow: { numeric: true, decls: ['flex-grow'] },
  flexGrow: { numeric: true, decls: ['flex-grow'] },
  shrink: { numeric: true, decls: ['flex-shrink'] },
  flexShrink: { numeric: true, decls: ['flex-shrink'] },
  order: { numeric: true, decls: ['order'] },

  // -- position / misc layout --------------------------------------------------
  pos: { decls: ['position'] },
  position: { decls: ['position'] },
  zIndex: { numeric: true, decls: ['z-index'] },
  overflow: { decls: ['overflow'] },
  overflowX: { decls: ['overflow-x'] },
  overflowY: { decls: ['overflow-y'] },
  objectFit: { decls: ['object-fit'] },
  aspectRatio: { numeric: true, decls: ['aspect-ratio'] },
  visibility: { decls: ['visibility'] },

  // -- colors ------------------------------------------------------------------
  bg: colors(['background']),
  backgroundColor: colors(['background-color']),
  color: colors(['color']),
  opacity: { numeric: true, decls: ['opacity'] },
  caretColor: colors(['caret-color']),
  accentColor: colors(['accent-color']),
  outlineColor: colors(['outline-color']),

  // -- borders -----------------------------------------------------------------
  border: { unit: 'px', decls: ['border'] },
  borderWidth: { unit: 'px', decls: ['border-width'] },
  borderStyle: { decls: ['border-style'] },
  borderColor: colors(['border-color']),
  radius: { scale: 'radii', unit: 'px', decls: ['border-radius'] },
  borderRadius: { scale: 'radii', unit: 'px', decls: ['border-radius'] },
  outline: { unit: 'px', decls: ['outline'] },
  outlineOffset: { numeric: true, unit: 'px', decls: ['outline-offset'] },

  // -- shadows -----------------------------------------------------------------
  shadow: { scale: 'shadows', decls: ['box-shadow'] },
  boxShadow: { scale: 'shadows', decls: ['box-shadow'] },
  textShadow: { scale: 'shadows', decls: ['text-shadow'] },

  // -- typography ----------------------------------------------------------------
  fontSize: { scale: 'fontSizes', unit: 'px', decls: ['font-size'] },
  fontWeight: { scale: 'fontWeights', numeric: true, decls: ['font-weight'] },
  fontFamily: { scale: 'fonts', decls: ['font-family'] },
  lineHeight: { scale: 'lineHeights', numeric: true, decls: ['line-height'] },
  letterSpacing: { scale: 'letterSpacings', unit: 'px', decls: ['letter-spacing'] },
  textAlign: { decls: ['text-align'] },
  textTransform: { decls: ['text-transform'] },
  textDecoration: { decls: ['text-decoration'] },
  whiteSpace: { decls: ['white-space'] },
  wordBreak: { decls: ['word-break'] },

  // -- effects -------------------------------------------------------------------
  cursor: { decls: ['cursor'] },
  userSelect: { decls: ['user-select'] },
  pointerEvents: { decls: ['pointer-events'] },
  transition: { decls: ['transition'] },
  transform: { decls: ['transform'] },
  filter: { decls: ['filter'] },

  // -- component-level typography utils -------------------------------------------
  noOfLines: {
    custom: (leaf) => {
      const n = Number(leaf)
      if (!Number.isFinite(n) || n <= 0) return []
      return [
        ['display', '-webkit-box'],
        ['-webkit-box-orient', 'vertical'],
        ['-webkit-line-clamp', String(n)],
        ['overflow', 'hidden'],
      ]
    },
    decls: [],
  },
  truncate: {
    custom: (leaf) =>
      leaf === true
        ? [
            ['overflow', 'hidden'],
            ['text-overflow', 'ellipsis'],
            ['white-space', 'nowrap'],
          ]
        : [],
    decls: [],
  },
}

/** Every key the runtime engine treats as styling (style props + pseudos). */
export const stylePropKeys = new Set([...Object.keys(stylePropsMap), ...Object.keys(pseudoMap)])
