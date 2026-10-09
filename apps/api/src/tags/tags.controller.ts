import { Body, Controller, Inject, Post } from '@nestjs/common';
import { type Tag, type TagsApi } from '@simbox/contracts';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { SIMS } from '../sims-api/sims-api.tokens';

export class CreateTagBody {
  @IsString()
  @IsNotEmpty({ message: 'Enter a tag.' })
  @MaxLength(100)
  name: string;
}

/** From the tag box. SIMS returns the existing tag when the name is taken. */
@Controller('tags')
export class TagsController {
  constructor(@Inject(SIMS.Tags) private readonly tags: TagsApi) {}

  @Post()
  create(@Body() body: CreateTagBody): Promise<Tag> {
    return this.tags.create(body.name.trim());
  }
}
