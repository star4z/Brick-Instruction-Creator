import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, type Page } from '@playwright/test';
import { uploadLdrFile } from './auditHelpers';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REGRESSION_FIXTURES_DIR = path.join(__dirname, 'fixtures', 'regression');

/**
 * Locates local pre-packed LDraw 3D part bundles (`parts-chunks/`) so visual
 * regression tests render real official/unofficial LDraw geometry 100% offline.
 */
export function findLocalPartsChunksDir(): string | null {
  const root = path.resolve(__dirname, '..');
  const candidates = [
    path.join(root, 'thirdparty', 'parts-chunks'),
    path.resolve(root, '..', 'Brick-Instruction-Creator-thirdparty', 'parts-chunks'),
    path.join(root, 'dist', 'parts-chunks'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'manifest.json'))) {
      return dir;
    }
  }
  return null;
}

/**
 * Intercepts same-origin `/parts-chunks/*` requests and fulfills them directly
 * from local disk, including HTTP `Range` requests (`206 Partial Content`) used
 * by `src/engine/partsChunks.ts` for binary pack reads.
 */
export async function mountLocalPartsChunks(page: Page): Promise<boolean> {
  const chunksDir = findLocalPartsChunksDir();
  if (!chunksDir) return false;

  await page.route('**/parts-chunks/**', async (route) => {
    const req = route.request();
    const urlPath = new URL(req.url()).pathname;
    const filename = path.basename(urlPath);
    const filePath = path.join(chunksDir, filename);

    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      await route.fulfill({ status: 404, body: 'Not found' });
      return;
    }

    const stat = fs.statSync(filePath);
    const contentType = filename.endsWith('.json')
      ? 'application/json; charset=utf-8'
      : 'application/octet-stream';
    const rangeHeader = req.headers()['range'];

    if (rangeHeader && /^bytes=\d*-\d*$/i.test(rangeHeader.trim())) {
      const [startStr, endStr] = rangeHeader.trim().slice(6).split('-');
      const start = startStr ? Number.parseInt(startStr, 10) : 0;
      const end = endStr ? Math.min(Number.parseInt(endStr, 10), stat.size - 1) : stat.size - 1;
      const length = Math.max(0, end - start + 1);
      const buf = Buffer.alloc(length);
      const fd = fs.openSync(filePath, 'r');
      try {
        fs.readSync(fd, buf, 0, length, start);
      } finally {
        fs.closeSync(fd);
      }
      await route.fulfill({
        status: 206,
        headers: {
          'Content-Type': contentType,
          'Accept-Ranges': 'bytes',
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Content-Length': String(length),
        },
        body: buf,
      });
      return;
    }

    const body = fs.readFileSync(filePath);
    await route.fulfill({
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(stat.size),
      },
      body,
    });
  });

  return true;
}

/**
 * Waits until `#pageFrame` is visible and all 3D step renders & PLI thumbnails
 * inside it have finished rasterizing.
 */
export async function waitForManualPageSettled(page: Page): Promise<void> {
  await expect(page.locator('#pageFrame')).toBeVisible({ timeout: 30_000 });
  await page.waitForFunction(
    () => {
      const frame = document.getElementById('pageFrame');
      if (!frame) return false;
      const busy = frame.querySelector('.step-loading, .pli-loading, [data-rendering="true"]');
      if (busy) return false;
      const imgs = Array.from(frame.querySelectorAll('img'));
      if (imgs.length > 0 && imgs.some((img) => !img.complete || img.naturalWidth === 0)) {
        return false;
      }
      const stepVisuals = Array.from(frame.querySelectorAll('[data-step-visual]'));
      for (const vis of stepVisuals) {
        const hasRenderedMedia = vis.querySelector('img, canvas');
        if (!hasRenderedMedia) return false;
      }
      return true;
    },
    null,
    { timeout: 30_000 },
  );

  // Let any final paint / font layout flush settle
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
}

/**
 * Loads a regression `.ldr` fixture from `e2e/fixtures/regression/`, runs the
 * default auto step generator, hides the desktop side menu so `#pageFrame` is
 * framed cleanly, and navigates to the first step page.
 */
export async function loadRegressionFixtureToFirstStep(
  page: Page,
  fixtureFilename: string,
): Promise<void> {
  const fullPath = path.join(REGRESSION_FIXTURES_DIR, fixtureFilename);
  const content = fs.readFileSync(fullPath, 'utf8');

  await page.goto('/');
  await uploadLdrFile(page, fixtureFilename, content);

  const wizard = page.locator('#importWizardModal');
  const missingModal = page.locator('#missingPartsModal');

  // Wait for either the Missing Parts modal (for non-procedural LDraw parts like Technic/SNOT)
  // or directly the Import Wizard modal.
  await expect(
    page.locator('#importWizardModal:not(.hidden), #missingPartsModal:not(.hidden)'),
  ).toBeVisible({ timeout: 25_000 });

  if (await missingModal.isVisible()) {
    await page.locator('#missingPartsModal button:has(#mpBtnFetchLabel)').click();
    await expect(missingModal).toBeHidden({ timeout: 30_000 });
  }

  await expect(wizard).toBeVisible({ timeout: 25_000 });
  await page.locator('#impWizBtnGenerate').click();
  await expect(wizard).toBeHidden({ timeout: 30_000 });
  await expect(page.locator('#pageFrame')).toBeVisible({ timeout: 30_000 });

  // Collapse the desktop side menu so the manual page sits centered and unclipped
  const menuDrawer = page.locator('#menuDrawer');
  if ((await menuDrawer.getAttribute('data-expanded')) === 'true') {
    await page.locator('#btnOpenMenu').click();
    await expect(menuDrawer).toHaveAttribute('data-expanded', 'false');
  }

  // Advance past Cover (and any intro page) until we land on the first step page
  for (let i = 0; i < 6; i++) {
    await waitForManualPageSettled(page);
    if ((await page.locator('#pageFrame [data-step-visual]').count()) > 0) {
      return;
    }
    const nextBtn = page.locator('#nextPage');
    if (!(await nextBtn.isEnabled())) break;
    await nextBtn.click();
  }

  await waitForManualPageSettled(page);
  await expect(page.locator('#pageFrame [data-step-visual]').first()).toBeVisible();
}

/**
 * Screenshots ONLY the rendered `#pageFrame` bounding box using page clip rather
 * than element scroll-into-view, avoiding Playwright stability loops on
 * CSS-transformed stage frames while excluding all surrounding editor chrome.
 */
export async function expectManualPageScreenshot(
  page: Page,
  snapshotName: string,
): Promise<void> {
  await waitForManualPageSettled(page);
  const box = await page.locator('#pageFrame').boundingBox();
  expect(box, '#pageFrame must have a visible bounding box').not.toBeNull();
  await expect(page).toHaveScreenshot(snapshotName, {
    clip: {
      x: Math.max(0, Math.floor(box!.x)),
      y: Math.max(0, Math.floor(box!.y)),
      width: Math.ceil(box!.width),
      height: Math.ceil(box!.height),
    },
    maxDiffPixelRatio: 0.008,
    animations: 'disabled',
    timeout: 30_000,
  });
}
