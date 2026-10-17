import { IconButton } from '@mui/material';

/** A small × that closes a dialog, the drawer or a toast. `label` is its accessible name. */
export function CloseButton({ label = 'Close', onClick }: { label?: string; onClick: () => void }) {
  return (
    <IconButton size="small" aria-label={label} onClick={onClick} sx={{ fontSize: 22, lineHeight: 1, px: 1 }}>
      ×
    </IconButton>
  );
}
