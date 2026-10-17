import { type RackFace, type RackViewDto } from '@simbox/contracts';
import { RackElevation } from './RackElevation';
import { useRackDnd } from './RackDnd';
import { RackLegend } from './RackLegend';

/** The room's racks side by side, with a status line that says what a drop would do. */
export function RackZone({ racks, face }: { racks: RackViewDto[]; face: RackFace }) {
  const { status } = useRackDnd();
  return (
    <>
      <p className={status.tone ? `drop-msg ${status.tone}` : 'hint'} id="drag-msg" aria-live="polite">
        {status.text}
      </p>
      <div className="racks">
        {racks.length ? (
          racks.map((r) => <RackElevation key={r.rack.id} view={r} face={face} />)
        ) : (
          <p className="hint">No racks in this room yet.</p>
        )}
      </div>
      <RackLegend />
    </>
  );
}
