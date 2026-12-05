import { shortenerHosts, urlPatterns } from '@openshield/rules';
import type { FindingId, InputError, UrlDetails } from '@openshield/shared';

type InspectedUrl =
  { error: InputError } | { details: UrlDetails; findings: FindingId[]; key: string };

const schemePattern = /^([a-z][a-z\d+.-]*):/i;
const ipv4Pattern = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const dnsLabel = /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i;
const nonAscii = /\P{ASCII}/u;
const scripts = [/\p{Script=Latin}/u, /\p{Script=Cyrillic}/u, /\p{Script=Greek}/u];
const invalidCharacter = /[\s\p{Cc}]/u;

function decoded(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function inspectUrl(input: string): InspectedUrl {
  const scheme = schemePattern.exec(input)?.[1]?.toLowerCase();
  const bareHostPort = /^(?:localhost|[^:/?#]+\.[^:/?#]+):\d+(?=[/?#]|$)/i.test(input);
  const explicitScheme = Boolean(scheme && !bareHostPort);
  if (explicitScheme && scheme !== 'http' && scheme !== 'https') {
    return { error: 'unsupported-scheme' };
  }

  const webPrefix = /^https?:\/\//i;
  if (
    (explicitScheme && !webPrefix.test(input)) ||
    invalidCharacter.test(input) ||
    input.includes('\\') ||
    /%(?![0-9a-f]{2})/i.test(input)
  ) {
    return { error: 'invalid-url' };
  }
  const authority = input.replace(webPrefix, '').split(/[/?#]/, 1)[0] ?? '';
  const rawHost = authority.slice(authority.lastIndexOf('@') + 1);
  if (!rawHost || (!explicitScheme && authority.includes('@'))) {
    return { error: 'invalid-url' };
  }

  let parsed: URL;
  try {
    parsed = new URL(explicitScheme ? input : 'https://' + input);
  } catch {
    return { error: 'invalid-url' };
  }

  const hostname = parsed.hostname.replace(/\.$/, '');
  const labels = hostname.split('.');
  const hostKind: UrlDetails['hostKind'] = hostname.startsWith('[')
    ? 'ipv6'
    : ipv4Pattern.test(hostname)
      ? 'ipv4'
      : hostname === 'localhost'
        ? 'local'
        : 'domain';
  if (
    hostKind === 'domain' &&
    (labels.length < 2 || hostname.length > 253 || !labels.every((label) => dnsLabel.test(label)))
  ) {
    return { error: 'invalid-url' };
  }

  const ids: FindingId[] = [];
  const protocol = parsed.protocol === 'http:' ? 'http:' : 'https:';
  const originalHost = decoded(rawHost.replace(/:\d*$/, '')).replace(/[。．｡]/gu, '.');
  const endTrimmedHost = originalHost.replace(/\.$/, '');
  if (authority.includes('@')) ids.push('credentials-in-url');
  if (protocol === 'http:') ids.push('plain-http');
  if (hostKind === 'ipv4' || hostKind === 'ipv6') {
    ids.push(hostKind === 'ipv4' && endTrimmedHost !== hostname ? 'obscured-ip' : 'ip-host');
  }
  if (labels.some((label) => label.startsWith('xn--')) || nonAscii.test(originalHost))
    ids.push('idn');
  if (
    originalHost
      .split('.')
      .some((label) => scripts.filter((script) => script.test(label)).length > 1)
  ) {
    ids.push('mixed-script');
  }
  if (urlPatterns.hiddenCharacters.test(decoded(input))) ids.push('hidden-characters');
  if (hostKind === 'domain' && labels.length >= 5) ids.push('deep-subdomains');
  if (shortenerHosts.has(hostname)) ids.push('shortener');
  for (const [key, value] of parsed.searchParams) {
    if (urlPatterns.redirectKey.test(key) && /^(?:https?:)?\/\//i.test(value.trim())) {
      ids.push('redirect-parameter');
      break;
    }
  }
  const path = decoded(parsed.pathname);
  const lastSegment = path.split('/').filter(Boolean).at(-1) ?? '';
  if (urlPatterns.executable.test(lastSegment)) ids.push('download-extension');
  if (urlPatterns.accountWords.test(hostname + path)) ids.push('account-language');

  return {
    details: { hostname, protocol, hostKind, inferredScheme: !explicitScheme },
    findings: ids,
    key: parsed.href,
  };
}
