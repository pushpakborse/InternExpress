import { expect, test } from '@playwright/test';
import { PASSWORD, newEmail, register } from './helpers.js';

test('a visitor registers and returns to the page they asked for', async ({ page }) => {
  await page.goto('/applications/new');
  await expect(page).toHaveURL(/\/login$/);

  await page.getByRole('link', { name: 'Create an account' }).click();
  await page.getByLabel('Name').fill('Asha Patil');
  await page.getByLabel('Email').fill(newEmail());
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/applications\/new$/);

  await page.reload();
  await expect(page.getByText('Asha Patil')).toBeVisible();
});

test('a user logs out and back in, and a wrong password is refused', async ({ page }) => {
  const email = await register(page);
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/\/login$/);

  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('alert')).toHaveText('Incorrect email or password');

  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

test('an expired session leads to the login page', async ({ page, context }) => {
  await register(page);
  await context.clearCookies();
  await page.getByRole('link', { name: 'Applications', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
});
