import { findings, messagePatterns, urlPatterns } from '@openshield/rules';
import { limits, maxEmbeddedUrls } from '@openshield/shared';
import type {
  ActionId,
  Assessment,
  FindingId,
  InputError,
  ScanKind,
  UrlDetails,
} from '@openshield/shared';
import { parseEmail } from './email.js';
import { inspectUrl } from './url.js';

export type {
  ActionId,
  Assessment,
  Finding,
  FindingId,
  InputError,
  Risk,
  ScanKind,
  UrlDetails,
} from '@openshield/shared';
export { limits } from '@openshield/shared';

function inputError(input: string, kind: ScanKind): InputError | undefined {
  if (input.length > limits[kind]) return 'too-long';
  if (!input.trim()) return 'empty';
  return undefined;
}

function result(
  kind: ScanKind,
  ids: ReadonlySet<FindingId>,
  urlsChecked: number,
  urlLimitReached = false,
  url?: UrlDetails,
): Assessment {
  const matches = [...ids]
    .map((id) => ({ id, points: findings[id].points, actions: [...findings[id].actions] }))
    .sort((a, b) => b.points - a.points);
  const score = matches.reduce((total, finding) => total + finding.points, 0);
  const actions = new Set<ActionId>(['verify-independently']);
  for (const finding of matches) {
    for (const action of finding.actions) actions.add(action);
  }
  // With no visible indicators, the link or sender still warrants independent verification.
  if (matches.length > 0 && kind !== 'url') actions.add('report-message');
  return {
    status: 'assessed',
    kind,
    risk: score >= 6 ? 'high' : score > 0 ? 'caution' : 'low',
    score,
    findings: matches,
    actions: [...actions],
    urlsChecked,
    urlLimitReached,
    ...(url ? { url } : {}),
  };
}

export function analyzeUrl(input: string): Assessment {
  const error = inputError(input, 'url');
  if (error) return { status: 'invalid', kind: 'url', error };
  const inspected = inspectUrl(input.trim());
  if ('error' in inspected) return { status: 'invalid', kind: 'url', error: inspected.error };
  return result('url', new Set(inspected.findings), 1, false, inspected.details);
}

function collectUrlFindings(text: string, ids: Set<FindingId>) {
  const seen = new Set<string>();
  const embedded = /\b(?:https?:\/\/|www\.)[^\s<>"'\u2018\u2019\u201c\u201d`]+/giu;
  for (const match of text.matchAll(embedded)) {
    const candidate = match[0].replace(/[.,;:!?]+$/, '');
    let trimmed = candidate;
    for (const [opening, closing] of [
      ['(', ')'],
      ['[', ']'],
    ] as const) {
      const extras = trimmed.split(closing).length - trimmed.split(opening).length;
      if (extras > 0) {
        let count = 0;
        while (count < extras && trimmed.endsWith(closing)) {
          trimmed = trimmed.slice(0, -1);
          count++;
        }
      }
    }
    if (trimmed.length > limits.url) continue;
    const inspected = inspectUrl(trimmed);
    if ('error' in inspected) continue;
    if (!seen.has(inspected.key) && seen.size >= maxEmbeddedUrls) {
      return { urlsChecked: seen.size, urlLimitReached: true };
    }
    seen.add(inspected.key);
    for (const id of inspected.findings) ids.add(id);
  }
  return { urlsChecked: seen.size, urlLimitReached: false };
}

function analyzeText(input: string, kind: 'message' | 'email'): Assessment {
  const error = inputError(input, kind);
  if (error) return { status: 'invalid', kind, error };

  const ids = new Set<FindingId>();
  const email = kind === 'email' ? parseEmail(input.trim()) : undefined;
  const text = email ? [email.subject, email.body].join('\n') : input;
  const normalized = text.normalize('NFKC').replaceAll('\u2019', "'");
  if (urlPatterns.hiddenCharacters.test(input)) ids.add('hidden-characters');
  for (const [id, pattern] of messagePatterns) {
    if (id !== 'credentials-request' && id !== 'unusual-payment') {
      if (pattern.test(normalized)) ids.add(id);
      continue;
    }
    const matches = normalized.matchAll(new RegExp(pattern.source, pattern.flags + 'g'));
    for (const match of matches) {
      const prefix = normalized.slice(Math.max(0, match.index - 40), match.index);
      if (
        !/(?:^|[^\p{L}\p{N}])(?:never|do not|don't|should not|must not|won't|will not|ära|mitte kunagi)\s+$/iu.test(
          prefix,
        )
      ) {
        ids.add(id);
        break;
      }
    }
  }
  if (email?.replyToMismatch) ids.add('reply-to-mismatch');
  if (email && /<(?:a|img|table|html|body|form|iframe|script)(?:\s|\/?>)/i.test(email.body))
    ids.add('html-email');
  const { urlsChecked, urlLimitReached } = collectUrlFindings(text, ids);
  return result(kind, ids, urlsChecked, urlLimitReached);
}

export function analyzeMessage(input: string): Assessment {
  return analyzeText(input, 'message');
}

export function analyzeEmail(input: string): Assessment {
  return analyzeText(input, 'email');
}
