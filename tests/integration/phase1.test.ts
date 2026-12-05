import { expect, it } from 'vitest';
import { analyzeEmail, analyzeMessage, analyzeUrl } from '@openshield/core';

it.each(['hxxp[:]//example[.]test/notice', 'example[.]test:8443/path'])(
  'inspects defanged URL syntax as text: %s',
  (input) => {
    expect(analyzeUrl(input)).toMatchObject({
      outcome: 'indicators',
      url: { hostname: 'example.test' },
      findings: expect.arrayContaining([
        expect.objectContaining({ id: 'defanged-url', evidence: ['url'] }),
      ]),
    });
  },
);

it('recognizes nonstandard hostname separators without copying the input', () => {
  expect(analyzeUrl('https://archive．example.test/')).toMatchObject({
    url: { hostname: 'archive.example.test' },
    findings: expect.arrayContaining([expect.objectContaining({ id: 'hostname-formatting' })]),
  });
});

it.each([
  ['Please send me a photograph of your passport.', 'personal-information'],
  ['Palun saada passikoopia.', 'personal-information'],
  ['Paki kohaletoimetamine ebaõnnestus. Tasu pakitasu.', 'unusual-payment'],
  ['To release your parcel, update your delivery address.', 'delivery-verification'],
  ['To keep access, verify your account.', 'account-verification'],
  ['I’m your manager. Wire the money to our supplier.', 'impersonation-payment'],
  ['Olen sinu juht. Tee ülekanne tarnijale.', 'impersonation-payment'],
])('recognizes context in %s', (input, id) => {
  expect(analyzeMessage(input)).toMatchObject({
    findings: expect.arrayContaining([expect.objectContaining({ id, evidence: ['message'] })]),
  });
});

it.each([
  'Please do not send me a photograph of your passport.',
  'Ära saada passikoopiat.',
  'Your parcel is ready to collect at the library.',
  'Olen sinu juht. Kohtume homme.',
  'You won our chess game yesterday.',
  'You have won the chess final. Congratulations on a great game.',
  'Oled võitnud kohaliku maleturniiri. Palju õnne!',
  'We will never ask you to send your passport by chat.',
  'Me ei palu sul kunagi saata passikoopiat e-postiga.',
])('avoids a warning for ordinary or protective language: %s', (input) => {
  expect(analyzeMessage(input)).toMatchObject({ outcome: 'no-indicators', findings: [] });
});

it.each([
  'Congratulations! You have won the raffle. Pay a processing fee to collect your prize.',
  'Oled võitnud loosimisel. Tasu auhinna kättesaamiseks teenustasu.',
])('combines a prize claim with a fee request: %s', (input) => {
  expect(analyzeMessage(input)).toMatchObject({
    findings: expect.arrayContaining([
      expect.objectContaining({ id: 'prize' }),
      expect.objectContaining({ id: 'unusual-payment' }),
    ]),
  });
});

it('records visible-link mismatch without exposing either destination', () => {
  const result = analyzeEmail(
    'From: office@example.test\nSubject: Notice\n\n<a href="https://review.invalid/path">https://office.example.test</a>',
  );
  expect(result).toMatchObject({
    urlsChecked: 1,
    emailCoverage: ['headers', 'sender', 'subject', 'body'],
    findings: expect.arrayContaining([
      expect.objectContaining({ id: 'link-text-mismatch', evidence: ['embedded-link'] }),
    ]),
  });
  expect(JSON.stringify(result)).not.toMatch(/review\.invalid|office\.example/);
});

it('checks the displayed and actual host for Markdown links', () => {
  expect(analyzeMessage('[www.books.example.test](https://other.invalid)')).toMatchObject({
    urlsChecked: 1,
    findings: [expect.objectContaining({ id: 'link-text-mismatch', evidence: ['embedded-link'] })],
  });
  expect(analyzeMessage('[www.books.example.test](https://www.books.example.test)')).toMatchObject({
    urlsChecked: 1,
    findings: [],
  });
});

it('reads the actual href instead of href-like text inside another attribute', () => {
  const input = `<a title='Text href="https://archive.example.test"' href="http://example.test/reference.js">Read guide</a>`;
  expect(analyzeMessage(input)).toMatchObject({
    urlsChecked: 1,
    findings: [{ id: 'download-extension' }, { id: 'plain-http' }],
  });
});

it('keeps low-weight observations out of the strongest outcome', () => {
  const input = 'Subject: Act now\n\n<a href="http://a.b.c.tõru.test/login">Open the note</a>';
  expect(analyzeEmail(input)).toMatchObject({ risk: 'high', outcome: 'indicators', score: 6 });
});

it('deduplicates evidence within a section while keeping distinct sections', () => {
  expect(analyzeEmail('Subject: Act now\n\nAct now. Act now.')).toMatchObject({
    score: 1,
    findings: [{ id: 'urgency', evidence: ['subject', 'body'], category: 'pressure' }],
  });
});

it('distinguishes content gaps from completed assessments without changing validation errors', () => {
  expect(analyzeEmail('From: mailbox@example.test')).toMatchObject({
    outcome: 'insufficient',
    emailCoverage: ['headers', 'sender'],
  });
  expect(analyzeEmail('Subject: Workshop notes')).toMatchObject({ outcome: 'insufficient' });
  expect(analyzeEmail('From: a@example.test\nReply-To: b@example.invalid')).toMatchObject({
    outcome: 'indicators',
  });
  expect(analyzeMessage('…')).toMatchObject({ outcome: 'insufficient' });
  expect(analyzeUrl('https:///example.test')).toMatchObject({
    status: 'invalid',
    error: 'invalid-url',
  });
  expect(
    analyzeMessage('Final warning. Your account will be locked. Send your verification code.'),
  ).toMatchObject({
    outcome: 'multiple-indicators',
  });
});

it('does not compare repeated address headers even when a duplicate is folded', () => {
  expect(
    analyzeEmail(
      'From: a@example.test\nFrom:\n b@other.invalid\nReply-To: c@example.test\n\nHello.',
    ),
  ).toMatchObject({ findings: [], emailCoverage: ['headers', 'reply-to', 'body'] });
});
