import { TableCell, TableRow } from '@mui/material';
import { type PduItem, type PduOutlet } from '@simbox/contracts';
import { type DetailProps } from '../../object-kinds/registry';
import { EMPTY } from '../../ui/format';
import { Meta } from '../../ui/Meta';
import { Table } from '../../ui/Table';
import { Faceplate } from '../faceplate/Faceplate';
import { layoutOf } from '../faceplate/portLayout';
import { customFieldRows, modelRow, monoRow, usedRow, whereRow } from '../item-details/metaRows';
import { RelatedLink } from '../item-details/RelatedLink';

type UsedOutlet = PduOutlet & { deviceId: string };

const isUsed = (o: PduOutlet): o is UsedOutlet => o.deviceId !== null;

export function PduDetail({ detail }: DetailProps) {
  const pdu = detail.item as PduItem;
  const used = pdu.outlets.filter(isUsed);
  return (
    <>
      <Meta
        rows={[
          modelRow(detail),
          whereRow(detail),
          usedRow('Outlets in use', used.length, pdu.outlets.length),
          monoRow('Mandalab ID', pdu.mandalabId ?? EMPTY),
          ...customFieldRows(pdu.customFields),
        ]}
      />
      {pdu.description && <p className="desc">{pdu.description}</p>}
      <section>
        <h3 className="sub">Outlets</h3>
        <Faceplate
          pdu
          layout={layoutOf(detail)}
          slots={pdu.outlets.map((o) => ({
            n: o.outletNumber,
            label: `Outlet ${o.outletNumber}`,
            far: isUsed(o) ? detail.related[o.deviceId] : undefined,
          }))}
        />
      </section>
      <section>
        <h3 className="sub">Outlet map</h3>
        {used.length ? (
          <Table heads={['Outlet', 'Device']}>
            {used.map((o) => (
              <TableRow key={o.outletNumber}>
                <TableCell className="num">{o.outletNumber}</TableCell>
                <TableCell>
                  <RelatedLink detail={detail} id={o.deviceId} />
                </TableCell>
              </TableRow>
            ))}
          </Table>
        ) : (
          <p className="hint">Nothing plugged in.</p>
        )}
      </section>
    </>
  );
}
