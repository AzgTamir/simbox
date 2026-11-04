import { type DeviceItem, type ItemDetailDto, ObjectKind } from '@simbox/contracts';
import { screen } from '@testing-library/react';
import { ATLAS01_DETAIL } from '../../test/fixtures';
import { renderWithLab } from '../../test/renderWithLab';
import { DeviceDetail } from '../devices/DeviceDetail';
import { DrawerProvider } from '../drawer/DrawerProvider';
import { customFieldRows } from './metaRows';

describe('custom fields', () => {
  it('shows every field that comes, in order, whatever its name or type', () => {
    const rows = customFieldRows([
      { name: 'Warranty until', value: '2027-03-01' },
      { name: 'Backed up', value: true },
      { name: 'Spare PSU', value: false },
      { name: 'GPUs', value: 8 },
      { name: 'Rack note', value: 'A much longer note than fits in half a row' },
      { name: 'Empty one', value: null },
    ]);
    expect(rows.map((r) => r.label)).toEqual([
      'Warranty until',
      'Backed up',
      'Spare PSU',
      'GPUs',
      'Rack note',
      'Empty one',
    ]);
    expect(rows.map((r) => r.wide ?? false)).toEqual([false, false, false, false, true, false]);
    expect(rows[1].value).toBe('Yes');
    expect(rows[2].value).toBe('No');
    expect(rows[5].value).toBe('—');
  });

  it('shows nothing extra when an item has none', () => {
    expect(customFieldRows([])).toEqual([]);
    expect(customFieldRows(undefined)).toEqual([]);
  });

  it('lists them in the device details, even one named like a built-in field', () => {
    const detail: ItemDetailDto = {
      ...ATLAS01_DETAIL,
      item: {
        ...(ATLAS01_DETAIL.item as DeviceItem),
        kind: ObjectKind.Device,
        customFields: [
          { name: 'Cost center', value: 'CC-4410' },
          { name: 'Owner', value: 'someone else' },
        ],
      },
    };
    renderWithLab(
      <DrawerProvider>
        <DeviceDetail detail={detail} />
      </DrawerProvider>,
    );
    expect(screen.getByText('Cost center')).toBeInTheDocument();
    expect(screen.getByText('CC-4410')).toBeInTheDocument();
    expect(screen.getAllByText('Owner')).toHaveLength(2);
    expect(screen.getByText('someone else')).toBeInTheDocument();
  });
});
