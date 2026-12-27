import { type CustomField, type ItemDetailDto } from '@simbox/contracts';
import { EMPTY, modelLabel } from '../../ui/format';
import { type MetaRow } from '../../ui/Meta';

/** Values longer than this, or with line breaks, get a full-width row. */
const LONG_VALUE = 28;

const mono = (v: string | number | null | undefined) => <span className="mono">{v ?? EMPTY}</span>;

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

/** The extra fields someone added to this one item in SIMS, in order, each labelled with its own name. */
export function customFieldRows(fields: CustomField[] | undefined): MetaRow[] {
  return (fields ?? []).map(({ name, value }) => {
    if (typeof value === 'boolean') return { label: name, value: value ? 'Yes' : 'No' };
    if (value === null || value === '') return { label: name, value: EMPTY };
    if (typeof value === 'number') return { label: name, value: mono(value) };
    return { label: name, value, wide: value.length > LONG_VALUE || value.includes('\n') };
  });
}
