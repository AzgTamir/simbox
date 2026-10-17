import { RackFace } from '@simbox/contracts';
import { z } from 'zod';
import { useRacks } from '../../api/racks.queries';
import { useAllRooms } from '../../api/rooms.queries';
import { roomHoldsRacks } from '../../object-kinds/kinds';
import { AppDialog } from '../../ui/AppDialog';
import { DialogQuery } from '../../ui/DialogQuery';
import { NumberField, SelectField, FieldRow } from '../../ui/fields';
import { FormFoot } from '../../ui/FormFoot';
import { firstFieldError, FormMessage } from '../../ui/FormMessage';
import { rackOptionLabel } from '../../ui/labels';
import { FormProblem, StepFailed, useSubmit } from '../../ui/useSubmit';
import { text, useZodForm } from '../../ui/useZodForm';
import { type PlaceSubject } from './subject';
import { usePlaceItem } from './usePlaceItem';
import { Callout, FormBody } from '../../ui/layout';

const schema = z.object({
  rackId: text.required('Pick a rack.'),
  u: z.string(),
  face: z.enum([RackFace.Front, RackFace.Rear]),
});

/** Type a position instead of dragging: the keyboard way, and the only way for 0U side mounts. */
export function MoveDialog({
  subject,
  onClose,
  preferRoomId,
}: {
  subject: PlaceSubject;
  onClose: () => void;
  preferRoomId?: string;
}) {
  const racks = useRacks();
  const rooms = useAllRooms();
  const title = `${subject.from ? 'Move' : 'Put in a rack:'} ${subject.name}`;
  return (
    <DialogQuery title={title} onClose={onClose} queries={[racks, rooms]} what="the racks">
      {() => (
        <MoveForm
          title={title}
          subject={subject}
          onClose={onClose}
          racks={racks.data!}
          rooms={rooms.data!}
          preferRoomId={preferRoomId}
        />
      )}
    </DialogQuery>
  );
}

function MoveForm({
  title,
  subject,
  onClose,
  racks,
  rooms,
  preferRoomId,
}: {
  title: string;
  subject: PlaceSubject;
  onClose: () => void;
  racks: NonNullable<ReturnType<typeof useRacks>['data']>;
  rooms: NonNullable<ReturnType<typeof useAllRooms>['data']>;
  preferRoomId?: string;
}) {
  const place = usePlaceItem();
  const submit = useSubmit("Couldn't move it");
  const side = subject.h === 0;
  const usable = racks.filter((k) => {
    const room = rooms.find((r) => r.id === k.roomId);
    return room ? roomHoldsRacks(room.roomType) : false;
  });
  const from = subject.from;
  const preset = from?.rackId ?? usable.find((k) => k.roomId === preferRoomId)?.id ?? usable[0]?.id ?? '';
  const form = useZodForm(schema, {
    rackId: preset,
    u: String(from?.uPosition ?? 1),
    face: from?.face === RackFace.Rear ? RackFace.Rear : RackFace.Front,
  });
  const now = !from || !subject.where || subject.where === '—' ? 'not in a rack' : subject.where;

  const onValid = (v: z.output<typeof schema>) =>
    submit.run(async () => {
      const rack = usable.find((k) => k.id === v.rackId);
      if (!rack) throw new FormProblem('Pick a rack.');
      const u = Number.parseInt(v.u, 10);
      if (!side && !Number.isFinite(u)) throw new FormProblem('Enter the lowest U.');
      const to = side
        ? { rackId: rack.id, rackName: rack.name, uPosition: null, face: RackFace.Side }
        : { rackId: rack.id, rackName: rack.name, uPosition: u, face: v.face };
      try {
        await place(subject, to, { inline: true });
      } catch (e) {
        throw new StepFailed("Couldn't move it", e);
      }
      onClose();
    });

  return (
    <AppDialog title={title} onClose={onClose}>
      <FormBody noValidate onSubmit={form.handleSubmit(onValid)}>
        <Callout>Now: {now}.</Callout>
        <SelectField label="Rack" {...form.register('rackId')}>
          {usable.map((k) => (
            <option key={k.id} value={k.id}>
              {rackOptionLabel(k, rooms)}
            </option>
          ))}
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
        <FormMessage
          problem={firstFieldError(form.formState.errors) ?? submit.problem}
          error={submit.error?.error}
          errorTitle={submit.error?.title}
        />
        <FormFoot submitLabel={from ? 'Move' : 'Put in rack'} onCancel={onClose} busy={submit.busy} />
      </FormBody>
    </AppDialog>
  );
}
