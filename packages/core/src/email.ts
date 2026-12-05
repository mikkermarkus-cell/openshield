import { urlPatterns } from '@openshield/rules';
import type { EmailCoverage } from '@openshield/shared';

interface ParsedEmail {
  subject: string;
  body: string;
  replyToMismatch: boolean;
  hiddenHeaderCharacters: boolean;
  coverage: EmailCoverage[];
}

const headerLine = /^([a-z][a-z\d-]{0,49}):[ \t]*(.*)$/i;
const emailHeader =
  /^(?:from|reply-to|subject|to|date|cc|bcc|sender|return-path|received|message-id|mime-version|content-type)$/;
const mailbox = /^(?:[^<>,;]*<([^\s<>]+)>|([^\s<>,;]+))$/u;

function addressDomain(value: string | undefined): string | undefined {
  const match = mailbox.exec(value?.trim() ?? '');
  const address = match?.[1] ?? match?.[2];
  if (!address) return undefined;
  const [local, domain, extra] = address.split('@');
  if (!local || !domain || extra !== undefined || !/^[\p{L}\p{M}\p{N}.-]+$/u.test(domain))
    return undefined;
  try {
    const hostname = new URL('https://' + domain).hostname.replace(/\.$/, '');
    if (
      hostname.includes('.') &&
      hostname.split('.').every((label) => /^[a-z\d](?:[a-z\d-]*[a-z\d])?$/i.test(label))
    )
      return hostname;
  } catch {
    return undefined;
  }
  return undefined;
}

export function parseEmail(text: string): ParsedEmail {
  const lines = text.split(/\r\n|\n|\r/);
  const headers = new Map<string, string>();
  const repeated = new Set<string>();
  let cursor = 0;
  let previous: string | undefined;
  for (; cursor < lines.length; cursor++) {
    const line = lines[cursor] ?? '';
    if (!line.trim()) break;
    if (previous && /^[ \t]/.test(line)) {
      if (!repeated.has(previous)) headers.set(previous, headers.get(previous) + ' ' + line.trim());
      continue;
    }
    const match = headerLine.exec(line);
    if (!match?.[1] || match[2] === undefined) break;
    previous = match[1].toLowerCase();
    if (headers.has(previous)) repeated.add(previous);
    headers.set(previous, repeated.has(previous) ? '' : match[2]);
  }
  if (![...headers.keys()].some((key) => emailHeader.test(key))) {
    return {
      subject: '',
      body: text,
      replyToMismatch: false,
      hiddenHeaderCharacters: false,
      coverage: text.trim() ? ['body'] : [],
    };
  }
  const from = addressDomain(headers.get('from'));
  const replyTo = addressDomain(headers.get('reply-to'));
  const subject = headers.get('subject')?.trim() ?? '';
  const body = lines.slice(cursor).join('\n').trimStart();
  const coverage: EmailCoverage[] = ['headers'];
  if (from) coverage.push('sender');
  if (replyTo) coverage.push('reply-to');
  if (subject) coverage.push('subject');
  if (body) coverage.push('body');
  return {
    subject,
    body,
    coverage,
    hiddenHeaderCharacters: lines
      .slice(0, cursor)
      .some((line) => urlPatterns.hiddenCharacters.test(line)),
    replyToMismatch: Boolean(from && replyTo && from !== replyTo),
  };
}
