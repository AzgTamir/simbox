import { useEffect, useState } from 'react';
import { useItemDetail } from '../../api/items.queries';
import { toApiError } from '../../api/api-error';
import { useLabMaybe } from '../../capabilities/LabContext';
import { kindLabel } from '../../object-kinds/kinds';
import { detailFor } from '../../object-kinds/registry';
import { ApiErrorAlert } from '../../ui/ApiErrorAlert';
import { Loading } from '../../ui/Loading';
import { RefreshFailedNotice } from '../../ui/RefreshFailedNotice';
import { QrDialog } from '../qr/QrDialog';
import { DrawerHead } from './DrawerHead';
import { itemShareUrl } from './itemShareUrl';
import { type DrawerTarget, useDrawer } from './DrawerProvider';
import { Button } from '../../ui/Button';
import { Tools } from '../../ui/layout';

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
  const [qrOpen, setQrOpen] = useState(false);
  const head = (
    <DrawerHead
      eyebrow={kindLabel(q.data?.item.kind ?? target.kind)}
      title={title}
      onClose={onClose}
      onShowQr={q.data ? () => setQrOpen(true) : undefined}
      showOpenInSima={!!q.data}
    />
  );

  // Cached data shows at once and reloads in the background. If the reload says the item is gone or hidden now
  // (changed outside the UI), say so instead of showing the old copy.
  const error = q.isError ? toApiError(q.error) : null;
  const goneNow = error?.status === 403 || error?.status === 404;
  if (q.data && !goneNow) {
    const Detail = detailFor(q.data.item.kind);
    return (
      <>
        {head}
        <RefreshFailedNotice queries={[q]} />
        <Detail detail={q.data} />
        {qrOpen && <QrDialog url={itemShareUrl(q.data)} name={title} onClose={() => setQrOpen(false)} />}
      </>
    );
  }
  if (error) {
    return (
      <>
        {head}
        <ApiErrorAlert title={`Couldn't load ${target.name}`} error={error} />
        {error.status !== 403 && error.status !== 404 && (
          <Tools mb="14px">
            <Button small onClick={() => void q.refetch()}>
              Try again
            </Button>
          </Tools>
        )}
      </>
    );
  }
  return (
    <>
      {head}
      <Loading />
    </>
  );
}
