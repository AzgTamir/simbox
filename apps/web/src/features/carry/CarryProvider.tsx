import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { createContextWithRequiredProvider } from '../../ui/createContextWithRequiredProvider';
import { type PlaceSubject } from '../racks/subject';

interface CarryApi {
  /** The device waiting in the "Putting a device in a rack" tray. */
  subject: PlaceSubject | null;
  start: (s: PlaceSubject) => void;
  cancel: () => void;
  /** Called after any placement: the tray empties once its device is in a rack. */
  placed: (id: string) => void;
}

const [CarryContext, useCarry] = createContextWithRequiredProvider<CarryApi>('useCarry', 'CarryProvider');

export { useCarry };

export function CarryProvider({ children }: { children: ReactNode }) {
  const [subject, setSubject] = useState<PlaceSubject | null>(null);
  const cancel = useCallback(() => setSubject(null), []);
  const placed = useCallback((id: string) => setSubject((s) => (s?.id === id ? null : s)), []);
  const api = useMemo(() => ({ subject, start: setSubject, cancel, placed }), [subject, cancel, placed]);
  return <CarryContext value={api}>{children}</CarryContext>;
}
