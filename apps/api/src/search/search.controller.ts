import { Controller, Get, Query } from '@nestjs/common';
import { type SearchResultDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { SearchQuery } from './dto/search.query';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(
    private readonly searchService: SearchService,
    private readonly currentUser: CurrentUser,
  ) {}

  @Get()
  async search(@Query() query: SearchQuery): Promise<SearchResultDto> {
    return this.searchService.search(await this.currentUser.get(), query);
  }
}
