import { TableCell, TableRow } from '@mui/material';
import { type PduItem } from '@simbox/contracts';
import { type DetailProps } from '../../object-kinds/registry';
import { Meta } from '../../ui/Meta';
import { Table } from '../../ui/Table';
import { DetailActions } from '../items/DetailActions';
import { monoRow, modelRow, usedRow, whereRow } from '../items/metaRows';
import { PlaceActions } from '../items/PlaceActions';
import { RelatedLink } from '../items/RelatedLink';
import { Faceplate } from '../switches/Faceplate';

export function PduDetail({ detail }: DetailProps) {
  const pdu = detail.item as PduItem;
  const used = pdu.outlets.filter((o) => o.deviceId);
  return (
    <>
      <DetailActions detail={detail}>
        <PlaceActions detail={detail} />
      </DetailActions>
      <Meta
        rows={[
          modelRow(detail),
          whereRow(detail),
          usedRow('Outlets in use', used.length, pdu.outlets.length),
          monoRow('Mandalab ID', pdu.mandalabId ?? '—'),
        ]}
      />
      {pdu.description && <p className="desc">{pdu.description}</p>}
      <section>
        <h3 className="sub">Outlets</h3>
        <Faceplate
          pdu
          slots={pdu.outlets.map((o) => ({
            n: o.outletNumber,
            label: `Outlet ${o.outletNumber}`,
            far: o.deviceId ? detail.related[o.deviceId] : undefined,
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
                  <RelatedLink detail={detail} id={o.deviceId!} />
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
