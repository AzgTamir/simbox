import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Errors } from '../common/errors';
import { RequestContext } from '../common/request-context';
import { IS_PUBLIC } from './public.decorator';

/**
 * SimBox doesn't check JWTs itself: it needs one to forward, and SIMS decides if it's valid.
 * No token → 401 so the web goes back to the sign-in page.
 */
@Injectable()
export class JwtForwardGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
    if (isPublic || RequestContext.token()) return true;
    throw Errors.unauthorized();
  }
}
