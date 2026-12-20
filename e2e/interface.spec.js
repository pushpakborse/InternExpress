import { expect, test } from '@playwright/test';
import { addApplication, register } from './helpers.js';

test('dark mode is remembered', async ({ page }) => {
  await page.goto('/login');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
});

test('pages fit a small phone, even with a very long company name', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await register(page);
  await addApplication(page, { company: 'Averylongname'.repeat(7) });
  await page.goto('/applications');
  await page.getByRole('link', { name: /^Averylongname/ }).click();
  await expect(page.getByRole('heading', { name: 'Status history' })).toBeVisible();

  for (const path of [page.url(), '/dashboard', '/applications', '/applications/new']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('the production site sends security headers and raises no browser errors', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) {
      errors.push(message.text());
    }
  });

  const response = await page.goto('/applications/some-page');
  expect(response.headers()['content-security-policy']).toContain("default-src 'self'");
  expect(response.headers()['x-content-type-options']).toBe('nosniff');
  await register(page);
  expect(errors).toEqual([]);

  const unknownApi = await page.request.get('/api/unknown');
  expect(unknownApi.status()).toBe(404);
});
