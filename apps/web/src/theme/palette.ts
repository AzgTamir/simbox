/**
 * The only place brand colors live. Developers change them here; users can't.
 * Light and dark are both worked out from these three (theme.ts, brandVars.ts).
 */
export const palette = {
  color1: '#1d6b74', // primary: buttons, links, devices
  color2: '#b8692a', // secondary: your rack space, PDUs, office gear
  color3: '#4a55a8', // tertiary: DC and serial switches
} as const;

/**
 * Every other color, per scheme: page and card surfaces, text, lines, status colors and the rack drawing's greys.
 * theme.ts feeds these to MUI and cssVariables.ts to the stylesheet, so nothing else in the app sets a color.
 */
export const schemeColors = {
  light: {
    background: '#eef2f2',
    surface: '#ffffff',
    surfaceRaised: '#f4f7f7',
    ink: '#152224',
    muted: '#56686a',
    line: '#d3dddd',
    ok: '#2e8a50',
    bad: '#bf3a30',
    warn: '#9a6210',
    rackFrame: '#273235',
    rackBackground: '#f8fafa',
    rackUnitLine: '#e4eaea',
    panelDark: '#1c2628',
    portEmpty: '#3b494b',
    railInk: '#9fb0b2',
    hatchA: '#e2e8e9',
    hatchB: '#f2f5f5',
    shadow: '0 12px 32px rgba(12, 24, 26, 0.18)',
  },
  dark: {
    background: '#0c1314',
    surface: '#131c1e',
    surfaceRaised: '#172225',
    ink: '#e1eaea',
    muted: '#94a5a7',
    line: '#28373a',
    ok: '#4fc27c',
    bad: '#ef6b5f',
    warn: '#e2a54c',
    rackFrame: '#070b0c',
    rackBackground: '#0f171a',
    rackUnitLine: '#1b272a',
    panelDark: '#091012',
    portEmpty: '#2c3b3e',
    railInk: '#5f7174',
    hatchA: '#1d292c',
    hatchB: '#152023',
    shadow: '0 12px 32px rgba(0, 0, 0, 0.55)',
  },
} as const;

/** Rack frames, brackets and faceplates stay dark in both schemes. */
export const darkPlateColors = {
  zeroU: '#151d1f',
  reserved: '#5d6b6d',
  reservedInk: '#e8eeee',
  onDark: '#ffffff',
  plateInk: '#8fa2a4',
  plateHatchA: '#3b4648',
  plateHatchB: '#263032',
  plateHatchLine: '#596769',
  linkLed: '#59e08b',
} as const;
