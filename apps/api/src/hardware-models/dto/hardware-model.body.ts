import { type CreateHardwareModelRequest, ObjectKind, type UpdateHardwareModelRequest } from '@simbox/contracts';
import { IsBoolean, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateHardwareModelBody implements CreateHardwareModelRequest {
  @IsString()
  @IsNotEmpty({ message: 'Enter the manufacturer.' })
  @MaxLength(100)
  manufacturer: string;

  @IsString()
  @IsNotEmpty({ message: 'Enter the model.' })
  @MaxLength(100)
  model: string;

  @IsEnum(ObjectKind, { message: 'Pick what the model is for.' })
  kind: ObjectKind;

  @IsInt({ message: 'Height is a whole number of U.' })
  @Min(0)
  @Max(60)
  uHeight: number;

  @IsBoolean()
  isFullDepth: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description: string | null;

  @IsOptional()
  @IsInt({ message: 'Ports is a whole number.' })
  @Min(0)
  @Max(1024)
  portCount: number | null;

  @IsOptional()
  @IsInt({ message: 'Outlets is a whole number.' })
  @Min(0)
  @Max(256)
  outletCount: number | null;
}

export class UpdateHardwareModelBody implements UpdateHardwareModelRequest {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Enter the manufacturer.' })
  @MaxLength(100)
  manufacturer?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Enter the model.' })
  @MaxLength(100)
  model?: string;

  @IsOptional()
  @IsEnum(ObjectKind, { message: 'Pick what the model is for.' })
  kind?: ObjectKind;

  @IsOptional()
  @IsInt({ message: 'Height is a whole number of U.' })
  @Min(0)
  @Max(60)
  uHeight?: number;

  @IsOptional()
  @IsBoolean()
  isFullDepth?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string | null;

  @IsOptional()
  @IsInt({ message: 'Ports is a whole number.' })
  @Min(0)
  @Max(1024)
  portCount?: number | null;

  @IsOptional()
  @IsInt({ message: 'Outlets is a whole number.' })
  @Min(0)
  @Max(256)
  outletCount?: number | null;
}
