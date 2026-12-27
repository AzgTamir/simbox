import { Loading, SkeletonBlock } from '../../ui/Loading';
import { WidgetGrid } from './WidgetGrid';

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
