import { cssVariables } from './cssVariables';
import { palette, schemeColors } from './palette';
import { createAppTheme, type Scheme } from './theme';

const variablesOf = (scheme: Scheme) => cssVariables(createAppTheme(scheme), scheme);

describe('cssVariables', () => {
  it('passes the three brand colors through unchanged', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const css = variablesOf(scheme);
      expect(css).toContain(`--c1:${palette.color1}`);
      expect(css).toContain(`--c2:${palette.color2}`);
      expect(css).toContain(`--c3:${palette.color3}`);
    }
  });

  it('writes the page, card and text colors of the scheme from the theme', () => {
    expect(variablesOf('light')).toContain(`--bg:${schemeColors.light.background}`);
    expect(variablesOf('dark')).toContain(`--bg:${schemeColors.dark.background}`);
    expect(variablesOf('dark')).toContain(`--ink:${schemeColors.dark.ink}`);
    expect(variablesOf('dark')).toContain('color-scheme:dark');
  });

  it('lightens the accent in the dark scheme, so it stays readable', () => {
    expect(variablesOf('light')).toContain(`--accent:${palette.color1}`);
    expect(variablesOf('dark')).not.toContain(`--accent:${palette.color1}`);
  });
});
