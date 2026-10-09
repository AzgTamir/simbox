import { ObjectKind, type OfficeSwitchCardDto } from '@simbox/contracts';
import { OpenLink, ViewableLink } from '../../object-kinds/OpenLink';
import { Table } from '../../ui/Table';
import { useDialog } from '../../ui/useDialog';
import { DisconnectAllDialog } from './DisconnectAllDialog';
import { OfficeButtons } from './OfficeActions';
import { OfficeMoveDialog } from './OfficeMoveDialog';

/** One office switch in its room, with what's plugged into it. */
export function OfficeSwitchCard({ card, roomId }: { card: OfficeSwitchCardDto; roomId: string }) {
  const dialog = useDialog<'move' | 'disconnect'>();
  const s = card.switch;
  const n = card.connected.length;
  const ref = { id: s.id, name: s.name, roomId };
  return (
    <article className="sw-card">
      <div className="sw-head">
        <div>
          <OpenLink kind={ObjectKind.OfficeSwitch} id={s.id} name={s.name} className="h" />
          <p className="muted">{s.ip || 'no IP'}</p>
        </div>
        <div className="tools">
          <span className="count" title="Ports in use">
            {n}/{s.portCount}
          </span>
          {card.canEdit && (
            <OfficeButtons
              short
              connected={n}
              onMove={() => dialog.show('move')}
              onDisconnect={() => dialog.show('disconnect')}
            />
          )}
        </div>
      </div>
      {n ? (
        <Table heads={['Port', 'Device', 'Device port']}>
          {card.connected.map((row) => (
            <tr key={row.portNumber}>
              <td className="num">{row.portNumber}</td>
              <td>
                <ViewableLink item={row.device} />
              </td>
              <td className="mono">{row.devicePortName ?? '—'}</td>
            </tr>
          ))}
        </Table>
      ) : (
        <p className="hint">Nothing connected.</p>
      )}
      {dialog.open === 'move' && <OfficeMoveDialog sw={ref} connected={n} onClose={dialog.close} />}
      {dialog.open === 'disconnect' && <DisconnectAllDialog sw={ref} connected={n} onClose={dialog.close} />}
    </article>
  );
}
