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
  total_outbound_cost_tokens: number;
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

export interface OutboundMessageSummary {
  id: string;
  external_id: string;
  channel: string;
  sender: string | null;
  status: string;
  outbound_cost_tokens: number | null;
  campaign_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface InboundMessageSummary {
  id: string;
  sender: string;
  recipient: string;
  message_type: string;
  content: string | null;
  media_url: string | null;
  provider: string | null;
  processed: boolean;
  payment_required: boolean;
  created_at: string;
}

export interface RecipientDelivery {
  id: string;
  recipient_value: string;
  status: string;
  outbound_cost_tokens: number | null;
  sent_at: string | null;
  delivered_at: string | null;
  failed_at: string | null;
  created_at: string;
}

/** A single message fetched by id — outbound or inbound (see `direction`). */
export interface MessageDetail {
  id: string;
  direction: string;
  status: string | null;
  channel: string | null;
  provider_codename: string | null;
  sender: string | null;
  recipient: string | null;
  external_id: string | null;
  content: string | null;
  is_template: boolean | null;
  message_type: string | null;
  media_url: string | null;
  outbound_cost_tokens: number | null;
  campaign_id: string | null;
  payment_required: boolean | null;
  processed: boolean | null;
  recipients: RecipientDelivery[];
  metadata: unknown;
  created_at: string;
  updated_at: string | null;
}

export interface ListOutboundResult {
  messages: OutboundMessageSummary[];
  pagination: Pagination;
}

export interface ListInboundResult {
  messages: InboundMessageSummary[];
  pagination: Pagination;
}

export interface RetriggerResult {
  id: string;
  success: boolean;
  charged: number;
  delivered_to: number;
  payment_required: boolean;
  token_balance: number;
}

export interface DeleteResult {
  id: string;
  direction: string;
  deleted: boolean;
}

export interface ChannelSender {
  codename: string;
  sender_value: string;
  display_name: string;
  is_public: boolean;
}

export interface ChannelProvider {
  codename: string;
  name: string;
  description: string;
  outbound_cost_tokens: number;
  senders: ChannelSender[];
}

export interface ChannelInfo {
  code: string;
  name: string;
  description: string;
  providers: ChannelProvider[];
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

// ── WhatsApp advanced (media, buttons, reactions) ───────────────────────────

export type WhatsappMediaKind = 'image' | 'video' | 'audio' | 'document';

export interface WhatsappMediaSpec {
  kind: WhatsappMediaKind;
  url: string;
  filename?: string;
  mimeType?: string;
}

export interface WhatsappButton {
  id: string;
  title: string;
}

export interface WhatsappContactSpec {
  name: string;
  phone: string;
  organization?: string;
}

export interface WhatsappSendResult {
  message_id: string;
  external_id: string;
  status: string;
  sender: string;
  provider_message_id: string;
  outbound_cost_tokens: number;
}

export interface WhatsappReactionResult {
  reacted: boolean;
  message_id: string;
  emoji: string;
}
