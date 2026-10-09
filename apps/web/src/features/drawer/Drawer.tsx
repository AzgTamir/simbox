import { useEffect } from 'react';
import { useItemDetail } from '../../api/items.api';
import { toApiError } from '../../api/api-error';
import { useLabMaybe } from '../../capabilities/LabContext';
import { kindLabel } from '../../object-kinds/kinds';
import { detailFor } from '../../object-kinds/registry';
import { ApiErrorAlert } from '../../ui/ApiErrorAlert';
import { DrawerHead } from './DrawerHead';
import { type DrawerTarget, useDrawer } from './DrawerProvider';

/** Escape closes the drawer, unless a dialog is open (Escape closes that first). */
function useEscapeCloses(close: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('[role="dialog"]')) close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close, active]);
}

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

function DrawerBody({ target, onClose }: { target: DrawerTarget; onClose: () => void }) {
  const q = useItemDetail(target.kind, target.id);
  const title = q.data?.item.name ?? target.name;
  const head = <DrawerHead eyebrow={kindLabel(q.data?.item.kind ?? target.kind)} title={title} onClose={onClose} />;

  if (q.data) {
    const Detail = detailFor(q.data.item.kind);
    return (
      <>
        {head}
        <Detail detail={q.data} />
      </>
    );
  }
  if (q.isError) {
    const error = toApiError(q.error);
    return (
      <>
        {head}
        <ApiErrorAlert title={`Couldn't load ${target.name}`} error={error} />
        {error.status !== 403 && error.status !== 404 && (
          <div className="dr-actions">
            <button className="btn sm" type="button" onClick={() => void q.refetch()}>
              Try again
            </button>
          </div>
        )}
      </>
    );
  }
  return (
    <>
      {head}
      <p className="loading" aria-busy="true">
        Loading…
      </p>
    </>
  );
}
