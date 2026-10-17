import { type CapabilitiesDto, type HardwareModelDto, ObjectKind, type RackDto, RackFace } from '@simbox/contracts';
import { type ChangeEvent } from 'react';
import { z } from 'zod';
import { useHardwareModels } from '../../api/hardware-models.queries';
import { type InfrastructureKind, useCreateInfrastructure } from '../../api/switches.queries';
import { useLab } from '../../capabilities/LabContext';
import { kindLabel } from '../../object-kinds/kinds';
import { DialogForm } from '../../ui/DialogForm';
import { DialogQuery } from '../../ui/DialogQuery';
import { NumberField, SelectField, TextField, FieldRow } from '../../ui/fields';
import { modelLabel } from '../../ui/format';
import { useToast } from '../../ui/toasts/ToastProvider';
import { FormProblem, useSubmit } from '../../ui/useSubmit';
import { text, useZodForm, whole } from '../../ui/useZodForm';
import { useDrawer } from '../drawer/DrawerProvider';

const INFRA: InfrastructureKind[] = [ObjectKind.DcSwitch, ObjectKind.SerialSwitch, ObjectKind.Pdu];

export const infraKinds = (caps: CapabilitiesDto): InfrastructureKind[] => INFRA.filter((k) => caps.create[k]);

const schema = z.object({
  kind: z.enum(INFRA),
  modelId: z.string(),
  name: text.required('Enter a name.'),
  ip: text.optional(),
  count: whole(1, 96, 'Enter between 1 and 96.'),
  rackId: z.string(),
  u: z.string(),
  face: z.enum([RackFace.Front, RackFace.Rear]),
});

/** A DC switch, serial switch or PDU, placed in one of this room's racks in the same call. */
export function InfrastructureDialog({ onClose, racks }: { onClose: () => void; racks: RackDto[] }) {
  const models = useHardwareModels();
  return (
    <DialogQuery title="New switch or PDU" onClose={onClose} queries={[models]} what="the hardware models">
      {() => <InfraForm onClose={onClose} racks={racks} models={models.data ?? []} />}
    </DialogQuery>
  );
}

function InfraForm({ onClose, racks, models }: { onClose: () => void; racks: RackDto[]; models: HardwareModelDto[] }) {
  const { caps } = useLab();
  const create = useCreateInfrastructure();
  const toast = useToast();
  const drawer = useDrawer();
  const submit = useSubmit();
  const kinds = infraKinds(caps);
  const modelsOf = (k: ObjectKind) => models.filter((m) => m.kind === k);
  const form = useZodForm(schema, {
    kind: kinds[0],
    modelId: modelsOf(kinds[0])[0]?.id ?? '',
    name: '',
    ip: '',
    count: 24,
    rackId: racks[0]?.id ?? '',
    u: '1',
    face: RackFace.Front,
  });
  const kind = form.watch('kind');
  const modelId = form.watch('modelId');
  const model = models.find((m) => m.id === modelId);
  const isPdu = kind === ObjectKind.Pdu;
  // Display-only (which fields to show); the API is authoritative on where the item may go.
  const side = model ? model.uHeight === 0 : isPdu;
  const kindField = form.register('kind');
  // The model list belongs to the kind: choosing another kind picks that kind's first model right here.
  const pickKind = (e: ChangeEvent<HTMLSelectElement>) => {
    void kindField.onChange(e);
    form.setValue('modelId', modelsOf(e.target.value as ObjectKind)[0]?.id ?? '');
  };

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      const rack = racks.find((k) => k.id === v.rackId);
      const u = Number.parseInt(v.u, 10);
      if (rack && !side && !Number.isFinite(u)) throw new FormProblem('Enter the lowest U.');
      const counts = v.modelId ? {} : isPdu ? { outletCount: v.count } : { portCount: v.count };
      const d = await create.mutateAsync({
        kind: v.kind,
        body: {
          name: v.name,
          description: '',
          hardwareModelId: v.modelId || null,
          ...counts,
          ...(v.kind === ObjectKind.DcSwitch ? { ip: v.ip } : {}),
          placement: rack
            ? side
              ? { rackId: rack.id, uPosition: null, face: RackFace.Side }
              : { rackId: rack.id, uPosition: u, face: v.face }
            : null,
        },
      });
      toast.show(rack ? `${d.item.name} created in ${rack.name}.` : `${d.item.name} created.`);
      onClose();
      drawer.open(d.item.kind, d.item.id, d.item.name);
    });

  return (
    <DialogForm
      title="New switch or PDU"
      onClose={onClose}
      onSubmit={form.handleSubmit(onValid)}
      submitLabel="Create"
      state={submit}
      fieldErrors={form.formState.errors}
    >
      <FieldRow>
        <SelectField label="Kind" {...kindField} onChange={pickKind}>
          {kinds.map((k) => (
            <option key={k} value={k}>
              {kindLabel(k)}
            </option>
          ))}
        </SelectField>
        <SelectField key={kind} label="Hardware model" {...form.register('modelId')}>
          {modelsOf(kind).map((m) => (
            <option key={m.id} value={m.id}>
              {modelLabel(m)}
            </option>
          ))}
          <option value="">No model</option>
        </SelectField>
      </FieldRow>
      <FieldRow>
        <TextField label="Name" maxLength={100} placeholder="dc-sw-r03" {...form.register('name')} />
        <TextField label="IP" hidden={kind !== ObjectKind.DcSwitch} maxLength={45} {...form.register('ip')} />
        <NumberField
          label={isPdu ? 'Outlets' : 'Ports'}
          hidden={!!modelId}
          min={1}
          max={96}
          {...form.register('count')}
        />
      </FieldRow>
      <SelectField label="Rack" {...form.register('rackId')}>
        {racks.map((k) => (
          <option key={k.id} value={k.id}>
            {`${k.name} (${k.uHeight}U)`}
          </option>
        ))}
        <option value="">Not in a rack yet</option>
      </SelectField>
      {side ? (
        <p className="hint">0U: it mounts on the side strip.</p>
      ) : (
        <FieldRow>
          <NumberField label="Lowest U" min={1} max={60} {...form.register('u')} />
          <SelectField label="Face" {...form.register('face')}>
            <option value={RackFace.Front}>Front</option>
            <option value={RackFace.Rear}>Rear</option>
          </SelectField>
        </FieldRow>
      )}
      <p className="hint">It's created with all its {isPdu ? 'outlets' : 'ports'}. SimBox records where it sits.</p>
    </DialogForm>
  );
}
