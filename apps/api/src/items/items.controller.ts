import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { type ItemDetailDto, type ObjectKind } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { KindParamPipe } from '../object-kinds/kind-param.pipe';
import { UpdateItemBody } from './dto/update-item.body';
import { ItemsService } from './items.service';

@Controller('items')
export class ItemsController {
  constructor(
    private readonly items: ItemsService,
    private readonly currentUser: CurrentUser,
  ) {}

  @Get(':kind/:id')
  async get(@Param('kind', new KindParamPipe()) kind: ObjectKind, @Param('id') id: string): Promise<ItemDetailDto> {
    return this.items.get(await this.currentUser.get(), kind, id);
  }

  @Patch(':kind/:id')
  async update(
    @Param('kind', new KindParamPipe()) kind: ObjectKind,
    @Param('id') id: string,
    @Body() body: UpdateItemBody,
  ): Promise<ItemDetailDto> {
    return this.items.update(await this.currentUser.get(), kind, id, body);
  }
}
