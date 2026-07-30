import type { SMailer } from './client.js';
import type {
  WhatsappMediaSpec,
  WhatsappButton,
  WhatsappSendResult,
  WhatsappReactionResult,
} from './types/index.js';

/**
 * WhatsApp advanced resource: rich messages (text / media / buttons) and
 * reactions. WhatsApp senders only. Text is billed at the outbound cost;
 * media/buttons/reactions at the advanced cost.
 */
export class Whatsapp {
  constructor(private readonly client: SMailer) {}

  /** `POST /api/v1/whatsapp/messages` with `type: text`. */
  async sendText(senderId: string, recipient: string, content: string): Promise<WhatsappSendResult> {
    return this.client.request<WhatsappSendResult>('POST', '/whatsapp/messages', {
      body: { type: 'text', sender_id: senderId, recipient, content },
    });
  }

  /**
   * `POST /api/v1/whatsapp/messages` with `type: media` — image / video / audio /
   * document by URL, with an optional caption.
   */
  async sendMedia(
    senderId: string,
    recipient: string,
    media: WhatsappMediaSpec,
    caption?: string,
  ): Promise<WhatsappSendResult> {
    const body: Record<string, unknown> = {
      type: 'media',
      sender_id: senderId,
      recipient,
      media: {
        kind: media.kind,
        url: media.url,
        ...(media.filename !== undefined ? { filename: media.filename } : {}),
        ...(media.mimeType !== undefined ? { mime_type: media.mimeType } : {}),
      },
    };
    if (caption !== undefined) body.caption = caption;
    return this.client.request<WhatsappSendResult>('POST', '/whatsapp/messages', { body });
  }

  /** `POST /api/v1/whatsapp/messages` with `type: buttons` — 1–3 reply buttons. */
  async sendButtons(
    senderId: string,
    recipient: string,
    text: string,
    buttons: WhatsappButton[],
    footer?: string,
  ): Promise<WhatsappSendResult> {
    const body: Record<string, unknown> = {
      type: 'buttons',
      sender_id: senderId,
      recipient,
      body: text,
      buttons,
    };
    if (footer !== undefined) body.footer = footer;
    return this.client.request<WhatsappSendResult>('POST', '/whatsapp/messages', { body });
  }

  /**
   * `POST /api/v1/whatsapp/messages/{id}/reactions` — react to a message
   * (outbound or inbound). Pass an empty `emoji` to remove the reaction.
   */
  async react(senderId: string, messageId: string, emoji: string): Promise<WhatsappReactionResult> {
    return this.client.request<WhatsappReactionResult>(
      'POST',
      `/whatsapp/messages/${encodeURIComponent(messageId)}/reactions`,
      { body: { sender_id: senderId, emoji } },
    );
  }
}
