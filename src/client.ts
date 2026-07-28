import type { SMailerOptions } from './types/index.js';
import { Message } from './message.js';
import { Balance } from './balance.js';
import { Channel } from './channel.js';
import * as webhooks from './webhooks.js';

const DEFAULT_BASE_URL = 'https://api.mailer.smartek.co.mz';

/**
 * S-Mailer API client.
 *
 * ```ts
 * import { SMailer } from '@s-mailer/sdk';
 * const mailer = new SMailer({ clientId: 'CLT-XXXX', clientSecret: 'secret' });
 * await mailer.messages.send({ sender: 'sms-co1-xxxx', recipient: '+258841234567', content: 'hi' });
 * ```
 *
 * Every request carries the `X-Client-ID` / `X-Client-Secret` headers. Uses the
 * global `fetch` (Node 18+ or the browser).
 *
 * NOTE: initial scaffold — resource methods are stubs to be implemented.
 */
export class SMailer {
  readonly messages: Message;
  readonly balance: Balance;
  readonly channels: Channel;
  /** Webhook helpers (signature verification + parsing). */
  readonly webhooks = webhooks;

  private readonly baseUrl: string;

  constructor(private readonly options: SMailerOptions) {
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.messages = new Message(this);
    this.balance = new Balance(this);
    this.channels = new Channel(this);
  }

  /** Headers attached to every authenticated request. */
  authHeaders(): Record<string, string> {
    return {
      'X-Client-ID': this.options.clientId,
      'X-Client-Secret': this.options.clientSecret,
    };
  }

  /** Absolute URL for an `/api/v1` path. */
  url(path: string): string {
    return `${this.baseUrl}/api/v1${path.startsWith('/') ? path : `/${path}`}`;
  }
}
