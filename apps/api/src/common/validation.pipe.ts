import { ValidationPipe, type ValidationError } from '@nestjs/common';
import { type ApiFieldError, ApiErrorCode } from '@simbox/contracts';
import { ApiException } from './api-exception';

const FALLBACK = 'Check the highlighted fields.';

/** Flattens class-validator errors ("placement.rackId") into ApiFieldError rows. */
export function toFieldErrors(errors: ValidationError[], parent = ''): ApiFieldError[] {
  return errors.flatMap((error) => {
    const field = parent ? `${parent}.${error.property}` : error.property;
    const own = Object.values(error.constraints ?? {}).map((message) => ({ field, message }));
    return [...own, ...toFieldErrors(error.children ?? [], field)];
  });
}

/** Bodies and queries are checked by their DTO classes; failures answer 400 VALIDATION with one row per field. */
export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    transform: true,
    exceptionFactory: (errors) => {
      const fields = toFieldErrors(errors);
      return new ApiException(400, ApiErrorCode.Validation, fields[0]?.message ?? FALLBACK, fields);
    },
  });
}
