import { ObjectKind } from '@simbox/contracts';
import { formatItemParam, ITEM_PARAM, keepOpenItem, parseItemParam } from './itemParam';

describe('item address parameter', () => {
  it('round-trips a kind and an id', () => {
    expect(parseItemParam(formatItemParam(ObjectKind.Pdu, 'p1'))).toEqual({ kind: ObjectKind.Pdu, id: 'p1' });
  });

  it('keeps colons that belong to the id', () => {
    expect(parseItemParam('device:a:b:c')).toEqual({ kind: ObjectKind.Device, id: 'a:b:c' });
  });

  it.each([null, '', 'device', ':d1', 'device:', 'toaster:d1', 'constructor:d1'])('rejects %p', (raw) => {
    expect(parseItemParam(raw)).toBeNull();
  });

  it('carries the open item over to new parameters, and nothing when none is open', () => {
    const open = new URLSearchParams(`site=s1&${ITEM_PARAM}=device:d1`);
    expect(keepOpenItem({ face: 'rear' }, open).toString()).toBe('face=rear&item=device%3Ad1');
    expect(keepOpenItem({ face: 'rear' }, new URLSearchParams('site=s1')).toString()).toBe('face=rear');
  });
});
