import { Chip } from '@mui/material';
import { RoomType } from '@simbox/contracts';
import { roomTypeLabel } from '../../object-kinds/kinds';

/** The room type next to a room's name: a small square label (DC in the tertiary color, office in the secondary). */
export function RoomBadge({ type }: { type: RoomType }) {
  return (
    <Chip
      size="small"
      variant="outlined"
      label={roomTypeLabel[type] ?? type}
      color={type === RoomType.Dc ? 'info' : type === RoomType.Office ? 'secondary' : 'default'}
      sx={{
        borderRadius: '3px',
        font: '600 10.5px/1 var(--f-mono)',
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
      }}
    />
  );
}
