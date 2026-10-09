import { type QueryClient } from '@tanstack/react-query';
import { keys, LAB_ROOTS } from './keys';

/** After any change to the lab: every view that could show it loads again. Cheap, and never stale. */
export function invalidateLab(qc: QueryClient): Promise<void> {
  return qc.invalidateQueries({ predicate: (q) => LAB_ROOTS.includes(String(q.queryKey[0])) });
}

/** New sites or tags change the lookup lists. */
export function invalidateReference(qc: QueryClient): Promise<void> {
  return qc.invalidateQueries({ queryKey: keys.reference });
}
