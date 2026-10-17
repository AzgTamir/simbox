import { type Site } from '@simbox/contracts';
import { useLab } from '../../capabilities/LabContext';
import { Seg } from '../../ui/Seg';
import { useDialog } from '../../ui/useDialog';
import { WorkHead } from '../../ui/WorkHead';
import { RoomDialog } from '../rooms/RoomDialog';
import { SiteDialog } from './SiteDialog';
import { Button } from '../../ui/Button';

/** The site's name as the page title, the site switcher, and + Site / + Room. */
export function SiteHead({ site, onSite }: { site?: Site; onSite: (id: string) => void }) {
  const { caps, ref } = useLab();
  const dialog = useDialog<'site' | 'room'>();
  return (
    <WorkHead eyebrow="Site" title={site?.name ?? 'Sites & racks'}>
      {ref.sites.length > 1 && (
        <Seg
          label="Sites"
          value={site?.id ?? ''}
          choices={ref.sites.map((s) => ({ value: s.id, label: s.name }))}
          onChange={onSite}
        />
      )}
      {caps.create.site && <Button onClick={() => dialog.show('site')}>+ Site</Button>}
      {site && caps.create.roomTypes.length > 0 && <Button onClick={() => dialog.show('room')}>+ Room</Button>}
      {dialog.open === 'site' && <SiteDialog onClose={dialog.close} />}
      {dialog.open === 'room' && <RoomDialog siteId={site?.id} onClose={dialog.close} />}
    </WorkHead>
  );
}
