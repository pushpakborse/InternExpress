import { randomUUID } from 'node:crypto';
import { expect } from '@playwright/test';

export const PASSWORD = 'password123';

/** Every test gets its own user, so tests can run at the same time. */
export function newEmail() {
  return `${randomUUID()}@example.com`;
}

export async function register(page, email = newEmail()) {
  await page.goto('/register');
  await page.getByLabel('Name').fill('Asha Patil');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  return email;
}

/** Adds an application through the API, for tests that are not about the form. */
export async function addApplication(page, details) {
  const response = await page.request.post('/api/applications', {
    data: { role: 'Developer Intern', appliedDate: '2026-12-01', ...details },
  });
  expect(response.status()).toBe(201);
}

export function companyNames(page) {
  return page.getByRole('heading', { level: 3 });
}
