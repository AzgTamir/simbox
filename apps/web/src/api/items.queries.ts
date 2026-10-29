import { type ItemDetailDto, type ObjectKind } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';
import { visibleTabPollingOptions } from './visibleTabPolling';

export const fetchItemDetail = (kind: ObjectKind | string, id: string) =>
  http.get<ItemDetailDto>(`/items/${kind}/${id}`);

/** One item, as the drawer shows it. Cached data shows at once; it reloads on open, on focus and every 30 s. */
export const useItemDetail = (kind: ObjectKind | string, id: string) =>
  useQuery({ queryKey: keys.item(kind, id), queryFn: () => fetchItemDetail(kind, id), ...visibleTabPollingOptions });
