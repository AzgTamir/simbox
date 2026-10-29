import { CreateSimBoxTables1759300000000 } from './1759300000000-create-simbox-tables';
import { SimsForeignKeys1759300000001 } from './1759300000001-sims-foreign-keys';
import { RemoveOfficeRooms1759300000002 } from './1759300000002-remove-office-rooms';

/** In run order. Add new migrations at the end. */
export const MIGRATIONS = [
  CreateSimBoxTables1759300000000,
  SimsForeignKeys1759300000001,
  RemoveOfficeRooms1759300000002,
];
