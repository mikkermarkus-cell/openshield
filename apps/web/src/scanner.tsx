import { FlaskConical, LockKeyhole, ScanLine, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { analyzeEmail, analyzeMessage, analyzeUrl, limits } from '@openshield/core';
import type { Assessment } from '@openshield/core';
import type { Locale, ScanKind } from '@openshield/shared';
import { copy } from './content';
import { href, toolIcons, toolRoutes } from './navigation';
import { ScanResult } from './scan-result';

const analyzers = { url: analyzeUrl, message: analyzeMessage, email: analyzeEmail };

export function Scanner({ kind, locale }: { kind: ScanKind; locale: Locale }) {
  const [input, setInput] = useState('');
  const [assessment, setAssessment] = useState<Assessment>();
  const inputRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const t = copy[locale];
  const tool = t.tools[kind];
  const overLimit = input.length > limits[kind];
  const error = overLimit
    ? t.errors['too-long']
    : assessment?.status === 'invalid'
      ? t.errors[assessment.error]
      : undefined;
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
        <ScanResult result={assessment} locale={locale} heading={heading} />
      )}
    </div>
  );
}
