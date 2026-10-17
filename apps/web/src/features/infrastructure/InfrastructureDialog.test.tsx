import { type CreateInfrastructureRequest, type HardwareModelDto, ObjectKind } from '@simbox/contracts';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CAPS, ATLAS01_DETAIL } from '../../test/fixtures';
import { renderWithLab, stubApi } from '../../test/renderWithLab';
import { CarryProvider } from '../carry/CarryProvider';
import { DrawerProvider } from '../drawer/DrawerProvider';
import { InfrastructureDialog } from './InfrastructureDialog';

const model = (id: string, kind: ObjectKind, model: string, uHeight: number): HardwareModelDto => ({
  id,
  manufacturer: 'Acme',
  model,
  kind,
  uHeight,
  isFullDepth: false,
  description: null,
  portCount: null,
  outletCount: null,
  inUse: 0,
});
const MODELS = [
  model('m-sw', ObjectKind.DcSwitch, 'S-48', 1),
  model('m-pdu1', ObjectKind.Pdu, 'P-24', 0),
  model('m-pdu2', ObjectKind.Pdu, 'P-12', 0),
];

describe('InfrastructureDialog', () => {
  it("picks the new kind's first model when the kind changes, and creates with it", async () => {
    const sent: { kind: string; body: CreateInfrastructureRequest }[] = [];
    stubApi({
      '/api/hardware-models': MODELS,
      '/api/infrastructure/pdu': (_m: string, body: CreateInfrastructureRequest) => {
        sent.push({ kind: 'pdu', body });
        return {
          ...ATLAS01_DETAIL,
          item: { ...ATLAS01_DETAIL.item, kind: ObjectKind.Pdu, id: 'pdu9', name: 'pdu-new' },
        };
      },
    });
    renderWithLab(
      <DrawerProvider>
        <CarryProvider>
          <InfrastructureDialog onClose={() => undefined} racks={[]} />
        </CarryProvider>
      </DrawerProvider>,
      { caps: { ...CAPS, create: { ...CAPS.create, dcSwitch: true, pdu: true } } },
    );
    await screen.findByLabelText('Kind');
    const dialog = screen.getByRole('dialog');
    const modelSelect = () => within(dialog).getByLabelText('Hardware model') as HTMLSelectElement;
    expect(modelSelect().value).toBe('m-sw');

    await userEvent.selectOptions(within(dialog).getByLabelText('Kind'), ObjectKind.Pdu);
    expect(modelSelect().value).toBe('m-pdu1');
    expect(
      within(modelSelect())
        .getAllByRole('option')
        .map((o) => (o as HTMLOptionElement).value),
    ).toEqual(['m-pdu1', 'm-pdu2', '']);

    await userEvent.type(within(dialog).getByLabelText('Name'), 'pdu-new');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create' }));
    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0].body).toMatchObject({ name: 'pdu-new', hardwareModelId: 'm-pdu1' });
  });
});
