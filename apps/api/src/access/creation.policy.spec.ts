import { Role, RoomType } from '@simbox/contracts';
import { ApiException } from '../common/api-exception';
import { sysAdmin, user, withRole } from '../testing/fixtures';
import { CreationPolicy } from './creation.policy';

describe('CreationPolicy', () => {
  const policy = new CreationPolicy();
  const developer = withRole('p1', Role.Developer);
  const viewer = withRole('p1', Role.Viewer);
  const admin = withRole('p2', Role.Admin);

  it('lets a Developer create office rooms only', () => {
    expect(policy.roomTypesFor(developer)).toEqual([RoomType.Office]);
    expect(policy.roomTypesFor(sysAdmin())).toEqual([RoomType.Office, RoomType.Dc, RoomType.Storage]);
    expect(policy.roomTypesFor(viewer)).toEqual([]);
  });

  it('keeps racks, sites, rack space and infrastructure for the top role', () => {
    for (const key of ['rack', 'site', 'rackSpace', 'dcSwitch', 'serialSwitch', 'pdu'] as const) {
      expect(policy.can(developer, key)).toBe(false);
      expect(policy.can(sysAdmin(), key)).toBe(true);
    }
  });

  it('lets Developers create office switches and hardware models', () => {
    expect(policy.can(developer, 'officeSwitch')).toBe(true);
    expect(policy.can(developer, 'hardwareModel')).toBe(true);
    expect(policy.can(viewer, 'hardwareModel')).toBe(false);
  });

  it('checks devices per project', () => {
    expect(policy.can(developer, 'device', 'p1')).toBe(true);
    expect(policy.can(developer, 'device', 'p2')).toBe(false);
    expect(policy.can(developer, 'device')).toBe(true);
    expect(policy.can(user(), 'device')).toBe(false);
  });

  it('lists the projects a rule allows', () => {
    const both = user({
      projectRoles: [
        { projectId: 'p1', role: Role.Developer },
        { projectId: 'p2', role: Role.Admin },
      ],
    });
    expect(policy.projectsWith(both, 'device', ['p1', 'p2', 'p3'])).toEqual(['p1', 'p2']);
    expect(policy.projectsWith(both, 'projectAccess', ['p1', 'p2', 'p3'])).toEqual(['p2']);
    expect(policy.projectsWith(admin, 'projectAccess', ['p1', 'p2'])).toEqual(['p2']);
  });

  it('knows which rooms hold racks and office switches', () => {
    expect(policy.holds('rack', RoomType.Office)).toBe(false);
    expect(policy.holds('rack', RoomType.Storage)).toBe(true);
    expect(policy.holds('officeSwitch', RoomType.Dc)).toBe(false);
  });

  it('refuses with a plain message and no role name', () => {
    try {
      policy.assert(developer, 'rack');
      fail('expected a refusal');
    } catch (error) {
      expect(error).toBeInstanceOf(ApiException);
      expect((error as ApiException).getStatus()).toBe(403);
      expect((error as ApiException).message).not.toMatch(/admin|developer|viewer|role/i);
    }
  });
});
