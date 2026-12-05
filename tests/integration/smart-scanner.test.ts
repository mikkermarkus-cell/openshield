import { describe, expect, it, vi } from 'vitest';
import { analyzeEmail, analyzeMessage, analyzeSmart, analyzeUrl, limits } from '@openshield/core';

describe('Smart Scanner', () => {
  it.each([
    ['https://calendar.example.test/', 'url', 'standalone-url', 'url'],
    ['calendar.example.test', 'url', 'standalone-url', 'url'],
    ['calendar[.]example[.]test/notice', 'url', 'standalone-url', 'url'],
    ['192.0.2.51', 'url', 'standalone-url', 'url'],
    [
      'From: team@example.test\nSubject: Board games\n\nMeet after lunch.',
      'email',
      'email-headers',
      'email',
    ],
    ['Subject: Details', 'email', 'email-headers', 'email'],
    ['Kohtume raamatukogus kell kuus.', 'message', 'plain-text', 'message'],
    [
      'See the event at https://library.example.test/calendar.',
      'mixed',
      'embedded-links',
      'message',
    ],
    ['This is a contact address: desk@example.test.', 'message', 'plain-text', 'message'],
    ['…', 'ambiguous', 'insufficient-shape', 'message'],
    ['OK', 'ambiguous', 'insufficient-shape', 'message'],
    ['7.25', 'ambiguous', 'insufficient-shape', 'message'],
    ['[abcdef]', 'ambiguous', 'insufficient-shape', 'message'],
    ['[2001:db8::1]', 'url', 'standalone-url', 'url'],
  ])('classifies supplied text in automatic mode: %s', (input, detected, reason, kind) => {
    expect(analyzeSmart(input)).toMatchObject({
      mode: 'auto',
      detected,
      reason,
      assessment: { kind },
    });
  });

  it('uses the existing mode-specific analysis results', () => {
    const message = 'See the event at https://library.example.test/calendar.';
    const email = 'Subject: Book club\n\nSee you on Friday.';
    const url = 'https://example.test/guide';
    expect(analyzeSmart(message).assessment).toEqual(analyzeMessage(message));
    expect(analyzeSmart(email).assessment).toEqual(analyzeEmail(email));
    expect(analyzeSmart(url).assessment).toEqual(analyzeUrl(url));
  });

  it('preserves automatic classification when the user overrides the analyzer', () => {
    expect(analyzeSmart('Read https://example.test/calendar today.', 'url')).toMatchObject({
      mode: 'url',
      detected: 'mixed',
      reason: 'embedded-links',
      assessment: { status: 'invalid', kind: 'url', error: 'invalid-url' },
    });
    expect(analyzeSmart('Subject: Notice\n\nMeeting on Thursday.', 'message')).toMatchObject({
      mode: 'message',
      detected: 'email',
      assessment: { status: 'assessed', kind: 'message' },
    });
  });

  it('distinguishes malformed addresses, incomplete input, and valid text', () => {
    expect(analyzeSmart('https:///example.test')).toMatchObject({
      detected: 'url',
      assessment: { status: 'invalid', error: 'invalid-url' },
    });
    expect(analyzeSmart('   ')).toMatchObject({
      detected: 'ambiguous',
      assessment: { status: 'invalid', error: 'empty' },
    });
    expect(analyzeSmart('OK')).toMatchObject({
      detected: 'ambiguous',
      assessment: { status: 'assessed', outcome: 'insufficient' },
    });
    expect(analyzeSmart('Subject: Board meeting')).toMatchObject({
      detected: 'email',
      assessment: { status: 'assessed', outcome: 'insufficient' },
    });
  });

  it('rejects inputs at the overall and applicable analyzer limits', () => {
    expect(analyzeSmart('x'.repeat(limits.email + 1))).toMatchObject({
      reason: 'input-limit',
      assessment: { status: 'invalid', error: 'too-long' },
    });
    expect(analyzeSmart('Please check ' + 'x'.repeat(limits.message))).toMatchObject({
      detected: 'message',
      assessment: { status: 'invalid', kind: 'message', error: 'too-long' },
    });
    expect(analyzeSmart('https://example.test/' + 'x'.repeat(limits.url), 'url')).toMatchObject({
      detected: 'ambiguous',
      reason: 'input-limit',
      assessment: { status: 'invalid', kind: 'url', error: 'too-long' },
    });
  });

  it('analyzes mixed text without returning or fetching embedded destinations', () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    try {
      const result = analyzeSmart(
        'Please send your verification code. See https://portal.invalid/private-marker.',
      );
      expect(result).toMatchObject({
        detected: 'mixed',
        assessment: {
          status: 'assessed',
          findings: [{ id: 'credentials-request' }],
          urlsChecked: 1,
        },
      });
      expect(JSON.stringify(result)).not.toContain('private-marker');
      expect(JSON.stringify(result)).not.toContain('portal.invalid');
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('context and warnings', () => {
  it.each([
    ['https://services.city.info.example.test/', 'deep-subdomains'],
    ['https://raamatukogu.example.test/sign-in', 'account-language'],
    ['https://tõru.invalid/', 'idn'],
  ])('records standalone link context without scoring a warning: %s', (input, id) => {
    expect(analyzeUrl(input)).toMatchObject({
      status: 'assessed',
      outcome: 'no-indicators',
      score: 0,
      findings: [],
      observations: [{ id }],
    });
  });

  it('keeps contextual signals when another warning is present', () => {
    expect(analyzeUrl('https://a.b.c.pаper.example.test/')).toMatchObject({
      outcome: 'indicators',
      findings: [{ id: 'mixed-script' }, { id: 'idn' }, { id: 'deep-subdomains' }],
    });
  });

  it('recognizes ordinary email formatting as context', () => {
    expect(
      analyzeEmail(
        'Subject: Studio updates\n\n<a href="https://calendar.example.test/">Schedule</a>',
      ),
    ).toMatchObject({
      outcome: 'no-indicators',
      findings: [],
      observations: [{ id: 'html-email' }],
    });
  });

  it.each([
    'Your parcel has been delivered. Open the carrier’s app if you need the receipt.',
    'Pakk jõudis pakiautomaati. Lahtiolekuajad leiad vedaja rakendusest.',
    'Invoice reminder. The usual direct debit is scheduled for Friday.',
    'Teade konto kohta. Vaata eelistusi oma tavapärases rakenduses.',
    'You can buy gift cards at the community desk.',
    'Sa võid osta kinkekaarte kassast.',
  ])('handles routine notifications and optional purchases: %s', (input) => {
    expect(analyzeMessage(input)).toMatchObject({ outcome: 'no-indicators', findings: [] });
  });

  it('retains a warning when a purchase is followed by a request to share the code', () => {
    expect(analyzeMessage('You can buy a gift card. Send me the code.')).toMatchObject({
      findings: [{ id: 'unusual-payment' }],
    });
  });
});
