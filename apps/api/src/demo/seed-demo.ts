import { type EntityManager } from 'typeorm';
import { HardwareModel, Rack, RackElevation, RackSlotOwnership, Room } from '../database/entities';
import { type SimBoxDemoData } from './demo-data.types';

/** Children first, so FKs never block a delete. */
const CLEAR_ORDER = [RackElevation, RackSlotOwnership, Rack, Room, HardwareModel];

export async function clearSimBoxTables(manager: EntityManager): Promise<void> {
  for (const entity of CLEAR_ORDER) await manager.createQueryBuilder().delete().from(entity).execute();
}

export async function insertDemoData(manager: EntityManager, data: SimBoxDemoData): Promise<void> {
  await manager.insert(HardwareModel, data.hardwareModels);
  await manager.insert(Room, data.rooms);
  await manager.insert(Rack, data.racks);
  await manager.insert(RackSlotOwnership, data.rackSpace);
  await manager.insert(RackElevation, data.elevations);
}

/** True when it seeded; false when SimBox's tables already had rooms. */
export async function seedIfEmpty(manager: EntityManager, data: SimBoxDemoData): Promise<boolean> {
  if (await manager.count(Room)) return false;
  await manager.transaction((tx) => insertDemoData(tx, data));
  return true;
}

export async function resetToDemo(manager: EntityManager, data: SimBoxDemoData): Promise<void> {
  await manager.transaction(async (tx) => {
    await clearSimBoxTables(tx);
    await insertDemoData(tx, data);
  });
}
