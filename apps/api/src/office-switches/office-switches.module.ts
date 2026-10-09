import { Module } from '@nestjs/common';
import { ItemsModule } from '../items/items.module';
import { OfficeSwitchesController } from './office-switches.controller';
import { OfficeSwitchesService } from './office-switches.service';

@Module({ imports: [ItemsModule], controllers: [OfficeSwitchesController], providers: [OfficeSwitchesService] })
export class OfficeSwitchesModule {}
