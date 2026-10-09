import { HttpException } from '@nestjs/common';
import { type ApiFieldError } from '@simbox/contracts';

/** An error with a stable code and a message fit to show users. The exception filter turns it into an ApiError. */
export class ApiException extends HttpException {
  constructor(
    status: number,
    readonly code: string,
    message: string,
    readonly fields?: ApiFieldError[],
  ) {
    super(message, status);
  }

  /** SIMS refused or failed: keep its status, code and message as they are. */
  static fromSims(status: number, code: string, message: string): ApiException {
    return new ApiException(status, code, message);
  }
}
