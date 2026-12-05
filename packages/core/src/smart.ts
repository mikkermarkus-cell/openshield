import type { Assessment, ScanKind } from '@openshield/shared';
import { analyzeEmail, analyzeMessage, analyzeParsedEmail, analyzeUrl } from './analysis.js';
import { parseEmail } from './email.js';
import { inputError } from './input.js';

export type SmartMode = 'auto' | ScanKind;
export type DetectedInput = ScanKind | 'mixed' | 'ambiguous';
export type ClassificationReason =
  | 'standalone-url'
  | 'email-headers'
  | 'embedded-links'
  | 'plain-text'
  | 'insufficient-shape'
  | 'input-limit';

export interface SmartAssessment {
  mode: SmartMode;
  detected: DetectedInput;
  reason: ClassificationReason;
  assessment: Assessment;
}

const analyzers = { url: analyzeUrl, message: analyzeMessage, email: analyzeEmail };
const explicitAddress = /^(?:(?:https?|hxxps?)(?::|\[:\])|[a-z][a-z\d+.-]*:\/\/)/i;
const domain = /^(?:[\p{L}\p{N}-]+(?:[.。．｡]|\[\.\]))+[\p{L}][\p{L}\p{N}-]*[.。．｡]?(?::\d*)?$/iu;
const addressLiteral = /^(?:localhost|(?:\d{1,3}\.){3}\d{1,3}|\[[\da-f.]*:[\da-f:.]*\])(?::\d+)?$/i;
const headerPrefix = /^[a-z][a-z\d-]{0,49}:/i;

function resemblesSingleAddress(text: string): boolean {
  if (/\s/u.test(text)) return false;
  if (explicitAddress.test(text)) return true;
  const authority = text.split(/[/?#]/, 1)[0] ?? '';
  return domain.test(authority) || addressLiteral.test(authority);
}

function automaticAssessment(input: string): Omit<SmartAssessment, 'mode'> {
  const text = input.trim();
  if (resemblesSingleAddress(text)) {
    return { detected: 'url', reason: 'standalone-url', assessment: analyzeUrl(input) };
  }
  if (headerPrefix.test(text)) {
    const email = parseEmail(text);
    if (email.coverage.includes('headers')) {
      return { detected: 'email', reason: 'email-headers', assessment: analyzeParsedEmail(email) };
    }
  }

  const assessment = analyzeMessage(input);
  if (assessment.status === 'assessed') {
    if (assessment.urlsChecked > 0)
      return { detected: 'mixed', reason: 'embedded-links', assessment };
    if (assessment.findings.length === 0) {
      const tokens = text.matchAll(/[\p{L}\p{N}]+/gu);
      if (!/\p{L}/u.test(text) || tokens.next().done || tokens.next().done) {
        return { detected: 'ambiguous', reason: 'insufficient-shape', assessment };
      }
    }
  }
  return { detected: 'message', reason: 'plain-text', assessment };
}

export function analyzeSmart(input: string, mode: SmartMode = 'auto'): SmartAssessment {
  const error = inputError(input, mode === 'auto' ? 'email' : mode);
  if (error) {
    return {
      mode,
      detected: 'ambiguous',
      reason: error === 'too-long' ? 'input-limit' : 'insufficient-shape',
      assessment: { status: 'invalid', kind: mode === 'auto' ? 'message' : mode, error },
    };
  }

  const automatic = automaticAssessment(input);
  let assessment = automatic.assessment;
  if (mode !== 'auto' && mode !== assessment.kind) {
    assessment = analyzers[mode](input);
  } else if (
    mode === 'auto' &&
    automatic.detected === 'ambiguous' &&
    assessment.status === 'assessed'
  ) {
    assessment = { ...assessment, outcome: 'insufficient' };
  }
  return { ...automatic, mode, assessment };
}
