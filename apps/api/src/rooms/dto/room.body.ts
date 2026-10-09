import { type CreateRoomRequest, RoomType, type UpdateRoomRequest } from '@simbox/contracts';
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateRoomBody implements CreateRoomRequest {
  @IsString()
  @IsNotEmpty({ message: 'Enter a name.' })
  @MaxLength(100)
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'Pick a site.' })
  siteId: string;

  @IsEnum(RoomType, { message: 'Pick a room type.' })
  roomType: RoomType;
}

export class UpdateRoomBody implements UpdateRoomRequest {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Enter a name.' })
  @MaxLength(100)
  name?: string;
}
