import { type Site } from '@simbox/contracts';
import { useLab } from '../../lab/LabContext';
import { Seg } from '../../ui/Seg';
import { WorkHead } from '../../ui/WorkHead';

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
