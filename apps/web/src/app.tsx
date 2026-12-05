import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  Check,
  Code2,
  ExternalLink,
  Github,
  Globe2,
  Link2,
  LockKeyhole,
  Mail,
  Menu,
  MessageSquareText,
  Moon,
  ScanLine,
  Shield,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Locale, ScanKind } from '@openshield/shared';
import { copy, repository } from './content';
import type { Route } from './content';
import { href, toolIcons, toolRoutes } from './navigation';
import { Scanner } from './scanner';

type Theme = 'dark' | 'light';
const routeList = [...toolRoutes, 'guide', 'privacy', 'about', 'docs'] as const;
const navigation = ['home', 'url', 'guide', 'docs'] as const;
function readRoute(): Route {
  const hash = location.hash;
  if (!hash || hash === '#/') return 'home';
  return routeList.find((route) => href(route) === hash) ?? 'missing';
}

function isTool(route: Route): route is ScanKind {
  return route === 'url' || route === 'message' || route === 'email';
}

function readPreference(key: string) {
  try {
    return localStorage.getItem('openshield.' + key);
  } catch {
    return null;
  }
}

function savePreference(key: string, value: string) {
  try {
    localStorage.setItem('openshield.' + key, value);
  } catch {
    // A blocked preferences store does not affect the scanner.
  }
}

