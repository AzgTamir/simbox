import { Chip, Stack, TableCell, TableRow } from '@mui/material';
import { ObjectKind, type OfficeSwitchCardDto } from '@simbox/contracts';
import { OpenLink, ViewableLink } from '../../object-kinds/OpenLink';
import { Panel, Tools } from '../../ui/layout';
import { Table } from '../../ui/Table';

/** One office switch on the Office switches page, with what's plugged into it. */
export function OfficeSwitchCard({ card }: { card: OfficeSwitchCardDto }) {
  const s = card.switch;
  const n = card.connected.length;
  return (
    <Panel component="article">
      <Stack direction="row" flexWrap="wrap" justifyContent="space-between" alignItems="flex-start" gap="10px">
        <div>
          <OpenLink kind={ObjectKind.OfficeSwitch} id={s.id} name={s.name} heading />
          <p className="muted hint">{s.ip || 'no IP'}</p>
        </div>
        <Tools>
          <Chip size="small" label={`${n}/${s.portCount}`} title="Ports in use" />
        </Tools>
      </Stack>
      {n ? (
        <Table heads={['Port', 'Device', 'Device port']}>
          {card.connected.map((row) => (
            <TableRow key={row.portNumber}>
              <TableCell className="num">{row.portNumber}</TableCell>
              <TableCell>
                <ViewableLink item={row.device} />
              </TableCell>
              <TableCell className="mono">{row.devicePortName ?? '—'}</TableCell>
            </TableRow>
          ))}
        </Table>
      ) : (
        <p className="hint">Nothing connected.</p>
      )}
    </Panel>
  );
}
