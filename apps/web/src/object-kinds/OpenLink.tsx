import { type ItemSummary, type ObjectKind, type Viewable } from '@simbox/contracts';
import { useDrawer } from '../features/drawer/DrawerProvider';
import { restrictedText } from '../ui/format';

/** An item's name as a button that opens it in the drawer. Its accessible name is exactly the name. */
export function OpenLink({
  kind,
  id,
  name,
  className,
}: {
  kind: ObjectKind;
  id: string;
  name: string;
  className?: string;
}) {
  const { open } = useDrawer();
  return (
    <button
      className={`linkish mono${className ? ` ${className}` : ''}`}
      type="button"
      onClick={() => open(kind, id, name)}
    >
      {name}
    </button>
  );
}

/** A far end you may or may not see: its name, or what a restricted item still shows. */
export function ViewableLink({ item }: { item: Viewable<ItemSummary> | undefined }) {
  if (!item) return <span className="muted">—</span>;
  if (item.access === 'restricted')
    return <span className="restricted-tag">Restricted · {restrictedText(item.data)}</span>;
  return <OpenLink kind={item.data.kind} id={item.data.id} name={item.data.name} />;
}
