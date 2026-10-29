import { type DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccessModule } from './access/access.module';
import { AuthModule } from './auth/auth.module';
import { type AppConfig } from './config/app.config';
import { ConfigModule } from './config/config.module';
import { CoreModule } from './core/core.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { databaseOptions } from './database/database.options';
import { DemoModule } from './demo/demo.module';
import { DevicesModule } from './devices/devices.module';
import { HardwareModelsModule } from './hardware-models/hardware-models.module';
import { ItemsModule } from './items/items.module';
import { ObjectKindsModule } from './object-kinds/object-kinds.module';
import { OfficeSwitchesModule } from './office-switches/office-switches.module';
import { ProjectAccessModule } from './project-access/project-access.module';
import { RackSpaceModule } from './rack-space/rack-space.module';
import { RacksModule } from './racks/racks.module';
import { ReferenceModule } from './reference/reference.module';
import { RoomsModule } from './rooms/rooms.module';
import { SearchModule } from './search/search.module';
import { SimsApiModule } from './sims-api/sims-api.module';
import { SitesModule } from './sites/sites.module';
import { TestResetModule } from './test-reset/test-reset.module';

/** Feature modules, one per area of the API: all read-only (GET), plus sign-in. Add a feature: one module, one line here. */
const FEATURES = [
  SitesModule,
  ReferenceModule,
  RoomsModule,
  RacksModule,
  RackSpaceModule,
  HardwareModelsModule,
  ItemsModule,
  DevicesModule,
  OfficeSwitchesModule,
  SearchModule,
  DashboardModule,
  ProjectAccessModule,
  DemoModule,
];

@Module({})
export class AppModule {
  static forRoot(config: AppConfig): DynamicModule {
    return {
      module: AppModule,
      imports: [
        ConfigModule.forRoot(config),
        TypeOrmModule.forRoot(databaseOptions(config)),
        SimsApiModule.forRoot(config.simsApi),
        CoreModule,
        AuthModule,
        AccessModule,
        ObjectKindsModule,
        ...FEATURES,
        ...(config.simsApi === 'fake' ? [TestResetModule] : []),
      ],
    };
  }
}
