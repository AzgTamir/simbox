import { AccessObjectType, type NewProjectAccessEntry, Role } from '@simbox/contracts';
import { IsEnum, IsIn, IsNotEmpty, IsString, MaxLength } from 'class-validator';

/** The roles a project can grant. */
const PROJECT_ROLES = [Role.Viewer, Role.Developer, Role.Admin];

export class NewAccessEntryBody implements NewProjectAccessEntry {
  @IsString()
  @IsNotEmpty({ message: 'Enter a user or group name.' })
  @MaxLength(200)
  objectName: string;

  @IsEnum(AccessObjectType, { message: 'Pick user or group.' })
  objectType: AccessObjectType;

  @IsIn(PROJECT_ROLES, { message: 'Pick a role.' })
  role: Role;
}
