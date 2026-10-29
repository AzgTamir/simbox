import { rangeLabel, RackFace, type RackSpaceView, type RackViewDto } from '@simbox/contracts';
import { type CSSProperties } from 'react';
import { useDrawer } from '../drawer/DrawerProvider';
import { restrictedText } from '../../ui/format';
import { freeOnFace, rangeStyle } from './rackGeometry';
import { RackItem } from './RackItem';

const spaceLabel = (s: RackSpaceView) => (s.mine ? "Your project's space" : 'Reserved');

/** One rack, U1 at the bottom. Exactly height × --u tall. */
export function RackElevation({ view, face }: { view: RackViewDto; face: RackFace }) {
  const H = view.rack.uHeight;
  const rail = Array.from({ length: H }, (_, i) => H - i);
  return (
    <figure className="rack">
      <figcaption className="rack-head">
        <b>{view.rack.name}</b>
        <span>
          {H}U · {freeOnFace(view, face)} free on the {face}
        </span>
      </figcaption>
      <div className="rack-frame" style={{ '--h': H } as CSSProperties}>
        <div className="rail" aria-hidden="true">
          {rail.map((u) => (
            <div key={u} className="u-num">
              {u}
            </div>
          ))}
        </div>
        <div className="rack-body" data-rack={view.rack.id}>
          {view.space.map((s) => (
            <div key={s.id} className={`band ${s.mine ? 'mine' : 'other'}`} style={rangeStyle(H, s.startU, s.height)} />
          ))}
          {view.items.map((v) => (
            <RackItem key={v.elevation.id} entry={v} rackHeight={H} face={face} />
          ))}
        </div>
        <div className="space-col">
          {view.space.map((s) => (
            <div
              key={s.id}
              className={`bracket ${s.mine ? 'mine' : 'other'}`}
              style={rangeStyle(H, s.startU, s.height, 1)}
              title={`${spaceLabel(s)} · ${rangeLabel(s.startU, s.height)}`}
            >
              <span>{s.mine ? 'Yours' : 'Reserved'}</span>
            </div>
          ))}
        </div>
        <SideStrip view={view} />
      </div>
    </figure>
  );
}

/** 0U items (PDUs) on the side strip. */
function SideStrip({ view }: { view: RackViewDto }) {
  const { open } = useDrawer();
  return (
    <div className="zero-u">
      {view.items
        .filter((v) => v.elevation.face === RackFace.Side)
        .map((v) =>
          v.item.access === 'full' ? (
            <button
              key={v.elevation.id}
              className="zero-item"
              type="button"
              title={`${v.item.data.name} · 0U`}
              onClick={() => v.item.access === 'full' && open(v.item.data.kind, v.item.data.id, v.item.data.name)}
            >
              {v.item.data.name}
            </button>
          ) : (
            <span
              key={v.elevation.id}
              className="zero-item restricted"
              title={`Restricted. ${restrictedText(v.item.data)}`}
            >
              Restricted
            </span>
          ),
        )}
    </div>
  );
}
