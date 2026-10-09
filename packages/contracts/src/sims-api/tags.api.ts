import { type Tag } from '../refs';

export interface TagsApi {
  /** From the tag box. Returns the existing tag when the name is already taken. */
  create(name: string): Promise<Tag>;
}
