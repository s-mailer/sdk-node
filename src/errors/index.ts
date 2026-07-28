/** Error hierarchy for the S-Mailer SDK. */

export class SMailerError extends Error {
  constructor(
    message: string,
    readonly errorCode?: string,
    readonly statusCode?: number,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class AuthenticationError extends SMailerError {}
export class ForbiddenError extends SMailerError {}
export class BadRequestError extends SMailerError {}
export class ValidationError extends SMailerError {}
export class InsufficientTokensError extends SMailerError {}
export class NotFoundError extends SMailerError {}
export class ServerError extends SMailerError {}

export class RateLimitError extends SMailerError {
  constructor(message: string, statusCode?: number, readonly retryAfter?: number) {
    super(message, 'RATE_LIMIT_EXCEEDED', statusCode);
  }
}

/** Map an API error body `{error, message, status_code}` to a typed error. */
export function errorFromResponse(
  status: number,
  body: { error?: string; message?: string } | undefined,
  retryAfter?: number,
): SMailerError {
  const code = body?.error;
  const message = body?.message ?? `Request failed with status ${status}`;

  switch (code) {
    case 'AUTHENTICATION_FAILED':
      return new AuthenticationError(message, code, status);
    case 'FORBIDDEN':
      return new ForbiddenError(message, code, status);
    case 'VALIDATION_ERROR':
      return new ValidationError(message, code, status);
    case 'BAD_REQUEST':
      return new BadRequestError(message, code, status);
    case 'INSUFFICIENT_TOKENS':
      return new InsufficientTokensError(message, code, status);
    case 'NOT_FOUND':
      return new NotFoundError(message, code, status);
    case 'RATE_LIMIT_EXCEEDED':
      return new RateLimitError(message, status, retryAfter);
    default:
      return status >= 500
        ? new ServerError(message, code, status)
        : new SMailerError(message, code, status);
  }
}
