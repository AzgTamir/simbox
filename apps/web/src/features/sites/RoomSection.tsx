import { Stack, Typography } from '@mui/material';
import { RoomType, type RoomViewDto } from '@simbox/contracts';
import { roomHoldsRacks } from '../../object-kinds/kinds';
import { OfficeSection } from '../office/OfficeSection';
import { type ViewFace } from '../racks/FaceSeg';
import { RackZone } from '../racks/RackZone';
import { RoomBadge } from '../rooms/RoomBadge';
import { RoomTools } from './RoomTools';

/** One room: racks for DC and storage rooms, office switches for office and storage rooms. */
export function RoomSection({
  view,
  face,
  onFace,
}: {
  view: RoomViewDto;
  face: ViewFace;
  onFace: (f: ViewFace) => void;
}) {
  const type = view.room.roomType;
  return (
    <>
      <Stack
        direction="row"
        flexWrap="wrap"
        justifyContent="space-between"
        alignItems="center"
        gap="10px"
        pt="16px"
        borderTop={1}
        borderColor="divider"
      >
        <Stack direction="row" alignItems="center" gap="10px">
          <Typography variant="h2" fontSize={26} lineHeight={1.1}>
            {view.room.name}
          </Typography>
          <RoomBadge type={type} />
        </Stack>
        <RoomTools view={view} face={face} onFace={onFace} />
      </Stack>
      {roomHoldsRacks(type) && <RackZone racks={view.racks} face={face} />}
      {type !== RoomType.Dc && <OfficeSection view={view} />}
    </>
  );
}
