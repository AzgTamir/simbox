import { type CapabilitiesDto } from '@simbox/contracts';
import { type ReactNode } from 'react';
import { useLab } from './LabContext';

/** Shows its children only when the capability check passes. The API checks again either way. */
export function Can({ when, children }: { when: (caps: CapabilitiesDto) => boolean; children: ReactNode }) {
  const { caps } = useLab();
  return when(caps) ? <>{children}</> : null;
}
