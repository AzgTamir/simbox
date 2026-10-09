import { type DeviceItem, Placement } from '@simbox/contracts';
import { useLab } from '../../capabilities/LabContext';
import { placementLabel } from '../../object-kinds/kinds';
import { type DetailProps } from '../../object-kinds/registry';
import { nameOf, namesOf } from '../../ui/format';
import { Meta } from '../../ui/Meta';
import { DetailActions } from '../items/DetailActions';
import { monoRow, modelRow, whereRow } from '../items/metaRows';
import { PlaceActions } from '../items/PlaceActions';
import { RelatedLink } from '../items/RelatedLink';
import { TagChips } from '../items/TagChips';
import { DevicePorts } from './DevicePorts';

export function DeviceDetail({ detail }: DetailProps) {
  const { ref } = useLab();
  const d = detail.item as DeviceItem;
  const pl = detail.placement.placement;
  return (
    <>
      <DetailActions detail={detail}>{pl !== Placement.Office && <PlaceActions detail={detail} />}</DetailActions>
      <Meta
        rows={[
          modelRow(detail),
          { label: 'Placement', value: <span className={`chip pl-${pl}`}>{placementLabel[pl]}</span> },
          whereRow(detail),
          { label: 'Project', value: d.projectId ? nameOf(ref.projects, d.projectId) : 'No project' },
          monoRow('Owner', d.creator || '—'),
          { label: 'Centers', value: namesOf(ref.centers, d.centerIds) },
          { label: 'Tags', value: <TagChips ids={d.tagIds} /> },
          { label: 'Size', value: `${detail.uHeight}U, ${detail.isFullDepth ? 'full depth' : 'half depth'}` },
          { label: 'Connections', value: String(detail.connectionCount) },
          { label: 'Claimed', value: d.claimedTime || '—' },
          monoRow('Mandalab ID', d.mandalabId ?? '—'),
        ]}
      />
      {d.description && <p className="desc">{d.description}</p>}
      <DevicePorts detail={detail} device={d} />
      <section>
        <h3 className="sub">Power</h3>
        {d.outlets.length ? (
          <ul className="plain">
            {d.outlets.map((o) => (
              <li key={`${o.pduId}:${o.outletNumber}`}>
                <RelatedLink detail={detail} id={o.pduId} /> · outlet {o.outletNumber}
              </li>
            ))}
          </ul>
        ) : (
          <p className="hint">Not powered from a PDU.</p>
        )}
      </section>
      <section>
        <h3 className="sub">Serial</h3>
        {d.serial ? (
          <p>
            <RelatedLink detail={detail} id={d.serial.serialSwitchId} /> · port {d.serial.portNumber} · {d.serial.speed}{' '}
            baud
          </p>
        ) : (
          <p className="hint">No serial console.</p>
        )}
      </section>
    </>
  );
}
