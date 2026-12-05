import type { Assessment } from '@openshield/shared';
import { addEvidence, assess } from './assessment.js';
import type { Evidence } from './assessment.js';
import { parseEmail } from './email.js';
import { hasText, inputError } from './input.js';
import { collectLinks } from './links.js';
import { collectText } from './text.js';
import { inspectUrl } from './url.js';

export type {
  ActionId,
  AssessedFinding,
  Assessment,
  EmailCoverage,
  EvidenceSource,
  Finding,
  FindingCategory,
  FindingId,
  FindingSeverity,
  InputError,
  Outcome,
  Risk,
  ScanKind,
  UrlDetails,
} from '@openshield/shared';
export { limits } from '@openshield/shared';

export function analyzeUrl(input: string): Assessment {
  const error = inputError(input, 'url');
  if (error) return { status: 'invalid', kind: 'url', error };
  const inspected = inspectUrl(input.trim());
  if ('error' in inspected) return { status: 'invalid', kind: 'url', error: inspected.error };
  const evidence: Evidence = new Map();
  for (const id of inspected.findings) addEvidence(evidence, id, 'url');
  return assess('url', evidence, {
    urlsChecked: 1,
    urlLimitReached: false,
    sufficient: true,
    url: inspected.details,
  });
}

export function analyzeMessage(input: string): Assessment {
  const error = inputError(input, 'message');
  if (error) return { status: 'invalid', kind: 'message', error };
  const evidence: Evidence = new Map();
  collectText(input, 'message', evidence);
  return assess('message', evidence, {
    ...collectLinks([input], evidence),
    sufficient: hasText(input),
  });
}

export function analyzeEmail(input: string): Assessment {
  const error = inputError(input, 'email');
  if (error) return { status: 'invalid', kind: 'email', error };
  const email = parseEmail(input.trim());
  const evidence: Evidence = new Map();
  collectText(email.subject, 'subject', evidence);
  collectText(email.body, 'body', evidence);
  if (email.replyToMismatch) addEvidence(evidence, 'reply-to-mismatch', 'headers');
  if (email.hiddenHeaderCharacters) addEvidence(evidence, 'hidden-characters', 'headers');
  return assess('email', evidence, {
    ...collectLinks([email.subject, email.body], evidence),
    sufficient: hasText(email.body),
    emailCoverage: email.coverage,
  });
}
