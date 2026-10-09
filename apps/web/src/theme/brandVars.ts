import { palette } from './palette';

/** The brand colors as CSS variables, so the stylesheet never repeats a hex value from palette.ts. */
export const brandVars = `:root{--c1:${palette.color1};--c2:${palette.color2};--c3:${palette.color3}}`;
