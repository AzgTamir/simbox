import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ENTITIES } from '../database/entities';
import { HardwareModelCatalog } from './hardware-model.catalog';
import { ItemLoader } from './item-loader.service';
import { PlacementResolver } from './placement.resolver';
import { RackContentsLoader } from './rack-contents.loader';

/** SimBox's tables and the read helpers most features share. */
@Global()
@Module({
  imports: [TypeOrmModule.forFeature(ENTITIES)],
  providers: [ItemLoader, HardwareModelCatalog, PlacementResolver, RackContentsLoader],
  exports: [TypeOrmModule, ItemLoader, HardwareModelCatalog, PlacementResolver, RackContentsLoader],
})
export class CoreModule {}
