import { type BulkDevicePatch, type BulkEditRequest, type CreateDeviceRequest } from '@simbox/contracts';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateDeviceBody implements CreateDeviceRequest {
  @IsString()
  @IsNotEmpty({ message: 'Enter a name.' })
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsString()
  projectId: string | null;

  @IsArray()
  @IsString({ each: true })
  centerIds: string[];

  @IsArray()
  @IsString({ each: true })
  tagIds: string[];

  @IsString()
  @MaxLength(1000)
  description: string;

  @IsOptional()
  @IsString()
  hardwareModelId: string | null;

  @IsOptional()
  @IsInt({ message: 'Ports is a whole number.' })
  @Min(0)
  @Max(1024)
  portCount?: number;
}

export class BulkPatchBody implements BulkDevicePatch {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  addTagIds?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  centerIds?: string[];

  @IsOptional()
  @IsString()
  projectId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsOptional()
  @IsString()
  hardwareModelId?: string | null;
}

export class BulkEditBody implements BulkEditRequest {
  @IsArray()
  @ArrayNotEmpty({ message: 'Pick at least one device.' })
  @ArrayMaxSize(500)
  @IsString({ each: true })
  ids: string[];

  @ValidateNested()
  @Type(() => BulkPatchBody)
  patch: BulkPatchBody;
}
