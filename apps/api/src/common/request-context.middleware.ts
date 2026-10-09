import { randomBytes } from 'node:crypto';
import { REQUEST_ID_HEADER } from '@simbox/contracts';
import { type NextFunction, type Request, type Response } from 'express';
import { readCookie } from './cookies';
import { RequestContext } from './request-context';

const newRequestId = () => `req_${randomBytes(4).toString('hex')}`;
const REQUEST_ID_PATTERN = /^[\w.-]{1,64}$/;

function bearer(header: string | undefined): string | null {
  const match = header?.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

/** Gives every request an id (kept from the caller when sane) and remembers its SIMS JWT for the SIMS clients. */
export function requestContextMiddleware(jwtCookie: string | null) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const incoming = req.header(REQUEST_ID_HEADER);
    const requestId = incoming && REQUEST_ID_PATTERN.test(incoming) ? incoming : newRequestId();
    const token =
      bearer(req.header('authorization')) ?? (jwtCookie ? readCookie(req.header('cookie'), jwtCookie) : null);
    res.setHeader(REQUEST_ID_HEADER, requestId);
    RequestContext.run({ requestId, token }, next);
  };
}
