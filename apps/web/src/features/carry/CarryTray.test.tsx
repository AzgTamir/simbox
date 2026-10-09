import { ObjectKind } from '@simbox/contracts';
import { screen } from '@testing-library/react';
import { useEffect } from 'react';
import { renderWithLab } from '../../test/renderWithLab';
import { DrawerProvider } from '../drawer/DrawerProvider';
import { RackDnd } from '../racks/RackDnd';
import { CarryProvider, useCarry } from './CarryProvider';
import { CarryTray } from './CarryTray';

function Start() {
  const { start } = useCarry();
  useEffect(() => {
    start({
      kind: ObjectKind.Device,
      id: 'd5',
      name: 'sim-atlas-05',
      h: 2,
      isFullDepth: false,
      connectionCount: 0,
      hardwareModelId: null,
      from: null,
    });
  }, [start]);
  return null;
}

describe('CarryTray', () => {
  it('holds the device with its height, its digits kept apart from the name', async () => {
    renderWithLab(
      <DrawerProvider>
        <CarryProvider>
          <Start />
          <RackDnd racks={[]} face={'front' as never}>
            <CarryTray roomHasRacks roomId="r1" />
          </RackDnd>
        </CarryProvider>
      </DrawerProvider>,
    );
    const tray = await screen.findByRole('region', { name: 'Putting a device in a rack' });
    const item = tray.querySelector('.carry-item');
    expect(item?.textContent).toBe('sim-atlas-05 2U');
    expect(item?.textContent?.match(/(\d+)U/)?.[1]).toBe('2');
  });
});
