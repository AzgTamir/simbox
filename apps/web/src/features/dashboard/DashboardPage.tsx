import { useDashboard } from '../../api/dashboard.queries';
import { PageQuery } from '../../ui/PageQuery';
import { WorkHead } from '../../ui/WorkHead';
import { Widget, WidgetGrid } from './Widget';
import { WidgetsSkeleton } from './WidgetsSkeleton';

/** Your projects at a glance. The API picks the widgets; this page only lays them out. */
export function DashboardPage() {
  const q = useDashboard();
  return (
    <PageQuery
      title="the dashboard"
      queries={[q]}
      fallback={
        <>
          <WorkHead eyebrow="Your projects" title="Dashboard" />
          <WidgetsSkeleton />
        </>
      }
    >
      {() => {
        const d = q.data!;
        const names = d.projects.map((p) => p.name).join(' · ') || 'none';
        return (
          <>
            <WorkHead eyebrow={`Your projects · ${names}`} title="Dashboard" />
            {d.projects.length === 0 ? (
              <p className="hint">You are not in any project yet.</p>
            ) : (
              <WidgetGrid>
                {d.widgets.map((w) => (
                  <Widget key={w.key} w={w} />
                ))}
              </WidgetGrid>
            )}
          </>
        );
      }}
    </PageQuery>
  );
}
