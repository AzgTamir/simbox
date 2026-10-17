import { Box } from '@mui/material';
import { Tools } from '../../ui/layout';
import { plural } from '../../ui/format';
import { useToast } from '../../ui/toasts/ToastProvider';
import { Button } from '../../ui/Button';

/** "3 results · link to this search", with Copy link. */
export function ShareLine({ total, link }: { total: number; link: string }) {
  const toast = useToast();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${link}`);
      toast.show('Link copied.');
    } catch {
      toast.show('Copying is blocked here. Select the link and copy it.');
    }
  };
  return (
    <Tools fontSize={13}>
      <span className="muted">{plural(total, 'result')} · link to this search</span>
      <Box
        component="code"
        id="share-link"
        sx={{
          bgcolor: 'var(--surface-2)',
          border: 1,
          borderColor: 'divider',
          px: 1,
          py: '3px',
          borderRadius: '4px',
          overflowWrap: 'anywhere',
          minWidth: 0,
        }}
      >
        {link}
      </Box>
      <Button small onClick={() => void copy()}>
        Copy link
      </Button>
    </Tools>
  );
}
