import { Column, Entity, Index } from 'typeorm';
import { IdColumn, IdPrimaryColumn } from '../columns';

/** A rack (or shelf) in a DC or storage room. U1 is at the bottom. */
@Entity('Rack')
export class Rack {
  @IdPrimaryColumn()
  id: string;

  @Column({ type: 'nvarchar', length: 100 })
  name: string;

  @Index()
  @IdColumn()
  roomId: string;

  @Column({ type: 'int' })
  uHeight: number;

  @Column({ type: 'nvarchar', length: 1000, nullable: true })
  description: string | null;
}
