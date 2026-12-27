import { type ObjectKind } from '@simbox/contracts';
import { type ReactNode, useCallback, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { createContextWithRequiredProvider } from '../../ui/createContextWithRequiredProvider';
import { formatItemParam, ITEM_PARAM, parseItemParam } from './itemParam';

export interface DrawerTarget {
  kind: ObjectKind;
  id: string;
  /** The title while the item loads; empty when the page was opened from a link. */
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

export const isOpenItem = (current: DrawerTarget | null, kind: string, id: string): boolean =>
  current?.kind === kind && current.id === id;

const withItemParam = (previous: URLSearchParams, value: string | null): URLSearchParams => {
  const next = new URLSearchParams(previous);
  if (value) next.set(ITEM_PARAM, value);
  else next.delete(ITEM_PARAM);
  return next;
};

/**
 * Which item the drawer shows lives in the address (`?item=kind:id`): opening adds it, closing removes it, another
 * page's menu link drops it, and a shared link opens the page with the item showing.
 */
export function DrawerProvider({ children }: { children: ReactNode }) {
  const [params, setParams] = useSearchParams();
  const raw = params.get(ITEM_PARAM);
  const [opened, setOpened] = useState({ raw: '', name: '', nonce: 0 });
  const nonce = useRef(0);

  const open = useCallback(
    (kind: ObjectKind, id: string, name: string) => {
      const value = formatItemParam(kind, id);
      nonce.current += 1;
      setOpened({ raw: value, name, nonce: nonce.current });
      setParams((previous) => withItemParam(previous, value));
    },
    [setParams],
  );
  const close = useCallback(() => setParams((previous) => withItemParam(previous, null)), [setParams]);

  const current = useMemo<DrawerTarget | null>(() => {
    const item = parseItemParam(raw);
    if (!item) return null;
    const openedHere = opened.raw === raw;
    return { ...item, name: openedHere ? opened.name : '', nonce: openedHere ? opened.nonce : 0 };
  }, [raw, opened]);

  const api = useMemo(() => ({ current, open, close }), [current, open, close]);
  return <DrawerContext value={api}>{children}</DrawerContext>;
}
