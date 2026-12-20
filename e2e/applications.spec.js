import { expect, test } from '@playwright/test';
import { addApplication, companyNames, register } from './helpers.js';

test.beforeEach(async ({ page }) => {
  await register(page);
});

test('adds, edits and deletes an application', async ({ page }) => {
  await page.getByRole('link', { name: 'Add application' }).click();
  await page.getByLabel('Company').fill('Northwind');
  await page.getByLabel('Role').fill('Developer Intern');
  await page.getByLabel('Job link').fill('ftp://example.com');
  await page.getByRole('button', { name: 'Add application' }).click();

  // The server's message is shown, and nothing that was typed is lost.
  await expect(page.getByText('Enter a link starting with http:// or https://')).toBeVisible();
  await expect(page.getByLabel('Company')).toHaveValue('Northwind');

  await page.getByLabel('Job link').fill('https://example.com/jobs');
  await page.getByRole('button', { name: 'Add application' }).click();
  await expect(companyNames(page)).toHaveText(['Northwind']);

  await page.getByRole('link', { name: 'Edit Developer Intern at Northwind' }).click();
  await page.getByLabel('Role').fill('Backend Intern');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('heading', { name: 'Backend Intern at Northwind' })).toBeVisible();

  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Keep it' }).click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Delete application' }).click();
  await expect(page.getByText('No applications yet')).toBeVisible();
});

test('moves an application forward and keeps its history', async ({ page }) => {
  await addApplication(page, { company: 'Northwind' });
  await page.goto('/applications');
  await page.getByRole('link', { name: 'Northwind', exact: true }).click();

  await page.getByRole('radio', { name: 'Interview' }).check();
  await page.getByRole('button', { name: 'Update status' }).click();

  const history = page.locator('.history').getByRole('listitem');
  await expect(history).toHaveCount(2);
  await expect(history.first()).toContainText('Interview');
  await expect(history.last()).toContainText('Applied');
});

test('searches, filters and sorts, and keeps the filters after a refresh', async ({ page }) => {
  await addApplication(page, { company: 'Contoso', status: 'interview' });
  await addApplication(page, { company: 'Northwind', appliedDate: '2026-12-05' });
  await addApplication(page, { company: 'Fabrikam', appliedDate: '2026-12-03' });
  await page.goto('/applications');
  await expect(companyNames(page)).toHaveText(['Northwind', 'Fabrikam', 'Contoso']);

  await page.getByLabel('Sort by').selectOption('Company name');
  await expect(companyNames(page)).toHaveText(['Contoso', 'Fabrikam', 'Northwind']);

  await page.getByRole('button', { name: 'Interview' }).click();
  await expect(companyNames(page)).toHaveText(['Contoso']);
  await page.reload();
  await expect(companyNames(page)).toHaveText(['Contoso']);

  await page.getByLabel('Search').fill('nothing like this');
  await page.getByLabel('Search').press('Enter');
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(companyNames(page)).toHaveCount(3);
});

test('shows overdue follow-ups on the dashboard, but not closed applications', async ({ page }) => {
  await addApplication(page, { company: 'Northwind', followUpDate: '2020-01-01' });
  await addApplication(page, {
    company: 'Contoso',
    followUpDate: '2020-01-01',
    status: 'rejected',
  });
  await page.goto('/dashboard');

  await expect(companyNames(page)).toHaveText(['Northwind']);
  await expect(page.getByText(/^Overdue since/)).toBeVisible();
});
