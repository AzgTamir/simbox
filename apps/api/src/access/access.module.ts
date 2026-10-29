import { Global, Module } from '@nestjs/common';
import { CapabilitiesController } from './capabilities.controller';
import { CapabilitiesService } from './capabilities.service';
import { MyProjects } from './my-projects.service';

@Global()
@Module({
  controllers: [CapabilitiesController],
  providers: [MyProjects, CapabilitiesService],
  exports: [MyProjects],
})
export class AccessModule {}
