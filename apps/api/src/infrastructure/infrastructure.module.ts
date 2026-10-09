import { Module } from '@nestjs/common';
import { ItemsModule } from '../items/items.module';
import { RackElevationsModule } from '../rack-elevations/rack-elevations.module';
import { InfrastructureController } from './infrastructure.controller';
import { InfrastructureService } from './infrastructure.service';

@Module({
  imports: [ItemsModule, RackElevationsModule],
  controllers: [InfrastructureController],
  providers: [InfrastructureService],
})
export class InfrastructureModule {}
