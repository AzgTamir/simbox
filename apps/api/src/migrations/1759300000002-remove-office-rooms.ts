import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * Office switches no longer live in rooms, so the "office" room type is gone.
 * Office rooms never held racks (only DC and storage rooms do), so they are deleted. If one somehow has a rack,
 * it becomes a storage room instead, so nothing racked is lost. Not reversible: down() does nothing.
 */
export class RemoveOfficeRooms1759300000002 implements MigrationInterface {
  name = 'RemoveOfficeRooms1759300000002';

  async up(queryRunner: QueryRunner): Promise<void> {
    const manager = queryRunner.manager;
    const roomsWithRacks = manager.createQueryBuilder().select('r.roomId').from('Rack', 'r');
    await manager
      .createQueryBuilder()
      .update('Room')
      .set({ roomType: 'storage' })
      .where('roomType = :office', { office: 'office' })
      .andWhere(`id IN (${roomsWithRacks.getQuery()})`)
      .execute();
    await manager
      .createQueryBuilder()
      .delete()
      .from('Room')
      .where('roomType = :office', { office: 'office' })
      .execute();
  }

  async down(): Promise<void> {
    // The deleted office rooms can't be brought back.
  }
}
