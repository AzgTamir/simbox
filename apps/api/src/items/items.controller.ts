import { Controller, Get, Param } from '@nestjs/common';
import { type ItemDetailDto, type ObjectKind } from '@simbox/contracts';
import { KindParamPipe } from '../object-kinds/kind-param.pipe';
import { ItemDetailService } from './item-detail.service';

@Controller('items')
export class ItemsController {
  constructor(private readonly details: ItemDetailService) {}

  @Get(':kind/:id')
  get(@Param('kind', new KindParamPipe()) kind: ObjectKind, @Param('id') id: string): Promise<ItemDetailDto> {
    return this.details.get(kind, id);
  }
}
