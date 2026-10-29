// Rack labels shared by both apps. U1 is at the bottom. SimBox only shows racks, so there are no placement rules here.

/** "U33" or "U32–U33". */
export const rangeLabel = (lowU: number, height: number): string =>
  height > 1 ? `U${lowU}–U${lowU + height - 1}` : `U${lowU}`;

/** Every U from lowU up, `height` of them. */
export const unitsOf = (lowU: number, height: number): number[] => Array.from({ length: height }, (_, i) => lowU + i);
