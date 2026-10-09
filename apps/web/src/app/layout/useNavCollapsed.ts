import { useCallback, useState } from 'react';

/** '1' = icons only, '0' = labels. Kept per browser. */
export const NAV_KEY = 'simbox.nav';

const isPhone = () => typeof matchMedia === 'function' && matchMedia('(max-width: 820px)').matches;

function read(): string | null {
  try {
    return localStorage.getItem(NAV_KEY);
  } catch {
    return null;
  }
}

function write(collapsed: boolean): void {
  try {
    localStorage.setItem(NAV_KEY, collapsed ? '1' : '0');
  } catch {
    /* storage blocked: lasts for this visit */
  }
}

/** The side menu folds to icons. Phones start folded, because the open menu covers the page. */
export function useNavCollapsed() {
  const [collapsed, setCollapsed] = useState(() => {
    const saved = read();
    return saved === null ? isPhone() : saved === '1';
  });

  const toggle = useCallback(() => {
    const next = !collapsed;
    write(next);
    setCollapsed(next);
  }, [collapsed]);

  const collapseOnPhone = useCallback(() => {
    if (isPhone()) setCollapsed(true);
  }, []);

  return { collapsed, toggle, collapseOnPhone };
}
