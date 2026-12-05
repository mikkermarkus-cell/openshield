import {
  AlertCircle,
  CheckCircle2,
  FlaskConical,
  Info,
  LockKeyhole,
  ScanLine,
  TriangleAlert,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { analyzeEmail, analyzeMessage, analyzeUrl, limits } from '@openshield/core';
import type { Assessment } from '@openshield/core';
import { actions, findings } from '@openshield/rules';
import type { Locale, ScanKind } from '@openshield/shared';
import { copy } from './content';
import { href, toolIcons, toolRoutes } from './navigation';

type Assessed = Extract<Assessment, { status: 'assessed' }>;
const analyzers = { url: analyzeUrl, message: analyzeMessage, email: analyzeEmail };
const riskIcons = { low: CheckCircle2, caution: TriangleAlert, high: AlertCircle };

export function Scanner({ kind, locale }: { kind: ScanKind; locale: Locale }) {
  const [input, setInput] = useState('');
  const [assessment, setAssessment] = useState<Assessment>();
  const inputRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const t = copy[locale];
  const tool = t.tools[kind];
  const error = assessment?.status === 'invalid' ? t.errors[assessment.error] : undefined;
  const overLimit = input.length > limits[kind];
  const limitLabel = new Intl.NumberFormat(locale).format(limits[kind]);
  const inputAttributes = {
    id: 'scan-input',
    value: input,
    placeholder: tool.placeholder,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setInput(event.currentTarget.value);
      setAssessment(undefined);
    },
    autoComplete: 'off',
    autoCorrect: 'off',
    autoCapitalize: 'off',
    spellCheck: false,
    'aria-invalid': Boolean(error || overLimit),
    'aria-describedby': error ? 'scan-error scan-count' : 'scan-count',
  };

  function focusInput() {
    (inputRef.current ?? textRef.current)?.focus();
  }

  useEffect(() => {
    if (assessment?.status === 'assessed') heading.current?.focus();
  }, [assessment]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = analyzers[kind](input);
    setAssessment(next);
    if (next.status === 'invalid') focusInput();
  }

  return (
    <div className="container inner-page scanner-page">
      <nav className="scanner-nav" aria-label={t.toolsHeading}>
        {toolRoutes.map((item) => {
          const Icon = toolIcons[item];
          return (
            <a key={item} href={href(item)} aria-current={item === kind ? 'page' : undefined}>
              <Icon size={17} aria-hidden="true" />
              {t.nav[item]}
            </a>
          );
        })}
      </nav>
      <header className="page-intro">
        <h1>{tool.name}</h1>
        <p>{tool.intro}</p>
      </header>
      <form className="scan-form" onSubmit={submit} noValidate autoComplete="off">
        <div className="form-top">
          <label htmlFor="scan-input">{tool.label}</label>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setInput(tool.sample);
              setAssessment(undefined);
              focusInput();
            }}
          >
            <FlaskConical size={16} aria-hidden="true" />
            {t.sample}
          </button>
        </div>
        {kind === 'url' ? (
          <input {...inputAttributes} type="text" inputMode="url" ref={inputRef} />
        ) : (
          <textarea {...inputAttributes} rows={kind === 'email' ? 8 : 6} ref={textRef} />
        )}
        <div className="form-feedback">
          {error && (
            <p id="scan-error" className="form-error" role="alert">
              {error}
            </p>
          )}
          <span id="scan-count" className={overLimit ? 'count over-limit' : 'count'}>
            {new Intl.NumberFormat(locale).format(input.length)} / {limitLabel}
          </span>
        </div>
        <div className="form-actions flex flex-wrap items-center gap-3">
          <button type="submit" className="button button-primary">
            <ScanLine size={18} aria-hidden="true" />
            {t.scan[kind]}
          </button>
          <button
            type="button"
            disabled={!input && !assessment}
            className="button button-secondary"
            onClick={() => {
              setInput('');
              setAssessment(undefined);
              focusInput();
            }}
          >
            <X size={17} aria-hidden="true" />
            {t.clear}
          </button>
        </div>
        <p className="privacy-note">
          <LockKeyhole size={15} aria-hidden="true" />
          <span>
            {t.privacy} <a href={href('privacy')}>{t.nav.privacy}</a>
          </span>
        </p>
      </form>
      {assessment?.status === 'assessed' && (
        <Result result={assessment} locale={locale} heading={heading} />
      )}
    </div>
  );
}

function Result({
  result,
  locale,
  heading,
}: {
  result: Assessed;
  locale: Locale;
  heading: React.RefObject<HTMLHeadingElement | null>;
}) {
  const t = copy[locale];
  const Icon = riskIcons[result.risk];
  return (
    <section className="result" aria-labelledby="result-heading">
      <div className={'result-summary risk-' + result.risk}>
        <Icon size={25} aria-hidden="true" />
        <div>
          <h2 id="result-heading" ref={heading} tabIndex={-1}>
            {t.risk[result.risk]}
          </h2>
          <p>{t.riskText[result.risk]}</p>
        </div>
      </div>
      <div className="result-body">
        {result.url ? (
          <dl className="result-details">
            <dt>{t.hostname}</dt>
            <dd>
              <bdi>{result.url.hostname}</bdi>
            </dd>
          </dl>
        ) : (
          <dl className="result-details">
            <dt>{t.urlCount}</dt>
            <dd>{result.urlsChecked}</dd>
          </dl>
        )}
        {result.url?.inferredScheme && <p className="result-note">{t.inferred}</p>}
        {result.urlLimitReached && <p className="result-note">{t.urlLimit}</p>}
        {result.findings.length > 0 && (
          <>
            <h3>{t.findings}</h3>
            <ul className="findings-list">
              {result.findings.map(({ id }) => (
                <li key={id}>
                  <strong>{findings[id].title[locale]}</strong>
                  <p>{findings[id].explanation[locale]}</p>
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
          {t.estimate}
        </p>
      </div>
    </section>
  );
}
