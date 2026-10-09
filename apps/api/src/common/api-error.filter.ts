import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { type ApiError, ApiErrorCode, REQUEST_ID_HEADER, SimBoxMessages } from '@simbox/contracts';
import { type Response } from 'express';
import { ApiException } from './api-exception';
import { RequestContext } from './request-context';

const CODE_BY_STATUS: Record<number, string> = {
  400: ApiErrorCode.Validation,
  401: ApiErrorCode.Unauthorized,
  403: ApiErrorCode.Forbidden,
  404: ApiErrorCode.NotFound,
  409: ApiErrorCode.VersionConflict,
};

const MESSAGE_BY_STATUS: Record<number, string> = {
  401: SimBoxMessages.sessionEnded,
  403: SimBoxMessages.notAllowed,
  404: SimBoxMessages.notFound,
  409: SimBoxMessages.versionConflict,
};

/** Every error leaves as an ApiError with X-Request-Id. Unknown errors are logged and never leak details. */
@Catch()
export class ApiErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger('ApiError');

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();
    const requestId = RequestContext.requestId();
    const body = this.toApiError(exception, requestId);
    if (body.status >= 500)
      this.logger.error(`${requestId} ${body.code}`, (exception as Error)?.stack ?? String(exception));
    res.setHeader(REQUEST_ID_HEADER, requestId);
    res.status(body.status).json(body);
  }

  private toApiError(exception: unknown, requestId: string): ApiError {
    if (exception instanceof ApiException) {
      const fields = exception.fields?.length ? { fields: exception.fields } : {};
      return { status: exception.getStatus(), code: exception.code, message: exception.message, requestId, ...fields };
    }
    if (exception instanceof HttpException && exception.getStatus() < 500) {
      const status = exception.getStatus();
      const code = CODE_BY_STATUS[status] ?? ApiErrorCode.Validation;
      return { status, code, message: MESSAGE_BY_STATUS[status] ?? exception.message, requestId };
    }
    return { status: 500, code: ApiErrorCode.Internal, message: SimBoxMessages.internal, requestId };
  }
}
