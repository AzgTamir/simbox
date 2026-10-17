import { type HardwareModelDto, type RoomDto, type SearchFilters } from '@simbox/contracts';
import { Box, NativeSelect, OutlinedInput } from '@mui/material';
import { useLab } from '../../capabilities/LabContext';
import { ALL_KINDS, kindLabel, placementLabel } from '../../object-kinds/kinds';
import { modelLabel, nameOf } from '../../ui/format';

type FilterKey = Exclude<keyof SearchFilters, 'q'>;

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
  pairs: [string, string][];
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

/** The search box and one menu per filter. */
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
  const refs = (list: { id: string; name: string }[]): [string, string][] => list.map((x) => [x.id, x.name]);
  const select = (k: FilterKey, label: string, pairs: [string, string][]) => (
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
      {select('site', 'Site', refs(ref.sites))}
      {select(
        'room',
        'Room',
        rooms.map((r) => [r.id, `${nameOf(ref.sites, r.siteId)} · ${r.name}`]),
      )}
      {select('project', 'Project', [...refs(ref.projects), ['none', 'No project']])}
      {select('center', 'Center', refs(ref.centers))}
      {select('tag', 'Tag', refs(ref.tags))}
      {select('network', 'Network', refs(ref.networks))}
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
