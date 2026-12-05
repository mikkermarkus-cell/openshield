import { ClipboardPaste, FlaskConical, LockKeyhole, ScanLine, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { analyzeEmail, analyzeMessage, analyzeSmart, analyzeUrl, limits } from '@openshield/core';
import type { Assessment, SmartAssessment, SmartMode } from '@openshield/core';
import type { Locale, ScanKind } from '@openshield/shared';
import { copy } from './content';
import { href, toolIcons, toolRoutes } from './navigation';
import { ScanResult } from './scan-result';

const analyzers = { url: analyzeUrl, message: analyzeMessage, email: analyzeEmail };
const modes = ['auto', ...toolRoutes] as const;

export function Scanner({ kind, locale }: { kind?: ScanKind; locale: Locale }) {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<SmartMode>('auto');
  const [scan, setScan] = useState<{
    assessment: Assessment;
    classification?: Omit<SmartAssessment, 'assessment'>;
  }>();
  const [pasteUnavailable, setPasteUnavailable] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const pasteRequest = useRef(0);
  const t = copy[locale];
  const selectedMode = kind ?? mode;
  const tool = selectedMode === 'auto' ? t.smart : t.tools[selectedMode];
  const assessment = scan?.assessment;
  const classification = scan?.classification;
  const limit =
    assessment?.status === 'invalid' && assessment.error === 'too-long'
      ? limits[assessment.kind]
      : limits[selectedMode === 'auto' ? 'email' : selectedMode];
  const overLimit = input.length > limit;
  const error = overLimit
    ? t.errors['too-long']
    : assessment?.status === 'invalid'
      ? t.errors[assessment.error]
      : undefined;
  const number = new Intl.NumberFormat(locale);
  const inputAttributes = {
    id: 'scan-input',
    value: input,
    placeholder: tool.placeholder,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      replaceInput(event.currentTarget.value);
    },
    autoComplete: 'off',
    autoCorrect: 'off',
    autoCapitalize: 'off',
    spellCheck: false,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? 'scan-error scan-count' : 'scan-count',
  };

  function focusInput() {
    (inputRef.current ?? textRef.current)?.focus();
  }

  function replaceInput(value: string) {
    pasteRequest.current++;
    setInput(value);
    setScan(undefined);
    setPasteUnavailable(false);
  }

  async function pasteInput() {
    const request = ++pasteRequest.current;
    setPasteUnavailable(false);
    try {
      const value = await navigator.clipboard.readText();
      if (request !== pasteRequest.current) return;
      replaceInput(value);
    } catch {
      if (request !== pasteRequest.current) return;
      setPasteUnavailable(true);
    }
    focusInput();
  }

  useEffect(() => {
    if (assessment?.status === 'assessed') heading.current?.focus();
  }, [assessment]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pasteRequest.current++;
    setPasteUnavailable(false);
    if (overLimit) {
      focusInput();
      return;
    }
    if (kind) {
      const next = analyzers[kind](input);
      setScan({ assessment: next });
      if (next.status === 'invalid') focusInput();
    } else {
      const { assessment: next, ...classification } = analyzeSmart(input, mode);
      setScan({ assessment: next, classification });
      if (next.status === 'invalid') focusInput();
    }
  }

  return (
    <div className={kind ? 'container inner-page scanner-page' : 'smart-scan'}>
      {kind && (
        <>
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
            <h1>{t.tools[kind].name}</h1>
            <p>{t.tools[kind].intro}</p>
          </header>
        </>
      )}
      <form
        className="scan-form"
        onSubmit={submit}
        aria-labelledby={kind ? undefined : 'smart-heading'}
        noValidate
        autoComplete="off"
      >
        {!kind && (
          <>
            <div className="smart-header">
              <span className="tool-icon">
                <ScanLine size={22} aria-hidden="true" />
              </span>
              <div>
                <h2 id="smart-heading">{t.smart.name}</h2>
                <p>{t.smart.intro}</p>
              </div>
            </div>
            <fieldset className="scan-modes">
              <legend>{t.smart.modeLabel}</legend>
              <div className="mode-options">
                {modes.map((item) => (
                  <label key={item}>
                    <input
                      type="radio"
                      name="scan-mode"
                      value={item}
                      checked={mode === item}
                      onChange={() => {
                        setMode(item);
                        replaceInput(input);
                      }}
                    />
                    <span>{t.smart.modes[item]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </>
        )}
        <div className="form-top">
          <label htmlFor="scan-input">{kind ? t.tools[kind].label : t.smart.label}</label>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              replaceInput(tool.sample);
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
          <textarea
            {...inputAttributes}
            rows={kind === 'email' ? 8 : kind ? 6 : 4}
            inputMode={mode === 'url' ? 'url' : undefined}
            ref={textRef}
          />
        )}
        <div className="form-feedback">
          {error && (
            <p id="scan-error" className="form-error" role="alert">
              {error}
            </p>
          )}
          <span id="scan-count" className={overLimit ? 'count over-limit' : 'count'}>
            {number.format(input.length)} / {number.format(limit)}
          </span>
        </div>
        <div className="form-actions flex flex-wrap items-center gap-2">
          <button type="submit" className="button button-primary">
            <ScanLine size={18} aria-hidden="true" />
            {kind ? t.scan[kind] : t.smart.submit}
          </button>
          <button type="button" className="button button-secondary" onClick={pasteInput}>
            <ClipboardPaste size={17} aria-hidden="true" />
            {t.paste}
          </button>
          <button
            type="button"
            disabled={!input && !assessment}
            className="button button-secondary"
            onClick={() => {
              replaceInput('');
              focusInput();
            }}
          >
            <X size={17} aria-hidden="true" />
            {t.clear}
          </button>
        </div>
        <p className="clipboard-status" role="status" aria-live="polite">
          {pasteUnavailable ? t.pasteUnavailable : ''}
        </p>
        <p className="privacy-note">
          <LockKeyhole size={15} aria-hidden="true" />
          <span>
            {t.privacy} <a href={href('privacy')}>{t.nav.privacy}</a>
          </span>
        </p>
      </form>
      <p className="sr-only" role="status" aria-live="polite">
        {assessment?.status === 'assessed' &&
          classification &&
          t.smart.detectedLabel + '. ' + t.smart.detected[classification.detected]}
      </p>
      {assessment?.status === 'assessed' && (
        <ScanResult
          result={assessment}
          classification={classification}
          locale={locale}
          heading={heading}
        />
      )}
    </div>
  );
}
