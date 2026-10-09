import { Module } from '@nestjs/common';
import { ProjectAccessController } from './project-access.controller';

@Module({ controllers: [ProjectAccessController] })
export class ProjectAccessModule {}
