import { describe, expect, it } from 'vitest';
import { analyzeUrl, limits } from '@openshield/core';

describe('URL syntax', () => {
  it.each([
    ['', 'empty'],
    [' \n\t ', 'empty'],
    ['https:///example.test', 'invalid-url'],
    ['https:/example.test', 'invalid-url'],
    ['//example.test', 'invalid-url'],
    ['https://', 'invalid-url'],
    ['https://a..test/', 'invalid-url'],
    ['https://-test.invalid/', 'invalid-url'],
    ['https://bad_label.invalid/', 'invalid-url'],
    ['https://a.invalid:65536/', 'invalid-url'],
    ['https://[2001:db8::1', 'invalid-url'],
    ['https://example.test/a%zz', 'invalid-url'],
    ['https://example.test\\@other.test', 'invalid-url'],
    ['https://exam\nple.test', 'invalid-url'],
    ['person@example.test', 'invalid-url'],
    ['javascript:0', 'unsupported-scheme'],
    ['file:///example.txt', 'unsupported-scheme'],
    ['https://example.test/' + 'a'.repeat(limits.url), 'too-long'],
  ])('handles malformed input %#', (input, error) => {
    expect(analyzeUrl(input)).toEqual({ status: 'invalid', kind: 'url', error });
  });

  it('assumes HTTPS for a bare hostname and accepts ports', () => {
    expect(analyzeUrl(' Example.TEST:443/a ')).toMatchObject({
      status: 'assessed',
      risk: 'low',
      url: {
        hostname: 'example.test',
        hostKind: 'domain',
        protocol: 'https:',
        inferredScheme: true,
      },
    });
  });

  it.each([
    ['https://[2001:db8::1]:443/', 'ip-host', 'ipv6'],
    ['https://192.0.2.1/', 'ip-host', 'ipv4'],
    ['https://0300.0.2.1/', 'obscured-ip', 'ipv4'],
    ['https://0xc0000201/', 'obscured-ip', 'ipv4'],
  ])('recognizes address notation %#', (input, id, hostKind) => {
    expect(analyzeUrl(input)).toMatchObject({
      status: 'assessed',
      url: { hostKind },
      findings: [{ id }],
    });
  });
});

describe('URL indicators', () => {
  it('makes the actual destination visible when userinfo resembles a domain', () => {
    expect(analyzeUrl('http://example.test@review.invalid/verify-account')).toMatchObject({
      status: 'assessed',
      risk: 'high',
      score: 6,
      url: { hostname: 'review.invalid' },
      findings: [{ id: 'credentials-in-url' }, { id: 'plain-http' }, { id: 'account-language' }],
    });
  });

  it('identifies redirect parameters and encoded executable extensions', () => {
    expect(
      analyzeUrl('https://files.example.test/payload%2eexe?next=https%3A%2F%2Ftarget.invalid'),
    ).toMatchObject({
      findings: [{ id: 'download-extension' }, { id: 'redirect-parameter' }],
    });
  });

  it('distinguishes mixed scripts from a common internationalized name', () => {
    expect(analyzeUrl('https://pаper.invalid/')).toMatchObject({
      findings: [{ id: 'mixed-script' }, { id: 'idn' }],
    });
    expect(analyzeUrl('https://tõru.invalid/')).toMatchObject({
      risk: 'low',
      findings: [],
      observations: [{ id: 'idn' }],
    });
    expect(analyzeUrl('https://xn--tru-ona.invalid/')).toMatchObject({
      findings: [],
      observations: [{ id: 'idn' }],
    });
  });

  it('flags invisible characters and unusually deep hostnames', () => {
    expect(analyzeUrl('https://a.b.c.example.invalid/name%E2%80%AE')).toMatchObject({
      findings: [{ id: 'hidden-characters' }, { id: 'deep-subdomains' }],
    });
  });

  it('does not confuse common file names, unrelated query keys, or domain mentions with indicators', () => {
    expect(
      analyzeUrl('https://example.test/report.pdf?comment=https%3A%2F%2Fother.invalid'),
    ).toMatchObject({
      risk: 'low',
      findings: [],
    });
    expect(analyzeUrl('https://bit.ly.example.invalid/')).toMatchObject({ findings: [] });
  });
});
