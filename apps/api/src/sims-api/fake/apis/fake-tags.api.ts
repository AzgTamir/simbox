import { Injectable } from '@nestjs/common';
import { Role, type Tag, type TagsApi } from '@simbox/contracts';
import { highestRole } from '../fake-access';
import { FakeErrors } from '../fake-errors';
import { requireName } from '../fake-guards';
import { FakeSimsStore } from '../fake-sims-store';
import { copy, newId, sameName } from '../fake-util';

@Injectable()
export class FakeTagsApi implements TagsApi {
  constructor(private readonly store: FakeSimsStore) {}

  /** A taken name (any case) gives back the existing tag. Only people who can edit something add new ones. */
  async create(name: string): Promise<Tag> {
    const user = this.store.currentUser();
    const clean = requireName(name);
    const existing = this.store.data.tags.find((t) => sameName(t.name, clean));
    if (existing) return copy(existing);
    if (highestRole(user) < Role.Developer) throw FakeErrors.forbidden("You can't add tags.");
    const tag: Tag = { id: newId(), name: clean };
    this.store.data.tags.push(tag);
    return copy(tag);
  }
}
