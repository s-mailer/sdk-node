import type { SMailer } from './client.js';
import type { ClientProfile } from './types/index.js';

/**
 * Balance + client profile. There is no dedicated balance endpoint — the token
 * balance is read from `GET /api/v1/client`, which these methods wrap.
 */
export class Balance {
  constructor(private readonly client: SMailer) {}

  /** Current token balance. */
  async get(): Promise<number> {
    return (await this.profile()).token_balance;
  }

  /** Full client profile (`GET /api/v1/client`), incl. `webhook_signing_key`. */
  async profile(): Promise<ClientProfile> {
    return this.client.request<ClientProfile>('GET', '/client');
  }
}
