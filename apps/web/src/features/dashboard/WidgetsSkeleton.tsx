import { WidgetGrid } from './Widget';
import { Loading, SkeletonBlock } from '../../ui/Loading';

/** Cards where the widgets will be, in the same grid as the widgets. */
export function WidgetsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <Loading label="Loading the dashboard…">
      <WidgetGrid>
        {Array.from({ length: count }, (_, i) => (
          <SkeletonBlock key={i} height={168} />
        ))}
      </WidgetGrid>
    </Loading>
  );
}
