import { type ObjectKind } from '@simbox/contracts';
import { type ReactNode, useCallback, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { createContextWithRequiredProvider } from '../../ui/createContextWithRequiredProvider';

export interface DrawerTarget {
  kind: ObjectKind;
  id: string;
  /** Shown as the title while the item loads. */
  name: string;
  /** Bumped on every open, so reopening an item mounts the drawer afresh and reloads it. */
  nonce: number;
}

interface DrawerApi {
  current: DrawerTarget | null;
  open: (kind: ObjectKind, id: string, name: string) => void;
  close: () => void;
}

const [DrawerContext, useDrawer] = createContextWithRequiredProvider<DrawerApi>('useDrawer', 'DrawerProvider');

export { useDrawer };

/**
 * The details panel on the right. It closes when you go to another page. Opening an item shows what is cached at once and reloads it in the background
 * (no "Loading�" flash for an item seen before); the open drawer also reloads on focus and every 30 s.
 */
export function DrawerProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<DrawerTarget | null>(null);
  const nonce = useRef(0);

  // The drawer belongs to the page it was opened on: going to another page closes it. (Changing only the
  // query string, e.g. a filter or the front/rear switch, stays on the same page and keeps it open.)
  const { pathname } = useLocation();
  const [drawerPathname, setDrawerPathname] = useState(pathname);
  if (pathname !== drawerPathname) {
    setDrawerPathname(pathname);
    setCurrent(null);
  }

  const open = useCallback((kind: ObjectKind, id: string, name: string) => {
    nonce.current += 1;
    setCurrent({ kind, id, name, nonce: nonce.current });
  }, []);
  const close = useCallback(() => setCurrent(null), []);

  const api = useMemo(() => ({ current, open, close }), [current, open, close]);
  return <DrawerContext value={api}>{children}</DrawerContext>;
}
