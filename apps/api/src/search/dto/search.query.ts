import { ObjectKind, Placement, type SearchFilters } from '@simbox/contracts';
import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

/** GET /api/search query string. The same keys live in the web URL so a search can be shared. */
export class SearchQuery implements SearchFilters {
  @IsOptional() @IsString() @MaxLength(200) q?: string;
  @IsOptional() @IsString() site?: string;
  @IsOptional() @IsString() room?: string;
  @IsOptional() @IsString() project?: string;
  @IsOptional() @IsString() center?: string;
  @IsOptional() @IsString() tag?: string;
  @IsOptional() @IsString() network?: string;
  @IsOptional() @IsEnum(ObjectKind) kind?: ObjectKind;
  @IsOptional() @IsString() model?: string;
  @IsOptional() @IsEnum(Placement) placement?: Placement;
  @IsOptional() @IsIn(['yes', 'no']) connected?: 'yes' | 'no';
}
