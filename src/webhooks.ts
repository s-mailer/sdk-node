import { createHmac, timingSafeEqual } from 'node:crypto';
import { SMailerError } from './errors/index.js';
import type { WebhookEvent } from './types/index.js';

/** Header carrying the webhook signature. */
export const SIGNATURE_HEADER = 'X-Mailer-Signature';

/**
 * Compute the signature for a raw body (mirrors the server):
 * `hex(HMAC-SHA256(signingKey, rawBody))`.
 */
export function sign(rawBody: string, signingKey: string): string {
  return createHmac('sha256', signingKey).update(rawBody).digest('hex');
}

/**
 * Constant-time verification that `signature` matches `rawBody` under `signingKey`.
 * The `signingKey` is your account's `webhook_signing_key` from `GET /api/v1/client`.
 * Verify over the RAW request body, before parsing it.
 */
export function verify(rawBody: string, signature: string, signingKey: string): boolean {
  const expected = sign(rawBody, signingKey);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signature, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Parse a webhook body into a discriminated {@link WebhookEvent}. When `signature`
 * and `signingKey` are given, the signature is verified first (throws on mismatch).
 */
export function parse(rawBody: string, signature?: string, signingKey?: string): WebhookEvent {
  if (signature !== undefined && signingKey !== undefined && !verify(rawBody, signature, signingKey)) {
    throw new SMailerError('Webhook signature verification failed');
  }

  const data = JSON.parse(rawBody) as Record<string, unknown>;
  // Status webhooks carry `message_id`; inbound webhooks carry `id` + `channel`.
  if ('message_id' in data) {
    return { type: 'status', ...data } as WebhookEvent;
  }
  return { type: 'inbound', ...data } as WebhookEvent;
}
