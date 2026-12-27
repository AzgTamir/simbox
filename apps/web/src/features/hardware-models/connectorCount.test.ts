import { type HardwareModelDto, ObjectKind, PortLayout } from '@simbox/contracts';
import { connectorCount } from './connectorCount';

const model = (over: Partial<HardwareModelDto>): HardwareModelDto => ({
  id: 'm',
  manufacturer: 'Dell',
  model: 'R650',
  kind: ObjectKind.Device,
  uHeight: 1,
  isFullDepth: true,
  description: null,
  portCount: 4,
  portLayout: PortLayout.Row,
  outletCount: null,
  inUse: 0,
  ...over,
});

describe('connectorCount', () => {
  it('counts outlets for PDUs and ports for everything else, 0 when unknown', () => {
    expect(connectorCount(model({}))).toBe('4 ports');
    expect(connectorCount(model({ portCount: null }))).toBe('0 ports');
    expect(connectorCount(model({ kind: ObjectKind.Pdu, outletCount: 8 }))).toBe('8 outlets');
    expect(connectorCount(model({ kind: ObjectKind.Pdu, outletCount: null }))).toBe('0 outlets');
  });
});
