import { type LoginRequest } from '@simbox/contracts';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginBody implements LoginRequest {
  @IsString()
  @IsNotEmpty({ message: 'Enter your username.' })
  @MaxLength(200)
  userName: string;

  @IsString()
  @IsNotEmpty({ message: 'Enter your password.' })
  @MaxLength(500)
  password: string;
}
