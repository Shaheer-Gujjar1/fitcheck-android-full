import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SHOTS_DIR = path.join(__dirname, 'screenshots');
const CHROME_PATH =
  '/persistent/var/lib/linglong/layers/96f44476ff8dd4209dff08b05ca8234b0cc04e6510fc03f08a479e60a460dc30/files/bin/google/chrome/chrome';

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main() {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });

  const preview = spawn('npm', ['run', 'preview', '--', '--port', '4173', '--host', '127.0.0.1'], {
    cwd: path.join(ROOT, 'web'),
    stdio: 'ignore',
  });

  try {
    const url = 'http://127.0.0.1:4173';
    await waitForServer(url);

    const browser = await chromium.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: ['--no-sandbox', '--disable-gpu'],
    });

    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();

    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);

    // 1. Today (Uni)
    await page.screenshot({ path: path.join(SHOTS_DIR, 'today-uni.png') });

    // 2. Today (Formal)
    await page.getByRole('button', { name: 'Formal', exact: true }).click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(SHOTS_DIR, 'today-formal.png') });

    // 3. Closet
    await page.getByRole('button', { name: 'Closet', exact: true }).click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(SHOTS_DIR, 'closet.png') });

    // 4. My Fits
    await page.getByRole('button', { name: 'My Fits', exact: true }).click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(SHOTS_DIR, 'fits.png') });

    // 5. Inspo
    await page.getByRole('button', { name: 'Inspo', exact: true }).click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(SHOTS_DIR, 'inspo.png') });

    await browser.close();
    console.log('Captured 5 real mobile screenshots in video/screenshots/');
  } finally {
    preview.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
