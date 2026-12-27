import { type DeviceItem, type ItemDetailDto, type ReferenceDto } from '@simbox/contracts';
import { useLab } from '../../lab/LabContext';
import { type DetailProps } from '../../object-kinds/registry';
import { PlacementChip } from '../../ui/chips';
import { EMPTY, nameOf, namesOf } from '../../ui/format';
import { Meta, type MetaRow } from '../../ui/Meta';
import { customFieldRows, modelRow, monoRow, whereRow } from '../item-details/metaRows';
import { RelatedLink } from '../item-details/RelatedLink';
import { TagChips } from '../item-details/TagChips';
import { DevicePorts } from './DevicePorts';

function deviceRows(detail: ItemDetailDto, d: DeviceItem, ref: ReferenceDto): MetaRow[] {
  return [
    modelRow(detail),
    { label: 'Placement', value: <PlacementChip placement={detail.placement.placement} /> },
    whereRow(detail),
    { label: 'Project', value: d.projectId ? nameOf(ref.projects, d.projectId) : 'No project' },
    monoRow('Owner', d.creator || EMPTY),
    { label: 'Centers', value: namesOf(ref.centers, d.centerIds) },
    { label: 'Tags', value: <TagChips ids={d.tagIds} /> },
    { label: 'Size', value: `${detail.uHeight}U, ${detail.isFullDepth ? 'full depth' : 'half depth'}` },
    { label: 'Connections', value: String(detail.connectionCount) },
    { label: 'Claimed', value: d.claimedTime || EMPTY },
    monoRow('Mandalab ID', d.mandalabId ?? EMPTY),
    ...customFieldRows(d.customFields),
  ];
}

export function DeviceDetail({ detail }: DetailProps) {
  const { ref } = useLab();
  const d = detail.item as DeviceItem;
  return (
    <>
      <Meta rows={deviceRows(detail, d, ref)} />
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
