import type { SMailer } from './client.js';
import { SMailerError } from './errors/index.js';
import type {
  SendParams,
  SendResult,
  Pagination,
  ListOutboundQuery,
  ListInboundQuery,
} from './types/index.js';

/**
 * Message resource: send, list, fetch, retrigger, and delete messages.
 *
 * NOTE: initial scaffold — method bodies to be implemented.
 */
export class Message {
  constructor(private readonly client: SMailer) {}

  /** `POST /api/v1/send` */
  async send(_params: SendParams): Promise<SendResult> {
    throw new SMailerError('Not implemented yet');
  }

  /** `GET /api/v1/messages/outbound` */
  async listOutbound(
    _query: ListOutboundQuery = {},
  ): Promise<{ messages: unknown[]; pagination: Pagination }> {
    throw new SMailerError('Not implemented yet');
  }

  /** `GET /api/v1/messages/inbound` */
  async listInbound(
    _query: ListInboundQuery = {},
  ): Promise<{ messages: unknown[]; pagination: Pagination }> {
    throw new SMailerError('Not implemented yet');
  }

  /** `GET /api/v1/message/{id}` — outbound or inbound (see `direction`). */
  async get(_id: string): Promise<Record<string, unknown>> {
    throw new SMailerError('Not implemented yet');
  }

  /** `POST /api/v1/message/{id}/retrigger` — unlock + re-deliver a locked inbound. */
  async retrigger(_id: string): Promise<Record<string, unknown>> {
    throw new SMailerError('Not implemented yet');
  }

  /** `DELETE /api/v1/message/{id}` */
  async delete(_id: string): Promise<boolean> {
    throw new SMailerError('Not implemented yet');
  }
}
