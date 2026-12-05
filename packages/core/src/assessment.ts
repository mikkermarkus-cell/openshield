import { findings } from '@openshield/rules';
import type {
  ActionId,
  Assessment,
  EmailCoverage,
  EvidenceSource,
  FindingId,
  ScanKind,
  UrlDetails,
} from '@openshield/shared';

export type Evidence = Map<FindingId, Set<EvidenceSource>>;

const contextualFeatures: ReadonlySet<FindingId> = new Set([
  'idn',
  'deep-subdomains',
  'account-language',
  'html-email',
]);

export function addEvidence(evidence: Evidence, id: FindingId, source: EvidenceSource): void {
  const sources = evidence.get(id);
  if (sources) sources.add(source);
  else evidence.set(id, new Set([source]));
}

interface Coverage {
  urlsChecked: number;
  urlLimitReached: boolean;
  sufficient: boolean;
  emailCoverage?: EmailCoverage[];
  url?: UrlDetails;
}

export function assess(kind: ScanKind, evidence: Evidence, coverage: Coverage): Assessment {
  const detected = [...evidence]
    .map(([id, sources]) => {
      const { points, category, severity, actions } = findings[id];
      return { id, points, category, severity, actions: [...actions], evidence: [...sources] };
    })
    .sort((a, b) => b.points - a.points);
  const contextualOnly =
    detected.length > 0 && detected.every(({ id }) => contextualFeatures.has(id));
  const matches = contextualOnly ? [] : detected;
  const score = matches.reduce((total, finding) => total + finding.points, 0);
  const actions = new Set<ActionId>(['verify-independently']);
  for (const match of matches) {
    for (const action of match.actions) actions.add(action);
  }
  if (matches.length > 0 && kind !== 'url') actions.add('report-message');
  const risk = score >= 6 ? 'high' : score > 0 ? 'caution' : 'low';
  const hasSubstantialEvidence = matches.some(({ severity }) => severity !== 'contextual');
  const outcome =
    risk === 'high' && hasSubstantialEvidence
      ? 'multiple-indicators'
      : score > 0
        ? 'indicators'
        : coverage.sufficient && !coverage.urlLimitReached
          ? 'no-indicators'
          : 'insufficient';
  return {
    status: 'assessed',
    kind,
    risk,
    outcome,
    score,
    findings: matches,
    ...(contextualOnly ? { observations: detected } : {}),
    actions: [...actions],
    urlsChecked: coverage.urlsChecked,
    urlLimitReached: coverage.urlLimitReached,
    ...(coverage.url ? { url: coverage.url } : {}),
    ...(coverage.emailCoverage ? { emailCoverage: coverage.emailCoverage } : {}),
  };
}
