import type { SMailer } from './client.js';
import { SMailerError } from './errors/index.js';

/**
 * Channel resource: list channels, providers, and senders
 * (`GET /api/v1/channels`). Authenticated calls also include private senders.
 *
 * NOTE: initial scaffold — method body to be implemented.
 */
export class Channel {
  constructor(private readonly client: SMailer) {}

  /** List channels with their providers and senders. */
  async list(): Promise<Array<Record<string, unknown>>> {
    throw new SMailerError('Not implemented yet');
  }
}
