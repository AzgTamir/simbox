import { Stack, Typography } from '@mui/material';
import { type RoomViewDto } from '@simbox/contracts';
import { FaceSeg, type ViewFace } from '../racks/FaceSeg';
import { RackZone } from '../racks/RackZone';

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
        <FaceSeg value={face} onChange={onFace} />
      </Stack>
      <RackZone racks={view.racks} face={face} />
    </>
  );
}
