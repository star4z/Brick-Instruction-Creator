#!/usr/bin/env node
/**
 * Captures reproducible desktop (1280x800) and mobile (390x844) screenshots of
 * Brick Instruction Works for the multi-page user manual under docs/manual/.
 *
 * Usage:
 *   npm run build
 *   node scripts/capture-manual-screenshots.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'docs', 'images', 'manual');
const PORT = 4174;
const BASE_URL = `http://127.0.0.1:${PORT}`;

/**
 * Self-contained multi-chapter LDraw (.mpd) demo model ("Harbor Watchtower")
 * built strictly from standard procedural parts so screenshots render cleanly
 * offline with zero missing parts, including a minifigure and repeated lamps.
 */
const DEMO_MODEL_MPD = [
  '0 FILE harbor-watchtower.ldr',
  '0 Title: Harbor Watchtower',
  '0 Name: harbor-watchtower.ldr',
  '0 Author: Brick Instruction Works',
  // Minifigure Keeper (standing beside the watchtower)
  '1 1 -100 -28 20 1 0 0 0 1 0 0 0 1 970c00.dat',
  '1 4 -100 -60 20 1 0 0 0 1 0 0 0 1 973c01.dat',
  '1 14 -100 -84 20 1 0 0 0 1 0 0 0 1 3626c.dat',
  '1 15 -100 -100 20 1 0 0 0 1 0 0 0 1 3842a.dat',
  '0 STEP',
  // Step 1: Stone & water foundation plates
  '1 72 -40 0 0 1 0 0 0 1 0 0 0 1 3020.dat',
  '1 72 40 0 0 1 0 0 0 1 0 0 0 1 3020.dat',
  '1 1 -40 0 40 1 0 0 0 1 0 0 0 1 3020.dat',
  '1 1 40 0 40 1 0 0 0 1 0 0 0 1 3020.dat',
  '0 STEP',
  // Step 2: Lower red brick walls
  '1 4 -40 -24 0 1 0 0 0 1 0 0 0 1 3001.dat',
  '1 4 40 -24 0 1 0 0 0 1 0 0 0 1 3001.dat',
  '0 STEP',
  // Step 3: White stripe & upper tower bricks
  '1 15 -20 -48 0 1 0 0 0 1 0 0 0 1 3003.dat',
  '1 15 20 -48 0 1 0 0 0 1 0 0 0 1 3003.dat',
  '1 4 -20 -72 0 1 0 0 0 1 0 0 0 1 3003.dat',
  '1 4 20 -72 0 1 0 0 0 1 0 0 0 1 3003.dat',
  '0 STEP',
  // Step 4: Attach two identical harbor lamp subassemblies
  '1 16 -60 -8 40 1 0 0 0 1 0 0 0 1 dock-lamp.ldr',
  '1 16 60 -8 40 1 0 0 0 1 0 0 0 1 dock-lamp.ldr',
  '0 STEP',
  // Step 5: Lantern gallery deck & golden beacon
  '1 71 0 -80 0 1 0 0 0 1 0 0 0 1 3020.dat',
  '1 14 0 -104 0 1 0 0 0 1 0 0 0 1 3003.dat',
  '0 STEP',
  // Step 6: Dark blue roof cap
  '1 1 -20 -112 0 1 0 0 0 1 0 0 0 1 3023.dat',
  '1 1 20 -112 0 1 0 0 0 1 0 0 0 1 3023.dat',
  '1 0 0 -120 0 1 0 0 0 1 0 0 0 1 3022.dat',
  '0 STEP',
  '0 FILE dock-lamp.ldr',
  '0 Name: dock-lamp.ldr',
  '1 72 0 0 0 1 0 0 0 1 0 0 0 1 3024.dat',
  '1 0 0 -24 0 1 0 0 0 1 0 0 0 1 3005.dat',
  '0 STEP',
  '1 14 0 -32 0 1 0 0 0 1 0 0 0 1 3024.dat',
  '0 STEP',
].join('\n');

