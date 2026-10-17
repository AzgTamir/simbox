import { type LoginRequest, type LoginResponse, type MeDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';

export const login = (body: LoginRequest) => http.post<LoginResponse>('/auth/login', body, { session: false });

export const logout = () => http.post<void>('/auth/logout', undefined, { session: false });

/** Who is signed in: name only. Roles never reach the browser. */
export const useMe = () =>
  useQuery({ queryKey: keys.me, queryFn: () => http.get<MeDto>('/me'), staleTime: 5 * 60_000 });
