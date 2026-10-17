import { useLab } from '../../capabilities/LabContext';
import { Stack } from '@mui/material';
import { TagChip } from '../../ui/chips';
import { nameOf } from '../../ui/format';

/** Tag names as chips, or "—". */
export function TagChips({ ids }: { ids: string[] }) {
  const { ref } = useLab();
  if (!ids.length) return <>—</>;
  return (
    <Stack component="span" direction="row" flexWrap="wrap" gap="4px" display="inline-flex">
      {ids.map((id) => (
        <TagChip key={id} label={nameOf(ref.tags, id)} />
      ))}
    </Stack>
  );
}
