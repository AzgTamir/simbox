import { ObjectKind } from '@simbox/contracts';
import { z } from 'zod';
import { useCreateHardwareModel } from '../../api/hardware-models.queries';
import { ALL_KINDS, kindLabel } from '../../object-kinds/kinds';
import { DialogForm } from '../../ui/DialogForm';
import { NumberField, SelectField, TextField, FieldRow, FieldGroup, CheckboxField } from '../../ui/fields';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useSubmit } from '../../ui/useSubmit';
import { text, useZodForm, whole } from '../../ui/useZodForm';

const schema = z.object({
  manufacturer: text.required('Enter the make.'),
  model: text.required('Enter the model.'),
  kind: z.enum(ObjectKind),
  uHeight: whole(0, 10, 'Height must be between 0 and 10 U.'),
  portCount: whole(0, 96, 'Ports must be between 0 and 96.'),
  outletCount: whole(0, 96, 'Outlets must be between 0 and 96.'),
  isFullDepth: z.boolean(),
  description: text.optional(),
});

/** The "Used for" list comes from the ObjectKind enum, so a new kind shows up here on its own. */
export function ModelDialog({ onClose }: { onClose: () => void }) {
  const create = useCreateHardwareModel();
  const toast = useToast();
  const submit = useSubmit();
  const form = useZodForm(schema, {
    manufacturer: '',
    model: '',
    kind: ObjectKind.Device,
    uHeight: 1,
    portCount: 2,
    outletCount: 24,
    isFullDepth: true,
    description: '',
  });
  const isPdu = form.watch('kind') === ObjectKind.Pdu;

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      const pdu = v.kind === ObjectKind.Pdu;
      const m = await create.mutateAsync({
        manufacturer: v.manufacturer,
        model: v.model,
        kind: v.kind,
        uHeight: v.uHeight,
        isFullDepth: v.isFullDepth,
        description: v.description || null,
        portCount: pdu ? null : v.portCount,
        outletCount: pdu ? v.outletCount : null,
      });
      toast.show(`${m.manufacturer} ${m.model} added.`);
      onClose();
    });

  return (
    <DialogForm
      title="New hardware model"
      onClose={onClose}
      onSubmit={form.handleSubmit(onValid)}
      submitLabel="Add model"
      state={submit}
      fieldErrors={form.formState.errors}
    >
      <FieldRow>
        <TextField label="Make" maxLength={100} placeholder="Dell" {...form.register('manufacturer')} />
        <TextField label="Model" maxLength={100} placeholder="PowerEdge R660" {...form.register('model')} />
      </FieldRow>
      <FieldRow>
        <SelectField label="Used for" {...form.register('kind')}>
          {ALL_KINDS.map((k) => (
            <option key={k} value={k}>
              {kindLabel(k)}
            </option>
          ))}
        </SelectField>
        <NumberField label="Height (U)" min={0} max={10} {...form.register('uHeight')} />
      </FieldRow>
      <FieldRow>
        <NumberField label="Ports" hidden={isPdu} min={0} max={96} {...form.register('portCount')} />
        <NumberField label="Outlets" hidden={!isPdu} min={0} max={96} {...form.register('outletCount')} />
        <FieldGroup legend="Depth">
          <CheckboxField label="Full depth" checked={form.watch('isFullDepth')} {...form.register('isFullDepth')} />
        </FieldGroup>
      </FieldRow>
      <TextField label="Description" maxLength={500} {...form.register('description')} />
    </DialogForm>
  );
}
