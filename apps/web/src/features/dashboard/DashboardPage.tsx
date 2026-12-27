import { type DashboardDto } from '@simbox/contracts';
import { useDashboard } from '../../api/dashboard.queries';
import { PageQuery } from '../../ui/PageQuery';
import { WorkHead } from '../../ui/WorkHead';
import { Widget } from './Widget';
import { WidgetGrid } from './WidgetGrid';
import { WidgetsSkeleton } from './WidgetsSkeleton';

/** The caller's projects at a glance. The API picks the widgets; this page only lays them out. */
export function DashboardPage() {
  const dashboard = useDashboard();
  return (
    <PageQuery
      title="the dashboard"
      queries={[dashboard]}
      fallback={
        <>
          <WorkHead eyebrow="Your projects" title="Dashboard" />
          <WidgetsSkeleton />
        </>
      }
    >
      {() => <Dashboard data={dashboard.data!} />}
    </PageQuery>
  );
}

function Dashboard({ data }: { data: DashboardDto }) {
  const projectNames = data.projects.map((p) => p.name).join(' · ') || 'none';
  return (
    <>
      <WorkHead eyebrow={`Your projects · ${projectNames}`} title="Dashboard" />
      {data.projects.length === 0 ? (
        <p className="hint">You are not in any project yet.</p>
      ) : (
        <WidgetGrid>
          {data.widgets.map((w) => (
            <Widget key={w.key} w={w} />
          ))}
        </WidgetGrid>
      )}
    </>
  );
}
