import type { SMailer } from './client.js';
import type { ChannelInfo } from './types/index.js';

interface ListChannelsResponse {
  channels: ChannelInfo[];
}

/**
 * Channel resource: list channels, providers, and senders
 * (`GET /api/v1/channels`). Authenticated calls also include private senders.
 */
export class Channel {
  constructor(private readonly client: SMailer) {}

  /** List channels with their providers and senders. */
  async list(): Promise<ChannelInfo[]> {
    const { channels } = await this.client.request<ListChannelsResponse>('GET', '/channels');
    return channels;
  }
}
