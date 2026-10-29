import { Module } from '@nestjs/common';
import { OfficeSwitchCardBuilder } from './office-switch-card.builder';
import { OfficeSwitchesController } from './office-switches.controller';
import { OfficeSwitchesService } from './office-switches.service';

@Module({
  controllers: [OfficeSwitchesController],
  providers: [OfficeSwitchesService, OfficeSwitchCardBuilder],
})
export class OfficeSwitchesModule {}
