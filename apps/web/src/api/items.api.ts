import { type ItemDetailDto, type ObjectKind, type UpdateItemRequest } from '@simbox/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './http';
import { invalidateLab } from './invalidate';
import { keys } from './keys';

/** Lists that show item names, tags or projects. The drawer itself gets the saved answer directly. */
const VIEWS_OF_ITEMS = ['room-view', 'floating', 'search', 'dashboard'];

export const useItemDetail = (kind: ObjectKind | string, id: string) =>
  useQuery({ queryKey: keys.item(kind, id), queryFn: () => http.get<ItemDetailDto>(`/items/${kind}/${id}`) });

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
