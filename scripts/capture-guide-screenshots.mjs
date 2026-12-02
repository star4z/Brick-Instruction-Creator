#!/usr/bin/env node
/**
 * Captures reproducible Desktop (1280x800) and Mobile (390x844) screenshots of
 * Brick Instruction Works for the multi-page User Guide (docs/guide/) and repo README,
 * using real BrickLink Studio (.io) models from Google Drive.
 *
 * Prerequisites:
 *   npm run build
 *   Download models to /tmp/drive-models/ (or pass --models-dir <dir>):
 *     - "Noe Valley Toilet 4.io"
 *     - "AmeniPOD 3.io" (optional, for slicing showcase)
 *     - "MUNI Metro LRV4 5.io" (optional, for elongated subdivision showcase)
 *
 * Usage:
 *   node scripts/capture-guide-screenshots.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const OUT_ROOT = path.join(ROOT, 'docs', 'images', 'guide');
const DESKTOP_DIR = path.join(OUT_ROOT, 'desktop');
const MOBILE_DIR = path.join(OUT_ROOT, 'mobile');
const MODELS_DIR = process.env.BIW_MODELS_DIR || '/tmp/drive-models';
const PORT = 4175;
const BASE_URL = `http://127.0.0.1:${PORT}`;

// Locate local LDraw parts-chunks (either submodule thirdparty/ or sibling repo)
const PARTS_CHUNKS_DIR = [
  path.join(ROOT, 'thirdparty', 'parts-chunks'),
  path.resolve(ROOT, '..', 'Brick-Instruction-Creator-thirdparty', 'parts-chunks'),
].find((p) => fs.existsSync(path.join(p, 'manifest.json')));

const PRIMARY_MODEL = path.join(MODELS_DIR, 'Noe Valley Toilet 4.io');
const SLICING_MODEL = fs.existsSync(path.join(MODELS_DIR, 'AmeniPOD 3.io'))
  ? path.join(MODELS_DIR, 'AmeniPOD 3.io')
  : PRIMARY_MODEL;

const MISSING_PART_LDR = [
  '0 Title: Missing Part Example',
  '0 Name: missing-part-example.ldr',
  '1 4 0 0 0 1 0 0 0 1 0 0 0 1 3001.dat',
  '1 1 0 -24 0 1 0 0 0 1 0 0 0 1 999999custom.dat',
  '0 STEP',
].join('\n');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.bin': 'application/octet-stream',
};

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath;
      if (urlPath.startsWith('/parts-chunks/') && PARTS_CHUNKS_DIR) {
        filePath = path.join(PARTS_CHUNKS_DIR, path.basename(urlPath.slice('/parts-chunks/'.length)));
      } else {
        const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
        filePath = path.join(DIST_DIR, rel);
        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
          filePath = path.join(filePath, 'index.html');
        }
      }
      if (!filePath || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
      const stat = fs.statSync(filePath);
      const ext = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
      res.setHeader('Accept-Ranges', 'bytes');

      const range = req.headers.range;
      if (range && /^bytes=\d*-\d*$/i.test(range.trim())) {
        const [startStr, endStr] = range.trim().slice(6).split('-');
        const start = startStr ? Number.parseInt(startStr, 10) : 0;
        const end = endStr ? Math.min(Number.parseInt(endStr, 10), stat.size - 1) : stat.size - 1;
        res.statusCode = 206;
        res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
        res.setHeader('Content-Length', end - start + 1);
        fs.createReadStream(filePath, { start, end }).pipe(res);
      } else {
        res.setHeader('Content-Length', stat.size);
        fs.createReadStream(filePath).pipe(res);
      }
    });
    server.on('error', reject);
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

function resolveChromiumExecutable() {
  if (process.env.PLAYWRIGHT_CHROME_PATH && fs.existsSync(process.env.PLAYWRIGHT_CHROME_PATH)) {
    return process.env.PLAYWRIGHT_CHROME_PATH;
  }
  try {
    const bundled = chromium.executablePath();
    if (bundled && fs.existsSync(bundled)) return undefined;
  } catch {
    // Fall through
  }
  for (const candidate of [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ]) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}

async function settle(page, ms = 500) {
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const anims = document.body.getAnimations({ subtree: true }).filter((a) => {
      const timing = a.effect?.getComputedTiming();
      return timing && Number.isFinite(timing.iterations) && timing.iterations < 10;
    });
    if (anims.length > 0) {
      await Promise.race([
        Promise.allSettled(anims.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 350)),
      ]);
    }
  });
  await page.waitForTimeout(ms);
}

async function shoot(page, outDir, filename) {
  await settle(page);
  const outPath = path.join(outDir, filename);
  await page.screenshot({ path: outPath, animations: 'disabled' });
  console.log(`Captured ${path.relative(ROOT, outPath)}`);
}

async function ensureMenuOpen(page, isMobile) {
  const expanded = await page.locator('#menuDrawer').getAttribute('data-expanded');
  if (expanded !== 'true') {
    await page.locator('#btnOpenMenu').click();
    await page.waitForTimeout(250);
  }
  if (isMobile) {
    await page.locator('#menuDrawerPanel').waitFor({ state: 'visible' });
  }
}

async function closeMenuOnMobile(page, isMobile) {
  if (!isMobile) return;
  const expanded = await page.locator('#menuDrawer').getAttribute('data-expanded');
  if (expanded === 'true') {
    const backdrop = page.locator('#menuBackdrop');
    if (await backdrop.isVisible()) {
      await backdrop.click({ position: { x: 360, y: 400 } });
    } else {
      await page.locator('#btnOpenMenu').click();
    }
    await page.waitForTimeout(250);
  }
}

async function uploadFile(page, filePath) {
  await page.locator('#fileInput').setInputFiles(filePath);
}

async function waitForImportWizard(page) {
  // Handle optional Missing Parts modal automatically by skipping if any non-bundled part appears
  for (let i = 0; i < 60; i++) {
    if (await page.locator('#importWizardModal').isVisible()) return;
    if (await page.locator('#missingPartsModal').isVisible()) {
      await page.locator('#mpBtnSkip').click();
    }
    await page.waitForTimeout(300);
  }
  await page.locator('#importWizardModal').waitFor({ state: 'visible', timeout: 30_000 });
}

async function capturePlatform(browser, platform) {
  const isMobile = platform === 'mobile';
  const outDir = isMobile ? MOBILE_DIR : DESKTOP_DIR;
  fs.mkdirSync(outDir, { recursive: true });

  const ctx = await browser.newContext(
    isMobile
      ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }
      : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
  );
  const page = await ctx.newPage();
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => route.abort('failed'));

  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.locator('#emptyState').waitFor({ state: 'visible' });

  // 1. Welcome screen
  await shoot(page, outDir, 'welcome.png');

  // 2. App Settings
  await ensureMenuOpen(page, isMobile);
  await page.locator('#menuSettingsBtn').click();
  await page.locator('#settingsModal').waitFor({ state: 'visible' });
  await shoot(page, outDir, 'settings.png');

  // 3. Bricks Library (Browse + Fetch & Import) launched from Settings
  await page.locator('#btnSettingsBricksLib').click();
  await page.locator('#bricksLibraryModal').waitFor({ state: 'visible' });
  const builtInFilter = page.locator('#bricksLibraryModal button').filter({ hasText: /^Built-in/i }).first();
  if (await builtInFilter.isVisible()) await builtInFilter.click();
  await page.locator('#libSearchInput').fill('3001');
  await page.waitForTimeout(500);
  const firstPartCard = page.locator('#libBrowseGrid button, #libBrowseGrid [role="button"], #libBrowseGrid > div').first();
  if (await firstPartCard.isVisible()) await firstPartCard.click();
  await page.waitForTimeout(650);
  await shoot(page, outDir, 'bricks-library.png');

  const backToParts = page.locator('#bricksLibraryModal button').filter({ hasText: /Back to Parts/i }).first();
  if (await backToParts.isVisible()) {
    await backToParts.click();
    await page.waitForTimeout(250);
  }
  await page.locator('[data-lib-tab="manage"]').click();
  await page.locator('#libTabManage').waitFor({ state: 'visible' });
  await shoot(page, outDir, 'bricks-library-manage.png');
  await page.locator('#btnCloseBricksLib').click();
  await page.locator('#bricksLibraryModal').waitFor({ state: 'hidden' });

  // 4. Keyboard Shortcuts launched from Settings
  if (!(await page.locator('#settingsModal').isVisible())) {
    await ensureMenuOpen(page, isMobile);
    await page.locator('#menuSettingsBtn').click();
    await page.locator('#settingsModal').waitFor({ state: 'visible' });
  }
  await page.locator('#btnSettingsShortcuts').click();
  await page.locator('#shortcutsModal').waitFor({ state: 'visible' });
  await shoot(page, outDir, 'keyboard-shortcuts.png');
  await page.locator('#btnCloseShortcuts').click();
  await page.locator('#shortcutsModal').waitFor({ state: 'hidden' });
  if (await page.locator('#settingsModal').isVisible()) {
    await page.locator('#btnCloseSettings').click();
    await page.locator('#settingsModal').waitFor({ state: 'hidden' });
  }

  // 5. Missing Parts modal
  await closeMenuOnMobile(page, isMobile);
  await page.locator('#fileInput').setInputFiles({
    name: 'missing-part-example.ldr',
    mimeType: 'text/plain',
    buffer: Buffer.from(MISSING_PART_LDR, 'utf8'),
  });
  await page.locator('#missingPartsModal').waitFor({ state: 'visible' });
  await shoot(page, outDir, 'missing-parts.png');
  const mpCancel = page.locator('#mpBtnCancel, #btnCloseMissingParts').first();
  if (await mpCancel.isVisible()) {
    await mpCancel.click();
  } else {
    await page.keyboard.press('Escape');
  }
  await page.locator('#missingPartsModal').waitFor({ state: 'hidden' });

  // 6. Step Generation slicing screenshot with AmeniPOD / primary real Drive model
  await uploadFile(page, SLICING_MODEL);
  await waitForImportWizard(page);
  await page.locator('#impWizItemsList button[data-wiz-section="slicing"]').click();
  await page.locator('#importModal').waitFor({ state: 'visible' });
  await page.locator('#impLoadingOverlay').waitFor({ state: 'hidden', timeout: 30_000 });
  await page.waitForTimeout(800);
  await shoot(page, outDir, 'step-generation.png');
  await page.locator('#btnBackStepGenWizard').click();
  await page.locator('#importWizardModal').waitFor({ state: 'visible' });
  // Cancel if slicing model differs from primary model, otherwise keep going
  if (SLICING_MODEL !== PRIMARY_MODEL) {
    const wizCancel = page.locator('#impWizBtnCancel, #btnCloseImportWizard').first();
    if (await wizCancel.isVisible()) await wizCancel.click();
    else await page.keyboard.press('Escape');
    await page.locator('#importWizardModal').waitFor({ state: 'hidden' });
    await uploadFile(page, PRIMARY_MODEL);
    await waitForImportWizard(page);
  }

  // 7. Import Wizard
  await shoot(page, outDir, 'import-wizard.png');

  // Generate manual from real Google Drive model
  await page.locator('#impWizBtnGenerate').click();
  await page.locator('#importWizardModal').waitFor({ state: 'hidden', timeout: 60_000 });
  await page.locator('#pageFrame').waitFor({ state: 'visible', timeout: 60_000 });
  await closeMenuOnMobile(page, isMobile);
  // Wait for hero render + transient import toast to dismiss
  await page.waitForTimeout(4200);

  // 8. Front Cover Page
  await shoot(page, outDir, 'cover-page.png');

  // 9. Front Cover 3D Model Selected (Direct Camera)
  const coverHeroPick = page.locator('#pageFrame [data-hero-pick="true"]').first();
  if (await coverHeroPick.isVisible()) {
    await coverHeroPick.click();
    await page.waitForTimeout(450);
    await shoot(page, outDir, 'cover-camera-mode.png');
  }

  // 10. Front Cover Customization Menu (⋯)
  if (!(await page.locator('#contextOverflowMenu').isVisible())) {
    await page.locator('#btnContextMenu').click();
  }
  await page.locator('#contextOverflowMenu').waitFor({ state: 'visible' });
  await page.waitForTimeout(250);
  await shoot(page, outDir, 'cover-page-mode.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  // Navigate to a rich mid-build step page (page ~4 or 5)
  for (let i = 0; i < 5; i++) {
    if (await page.locator('#nextPage').isDisabled()) break;
    await page.locator('#nextPage').click();
    await page.waitForTimeout(600);
  }
  // Ensure we are on a step page
  if ((await page.locator('#pageFrame [data-step-visual]').count()) === 0) {
    await page.locator('#firstPage').click();
    await page.waitForTimeout(400);
    for (let i = 0; i < 6; i++) {
      await page.locator('#nextPage').click();
      await page.waitForTimeout(550);
      if ((await page.locator('#pageFrame [data-step-visual]').count()) > 0) break;
    }
  }
  await page.waitForTimeout(700);

  // 11. Step Page (Default Pan & Zoom)
  await shoot(page, outDir, 'step-page.png');

  // 12. Step Selected (Live 3D Camera)
  const firstStepSlot = page.locator('#pageFrame .step-slot').first();
  if (await firstStepSlot.isVisible()) {
    const slotBox = await firstStepSlot.boundingBox();
    const clickPos = slotBox
      ? { x: Math.max(8, Math.min(20, slotBox.width * 0.1)), y: Math.max(24, slotBox.height - 16) }
      : { x: 16, y: 120 };
    await firstStepSlot.click({ position: clickPos });
    await page.waitForTimeout(450);
    await shoot(page, outDir, 'step-mode.png');
  }

  // 13. Step Contextual Overflow Menu (⋯)
  if (!(await page.locator('#contextOverflowMenu').isVisible())) {
    await page.locator('#btnContextMenu').click();
  }
  await page.locator('#contextOverflowMenu').waitFor({ state: 'visible' });
  await page.waitForTimeout(250);
  await shoot(page, outDir, 'step-mode-layout.png');

  // 14. Apply Camera to Steps dialog
  const applyCameraBtn = page.locator('#menuApplyAngleBtn');
  if (await applyCameraBtn.isVisible()) {
    await applyCameraBtn.click();
    await page.locator('#applyAngleModal').waitFor({ state: 'visible' });
    await page.waitForTimeout(500);
    await shoot(page, outDir, 'apply-camera-range.png');
    await page.locator('#btnCancelApplyAngle').click();
    await page.locator('#applyAngleModal').waitFor({ state: 'hidden' });
  } else {
    await page.keyboard.press('Escape');
  }

  // 15. Selected Parts (tap a PLI chip directly)
  const firstPliChip = page.locator('#pageFrame .pli-chip').first();
  if (await firstPliChip.isVisible()) {
    await firstPliChip.click();
    await page.waitForTimeout(450);
    await shoot(page, outDir, 'parts-mode.png');
  }
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  // 16. Pages & Steps Overview
  await page.locator('#btnPageOverview').click();
  await page.locator('#overviewModal').waitFor({ state: 'visible' });
  await page.waitForTimeout(800);
  await shoot(page, outDir, 'pages-overview.png');
  await page.locator('#btnCloseOverview').click();
  await page.locator('#overviewModal').waitFor({ state: 'hidden' });

  // 17. Style & Themes (Selector + Editor)
  await page.locator('#btnStylePop').click();
  await page.locator('#stylePopover').waitFor({ state: 'visible' });
  await shoot(page, outDir, 'style-selector.png');

  await page.locator('#themeStrip [role="option"][aria-selected="true"]').click();
  await page.locator('#styleEditorView').waitFor({ state: 'visible' });
  await shoot(page, outDir, 'style-editor.png');
  await page.locator('#btnStylePop').click();
  await page.locator('#stylePopover').waitFor({ state: 'hidden' });

  // 18. Page Setup
  await ensureMenuOpen(page, isMobile);
  await page.locator('#menuPageSetupBtn').click();
  await page.locator('#pageSetupModal').waitFor({ state: 'visible' });
  await shoot(page, outDir, 'page-setup.png');
  await page.locator('#btnClosePageSetup').click();
  await page.locator('#pageSetupModal').waitFor({ state: 'hidden' });

  // 19. Parts List Setup
  await closeMenuOnMobile(page, isMobile);
  await page.keyboard.press('l');
  await page.locator('#bomSetupModal').waitFor({ state: 'visible' });
  await shoot(page, outDir, 'parts-list-setup.png');
  await page.locator('#btnCloseBomSetup').click();
  await page.locator('#bomSetupModal').waitFor({ state: 'hidden' });

  // 20. Export & Print
  await closeMenuOnMobile(page, isMobile);
  await page.locator('#btnHeaderExport').click();
  await page.locator('#exportModal').waitFor({ state: 'visible' });
  await shoot(page, outDir, 'export-modal.png');
  await page.keyboard.press('Escape');
  await page.locator('#exportModal').waitFor({ state: 'hidden' });

  await ctx.close();
}

async function main() {
  if (!fs.existsSync(PRIMARY_MODEL)) {
    throw new Error(`Primary model not found: ${PRIMARY_MODEL}. Download Google Drive models to ${MODELS_DIR}.`);
  }
  console.log(`Primary model: ${path.basename(PRIMARY_MODEL)}`);
  console.log(`Slicing model: ${path.basename(SLICING_MODEL)}`);
  console.log(`Parts chunks:  ${PARTS_CHUNKS_DIR || '(none - procedural fallback)'}`);

  const server = await startStaticServer();
  try {
    const executablePath = resolveChromiumExecutable();
    const browser = await chromium.launch({
      ...(executablePath ? { executablePath } : {}),
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        '--disable-dev-shm-usage',
        '--font-render-hinting=none',
      ],
    });
    try {
      const onlyArg = process.argv.find((a) => a.startsWith('--only='))?.slice('--only='.length);
      if (!onlyArg || onlyArg === 'desktop') await capturePlatform(browser, 'desktop');
      if (!onlyArg || onlyArg === 'mobile') await capturePlatform(browser, 'mobile');
    } finally {
      await browser.close();
    }
  } finally {
    server.close();
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
