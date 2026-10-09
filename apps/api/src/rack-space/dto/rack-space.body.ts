import { type CreateRackSpaceRequest, type UpdateRackSpaceRequest } from '@simbox/contracts';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateRackSpaceBody implements CreateRackSpaceRequest {
  @IsString()
  @IsNotEmpty({ message: 'Pick a rack.' })
  rackId: string;

  @IsInt({ message: 'From U is a whole number.' })
  @Min(1, { message: 'Racks start at U1.' })
  @Max(60)
  startU: number;

  @IsInt({ message: 'Height is a whole number of U.' })
  @Min(1, { message: 'Rack space is at least 1U.' })
  @Max(60)
  height: number;

  @IsString()
  @IsNotEmpty({ message: 'Pick a project.' })
  projectId: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string | null;
}

export class UpdateRackSpaceBody implements UpdateRackSpaceRequest {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Pick a rack.' })
  rackId?: string;

  @IsOptional()
  @IsInt({ message: 'From U is a whole number.' })
  @Min(1, { message: 'Racks start at U1.' })
  @Max(60)
  startU?: number;

  @IsOptional()
  @IsInt({ message: 'Height is a whole number of U.' })
  @Min(1, { message: 'Rack space is at least 1U.' })
  @Max(60)
  height?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Pick a project.' })
  projectId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string | null;
}
