import { TableCell, TableRow } from '@mui/material';
import { ObjectKind, type SwitchItem, type SwitchPort } from '@simbox/contracts';
import { useLab } from '../../capabilities/LabContext';
import { type DetailProps } from '../../object-kinds/registry';
import { namesOf } from '../../ui/format';
import { Meta, type MetaRow } from '../../ui/Meta';
import { Table } from '../../ui/Table';
import { customFieldRows, monoRow, modelRow, usedRow, whereRow } from '../items/metaRows';
import { RelatedLink } from '../items/RelatedLink';
import { TagChips } from '../items/TagChips';
import { Faceplate, type PlateSlot } from './Faceplate';
import { layoutHint, layoutOf } from './portLayout';

/** What a switch port's far end is: the device port, or the console line on serial switches. */
const farPort = (p: SwitchPort): string =>
  p.speed !== null || p.link?.devicePortNumber === null
    ? `console · ${p.speed ?? '—'} baud`
    : `port ${p.link?.devicePortNumber}`;

export function SwitchDetail({ detail }: DetailProps) {
  const { ref } = useLab();
  const sw = detail.item as SwitchItem;
  const used = sw.ports.filter((p) => p.link);

  const rows: MetaRow[] = [modelRow(detail), whereRow(detail), usedRow('Ports in use', used.length, sw.ports.length)];
  rows.push({ label: 'Tags', value: <TagChips ids={sw.tagIds} /> });
  if ('ip' in sw && sw.ip) rows.push(monoRow('IP', sw.ip));
  if (sw.kind === ObjectKind.OfficeSwitch) {
    if (sw.mac) rows.push(monoRow('MAC', sw.mac));
    rows.push(monoRow('Owner', sw.owner || '—'), { label: 'Centers', value: namesOf(ref.centers, sw.centerIds) });
  }
  if (sw.mandalabId) rows.push(monoRow('Mandalab ID', sw.mandalabId));
  rows.push(...customFieldRows(sw.customFields));

  const slots: PlateSlot[] = sw.ports.map((p) => ({
    n: p.portNumber,
    label: `Port ${p.portNumber} · ${p.type.toUpperCase()}`,
    sfp: p.type === 'sfp',
    far: p.link ? detail.related[p.link.deviceId] : undefined,
    farNote: p.link ? farPort(p) : undefined,
  }));

  return (
    <>
      <Meta rows={rows} />
      {sw.description && <p className="desc">{sw.description}</p>}
      <section>
        <h3 className="sub">Ports</h3>
        <p className="hint">{layoutHint(layoutOf(detail))}. Hatched means a device you can&apos;t see.</p>
        <Faceplate slots={slots} layout={layoutOf(detail)} />
      </section>
      <section>
        <h3 className="sub">Port map</h3>
        {used.length ? (
          <Table heads={['Port', 'Device', 'Device port']}>
            {used.map((p) => (
              <TableRow key={p.portNumber}>
                <TableCell className="num">{p.portNumber}</TableCell>
                <TableCell>
                  <RelatedLink detail={detail} id={p.link!.deviceId} />
                </TableCell>
                <TableCell className="mono">
                  {detail.related[p.link!.deviceId]?.access === 'full' ? farPort(p) : '—'}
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
