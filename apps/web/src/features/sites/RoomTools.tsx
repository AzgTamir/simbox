import { type RoomViewDto } from '@simbox/contracts';
import { useLab } from '../../capabilities/LabContext';
import { roomHoldsOfficeSwitches, roomHoldsRacks } from '../../object-kinds/kinds';
import { useDialog } from '../../ui/useDialog';
import { DeviceDialog } from '../devices/DeviceDialog';
import { InfrastructureDialog, infraKinds } from '../infrastructure/InfrastructureDialog';
import { OfficeSwitchDialog } from '../office/OfficeSwitchDialog';
import { FaceSeg, type ViewFace } from '../racks/FaceSeg';
import { Button } from '../../ui/Button';
import { RackDialog } from '../racks/RackDialog';
import { Tools } from '../../ui/layout';

type Create = 'rack' | 'infra' | 'office' | 'device';

/** The room bar's buttons: only what you may create in this kind of room. */
export function RoomTools({
  view,
  face,
  onFace,
}: {
  view: RoomViewDto;
  face: ViewFace;
  onFace: (f: ViewFace) => void;
}) {
  const { caps } = useLab();
  const dialog = useDialog<Create>();
  const type = view.room.roomType;
  const racks = roomHoldsRacks(type);
  const btn = (key: Create, label: string, primary?: boolean) => (
    <Button primary={primary} onClick={() => dialog.show(key)}>
      {label}
    </Button>
  );
  return (
    <Tools>
      {racks && <FaceSeg value={face} onChange={onFace} />}
      {racks && caps.create.rack && btn('rack', '+ Rack')}
      {racks && view.racks.length > 0 && infraKinds(caps).length > 0 && btn('infra', '+ Switch or PDU')}
      {roomHoldsOfficeSwitches(type) && caps.create.officeSwitch && btn('office', '+ Office switch')}
      {caps.create.device && btn('device', '+ Device', true)}
      {dialog.open === 'rack' && <RackDialog roomId={view.room.id} onClose={dialog.close} />}
      {dialog.open === 'infra' && <InfrastructureDialog racks={view.racks.map((r) => r.rack)} onClose={dialog.close} />}
      {dialog.open === 'office' && <OfficeSwitchDialog roomId={view.room.id} onClose={dialog.close} />}
      {dialog.open === 'device' && <DeviceDialog onClose={dialog.close} />}
    </Tools>
  );
}
