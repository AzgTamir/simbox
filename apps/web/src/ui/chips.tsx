import { Chip, type ChipProps } from '@mui/material';
import { Placement } from '@simbox/contracts';
import { placementLabel } from '../object-kinds/kinds';
import { ownEntry } from './lookup';

const PLACEMENT_COLOR: Partial<Record<Placement, ChipProps['color']>> = {
  [Placement.Racked]: 'primary',
  [Placement.Office]: 'secondary',
};

export function PlacementChip({ placement }: { placement: Placement }) {
  return (
    <Chip
      size="small"
      variant="outlined"
      color={ownEntry(PLACEMENT_COLOR, placement) ?? 'default'}
      label={ownEntry(placementLabel, placement) ?? placement}
      sx={placement === Placement.Floating ? { borderStyle: 'dashed' } : undefined}
    />
  );
}

export function TagChip({ label }: { label: string }) {
  return <Chip size="small" variant="outlined" label={label} />;
}
