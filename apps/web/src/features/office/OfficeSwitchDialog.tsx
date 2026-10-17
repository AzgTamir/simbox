import { type HardwareModelDto, ObjectKind, type RoomDto, type SwitchItem } from '@simbox/contracts';
import { z } from 'zod';
import { useHardwareModels } from '../../api/hardware-models.queries';
import { useAllRooms } from '../../api/rooms.queries';
import { useCreateOfficeSwitch } from '../../api/switches.queries';
import { useLab } from '../../capabilities/LabContext';
import { roomHoldsOfficeSwitches } from '../../object-kinds/kinds';
import { DialogForm } from '../../ui/DialogForm';
import { DialogQuery } from '../../ui/DialogQuery';
import { NumberField, SelectField, TextField, FieldRow } from '../../ui/fields';
import { modelLabel, nameOf, plural } from '../../ui/format';
import { roomOptionLabel } from '../../ui/labels';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useSubmit } from '../../ui/useSubmit';
import { text, useZodForm, whole } from '../../ui/useZodForm';
import { useDrawer } from '../drawer/DrawerProvider';

const schema = z.object({
  name: text.required('Enter a name.'),
  ip: text.optional(),
  mac: text.optional(),
  modelId: z.string(),
  portCount: whole(1, 96, 'Ports must be between 1 and 96.'),
  roomId: text.required('Pick a room.'),
});

export function OfficeSwitchDialog({ onClose, roomId }: { onClose: () => void; roomId?: string }) {
  const models = useHardwareModels();
  const rooms = useAllRooms();
  return (
    <DialogQuery title="New office switch" onClose={onClose} queries={[models, rooms]} what="the form's lists">
      {() => (
        <OfficeSwitchForm
          onClose={onClose}
          roomId={roomId}
          models={(models.data ?? []).filter((m) => m.kind === ObjectKind.OfficeSwitch)}
          rooms={(rooms.data ?? []).filter((r) => roomHoldsOfficeSwitches(r.roomType))}
        />
      )}
    </DialogQuery>
  );
}

function OfficeSwitchForm({
  onClose,
  roomId,
  models,
  rooms,
}: {
  onClose: () => void;
  roomId?: string;
  models: HardwareModelDto[];
  rooms: RoomDto[];
}) {
  const { ref } = useLab();
  const create = useCreateOfficeSwitch();
  const toast = useToast();
  const drawer = useDrawer();
  const submit = useSubmit();
  const form = useZodForm(schema, {
    name: '',
    ip: '',
    mac: '',
    modelId: models[0]?.id ?? '',
    portCount: 24,
    roomId: rooms.some((r) => r.id === roomId) ? roomId : (rooms[0]?.id ?? ''),
  });
  const noModel = !form.watch('modelId');

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      const d = await create.mutateAsync({
        name: v.name,
        roomId: v.roomId,
        hardwareModelId: v.modelId || null,
        ...(v.modelId ? {} : { portCount: v.portCount }),
        ip: v.ip,
        mac: v.mac,
        description: '',
        centerIds: [],
        tagIds: [],
      });
      const ports = (d.item as SwitchItem).ports?.length ?? 0;
      toast.show(`${d.item.name} created in ${nameOf(rooms, v.roomId)} with ${plural(ports, 'port')}.`);
      onClose();
      drawer.open(d.item.kind, d.item.id, d.item.name);
    });

  return (
    <DialogForm
      title="New office switch"
      onClose={onClose}
      onSubmit={form.handleSubmit(onValid)}
      submitLabel="Create switch"
      state={submit}
      fieldErrors={form.formState.errors}
    >
      <FieldRow>
        <TextField label="Name" maxLength={100} placeholder="mk-3f-02" {...form.register('name')} />
        <TextField label="IP" maxLength={45} placeholder="10.60.3.3" {...form.register('ip')} />
      </FieldRow>
      <FieldRow>
        <SelectField label="Hardware model" {...form.register('modelId')}>
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {modelLabel(m)}
            </option>
          ))}
          <option value="">No model</option>
        </SelectField>
        <TextField label="MAC" maxLength={17} {...form.register('mac')} />
      </FieldRow>
      <NumberField label="Ports" hidden={!noModel} min={1} max={96} {...form.register('portCount')} />
      <SelectField label="Room" {...form.register('roomId')}>
        {rooms.map((r) => (
          <option key={r.id} value={r.id}>
            {roomOptionLabel(r, ref.sites)}
          </option>
        ))}
      </SelectField>
      <p className="hint">Office switches live in office or storage rooms, never in a rack.</p>
    </DialogForm>
  );
}
