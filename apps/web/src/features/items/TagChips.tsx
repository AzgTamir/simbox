import { useLab } from '../../capabilities/LabContext';
import { nameOf } from '../../ui/format';

/** Tag names as chips, or "—". */
export function TagChips({ ids }: { ids: string[] }) {
  const { ref } = useLab();
  if (!ids.length) return <>—</>;
  return (
    <span className="chips">
      {ids.map((id) => (
        <span key={id} className="chip">
          {nameOf(ref.tags, id)}
        </span>
      ))}
    </span>
  );
}
