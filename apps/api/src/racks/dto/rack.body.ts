import { type CreateRackRequest, type UpdateRackRequest } from '@simbox/contracts';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export const MAX_RACK_U = 60;

export class CreateRackBody implements CreateRackRequest {
  @IsString()
  @IsNotEmpty({ message: 'Enter a name.' })
  @MaxLength(100)
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'Pick a room.' })
  roomId: string;

  @IsOptional()
  @IsInt({ message: 'Height is a whole number of U.' })
  @Min(1, { message: 'A rack is at least 1U.' })
  @Max(MAX_RACK_U, { message: `A rack is at most ${MAX_RACK_U}U.` })
  uHeight?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string | null;
}

export class UpdateRackBody implements UpdateRackRequest {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Enter a name.' })
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsInt({ message: 'Height is a whole number of U.' })
  @Min(1, { message: 'A rack is at least 1U.' })
  @Max(MAX_RACK_U, { message: `A rack is at most ${MAX_RACK_U}U.` })
  uHeight?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string | null;
}
