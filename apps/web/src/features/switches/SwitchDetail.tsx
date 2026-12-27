import { TableCell, TableRow } from '@mui/material';
import {
  type ItemDetailDto,
  ObjectKind,
  PortType,
  type ReferenceDto,
  type SwitchItem,
  type SwitchPort,
} from '@simbox/contracts';
import { useLab } from '../../lab/LabContext';
import { type DetailProps } from '../../object-kinds/registry';
import { EMPTY, namesOf } from '../../ui/format';
import { Meta, type MetaRow } from '../../ui/Meta';
import { Table } from '../../ui/Table';
import { Faceplate, type PlateSlot } from '../faceplate/Faceplate';
import { layoutLabel, layoutOf } from '../faceplate/portLayout';
import { customFieldRows, modelRow, monoRow, usedRow, whereRow } from '../item-details/metaRows';
import { RelatedLink } from '../item-details/RelatedLink';
import { TagChips } from '../item-details/TagChips';

type LinkedPort = SwitchPort & { link: NonNullable<SwitchPort['link']> };

const isLinked = (p: SwitchPort): p is LinkedPort => p.link !== null;

/** The far end of a port: a device port, or the device's console on serial switches. */
function farPort(p: LinkedPort): string {
  const isConsole = p.speed !== null || p.link.devicePortNumber === null;
  return isConsole ? `console · ${p.speed ?? EMPTY} baud` : `port ${p.link.devicePortNumber}`;
}

function switchRows(detail: ItemDetailDto, sw: SwitchItem, ref: ReferenceDto, usedCount: number): MetaRow[] {
  const rows: MetaRow[] = [
    modelRow(detail),
    whereRow(detail),
    usedRow('Ports in use', usedCount, sw.ports.length),
    { label: 'Tags', value: <TagChips ids={sw.tagIds} /> },
  ];
  if ('ip' in sw && sw.ip) rows.push(monoRow('IP', sw.ip));
  if (sw.kind === ObjectKind.OfficeSwitch) {
    if (sw.mac) rows.push(monoRow('MAC', sw.mac));
    rows.push(monoRow('Owner', sw.owner || EMPTY), { label: 'Centers', value: namesOf(ref.centers, sw.centerIds) });
  }
  if (sw.mandalabId) rows.push(monoRow('Mandalab ID', sw.mandalabId));
  return [...rows, ...customFieldRows(sw.customFields)];
}

export function SwitchDetail({ detail }: DetailProps) {
  const { ref } = useLab();
  const sw = detail.item as SwitchItem;
  const used = sw.ports.filter(isLinked);
  const layout = layoutOf(detail);
  const slots: PlateSlot[] = sw.ports.map((p) => ({
    n: p.portNumber,
    label: `Port ${p.portNumber} · ${p.type.toUpperCase()}`,
    sfp: p.type === PortType.Sfp,
    far: isLinked(p) ? detail.related[p.link.deviceId] : undefined,
    farNote: isLinked(p) ? farPort(p) : undefined,
  }));

  return (
    <>
      <Meta rows={switchRows(detail, sw, ref, used.length)} />
      {sw.description && <p className="desc">{sw.description}</p>}
      <section>
        <h3 className="sub">Ports</h3>
        <p className="hint">{layoutLabel(layout)}. Hatched means a device you can&apos;t see.</p>
        <Faceplate slots={slots} layout={layout} />
      </section>
      <section>
        <h3 className="sub">Port map</h3>
        {used.length ? (
          <Table heads={['Port', 'Device', 'Device port']}>
            {used.map((p) => (
              <TableRow key={p.portNumber}>
                <TableCell className="num">{p.portNumber}</TableCell>
                <TableCell>
                  <RelatedLink detail={detail} id={p.link.deviceId} />
                </TableCell>
                <TableCell className="mono">
                  {detail.related[p.link.deviceId]?.access === 'full' ? farPort(p) : EMPTY}
                </TableCell>
              </TableRow>
            ))}
          </Table>
        ) : (
          <p className="hint">Nothing connected.</p>
        )}
      </section>
    </>
  );
}
