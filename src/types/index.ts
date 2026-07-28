/** Types for the S-Mailer API. Initial scaffold — extended as resources land. */

export interface SMailerOptions {
  clientId: string;
  clientSecret: string;
  /** Defaults to https://api.mailer.smartek.co.mz */
  baseUrl?: string;
  /** Per-request timeout in ms (default 30000). */
  timeout?: number;
  /** Automatic retries for 429/5xx/network (default 2). */
  maxRetries?: number;
}

export interface Recipient {
  phone?: string;
  email?: string;
  value?: string;
  data?: Record<string, string>;
}

export interface SendParams {
  channel?: string;
  provider?: string;
  sender?: string;
  recipient?: string;
  recipients?: Array<string | Recipient>;
  content?: string;
  contentTemplate?: string;
  campaignId?: string;
  webhookUrl?: string;
}

export interface SendResult {
  message_id: string;
  external_id: string;
  status: string;
  sender: string | null;
  recipients_count: number;
  total_cost_tokens: number;
  created_at: string;
}

export interface Pagination {
  limit: number;
  offset: number;
  total: number;
}

export interface ListOutboundQuery {
  limit?: number;
  offset?: number;
  status?: string;
  channel?: string;
}

export interface ListInboundQuery {
  limit?: number;
  offset?: number;
}

export interface ClientProfile {
  client_id: string;
  is_active: boolean;
  token_balance: number;
  created_at: string;
  /** Key to verify webhook signatures; null when signing is not configured. */
  webhook_signing_key: string | null;
}

/** Webhook payloads, discriminated by shape. */
export interface InboundEvent {
  type: 'inbound';
  id: string;
  from: string | null;
  to: string;
  channel: string;
  body: string | null;
  received_at: string;
  sender_id: string | null;
  client_id: string;
  payment_required: boolean;
}

export interface StatusEvent {
  type: 'status';
  message_id: string;
  recipient: string;
  status: { old: string; current: string };
  error_code: string | null;
  timestamp: string;
}

export type WebhookEvent = InboundEvent | StatusEvent;
