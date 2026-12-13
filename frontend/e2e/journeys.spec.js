import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { mockApi } from './mock-api.js';

const isMobile = (testInfo) => testInfo.project.name === 'mobile';
const publishButton = (page, testInfo) =>
  isMobile(testInfo) ? page.locator('.fixed').getByRole('button', { name: /publish card|save changes/i }) : page.getByTestId('publish');

test('a visitor designs, publishes and shares a card without signing up', async ({ page }, testInfo) => {
  await mockApi(page);
  await page.goto('/');
  await page.getByRole('link', { name: /open the studio/i }).click();
  await expect(page.getByRole('heading', { name: 'New card' })).toBeVisible();

  await page.getByRole('tab', { name: 'Identity' }).click();
  const name = page.getByLabel('Full name');
  await name.fill('Shira Gal');
  await page.getByLabel('Job title').fill('Frontend Engineer');
  // The live preview follows the form.
  await expect(page.getByRole('region', { name: 'Live preview' }).getByText('Shira Gal').first()).toBeVisible();

  await page.getByRole('tab', { name: 'Style' }).click();
  await page.getByRole('button', { name: 'Serif' }).click();
  await expect(page.getByRole('button', { name: 'Serif' })).toHaveAttribute('aria-pressed', 'true');

  await publishButton(page, testInfo).click();
  const dialog = page.getByRole('dialog', { name: 'Share your card' });
  await expect(dialog).toBeVisible();
  const url = await dialog.getByTestId('share-url').textContent();
  expect(url).toMatch(/\/c\/shira-gal-abc\d+$/);
  await expect(dialog.getByRole('img', { name: /QR code that opens/ }).locator('svg')).toBeVisible();
  await expect(page).toHaveURL(/\/studio\/card\d+$/);
  await expect(page.getByTestId('demo-banner')).toBeVisible();

  await dialog.getByRole('button', { name: 'Close' }).last().click();
  await page.goto(new URL(url).pathname);
  await expect(page.getByRole('heading', { level: 1, name: 'Shira Gal' })).toBeVisible();
});

test('the studio shows field errors and keeps work on the device when offline', async ({ page }, testInfo) => {
  await mockApi(page, { offline: true });
  await page.goto('/studio');
  await page.getByRole('tab', { name: 'Contact' }).click();
  await page.getByLabel('Website').fill('not a link');
  await publishButton(page, testInfo).click();
  await expect(page.getByText('Enter a full link starting with https://')).toBeVisible();

  await page.getByLabel('Website').fill('https://example.com/me');
  await publishButton(page, testInfo).click();
  await expect(page.getByText('saved on this device', { exact: false }).first()).toBeVisible();
  await expect(page).toHaveURL(/\/studio\/local-/);

  await page.goto('/cards');
  await expect(page.getByRole('heading', { name: 'Saved on this device' })).toBeVisible();
  await expect(page.getByText('Alex Morgan').first()).toBeVisible();
});

test('when the API answers but its database is down, the studio saves on the device', async ({ page }, testInfo) => {
  await mockApi(page, { databaseDown: true });
  await page.goto('/studio');
  await expect(page.getByText('The server is not reachable.', { exact: false })).toBeVisible();
  await publishButton(page, testInfo).click();
  await expect(page.getByText('saved on this device', { exact: false }).first()).toBeVisible();
  await expect(page).toHaveURL(/\/studio\/local-/);
  await page.goto('/c/maya-ronen');
  await expect(page.getByRole('heading', { level: 1, name: 'Maya Ronen' })).toBeVisible();
});

test('a public card exports a vCard and an image', async ({ page }) => {
  await mockApi(page);
  await page.goto('/c/maya-ronen');
  await expect(page.getByRole('heading', { level: 1, name: 'Maya Ronen' })).toBeVisible();

  const [vcf] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save contact' }).click()]);
  expect(vcf.suggestedFilename()).toBe('Maya-Ronen.vcf');
  const text = readFileSync(await vcf.path(), 'utf8');
  expect(text).toContain('FN:Maya Ronen');
  expect(text).toContain('ORG:Lumen Atelier');
  expect(text).toMatch(/URL;TYPE=card:http:\/\/localhost:4173\/c\/maya-ronen/);

  const [png] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download image' }).click()]);
  expect(png.suggestedFilename()).toBe('Maya-Ronen.png');
  const bytes = readFileSync(await png.path());
  expect(bytes.subarray(1, 4).toString()).toBe('PNG');
  expect(bytes.readUInt32BE(16)).toBe(2100);
});

test('unknown card links explain what happened', async ({ page }) => {
  await mockApi(page);
  await page.goto('/c/nobody-12345');
  await expect(page.getByRole('heading', { name: 'This card is not available' })).toBeVisible();
});

test('the gallery filters by template and search, and survives an offline API', async ({ page }) => {
  await mockApi(page, { offline: true });
  await page.goto('/explore');
  await expect(page.getByText('Showing the copy bundled')).toBeVisible();
  await page.getByRole('button', { name: 'Graphite' }).click();
  await expect(page).toHaveURL(/template=graphite/);
  await expect(page.locator('main li')).toHaveCount(2);
  await page.getByRole('button', { name: 'All' }).click();
  await page.getByPlaceholder('Search by name, role or company').fill('architect');
  await expect(page.locator('main li')).toHaveCount(1);
  await page.locator('main li a').click();
  await expect(page).toHaveURL(/\/c\/yonatan-katz$/);
});

test('Hebrew switches the whole interface to right-to-left', async ({ page }) => {
  await mockApi(page);
  await page.goto('/?lang=he');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('כרטיסי ביקור שיוצאים מהמסך.');
  await page.goto('/studio');
  await expect(page.getByRole('heading', { name: 'כרטיס חדש' })).toBeVisible();
});

test('my cards lists, duplicates and deletes cards of the demo session', async ({ page }) => {
  await mockApi(page);
  await page.goto('/cards');
  await page.getByRole('button', { name: 'Start the demo' }).click();
  await expect(page).toHaveURL(/\/studio\/card1$/);
  await page.goto('/cards');
  const list = page.getByTestId('my-cards');
  await expect(list.locator('> li')).toHaveCount(1);
  await list.getByRole('button', { name: 'Duplicate' }).click();
  await expect(list.locator('> li')).toHaveCount(2);
  page.once('dialog', (dialog) => dialog.accept());
  await list.getByRole('button', { name: 'Delete' }).first().click();
  await expect(list.locator('> li')).toHaveCount(1);
});
