import { type CreateInfrastructureRequest, RackFace } from '@simbox/contracts';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min, ValidateNested } from 'class-validator';

export class InfrastructurePlacementBody {
  @IsString()
  @IsNotEmpty({ message: 'Pick a rack.' })
  rackId: string;

  @IsOptional()
  @IsInt({ message: 'Pick a U.' })
  @Min(1, { message: 'Pick a U.' })
  uPosition: number | null;

  @IsEnum(RackFace, { message: 'Pick front, rear or side.' })
  face: RackFace;
}

export class CreateInfrastructureBody implements CreateInfrastructureRequest {
  @IsString()
  @IsNotEmpty({ message: 'Enter a name.' })
  @MaxLength(200)
  name: string;

  @IsString()
  @MaxLength(1000)
  description: string;

  @IsOptional()
  @IsString()
  hardwareModelId: string | null;

  @IsOptional()
  @IsInt({ message: 'Ports is a whole number.' })
  @Min(1)
  @Max(1024)
  portCount?: number;

  @IsOptional()
  @IsInt({ message: 'Outlets is a whole number.' })
  @Min(1)
  @Max(256)
  outletCount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  ip?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => InfrastructurePlacementBody)
  placement: InfrastructurePlacementBody | null;
}