export function App() {
  const [route, setRoute] = useState(readRoute);
  const [locale, setLocale] = useState<Locale>(() =>
    readPreference('language') === 'et' ? 'et' : 'en',
  );
  const [theme, setTheme] = useState<Theme>(() =>
    readPreference('theme') === 'light' ? 'light' : 'dark',
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const main = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const focusOnNavigate = useRef(false);
  const t = copy[locale];

  useEffect(() => {
    function onNavigate() {
      focusOnNavigate.current = true;
      setRoute(readRoute());
      setMenuOpen(false);
    }
    window.addEventListener('hashchange', onNavigate);
    return () => window.removeEventListener('hashchange', onNavigate);
  }, []);

  useEffect(() => {
    document.title =
      route === 'home' ? 'OpenShield — ' + t.hero.label : t.nav[route] + ' | OpenShield';
    if (focusOnNavigate.current) {
      main.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      focusOnNavigate.current = false;
    }
  }, [route, t]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#080f1c' : '#f6f9fc');
  }, [locale, theme]);

  return (
    <div className="app-shell">
      <a
        className="skip"
        href="#main"
        tabIndex={0}
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        {t.skip}
      </a>
      <header
        className="site-header"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && menuOpen) {
            setMenuOpen(false);
            menuButton.current?.focus();
          }
        }}
      >
        <div className="container header-inner">
          <Brand />
          <nav
            id="primary-nav"
            aria-label={t.menu}
            className={menuOpen ? 'primary-nav is-open' : 'primary-nav'}
          >
            {navigation.map((item) => {
              const active = item === route || (item === 'url' && isTool(route));
              const label =
                item === 'url' ? (locale === 'en' ? 'Scanners' : 'Tööriistad') : t.nav[item];
              return (
                <a
                  key={item}
                  href={href(item)}
                  aria-current={item === route ? 'page' : active ? 'location' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {label}
                </a>
              );
            })}
          </nav>
          <div className="header-controls">
            <button
              type="button"
              className="icon-btn locale-btn"
              aria-label={locale.toUpperCase() + ' · ' + t.switchLanguage}
              onClick={() => {
                const next = locale === 'en' ? 'et' : 'en';
                setLocale(next);
                savePreference('language', next);
              }}
            >
              <Globe2 size={16} aria-hidden="true" />
              {locale.toUpperCase()}
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label={theme === 'dark' ? t.light : t.dark}
              onClick={() => {
                const next = theme === 'dark' ? 'light' : 'dark';
                setTheme(next);
                savePreference('theme', next);
              }}
            >
              {theme === 'dark' ? (
                <Sun size={18} aria-hidden="true" />
              ) : (
                <Moon size={18} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              ref={menuButton}
              className="icon-btn menu-btn"
              aria-label={t.menu}
              aria-expanded={menuOpen}
              aria-controls="primary-nav"
              onClick={(event) => {
                event.currentTarget.focus();
                setMenuOpen(!menuOpen);
              }}
            >
              {menuOpen ? (
                <X size={20} aria-hidden="true" />
              ) : (
                <Menu size={20} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        {route === 'home' && <Home locale={locale} />}
        {isTool(route) && <Scanner key={route} kind={route} locale={locale} />}
        {route !== 'home' && !isTool(route) && <Information route={route} locale={locale} />}
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <Brand />
            <p>{t.footer}</p>
          </div>
          <nav className="footer-links" aria-label={locale === 'en' ? 'Footer' : 'Jalus'}>
            {(['privacy', 'about', 'docs'] as const).map((item) => (
              <a key={item} href={href(item)} aria-current={route === item ? 'page' : undefined}>
                {t.nav[item]}
              </a>
            ))}
            <a href={repository}>
              <Github size={16} aria-hidden="true" />
              {t.source}
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function Brand() {
  return (
    <a href={href('home')} className="brand">
      <span className="brand-icon">
        <ShieldCheck size={20} aria-hidden="true" />
      </span>
      OpenShield
    </a>
  );
}

function ShieldIllustration() {
  return (
    <div className="shield-illustration" aria-hidden="true">
      <div className="scan-grid" />
      <div className="scan-orbit orbit-outer" />
      <div className="scan-orbit orbit-middle" />
      <div className="scan-orbit orbit-inner" />
      <div className="scan-cross cross-horizontal" />
      <div className="scan-cross cross-vertical" />
      <span className="scan-point point-top" />
      <span className="scan-point point-right" />
      <span className="scan-point point-bottom" />
      <span className="scan-marker marker-top">
        <Link2 size={23} />
      </span>
      <span className="scan-marker marker-right">
        <Mail size={21} />
      </span>
      <span className="scan-marker marker-bottom">
        <MessageSquareText size={22} />
      </span>
      <div className="shield-center">
        <Shield size={112} strokeWidth={1.35} />
        <Check className="shield-check" size={43} strokeWidth={2.2} />
      </div>
    </div>
  );
}

function Home({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">
              <ShieldCheck size={16} aria-hidden="true" />
              {t.hero.label}
            </p>
            <h1>
              {t.hero.first}
              <br />
              <span>{t.hero.accent}</span>
            </h1>
            <p className="hero-lead">{t.hero.lead}</p>
            <div className="hero-actions flex flex-wrap items-center gap-3">
              <a className="button button-primary" href={href('url')}>
                <ScanLine size={18} aria-hidden="true" />
                {t.hero.start}
                <ArrowRight size={17} aria-hidden="true" />
              </a>
              <a className="button button-secondary" href={href('guide')}>
                <BookOpen size={17} aria-hidden="true" />
                {t.hero.guide}
              </a>
            </div>
          </div>
          <ShieldIllustration />
        </div>
        <div className="container trust-bar">
          <span>
            <LockKeyhole size={16} aria-hidden="true" />
            {t.hero.private}
          </span>
          <span>
            <Code2 size={18} aria-hidden="true" />
            {t.hero.open}
          </span>
          <span>
            <ShieldCheck size={17} aria-hidden="true" />
            {t.hero.account}
          </span>
        </div>
      </section>
      <section className="container tools-section" aria-labelledby="tools-heading">
        <h2 id="tools-heading">{t.toolsHeading}</h2>
        <p className="section-lead">{t.toolsIntro}</p>
        <div className="tool-grid">
          {toolRoutes.map((kind) => {
            const Icon = toolIcons[kind];
            return (
              <a key={kind} href={href(kind)} className="tool-card">
                <span className="tool-icon">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3>{t.tools[kind].name}</h3>
                <p>{t.tools[kind].description}</p>
                <span className="tool-link" aria-hidden="true">
                  {t.useTool}
                  <ArrowRight size={16} />
                </span>
              </a>
            );
          })}
        </div>
        <a href={href('guide')} className="safety-banner">
          <span className="tool-icon">
            <BookOpen size={22} aria-hidden="true" />
          </span>
          <span>
            <strong>{t.safetyTitle}</strong>
            <span>{t.safetyText}</span>
          </span>
          <ArrowDownRight className="banner-arrow" size={22} aria-hidden="true" />
        </a>
      </section>
    </>
  );
}

function Information({
  route,
  locale,
}: {
  route: 'guide' | 'privacy' | 'about' | 'docs' | 'missing';
  locale: Locale;
}) {
  const t = copy[locale];
  const article = t.articles[route];
  return (
    <article className="container inner-page prose-page">
      <header className="page-intro">
        <h1>{article.title}</h1>
        <p>{article.intro}</p>
      </header>
      <div className="article-sections">
        {article.sections.map(([title, body]) => (
          <section key={title} className="info-card">
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
      </div>
      {(route === 'about' || route === 'docs') && (
        <a
          className="button button-secondary article-link"
          href={route === 'docs' ? repository + '/tree/main/docs' : repository}
        >
          {route === 'docs' ? t.nav.docs : t.source}
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      )}
      {route === 'missing' && (
        <a className="button button-primary article-link" href={href('home')}>
          {t.home}
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      )}
    </article>
  );
}
