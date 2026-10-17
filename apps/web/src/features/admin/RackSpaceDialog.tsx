import { rangeLabel, type RackDto, type RackSpaceDto, type RoomDto } from '@simbox/contracts';
import { z } from 'zod';
import { useSaveRackSpace } from '../../api/rack-space.queries';
import { useLab } from '../../capabilities/LabContext';
import { DialogForm } from '../../ui/DialogForm';
import { NumberField, SelectField, TextField, FieldRow } from '../../ui/fields';
import { nameOf } from '../../ui/format';
import { rackOptionLabel } from '../../ui/labels';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useSubmit } from '../../ui/useSubmit';
import { text, useZodForm, whole } from '../../ui/useZodForm';
import { Callout } from '../../ui/layout';

const schema = z.object({
  rackId: text.required('Pick a rack.'),
  startU: whole(1, 60, 'From U must be between 1 and 60.'),
  height: whole(1, 60, 'Height must be between 1 and 60 U.'),
  projectId: text.required('Pick a project.'),
  note: text.optional(),
});

/** The only form that shows which project owns rack space. */
export function RackSpaceDialog({
  space,
  racks,
  rooms,
  onClose,
}: {
  space: RackSpaceDto | null;
  racks: RackDto[];
  rooms: RoomDto[];
  onClose: () => void;
}) {
  const { ref } = useLab();
  const save = useSaveRackSpace();
  const toast = useToast();
  const submit = useSubmit();
  const form = useZodForm(schema, {
    rackId: space?.rackId ?? racks[0]?.id ?? '',
    startU: space?.startU ?? 1,
    height: space?.height ?? 4,
    projectId: space?.projectId ?? ref.projects[0]?.id ?? '',
    note: space?.note ?? '',
  });

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      const s = await save.mutateAsync({ id: space?.id ?? null, body: { ...v, note: v.note || null } });
      toast.show(
        `${nameOf(racks, s.rackId)} ${rangeLabel(s.startU, s.height)} now belongs to ${nameOf(ref.projects, s.projectId)}.`,
      );
      onClose();
    });

  return (
    <DialogForm
      title={space ? 'Edit rack space' : 'New rack space'}
      onClose={onClose}
      onSubmit={form.handleSubmit(onValid)}
      submitLabel="Save"
      state={submit}
      fieldErrors={form.formState.errors}
    >
      <SelectField label="Rack" {...form.register('rackId')}>
        {racks.map((k) => (
          <option key={k.id} value={k.id}>
            {rackOptionLabel(k, rooms)}
          </option>
        ))}
      </SelectField>
      <FieldRow>
        <NumberField label="From U" min={1} max={60} {...form.register('startU')} />
        <NumberField label="Height (U)" min={1} max={60} {...form.register('height')} />
      </FieldRow>
      <SelectField label="Project" {...form.register('projectId')}>
        {ref.projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </SelectField>
      <TextField label="Note" maxLength={200} {...form.register('note')} />
      <Callout>
        Only this form shows the project. Everyone else sees &quot;Your project&apos;s space&quot; or
        &quot;Reserved&quot;.
      </Callout>
    </DialogForm>
  );
}
