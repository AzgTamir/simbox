import { type RoomDto } from '@simbox/contracts';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import { useCreateRack } from '../../api/racks.queries';
import { useAllRooms } from '../../api/rooms.queries';
import { useLab } from '../../capabilities/LabContext';
import { roomHoldsRacks } from '../../object-kinds/kinds';
import { DialogForm } from '../../ui/DialogForm';
import { DialogQuery } from '../../ui/DialogQuery';
import { NumberField, SelectField, TextField, FieldRow } from '../../ui/fields';
import { roomOptionLabel } from '../../ui/labels';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useSubmit } from '../../ui/useSubmit';
import { text, useZodForm, whole } from '../../ui/useZodForm';

const schema = z.object({
  roomId: text.required('Pick a room.'),
  name: text.required('Enter a name.'),
  uHeight: whole(1, 60, 'Height must be between 1 and 60 U.'),
  description: text.optional(),
});

/** Racks go in DC and storage rooms. */
export function RackDialog({ onClose, roomId }: { onClose: () => void; roomId?: string }) {
  const rooms = useAllRooms();
  return (
    <DialogQuery title="New rack" onClose={onClose} queries={[rooms]} what="the rooms">
      {() => (
        <RackForm
          onClose={onClose}
          roomId={roomId}
          rooms={(rooms.data ?? []).filter((r) => roomHoldsRacks(r.roomType))}
        />
      )}
    </DialogQuery>
  );
}

function RackForm({ onClose, roomId, rooms }: { onClose: () => void; roomId?: string; rooms: RoomDto[] }) {
  const { ref } = useLab();
  const create = useCreateRack();
  const toast = useToast();
  const navigate = useNavigate();
  const submit = useSubmit();
  const preset = rooms.some((r) => r.id === roomId) ? roomId : rooms[0]?.id;
  const form = useZodForm(schema, { roomId: preset ?? '', name: '', uHeight: 42, description: '' });

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      const rack = await create.mutateAsync({ ...v, description: v.description || null });
      const room = rooms.find((r) => r.id === rack.roomId);
      toast.show(`Rack ${rack.name} added to ${room?.name ?? 'the room'}.`);
      onClose();
      if (room) navigate(`/sites?site=${encodeURIComponent(room.siteId)}&room=${encodeURIComponent(room.id)}`);
    });

  return (
    <DialogForm
      title="New rack"
      onClose={onClose}
      onSubmit={form.handleSubmit(onValid)}
      submitLabel="Create rack"
      state={submit}
      fieldErrors={form.formState.errors}
    >
      <SelectField label="Room" {...form.register('roomId')}>
        {rooms.map((r) => (
          <option key={r.id} value={r.id}>
            {roomOptionLabel(r, ref.sites)}
          </option>
        ))}
      </SelectField>
      <FieldRow>
        <TextField label="Name" maxLength={100} placeholder="R03" {...form.register('name')} />
        <NumberField label="Height (U)" min={1} max={60} {...form.register('uHeight')} />
      </FieldRow>
      <TextField label="Description" maxLength={500} {...form.register('description')} />
    </DialogForm>
  );
}
