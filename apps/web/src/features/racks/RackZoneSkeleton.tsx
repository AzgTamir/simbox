import { Loading, SkeletonBlock } from '../../ui/Loading';

/**
 * Stands in for the room while it loads: the same room bar and a rack-sized block, so the page doesn't jump.
 * A rack is U × 42 tall plus its frame and caption (--u is the stylesheet's U size); other heights adjust once loaded.
 */
export function RackZoneSkeleton() {
  return (
    <Loading label="Loading the room…">
      <SkeletonBlock height={36} width="min(320px, 100%)" />
      <div className="racks">
        <SkeletonBlock width={284} height="calc(var(--u) * 42 + 48px)" />
        <SkeletonBlock width={284} height="calc(var(--u) * 42 + 48px)" />
      </div>
    </Loading>
  );
}
