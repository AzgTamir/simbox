import { Injectable } from '@nestjs/common';
import { AccessObjectType, type Item, ObjectKind, type ProjectRole, type SimsUser } from '@simbox/contracts';
import { RequestContext } from '../../common/request-context';
import { FakeErrors } from './fake-errors';
import { createFakeSimsData, type FakeSimsData, type FakeUser } from './fake-sims-data';
import { userNameFromToken } from './fake-token';

export type ItemOf<K extends ObjectKind> = Extract<Item, { kind: K }>;

/** The fake SIMS's memory. Every fake API reads and writes through this one instance. */
@Injectable()
export class FakeSimsStore {
  private state: FakeSimsData = createFakeSimsData();

  get data(): FakeSimsData {
    return this.state;
  }

  /** Back to the demo lab. POST /api/test/reset calls this. */
  reset(): void {
    this.state = createFakeSimsData();
  }

  findUser(userName: string): FakeUser | undefined {
    return this.state.users.find((u) => u.userName === userName);
  }

  /** The caller, from the `fake-token.<userName>` JWT. Missing or unknown → 401. */
  currentUser(): SimsUser {
    const user = this.findUser(userNameFromToken(RequestContext.token()) ?? '');
    if (!user) throw FakeErrors.unauthorized();
    return { ...user, projectRoles: this.rolesOf(user.userName) };
  }

  itemsOf<K extends ObjectKind>(kind: K): ItemOf<K>[] {
    return this.lists()[kind];
  }

  allItems(): Item[] {
    return Object.values(this.lists()).flat();
  }

  find<K extends ObjectKind>(kind: K, id: string): ItemOf<K> | undefined {
    return this.itemsOf(kind).find((item) => item.id === id);
  }

  /** Like find, but a missing item is a 404. */
  get<K extends ObjectKind>(kind: K, id: string): ItemOf<K> {
    const item = this.find(kind, id);
    if (!item) throw FakeErrors.notFound();
    return item;
  }

  private lists(): { [K in ObjectKind]: ItemOf<K>[] } {
    const s = this.state;
    return {
      [ObjectKind.Device]: s.devices,
      [ObjectKind.OfficeSwitch]: s.officeSwitches,
      [ObjectKind.DcSwitch]: s.dcSwitches,
      [ObjectKind.SerialSwitch]: s.serialSwitches,
      [ObjectKind.Pdu]: s.pdus,
    };
  }

  /** Roles come from the projects' User rows, so changing access changes what the user may do. */
  private rolesOf(userName: string): ProjectRole[] {
    return Object.entries(this.state.access).flatMap(([projectId, rows]) => {
      const mine = rows.filter((r) => r.objectType === AccessObjectType.User && r.objectName === userName);
      return mine.length ? [{ projectId, role: Math.max(...mine.map((r) => r.role)) }] : [];
    });
  }
}
