import { type MoveItemRequest, ObjectKind, type PlaceItemRequest, RackFace } from '@simbox/contracts';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class PlaceItemBody implements PlaceItemRequest {
  @IsEnum(ObjectKind)
  objectKind: ObjectKind;

  @IsString()
  @IsNotEmpty()
  objectId: string;

  @IsString()
  @IsNotEmpty({ message: 'Pick a rack.' })
  rackId: string;

  @IsOptional()
  @IsInt({ message: 'Pick a U.' })
  @Min(1, { message: 'Pick a U.' })
  uPosition: number | null;

  @IsEnum(RackFace, { message: 'Pick front, rear or side.' })
  face: RackFace;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(60)
  uHeight?: number;
}

export class MoveItemBody implements MoveItemRequest {
  @IsString()
  @IsNotEmpty({ message: 'Pick a rack.' })
  rackId: string;

  @IsOptional()
  @IsInt({ message: 'Pick a U.' })
  @Min(1, { message: 'Pick a U.' })
  uPosition: number | null;

  @IsEnum(RackFace, { message: 'Pick front, rear or side.' })
  face: RackFace;

  @IsInt()
  @Min(1)
  version: number;
}

export class VersionQuery {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  version: number;
}
