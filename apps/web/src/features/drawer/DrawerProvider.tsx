import { type ObjectKind } from '@simbox/contracts';
import { type ReactNode, useCallback, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { createContextWithRequiredProvider } from '../../ui/createContextWithRequiredProvider';
import { formatItemParam, ITEM_PARAM, parseItemParam } from './itemParam';

export interface DrawerTarget {
  kind: ObjectKind;
  id: string;
  /** Shown as the title while the item loads (empty when the page was opened from a link). */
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

/** The item the drawer shows, if it is the one the open page's address names. */
export const isOpenItem = (current: DrawerTarget | null, kind: string, id: string): boolean =>
  current?.kind === kind && current.id === id;

/**
 * The details panel on the right. Which item it shows is in the address (`?item=kind:id`): clicking an item adds it,
 * closing removes it, another page's menu link drops it, and a shared link opens the page with the item showing.
 * Opening an item shows what is cached at once and reloads it in the background (no "Loading…" flash for an item
 * seen before); the open drawer also reloads on focus and every 30 s.
 */
export function DrawerProvider({ children }: { children: ReactNode }) {
  const [params, setParams] = useSearchParams();
  const raw = params.get(ITEM_PARAM);
  const [opened, setOpened] = useState({ raw: '', name: '', nonce: 0 });
  const nonce = useRef(0);

  const open = useCallback(
    (kind: ObjectKind, id: string, name: string) => {
      nonce.current += 1;
      const value = formatItemParam(kind, id);
      setOpened({ raw: value, name, nonce: nonce.current });
      setParams((previous) => {
        const next = new URLSearchParams(previous);
        next.set(ITEM_PARAM, value);
        return next;
      });
    },
    [setParams],
  );
  const close = useCallback(() => {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.delete(ITEM_PARAM);
      return next;
    });
  }, [setParams]);

  const current = useMemo<DrawerTarget | null>(() => {
    const item = parseItemParam(raw);
    if (!item) return null;
    const ours = opened.raw === raw;
    return { ...item, name: ours ? opened.name : '', nonce: ours ? opened.nonce : 0 };
  }, [raw, opened]);

  const api = useMemo(() => ({ current, open, close }), [current, open, close]);
  return <DrawerContext value={api}>{children}</DrawerContext>;
}
