export type Locale = 'en' | 'et';
export type ScanKind = 'url' | 'message' | 'email';
export type Risk = 'low' | 'caution' | 'high';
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
  | 'urgency'
  | 'credentials-request'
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
      score: number;
      findings: readonly Finding[];
      actions: readonly ActionId[];
      urlsChecked: number;
      urlLimitReached: boolean;
      url?: UrlDetails;
    };

export const limits = { url: 4096, message: 20000, email: 30000 } as const;
export const maxEmbeddedUrls = 12;
