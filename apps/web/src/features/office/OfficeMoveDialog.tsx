import { type OfficeMoveMode, type RoomDto } from '@simbox/contracts';
import { useRef } from 'react';
import { z } from 'zod';
import { useAllRooms } from '../../api/rooms.queries';
import { useMoveOfficeSwitch } from '../../api/switches.queries';
import { useLab } from '../../capabilities/LabContext';
import { roomHoldsOfficeSwitches } from '../../object-kinds/kinds';
import { Button } from '../../ui/Button';
import { DialogForm } from '../../ui/DialogForm';
import { DialogQuery } from '../../ui/DialogQuery';
import { SelectField } from '../../ui/fields';
import { plural } from '../../ui/format';
import { roomOptionLabel } from '../../ui/labels';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useSubmit } from '../../ui/useSubmit';
import { text, useZodForm } from '../../ui/useZodForm';
import { type OfficeSwitchRef } from './OfficeActions';
import { Callout } from '../../ui/layout';

const schema = z.object({ roomId: text.required('Pick a room.') });

export function OfficeMoveDialog({
  sw,
  connected,
  onClose,
}: {
  sw: OfficeSwitchRef;
  connected: number;
  onClose: () => void;
}) {
  const rooms = useAllRooms();
  const title = `Move ${sw.name}`;
  return (
    <DialogQuery title={title} onClose={onClose} queries={[rooms]} what="the rooms">
      {() => (
        <MoveForm
          title={title}
          sw={sw}
          connected={connected}
          onClose={onClose}
          rooms={(rooms.data ?? []).filter((r) => roomHoldsOfficeSwitches(r.roomType) && r.id !== sw.roomId)}
        />
      )}
    </DialogQuery>
  );
}

function MoveForm({
  title,
  sw,
  connected: n,
  rooms,
  onClose,
}: {
  title: string;
  sw: OfficeSwitchRef;
  connected: number;
  rooms: RoomDto[];
  onClose: () => void;
}) {
  const { ref } = useLab();
  const move = useMoveOfficeSwitch();
  const toast = useToast();
  const submit = useSubmit("Couldn't move it");
  const mode = useRef<OfficeMoveMode>('withDevices');
  const form = useZodForm(schema, { roomId: rooms[0]?.id ?? '' });

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      await move.mutateAsync({ id: sw.id, body: { roomId: v.roomId, mode: mode.current } });
      const room = rooms.find((r) => r.id === v.roomId)?.name ?? 'the new room';
      const extra = n && mode.current === 'withDevices' ? ` with its ${plural(n, 'device')}` : '';
      toast.show(`${sw.name} moved to ${room}${extra}.`);
      onClose();
    });

  const button = (m: OfficeMoveMode, label: string, primary: boolean) => (
    <Button primary={primary} danger={!primary} type="submit" disabled={submit.busy} onClick={() => (mode.current = m)}>
      {label}
    </Button>
  );

  if (!rooms.length) {
    return (
      <DialogForm title={title} onClose={onClose} onSubmit={(e) => e.preventDefault()} state={submit}>
        <p className="hint">There is no other office or storage room to move it to.</p>
      </DialogForm>
    );
  }
  return (
    <DialogForm
      title={title}
      onClose={onClose}
      onSubmit={form.handleSubmit(onValid)}
      state={submit}
      fieldErrors={form.formState.errors}
      extraButtons={
        n ? (
          <>
            {button('disconnectFirst', 'Disconnect all, move switch alone', false)}
            {button('withDevices', `Move with its ${plural(n, 'device')}`, true)}
          </>
        ) : (
          button('withDevices', 'Move switch', true)
        )
      }
    >
      <SelectField label="To room" {...form.register('roomId')}>
        {rooms.map((r) => (
          <option key={r.id} value={r.id}>
            {roomOptionLabel(r, ref.sites)}
          </option>
        ))}
      </SelectField>
      {n > 0 && (
        <Callout>
          {plural(n, 'device')} {n === 1 ? 'is' : 'are'} plugged into this switch. They can move with it, or you can
          unplug them all and move the switch alone.
        </Callout>
      )}
    </DialogForm>
  );
}
