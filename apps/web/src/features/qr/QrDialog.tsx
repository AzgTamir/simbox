import { Stack, Typography } from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import { useRef } from 'react';
import { AppDialog } from '../../ui/AppDialog';
import { Button } from '../../ui/Button';
import { downloadSvg, printQrLabel } from './qrExport';

export function QrDialog({ url, name, onClose }: { url: string; name: string; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const svg = () => box.current?.querySelector('svg')?.outerHTML ?? '';

  return (
    <AppDialog title="QR code" onClose={onClose}>
      <Stack alignItems="center" gap="12px" sx={{ minWidth: 260 }}>
        <div ref={box} style={{ background: '#fff', padding: 12, lineHeight: 0 }}>
          <QRCodeSVG value={url} size={240} marginSize={0} title={`QR code for ${name}`} />
        </div>
        <Typography fontWeight={600}>{name}</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ wordBreak: 'break-all', maxWidth: 260 }}>
          {url}
        </Typography>
        <Stack direction="row" gap={1}>
          <Button onClick={() => downloadSvg(svg(), `${name}-qr.svg`)}>Download SVG</Button>
          <Button primary onClick={() => printQrLabel(svg(), name)}>
            Print label
          </Button>
        </Stack>
      </Stack>
    </AppDialog>
  );
}
