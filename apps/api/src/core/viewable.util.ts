import { type Item, type ItemSummary, summarize, type Viewable } from '@simbox/contracts';

/** A full item becomes its summary; a restricted one stays as it is. */
export const toSummaryView = (v: Viewable<Item>): Viewable<ItemSummary> =>
  v.access === 'full' ? { access: 'full', data: summarize(v.data) } : v;

export const fullItems = (views: Iterable<Viewable<Item>>): Item[] =>
  [...views].flatMap((v) => (v.access === 'full' ? [v.data] : []));
