import { describe, it, expect } from 'vitest';
import { sign, verify, parse } from '../src/webhooks.js';

describe('webhooks', () => {
  it('sign/verify round-trips and rejects tampering', () => {
    const body = '{"id":"abc","payment_required":false}';
    const key = 'a1b2c3';
    const sig = sign(body, key);

    expect(sig).toHaveLength(64);
    expect(verify(body, sig, key)).toBe(true);
    expect(verify(body, sig, 'wrong')).toBe(false);
    expect(verify(body + 'x', sig, key)).toBe(false);
  });

  it('parse discriminates inbound vs status and enforces signature', () => {
    const key = 'k';

    const inboundBody = '{"id":"m1","channel":"sms","payment_required":false}';
    const inbound = parse(inboundBody, sign(inboundBody, key), key);
    expect(inbound.type).toBe('inbound');

    const statusBody = '{"message_id":"o1","status":{"old":"sent","current":"delivered"}}';
    const status = parse(statusBody, sign(statusBody, key), key);
    expect(status.type).toBe('status');

    expect(() => parse(inboundBody, 'bad-signature', key)).toThrow();
  });
});
