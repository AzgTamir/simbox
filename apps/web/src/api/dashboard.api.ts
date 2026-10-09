import { type DashboardDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';

export const useDashboard = () =>
  useQuery({ queryKey: keys.dashboard, queryFn: () => http.get<DashboardDto>('/dashboard') });
