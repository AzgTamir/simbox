import { TableCell, TableRow } from '@mui/material';
import { rangeLabel, type RackDto, type RackSpaceDto, type RoomDto } from '@simbox/contracts';
import { useLab } from '../../capabilities/LabContext';
import { nameOf } from '../../ui/format';
import { Table } from '../../ui/Table';
import { RoomBadge } from '../rooms/RoomBadge';

export function SpaceTable({ spaces, racks }: { spaces: RackSpaceDto[]; racks: RackDto[] }) {
  const { ref } = useLab();
  return (
    <Table heads={['Rack', 'Range', 'Project', 'Note']} empty="No rack space is owned yet.">
      {spaces.map((s) => (
        <TableRow key={s.id}>
          <TableCell>{nameOf(racks, s.rackId)}</TableCell>
          <TableCell className="num">{rangeLabel(s.startU, s.height)}</TableCell>
          <TableCell>{nameOf(ref.projects, s.projectId)}</TableCell>
          <TableCell>{s.note || '—'}</TableCell>
        </TableRow>
      ))}
    </Table>
  );
}

export function RoomTable({ rooms }: { rooms: RoomDto[] }) {
  const { ref } = useLab();
  return (
    <Table heads={['Room', 'Site', 'Type', 'Racks']} empty="No rooms yet.">
      {rooms.map((r) => (
        <TableRow key={r.id}>
          <TableCell>{r.name}</TableCell>
          <TableCell>{nameOf(ref.sites, r.siteId)}</TableCell>
          <TableCell>
            <RoomBadge type={r.roomType} />
          </TableCell>
          <TableCell className="num">{r.rackCount}</TableCell>
        </TableRow>
      ))}
    </Table>
  );
}

export function RackTable({ racks, rooms }: { racks: RackDto[]; rooms: RoomDto[] }) {
  return (
    <Table heads={['Rack', 'Room', 'Height', 'Items']} empty="No racks yet.">
      {racks.map((k) => (
        <TableRow key={k.id}>
          <TableCell>{k.name}</TableCell>
          <TableCell>{nameOf(rooms, k.roomId)}</TableCell>
          <TableCell className="num">{k.uHeight}U</TableCell>
          <TableCell className="num">{k.itemCount}</TableCell>
        </TableRow>
      ))}
    </Table>
  );
}
