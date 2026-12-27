import { ObjectKind, type OfficeSwitchCardDto, type OfficeSwitchPortRow } from '@simbox/contracts';
import { filterOfficeSwitches } from './officeSwitchFilter';

const device = (portNumber: number, name: string, devicePortName: string | null = null): OfficeSwitchPortRow => ({
  portNumber,
  device: { access: 'full', data: { id: name, kind: ObjectKind.Device, name, hardwareModelId: null } },
  devicePortName,
});

const hidden = (portNumber: number): OfficeSwitchPortRow => ({
  portNumber,
  device: { access: 'restricted', data: { id: 'h', kind: ObjectKind.Device, owner: 'omer.l', centers: [], tags: [] } },
  devicePortName: null,
});

const card = (name: string, ip: string, connected: OfficeSwitchPortRow[]): OfficeSwitchCardDto => ({
  switch: { id: name, kind: ObjectKind.OfficeSwitch, name, hardwareModelId: null, ip, portCount: 24 },
  connected,
});

const A = card('mk-3f-01', '10.60.3.2', [device(1, 'laptop-01', 'eth0'), hidden(2), device(3, 'phone-07', 'lan')]);
const B = card('mk-1f-02', '', [device(4, 'printer-1f')]);

const names = (query: string) => filterOfficeSwitches([A, B], query).map((m) => m.card.switch.name);

describe('filterOfficeSwitches', () => {
  it('keeps everything, with all rows, for an empty or blank search', () => {
    expect(filterOfficeSwitches([A, B], '')).toEqual([
      { card: A, rows: A.connected },
      { card: B, rows: B.connected },
    ]);
    expect(names('   ')).toEqual(['mk-3f-01', 'mk-1f-02']);
  });

  it('keeps a switch matched by name or IP with every row, ignoring case and spaces', () => {
    const [match] = filterOfficeSwitches([A, B], '  MK-3F ');
    expect(match.rows).toHaveLength(3);
    expect(names('10.60.3')).toEqual(['mk-3f-01']);
  });

  it('keeps only the rows whose device name or port name matches', () => {
    expect(filterOfficeSwitches([A, B], 'phone')[0].rows.map((r) => r.portNumber)).toEqual([3]);
    expect(filterOfficeSwitches([A, B], 'eth0')[0].rows.map((r) => r.portNumber)).toEqual([1]);
  });

  it('never matches a hidden device by its owner, and drops switches with no match', () => {
    expect(names('omer')).toEqual([]);
    expect(names('nothing-like-this')).toEqual([]);
  });

  it('copes with a switch that has no IP and nothing plugged in', () => {
    const empty = card('mk-0f-00', '', []);
    expect(filterOfficeSwitches([empty], 'x')).toEqual([]);
    expect(filterOfficeSwitches([empty], 'mk-0f')).toEqual([{ card: empty, rows: [] }]);
  });
});
