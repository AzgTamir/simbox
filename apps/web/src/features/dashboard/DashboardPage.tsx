import { useDashboard } from '../../api/dashboard.api';
import { PageQuery } from '../../ui/PageQuery';
import { WorkHead } from '../../ui/WorkHead';
import { Widget } from './Widget';

/** Your projects at a glance. The API picks the widgets; this page only lays them out. */
export function DashboardPage() {
  const q = useDashboard();
  return (
    <PageQuery title="the dashboard" queries={[q]}>
      {() => {
        const d = q.data!;
        const names = d.projects.map((p) => p.name).join(' · ') || 'none';
        return (
          <>
            <WorkHead eyebrow={`Your projects · ${names}`} title="Dashboard" />
            {d.projects.length === 0 ? (
              <p className="hint">You are not in any project yet.</p>
            ) : (
              <div className="widgets">
                {d.widgets.map((w) => (
                  <Widget key={w.key} w={w} />
                ))}
              </div>
            )}
          </>
        );
      }}
    </PageQuery>
  );
}
