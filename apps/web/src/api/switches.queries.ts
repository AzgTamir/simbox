import {
  type CreateInfrastructureRequest,
  type CreateOfficeSwitchRequest,
  type ItemDetailDto,
  type MoveOfficeSwitchRequest,
  type ObjectKind,
} from '@simbox/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { http } from './http';
import { invalidateLab } from './invalidate';

export type InfrastructureKind = ObjectKind.DcSwitch | ObjectKind.SerialSwitch | ObjectKind.Pdu;

export function useCreateOfficeSwitch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateOfficeSwitchRequest) => http.post<ItemDetailDto>('/office-switches', body),
    onSuccess: () => invalidateLab(qc),
  });
}

export function useMoveOfficeSwitch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: MoveOfficeSwitchRequest }) =>
      http.post<void>(`/office-switches/${id}/move`, body),
    onSuccess: () => invalidateLab(qc),
  });
}

export function useDisconnectAll() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => http.post<void>(`/office-switches/${id}/disconnect-all`),
    onSuccess: () => invalidateLab(qc),
  });
}

/** DC switch, serial switch or PDU, optionally placed in a rack in the same call. */
export function useCreateInfrastructure() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ kind, body }: { kind: InfrastructureKind; body: CreateInfrastructureRequest }) =>
      http.post<ItemDetailDto>(`/infrastructure/${kind}`, body),
    onSuccess: () => invalidateLab(qc),
  });
}
