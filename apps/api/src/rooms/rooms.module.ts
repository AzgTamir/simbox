import { Module } from '@nestjs/common';
import { RacksModule } from '../racks/racks.module';
import { OfficeSwitchCardBuilder } from './office-switch-card.builder';
import { RoomViewComposer } from './room-view.composer';
import { RoomsController } from './rooms.controller';
import { RoomsService } from './rooms.service';

@Module({
  imports: [RacksModule],
  controllers: [RoomsController],
  providers: [RoomsService, RoomViewComposer, OfficeSwitchCardBuilder],
})
export class RoomsModule {}
