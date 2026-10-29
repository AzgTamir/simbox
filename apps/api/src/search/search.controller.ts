import { Controller, Get, Query } from '@nestjs/common';
import { type SearchResultDto } from '@simbox/contracts';
import { SearchQuery } from './dto/search.query';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  search(@Query() query: SearchQuery): Promise<SearchResultDto> {
    return this.searchService.search(query);
  }
}
