import { Dialog, DialogTitle, Stack } from '@mui/material';
import { type ReactNode, useId } from 'react';
import { CloseButton } from './CloseButton';

export function AppDialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const titleId = useId();
  return (
    <Dialog open onClose={onClose} aria-labelledby={titleId} maxWidth={false}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" gap="10px" mb="12px">
        <DialogTitle id={titleId} sx={{ p: 0, fontSize: 24, lineHeight: 1.1 }}>
          {title}
        </DialogTitle>
        <CloseButton onClick={onClose} />
      </Stack>
      {children}
    </Dialog>
  );
}
