import { Module } from '@nestjs/common';
import { RacksModule } from '../racks/racks.module';
import { RoomViewComposer } from './room-view.composer';
import { RoomsController } from './rooms.controller';
import { RoomsService } from './rooms.service';

@Module({
  imports: [RacksModule],
  controllers: [RoomsController],
  providers: [RoomsService, RoomViewComposer],
})
export class RoomsModule {}
