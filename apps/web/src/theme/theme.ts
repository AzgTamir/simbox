import { createTheme, darken, lighten, type Theme } from '@mui/material/styles';
import { palette, schemeColors } from './palette';

export type Scheme = 'light' | 'dark';

/** Phones. The side menu starts folded at this width too. */
export const PHONE_QUERY = '(max-width: 820px)';
export const PHONE = `@media ${PHONE_QUERY}`;

export const fonts = {
  body: '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
  display: '"Barlow Condensed", "Arial Narrow", system-ui, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
};

/** The MUI theme for one scheme. Both schemes come from the same three brand colors. */
export function createAppTheme(scheme: Scheme): Theme {
  const dark = scheme === 'dark';
  const colors = schemeColors[scheme];
  const lift = (c: string) => (dark ? lighten(c, 0.4) : c);
  return createTheme({
    palette: {
      mode: scheme,
      primary: { main: lift(palette.color1) },
      secondary: { main: lift(palette.color2) },
      info: { main: lift(palette.color3) },
      error: { main: colors.bad },
      success: { main: colors.ok },
      warning: { main: colors.warn },
      text: { primary: colors.ink, secondary: colors.muted },
      divider: colors.line,
      background: { default: colors.background, paper: colors.surface },
    },
    shape: { borderRadius: 6 },
    typography: {
      fontFamily: fonts.body,
      fontSize: 14,
      h1: { fontFamily: fonts.display, fontWeight: 700 },
      h2: { fontFamily: fonts.display, fontWeight: 700 },
      h3: { fontFamily: fonts.display, fontWeight: 700 },
      button: { textTransform: 'none', fontWeight: 400 },
    },
    transitions: { duration: { enteringScreen: 120, leavingScreen: 90 } },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { whiteSpace: 'nowrap', minWidth: 0, lineHeight: 1.5 },
          sizeMedium: { fontSize: 14, padding: '5px 12px' },
          sizeSmall: { fontSize: 12.5, padding: '2px 9px' },
          outlinedInherit: {
            borderColor: colors.line,
            backgroundColor: colors.surface,
            '&:hover': { borderColor: lift(palette.color1), backgroundColor: colors.surface },
          },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            fontSize: 14,
            padding: '5px 13px',
            color: colors.muted,
            borderColor: colors.line,
            backgroundColor: colors.surfaceRaised,
            '&.Mui-selected, &.Mui-selected:hover': {
              color: dark ? colors.background : '#ffffff',
              backgroundColor: lift(palette.color1),
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            padding: '7px 10px',
            fontSize: 15,
            lineHeight: 1.5,
            borderBottom: `1px solid ${colors.line}`,
            verticalAlign: 'top',
            '&.mono, &.num': { fontFamily: fonts.mono, fontVariantNumeric: 'tabular-nums' },
            '&.num, &.muted': { color: colors.muted },
          },
          head: {
            font: `600 11px/1.2 ${fonts.mono}`,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: colors.muted,
            whiteSpace: 'nowrap',
            verticalAlign: 'middle',
          },
        },
      },
      MuiTableRow: {
        styleOverrides: { root: { '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: 'var(--accent-soft)' } } },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            height: 'auto',
            font: `500 12px/1.4 ${fonts.mono}`,
            borderRadius: 999,
            '&.MuiChip-colorDefault': { borderColor: colors.line, backgroundColor: colors.surfaceRaised },
            '&.MuiChip-outlinedPrimary': {
              borderColor: `color-mix(in oklab, ${lift(palette.color1)} 50%, ${colors.line})`,
            },
            '&.MuiChip-outlinedSecondary': {
              borderColor: `color-mix(in oklab, ${palette.color2} 50%, ${colors.line})`,
              color: brandInk(scheme, palette.color2, 0.22, 0.38),
            },
            '&.MuiChip-outlinedInfo': {
              borderColor: `color-mix(in oklab, ${palette.color3} 40%, ${colors.line})`,
              color: brandInk(scheme, palette.color3, 0.15, 0.45),
            },
          },
          label: { padding: '1px 7px', whiteSpace: 'nowrap' },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            padding: '8px 12px',
            borderRadius: 6,
            color: colors.muted,
            fontSize: 14.5,
            '&:hover': { backgroundColor: colors.surfaceRaised, color: colors.ink },
            '&.Mui-selected, &.Mui-selected:hover': {
              backgroundColor: `color-mix(in oklab, ${lift(palette.color1)} ${dark ? 32 : 12}%, ${colors.surface})`,
              color: colors.ink,
              fontWeight: 600,
            },
          },
        },
      },
      MuiIconButton: { styleOverrides: { root: { color: colors.muted, '&:hover': { color: colors.ink } } } },
      MuiDialogTitle: { defaultProps: { variant: 'h2' } },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
            width: 'min(560px, calc(100vw - 32px))',
            maxWidth: 'none',
            margin: 16,
            padding: '18px 20px',
            border: `1px solid ${colors.line}`,
            borderRadius: 10,
            boxShadow: colors.shadow,
          },
        },
      },
    },
  });
}

/** A brand color made readable as text on the scheme's surface: darker on light, lighter on dark. */
export function brandInk(scheme: Scheme, color: string, darkenBy: number, lightenBy: number): string {
  return scheme === 'dark' ? lighten(color, lightenBy) : darken(color, darkenBy);
}
