import { ObjectKind } from '@simbox/contracts';
import { DRAG_IDLE_MESSAGE, type DragPreview, describeDragStatus } from './dragStatusMessage';
import { type PlacementValidationResult } from './placementValidationResult';
import { type PlaceSubject } from './subject';

const s: PlaceSubject = {
  kind: ObjectKind.Device,
  id: 'd3',
  name: 'sim-atlas-03',
  h: 2,
  isFullDepth: true,
  connectionCount: 0,
  hardwareModelId: 'm1',
  from: null,
};
const at = (validationResult: PlacementValidationResult): DragPreview => ({
  rackId: 'k1',
  rackName: 'R01',
  lowU: 32,
  h: 2,
  validationResult,
});

describe('describeDragStatus', () => {
  it('is the idle hint when nothing is dragged, and a prompt over no rack', () => {
    expect(describeDragStatus(null, null)).toEqual({ text: DRAG_IDLE_MESSAGE, tone: null });
    expect(describeDragStatus(s, null)).toEqual({ text: 'Moving sim-atlas-03. Drop it on a rack.', tone: 'ok' });
  });

  it('says what the API said', () => {
    expect(describeDragStatus(s, at({ kind: 'accepted' }))).toEqual({
      text: 'R01 U32–U33: drop to place it here.',
      tone: 'ok',
    });
    expect(describeDragStatus(s, at({ kind: 'refusedWithReason', reason: 'U32 is taken.' }))).toEqual({
      text: 'U32 is taken.',
      tone: 'bad',
    });
  });

  it('never calls the current spot an error', () => {
    expect(describeDragStatus(s, at({ kind: 'alreadyHere' }))).toEqual({
      text: 'sim-atlas-03 is here now.',
      tone: 'ok',
    });
  });

  it('is neutral while validating and when the validation failed', () => {
    expect(describeDragStatus(s, at({ kind: 'pending' })).tone).toBeNull();
    expect(describeDragStatus(s, at({ kind: 'unavailable' })).tone).toBeNull();
  });
});
