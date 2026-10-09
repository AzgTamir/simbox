import { Role, RuleMessages } from '@simbox/contracts';
import { space, sysAdmin, user, withRole } from '../testing/fixtures';
import { canUseSpace, canUseUnowned, isMySpace, rangeSpaceProblem, spaceAt } from './rack-space.policy';

describe('rack space policy', () => {
  const atlas = space('k1', 32, 8, 'p1');
  const spaces = [atlas, space('k1', 26, 6, 'p3')];
  const developer = withRole('p1', Role.Developer);

  it('finds the space a U is in', () => {
    expect(spaceAt(spaces, 'k1', 32)).toBe(atlas);
    expect(spaceAt(spaces, 'k1', 39)).toBe(atlas);
    expect(spaceAt(spaces, 'k1', 40)).toBeNull();
    expect(spaceAt(spaces, 'k2', 33)).toBeNull();
  });

  it('lets members with Developer use their space', () => {
    expect(canUseSpace(developer, atlas)).toBe(true);
    expect(canUseSpace(withRole('p1', Role.Viewer), atlas)).toBe(false);
    expect(canUseSpace(sysAdmin(), atlas)).toBe(true);
  });

  it('marks space as yours only when you are in the project', () => {
    expect(isMySpace(developer, atlas)).toBe(true);
    expect(isMySpace(sysAdmin(), atlas)).toBe(false);
  });

  it('keeps unowned U for the top role', () => {
    expect(canUseUnowned(developer)).toBe(false);
    expect(canUseUnowned(sysAdmin())).toBe(true);
  });

  it('checks every U of a range', () => {
    expect(rangeSpaceProblem(developer, spaces, 'k1', 32, 8, false)).toBeNull();
    expect(rangeSpaceProblem(developer, spaces, 'k1', 31, 2, false)).toBe(RuleMessages.spaceOtherProject);
    expect(rangeSpaceProblem(developer, spaces, 'k1', 39, 2, false)).toBe(RuleMessages.spaceNotAssigned);
    expect(rangeSpaceProblem(user(), spaces, 'k1', 39, 2, true)).toBe(RuleMessages.leavingOtherProject);
  });
});
