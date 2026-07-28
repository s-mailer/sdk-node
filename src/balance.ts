import type { SMailer } from './client.js';
import { SMailerError } from './errors/index.js';
import type { ClientProfile } from './types/index.js';

/**
 * Balance + client profile. There is no dedicated balance endpoint — the token
 * balance is read from `GET /api/v1/client`, which these methods wrap.
 *
 * NOTE: initial scaffold — method bodies to be implemented.
 */
export class Balance {
  constructor(private readonly client: SMailer) {}

  /** Current token balance. */
  async get(): Promise<number> {
    throw new SMailerError('Not implemented yet');
  }

  /** Full client profile (`GET /api/v1/client`), incl. `webhook_signing_key`. */
  async profile(): Promise<ClientProfile> {
    throw new SMailerError('Not implemented yet');
  }
}
