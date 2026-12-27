import { useEffect } from 'react';

/** Escape closes the drawer, unless a dialog is open (Escape closes that first). */
export function useEscapeCloses(close: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('[role="dialog"]')) close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close, active]);
}
