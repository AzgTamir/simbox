import { type ProjectAccessEntry } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';

/** Who can use a project, read from SIMS. Permissions are managed in SIMS; SimBox stores none. */
export const usePermissions = (projectId: string | undefined) =>
  useQuery({
    queryKey: keys.permissions(projectId ?? ''),
    queryFn: () => http.get<ProjectAccessEntry[]>(`/projects/${projectId}/permissions`),
    enabled: !!projectId,
  });
