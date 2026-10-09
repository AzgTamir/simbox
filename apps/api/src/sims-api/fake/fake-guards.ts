import { type Item, ObjectKind, RuleMessages, SimBoxMessages, type SimsUser } from '@simbox/contracts';
import { canCreate, canEdit, isVisible } from './fake-access';
import { FakeErrors } from './fake-errors';

/** Throw the fake's 403s. The words say what is blocked, never who could do it. */

export function assertCanEdit(u: SimsUser, item: Item): void {
  if (!isVisible(u, item)) throw FakeErrors.forbidden(SimBoxMessages.restricted);
  if (canEdit(u, item)) return;
  throw FakeErrors.forbidden(
    item.kind === ObjectKind.Device ? RuleMessages.cantChangeDevice : "You can't change this item.",
  );
}

export function assertCanCreate(u: SimsUser, what: ObjectKind | 'site', projectId: string | null = null): void {
  if (canCreate(u, what, projectId)) return;
  throw FakeErrors.forbidden(projectId ? "You can't add devices to that project." : SimBoxMessages.notAllowed);
}

/** A non-empty, trimmed name, or a 400 on that field. */
export function requireName(value: string | undefined, field = 'name'): string {
  const name = value?.trim() ?? '';
  if (!name) throw FakeErrors.invalid(field, 'Give it a name.');
  return name;
}

export function requireKnown(field: string, wanted: (string | null | undefined)[], known: { id: string }[]): void {
  const missing = wanted.find((id) => id && !known.some((k) => k.id === id));
  if (missing) throw FakeErrors.invalid(field, "That choice doesn't exist any more. Refresh and pick again.");
}

export function requireCount(value: number, field: string): number {
  if (!Number.isInteger(value) || value < 0 || value > 512)
    throw FakeErrors.invalid(field, 'Enter a whole number from 0 to 512.');
  return value;
}
