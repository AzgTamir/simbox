import { type CreateOfficeSwitchRequest, type MoveOfficeSwitchRequest, type OfficeMoveMode } from '@simbox/contracts';
import { IsArray, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

const MOVE_MODES: OfficeMoveMode[] = ['withDevices', 'disconnectFirst'];

export class CreateOfficeSwitchBody implements CreateOfficeSwitchRequest {
  @IsString()
  @IsNotEmpty({ message: 'Enter a name.' })
  @MaxLength(200)
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'Pick a room.' })
  roomId: string;

  @IsOptional()
  @IsString()
  hardwareModelId: string | null;

  @IsOptional()
  @IsInt({ message: 'Ports is a whole number.' })
  @Min(1)
  @Max(1024)
  portCount?: number;

  @IsString()
  @MaxLength(64)
  ip: string;

  @IsString()
  @MaxLength(32)
  mac: string;

  @IsString()
  @MaxLength(1000)
  description: string;

  @IsArray()
  @IsString({ each: true })
  centerIds: string[];

  @IsArray()
  @IsString({ each: true })
  tagIds: string[];
}

export class MoveOfficeSwitchBody implements MoveOfficeSwitchRequest {
  @IsString()
  @IsNotEmpty({ message: 'Pick a room.' })
  roomId: string;

  @IsIn(MOVE_MODES)
  mode: OfficeMoveMode;
}
