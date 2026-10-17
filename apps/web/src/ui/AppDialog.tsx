import { Dialog, DialogTitle, Stack } from '@mui/material';
import { type ReactNode, use, useId } from 'react';
import { CloseButton } from './CloseButton';
import { RefreshFailedNotice } from './RefreshFailedNotice';
import { DialogQueriesContext } from './refreshFailedQueries';

/** Every form opens in one of these: a title, a close button, Escape closes it. */
export function AppDialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const titleId = useId();
  const queries = use(DialogQueriesContext);
  return (
    <Dialog open onClose={onClose} aria-labelledby={titleId} maxWidth={false}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" gap="10px" mb="12px">
        <DialogTitle id={titleId} sx={{ p: 0, fontSize: 24, lineHeight: 1.1 }}>
          {title}
        </DialogTitle>
        <CloseButton onClick={onClose} />
      </Stack>
      <RefreshFailedNotice queries={queries} />
      {children}
    </Dialog>
  );
}
