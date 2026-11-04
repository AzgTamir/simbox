import { type ItemDetailDto, Placement, RackFace } from '@simbox/contracts';
import { formatItemParam, ITEM_PARAM } from './itemParam';

/**
 * The address that opens an item where it is: a racked item opens its room and rack face, a floating device the
 * Floating page, and so on, with the item open in the side panel. Clicking an item in the app leads to the same
 * address, so this is what a QR code carries.
 */
export function itemShareUrl({ item, placement }: ItemDetailDto, origin = window.location.origin): string {
  const item_ = formatItemParam(item.kind, item.id);
  const params = new URLSearchParams();
  let path = '/search';
  if (placement.placement === Placement.Racked && placement.site && placement.room) {
    path = '/sites';
    params.set('site', placement.site.id);
    params.set('room', placement.room.id);
    if (placement.elevation?.face === RackFace.Rear) params.set('face', RackFace.Rear);
  } else if (placement.placement === Placement.Office) path = '/office-switches';
  else if (placement.placement === Placement.Floating) path = '/floating';
  params.set(ITEM_PARAM, item_);
  return `${origin}${path}?${params}`;
}
