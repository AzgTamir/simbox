import { RoomType } from '@simbox/contracts';
import { Column, Entity, Index } from 'typeorm';
import { IdColumn, IdPrimaryColumn } from '../columns';

/** A room in a SIMS site. Office rooms hold office switches; DC and storage rooms hold racks. */
@Entity('Room')
export class Room {
  @IdPrimaryColumn()
  id: string;

  @Column({ type: 'nvarchar', length: 100 })
  name: string;

  /** SIMS Site.id. */
  @Index()
  @IdColumn()
  siteId: string;

  @Column({ type: 'simple-enum', enum: RoomType })
  roomType: RoomType;
}
