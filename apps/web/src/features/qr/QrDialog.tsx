import { Stack, Typography } from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import { useRef } from 'react';
import { AppDialog } from '../../ui/AppDialog';
import { Button } from '../../ui/Button';

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** A QR code that opens this item, to print on a label or save. */
export function QrDialog({ url, name, onClose }: { url: string; name: string; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const svg = () => box.current?.querySelector('svg')?.outerHTML ?? '';

  const download = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([svg()], { type: 'image/svg+xml' }));
    link.download = `${name}-qr.svg`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const print = () => {
    const w = window.open('', '_blank', 'width=420,height=520');
    if (!w) return;
    w.document.write(
      `<title>${escapeHtml(name)}</title><body style="font:600 20px sans-serif;text-align:center;margin:24px">` +
        `<div style="width:260px;margin:0 auto">${svg()}</div><p>${escapeHtml(name)}</p></body>`,
    );
    w.document.close();
    w.focus();
    w.print();
  };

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
          <Button onClick={download}>Download SVG</Button>
          <Button primary onClick={print}>
            Print label
          </Button>
        </Stack>
      </Stack>
    </AppDialog>
  );
}
