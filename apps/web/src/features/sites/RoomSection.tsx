import { Stack, Typography } from '@mui/material';
import { type RoomViewDto } from '@simbox/contracts';
import { type ViewFace } from '../racks/FaceSeg';
import { RackZone } from '../racks/RackZone';
import { RoomTools } from './RoomTools';

/** One room and its racks. Office switches have their own page. */
export function RoomSection({
  view,
  face,
  onFace,
}: {
  view: RoomViewDto;
  face: ViewFace;
  onFace: (f: ViewFace) => void;
}) {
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
        <Typography variant="h2" fontSize={26} lineHeight={1.1}>
          {view.room.name}
        </Typography>
        <RoomTools face={face} onFace={onFace} />
      </Stack>
      <RackZone racks={view.racks} face={face} />
    </>
  );
}
