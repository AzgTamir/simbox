import { type ItemDetailDto, type ObjectKind, type UpdateItemRequest } from '@simbox/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './http';
import { invalidateLab } from './invalidate';
import { keys } from './keys';
import { visibleTabPollingOptions } from './visibleTabPolling';

/** Lists that show item names, tags or projects. The drawer itself gets the saved answer directly. */
const VIEWS_OF_ITEMS = ['room-view', 'floating', 'search', 'dashboard'];

export const fetchItemDetail = (kind: ObjectKind | string, id: string) =>
  http.get<ItemDetailDto>(`/items/${kind}/${id}`);

/** One item, as the drawer shows it. Cached data shows at once; it reloads on open, on focus and every 30 s. */
export const useItemDetail = (kind: ObjectKind | string, id: string) =>
  useQuery({ queryKey: keys.item(kind, id), queryFn: () => fetchItemDetail(kind, id), ...visibleTabPollingOptions });

/** Saves the edit form. The drawer shows the answer at once; everything else reloads. */
export function useUpdateItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ kind, id, patch }: { kind: ObjectKind; id: string; patch: UpdateItemRequest }) =>
      http.patch<ItemDetailDto>(`/items/${kind}/${id}`, patch),
    onSuccess: (detail) => {
      qc.setQueryData(keys.item(detail.item.kind, detail.item.id), detail);
      void qc.invalidateQueries({ predicate: (q) => VIEWS_OF_ITEMS.includes(String(q.queryKey[0])) });
    },
    onError: () => invalidateLab(qc),
  });
}
