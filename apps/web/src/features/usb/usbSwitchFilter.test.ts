import { type UsbSwitchDto } from '@simbox/contracts';
import { filterUsbSwitches } from './usbSwitchFilter';

const LAB: UsbSwitchDto = { id: 'u1', name: 'usb-lab-01', ip: '10.40.1.21', type: 'USB 3.0', creator: 'itzik.b' };
const QA: UsbSwitchDto = { id: 'u2', name: 'usb-qa-01', ip: '', type: 'USB 2.0', creator: '' };

const ids = (query: string) => filterUsbSwitches([LAB, QA], query).map((s) => s.id);

describe('filterUsbSwitches', () => {
  it('keeps them all for an empty or blank search', () => {
    expect(ids('')).toEqual(['u1', 'u2']);
    expect(ids('  ')).toEqual(['u1', 'u2']);
  });

  it('matches name, IP, type or creator, ignoring case', () => {
    expect(ids('QA')).toEqual(['u2']);
    expect(ids('10.40')).toEqual(['u1']);
    expect(ids('usb 2')).toEqual(['u2']);
    expect(ids('ITZIK')).toEqual(['u1']);
  });

  it('never matches empty fields, and returns nothing when nothing matches', () => {
    expect(ids('zzz')).toEqual([]);
  });
});
