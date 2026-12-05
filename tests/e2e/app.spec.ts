import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('empty scans show an accessible error and recover on editing', async ({ page }) => {
  for (const [route, label, action] of [
    ['url', 'URL to inspect', 'Check URL'],
    ['message', 'Message to inspect', 'Check message'],
    ['email', 'Email to inspect', 'Analyze email'],
  ] as const) {
    await page.goto('./#/' + route);
    const field = page.getByRole('textbox', { name: label });
    const alert = page.getByRole('alert');
    await expect(field).toBeEmpty();
    await expect(page.getByRole('button', { name: 'Clear' })).toBeDisabled();
    await page.getByRole('button', { name: action }).click();
    await expect(alert).toBeVisible();
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription(/Enter something to inspect/);
    await expect(field).toBeFocused();
    await field.fill('example.test');
    await expect(alert).toHaveCount(0);
    await expect(field).toHaveAttribute('aria-invalid', 'false');
  }
});

test('reduced motion disables scanner button transitions and smooth scrolling', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('./#/url');
  const action = page.getByRole('button', { name: 'Check URL' });
  await expect(action).not.toHaveCSS('transition-duration', '0s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))
    .toBe(true);
  await expect(action).toHaveCSS('transition-duration', '0s');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
});

test('a punctuation-only message receives a focused insufficient-information result', async ({
  page,
}) => {
  await page.goto('./#/message');
  await page.getByRole('textbox', { name: 'Message to inspect' }).fill('...?!');
  await page.getByRole('button', { name: 'Check message' }).click();
  await expect(page.getByRole('heading', { name: 'Insufficient information' })).toBeFocused();
});

test('URL scanner validates, explains warnings, and clears stale results', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Check a link' }).click();
  await expect(page.getByRole('heading', { name: 'URL Scanner' })).toBeVisible();
  const field = page.getByRole('textbox', { name: 'URL to inspect' });
  await field.fill('https:///example.test');
  await page.getByRole('button', { name: 'Check URL' }).click();
  await expect(page.getByRole('alert')).toContainText('Enter a complete HTTP or HTTPS address');
  await expect(field).toBeFocused();
  await page.getByRole('button', { name: 'Load an example' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await field.press('Enter');
  const result = page.getByRole('heading', { name: 'Multiple warning indicators' });
  await expect(result).toBeFocused();
  await expect(page.getByText('User information before the hostname')).toBeVisible();
  await expect(page.getByText('account-check.invalid', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /account-check\.invalid/ })).toHaveCount(0);
  await field.fill('example.test');
  await expect(result).toHaveCount(0);
  await field.press('Enter');
  const clearResult = page.getByRole('heading', { name: 'No warning indicators detected' });
  await expect(clearResult).toBeVisible();
  await expect(page.getByText(/Verify the source before acting/)).toBeVisible();
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(field).toHaveValue('');
  await expect(clearResult).toHaveCount(0);
});

test('mobile menu, keyboard access, and bilingual controls', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('./');
  await page.bringToFront();
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeAttached();
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await expect(skip).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  const menu = page.getByRole('button', { name: 'Navigation menu' });
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: /Switch to Estonian/ }).click();
  await page.getByRole('button', { name: 'Lülitu heledale teemale' }).click();
  await page.getByRole('link', { name: /Sõnumi kontroll/ }).click();
  await page.getByRole('button', { name: 'Lisa näidis' }).click();
  await page.getByRole('button', { name: 'Kontrolli sõnumit' }).click();
  await expect(page.getByRole('heading', { name: 'Mitu ohumärki' })).toBeVisible();
  await expect(page.getByText('Tundlike andmete küsimine')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'et');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('textbox', { name: 'Kontrollitav sõnum' })).toHaveValue('');
});

test('all pages are reachable through navigation or a direct fragment URL', async ({ page }) => {
  for (const [hash, name] of [
    ['', 'Pause. Check. Stay safer online.'],
    ['#/url', 'URL Scanner'],
    ['#/message', 'Message Scanner'],
    ['#/email', 'Email Analyzer'],
    ['#/guide', 'Online Safety Guide'],
    ['#/privacy', 'Privacy'],
    ['#/about', 'About OpenShield'],
    ['#/docs', 'Documentation'],
    ['#/unknown', 'Page unavailable'],
  ] as const) {
    await page.goto('./' + hash);
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  }
});

