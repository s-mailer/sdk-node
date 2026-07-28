import type { SMailer } from './client.js';
import type {
  SendParams,
  SendResult,
  ListOutboundQuery,
  ListInboundQuery,
  ListOutboundResult,
  ListInboundResult,
  MessageDetail,
  RetriggerResult,
  DeleteResult,
} from './types/index.js';

/**
 * Message resource: send, list, fetch, retrigger, and delete messages.
 */
export class Message {
  constructor(private readonly client: SMailer) {}

  /**
   * `POST /api/v1/send` — send a message to one or more recipients.
   *
   * Provide `sender`, or `channel` + `provider`. Address with `recipient` and/or
   * `recipients` (each a string or `{ phone|email|value, data? }`). Body text is
   * `content`, or `contentTemplate` with `${var}` placeholders filled per-recipient
   * from `data`.
   */
  async send(params: SendParams): Promise<SendResult> {
    return this.client.request<SendResult>('POST', '/send', { body: serializeSend(params) });
  }

  /** `GET /api/v1/messages/outbound` — list sent messages (paginated). */
  async listOutbound(query: ListOutboundQuery = {}): Promise<ListOutboundResult> {
    return this.client.request<ListOutboundResult>('GET', '/messages/outbound', { query });
  }

  /** `GET /api/v1/messages/inbound` — list received messages (paginated). */
  async listInbound(query: ListInboundQuery = {}): Promise<ListInboundResult> {
    return this.client.request<ListInboundResult>('GET', '/messages/inbound', { query });
  }

  /** `GET /api/v1/message/{id}` — outbound or inbound (see `direction`). */
  async get(id: string): Promise<MessageDetail> {
    return this.client.request<MessageDetail>('GET', `/message/${encodeURIComponent(id)}`);
  }

  /** `POST /api/v1/message/{id}/retrigger` — charge + re-deliver a locked inbound. */
  async retrigger(id: string): Promise<RetriggerResult> {
    return this.client.request<RetriggerResult>(
      'POST',
      `/message/${encodeURIComponent(id)}/retrigger`,
    );
  }

  /**
   * `DELETE /api/v1/message/{id}` — delete an outbound or paid inbound message.
   * Deleting a locked (unpaid) inbound is refused by the API with a 400.
   */
  async delete(id: string): Promise<DeleteResult> {
    return this.client.request<DeleteResult>('DELETE', `/message/${encodeURIComponent(id)}`);
  }
}

/** Map the camelCase {@link SendParams} onto the API's snake_case body. */
function serializeSend(p: SendParams): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (p.channel !== undefined) body.channel = p.channel;
  if (p.provider !== undefined) body.provider = p.provider;
  if (p.sender !== undefined) body.sender = p.sender;
  if (p.recipient !== undefined) body.recipient = p.recipient;
  if (p.recipients !== undefined) body.recipients = p.recipients;
  if (p.content !== undefined) body.content = p.content;
  if (p.contentTemplate !== undefined) body.content_template = p.contentTemplate;
  if (p.campaignId !== undefined) body.campaign_id = p.campaignId;
  if (p.webhookUrl !== undefined) body.webhook_url = p.webhookUrl;
  return body;
}
