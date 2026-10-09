import { Injectable } from '@nestjs/common';
import { type Tag, type TagsApi } from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** TagsApi against your API (SIMS). */
@Injectable()
export class SimsTagsClient implements TagsApi {
  /**
   * Sends: { name }. JWT: forward RequestContext.token().
   * Expects: Tag { id, name } — the existing tag when the name is already taken (not an error).
   */
  async create(name: string): Promise<Tag> {
    return SIMS_API_CALL(); // SIMS create tag (or return the existing one)
  }
}
