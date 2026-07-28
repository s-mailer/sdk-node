import { describe, it, expect, vi, afterEach } from 'vitest';
import { SMailer } from '../src/client.js';
import {
  InsufficientTokensError,
  NotFoundError,
  RateLimitError,
  ValidationError,
} from '../src/errors/index.js';

interface FetchCall {
  url: URL;
  init: RequestInit;
}

function mockFetch(responses: Response[]): { calls: FetchCall[] } {
  const calls: FetchCall[] = [];
  let i = 0;
  const fn = vi.fn((input: URL | string, init: RequestInit = {}) => {
    calls.push({ url: input instanceof URL ? input : new URL(String(input)), init });
    const res = responses[Math.min(i, responses.length - 1)];
    i++;
    return Promise.resolve(res as Response);
  });
  vi.stubGlobal('fetch', fn);
  return { calls };
}

function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

function client(maxRetries = 2): SMailer {
  return new SMailer({ clientId: 'CLT-TEST', clientSecret: 'secret-xyz', maxRetries });
}

afterEach(() => vi.unstubAllGlobals());

describe('SMailer HTTP resources', () => {
  it('send posts a snake_case JSON body with auth headers', async () => {
    const { calls } = mockFetch([
      json(200, {
        message_id: 'msg-1',
        external_id: 'ext-1',
        status: 'queued',
        sender: 'sms-co1-abc',
        recipients_count: 1,
        total_cost_tokens: 2,
        created_at: '2026-07-28T00:00:00Z',
      }),
    ]);

    const res = await client().messages.send({
      sender: 'sms-co1-abc',
      recipient: '+258841234567',
      contentTemplate: 'Hi ${name}',
      campaignId: 'promo',
    });

    expect(res.message_id).toBe('msg-1');

    const { url, init } = calls[0]!;
    expect(init.method).toBe('POST');
    expect(url.pathname).toBe('/api/v1/send');
    const headers = init.headers as Record<string, string>;
    expect(headers['X-Client-ID']).toBe('CLT-TEST');
    expect(headers['X-Client-Secret']).toBe('secret-xyz');
    expect(headers['Content-Type']).toBe('application/json');

    const body = JSON.parse(init.body as string);
    expect(body).toEqual({
      sender: 'sms-co1-abc',
      recipient: '+258841234567',
      content_template: 'Hi ${name}',
      campaign_id: 'promo',
    });
  });

  it('listOutbound serializes query params', async () => {
    const { calls } = mockFetch([json(200, { messages: [], pagination: { limit: 50, offset: 0, total: 0 } })]);

    await client().messages.listOutbound({ status: 'delivered', channel: 'sms', limit: 50 });

    const { url } = calls[0]!;
    expect(url.pathname).toBe('/api/v1/messages/outbound');
    expect(url.searchParams.get('status')).toBe('delivered');
    expect(url.searchParams.get('channel')).toBe('sms');
    expect(url.searchParams.get('limit')).toBe('50');
  });

  it('get encodes the id in the path', async () => {
    const { calls } = mockFetch([json(200, { id: 'abc', direction: 'outbound', recipients: [], metadata: null })]);

    const msg = await client().messages.get('abc');

    expect(msg.direction).toBe('outbound');
    expect(calls[0]!.url.pathname).toBe('/api/v1/message/abc');
  });

  it('delete returns the DeleteResult', async () => {
    mockFetch([json(200, { id: 'abc', direction: 'outbound', deleted: true })]);

    const res = await client().messages.delete('abc');
    expect(res.deleted).toBe(true);
  });

  it('balance.get reads token_balance', async () => {
    mockFetch([
      json(200, {
        client_id: 'CLT-TEST',
        is_active: true,
        token_balance: 4200,
        created_at: 'x',
        webhook_signing_key: 'deadbeef',
      }),
    ]);

    expect(await client().balance.get()).toBe(4200);
  });

  it('channels.list unwraps the channels array', async () => {
    mockFetch([json(200, { channels: [{ code: 'sms', name: 'SMS', description: '', providers: [] }] })]);

    const channels = await client().channels.list();
    expect(channels).toHaveLength(1);
    expect(channels[0]!.code).toBe('sms');
  });

  it('maps 402 to InsufficientTokensError', async () => {
    mockFetch([json(402, { error: 'INSUFFICIENT_TOKENS', message: 'broke', status_code: 402 })]);

    await expect(client().messages.send({ sender: 's', recipient: 'r', content: 'c' })).rejects.toBeInstanceOf(
      InsufficientTokensError,
    );
  });

  it('maps 404 to NotFoundError', async () => {
    mockFetch([json(404, { error: 'NOT_FOUND', message: 'nope', status_code: 404 })]);

    await expect(client().messages.get('missing')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('maps 400 VALIDATION_ERROR to ValidationError with code + status', async () => {
    mockFetch([json(400, { error: 'VALIDATION_ERROR', message: 'bad', status_code: 400 })]);

    const err = await client().messages.send({}).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ValidationError);
    expect((err as ValidationError).errorCode).toBe('VALIDATION_ERROR');
    expect((err as ValidationError).statusCode).toBe(400);
  });

  it('maps 429 to RateLimitError carrying retryAfter', async () => {
    mockFetch([json(429, { error: 'RATE_LIMIT_EXCEEDED', message: 'slow down', status_code: 429 }, { 'Retry-After': '3' })]);

    const err = await client(0).channels.list().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(RateLimitError);
    expect((err as RateLimitError).statusCode).toBe(429);
    expect((err as RateLimitError).retryAfter).toBe(3);
  });

  it('retries 5xx then succeeds', async () => {
    const { calls } = mockFetch([
      new Response('', { status: 503 }),
      json(200, { channels: [] }),
    ]);

    const channels = await client(2).channels.list();
    expect(channels).toEqual([]);
    expect(calls.length).toBe(2);
  });
});
