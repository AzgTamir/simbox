import { Stack } from '@mui/material';
import { CloseButton } from '../../ui/CloseButton';

/** Kind, the item's name (the drawer's one h2) and a close button. */
export function DrawerHead({ eyebrow, title, onClose }: { eyebrow: string; title: string; onClose: () => void }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap="10px" mb="12px">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      <CloseButton onClick={onClose} />
    </Stack>
  );
}
