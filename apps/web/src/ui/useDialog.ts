import { useCallback, useState } from 'react';

/** Which of a screen's dialogs is open, if any. */
export function useDialog<T>() {
  const [open, setOpen] = useState<T | null>(null);
  const close = useCallback(() => setOpen(null), []);
  return { open, show: setOpen, close };
}
