import { type ItemSummary, type ObjectKind, type Viewable } from '@simbox/contracts';
import { Link } from '@mui/material';
import { isOpenItem, useDrawer } from '../features/drawer/DrawerProvider';
import { restrictedText } from '../ui/format';

/** An item's name as a button that opens it in the drawer. Its accessible name is exactly the name. */
export function OpenLink({
  kind,
  id,
  name,
  heading,
}: {
  kind: ObjectKind;
  id: string;
  name: string;
  /** The item's name as a card title: display font, ink color. */
  heading?: boolean;
}) {
  const { open, current } = useDrawer();
  return (
    <Link
      component="button"
      type="button"
      className={isOpenItem(current, kind, id) ? 'is-selected' : undefined}
      underline="hover"
      sx={heading ? { typography: 'h3', fontSize: 19, color: 'text.primary' } : { fontFamily: 'var(--f-mono)' }}
      onClick={() => open(kind, id, name)}
    >
      {name}
    </Link>
  );
}

/** A far end you may or may not see: its name, or what a restricted item still shows. */
export function ViewableLink({ item }: { item: Viewable<ItemSummary> | undefined }) {
  if (!item) return <span className="muted">—</span>;
  if (item.access === 'restricted')
    return <span className="restricted-tag">Restricted · {restrictedText(item.data)}</span>;
  return <OpenLink kind={item.data.kind} id={item.data.id} name={item.data.name} />;
}
