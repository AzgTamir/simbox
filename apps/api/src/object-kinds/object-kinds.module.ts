import { Global, Module } from '@nestjs/common';
import { ObjectKindRegistry } from './object-kind.registry';

@Global()
@Module({ providers: [ObjectKindRegistry], exports: [ObjectKindRegistry] })
export class ObjectKindsModule {}
