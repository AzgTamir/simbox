import { type ObjectKind } from '@simbox/contracts';
import { useCallback } from 'react';
import { isOpenItem, useDrawer } from './DrawerProvider';

export function useOpenItem(kind: ObjectKind, id: string, name: string) {
  const { open, current } = useDrawer();
  const openItem = useCallback(() => open(kind, id, name), [open, kind, id, name]);
  return { isOpen: isOpenItem(current, kind, id), open: openItem };
}
