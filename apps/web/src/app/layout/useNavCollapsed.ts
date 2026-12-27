import { useCallback, useState } from 'react';
import { PHONE_QUERY } from '../../theme/theme';
import { readStorage, writeStorage } from '../../ui/safeStorage';

/** '1' = icons only, '0' = labels. */
export const NAV_KEY = 'simbox.nav';

const isPhone = () => typeof matchMedia === 'function' && matchMedia(PHONE_QUERY).matches;

/** The side menu folds to icons. Phones start folded, because the open menu covers the page. */
export function useNavCollapsed() {
  const [collapsed, setCollapsed] = useState(() => {
    const saved = readStorage(NAV_KEY);
    return saved === null ? isPhone() : saved === '1';
  });

  const toggle = useCallback(() => {
    const next = !collapsed;
    writeStorage(NAV_KEY, next ? '1' : '0');
    setCollapsed(next);
  }, [collapsed]);

  const collapseOnPhone = useCallback(() => {
    if (isPhone()) setCollapsed(true);
  }, []);

  return { collapsed, toggle, collapseOnPhone };
}
