import { GlobalStyles, ThemeProvider } from '@mui/material';
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { brandVars } from './brandVars';
import { applyScheme, saveScheme, savedScheme, systemScheme } from './scheme';
import { createAppTheme, type Scheme } from './theme';

interface SchemeContextValue {
  scheme: Scheme;
  setScheme: (s: Scheme) => void;
}

const SchemeContext = createContext<SchemeContextValue | null>(null);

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

  return (
    <SchemeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <GlobalStyles styles={brandVars} />
        {children}
      </ThemeProvider>
    </SchemeContext.Provider>
  );
}

export function useScheme(): SchemeContextValue {
  const ctx = useContext(SchemeContext);
  if (!ctx) throw new Error('useScheme needs <SchemeProvider>');
  return ctx;
}
