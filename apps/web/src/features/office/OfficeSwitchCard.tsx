import { Chip, Stack, TableCell, TableRow } from '@mui/material';
import { ObjectKind, type OfficeSwitchCardDto } from '@simbox/contracts';
import { OpenLink, ViewableLink } from '../../object-kinds/OpenLink';
import { Panel } from '../../ui/layout';
import { Table } from '../../ui/Table';
import { useDialog } from '../../ui/useDialog';
import { DisconnectAllDialog } from './DisconnectAllDialog';
import { OfficeButtons } from './OfficeActions';
import { OfficeMoveDialog } from './OfficeMoveDialog';
import { Tools } from '../../ui/layout';

/** One office switch in its room, with what's plugged into it. */
export function OfficeSwitchCard({ card, roomId }: { card: OfficeSwitchCardDto; roomId: string }) {
  const dialog = useDialog<'move' | 'disconnect'>();
  const s = card.switch;
  const n = card.connected.length;
  const ref = { id: s.id, name: s.name, roomId };
  return (
    <Panel component="article">
      <Stack direction="row" flexWrap="wrap" justifyContent="space-between" alignItems="flex-start" gap="10px">
        <div>
          <OpenLink kind={ObjectKind.OfficeSwitch} id={s.id} name={s.name} heading />
          <p className="muted hint">{s.ip || 'no IP'}</p>
        </div>
        <Tools>
          <Chip size="small" label={`${n}/${s.portCount}`} title="Ports in use" />
          {card.canEdit && (
            <OfficeButtons
              short
              connected={n}
              onMove={() => dialog.show('move')}
              onDisconnect={() => dialog.show('disconnect')}
            />
          )}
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
      {dialog.open === 'move' && <OfficeMoveDialog sw={ref} connected={n} onClose={dialog.close} />}
      {dialog.open === 'disconnect' && <DisconnectAllDialog sw={ref} connected={n} onClose={dialog.close} />}
    </Panel>
  );
}
