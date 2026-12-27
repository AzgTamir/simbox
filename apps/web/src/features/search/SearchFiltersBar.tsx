import { Box, NativeSelect, OutlinedInput } from '@mui/material';
import { type HardwareModelDto, type Ref, type RoomDto, type SearchFilters } from '@simbox/contracts';
import { useLab } from '../../lab/LabContext';
import { ALL_KINDS, kindLabel, placementLabel } from '../../object-kinds/kinds';
import { modelLabel, nameOf } from '../../ui/format';

type FilterKey = Exclude<keyof SearchFilters, 'q'>;
/** [value, label] */
type Choice = [string, string];

const choicesOf = (list: Ref[]): Choice[] => list.map((x) => [x.id, x.name]);

function FilterSelect({
  k,
  label,
  value,
  pairs,
  onChange,
}: {
  k: FilterKey;
  label: string;
  value: string | undefined;
  pairs: Choice[];
  onChange: (k: FilterKey, v: string) => void;
}) {
  return (
    <NativeSelect
      input={<OutlinedInput size="small" />}
      value={value ?? ''}
      onChange={(e) => onChange(k, e.target.value)}
      inputProps={{ id: `filter-${k}`, 'aria-label': label }}
    >
      <option value="">{label}: any</option>
      {pairs.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </NativeSelect>
  );
}

export function SearchFiltersBar({
  q,
  onQ,
  filters,
  onFilter,
  rooms,
  models,
}: {
  q: string;
  onQ: (q: string) => void;
  filters: SearchFilters;
  onFilter: (k: FilterKey, v: string) => void;
  rooms: RoomDto[];
  models: HardwareModelDto[];
}) {
  const { ref } = useLab();
  const select = (k: FilterKey, label: string, pairs: Choice[]) => (
    <FilterSelect k={k} label={label} value={filters[k]} pairs={pairs} onChange={onFilter} />
  );
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 1 }}>
      <OutlinedInput
        size="small"
        sx={{ gridColumn: '1 / -1' }}
        placeholder="Name, description, IP, MAC, tag, network or Mandalab ID"
        value={q}
        onChange={(e) => onQ(e.target.value)}
        slotProps={{ input: { id: 'filter-q', type: 'search', 'aria-label': 'Search' } }}
      />
      {select('site', 'Site', choicesOf(ref.sites))}
      {select(
        'room',
        'Room',
        rooms.map((r) => [r.id, `${nameOf(ref.sites, r.siteId)} · ${r.name}`]),
      )}
      {select('project', 'Project', [...choicesOf(ref.projects), ['none', 'No project']])}
      {select('center', 'Center', choicesOf(ref.centers))}
      {select('tag', 'Tag', choicesOf(ref.tags))}
      {select('network', 'Network', choicesOf(ref.networks))}
      {select(
        'kind',
        'Kind',
        ALL_KINDS.map((k) => [k, kindLabel(k)]),
      )}
      {select(
        'model',
        'Model',
        models.map((m) => [m.id, modelLabel(m)]),
      )}
      {select('placement', 'Placement', Object.entries(placementLabel))}
      {select('connected', 'Connected', [
        ['yes', 'Has connections'],
        ['no', 'No connections'],
      ])}
    </Box>
  );
}
