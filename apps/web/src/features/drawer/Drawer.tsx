import { useLabMaybe } from '../../lab/LabContext';
import { DrawerBody } from './DrawerBody';
import { useDrawer } from './DrawerProvider';
import { useEscapeCloses } from './useEscapeCloses';

export function Drawer() {
  const { current, close } = useDrawer();
  const lab = useLabMaybe();
  useEscapeCloses(close, !!current);
  if (!current || !lab) return null;
  return (
    <aside id="drawer" aria-label="Details">
      <DrawerBody key={`${current.kind}:${current.id}:${current.nonce}`} target={current} onClose={close} />
    </aside>
  );
}
