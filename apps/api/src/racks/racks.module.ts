import { Module } from '@nestjs/common';
import { RackViewComposer } from './rack-view.composer';
import { RacksController } from './racks.controller';
import { RacksService } from './racks.service';

@Module({
  controllers: [RacksController],
  providers: [RacksService, RackViewComposer],
  exports: [RackViewComposer],
})
export class RacksModule {}
