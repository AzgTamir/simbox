/**
 * The only place brand colors live. Developers change them here; users can't.
 * Light and dark are both worked out from these three (theme.ts, brandVars.ts).
 */
export const palette = {
  color1: '#1d6b74', // primary: buttons, links, devices
  color2: '#b8692a', // secondary: your rack space, PDUs, office gear
  color3: '#4a55a8', // tertiary: DC and serial switches
} as const;
