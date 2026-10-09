import { AccessObjectType, type Project, type ProjectAccessEntry } from '@simbox/contracts';
import { toApiError } from '../../api/api-error';
import { useAddPermission, useRemovePermission } from '../../api/permissions.api';
import { Table } from '../../ui/Table';
import { useToast } from '../../ui/toasts/ToastProvider';
import { ACCESS_KIND_LABEL, roleLabel } from './accessLabels';

/** Who can use one project. You can't remove yourself (SIMS decides that too). */
export function AccessTable({ project, entries, me }: { project: Project; entries: ProjectAccessEntry[]; me: string }) {
  const remove = useRemovePermission(project.id);
  const add = useAddPermission(project.id);
  const toast = useToast();
  const isMe = (a: ProjectAccessEntry) => a.objectType === AccessObjectType.User && a.objectName === me;

  const undo = async (a: ProjectAccessEntry) => {
    try {
      await add.mutateAsync({ objectName: a.objectName, objectType: a.objectType, role: a.role });
      toast.show('Access restored.');
    } catch (e) {
      toast.showError("Couldn't undo", toApiError(e));
    }
  };
  const onRemove = async (a: ProjectAccessEntry) => {
    try {
      await remove.mutateAsync(a.id);
      toast.show(`${a.objectName} no longer has access to ${project.name}.`, {
        action: { label: 'Undo', run: () => void undo(a) },
      });
    } catch (e) {
      toast.showError(`Couldn't remove ${a.objectName}`, toApiError(e));
    }
  };

  return (
    <Table heads={['User or group', 'Kind', 'Role', '']} empty="Nobody has access yet.">
      {entries.map((a) => (
        <tr key={a.id}>
          <td className="mono">
            {a.objectName} {isMe(a) && <span className="chip">you</span>}
          </td>
          <td>{ACCESS_KIND_LABEL[a.objectType] ?? String(a.objectType)}</td>
          <td>{roleLabel(a.role)}</td>
          <td>
            <button
              className="btn sm danger"
              type="button"
              disabled={isMe(a)}
              title={isMe(a) ? 'Ask another project manager to remove you.' : undefined}
              onClick={() => void onRemove(a)}
            >
              Remove
            </button>
          </td>
        </tr>
      ))}
    </Table>
  );
}
