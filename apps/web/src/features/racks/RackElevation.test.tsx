import { RackFace } from '@simbox/contracts';
import { screen } from '@testing-library/react';
import { R01 } from '../../test/fixtures';
import { renderWithLab } from '../../test/renderWithLab';
import { CarryProvider } from '../carry/CarryProvider';
import { DrawerProvider } from '../drawer/DrawerProvider';
import { RackDnd } from './RackDnd';
import { RackZone } from './RackZone';

function renderRack(face = RackFace.Front) {
  return renderWithLab(
    <DrawerProvider>
      <CarryProvider>
        <RackDnd racks={[R01]} face={face}>
          <RackZone racks={[R01]} face={face} />
        </RackDnd>
      </CarryProvider>
    </DrawerProvider>,
  );
}

describe('RackElevation', () => {
  it('names the rack and its free U on this face', () => {
    renderRack();
    const head = document.querySelector('figure.rack .rack-head');
    expect(head?.querySelector('b')).toHaveTextContent('R01');
    expect(head?.querySelector('span')).toHaveTextContent('42U · 38 free on the front');
  });

  it('is a drop target the size of the rack, and items show only their name', () => {
    renderRack();
    const body = document.querySelector<HTMLElement>('.rack-body[data-drop-rack="k1"]');
    expect(body).not.toBeNull();
    const item = screen.getByRole('button', { name: 'sim-atlas-03' });
    expect(item).toHaveClass('item', 'can-drag');
    expect(item.textContent).toBe('sim-atlas-03');
    // U33–U34 sits 8 U below the top of a 42U rack and is 2 U tall.
    expect(item.style.top).toBe('calc(var(--u) * 8)');
    expect(item.style.height).toBe('calc(var(--u) * 2 - 2px)');
  });

  it('shows hidden items as restricted, with whose they are but no name', () => {
    renderRack();
    const hidden = document.querySelector('.item.restricted');
    expect(hidden).toHaveTextContent('Restricted');
    expect(hidden?.getAttribute('title')).toContain('eli.k');
  });

  it('shows full-depth items from the rear, half-depth ones only on their face', () => {
    renderRack(RackFace.Rear);
    expect(screen.queryByRole('button', { name: 'sim-atlas-01' })).not.toBeInTheDocument();
    expect(document.querySelector('.item.back')).toHaveTextContent('sim-atlas-03');
    expect(document.querySelector('.rack-head span')).toHaveTextContent('42U · 39 free on the rear');
  });

  it('says how dragging works', () => {
    renderRack();
    expect(document.querySelector('#drag-msg')).toHaveTextContent('Drag a device to move it. U1 is at the bottom.');
  });
});
