import { type ObjectLiteral, type Repository } from 'typeorm';

/** Rows per value of one column, e.g. items per rack. Keys are lower-cased like every id SimBox reads. */
export async function countBy<T extends ObjectLiteral>(
  repo: Repository<T>,
  column: keyof T & string,
): Promise<Map<string, number>> {
  const rows = await repo
    .createQueryBuilder('t')
    .select(`t.${column}`, 'key')
    .addSelect('COUNT(*)', 'n')
    .groupBy(`t.${column}`)
    .getRawMany<{ key: string; n: number | string }>();
  return new Map(rows.map((r) => [String(r.key).toLowerCase(), Number(r.n)]));
}
