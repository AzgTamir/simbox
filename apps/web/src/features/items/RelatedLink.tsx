import { type ItemDetailDto } from '@simbox/contracts';
import { ViewableLink } from '../../object-kinds/OpenLink';

/** A far end from the drawer's `related` map (a switch, PDU or device), as a link or a restricted tag. */
export function RelatedLink({ detail, id }: { detail: ItemDetailDto; id: string }) {
  return <ViewableLink item={detail.related[id]} />;
}
