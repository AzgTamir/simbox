import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useDrawer } from '../drawer/DrawerProvider';
import { type PlaceSubject } from '../racks/subject';
import { useCarry } from './CarryProvider';

/**
 * "Put in a rack": opens Sites & racks with the device in a tray, ready to drag.
 * Returns false for 0U items: they go on a side strip, so the caller opens the Move dialog instead.
 */
export function usePutInRack(): (s: PlaceSubject) => boolean {
  const carry = useCarry();
  const drawer = useDrawer();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return useCallback(
    (s: PlaceSubject) => {
      if (s.h === 0) return false;
      carry.start(s);
      drawer.close();
      if (!pathname.startsWith('/sites')) navigate('/sites');
      return true;
    },
    [carry, drawer, navigate, pathname],
  );
}
