import { type HardwareModelDto, ObjectKind } from '@simbox/contracts';
import { z } from 'zod';
import { useCreateDevice } from '../../api/devices.queries';
import { useHardwareModels } from '../../api/hardware-models.queries';
import { useLab } from '../../capabilities/LabContext';
import { DialogForm } from '../../ui/DialogForm';
import { DialogQuery } from '../../ui/DialogQuery';
import { NumberField, SelectField, TextField, FieldRow, FieldGroup, RadioField } from '../../ui/fields';
import { modelLabel } from '../../ui/format';
import { useToast } from '../../ui/toasts/ToastProvider';
import { FormProblem, useSubmit } from '../../ui/useSubmit';
import { text, useZodForm, whole } from '../../ui/useZodForm';
import { useDrawer } from '../drawer/DrawerProvider';
import { projectChoices } from '../items/projectChoices';

const schema = z.object({
  name: text.required('Enter a name.'),
  mode: z.enum(['model', 'scratch']),
  modelId: z.string(),
  portCount: whole(0, 64, 'Ports must be between 0 and 64.'),
  projectId: z.string(),
  centerId: z.string(),
  description: text.optional(),
});

/** New devices wait in Floating devices until someone puts them in a rack. */
export function DeviceDialog({ onClose, presetModelId }: { onClose: () => void; presetModelId?: string }) {
  const models = useHardwareModels();
  return (
    <DialogQuery title="New device" onClose={onClose} queries={[models]} what="the hardware models">
      {() => (
        <DeviceForm
          onClose={onClose}
          presetModelId={presetModelId}
          models={(models.data ?? []).filter((m) => m.kind === ObjectKind.Device)}
        />
      )}
    </DialogQuery>
  );
}

function DeviceForm({
  onClose,
  presetModelId,
  models,
}: {
  onClose: () => void;
  presetModelId?: string;
  models: HardwareModelDto[];
}) {
  const { caps, ref } = useLab();
  const create = useCreateDevice();
  const toast = useToast();
  const drawer = useDrawer();
  const submit = useSubmit();
  const projects = projectChoices(caps, ref);
  const form = useZodForm(schema, {
    name: '',
    mode: models.length ? 'model' : 'scratch',
    modelId: presetModelId ?? models[0]?.id ?? '',
    portCount: 1,
    projectId: projects[0]?.id ?? '',
    centerId: '',
    description: '',
  });
  const scratch = form.watch('mode') === 'scratch';

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      const fromModel = v.mode === 'model';
      if (fromModel && !v.modelId) throw new FormProblem('Pick a hardware model, or start from scratch.');
      const d = await create.mutateAsync({
        name: v.name,
        projectId: v.projectId || null,
        centerIds: v.centerId ? [v.centerId] : [],
        tagIds: [],
        description: v.description,
        hardwareModelId: fromModel ? v.modelId : null,
        ...(fromModel ? {} : { portCount: v.portCount }),
      });
      toast.show(`${d.item.name} created. It waits in Floating devices until you put it in a rack.`);
      onClose();
      drawer.open(d.item.kind, d.item.id, d.item.name);
    });

  return (
    <DialogForm
      title="New device"
      onClose={onClose}
      onSubmit={form.handleSubmit(onValid)}
      submitLabel="Create device"
      state={submit}
      fieldErrors={form.formState.errors}
    >
      <TextField label="Name" maxLength={100} placeholder="sim-atlas-12" {...form.register('name')} />
      <FieldGroup legend="Start from">
        <RadioField
          label="A hardware model"
          value="model"
          checked={!scratch}
          disabled={!models.length}
          {...form.register('mode')}
        />
        <RadioField label="Scratch" value="scratch" checked={scratch} {...form.register('mode')} />
      </FieldGroup>
      <SelectField label="Hardware model" hidden={scratch} {...form.register('modelId')}>
        {models.map((m) => (
          <option key={m.id} value={m.id}>
            {modelLabel(m)}
          </option>
        ))}
      </SelectField>
      <NumberField label="Ports" hidden={!scratch} min={0} max={64} {...form.register('portCount')} />
      <FieldRow>
        <SelectField label="Project" {...form.register('projectId')}>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
          <option value="">No project</option>
        </SelectField>
        <SelectField label="Center" {...form.register('centerId')}>
          <option value="">None</option>
          {ref.centers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>
      </FieldRow>
      <TextField
        label="Description"
        maxLength={500}
        placeholder="Taken from the model when empty"
        {...form.register('description')}
      />
      <p className="hint">New devices wait in Floating devices until you put them in a rack.</p>
    </DialogForm>
  );
}
