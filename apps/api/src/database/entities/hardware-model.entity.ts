import { ObjectKind, PortLayout } from '@simbox/contracts';
import { Column, Entity } from 'typeorm';
import { IdPrimaryColumn } from '../columns';

/** The catalog: height, depth and how many ports / outlets a new item gets. SIMS items point here by hardwareModelId. */
@Entity('HardwareModel')
export class HardwareModel {
  @IdPrimaryColumn()
  id: string;

  @Column({ type: 'nvarchar', length: 100 })
  manufacturer: string;

  @Column({ type: 'nvarchar', length: 100 })
  model: string;

  @Column({ type: 'simple-enum', enum: ObjectKind })
  kind: ObjectKind;

  /** 0 = a 0U side mount. */
  @Column({ type: 'int' })
  uHeight: number;

  @Column({ type: 'boolean' })
  isFullDepth: boolean;

  @Column({ type: 'nvarchar', length: 1000, nullable: true })
  description: string | null;

  @Column({ type: 'int', nullable: true })
  portCount: number | null;

  @Column({ type: 'simple-enum', enum: PortLayout })
  portLayout: PortLayout;

  @Column({ type: 'int', nullable: true })
  outletCount: number | null;
}
