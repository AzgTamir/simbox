import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'simbox:isPublic';

/** The route works without a SIMS JWT (sign-in, test reset). */
export const Public = (): MethodDecorator & ClassDecorator => SetMetadata(IS_PUBLIC, true);
