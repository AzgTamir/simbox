import { Skeleton } from '@mui/material';
import { type ReactNode } from 'react';

/** Text for screen readers only (the skeleton itself says nothing). */
const SR_ONLY = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const;

/**
 * The one loading state: a `role="status"` region with skeletons in it. Everything that waits for data uses it
 * (pages, dialogs, the drawer, the rack zone, widgets), so loading looks and reads the same everywhere.
 * Pass `children` for a skeleton shaped like the thing that is loading, so the page doesn't jump when it arrives.
 */
export function Loading({
  label = 'Loading…',
  lines = 3,
  children,
}: {
  /** What a screen reader says. */
  label?: string;
  /** Plain text lines, when `children` is not given. */
  lines?: number;
  children?: ReactNode;
}) {
  return (
    <div role="status" aria-busy="true" className="loading">
      <span style={SR_ONLY}>{label}</span>
      {children ?? <SkeletonLines lines={lines} />}
    </div>
  );
}

/** Lines of text, the last one shorter. */
export function SkeletonLines({ lines = 3 }: { lines?: number }) {
  return (
    <>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton
          key={i}
          variant="text"
          animation="wave"
          width={i === lines - 1 ? '60%' : '100%'}
          sx={{ fontSize: 14 }}
        />
      ))}
    </>
  );
}

/** A block of a fixed size, e.g. a rack or a widget card. */
export function SkeletonBlock({ width = '100%', height }: { width?: number | string; height: number | string }) {
  return <Skeleton variant="rounded" animation="wave" width={width} height={height} sx={{ flex: 'none' }} />;
}
