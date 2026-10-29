import { ObjectKind, RackFace } from '@simbox/contracts';
import { Column, Entity, Index } from 'typeorm';
import { IdColumn, IdPrimaryColumn } from '../columns';

/** One SIMS item placed in a rack. No row = not racked. An item has at most one row. */
@Entity('RackElevation')
@Index(['objectKind', 'objectId'], { unique: true })
export class RackElevation {
  @IdPrimaryColumn()
  id: string;

  @Index()
  @IdColumn()
  rackId: string;

  @Column({ type: 'simple-enum', enum: ObjectKind })
  objectKind: ObjectKind;

  /** The SIMS item's id. */
  @IdColumn()
  objectId: string;

  /** Lowest U the item covers. Null for 0U side mounts. */
  @Column({ type: 'int', nullable: true })
  uPosition: number | null;

  /** Copied from the hardware model when placed. */
  @Column({ type: 'int' })
  uHeight: number;

  @Column({ type: 'simple-enum', enum: RackFace })
  face: RackFace;

  /** Left over from when SimBox moved items. Kept so the table matches its migrations; nothing reads it. */
  @Column({ type: 'int', default: 1 })
  version: number;
}
