import { type MigrationInterface, type QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';
import { columnsFor } from './portable-columns';

/** SimBox's five tables. Runs on SQLite and MSSQL. Never touches SIMS tables. */
export class CreateSimBoxTables1759300000000 implements MigrationInterface {
  name = 'CreateSimBoxTables1759300000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    const c = columnsFor(queryRunner);

    await queryRunner.createTable(
      new Table({
        name: 'Room',
        columns: [c.id(), c.text('name', 100), c.ref('siteId'), c.roomType('roomType')],
        indices: [new TableIndex({ name: 'IX_Room_siteId', columnNames: ['siteId'] })],
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'Rack',
        columns: [c.id(), c.text('name', 100), c.ref('roomId'), c.int('uHeight'), c.text('description', 1000, true)],
        indices: [new TableIndex({ name: 'IX_Rack_roomId', columnNames: ['roomId'] })],
        foreignKeys: [
          new TableForeignKey({
            name: 'FK_Rack_Room',
            columnNames: ['roomId'],
            referencedTableName: 'Room',
            referencedColumnNames: ['id'],
          }),
        ],
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'RackElevation',
        columns: [
          c.id(),
          c.ref('rackId'),
          c.objectKind('objectKind'),
          c.ref('objectId'),
          c.int('uPosition', true),
          c.int('uHeight'),
          c.rackFace('face'),
          c.int('version', false, 1),
        ],
        indices: [
          new TableIndex({ name: 'IX_RackElevation_rackId', columnNames: ['rackId'] }),
          new TableIndex({ name: 'UQ_RackElevation_object', columnNames: ['objectKind', 'objectId'], isUnique: true }),
        ],
        foreignKeys: [
          new TableForeignKey({
            name: 'FK_RackElevation_Rack',
            columnNames: ['rackId'],
            referencedTableName: 'Rack',
            referencedColumnNames: ['id'],
          }),
        ],
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'RackSlotOwnership',
        columns: [
          c.id(),
          c.ref('rackId'),
          c.int('startU'),
          c.int('height'),
          c.ref('projectId'),
          c.text('note', 500, true),
        ],
        indices: [
          new TableIndex({ name: 'IX_RackSlotOwnership_rackId', columnNames: ['rackId'] }),
          new TableIndex({ name: 'IX_RackSlotOwnership_projectId', columnNames: ['projectId'] }),
        ],
        foreignKeys: [
          new TableForeignKey({
            name: 'FK_RackSlotOwnership_Rack',
            columnNames: ['rackId'],
            referencedTableName: 'Rack',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          }),
        ],
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'HardwareModel',
        columns: [
          c.id(),
          c.text('manufacturer', 100),
          c.text('model', 100),
          c.objectKind('kind'),
          c.int('uHeight'),
          c.bool('isFullDepth'),
          c.text('description', 1000, true),
          c.int('portCount', true),
          c.int('outletCount', true),
        ],
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    for (const table of ['HardwareModel', 'RackSlotOwnership', 'RackElevation', 'Rack', 'Room']) {
      await queryRunner.dropTable(table, true);
    }
  }
}
