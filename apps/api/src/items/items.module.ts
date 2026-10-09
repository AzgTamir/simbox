import { Module } from '@nestjs/common';
import { ItemDetailService } from './item-detail.service';
import { ItemEditCheck } from './item-edit.check';
import { ItemWriter } from './item-writer.service';
import { ItemsController } from './items.controller';
import { ItemsService } from './items.service';

@Module({
  controllers: [ItemsController],
  providers: [ItemsService, ItemDetailService, ItemWriter, ItemEditCheck],
  exports: [ItemDetailService, ItemEditCheck],
})
export class ItemsModule {}
