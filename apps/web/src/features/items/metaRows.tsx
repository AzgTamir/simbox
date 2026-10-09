import { type ItemDetailDto } from '@simbox/contracts';
import { type MetaRow } from '../../ui/Meta';
import { modelLabel } from '../../ui/format';

const mono = (v: string | number | null | undefined) => <span className="mono">{v ?? '—'}</span>;

export const modelRow = (d: ItemDetailDto): MetaRow => ({
  label: 'Hardware model',
  value: modelLabel(d.hardwareModel),
  wide: true,
});
export const whereRow = (d: ItemDetailDto): MetaRow => ({ label: 'Where', value: d.placement.where });
export const monoRow = (label: string, v: string | number | null | undefined): MetaRow => ({ label, value: mono(v) });
export const usedRow = (label: string, used: number, total: number): MetaRow => ({
  label,
  value: `${used} of ${total}`,
});
