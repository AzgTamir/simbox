import { Module } from '@nestjs/common';
import { ItemDetailService } from './item-detail.service';
import { ItemsController } from './items.controller';

@Module({
  controllers: [ItemsController],
  providers: [ItemDetailService],
  exports: [ItemDetailService],
})
export class ItemsModule {}
