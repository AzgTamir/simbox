/** Pointer → rack U math for drags. The U size is measured from the page, so any layout works. */

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi);

/** Which U of the item you grabbed, counted from its top (0 = top U). */
export function grabUnit(pointerY: number, itemTop: number, uPx: number, h: number): number {
  return clamp(Math.floor((pointerY - itemTop) / uPx), 0, Math.max(0, h - 1));
}

/** The lowest U the item lands on when the pointer is at `pointerY` over a rack body. */
export function lowUnitAt(opts: {
  pointerY: number;
  bodyTop: number;
  bodyHeight: number;
  rackHeight: number;
  grabU: number;
  h: number;
}): number {
  const uPx = opts.bodyHeight / opts.rackHeight;
  const cursorU = opts.rackHeight - Math.floor((opts.pointerY - opts.bodyTop) / uPx);
  return cursorU + opts.grabU - opts.h + 1;
}
