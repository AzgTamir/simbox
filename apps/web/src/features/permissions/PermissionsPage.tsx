import { useSearchParams } from 'react-router';
import { usePermissions } from '../../api/permissions.queries';
import { useMe } from '../../api/session.queries';
import { useLab } from '../../capabilities/LabContext';
import { PageQuery } from '../../ui/PageQuery';
import { Seg } from '../../ui/Seg';
import { WorkHead } from '../../ui/WorkHead';
import { AccessTable } from './AccessTable';

/** Who can use each project you manage, read-only. Permissions are managed in SIMS; SimBox stores nothing. */
export function PermissionsPage() {
  const { caps, ref } = useLab();
  const me = useMe();
  const [params, setParams] = useSearchParams();
  const projects = ref.projects.filter((p) => caps.accessProjectIds.includes(p.id));
  const project = projects.find((p) => p.id === params.get('project')) ?? projects[0];
  const q = usePermissions(project?.id);

  if (!project) {
    return (
      <>
        <WorkHead eyebrow="Projects you manage" title="Permissions" />
        <p className="hint">There are no projects for you to manage.</p>
      </>
    );
  }
  return (
    <PageQuery title="permissions" queries={[q]}>
      {() => (
        <>
          <WorkHead eyebrow="Projects you manage" title="Permissions">
            {projects.length > 1 && (
              <Seg
                label="Project"
                value={project.id}
                choices={projects.map((p) => ({ value: p.id, label: p.name }))}
                onChange={(id) => setParams({ project: id })}
              />
            )}
          </WorkHead>
          <p className="hint">Who can use each project you manage, and with which role. Changes are made in SIMS.</p>
          <h2 className="sub">{project.name}</h2>
          <AccessTable entries={q.data ?? []} me={me.data?.userName ?? ''} />
        </>
      )}
    </PageQuery>
  );
}
