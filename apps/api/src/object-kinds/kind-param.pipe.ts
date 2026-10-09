import { type PipeTransform } from '@nestjs/common';
import { type ObjectKind } from '@simbox/contracts';
import { Errors } from '../common/errors';
import { ObjectKindRegistry } from './object-kind.registry';

/** `:kind` in a path must be one of these ObjectKind values (all by default); anything else is a 404. */
export class KindParamPipe<K extends ObjectKind = ObjectKind> implements PipeTransform<string, K> {
  constructor(private readonly allowed?: readonly K[]) {}

  transform(value: string): K {
    const ok = ObjectKindRegistry.isKind(value) && (!this.allowed || this.allowed.includes(value as K));
    if (!ok) throw Errors.notFound();
    return value as K;
  }
}
