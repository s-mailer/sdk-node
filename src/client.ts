import type { SMailerOptions } from './types/index.js';
import { Message } from './message.js';
import { Balance } from './balance.js';
import { Channel } from './channel.js';
import { Whatsapp } from './whatsapp.js';
import * as webhooks from './webhooks.js';
import { SMailerError, errorFromResponse } from './errors/index.js';

const DEFAULT_BASE_URL = 'https://api.mailer.smartek.co.mz';
const DEFAULT_TIMEOUT = 30_000;
const DEFAULT_MAX_RETRIES = 2;

/** Options for a single {@link SMailer.request} call. */
export interface RequestOptions {
  /** Query parameters; `undefined` values are skipped, others stringified. */
  query?: Record<string, string | number | boolean | undefined> | object;
  body?: unknown;
}

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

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
 * global `fetch` (Node 18+ or the browser). Non-2xx responses reject with a typed
 * {@link SMailerError}; network errors, `429`, and `5xx` are retried with backoff.
 */
export class SMailer {
  readonly messages: Message;
  readonly balance: Balance;
  readonly channels: Channel;
  readonly whatsapp: Whatsapp;
  /** Webhook helpers (signature verification + parsing). */
  readonly webhooks = webhooks;

  private readonly baseUrl: string;
  private readonly timeout: number;
  private readonly maxRetries: number;

  constructor(private readonly options: SMailerOptions) {
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.timeout = options.timeout ?? DEFAULT_TIMEOUT;
    this.maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
    this.messages = new Message(this);
    this.balance = new Balance(this);
    this.channels = new Channel(this);
    this.whatsapp = new Whatsapp(this);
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

  /**
   * Perform an authenticated JSON request and return the parsed response body.
   *
   * @internal
   */
  async request<T>(method: string, path: string, opts: RequestOptions = {}): Promise<T> {
    const url = new URL(this.url(path));
    if (opts.query) {
      for (const [key, value] of Object.entries(opts.query as Record<string, unknown>)) {
        if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
      }
    }

    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...this.authHeaders(),
    };

    let body: string | undefined;
    if (opts.body !== undefined) {
      body = JSON.stringify(opts.body);
      headers['Content-Type'] = 'application/json';
    }

    for (let attempt = 0; ; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeout);

      let response: Response;
      try {
        response = await fetch(url, { method, headers, body, signal: controller.signal });
      } catch (err) {
        if (attempt < this.maxRetries) {
          await sleep(this.backoffMs(attempt));
          continue;
        }
        const reason = err instanceof Error ? err.message : String(err);
        throw new SMailerError(`Network error contacting the S-Mailer API: ${reason}`);
      } finally {
        clearTimeout(timer);
      }

      const retryAfter = this.parseRetryAfter(response);

      if ((response.status === 429 || response.status >= 500) && attempt < this.maxRetries) {
        await sleep(retryAfter !== undefined ? retryAfter * 1000 : this.backoffMs(attempt));
        continue;
      }

      const text = await response.text();
      const data = text === '' ? undefined : (JSON.parse(text) as unknown);

      if (!response.ok) {
        throw errorFromResponse(
          response.status,
          data as { error?: string; message?: string } | undefined,
          retryAfter,
        );
      }

      return data as T;
    }
  }

  private parseRetryAfter(response: Response): number | undefined {
    const header = response.headers.get('Retry-After');
    if (header === null) return undefined;
    const seconds = Number(header);
    return Number.isFinite(seconds) ? seconds : undefined;
  }

  private backoffMs(attempt: number): number {
    // 200ms, 400ms, 800ms, ... capped at 5s.
    return Math.min(200 * 2 ** attempt, 5_000);
  }
}
