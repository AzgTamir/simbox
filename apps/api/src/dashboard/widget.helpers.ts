import { type BarDto, type WidgetDto } from '@simbox/contracts';

type WidgetBody = Partial<Omit<WidgetDto, 'key' | 'title'>>;

export const widget = (key: string, title: string, body: WidgetBody): WidgetDto => ({
  key,
  title,
  hint: null,
  big: null,
  bars: [],
  list: [],
  empty: null,
  ...body,
});

/** `fraction` is clamped to 0…1. */
export const bar = (label: string, value: string | number, fraction: number): BarDto => ({
  label,
  value: String(value),
  fraction: Math.min(1, Math.max(0, Number.isFinite(fraction) ? fraction : 0)),
});

/** used / total, or 0 when there is nothing. */
export const share = (used: number, total: number): number => (total ? used / total : 0);
