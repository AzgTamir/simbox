import { Global, Module } from '@nestjs/common';
import { CapabilitiesController } from './capabilities.controller';
import { CapabilitiesService } from './capabilities.service';
import { CreationPolicy } from './creation.policy';
import { MyProjects } from './my-projects.service';

@Global()
@Module({
  controllers: [CapabilitiesController],
  providers: [CreationPolicy, MyProjects, CapabilitiesService],
  exports: [CreationPolicy, MyProjects],
})
export class AccessModule {}
