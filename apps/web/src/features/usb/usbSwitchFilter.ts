import { type UsbSwitchDto } from '@simbox/contracts';
import { includesText, normalizeQuery } from '../../ui/textMatch';

export function filterUsbSwitches(switches: UsbSwitchDto[], query: string): UsbSwitchDto[] {
  const q = normalizeQuery(query);
  if (!q) return switches;
  return switches.filter((s) => [s.name, s.ip, s.type, s.creator].some((value) => includesText(value, q)));
}
