import { type MigrationInterface, type QueryRunner, TableForeignKey } from 'typeorm';

const SITE_FK = 'FK_Room_SimsSite';
const PROJECT_FK = 'FK_RackSlotOwnership_SimsProject';

/**
 * Optional FKs from SimBox tables to SIMS tables (by their `id`). Added only when SIMS_SITE_TABLE /
 * SIMS_PROJECT_TABLE are set when this migration first runs; to add them later, revert it and run it again.
 * SQLite has no SIMS tables, so leave both empty there.
 */
export class SimsForeignKeys1759300000001 implements MigrationInterface {
  name = 'SimsForeignKeys1759300000001';

  async up(queryRunner: QueryRunner): Promise<void> {
    const siteTable = process.env.SIMS_SITE_TABLE?.trim();
    const projectTable = process.env.SIMS_PROJECT_TABLE?.trim();
    if (siteTable) await this.addFk(queryRunner, 'Room', 'siteId', siteTable, SITE_FK);
    if (projectTable) await this.addFk(queryRunner, 'RackSlotOwnership', 'projectId', projectTable, PROJECT_FK);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await this.dropFk(queryRunner, 'RackSlotOwnership', PROJECT_FK);
    await this.dropFk(queryRunner, 'Room', SITE_FK);
  }

  private addFk(queryRunner: QueryRunner, table: string, column: string, simsTable: string, name: string) {
    return queryRunner.createForeignKey(
      table,
      new TableForeignKey({
        name,
        columnNames: [column],
        referencedTableName: simsTable,
        referencedColumnNames: ['id'],
      }),
    );
  }

  private async dropFk(queryRunner: QueryRunner, table: string, name: string) {
    const found = (await queryRunner.getTable(table))?.foreignKeys.find((fk) => fk.name === name);
    if (found) await queryRunner.dropForeignKey(table, found);
  }
}
