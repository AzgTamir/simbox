import { type Tag } from '@simbox/contracts';

/** The tag picker's values are tag ids, or `new:<name>` for tags made in the form. */
export const NEW_PREFIX = 'new:';

export const isNewTag = (v: string): boolean => v.startsWith(NEW_PREFIX);
export const newTagName = (v: string): string => v.slice(NEW_PREFIX.length);

export const findTag = (tags: Tag[], name: string): Tag | undefined =>
  tags.find((t) => t.name.toLowerCase() === name.toLowerCase());

/** What "Add tag" with this name picks: the existing tag, or a new one. */
export const valueForName = (tags: Tag[], name: string): string => findTag(tags, name)?.id ?? `${NEW_PREFIX}${name}`;

/** Creates the new tags (one call each), then returns every picked tag as an id, without repeats. */
export async function resolveTags(
  values: string[],
  tags: Tag[],
  create: (name: string) => Promise<Tag>,
): Promise<string[]> {
  const ids: string[] = [];
  for (const v of values) {
    if (!isNewTag(v)) {
      ids.push(v);
      continue;
    }
    const name = newTagName(v);
    ids.push(findTag(tags, name)?.id ?? (await create(name)).id);
  }
  return [...new Set(ids)];
}
