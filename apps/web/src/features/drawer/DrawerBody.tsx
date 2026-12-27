import { StatusCodes } from 'http-status-codes';
import { useState } from 'react';
import { type ApiRequestError, toApiError } from '../../api/api-error';
import { useItemDetail } from '../../api/items.queries';
import { kindLabel } from '../../object-kinds/kinds';
import { detailFor } from '../../object-kinds/registry';
import { InlineError } from '../../ui/InlineError';
import { Loading } from '../../ui/Loading';
import { RefreshFailedNotice } from '../../ui/RefreshFailedNotice';
import { QrDialog } from '../qr/QrDialog';
import { DrawerHead } from './DrawerHead';
import { type DrawerTarget } from './DrawerProvider';
import { itemShareUrl } from './itemShareUrl';

/** Hidden from the user or deleted, possibly since it was last loaded. Trying again won't help. */
const isGoneOrHidden = (error: ApiRequestError | null) =>
  error?.status === StatusCodes.FORBIDDEN || error?.status === StatusCodes.NOT_FOUND;

export function DrawerBody({ target, onClose }: { target: DrawerTarget; onClose: () => void }) {
  const q = useItemDetail(target.kind, target.id);
  const [qrOpen, setQrOpen] = useState(false);
  const title = q.data?.item.name ?? target.name;
  const error = q.isError ? toApiError(q.error) : null;
  const head = (
    <DrawerHead
      eyebrow={kindLabel(q.data?.item.kind ?? target.kind)}
      title={title}
      onClose={onClose}
      onShowQr={q.data ? () => setQrOpen(true) : undefined}
      showOpenInSima={!!q.data}
    />
  );

  // Cached data shows at once and reloads in the background. A reload that finds the item gone or hidden wins over
  // the old copy.
  if (q.data && !isGoneOrHidden(error)) {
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
        <InlineError
          title={`Couldn't load ${target.name}`}
          error={error}
          onRetry={isGoneOrHidden(error) ? undefined : () => void q.refetch()}
        />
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
