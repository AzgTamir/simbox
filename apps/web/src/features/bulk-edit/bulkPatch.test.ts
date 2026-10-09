import { bulkPatch } from './bulkPatch';

const keep = { addTag: '', centerId: '', modelId: '', projectId: '', description: '' };

describe('bulkPatch', () => {
  it('leaves "Keep as is" fields out', () => {
    expect(bulkPatch(keep, null)).toEqual({});
  });

  it('adds a tag, sets the rest', () => {
    expect(bulkPatch({ ...keep, centerId: 'c1', projectId: 'none', description: ' spare ' }, 't1')).toEqual({
      addTagIds: ['t1'],
      centerIds: ['c1'],
      projectId: null,
      description: 'spare',
    });
  });
});
