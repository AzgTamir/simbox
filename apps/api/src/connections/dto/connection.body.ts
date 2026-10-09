import { ObjectKind, type PortLink } from '@simbox/contracts';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

const SWITCH_KINDS = [ObjectKind.OfficeSwitch, ObjectKind.DcSwitch] as const;

export class PortLinkBody implements PortLink {
  @IsString()
  @IsNotEmpty()
  deviceId: string;

  @IsInt()
  @Min(1)
  devicePortNumber: number;

  @IsIn(SWITCH_KINDS, { message: 'Pick a switch.' })
  switchKind: ObjectKind.OfficeSwitch | ObjectKind.DcSwitch;

  @IsString()
  @IsNotEmpty({ message: 'Pick a switch.' })
  switchId: string;

  @IsInt({ message: 'Pick a switch port.' })
  @Min(1, { message: 'Pick a switch port.' })
  switchPortNumber: number;

  @IsOptional()
  @IsString()
  networkId?: string | null;
}

export class ConnectOptionsQuery {
  @Type(() => Number)
  @IsInt({ message: 'Pick a port.' })
  @Min(1, { message: 'Pick a port.' })
  port: number;
}
