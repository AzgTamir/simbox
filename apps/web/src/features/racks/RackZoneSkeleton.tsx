import { Loading, SkeletonBlock } from '../../ui/Loading';

/** The room bar and two 42U racks, so the page doesn't jump when the room arrives. */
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
