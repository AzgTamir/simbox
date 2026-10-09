import { Injectable } from '@nestjs/common';
import { type Item, ObjectKind, RuleMessages, type SimsUser } from '@simbox/contracts';
import { CreationPolicy } from '../access/creation.policy';
import { Errors } from '../common/errors';
import { ObjectKindRegistry } from '../object-kinds/object-kind.registry';

/** SimBox's pre-checks before an edit goes to SIMS (which checks again). */
@Injectable()
export class ItemEditCheck {
  constructor(
    private readonly kinds: ObjectKindRegistry,
    private readonly policy: CreationPolicy,
  ) {}

  assertCanEdit(user: SimsUser, item: Item): void {
    if (this.kinds.canEdit(user, item)) return;
    throw Errors.forbidden(item.kind === ObjectKind.Device ? RuleMessages.cantChangeDevice : undefined);
  }

  /** Moving a device to a project needs the device rule on that project. */
  assertCanMoveToProject(user: SimsUser, projectId: string | null | undefined): void {
    if (projectId && !this.policy.can(user, 'device', projectId)) throw Errors.forbidden();
  }
}
