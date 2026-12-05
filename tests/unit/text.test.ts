import { describe, expect, it } from 'vitest';
import { analyzeEmail, analyzeMessage, limits } from '@openshield/core';

describe('message signals', () => {
  it('handles normal messages and short educational warnings', () => {
    expect(
      analyzeMessage('Meet at the library at 18:00. Never share your password with anyone.'),
    ).toMatchObject({ risk: 'low', findings: [] });
    expect(analyzeMessage('Ära jaga oma kinnituskoodi. Kohtume täna raamatukogus.')).toMatchObject({
      risk: 'low',
      findings: [],
    });
  });

  it.each([
    'Final warning: Your account will be suspended. Act now and send your verification code.',
    'Viimane hoiatus: sinu konto suletakse. Tegutse kohe ja saada oma kinnituskood.',
  ])('recognizes bilingual requests for credentials and pressure', (input) => {
    expect(analyzeMessage(input)).toMatchObject({
      risk: 'high',
      score: 7,
      findings: [{ id: 'credentials-request' }, { id: 'account-threat' }, { id: 'urgency' }],
      actions: ['verify-independently', 'protect-credentials', 'report-message'],
    });
  });

  it('recognizes unusual payment, rewards, and secrecy', () => {
    expect(analyzeMessage('You have won. Send a gift card. Keep this between us.')).toMatchObject({
      risk: 'high',
      findings: [{ id: 'unusual-payment' }, { id: 'prize' }, { id: 'secrecy' }],
    });
  });

  it('returns structured errors for oversized or blank text', () => {
    expect(analyzeMessage('x'.repeat(limits.message + 1))).toMatchObject({
      status: 'invalid',
      error: 'too-long',
    });
    expect(analyzeEmail('x'.repeat(limits.email + 1))).toMatchObject({
      status: 'invalid',
      error: 'too-long',
    });
    expect(analyzeEmail(' \r\n ')).toMatchObject({ status: 'invalid', error: 'empty' });
  });
});

describe('email signals', () => {
  it('compares folded headers and analyzes the subject and body', () => {
    const input =
      'From: "Accounts" <a@example.test>\r\nReply-To:\r\n <billing@review.invalid>\r\nSubject: Updated bank details\r\n\r\nPay immediately.';
    expect(analyzeEmail(input)).toMatchObject({
      risk: 'high',
      findings: [{ id: 'payment-change' }, { id: 'reply-to-mismatch' }, { id: 'urgency' }],
    });
  });

  it('uses the entire input if no email headers were provided', () => {
    expect(analyzeEmail('Reminder: Bring a book.')).toMatchObject({ risk: 'low' });
    expect(analyzeEmail('Final warning: Act now.')).toMatchObject({
      findings: [{ id: 'urgency' }],
    });
  });

  it('does not treat quoted body lines as headers or compare ambiguous mailboxes', () => {
    expect(
      analyzeEmail('From: a@example.test\nReply-To: a@EXAMPLE.TEST.\n\nFrom: a@other.invalid'),
    ).toMatchObject({ findings: [] });
    expect(
      analyzeEmail(
        'From: a@example.test,b@example.test\nReply-To: a@other.invalid\n\nExample message',
      ),
    ).toMatchObject({ findings: [] });
    expect(analyzeEmail('Hello.\nFrom: a@example.test\nReply-To: a@other.invalid')).toMatchObject({
      findings: [],
    });
  });
});
