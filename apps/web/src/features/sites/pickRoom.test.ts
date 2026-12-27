import { type RoomDto } from '@simbox/contracts';
import { pickRoom } from './pickRoom';

const room = (id: string, rackCount: number): RoomDto => ({ id, name: id, siteId: 's1', rackCount });
const rooms = [room('lobby', 0), room('dc-1', 4), room('dc-2', 2)];

describe('pickRoom', () => {
  it('opens the asked-for room, even one without racks', () => {
    expect(pickRoom(rooms, 'dc-2')?.id).toBe('dc-2');
    expect(pickRoom(rooms, 'lobby')?.id).toBe('lobby');
  });

  it('else the first room with racks, else the first room', () => {
    expect(pickRoom(rooms, null)?.id).toBe('dc-1');
    expect(pickRoom(rooms, 'gone')?.id).toBe('dc-1');
    expect(pickRoom([room('a', 0), room('b', 0)], null)?.id).toBe('a');
  });

  it('has nothing to open in a site with no rooms', () => {
    expect(pickRoom([], 'dc-1')).toBeUndefined();
  });
});
