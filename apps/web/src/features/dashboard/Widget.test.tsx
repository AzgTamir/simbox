import { ObjectKind, Placement } from '@simbox/contracts';
import { screen } from '@testing-library/react';
import { renderWithLab } from '../../test/renderWithLab';
import { DrawerProvider } from '../drawer/DrawerProvider';
import { barPercent, barTone, Widget } from './Widget';

describe('Widget', () => {
  it('uses the secondary (brand color 2) and info (color 3) colors for space, outlets and ports', () => {
    expect(barTone('free-outlets')).toBe('secondary');
    expect(barTone('free-ports')).toBe('info');
    expect(barTone('devices')).toBe('primary');
    expect(barTone('RACK-SPACE')).toBe('secondary');
  });

  it('turns a bar fraction into a percent, clamped to 0…100', () => {
    expect(barPercent(0.504)).toBe(50);
    expect(barPercent(1.2)).toBe(100);
    expect(barPercent(-0.1)).toBe(0);
    expect(barPercent(Number.NaN)).toBe(0);
    expect(barPercent(Number.POSITIVE_INFINITY)).toBe(100);
  });

  it('draws the big number, bars and list', () => {
    renderWithLab(
      <DrawerProvider>
        <Widget
          w={{
            key: 'unconnected',
            title: 'Unconnected devices',
            hint: 'No network, power or serial link yet.',
            big: { value: 2, unit: 'devices' },
            bars: [{ label: 'Atlas', value: '2', fraction: 0.5 }],
            list: [
              { id: 'd5', kind: ObjectKind.Device, name: 'sim-atlas-05', note: '', placement: Placement.Floating },
            ],
            empty: null,
          }}
        />
      </DrawerProvider>,
    );
    expect(screen.getByRole('heading', { name: 'Unconnected devices' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'sim-atlas-05' })).toBeInTheDocument();
    expect(screen.getByText('Floating')).toBeInTheDocument();
  });

  it('says so when there is nothing to show', () => {
    renderWithLab(
      <DrawerProvider>
        <Widget
          w={{
            key: 'k',
            title: 'Recently claimed',
            hint: null,
            big: null,
            bars: [],
            list: [],
            empty: 'Nothing claimed yet.',
          }}
        />
      </DrawerProvider>,
    );
    expect(screen.getByText('Nothing claimed yet.')).toBeInTheDocument();
  });
});
