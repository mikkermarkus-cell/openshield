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
export { analyzeEmail, analyzeMessage, analyzeUrl } from './analysis.js';
export { analyzeSmart } from './smart.js';
export type { ClassificationReason, DetectedInput, SmartAssessment, SmartMode } from './smart.js';
