import { RackFace, Role, RuleMessages } from '@simbox/contracts';
import { placement, space, sysAdmin, withRole } from '../../testing/fixtures';
import { rackSpaceRule } from './rack-space.rule';

const atlas = space('k1', 32, 8, 'p1');
const cobalt = space('k1', 26, 6, 'p3');
const to = (uPosition: number) => ({ rackId: 'k1', uPosition, face: RackFace.Front });
const from = (uPosition: number) => ({ ...to(uPosition), uHeight: 1 });

describe('rack-space rule', () => {
  it("lets you use your project's space", () => {
    expect(rackSpaceRule.check(placement({ to: to(33), spaces: [atlas, cobalt] }))).toBeNull();
  });

  it("refuses another project's space", () => {
    expect(rackSpaceRule.check(placement({ to: to(27), spaces: [atlas, cobalt] }))).toBe(
      RuleMessages.spaceOtherProject,
    );
  });

  it('refuses unowned space unless you may use it', () => {
    expect(rackSpaceRule.check(placement({ to: to(20), spaces: [atlas] }))).toBe(RuleMessages.spaceNotAssigned);
    expect(rackSpaceRule.check(placement({ user: sysAdmin(), to: to(20), spaces: [atlas] }))).toBeNull();
  });

  it("refuses leaving another project's space", () => {
    const ctx = placement({ from: from(27), to: to(33), spaces: [atlas, cobalt] });
    expect(rackSpaceRule.check(ctx)).toBe(RuleMessages.leavingOtherProject);
  });

  it('refuses leaving unowned space unless you may use it', () => {
    const ctx = placement({ from: from(20), to: to(33), spaces: [atlas] });
    expect(rackSpaceRule.check(ctx)).toBe(RuleMessages.leavingNotAssigned);
  });

  it('needs at least Developer on the owning project', () => {
    const viewer = withRole('p1', Role.Viewer);
    expect(rackSpaceRule.check(placement({ user: viewer, to: to(33), spaces: [atlas] }))).toBe(
      RuleMessages.spaceOtherProject,
    );
  });

  it('ignores side mounts', () => {
    const ctx = placement({ to: { rackId: 'k1', uPosition: null, face: RackFace.Side }, height: 0, spaces: [] });
    expect(rackSpaceRule.check(ctx)).toBeNull();
  });
});
