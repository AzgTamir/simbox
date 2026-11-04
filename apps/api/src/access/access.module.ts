import { Global, Module } from '@nestjs/common';
import { MyProjects } from './my-projects.service';

@Global()
@Module({
  providers: [MyProjects],
  exports: [MyProjects],
})
export class AccessModule {}
