import { Box } from '@mui/material';
import { Button } from '../../ui/Button';
import { plural } from '../../ui/format';
import { Tools } from '../../ui/layout';
import { useCopyToClipboard } from '../../ui/useCopyToClipboard';

export function ShareLine({ total, link }: { total: number; link: string }) {
  const copy = useCopyToClipboard();
  const copyLink = () =>
    void copy(`${window.location.origin}${link}`, {
      copied: 'Link copied.',
      blocked: 'Copying is blocked here. Select the link and copy it.',
    });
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
      <Button small onClick={copyLink}>
        Copy link
      </Button>
    </Tools>
  );
}
