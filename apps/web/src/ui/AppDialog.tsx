import { Dialog } from '@mui/material';
import { type ReactNode, useId } from 'react';

/** Every form opens in one of these: a title, a close button, Escape closes it. */
export function AppDialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const titleId = useId();
  return (
    <Dialog
      open
      onClose={onClose}
      aria-labelledby={titleId}
      maxWidth={false}
      slotProps={{ paper: { className: 'modal' } }}
    >
      <div className="modal-head">
        <h2 id={titleId}>{title}</h2>
        <button className="icon-btn" type="button" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </div>
      {children}
    </Dialog>
  );
}
