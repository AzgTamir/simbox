import { type ItemDetailDto } from '@simbox/contracts';
import { ViewableLink } from '../../object-kinds/OpenLink';

export function RelatedLink({ detail, id }: { detail: ItemDetailDto; id: string }) {
  return <ViewableLink item={detail.related[id]} />;
}
