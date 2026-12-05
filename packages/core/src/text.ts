import { messagePatterns, urlPatterns } from '@openshield/rules';
import type { EvidenceSource, FindingId } from '@openshield/shared';
import { addEvidence } from './assessment.js';
import type { Evidence } from './assessment.js';
import { normalizeText } from './input.js';

const requestRules: ReadonlySet<FindingId> = new Set([
  'credentials-request',
  'personal-information',
  'unusual-payment',
]);
const negation =
  /(?:^|[^\p{L}\p{N}])(?:(?:never|do not|don't|should not|must not|won't|will not|ära|mitte kunagi)(?:\s+ask (?:you|anyone) to)?\s+|ei palu (?:sul|teil) kunagi\s+)$/iu;
const markup = /<(?:a|img|table|html|body|form|iframe|script)(?:\s|\/?>)/i;
const requestPatterns = messagePatterns.map(
  ([id, pattern]) =>
    [id, requestRules.has(id) ? new RegExp(pattern.source, pattern.flags + 'g') : pattern] as const,
);

export function collectText(text: string, source: EvidenceSource, evidence: Evidence): void {
  if (urlPatterns.hiddenCharacters.test(text)) addEvidence(evidence, 'hidden-characters', source);
  if (source === 'body' && markup.test(text)) addEvidence(evidence, 'html-email', source);
  const normalized = normalizeText(text);
  for (const [id, pattern] of requestPatterns) {
    if (!pattern.global) {
      if (pattern.test(normalized)) addEvidence(evidence, id, source);
      continue;
    }
    for (const match of normalized.matchAll(pattern)) {
      const prefix = normalized.slice(Math.max(0, match.index - 40), match.index);
      if (!negation.test(prefix)) {
        addEvidence(evidence, id, source);
        break;
      }
    }
  }
}
