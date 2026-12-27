import { type ItemDetailDto, type PlacementInfo, Placement, RackFace } from '@simbox/contracts';
import { formatItemParam, ITEM_PARAM } from './itemParam';

function pageFor(placement: PlacementInfo): { path: string; params: Record<string, string> } {
  switch (placement.placement) {
    case Placement.Racked:
      if (!placement.site || !placement.room) break;
      return {
        path: '/sites',
        params: {
          site: placement.site.id,
          room: placement.room.id,
          ...(placement.elevation?.face === RackFace.Rear ? { face: RackFace.Rear } : {}),
        },
      };
    case Placement.Office:
      return { path: '/office-switches', params: {} };
    case Placement.Floating:
      return { path: '/floating', params: {} };
  }
  return { path: '/search', params: {} };
}

/** The address that opens an item where it is, with the item in the drawer. A QR code carries it. */
export function itemShareUrl({ item, placement }: ItemDetailDto, origin = window.location.origin): string {
  const { path, params } = pageFor(placement);
  const search = new URLSearchParams(params);
  search.set(ITEM_PARAM, formatItemParam(item.kind, item.id));
  return `${origin}${path}?${search}`;
}
