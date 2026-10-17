import { RoomType } from '@simbox/contracts';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import { useCreateRoom } from '../../api/rooms.queries';
import { useLab } from '../../capabilities/LabContext';
import { roomTypeLabel } from '../../object-kinds/kinds';
import { DialogForm } from '../../ui/DialogForm';
import { SelectField, TextField, FieldRow } from '../../ui/fields';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useSubmit } from '../../ui/useSubmit';
import { text, useZodForm } from '../../ui/useZodForm';

const schema = z.object({
  siteId: text.required('Pick a site.'),
  name: text.required('Enter a name.'),
  roomType: z.enum(RoomType),
});

/** Room types you may create come from your capabilities. */
export function RoomDialog({ onClose, siteId }: { onClose: () => void; siteId?: string }) {
  const { caps, ref } = useLab();
  const create = useCreateRoom();
  const toast = useToast();
  const navigate = useNavigate();
  const submit = useSubmit();
  const types = caps.create.roomTypes;
  const form = useZodForm(schema, { siteId: siteId ?? ref.sites[0]?.id ?? '', name: '', roomType: types[0] });

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      const room = await create.mutateAsync(v);
      toast.show(`Room ${room.name} created.`);
      onClose();
      navigate(`/sites?site=${encodeURIComponent(room.siteId)}&room=${encodeURIComponent(room.id)}`);
    });

  return (
    <DialogForm
      title="New room"
      onClose={onClose}
      onSubmit={form.handleSubmit(onValid)}
      submitLabel="Create room"
      state={submit}
      fieldErrors={form.formState.errors}
    >
      <SelectField label="Site" {...form.register('siteId')}>
        {ref.sites.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </SelectField>
      <FieldRow>
        <TextField label="Name" maxLength={100} placeholder="Office 4F" {...form.register('name')} />
        <SelectField label="Type" {...form.register('roomType')}>
          {types.map((t) => (
            <option key={t} value={t}>
              {roomTypeLabel[t]}
            </option>
          ))}
        </SelectField>
      </FieldRow>
    </DialogForm>
  );
}
