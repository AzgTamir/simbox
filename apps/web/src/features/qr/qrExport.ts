const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function downloadSvg(svg: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
}

/** Opens a small window with the code and the item's name, and prints it. False if pop-ups are blocked. */
export function printQrLabel(svg: string, name: string): boolean {
  const w = window.open('', '_blank', 'width=420,height=520');
  if (!w) return false;
  const title = escapeHtml(name);
  w.document.write(
    `<title>${title}</title><body style="font:600 20px sans-serif;text-align:center;margin:24px">` +
      `<div style="width:260px;margin:0 auto">${svg}</div><p>${title}</p></body>`,
  );
  w.document.close();
  w.focus();
  w.print();
  return true;
}
