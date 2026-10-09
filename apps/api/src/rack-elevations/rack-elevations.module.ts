import { Module } from '@nestjs/common';
import { PlacementContextBuilder } from './placement-context.builder';
import { RackElevationsController } from './rack-elevations.controller';
import { RackElevationsService } from './rack-elevations.service';

@Module({
  controllers: [RackElevationsController],
  providers: [RackElevationsService, PlacementContextBuilder],
  exports: [RackElevationsService],
})
export class RackElevationsModule {}
