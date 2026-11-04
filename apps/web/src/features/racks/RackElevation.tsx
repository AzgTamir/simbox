import { RackFace, type RackViewDto } from '@simbox/contracts';
import { type CSSProperties } from 'react';
import { isOpenItem, useDrawer } from '../drawer/DrawerProvider';
import { restrictedText } from '../../ui/format';
import { freeOnFace } from './rackGeometry';
import { RackItem } from './RackItem';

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
          {view.items.map((v) => (
            <RackItem key={v.elevation.id} entry={v} rackHeight={H} face={face} />
          ))}
        </div>
        <SideStrip view={view} />
      </div>
    </figure>
  );
}

/** 0U items (PDUs) on the side strip. */
function SideStrip({ view }: { view: RackViewDto }) {
  const { open, current } = useDrawer();
  return (
    <div className="zero-u">
      {view.items
        .filter((v) => v.elevation.face === RackFace.Side)
        .map((v) =>
          v.item.access === 'full' ? (
            <button
              key={v.elevation.id}
              className={`zero-item${isOpenItem(current, v.item.data.kind, v.item.data.id) ? ' is-selected' : ''}`}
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
