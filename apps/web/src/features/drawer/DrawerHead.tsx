import { Stack } from '@mui/material';
import { Button } from '../../ui/Button';
import { CloseButton } from '../../ui/CloseButton';

export function DrawerHead({
  eyebrow,
  title,
  onClose,
  onShowQr,
  showOpenInSima,
}: {
  eyebrow: string;
  title: string;
  onClose: () => void;
  onShowQr?: () => void;
  /** A placeholder: the button does nothing yet. */
  showOpenInSima?: boolean;
}) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap="10px" mb="12px">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      <Stack direction="row" alignItems="center" gap="6px">
        {onShowQr && (
          <Button small onClick={onShowQr}>
            QR code
          </Button>
        )}
        {showOpenInSima && <Button small>Open in Sima</Button>}
        <CloseButton onClick={onClose} />
      </Stack>
    </Stack>
  );
}
