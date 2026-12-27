import { ObjectKind } from './enums';
import { isFull, isPublicKind, type Viewable } from './viewable';

describe('viewable', () => {
  it('tells a full item from a restricted one', () => {
    const full: Viewable<string> = { access: 'full', data: 'x' };
    const hidden: Viewable<string> = {
      access: 'restricted',
      data: { id: 'd9', kind: ObjectKind.Device, owner: null, centers: [], tags: [] },
    };
    expect(isFull(full)).toBe(true);
    expect(isFull(hidden)).toBe(false);
  });

  it('treats DC switches, serial switches and PDUs as public, nothing else', () => {
    expect(isPublicKind(ObjectKind.DcSwitch)).toBe(true);
    expect(isPublicKind(ObjectKind.SerialSwitch)).toBe(true);
    expect(isPublicKind(ObjectKind.Pdu)).toBe(true);
    expect(isPublicKind(ObjectKind.Device)).toBe(false);
    expect(isPublicKind(ObjectKind.OfficeSwitch)).toBe(false);
    expect(isPublicKind('toaster')).toBe(false);
    expect(isPublicKind('')).toBe(false);
  });
});