const MISSING_PART_LDR = [
  '0 Title: Missing Part Example',
  '0 Name: missing-part-example.ldr',
  '1 4 0 0 0 1 0 0 0 1 0 0 0 1 3001.dat',
  '1 1 0 -24 0 1 0 0 0 1 0 0 0 1 999999custom.dat',
  '0 STEP',
].join('\n');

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

async function waitForServer(url, timeoutMs = 20000) {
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
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

async function settle(page, ms = 450) {
  await page.evaluate(async () => {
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

async function shoot(page, filename) {
  await settle(page);
  const outPath = path.join(OUT_DIR, filename);
  await page.screenshot({ path: outPath, animations: 'disabled' });
  console.log(`Captured ${path.relative(ROOT, outPath)}`);
}

async function uploadDemoModel(page) {
  await page.locator('#fileInput').setInputFiles({
    name: 'harbor-watchtower.mpd',
    mimeType: 'text/plain',
    buffer: Buffer.from(DEMO_MODEL_MPD, 'utf8'),
  });
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const server = spawn(
    'npx',
    ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] },
  );

  try {
    await waitForServer(BASE_URL);

    const executablePath = resolveChromiumExecutable();
    const browser = await chromium.launch({
      ...(executablePath ? { executablePath } : {}),
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        '--disable-dev-shm-usage',
      ],
    });

    try {
      // ================================================================
      // DESKTOP SCREENSHOTS (1280 x 800)
      // ================================================================
      const desktopCtx = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        deviceScaleFactor: 1,
      });
      const page = await desktopCtx.newPage();
      await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => route.abort('failed'));

      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.locator('#emptyState').waitFor({ state: 'visible' });

      // 01. Welcome screen
      await shoot(page, '01-welcome.png');

      // 14. Bricks Library (browse + 3D preview of 3001 Brick 2 x 4)
      await page.locator('#menuBricksLibBtn').click();
      await page.locator('#bricksLibraryModal').waitFor({ state: 'visible' });
      const builtInFilter = page.locator('#bricksLibraryModal button').filter({ hasText: /^Built-in/i }).first();
      if (await builtInFilter.isVisible()) await builtInFilter.click();
      await page.locator('#libSearchInput').fill('3001');
      await page.waitForTimeout(450);
      const firstPartCard = page.locator('#libBrowseGrid button, #libBrowseGrid [role="button"], #libBrowseGrid > div').first();
      if (await firstPartCard.isVisible()) await firstPartCard.click();
      await page.waitForTimeout(600);
      await shoot(page, '14-bricks-library.png');
      await page.locator('[data-lib-tab="manage"]').click();
      await page.locator('#libTabManage').waitFor({ state: 'visible' });
      await shoot(page, '22-bricks-library-manage.png');
      await page.locator('#btnCloseBricksLib').click();
      await page.locator('#bricksLibraryModal').waitFor({ state: 'hidden' });

      // 16. App Settings
      await page.locator('#menuSettingsBtn').click();
      await page.locator('#settingsModal').waitFor({ state: 'visible' });
      await shoot(page, '16-settings.png');
      await page.locator('#btnCloseSettings').click();
      await page.locator('#settingsModal').waitFor({ state: 'hidden' });

      // 17. Keyboard Shortcuts
      await page.locator('#menuShortcutsBtn').click();
      await page.locator('#shortcutsModal').waitFor({ state: 'visible' });
      await shoot(page, '17-keyboard-shortcuts.png');
      await page.locator('#btnCloseShortcuts').click();
      await page.locator('#shortcutsModal').waitFor({ state: 'hidden' });

      // 23. Missing Parts Modal (cancel afterward before loading clean demo model)
      await page.locator('#fileInput').setInputFiles({
        name: 'missing-part-example.ldr',
        mimeType: 'text/plain',
        buffer: Buffer.from(MISSING_PART_LDR, 'utf8'),
      });
      await page.locator('#missingPartsModal').waitFor({ state: 'visible' });
      await shoot(page, '23-missing-parts.png');
      const mpCancel = page.locator('#mpBtnCancel, #btnCloseMissingParts').first();
      if (await mpCancel.isVisible()) {
        await mpCancel.click();
      } else {
        await page.keyboard.press('Escape');
      }
      await page.locator('#missingPartsModal').waitFor({ state: 'hidden' });

      // Upload demo model -> Import Wizard
      await uploadDemoModel(page);
      await page.locator('#importWizardModal').waitFor({ state: 'visible' });
      await shoot(page, '02-import-wizard.png');

      // 03. Step Generation (Slicing) from Import Wizard
      await page.locator('#impWizItemsList button[data-wiz-section="slicing"]').click();
      await page.locator('#importModal').waitFor({ state: 'visible' });
      await page.locator('#impLoadingOverlay').waitFor({ state: 'hidden' });
      await page.waitForTimeout(500);
      await shoot(page, '03-step-generation.png');
      await page.locator('#btnBackStepGenWizard').click();
      await page.locator('#importWizardModal').waitFor({ state: 'visible' });

      // Generate manual
      await page.locator('#impWizBtnGenerate').click();
      await page.locator('#importWizardModal').waitFor({ state: 'hidden' });
      await page.locator('#pageFrame').waitFor({ state: 'visible' });
      // Wait for transient import toast to dismiss so Cover Page screenshot is clean
      await page.waitForTimeout(3800);

      // 04. Front Cover Page
      await shoot(page, '04-cover-page.png');

      // 19. Front Cover Camera Mode
      const coverCamBtn = page.locator('#modePill [data-mode="camera"]');
      if (await coverCamBtn.isVisible()) {
        await coverCamBtn.click();
        await page.locator('#contextOverlay').waitFor({ state: 'visible' });
        await shoot(page, '19-cover-camera-mode.png');
      }

      // 20. Front Cover Page Mode
      const coverPageBtn = page.locator('#modePill [data-mode="page"]');
      if (await coverPageBtn.isVisible()) {
        await coverPageBtn.click();
        await page.locator('#contextOverlay').waitFor({ state: 'visible' });
        await shoot(page, '20-cover-page-mode.png');
      }
      await page.locator('#modePill [data-mode="pan"]').click();

      // Navigate to a step page (advance until we hit a step page with visuals)
      for (let i = 0; i < 6; i++) {
        await page.locator('#nextPage').click();
        await page.waitForTimeout(450);
        const hasStep = (await page.locator('#pageFrame [data-step-visual]').count()) > 0;
        if (hasStep) {
          // If page 2 is a minifigure or early step, advance one more if available to show richer build
          const hasNext = !(await page.locator('#nextPage').isDisabled());
          if (i === 0 && hasNext) {
            await page.locator('#nextPage').click();
            await page.waitForTimeout(550);
            const stillStep = (await page.locator('#pageFrame [data-step-visual]').count()) > 0;
            if (!stillStep) {
              await page.locator('#prevPage').click();
              await page.waitForTimeout(450);
            }
          }
          break;
        }
      }

      // 05. Step Page (Pan mode)
      await shoot(page, '05-step-page.png');

      // 07. Step Mode active (Camera tab)
      await page.locator('#modePill [data-mode="step"]').click();
      await page.locator('#contextOverlay').waitFor({ state: 'visible' });
      await shoot(page, '07-step-mode.png');

      // 21. Step Mode Layout tab
      const stepLayoutTab = page.locator('#contextOverlay button').filter({ hasText: /^Layout$/i }).first();
      if (await stepLayoutTab.isVisible()) {
        await stepLayoutTab.click();
        await shoot(page, '21-step-mode-layout.png');
        const stepCamTab = page.locator('#contextOverlay button').filter({ hasText: /^Camera$/i }).first();
        if (await stepCamTab.isVisible()) await stepCamTab.click();
      }

      // 08. Apply Camera to Steps dialog
      const applyCameraBtn = page
        .locator('#contextOverlay button')
        .filter({ hasText: /Apply to Steps|Apply Camera|Steps…/i })
        .first();
      if (await applyCameraBtn.isVisible()) {
        await applyCameraBtn.click();
        await page.locator('#applyAngleModal').waitFor({ state: 'visible' });
        await shoot(page, '08-apply-camera-range.png');
        await page.locator('#btnCancelApplyAngle').click();
        await page.locator('#applyAngleModal').waitFor({ state: 'hidden' });
      }

      // 09. Parts Mode active
      await page.locator('#modePill [data-mode="parts"]').click();
      await page.locator('#contextOverlay').waitFor({ state: 'visible' });
      await shoot(page, '09-parts-mode.png');
      await page.locator('#modePill [data-mode="pan"]').click();

      // 06. Pages & Steps Overview Modal
      await page.locator('#btnPageOverview').click();
      await page.locator('#overviewModal').waitFor({ state: 'visible' });
      await page.waitForTimeout(600);
      await shoot(page, '06-pages-overview.png');
      await page.locator('#btnCloseOverview').click();
      await page.locator('#overviewModal').waitFor({ state: 'hidden' });

      // 10. Style & Themes Popover (Theme Selector)
      await page.locator('#btnStylePop').click();
      await page.locator('#stylePopover').waitFor({ state: 'visible' });
      await shoot(page, '10-style-selector.png');

      // 11. Style & Themes Popover (Theme Editor)
      await page.locator('#themeStrip [role="option"][aria-selected="true"]').click();
      await page.locator('#styleEditorView').waitFor({ state: 'visible' });
      await shoot(page, '11-style-editor.png');
      await page.locator('#btnStylePop').click();
      await page.locator('#stylePopover').waitFor({ state: 'hidden' });

      // 12. Page Setup Modal
      await page.locator('#menuPageSetupBtn').click();
      await page.locator('#pageSetupModal').waitFor({ state: 'visible' });
      await shoot(page, '12-page-setup.png');
      await page.locator('#btnClosePageSetup').click();
      await page.locator('#pageSetupModal').waitFor({ state: 'hidden' });

      // 13. Parts List (BOM) Setup Modal
      await page.locator('#menuBomSetupBtn').click();
      await page.locator('#bomSetupModal').waitFor({ state: 'visible' });
      await shoot(page, '13-parts-list-setup.png');
      await page.locator('#btnCloseBomSetup').click();
      await page.locator('#bomSetupModal').waitFor({ state: 'hidden' });

      // 15. Export & Print Modal
      await page.locator('#btnHeaderExport').click();
      await page.locator('#exportModal').waitFor({ state: 'visible' });
      await shoot(page, '15-export-modal.png');
      await page.locator('#btnCloseExport').click();
      await page.locator('#exportModal').waitFor({ state: 'hidden' });

      await desktopCtx.close();

      // ================================================================
      // MOBILE SCREENSHOT (390 x 844)
      // ================================================================
      const mobileCtx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      });
      const mPage = await mobileCtx.newPage();
      await mPage.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => route.abort('failed'));

      await mPage.goto(BASE_URL, { waitUntil: 'networkidle' });
      await uploadDemoModel(mPage);
      await mPage.locator('#importWizardModal').waitFor({ state: 'visible' });
      await mPage.locator('#impWizBtnGenerate').click();
      await mPage.locator('#importWizardModal').waitFor({ state: 'hidden' });
      await mPage.locator('#pageFrame').waitFor({ state: 'visible' });
      await mPage.waitForTimeout(500);

      // Navigate to a step page on mobile
      for (let i = 0; i < 6; i++) {
        await mPage.locator('#nextPage').click();
        await mPage.waitForTimeout(450);
        if ((await mPage.locator('#pageFrame [data-step-visual]').count()) > 0) {
          const hasNext = !(await mPage.locator('#nextPage').isDisabled());
          if (i === 0 && hasNext) {
            await mPage.locator('#nextPage').click();
            await mPage.waitForTimeout(550);
          }
          break;
        }
      }
      await shoot(mPage, '18-mobile-workspace.png');
      await mobileCtx.close();
    } finally {
      await browser.close();
    }
  } finally {
    server.kill('SIGKILL');
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
