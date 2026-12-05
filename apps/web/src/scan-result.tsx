import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import type { RefObject } from 'react';
import { actions, findings } from '@openshield/rules';
import type { Assessment, Locale, Outcome } from '@openshield/shared';
import { copy } from './content';

const summaries = {
  'no-indicators': { Icon: CheckCircle2, className: 'risk-low' },
  indicators: { Icon: TriangleAlert, className: 'risk-caution' },
  'multiple-indicators': { Icon: AlertCircle, className: 'risk-high' },
  insufficient: { Icon: Info, className: '' },
} satisfies Record<Outcome, { Icon: typeof Info; className: string }>;

export function ScanResult({
  result,
  locale,
  heading,
}: {
  result: Extract<Assessment, { status: 'assessed' }>;
  locale: Locale;
  heading: RefObject<HTMLHeadingElement | null>;
}) {
  const t = copy[locale];
  const { Icon, className } = summaries[result.outcome];
  const list = new Intl.ListFormat(locale);
  return (
    <section className="result" aria-labelledby="result-heading">
      <div className={`result-summary ${className}`}>
        <Icon size={25} aria-hidden="true" />
        <div>
          <h2 id="result-heading" ref={heading} tabIndex={-1}>
            {t.outcome[result.outcome]}
          </h2>
          <p>{t.outcomeText[result.outcome]}</p>
        </div>
      </div>
      <div className="result-body">
        <dl className="result-details">
          {result.url ? (
            <div>
              <dt>{t.hostname}</dt>
              <dd>
                <bdi>{result.url.hostname}</bdi>
              </dd>
            </div>
          ) : (
            <div>
              <dt>{t.urlCount}</dt>
              <dd>{result.urlsChecked}</dd>
            </div>
          )}
          {result.emailCoverage && (
            <div>
              <dt>{t.emailCoverageLabel}</dt>
              <dd>
                {list.format(result.emailCoverage.map((field) => t.emailCoverage[field])) ||
                  t.emailCoverageMissing}
              </dd>
            </div>
          )}
        </dl>
        {result.url?.inferredScheme && <p className="result-note">{t.inferred}</p>}
        {result.urlLimitReached && <p className="result-note">{t.urlLimit}</p>}
        {result.findings.length > 0 && (
          <>
            <h3>{t.findings}</h3>
            <ul className="findings-list">
              {result.findings.map(({ id, severity, evidence }) => (
                <li key={id}>
                  <strong>{findings[id].title[locale]}</strong>
                  <p>{findings[id].explanation[locale]}</p>
                  <p className="result-note">
                    {t.severity[severity]} · {t.evidenceLabel}{' '}
                    {list.format(evidence.map((source) => t.evidence[source]))}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
        <h3>{t.actions}</h3>
        <ul className="action-list">
          {result.actions.map((id) => (
            <li key={id}>{actions[id][locale]}</li>
          ))}
        </ul>
        <p className="privacy-note">
          <Info size={16} aria-hidden="true" />
          {t.limitsOfScan[result.kind]}
        </p>
      </div>
    </section>
  );
}
