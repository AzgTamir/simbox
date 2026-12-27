import { Link } from '@mui/material';
import { type ItemSummary, type ObjectKind, type Viewable } from '@simbox/contracts';
import { useOpenItem } from '../features/drawer/useOpenItem';
import { EMPTY, restrictedText } from '../ui/format';

export function OpenLink({
  kind,
  id,
  name,
  heading,
}: {
  kind: ObjectKind;
  id: string;
  name: string;
  /** Styled as a card title. */
  heading?: boolean;
}) {
  const item = useOpenItem(kind, id, name);
  return (
    <Link
      component="button"
      type="button"
      className={item.isOpen ? 'is-selected' : undefined}
      underline="hover"
      sx={heading ? { typography: 'h3', fontSize: 19, color: 'text.primary' } : { fontFamily: 'var(--f-mono)' }}
      onClick={item.open}
    >
      {name}
    </Link>
  );
}

/** A far end the user may or may not see: its name, or what a restricted item still shows. */
export function ViewableLink({ item }: { item: Viewable<ItemSummary> | undefined }) {
  if (!item) return <span className="muted">{EMPTY}</span>;
  if (item.access === 'restricted') {
    return <span className="restricted-tag">Restricted · {restrictedText(item.data)}</span>;
  }
  return <OpenLink kind={item.data.kind} id={item.data.id} name={item.data.name} />;
}
