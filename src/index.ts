export { SMailer } from './client.js';
export { Message } from './message.js';
export { Balance } from './balance.js';
export { Channel } from './channel.js';
export { Whatsapp } from './whatsapp.js';
export * as webhooks from './webhooks.js';
export { SIGNATURE_HEADER } from './webhooks.js';

export {
  SMailerError,
  AuthenticationError,
  ForbiddenError,
  BadRequestError,
  ValidationError,
  InsufficientTokensError,
  NotFoundError,
  RateLimitError,
  ServerError,
} from './errors/index.js';

export type * from './types/index.js';
