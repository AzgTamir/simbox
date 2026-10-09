import { type Site } from '@simbox/contracts';
import { useLab } from '../../capabilities/LabContext';
import { useDialog } from '../../ui/useDialog';
import { WorkHead } from '../../ui/WorkHead';
import { RoomDialog } from '../rooms/RoomDialog';
import { SiteDialog } from './SiteDialog';

/** The site's name as the page title, the site switcher, and + Site / + Room. */
export function SiteHead({ site, onSite }: { site?: Site; onSite: (id: string) => void }) {
  const { caps, ref } = useLab();
  const dialog = useDialog<'site' | 'room'>();
  return (
    <WorkHead eyebrow="Site" title={site?.name ?? 'Sites & racks'}>
      {ref.sites.length > 1 && (
        <div className="seg" role="group" aria-label="Sites">
          {ref.sites.map((s) => (
            <button
              key={s.id}
              className={s.id === site?.id ? 'seg-btn on' : 'seg-btn'}
              type="button"
              aria-pressed={s.id === site?.id}
              onClick={() => onSite(s.id)}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}
      {caps.create.site && (
        <button className="btn" type="button" onClick={() => dialog.show('site')}>
          + Site
        </button>
      )}
      {site && caps.create.roomTypes.length > 0 && (
        <button className="btn" type="button" onClick={() => dialog.show('room')}>
          + Room
        </button>
      )}
      {dialog.open === 'site' && <SiteDialog onClose={dialog.close} />}
      {dialog.open === 'room' && <RoomDialog siteId={site?.id} onClose={dialog.close} />}
    </WorkHead>
  );
}
