import { Column, Entity, Index } from 'typeorm';
import { IdColumn, IdPrimaryColumn } from '../columns';

/** Rack space: a U range of a rack that belongs to one SIMS project. */
@Entity('RackSlotOwnership')
export class RackSlotOwnership {
  @IdPrimaryColumn()
  id: string;

  @Index()
  @IdColumn()
  rackId: string;

  @Column({ type: 'int' })
  startU: number;

  @Column({ type: 'int' })
  height: number;

  /** SIMS Project.id. */
  @Index()
  @IdColumn()
  projectId: string;

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  note: string | null;
}
