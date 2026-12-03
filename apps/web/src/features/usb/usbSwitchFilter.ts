import { type UsbSwitchDto } from '@simbox/contracts';

/** The USB switches whose name, IP, type or creator contains the search text. An empty search keeps them all. */
export function filterUsbSwitches(switches: UsbSwitchDto[], query: string): UsbSwitchDto[] {
  const q = query.trim().toLowerCase();
  if (!q) return switches;
  return switches.filter((s) => [s.name, s.ip, s.type, s.creator].some((v) => v?.toLowerCase().includes(q)));
}
