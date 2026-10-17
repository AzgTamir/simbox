import { type PortLink } from '@simbox/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { http } from './http';
import { invalidateLab } from './invalidate';

export function useConnect() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (link: PortLink) => http.post<void>('/connections', link),
    onSuccess: () => invalidateLab(qc),
  });
}

export function useDisconnect() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (link: PortLink) => http.delete('/connections', { body: link }),
    onSettled: () => invalidateLab(qc),
  });
}
