import { Column, type ColumnOptions, PrimaryColumn, type ValueTransformer } from 'typeorm';

/**
 * Ids are uuids: uniqueidentifier on MSSQL (so FKs to SIMS tables work), varchar on SQLite.
 * MSSQL hands uniqueidentifier back in upper case, so ids are lower-cased on read to compare equal everywhere.
 */
export const lowerCaseId: ValueTransformer = {
  to: (value: unknown) => value,
  from: (value: unknown) => (typeof value === 'string' ? value.toLowerCase() : value),
};

export const IdPrimaryColumn = (): PropertyDecorator => PrimaryColumn({ type: 'uuid', transformer: lowerCaseId });

export const IdColumn = (options: Pick<ColumnOptions, 'nullable'> = {}): PropertyDecorator =>
  Column({ type: 'uuid', transformer: lowerCaseId, ...options });
