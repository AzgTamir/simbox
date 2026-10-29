import { type RackFace, type RackViewDto } from '@simbox/contracts';
import { RackElevation } from './RackElevation';
import { RackLegend } from './RackLegend';

/** The room's racks side by side. Click an item to see its details. */
export function RackZone({ racks, face }: { racks: RackViewDto[]; face: RackFace }) {
  return (
    <>
      <p className="hint">Click an item to see its details. U1 is at the bottom. Hatched U belong to a project.</p>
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
