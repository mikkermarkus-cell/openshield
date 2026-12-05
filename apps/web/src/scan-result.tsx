import { AlertCircle, CheckCircle2, ClipboardCopy, Info, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import type { RefObject } from 'react';
import type { SmartAssessment } from '@openshield/core';
import { actions, findings } from '@openshield/rules';
import type { Assessment, Locale, Outcome } from '@openshield/shared';
import { copy } from './content';

const summaries = {
  'no-indicators': { Icon: CheckCircle2, className: 'risk-low' },
  indicators: { Icon: TriangleAlert, className: 'risk-caution' },
  'multiple-indicators': { Icon: AlertCircle, className: 'risk-high' },
  insufficient: { Icon: Info, className: '' },
} satisfies Record<Outcome, { Icon: typeof Info; className: string }>;

type Assessed = Extract<Assessment, { status: 'assessed' }>;

export function ScanResult({
  result,
  classification,
  locale,
  heading,
}: {
  result: Assessed;
  classification: Omit<SmartAssessment, 'assessment'> | undefined;
  locale: Locale;
  heading: RefObject<HTMLHeadingElement | null>;
}) {
  const [copyFeedback, setCopyFeedback] = useState<{
    result: Assessed;
    locale: Locale;
    status: 'copied' | 'copyUnavailable';
  }>();
  const t = copy[locale];
  const { Icon, className } = summaries[result.outcome];
  const list = new Intl.ListFormat(locale);
  const limitation =
    classification?.detected === 'ambiguous'
      ? t.result.ambiguousLimits
      : t.limitsOfScan[result.kind];
  const linkLimitation =
    result.kind !== 'url' && result.urlsChecked > 0 ? t.result.embeddedLimits : undefined;
  const detected = classification && t.smart.detected[classification.detected];
  const classificationReason = classification && t.smart.reasons[classification.reason];
  const manualMode =
    classification && classification.mode !== 'auto'
      ? t.smart.modes[classification.mode]
      : undefined;
  const recommendations = result.actions.map((id) => actions[id][locale]);
  const clipboardStatus =
    copyFeedback?.result === result && copyFeedback.locale === locale
      ? copyFeedback.status
      : undefined;

  function privateSummary() {
    return [
      'OpenShield',
      t.outcome[result.outcome],
      t.outcomeText[result.outcome],
      ...(detected && classificationReason
        ? [t.smart.detectedLabel + ' · ' + detected, classificationReason]
        : []),
      ...(manualMode ? [t.smart.modeLabel + ' · ' + manualMode] : []),
      ...(result.findings.length > 0
        ? [t.findings, ...result.findings.map(({ id }) => '• ' + findings[id].title[locale])]
        : []),
      t.actions,
      ...recommendations.map((action) => '• ' + action),
      t.result.limits,
      limitation,
      ...(linkLimitation ? [linkLimitation] : []),
      ...(result.urlLimitReached ? [t.urlLimit] : []),
    ].join('\n');
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(privateSummary());
      setCopyFeedback({ result, locale, status: 'copied' });
    } catch {
      setCopyFeedback({ result, locale, status: 'copyUnavailable' });
    }
  }

  function renderFinding({ id, severity, evidence }: Assessed['findings'][number]) {
    return (
      <li key={id}>
        <strong>{findings[id].title[locale]}</strong>
        <p>{findings[id].explanation[locale]}</p>
        <p className="finding-meta">
          {t.severity[severity]} · {t.evidenceLabel}{' '}
          {list.format(evidence.map((source) => t.evidence[source]))}
        </p>
      </li>
    );
  }

  const hostname = result.url && (
    <div>
      <dt>{t.hostname}</dt>
      <dd>
        <bdi>{result.url.hostname}</bdi>
      </dd>
    </div>
  );
  const technicalFacts = (!result.url || classification || result.emailCoverage) && (
    <dl className="result-details">
      {classification && hostname}
      {!result.url && (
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
  );
  const observations = result.observations;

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
        {classification && (
          <div className="classification">
            <dl className="result-details">
              <div>
                <dt>{t.smart.detectedLabel}</dt>
                <dd>{detected}</dd>
              </div>
              {manualMode && (
                <div>
                  <dt>{t.smart.modeLabel}</dt>
                  <dd>{manualMode}</dd>
                </div>
              )}
            </dl>
            <p>{classificationReason}</p>
          </div>
        )}
        {!classification && hostname && <dl className="result-details">{hostname}</dl>}
        {result.findings.length > 0 && (
          <div>
            <h3>{t.findings}</h3>
            <ul className="findings-list">{result.findings.map(renderFinding)}</ul>
          </div>
        )}
        <div>
          <h3>{t.actions}</h3>
          <ul className="action-list">
            {recommendations.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ul>
        </div>
        <div className="result-limits">
          <h3>{t.result.limits}</h3>
          <p>{limitation}</p>
          {linkLimitation && <p>{linkLimitation}</p>}
          {result.urlLimitReached && <p>{t.urlLimit}</p>}
        </div>
        {(technicalFacts || result.url?.inferredScheme || Boolean(observations?.length)) && (
          <details className="technical-details">
            <summary>{t.result.details}</summary>
            <div className="technical-content">
              {technicalFacts}
              {result.url?.inferredScheme && <p>{t.inferred}</p>}
              {observations && observations.length > 0 && (
                <div>
                  <h3>{t.result.context}</h3>
                  <ul className="findings-list">{observations.map(renderFinding)}</ul>
                </div>
              )}
            </div>
          </details>
        )}
        <div className="copy-result">
          <button type="button" className="button button-secondary" onClick={copySummary}>
            <ClipboardCopy size={17} aria-hidden="true" />
            {t.result.copy}
          </button>
          <p className="clipboard-status" role="status" aria-live="polite">
            {clipboardStatus ? t.result[clipboardStatus] : ''}
          </p>
        </div>
        {clipboardStatus === 'copyUnavailable' && (
          <textarea aria-label={t.result.copy} value={privateSummary()} readOnly rows={5} />
        )}
      </div>
    </section>
  );
}
