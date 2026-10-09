import { screen, within } from '@testing-library/react';
import { FLOATING } from '../../test/fixtures';
import { renderWithLab, stubApi } from '../../test/renderWithLab';
import { CarryProvider } from '../carry/CarryProvider';
import { DrawerProvider } from '../drawer/DrawerProvider';
import { FloatingPage } from './FloatingPage';

const page = (floating: unknown[]) => {
  stubApi({ '/api/devices/floating': floating, '/api/hardware-models': [] });
  return renderWithLab(
    <DrawerProvider>
      <CarryProvider>
        <FloatingPage />
      </CarryProvider>
    </DrawerProvider>,
    { floating },
  );
};

describe('FloatingPage', () => {
  it('lists each device with its name as a button and Put in a rack', async () => {
    page(FLOATING);
    const row = (await screen.findByRole('button', { name: 'sim-atlas-05' })).closest('tr') as HTMLElement;
    expect(within(row).getByRole('button', { name: 'Put in a rack' })).toBeInTheDocument();
    expect(row).toHaveTextContent('Atlas');
    expect(row).toHaveTextContent('2U');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Floating devices');
  });

  it('keeps one table even when nothing is floating', async () => {
    page([]);
    expect(await screen.findByText('No floating devices. Everything has a place.')).toBeInTheDocument();
    expect(document.querySelectorAll('table')).toHaveLength(1);
  });
});
