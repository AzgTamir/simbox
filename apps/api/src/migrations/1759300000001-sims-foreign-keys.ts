import { type MigrationInterface, type QueryRunner, TableForeignKey } from 'typeorm';

const SITE_FK = 'FK_Room_SimsSite';

/**
 * Optional FK from `Room.siteId` to the SIMS site table (by its `id`). Added only when SIMS_SITE_TABLE is set when
 * this migration first runs; to add it later, revert it and run it again. SQLite has no SIMS tables, so leave it empty there.
 */
export class SimsForeignKeys1759300000001 implements MigrationInterface {
  name = 'SimsForeignKeys1759300000001';

  async up(queryRunner: QueryRunner): Promise<void> {
    const siteTable = process.env.SIMS_SITE_TABLE?.trim();
    if (siteTable) await this.addFk(queryRunner, 'Room', 'siteId', siteTable, SITE_FK);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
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
