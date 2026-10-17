import { ObjectKind } from '@simbox/contracts';
import { screen } from '@testing-library/react';
import { act } from 'react';
import { keys } from '../../api/keys';
import { json, renderWithLab } from '../../test/renderWithLab';
import { CarryProvider } from '../carry/CarryProvider';
import { MoveDialog } from './MoveDialog';
import { type PlaceSubject } from './subject';

const subject: PlaceSubject = {
  kind: ObjectKind.Device,
  id: 'd5',
  name: 'sim-atlas-05',
  h: 1,
  isFullDepth: false,
  connectionCount: 0,
  hardwareModelId: 'm1',
  from: null,
};

const open = () =>
  renderWithLab(
    <CarryProvider>
      <MoveDialog subject={subject} onClose={() => undefined} />
    </CarryProvider>,
    {
      seed: (qc) => {
        qc.setQueryData(keys.racks, []);
        qc.setQueryData(keys.allRooms, []);
      },
    },
  );

describe('MoveDialog', () => {
  it('keeps the open form when a background refetch of the racks or rooms fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => json(500, { code: 'INTERNAL', message: 'down' })),
    );
    const { qc } = open();
    expect(screen.getByLabelText('Rack')).toBeInTheDocument();

    await act(async () => {
      await qc.refetchQueries({ queryKey: keys.racks });
      await qc.refetchQueries({ queryKey: keys.allRooms });
    });
    expect(qc.getQueryState(keys.racks)?.status).toBe('error');
    expect(screen.getByLabelText('Rack')).toBeInTheDocument();
    expect(screen.queryByText("Couldn't load the racks")).not.toBeInTheDocument();
  });

  it('shows the error when there was nothing to show', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => json(500, { code: 'INTERNAL', message: 'down' })),
    );
    renderWithLab(
      <CarryProvider>
        <MoveDialog subject={subject} onClose={() => undefined} />
      </CarryProvider>,
    );
    expect(await screen.findByText("Couldn't load the racks")).toBeInTheDocument();
  });
});
