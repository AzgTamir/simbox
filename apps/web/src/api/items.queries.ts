import { type ItemDetailDto, type ObjectKind } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';
import { pollWhileVisible } from './refetchPolicy';

export const useItemDetail = (kind: ObjectKind | string, id: string) =>
  useQuery({
    queryKey: keys.item(kind, id),
    queryFn: () => http.get<ItemDetailDto>(`/items/${kind}/${id}`),
    ...pollWhileVisible,
  });
