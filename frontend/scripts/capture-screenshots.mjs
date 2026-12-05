// Captures the screenshots used in the README from a running site.
// Usage: BASE_URL=https://<site> npm run screenshots   (defaults to the local preview)
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const base = (process.env.BASE_URL || 'http://localhost:4173').replace(/\/$/, '');
const out = new URL('../../docs/screenshots/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const shots = [
  ['landing', '/', { width: 1440, height: 900 }],
  ['studio', '/studio', { width: 1440, height: 900 }],
  ['public-card', '/c/maya-ronen', { width: 1440, height: 900 }],
  ['gallery', '/explore', { width: 1440, height: 900 }],
  ['landing-mobile', '/', { width: 390, height: 844 }],
  ['studio-mobile', '/studio', { width: 390, height: 844 }],
];

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
for (const [name, path, viewport] of shots) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1.5 });
  await page.goto(base + path, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}${name}.jpg`, type: 'jpeg', quality: 82 });
  console.log(`saved ${name}.jpg`);
  await page.close();
}
await browser.close();
