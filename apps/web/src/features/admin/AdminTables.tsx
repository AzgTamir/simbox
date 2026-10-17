import { TableCell, TableRow } from '@mui/material';
import { rangeLabel, type RackDto, type RackSpaceDto, type RoomDto, SimBoxMessages } from '@simbox/contracts';
import { useDeleteRackSpace } from '../../api/rack-space.queries';
import { useDeleteRack } from '../../api/racks.queries';
import { useDeleteRoom } from '../../api/rooms.queries';
import { useLab } from '../../capabilities/LabContext';
import { RoomBadge } from '../rooms/RoomBadge';
import { nameOf } from '../../ui/format';
import { Table } from '../../ui/Table';
import { useAdminDelete } from './useAdminDelete';
import { Button } from '../../ui/Button';
import { Tools } from '../../ui/layout';

export function SpaceTable({
  spaces,
  racks,
  onEdit,
}: {
  spaces: RackSpaceDto[];
  racks: RackDto[];
  onEdit: (s: RackSpaceDto) => void;
}) {
  const { ref } = useLab();
  const del = useDeleteRackSpace();
  const run = useAdminDelete();
  return (
    <Table heads={['Rack', 'Range', 'Project', 'Note', '']} empty="No rack space is owned yet.">
      {spaces.map((s) => {
        const label = `${nameOf(racks, s.rackId)} ${rangeLabel(s.startU, s.height)}`;
        return (
          <TableRow key={s.id}>
            <TableCell>{nameOf(racks, s.rackId)}</TableCell>
            <TableCell className="num">{rangeLabel(s.startU, s.height)}</TableCell>
            <TableCell>{nameOf(ref.projects, s.projectId)}</TableCell>
            <TableCell>{s.note || '—'}</TableCell>
            <TableCell>
              <Tools component="span">
                <Button small onClick={() => onEdit(s)}>
                  Edit
                </Button>
                <Button
                  danger
                  small

                  onClick={() =>
                    void run(
                      () => del.mutateAsync(s.id),
                      `${label} no longer belongs to a project.`,
                      "Couldn't delete the rack space",
                    )
                  }
                >
                  Delete
                </Button>
              </Tools>
            </TableCell>
          </TableRow>
        );
      })}
    </Table>
  );
}

export function RoomTable({ rooms }: { rooms: RoomDto[] }) {
  const { ref } = useLab();
  const del = useDeleteRoom();
  const run = useAdminDelete();
  return (
    <Table heads={['Room', 'Site', 'Type', 'Racks', '']} empty="No rooms yet.">
      {rooms.map((r) => (
        <TableRow key={r.id}>
          <TableCell>{r.name}</TableCell>
          <TableCell>{nameOf(ref.sites, r.siteId)}</TableCell>
          <TableCell>
            <RoomBadge type={r.roomType} />
          </TableCell>
          <TableCell className="num">{r.rackCount}</TableCell>
          <TableCell>
            <Button
              danger
              small

              disabled={r.rackCount > 0}
              title={r.rackCount > 0 ? SimBoxMessages.roomNotEmpty : undefined}
              onClick={() =>
                void run(() => del.mutateAsync(r.id), `Room ${r.name} deleted.`, `Couldn't delete ${r.name}`)
              }
            >
              Delete
            </Button>
          </TableCell>
        </TableRow>
      ))}
    </Table>
  );
}

export function RackTable({ racks, rooms }: { racks: RackDto[]; rooms: RoomDto[] }) {
  const del = useDeleteRack();
  const run = useAdminDelete();
  return (
    <Table heads={['Rack', 'Room', 'Height', 'Items', '']} empty="No racks yet.">
      {racks.map((k) => (
        <TableRow key={k.id}>
          <TableCell>{k.name}</TableCell>
          <TableCell>{nameOf(rooms, k.roomId)}</TableCell>
          <TableCell className="num">{k.uHeight}U</TableCell>
          <TableCell className="num">{k.itemCount}</TableCell>
          <TableCell>
            <Button
              danger
              small

              disabled={k.itemCount > 0}
              title={k.itemCount > 0 ? SimBoxMessages.rackNotEmpty : undefined}
              onClick={() =>
                void run(
                  () => del.mutateAsync(k.id),
                  `Rack ${k.name} deleted, with its rack space.`,
                  `Couldn't delete ${k.name}`,
                )
              }
            >
              Delete
            </Button>
          </TableCell>
        </TableRow>
      ))}
    </Table>
  );
}
