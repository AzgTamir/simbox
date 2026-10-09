import { type FindOptionsWhere, In, type ObjectLiteral, type Repository } from 'typeorm';

/** MSSQL takes at most 2100 parameters per query, so long `IN (…)` lists are split. */
const CHUNK = 1000;

export async function findIn<T extends ObjectLiteral>(
  repo: Repository<T>,
  column: keyof T & string,
  values: string[],
): Promise<T[]> {
  const unique = [...new Set(values)];
  const rows: T[] = [];
  for (let i = 0; i < unique.length; i += CHUNK) {
    const where = { [column]: In(unique.slice(i, i + CHUNK)) } as FindOptionsWhere<T>;
    rows.push(...(await repo.find({ where })));
  }
  return rows;
}

export const byId = <T extends { id: string }>(rows: T[]): Map<string, T> => new Map(rows.map((r) => [r.id, r]));
