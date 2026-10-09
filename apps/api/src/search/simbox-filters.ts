import { type PlacementInfo, type SearchFilters } from '@simbox/contracts';

/** The filters only SimBox can apply, because only SimBox knows rooms, racks and placement. */
export function matchesSimBoxFilters(f: SearchFilters, placement: PlacementInfo, connectionCount: number): boolean {
  if (f.site && placement.site?.id !== f.site) return false;
  if (f.room && placement.room?.id !== f.room) return false;
  if (f.placement && placement.placement !== f.placement) return false;
  if (f.connected && connectionCount > 0 !== (f.connected === 'yes')) return false;
  return true;
}
