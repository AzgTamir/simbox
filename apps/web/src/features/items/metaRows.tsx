import { type CustomField, type ItemDetailDto } from '@simbox/contracts';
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

/** Text longer than this (or with line breaks) gets a full-width row instead of half of one. */
const LONG_VALUE = 28;

/**
 * The extra fields someone added to this one item in SIMS. They differ per item, so nothing is listed by name: every
 * field that comes is shown, in order, with its name as the label.
 */
export function customFieldRows(fields: CustomField[] | undefined): MetaRow[] {
  return (fields ?? []).map(({ name, value }) => {
    if (typeof value === 'boolean') return { label: name, value: value ? 'Yes' : 'No' };
    if (value === null || value === '') return { label: name, value: '—' };
    const text = String(value);
    const long = text.length > LONG_VALUE || text.includes('\n');
    return { label: name, value: typeof value === 'number' ? mono(value) : text, wide: long };
  });
}
