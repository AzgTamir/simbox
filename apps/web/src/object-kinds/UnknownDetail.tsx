import { Meta } from '../ui/Meta';
import { type DetailProps } from './registry';

/** A kind this build doesn't know yet: it still shows where the item is. */
export function UnknownDetail({ detail }: DetailProps) {
  return <Meta rows={[{ label: 'Where', value: detail.placement.where, wide: true }]} />;
}
