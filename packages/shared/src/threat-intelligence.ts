declare const hostnameBrand: unique symbol;
type LookupHostname = string & { readonly [hostnameBrand]: true };

export interface ThreatLookupRequest {
  readonly version: 1;
  readonly hostname: LookupHostname;
}

export type ThreatLookupResponse =
  | { status: 'match' | 'no-match'; checkedAt: number; expiresAt: number }
  | { status: 'unavailable'; reason: 'disabled' | 'not-configured' | 'unsupported-hostname' }
  | { status: 'rate-limited'; retryAfterSeconds: number }
  | { status: 'cancelled' }
  | { status: 'error'; reason: 'timeout' | 'provider-failure' | 'invalid-response' };

export interface ThreatIntelligenceProvider {
  readonly availability: 'available' | 'disabled' | 'not-configured';
  /** Adapters honor caller cancellation and distinguish it from deadline expiry. */
  lookup(request: ThreatLookupRequest, signal?: AbortSignal): Promise<ThreatLookupResponse>;
}

type ThreatLookupPreparation =
  | { status: 'ready'; request: ThreatLookupRequest }
  | { status: 'rejected'; reason: 'consent-required' | 'invalid-hostname' };

const dnsLabel = /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/;
const localHostname = /(?:\.(?:localhost|local|internal|lan)|(?:^|\.)home\.arpa)$/;

/** Builds an opt-in lookup payload. This function performs no lookup. */
export function createThreatLookupRequest(
  hostname: string,
  consent: boolean,
): ThreatLookupPreparation {
  if (consent !== true) return { status: 'rejected', reason: 'consent-required' };
  if (typeof hostname !== 'string' || hostname.length > 254 || /[^a-z\d.-]/i.test(hostname)) {
    return { status: 'rejected', reason: 'invalid-hostname' };
  }
  const canonical = hostname.toLowerCase().replace(/\.$/, '');
  const labels = canonical.split('.');
  if (
    canonical.length > 253 ||
    labels.length < 2 ||
    labels.some((label) => !dnsLabel.test(label)) ||
    localHostname.test(canonical)
  ) {
    return { status: 'rejected', reason: 'invalid-hostname' };
  }
  try {
    if (
      /^\d+$/.test(labels.at(-1) ?? '') ||
      new URL('https://' + canonical).hostname !== canonical
    ) {
      return { status: 'rejected', reason: 'invalid-hostname' };
    }
  } catch {
    return { status: 'rejected', reason: 'invalid-hostname' };
  }
  return { status: 'ready', request: { version: 1, hostname: canonical as LookupHostname } };
}
