import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const mixedText = 'The schedule is posted here: https://example.test/events';

test('Smart Scanner detects mixed input and supports keyboard mode overrides', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Smart Scanner' })).toBeVisible();
  const field = page.getByRole('textbox', { name: 'Link, message, or email' });
  const check = page.getByRole('button', { name: 'Check input' });
  const modes = page.getByRole('group', { name: 'Scan mode' });
  const auto = modes.getByRole('radio', { name: 'Auto', exact: true });
  await expect(auto).toBeChecked();
  await field.fill(mixedText);
  await check.press('Enter');
  const assessment = page.getByRole('heading', { name: 'No warning indicators detected' });
  const result = page.getByRole('region', { name: 'No warning indicators detected' });
  await expect(assessment).toBeFocused();
  await expect(
    page.getByRole('status').filter({ hasText: 'Detected input. Text with links' }),
  ).toBeAttached();
  await expect(result.getByText('Text with links', { exact: true })).toBeVisible();
  await expect(result.getByText('What OpenShield can’t verify', { exact: true })).toBeVisible();

  await auto.focus();
  await auto.press('ArrowRight');
  const link = modes.getByRole('radio', { name: 'Link', exact: true });
  await expect(link).toBeChecked();
  await expect(link).toBeFocused();
  await expect(modes.getByText('Link', { exact: true })).toHaveCSS('outline-style', 'solid');
  await expect(result).toHaveCount(0);
  await expect(field).toHaveValue(mixedText);
  await check.press('Enter');
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(field).toBeFocused();

  await field.fill('example.test');
  await check.press('Enter');
  await expect(result.getByText('Scan mode', { exact: true })).toBeVisible();

  await link.press('ArrowRight');
  const message = modes.getByRole('radio', { name: 'Message', exact: true });
  await expect(message).toBeChecked();
  await field.fill(mixedText);
  await check.press('Enter');
  await expect(result.getByText('Text with links', { exact: true })).toBeVisible();
  await expect(result.getByText('Scan mode', { exact: true })).toBeVisible();
  await expect(result.getByText('Message', { exact: true })).toBeVisible();

  await message.press('ArrowRight');
  await expect(modes.getByRole('radio', { name: 'Email', exact: true })).toBeChecked();
  await check.press('Enter');
  await expect(result.getByText('Email', { exact: true })).toBeVisible();
  const details = result.getByText('Technical details', { exact: true });
  await details.click();
  await expect(result.locator('details').filter({ hasText: 'Technical details' })).toHaveAttribute(
    'open',
    '',
  );
});

test('Smart Scanner pastes, copies a summary without input, and clears both input and result', async ({
  page,
}) => {
  const url = 'https://example.test/private-clipboard-fixture';
  await page.addInitScript((initialText) => {
    let text = initialText;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        readText: async () => text,
        writeText: async (value: string) => {
          text = value;
        },
      },
    });
  }, url);
  await page.goto('./');
  const field = page.getByRole('textbox', { name: 'Link, message, or email' });
  await page.getByRole('button', { name: 'Paste', exact: true }).click();
  await expect(field).toHaveValue(url);
  await expect(field).toBeFocused();
  await page.getByRole('button', { name: 'Check input' }).click();
  const result = page.getByRole('region', { name: 'No warning indicators detected' });
  await expect(result.getByText('Link', { exact: true })).toBeVisible();
  await result.getByRole('button', { name: 'Copy summary' }).click();
  await expect(
    page.locator('[aria-live="polite"]').filter({ hasText: 'Summary copied.' }),
  ).toBeAttached();
  const summary = await page.evaluate(() => navigator.clipboard.readText());
  expect(summary).toContain('No warning indicators detected');
  expect(summary).not.toContain('example.test');
  expect(summary).not.toContain('private-clipboard-fixture');

  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(field).toBeEmpty();
  await expect(field).toBeFocused();
  await expect(result).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Copy summary' })).toHaveCount(0);
});

