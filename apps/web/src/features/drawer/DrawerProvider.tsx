import { type ObjectKind } from '@simbox/contracts';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { keys } from '../../api/keys';

export interface DrawerTarget {
  kind: ObjectKind;
  id: string;
  /** Shown as the title while the item loads. */
  name: string;
  /** Bumped on every open, so reopening an item loads it again. */
  nonce: number;
}

interface DrawerApi {
  current: DrawerTarget | null;
  open: (kind: ObjectKind, id: string, name: string) => void;
  close: () => void;
}

const DrawerContext = createContext<DrawerApi | null>(null);

/** The details panel on the right. Opening an item always loads it fresh. */
export function DrawerProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [current, setCurrent] = useState<DrawerTarget | null>(null);
  const nonce = useRef(0);

  const open = useCallback(
    (kind: ObjectKind, id: string, name: string) => {
      qc.removeQueries({ queryKey: keys.item(kind, id), exact: true });
      nonce.current += 1;
      setCurrent({ kind, id, name, nonce: nonce.current });
    },
    [qc],
  );
  const close = useCallback(() => setCurrent(null), []);

  const api = useMemo(() => ({ current, open, close }), [current, open, close]);
  return <DrawerContext.Provider value={api}>{children}</DrawerContext.Provider>;
}

export function useDrawer(): DrawerApi {
  const ctx = useContext(DrawerContext);
  if (!ctx) throw new Error('useDrawer needs <DrawerProvider>');
  return ctx;
}
