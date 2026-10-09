import { type UpdateItemRequest } from '@simbox/contracts';
import { IsArray, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateItemBody implements UpdateItemRequest {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Enter a name.' })
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  /** Devices only. Null = no project. */
  @IsOptional()
  @IsString()
  projectId?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  centerIds?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagIds?: string[];

  @IsOptional()
  @IsString()
  hardwareModelId?: string | null;
}
