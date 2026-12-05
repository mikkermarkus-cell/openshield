export type Locale = 'en' | 'et';
export type ScanKind = 'url' | 'message' | 'email';
export type Risk = 'low' | 'caution' | 'high';
export type Outcome = 'no-indicators' | 'indicators' | 'multiple-indicators' | 'insufficient';
export type FindingCategory =
  'address' | 'identity' | 'pressure' | 'information' | 'payment' | 'content';
export type FindingSeverity = 'contextual' | 'moderate' | 'strong';
export type EvidenceSource = 'url' | 'message' | 'subject' | 'body' | 'headers' | 'embedded-link';
export type EmailCoverage = 'headers' | 'sender' | 'reply-to' | 'subject' | 'body';
export type InputError = 'empty' | 'too-long' | 'invalid-url' | 'unsupported-scheme';

export type FindingId =
  | 'credentials-in-url'
  | 'plain-http'
  | 'ip-host'
  | 'obscured-ip'
  | 'idn'
  | 'mixed-script'
  | 'hidden-characters'
  | 'deep-subdomains'
  | 'shortener'
  | 'redirect-parameter'
  | 'download-extension'
  | 'account-language'
  | 'defanged-url'
  | 'hostname-formatting'
  | 'link-text-mismatch'
  | 'urgency'
  | 'credentials-request'
  | 'personal-information'
  | 'account-verification'
  | 'delivery-verification'
  | 'impersonation-payment'
  | 'unusual-payment'
  | 'prize'
  | 'secrecy'
  | 'account-threat'
  | 'payment-change'
  | 'reply-to-mismatch'
  | 'html-email';

export type ActionId =
  | 'verify-independently'
  | 'avoid-link'
  | 'protect-credentials'
  | 'confirm-payment'
  | 'report-message';

export interface Finding {
  id: FindingId;
  points: number;
  actions: readonly ActionId[];
}

export interface AssessedFinding extends Finding {
  category: FindingCategory;
  severity: FindingSeverity;
  evidence: readonly EvidenceSource[];
}

export interface UrlDetails {
  hostname: string;
  protocol: 'http:' | 'https:';
  hostKind: 'domain' | 'ipv4' | 'ipv6' | 'local';
  inferredScheme: boolean;
}

export type Assessment =
  | { status: 'invalid'; kind: ScanKind; error: InputError }
  | {
      status: 'assessed';
      kind: ScanKind;
      risk: Risk;
      outcome: Outcome;
      score: number;
      findings: readonly AssessedFinding[];
      observations?: readonly AssessedFinding[];
      actions: readonly ActionId[];
      urlsChecked: number;
      urlLimitReached: boolean;
      url?: UrlDetails;
      emailCoverage?: readonly EmailCoverage[];
    };

export const limits = { url: 4096, message: 20000, email: 30000 } as const;
export const maxEmbeddedUrls = 12;

export { createThreatLookupRequest } from './threat-intelligence.js';
export type {
  ThreatIntelligenceProvider,
  ThreatLookupRequest,
  ThreatLookupResponse,
} from './threat-intelligence.js';
