import { Injectable } from '@nestjs/common';
import { type Item, ObjectKind, type SimsUser } from '@simbox/contracts';
import { OBJECT_KIND_HANDLERS } from './kinds';
import { type ItemRef, type ObjectKindHandler } from './object-kind.handler';

const KINDS = new Set<string>(Object.values(ObjectKind));

/** Looks up the handler for an item's kind, so services never switch on kind themselves. */
@Injectable()
export class ObjectKindRegistry {
  private readonly handlers = new Map<ObjectKind, ObjectKindHandler>(OBJECT_KIND_HANDLERS.map((h) => [h.kind, h]));

  static isKind(value: string): value is ObjectKind {
    return KINDS.has(value);
  }

  get(kind: ObjectKind): ObjectKindHandler {
    const handler = this.handlers.get(kind);
    if (!handler) throw new Error(`No handler for object kind "${kind}"`);
    return handler;
  }

  canEdit(user: SimsUser, item: Item): boolean {
    return this.get(item.kind).canEdit(user, item as never);
  }

  connectionCount(item: Item): number {
    return this.get(item.kind).connectionCount(item as never);
  }

  farEnds(item: Item): ItemRef[] {
    return this.get(item.kind).farEnds(item as never);
  }
}
