import { TableCell, TableRow } from '@mui/material';
import { AccessObjectType, type ProjectAccessEntry } from '@simbox/contracts';
import { TagChip } from '../../ui/chips';
import { Table } from '../../ui/Table';
import { ACCESS_KIND_LABEL, roleLabel } from './accessLabels';

/** Who can use one project, read-only. */
export function AccessTable({ entries, me }: { entries: ProjectAccessEntry[]; me: string }) {
  const isMe = (a: ProjectAccessEntry) => a.objectType === AccessObjectType.User && a.objectName === me;
  return (
    <Table heads={['User or group', 'Kind', 'Role']} empty="Nobody has access yet.">
      {entries.map((a) => (
        <TableRow key={a.id}>
          <TableCell className="mono">
            {a.objectName} {isMe(a) && <TagChip label="you" />}
          </TableCell>
          <TableCell>{ACCESS_KIND_LABEL[a.objectType] ?? String(a.objectType)}</TableCell>
          <TableCell>{roleLabel(a.role)}</TableCell>
        </TableRow>
      ))}
    </Table>
  );
}
