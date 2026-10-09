import { type DetailProps } from './registry';
import { Meta } from '../ui/Meta';

/** A kind this web build doesn't know yet: still shows where it is. */
export function UnknownDetail({ detail }: DetailProps) {
  return <Meta rows={[{ label: 'Where', value: detail.placement.where, wide: true }]} />;
}
