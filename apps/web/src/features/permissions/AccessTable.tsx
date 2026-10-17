import { TableCell, TableRow } from '@mui/material';
import { AccessObjectType, type Project, type ProjectAccessEntry } from '@simbox/contracts';
import { toApiError } from '../../api/api-error';
import { useAddPermission, useRemovePermission } from '../../api/permissions.queries';
import { Table } from '../../ui/Table';
import { useToast } from '../../ui/toasts/ToastProvider';
import { ACCESS_KIND_LABEL, roleLabel } from './accessLabels';
import { Button } from '../../ui/Button';
import { TagChip } from '../../ui/chips';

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
        <TableRow key={a.id}>
          <TableCell className="mono">
            {a.objectName} {isMe(a) && <TagChip label="you" />}
          </TableCell>
          <TableCell>{ACCESS_KIND_LABEL[a.objectType] ?? String(a.objectType)}</TableCell>
          <TableCell>{roleLabel(a.role)}</TableCell>
          <TableCell>
            <Button
              danger
              small

              disabled={isMe(a)}
              title={isMe(a) ? 'Ask another project manager to remove you.' : undefined}
              onClick={() => void onRemove(a)}
            >
              Remove
            </Button>
          </TableCell>
        </TableRow>
      ))}
    </Table>
  );
}