test('Smart Scanner handles empty, ambiguous, and oversized input', async ({ page }) => {
  await page.goto('./');
  const field = page.getByRole('textbox', { name: 'Link, message, or email' });
  const check = page.getByRole('button', { name: 'Check input' });
  await check.click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(field).toHaveAccessibleDescription(/Enter something to inspect/);
  await expect(field).toBeFocused();

  await field.fill('...?!');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await check.click();
  const result = page.getByRole('region', { name: 'Insufficient information' });
  await expect(result.getByText('Unclear', { exact: true })).toBeVisible();
  await expect(result.getByRole('heading', { name: 'Insufficient information' })).toBeFocused();

  const oversized = 'a'.repeat(30_001);
  await field.fill(oversized);
  await expect(field).toHaveValue(oversized);
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toHaveAccessibleDescription(/30,001\s*\/\s*30,000/);
  await expect(page.getByRole('alert')).toBeVisible();
  await check.click();
  await expect(field).toBeFocused();
  await expect(result).toHaveCount(0);
  await field.fill(mixedText);
  await expect(field).toHaveAttribute('aria-invalid', 'false');
  await check.click();
  await expect(page.getByRole('heading', { name: 'No warning indicators detected' })).toBeVisible();
});

test('Smart Scanner keeps submitted markup inert and scan data out of requests and storage', async ({
  page,
  context,
  baseURL,
}) => {
  const marker = 'smart-fixture-private-9f22';
  const requests: string[] = [];
  const errors: string[] = [];
  let loaded = false;
  await context.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (loaded && !(url.href === baseURL + '/favicon.png' && request.method() === 'GET')) {
      requests.push(url.href);
    }
    if (url.origin === baseURL) await route.continue();
    else {
      if (!loaded) requests.push(url.href);
      await route.abort();
    }
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => {
    if (entry.type() === 'error' || entry.text().includes(marker)) errors.push(entry.text());
  });
  await page.goto('./');
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
    'content',
    /connect-src 'none'.*form-action 'none'/,
  );
  const field = page.getByRole('textbox', { name: 'Link, message, or email' });
  await expect(field).toBeVisible();
  const initialUrl = page.url();
  loaded = true;
  await field.fill(
    'From: Example <sender@example.test>\nReply-To: <reply@reply.invalid>\nSubject: Updated bank details\n\n' +
      `<img src="https://example.invalid/${marker}">`,
  );
  await page.getByRole('button', { name: 'Check input' }).click();
  const result = page.getByRole('region', { name: 'Multiple warning indicators' });
  await expect(result.getByText('Email', { exact: true })).toBeVisible();
  await expect(result.getByText('HTML markup in the pasted text')).toBeVisible();
  await expect(page.locator('img')).toHaveCount(0);
  await expect(result).not.toContainText(marker);
  await expect(result.getByRole('link')).toHaveCount(0);
  expect(page.url()).toBe(initialUrl);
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
  expect(requests).toEqual([]);
  expect(errors).toEqual([]);
  await page.reload();
  await expect(field).toBeEmpty();
  await expect(result).toHaveCount(0);
});

for (const labels of [
  {
    locale: 'en',
    title: 'Smart Scanner',
    field: 'Link, message, or email',
    sample: 'Load an example',
    check: 'Check input',
    classification: 'Detected input',
    light: 'Switch to light theme',
    dark: 'Switch to dark theme',
  },
  {
    locale: 'et',
    title: 'Nutikas skanner',
    field: 'Link, sõnum või e-kiri',
    sample: 'Lisa näidis',
    check: 'Kontrolli sisendit',
    classification: 'Tuvastatud sisend',
    light: 'Lülitu heledale teemale',
    dark: 'Lülitu tumedale teemale',
  },
] as const) {
  test(`Smart Scanner renders accessible ${labels.locale} results in both themes and viewport sizes`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    if (labels.locale === 'et')
      await page.getByRole('button', { name: /Switch to Estonian/ }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', labels.locale);
    await expect(page.getByRole('heading', { name: labels.title })).toBeVisible();
    await expect(page.getByRole('textbox', { name: labels.field })).toBeVisible();
    const check = page.getByRole('button', { name: labels.check });
    await expect(check).toHaveCSS('transition-duration', '0s');
    await page.getByRole('button', { name: labels.sample }).click();
    await check.click();
    await expect(page.getByText(labels.classification, { exact: true })).toBeVisible();

    for (const [theme, toggle] of [
      ['dark', labels.dark],
      ['light', labels.light],
    ] as const) {
      const currentTheme = page.locator(`html[data-theme="${theme}"]`);
      if (!(await currentTheme.count())) await page.getByRole('button', { name: toggle }).click();
      await expect(currentTheme).toBeAttached();
      for (const width of [360, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        );
        const result = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();
        expect(result.violations, `${labels.locale}, ${theme}, ${width}px`).toEqual([]);
      }
    }
  });
}
