/** Each kind + id once, in the order first seen. */
export const uniqueRefs = <T extends { kind: string; id: string }>(refs: T[]): T[] => {
  const seen = new Set<string>();
  return refs.filter((r) => {
    const key = `${r.kind}:${r.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};
