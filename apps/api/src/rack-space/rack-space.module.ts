import { Module } from '@nestjs/common';
import { RackSpaceController } from './rack-space.controller';
import { RackSpaceService } from './rack-space.service';

@Module({ controllers: [RackSpaceController], providers: [RackSpaceService] })
export class RackSpaceModule {}
