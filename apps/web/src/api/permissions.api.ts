import { type NewProjectAccessEntry, type ProjectAccessEntry } from '@simbox/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';

/** Your API stores and checks every change. SimBox stores no permissions. */
export const usePermissions = (projectId: string | undefined) =>
  useQuery({
    queryKey: keys.permissions(projectId ?? ''),
    queryFn: () => http.get<ProjectAccessEntry[]>(`/projects/${projectId}/permissions`),
    enabled: !!projectId,
  });

export function useAddPermission(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (entry: NewProjectAccessEntry) =>
      http.post<ProjectAccessEntry>(`/projects/${projectId}/permissions`, entry),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.permissions(projectId) }),
  });
}

export function useRemovePermission(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (entryId: string) => http.delete(`/projects/${projectId}/permissions/${entryId}`),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.permissions(projectId) }),
  });
}
