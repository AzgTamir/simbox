import { cx } from './cx';

describe('cx', () => {
  it('joins only the names that are set', () => {
    expect(cx('item', false, 'is-selected', null, undefined, '')).toBe('item is-selected');
    expect(cx()).toBe('');
  });
});
