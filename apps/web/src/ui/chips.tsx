import { Chip, type ChipProps } from '@mui/material';
import { Placement } from '@simbox/contracts';
import { placementLabel } from '../object-kinds/kinds';

/** Where an item is: racked in the primary color, office in the secondary, floating with a dashed edge. */
export function PlacementChip({ placement }: { placement: Placement }) {
  const color: ChipProps['color'] =
    placement === Placement.Racked ? 'primary' : placement === Placement.Office ? 'secondary' : 'default';
  return (
    <Chip
      size="small"
      variant="outlined"
      color={color}
      label={placementLabel[placement] ?? placement}
      sx={placement === Placement.Floating ? { borderStyle: 'dashed' } : undefined}
    />
  );
}

/** A tag name. */
export function TagChip({ label }: { label: string }) {
  return <Chip size="small" variant="outlined" label={label} />;
}
