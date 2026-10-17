import { GlobalStyles, ThemeProvider } from '@mui/material';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { createContextWithRequiredProvider } from '../ui/createContextWithRequiredProvider';
import { cssVariables } from './cssVariables';
import { applyScheme, saveScheme, savedScheme, systemScheme } from './scheme';
import { createAppTheme, type Scheme } from './theme';

interface SchemeContextValue {
  scheme: Scheme;
  setScheme: (s: Scheme) => void;
}

const [SchemeContext, useScheme] = createContextWithRequiredProvider<SchemeContextValue>('useScheme', 'SchemeProvider');

export { useScheme };

/** Follows the system until the user picks light or dark; then remembers the pick. */
export function SchemeProvider({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState<Scheme | null>(savedScheme);
  const [system, setSystem] = useState<Scheme>(systemScheme);
  const scheme = chosen ?? system;

  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setSystem(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    applyScheme(scheme);
  }, [scheme]);

  const value = useMemo<SchemeContextValue>(
    () => ({
      scheme,
      setScheme: (s) => {
        saveScheme(s);
        setChosen(s);
      },
    }),
    [scheme],
  );
  const theme = useMemo(() => createAppTheme(scheme), [scheme]);
  const variables = useMemo(() => cssVariables(theme, scheme), [theme, scheme]);

  return (
    <SchemeContext value={value}>
      <ThemeProvider theme={theme}>
        <GlobalStyles styles={variables} />
        {children}
      </ThemeProvider>
    </SchemeContext>
  );
}
