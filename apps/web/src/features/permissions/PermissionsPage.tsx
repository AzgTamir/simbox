import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { usePermissions } from '../../api/permissions.api';
import { useMe } from '../../api/session.api';
import { useLab } from '../../capabilities/LabContext';
import { PageQuery } from '../../ui/PageQuery';
import { Seg } from '../../ui/Seg';
import { WorkHead } from '../../ui/WorkHead';
import { AccessDialog } from './AccessDialog';
import { AccessTable } from './AccessTable';

/** Who can use each project you manage. SIMS stores and checks every change; SimBox stores nothing. */
export function PermissionsPage() {
  const { caps, ref } = useLab();
  const me = useMe();
  const [params, setParams] = useSearchParams();
  const [adding, setAdding] = useState(false);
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
                pressed
              />
            )}
            <button className="btn primary" type="button" onClick={() => setAdding(true)}>
              + Add user or group
            </button>
          </WorkHead>
          <p className="hint">Who can use each project you manage, and with which role.</p>
          <h2 className="sub">{project.name}</h2>
          <AccessTable project={project} entries={q.data ?? []} me={me.data?.userName ?? ''} />
          {adding && <AccessDialog project={project} onClose={() => setAdding(false)} />}
        </>
      )}
    </PageQuery>
  );
}
