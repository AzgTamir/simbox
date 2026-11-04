import { ObjectKind, PortLayout, RackFace } from '@simbox/contracts';
import { type QueryRunner, type TableColumnOptions } from 'typeorm';

/**
 * Column builders that turn into the right type on each database (uniqueidentifier / bit / nvarchar(n) on MSSQL,
 * varchar / boolean on SQLite), so one migration runs on both. Lengths are always set: MSSQL's default is 1.
 */
export function columnsFor(queryRunner: QueryRunner) {
  const type = (name: string) => queryRunner.connection.driver.normalizeType({ type: name as never });
  const enumOf = (values: Record<string, string>): Partial<TableColumnOptions> => ({
    type: type('simple-enum'),
    length: '32',
    enum: Object.values(values),
  });

  return {
    id: (name = 'id'): TableColumnOptions => ({ name, type: type('uuid'), isPrimary: true }),
    ref: (name: string, isNullable = false): TableColumnOptions => ({ name, type: type('uuid'), isNullable }),
    text: (name: string, length: number, isNullable = false): TableColumnOptions => ({
      name,
      type: type('nvarchar'),
      length: String(length),
      isNullable,
    }),
    int: (name: string, isNullable = false, defaultValue?: number): TableColumnOptions => ({
      name,
      type: type('int'),
      isNullable,
      ...(defaultValue === undefined ? {} : { default: defaultValue }),
    }),
    bool: (name: string): TableColumnOptions => ({ name, type: type('boolean') }),
    objectKind: (name: string): TableColumnOptions => ({ name, ...enumOf(ObjectKind) }) as TableColumnOptions,
    portLayout: (name: string): TableColumnOptions => ({ name, ...enumOf(PortLayout) }) as TableColumnOptions,
    rackFace: (name: string): TableColumnOptions => ({ name, ...enumOf(RackFace) }) as TableColumnOptions,
  };
}
