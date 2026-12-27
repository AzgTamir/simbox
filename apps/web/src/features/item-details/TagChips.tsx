import { Stack } from '@mui/material';
import { useLab } from '../../lab/LabContext';
import { TagChip } from '../../ui/chips';
import { EMPTY, nameOf } from '../../ui/format';

export function TagChips({ ids }: { ids: string[] }) {
  const { ref } = useLab();
  if (!ids.length) return <>{EMPTY}</>;
  return (
    <Stack component="span" direction="row" flexWrap="wrap" gap="4px" display="inline-flex">
      {ids.map((id) => (
        <TagChip key={id} label={nameOf(ref.tags, id)} />
      ))}
    </Stack>
  );
}
