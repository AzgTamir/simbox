import { Skeleton } from '@mui/material';
import { type ReactNode } from 'react';

const SCREEN_READER_ONLY = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const;

/**
 * The one loading state: a status region with skeletons. Pass `children` shaped like what is loading, so the page
 * doesn't jump when it arrives.
 */
export function Loading({
  label = 'Loading…',
  lines = 3,
  children,
}: {
  /** What a screen reader says. */
  label?: string;
  lines?: number;
  children?: ReactNode;
}) {
  return (
    <div role="status" aria-busy="true" className="loading">
      <span style={SCREEN_READER_ONLY}>{label}</span>
      {children ?? <SkeletonLines lines={lines} />}
    </div>
  );
}

function SkeletonLines({ lines }: { lines: number }) {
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

export function SkeletonBlock({ width = '100%', height }: { width?: number | string; height: number | string }) {
  return <Skeleton variant="rounded" animation="wave" width={width} height={height} sx={{ flex: 'none' }} />;
}
