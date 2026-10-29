import { type Site } from '@simbox/contracts';
import { useLab } from '../../capabilities/LabContext';
import { Seg } from '../../ui/Seg';
import { WorkHead } from '../../ui/WorkHead';

/** The site's name as the page title, and the site switcher. */
export function SiteHead({ site, onSite }: { site?: Site; onSite: (id: string) => void }) {
  const { ref } = useLab();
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
    </WorkHead>
  );
}
