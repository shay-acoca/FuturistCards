import { expect, test } from '@playwright/test';
import { mockApi } from './mock-api.js';

const WIDTHS = [375, 390, 768, 1024, 1440, 1920];
const PAGES = ['/', '/explore', '/studio', '/c/maya-ronen', '/cards', '/about'];

// Layout checks need one browser only.
test.skip(({ isMobile }) => isMobile, 'Layout checks set their own viewport: one browser is enough');

for (const width of WIDTHS) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await mockApi(page);
    await page.setViewportSize({ width, height: 900 });
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${path} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    }
  });
}

test('reduced motion turns the pointer tilt off', async ({ page }) => {
  await mockApi(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/c/maya-ronen');
  const card = page.locator('main .fc-card').first();
  await card.hover({ position: { x: 20, y: 20 } });
  await page.waitForTimeout(400);
  const transform = await page.locator('main [style*="preserve-3d"]').first().evaluate((el) => getComputedStyle(el).transform);
  expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).toContain(transform);
});
