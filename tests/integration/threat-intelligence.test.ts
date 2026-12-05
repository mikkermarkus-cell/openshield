import { expect, it } from 'vitest';
import { createThreatLookupRequest } from '@openshield/shared';
import type { ThreatIntelligenceProvider, ThreatLookupResponse } from '@openshield/shared';

it('requires explicit consent before constructing a lookup request', () => {
  expect(createThreatLookupRequest('example.test', false)).toEqual({
    status: 'rejected',
    reason: 'consent-required',
  });
});

it.each([
  'https://example.test/path?fixture=local-only',
  'sender@example.test',
  'example.test:443',
  'example.test/path',
  'example.test?query',
  'example.test#fragment',
  'example.test\n',
  '192.0.2.1',
  '0xc0.0.0x2.1',
  '[2001:db8::1]',
  'local',
  'sample.localhost',
  'router.home.arpa',
  'täst.example.test',
])('rejects noncanonical or non-public-scope input %j', (input) => {
  expect(createThreatLookupRequest(input, true)).toEqual({
    status: 'rejected',
    reason: 'invalid-hostname',
  });
});

it('sends a canonical hostname-only request through the typed provider interface', async () => {
  const provider: ThreatIntelligenceProvider = {
    availability: 'available',
    lookup: async ({ hostname }) =>
      hostname === 'xn--tst-qla.example.test'
        ? { status: 'match', checkedAt: 1000, expiresAt: 2000 }
        : { status: 'no-match', checkedAt: 1000, expiresAt: 2000 },
  };
  const result = createThreatLookupRequest('XN--TST-QLA.Example.Test.', true);
  expect(result).toEqual({
    status: 'ready',
    request: { version: 1, hostname: 'xn--tst-qla.example.test' },
  });
  if (result.status !== 'ready') throw new Error('Expected a ready request');
  await expect(provider.lookup(result.request)).resolves.toEqual({
    status: 'match',
    checkedAt: 1000,
    expiresAt: 2000,
  });
});

const abortCases = [
  ['user cancellation', undefined, { status: 'cancelled' }],
  [
    'deadline expiry',
    new DOMException('Fixture deadline elapsed', 'TimeoutError'),
    {
      status: 'error',
      reason: 'timeout',
    },
  ],
] as const satisfies readonly (readonly [string, DOMException | undefined, ThreatLookupResponse])[];

it.each(abortCases)(
  'expresses %s as a typed outcome for local adapters',
  async (_, reason, outcome) => {
    const provider: ThreatIntelligenceProvider = {
      availability: 'available',
      lookup: (_, signal) =>
        new Promise<ThreatLookupResponse>((resolve) => {
          if (!signal) {
            resolve({ status: 'no-match', checkedAt: 1000, expiresAt: 2000 });
            return;
          }
          const onAbort = () =>
            resolve(
              signal.reason instanceof DOMException && signal.reason.name === 'TimeoutError'
                ? { status: 'error', reason: 'timeout' }
                : { status: 'cancelled' },
            );
          if (signal.aborted) onAbort();
          else signal.addEventListener('abort', onAbort, { once: true });
        }),
    };
    const result = createThreatLookupRequest('example.test', true);
    if (result.status !== 'ready') throw new Error('Expected a ready request');

    const controller = new AbortController();
    const pending = provider.lookup(result.request, controller.signal);
    controller.abort(reason);
    await expect(pending).resolves.toEqual(outcome);
    await expect(provider.lookup(result.request, controller.signal)).resolves.toEqual(outcome);
  },
);
