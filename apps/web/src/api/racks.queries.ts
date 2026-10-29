import { type RackDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';

export const useRacks = () => useQuery({ queryKey: keys.racks, queryFn: () => http.get<RackDto[]>('/racks') });
