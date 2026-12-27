import { type ItemSummary, RackFace, type RackViewDto } from '@simbox/contracts';
import { type CSSProperties } from 'react';
import { cx } from '../../ui/cx';
import { restrictedText } from '../../ui/format';
import { useOpenItem } from '../drawer/useOpenItem';
import { freeOnFace } from './rackGeometry';
import { RackItem } from './RackItem';

export function RackElevation({ view, face }: { view: RackViewDto; face: RackFace }) {
  const height = view.rack.uHeight;
  const unitNumbersTopDown = Array.from({ length: height }, (_, i) => height - i);
  return (
    <figure className="rack">
      <figcaption className="rack-head">
        <b>{view.rack.name}</b>
        <span>
          {height}U · {freeOnFace(view, face)} free on the {face}
        </span>
      </figcaption>
      <div className="rack-frame" style={{ '--h': height } as CSSProperties}>
        <div className="rail" aria-hidden="true">
          {unitNumbersTopDown.map((u) => (
            <div key={u} className="u-num">
              {u}
            </div>
          ))}
        </div>
        <div className="rack-body" data-rack={view.rack.id}>
          {view.items.map((entry) => (
            <RackItem key={entry.elevation.id} entry={entry} rackHeight={height} face={face} />
          ))}
        </div>
        <SideStrip view={view} />
      </div>
    </figure>
  );
}

function SideStrip({ view }: { view: RackViewDto }) {
  return (
    <div className="zero-u">
      {view.items
        .filter((entry) => entry.elevation.face === RackFace.Side)
        .map(({ elevation, item }) =>
          item.access === 'full' ? (
            <ZeroUItem key={elevation.id} item={item.data} />
          ) : (
            <span
              key={elevation.id}
              className="zero-item restricted"
              title={`Restricted. ${restrictedText(item.data)}`}
            >
              Restricted
            </span>
          ),
        )}
    </div>
  );
}

function ZeroUItem({ item }: { item: ItemSummary }) {
  const { isOpen, open } = useOpenItem(item.kind, item.id, item.name);
  return (
    <button
      className={cx('zero-item', isOpen && 'is-selected')}
      type="button"
      title={`${item.name} · 0U`}
      onClick={open}
    >
      {item.name}
    </button>
  );
}
