import { rangeLabel, type RackDto, type RackSpaceDto, type RoomDto, SimBoxMessages } from '@simbox/contracts';
import { useDeleteRackSpace } from '../../api/rack-space.api';
import { useDeleteRack } from '../../api/racks.api';
import { useDeleteRoom } from '../../api/rooms.api';
import { useLab } from '../../capabilities/LabContext';
import { RoomBadge } from '../rooms/RoomBadge';
import { nameOf } from '../../ui/format';
import { Table } from '../../ui/Table';
import { useAdminDelete } from './useAdminDelete';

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
          <tr key={s.id}>
            <td>{nameOf(racks, s.rackId)}</td>
            <td className="num">{rangeLabel(s.startU, s.height)}</td>
            <td>{nameOf(ref.projects, s.projectId)}</td>
            <td>{s.note || '—'}</td>
            <td>
              <span className="tools">
                <button className="btn sm" type="button" onClick={() => onEdit(s)}>
                  Edit
                </button>
                <button
                  className="btn sm danger"
                  type="button"
                  onClick={() =>
                    void run(
                      () => del.mutateAsync(s.id),
                      `${label} no longer belongs to a project.`,
                      "Couldn't delete the rack space",
                    )
                  }
                >
                  Delete
                </button>
              </span>
            </td>
          </tr>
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
        <tr key={r.id}>
          <td>{r.name}</td>
          <td>{nameOf(ref.sites, r.siteId)}</td>
          <td>
            <RoomBadge type={r.roomType} />
          </td>
          <td className="num">{r.rackCount}</td>
          <td>
            <button
              className="btn sm danger"
              type="button"
              disabled={r.rackCount > 0}
              title={r.rackCount > 0 ? SimBoxMessages.roomNotEmpty : undefined}
              onClick={() =>
                void run(() => del.mutateAsync(r.id), `Room ${r.name} deleted.`, `Couldn't delete ${r.name}`)
              }
            >
              Delete
            </button>
          </td>
        </tr>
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
        <tr key={k.id}>
          <td>{k.name}</td>
          <td>{nameOf(rooms, k.roomId)}</td>
          <td className="num">{k.uHeight}U</td>
          <td className="num">{k.itemCount}</td>
          <td>
            <button
              className="btn sm danger"
              type="button"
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
            </button>
          </td>
        </tr>
      ))}
    </Table>
  );
}
