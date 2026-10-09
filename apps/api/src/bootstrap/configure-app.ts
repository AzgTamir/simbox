import { type INestApplication } from '@nestjs/common';
import { ApiErrorFilter } from '../common/api-error.filter';
import { requestContextMiddleware } from '../common/request-context.middleware';
import { createValidationPipe } from '../common/validation.pipe';
import { type AppConfig } from '../config/app.config';

export const API_PREFIX = 'api';

/** Everything main.ts and the API tests both need, so tests run the same app users get. */
export function configureApp(app: INestApplication, config: AppConfig): INestApplication {
  app.setGlobalPrefix(API_PREFIX);
  app.use(requestContextMiddleware(config.jwtCookie));
  app.useGlobalFilters(new ApiErrorFilter());
  app.useGlobalPipes(createValidationPipe());
  if (config.corsOrigins.length) app.enableCors({ origin: config.corsOrigins, credentials: true });
  app.enableShutdownHooks();
  return app;
}