test('submitted data makes no requests, becomes no markup, and leaves no stored traces', async ({
  page,
  context,
}) => {
  const marker = 'fixture-local-only-719bb';
  const base = 'http://127.0.0.1:4173';
  const initialExternal: string[] = [];
  const afterLoad: string[] = [];
  let loaded = false;
  await context.route('**/*', async (route) => {
    const url = route.request().url();
    // Chromium can refresh the tab icon during fragment navigation when routing disables its cache.
    const request = route.request();
    const isStaticIcon = url === base + '/favicon.png' && request.method() === 'GET';
    if (loaded && !isStaticIcon) afterLoad.push(url);
    if (!url.startsWith(base + '/')) {
      initialExternal.push(url);
      await route.abort();
      return;
    }
    await route.continue();
  });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => {
    if (entry.type() === 'error') errors.push(entry.text());
  });
  await page.goto('./#/email');
  await expect(page.getByRole('heading', { name: 'Email Analyzer' })).toBeVisible();
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
    'content',
    /connect-src 'none'.*form-action 'none'/,
  );
  loaded = true;
  await page
    .getByRole('textbox', { name: 'Email to inspect' })
    .fill(
      'From: Example <sender@example.test>\nReply-To: <reply@reply.invalid>\nSubject: Updated bank details\n\n<img src="https://example.invalid/' +
        marker +
        '">',
    );
  await page.getByRole('button', { name: 'Analyze email' }).click();
  await expect(page.getByText('From and Reply-To domains differ')).toBeVisible();
  await expect(page.getByText('HTML markup in the pasted text')).toBeVisible();
  await expect(page.locator('img')).toHaveCount(0);
  const result = page.getByRole('region', { name: 'Multiple warning indicators' });
  await expect(result).not.toContainText(marker);
  expect(page.url()).toBe(base + '/#/email');
  await page.getByRole('link', { name: 'URL Scanner' }).click();
  await page
    .getByRole('textbox', { name: 'URL to inspect' })
    .fill('https://example.invalid/' + marker);
  await page.getByRole('button', { name: 'Check URL' }).click();
  const clearResult = page.getByRole('heading', { name: 'No warning indicators detected' });
  await expect(clearResult).toBeVisible();
  await page.getByRole('link', { name: 'Message Scanner' }).click();
  await page.getByRole('textbox', { name: 'Message to inspect' }).fill('A private note: ' + marker);
  await page.getByRole('button', { name: 'Check message' }).click();
  await expect(clearResult).toBeVisible();
  await page.getByRole('link', { name: 'Email Analyzer' }).click();
  await expect(page.getByRole('textbox', { name: 'Email to inspect' })).toHaveValue('');
  expect(
    await page.evaluate(async () => ({
      persistent: Object.keys(localStorage),
      session: Object.keys(sessionStorage),
      indexedDB: await indexedDB.databases(),
      caches: await caches.keys(),
      workers: (await navigator.serviceWorker.getRegistrations()).length,
    })),
  ).toEqual({ persistent: [], session: [], indexedDB: [], caches: [], workers: 0 });
  expect(await context.cookies()).toEqual([]);
  expect(initialExternal).toEqual([]);
  expect(afterLoad).toEqual([]);
  expect(errors).toEqual([]);
});

test('automated accessibility checks across pages and themes', async ({ page }) => {
  test.setTimeout(90_000);
  for (const theme of ['dark', 'light'] as const) {
    await page.goto('./');
    if (theme === 'light')
      await page.getByRole('button', { name: 'Switch to light theme' }).click();
    for (const route of [
      '',
      '#/url',
      '#/message',
      '#/email',
      '#/guide',
      '#/privacy',
      '#/about',
      '#/docs',
    ]) {
      await page.goto('./' + route);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      if (route === '#/url') {
        await page.getByRole('button', { name: 'Load an example' }).click();
        await page.getByRole('button', { name: 'Check URL' }).click();
        await expect(
          page.getByRole('heading', { name: 'Multiple warning indicators' }),
        ).toBeVisible();
      }
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(result.violations, theme + ' ' + (route || 'home')).toEqual([]);
    }
  }
});
