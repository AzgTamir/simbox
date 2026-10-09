import { type CapabilitiesDto, type Project, type ReferenceDto } from '@simbox/contracts';
import { byName } from '../../ui/format';

/** Projects you may put a device in, plus the one it's in now (so the form can show it). */
export function projectChoices(caps: CapabilitiesDto, ref: ReferenceDto, current?: string | null): Project[] {
  const ids = new Set(caps.deviceProjectIds);
  if (current) ids.add(current);
  return ref.projects.filter((p) => ids.has(p.id)).sort(byName);
}
