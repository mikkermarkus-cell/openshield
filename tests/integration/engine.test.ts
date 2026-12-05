import { expect, it, vi } from 'vitest';
import { analyzeEmail, analyzeMessage, analyzeUrl } from '@openshield/core';
import { actions, findings } from '@openshield/rules';
import { maxEmbeddedUrls } from '@openshield/shared';

it('combines lexical and embedded-link findings once per rule', () => {
  const input =
    'Act now. Act now. See (http://example.test/info), http://example.test/info and http://other.invalid/.';
  const result = analyzeMessage(input);
  expect(result).toEqual(analyzeMessage(input));
  expect(result).toMatchObject({
    urlsChecked: 2,
    score: 2,
    findings: [{ id: 'urgency' }, { id: 'plain-http' }],
    actions: ['verify-independently', 'avoid-link', 'report-message'],
  });
});

it('bounds embedded links and reports omitted distinct candidates', () => {
  const links = Array.from(
    { length: maxEmbeddedUrls + 1 },
    (_, index) => 'https://example.test/' + index,
  );
  expect(analyzeMessage(links.join(' '))).toMatchObject({
    urlsChecked: maxEmbeddedUrls,
    urlLimitReached: true,
  });
  expect(analyzeMessage(links.slice(0, -1).join(' '))).toMatchObject({
    urlsChecked: maxEmbeddedUrls,
    urlLimitReached: false,
  });
});

it('analyzes markup as text and returns no payload or address from email', () => {
  const secret = 'fixture-local-marker';
  const transport = vi.fn(() => {
    throw new Error('Unexpected request');
  });
  vi.stubGlobal('fetch', transport);
  try {
    const result = analyzeEmail(
      'Subject: Example\n\n<a href="http://example.test/' + secret + '">Open</a>',
    );
    expect(result).toMatchObject({
      urlsChecked: 1,
      findings: [{ id: 'html-email' }, { id: 'plain-http' }],
    });
    expect(JSON.stringify(result)).not.toContain(secret);
    expect(JSON.stringify(result)).not.toContain('example.test');
    expect(
      JSON.stringify(analyzeUrl('https://user:' + secret + '@example.test/?q=' + secret)),
    ).not.toContain(secret);
    expect(transport).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});

it('supplies bilingual copy and actions for every weighted rule', () => {
  for (const definition of Object.values(findings)) {
    expect(definition.points).toBeGreaterThan(0);
    expect(definition.actions.length).toBeGreaterThan(0);
    for (const locale of ['en', 'et'] as const) {
      expect(definition.title[locale]).not.toBe('');
      expect(definition.explanation[locale]).not.toBe('');
      for (const action of definition.actions) expect(actions[action][locale]).not.toBe('');
    }
  }
});
