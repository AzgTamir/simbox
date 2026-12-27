import { ObjectKind } from '@simbox/contracts';
import { ALL_KINDS, kindClass, kindLabel } from './kinds';

describe('kinds', () => {
  it('names every kind and colors it by class', () => {
    expect(kindLabel(ObjectKind.DcSwitch)).toBe('DC switch');
    expect(kindClass(ObjectKind.Pdu)).toBe('k-pdu');
    for (const kind of ALL_KINDS) expect(kindLabel(kind)).not.toBe(kind);
  });

  it('shows a kind it does not know by its raw name, in a neutral color', () => {
    expect(kindLabel('toaster')).toBe('toaster');
    expect(kindClass('toaster')).toBe('k-unknown');
    expect(kindLabel('constructor')).toBe('constructor');
  });
});
