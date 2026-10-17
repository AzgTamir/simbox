import { ObjectKind, RackFace } from '@simbox/contracts';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fetchItemDetail } from '../../api/items.queries';
import { keys } from '../../api/keys';
import { ATLAS01_DETAIL, R01 } from '../../test/fixtures';
import { json, renderWithLab } from '../../test/renderWithLab';
import { CarryProvider } from '../carry/CarryProvider';
import { type PlaceSubject } from './subject';
import { usePlaceItem } from './usePlaceItem';

const subject: PlaceSubject = {
  kind: ObjectKind.Device,
  id: 'd1',
  name: 'sim-atlas-01',
  h: 1,
  isFullDepth: false,
  connectionCount: 0,
  hardwareModelId: 'm1',
  from: R01.items[1].elevation,
};

function Mover() {
  const place = usePlaceItem();
  return (
    <button
      type="button"
      onClick={() => void place(subject, { rackId: 'k1', rackName: 'R01', uPosition: 5, face: RackFace.Front })}
    >
      Go
    </button>
  );
}

describe('usePlaceItem', () => {
  it('on a version conflict, refreshes the item and says what changed', async () => {
    const moved = { ...ATLAS01_DETAIL.placement, elevation: { ...R01.items[1].elevation, uPosition: 40, version: 2 } };
    const calls: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit = {}) => {
        calls.push(`${init.method ?? 'GET'} ${url.split('?')[0]}`);
        if (init.method === 'PATCH') {
          return json(409, { code: 'VERSION_CONFLICT', message: 'Someone changed this a moment ago.' });
        }
        if (url.startsWith('/api/items/device/d1')) {
          return json(200, { ...ATLAS01_DETAIL, placement: { ...moved, where: 'Haifa Lab · DC-1 · R01 · U40' } });
        }
        return json(200, []);
      }),
    );
    renderWithLab(
      <CarryProvider>
        <Mover />
      </CarryProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("Couldn't move sim-atlas-01");
    expect(alert).toHaveTextContent('sim-atlas-01 is now at Haifa Lab · DC-1 · R01 · U40.');
    expect(alert).toHaveTextContent('Nothing was moved');
    expect(calls).toContain('GET /api/items/device/d1');
  });

  it('on a conflict, reads the item fresh even when a poll that began before the 409 is still in flight', async () => {
    const at = (u: number, version: number) => ({
      ...ATLAS01_DETAIL,
      placement: {
        ...ATLAS01_DETAIL.placement,
        where: `Haifa Lab · DC-1 · R01 · U${u}`,
        elevation: { ...R01.items[1].elevation, uPosition: u, version },
      },
    });
    let release: () => void = () => undefined;
    const gate = new Promise<void>((r) => (release = r));
    let itemReads = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit = {}) => {
        if (init.method === 'PATCH') return json(409, { code: 'VERSION_CONFLICT', message: 'Someone changed this.' });
        if (url.startsWith('/api/items/device/d1')) {
          itemReads += 1;
          if (itemReads === 1) {
            await gate; // the poll: left before the 409, answers with the old spot
            return json(200, at(33, 1));
          }
          return json(200, at(40, 2));
        }
        return json(200, []);
      }),
    );
    const { qc } = renderWithLab(
      <CarryProvider>
        <Mover />
      </CarryProvider>,
    );
    const poll = qc
      .fetchQuery({
        queryKey: keys.item(subject.kind, subject.id),
        queryFn: () => fetchItemDetail(subject.kind, subject.id),
      })
      .catch(() => undefined);
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    const alert = await screen.findByRole('alert');
    release();
    await poll;
    expect(alert).toHaveTextContent('sim-atlas-01 is now at Haifa Lab · DC-1 · R01 · U40.');
  });

  it('shows the API refusal as is when it is not a conflict', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init: RequestInit = {}) =>
        init.method === 'PATCH'
          ? json(422, { code: 'RULE_BLOCKED', message: 'U5 is taken by sim-atlas-03.' })
          : json(200, []),
      ),
    );
    renderWithLab(
      <CarryProvider>
        <Mover />
      </CarryProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('U5 is taken by sim-atlas-03.');
  });
});
