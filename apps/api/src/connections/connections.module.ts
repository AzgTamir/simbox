import { Module } from '@nestjs/common';
import { ItemsModule } from '../items/items.module';
import { ConnectOptionsService } from './connect-options.service';
import { ConnectionsController } from './connections.controller';
import { ConnectionsService } from './connections.service';

@Module({
  imports: [ItemsModule],
  controllers: [ConnectionsController],
  providers: [ConnectionsService, ConnectOptionsService],
})
export class ConnectionsModule {}
