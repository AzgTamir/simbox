import { createTheme, lighten, type Theme } from '@mui/material/styles';
import { palette } from './palette';

export type Scheme = 'light' | 'dark';

const fonts = {
  body: '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
  display: '"Barlow Condensed", "Arial Narrow", system-ui, sans-serif',
};

/** MUI theme for one scheme. Both come from the same three palette colors. */
export function createAppTheme(scheme: Scheme): Theme {
  const dark = scheme === 'dark';
  const lift = (c: string) => (dark ? lighten(c, 0.4) : c);
  return createTheme({
    palette: {
      mode: scheme,
      primary: { main: lift(palette.color1) },
      secondary: { main: lift(palette.color2) },
      info: { main: lift(palette.color3) },
      background: dark ? { default: '#0c1314', paper: '#131c1e' } : { default: '#eef2f2', paper: '#ffffff' },
    },
    shape: { borderRadius: 6 },
    typography: {
      fontFamily: fonts.body,
      h1: { fontFamily: fonts.display },
      h2: { fontFamily: fonts.display },
      h3: { fontFamily: fonts.display },
    },
    transitions: { duration: { enteringScreen: 120, leavingScreen: 90 } },
    components: {
      MuiDialog: { styleOverrides: { paper: { backgroundImage: 'none' } } },
    },
  });
}
