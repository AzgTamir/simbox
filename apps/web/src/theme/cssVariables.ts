import { type Theme } from '@mui/material/styles';
import { darkPlateColors, palette, schemeColors } from './palette';
import { brandInk, fonts, type Scheme } from './theme';

/**
 * The stylesheet's variables (--bg, --ink, --accent, ...), written from the MUI theme and palette.ts so there is
 * one token system. global.css, rackElevation.css and faceplate.css only read them.
 */
export function cssVariables(theme: Theme, scheme: Scheme): string {
  const colors = schemeColors[scheme];
  const plate = darkPlateColors;
  const dark = scheme === 'dark';
  const vars: Record<string, string> = {
    '--c1': palette.color1,
    '--c2': palette.color2,
    '--c3': palette.color3,
    '--bg': theme.palette.background.default,
    '--surface': theme.palette.background.paper,
    '--surface-2': colors.surfaceRaised,
    '--ink': theme.palette.text.primary,
    '--muted': theme.palette.text.secondary,
    '--line': theme.palette.divider,
    '--accent': theme.palette.primary.main,
    '--accent-ink': theme.palette.primary.contrastText,
    '--accent-soft': `color-mix(in oklab, var(--c1) ${dark ? 32 : 12}%, var(--surface))`,
    '--c2-ink': brandInk(scheme, palette.color2, 0.22, 0.38),
    '--c3-ink': brandInk(scheme, palette.color3, 0.15, 0.45),
    '--ok': theme.palette.success.main,
    '--bad': theme.palette.error.main,
    '--ok-soft': `color-mix(in oklab, var(--ok) ${dark ? 18 : 14}%, var(--surface))`,
    '--bad-soft': `color-mix(in oklab, var(--bad) ${dark ? 18 : 12}%, var(--surface))`,
    '--rack-frame': colors.rackFrame,
    '--rack-bg': colors.rackBackground,
    '--u-line': colors.rackUnitLine,
    '--panel-dark': colors.panelDark,
    '--port-empty': colors.portEmpty,
    '--rail-ink': colors.railInk,
    '--hatch-a': colors.hatchA,
    '--hatch-b': colors.hatchB,
    '--zero-bg': plate.zeroU,
    '--reserved': plate.reserved,
    '--reserved-ink': plate.reservedInk,
    '--on-dark': plate.onDark,
    '--plate-ink': plate.plateInk,
    '--plate-hatch-a': plate.plateHatchA,
    '--plate-hatch-b': plate.plateHatchB,
    '--plate-hatch-line': plate.plateHatchLine,
    '--link-led': plate.linkLed,
    '--shadow': colors.shadow,
    '--f-display': fonts.display,
    '--f-body': fonts.body,
    '--f-mono': fonts.mono,
    'color-scheme': scheme,
  };
  const body = Object.entries(vars)
    .map(([name, value]) => `${name}:${value}`)
    .join(';');
  return `:root{${body}}`;
}
