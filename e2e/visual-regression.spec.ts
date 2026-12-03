import { test } from '@playwright/test';
import { attachRuntimeIssueCollector } from './auditHelpers';
import {
  expectManualPageScreenshot,
  findLocalPartsChunksDir,
  loadRegressionFixtureToFirstStep,
  mountLocalPartsChunks,
  waitForManualPageSettled,
} from './visualHelpers';

/**
 * Targeted 3D Visual Regression Suite
 *
 * Each test loads a minimal `.ldr` fixture from `e2e/fixtures/regression/` that
 * isolates a single geometric/step-generation edge case and screenshots ONLY the
 * rendered manual page (`#pageFrame`), not surrounding editor chrome.
 *
 * Policy: keep rendering/styling changes and step-generation changes in separate
 * commits/CLs so baseline updates (`npm run test:visual:update`) are always
 * intentional and never mask unintended step-grouping regressions.
 */
test.describe('3D Visual Regression Fixtures', () => {
  test.describe.configure({ mode: 'serial' });
  // Run once on desktop viewport (manual #pageFrame geometry is viewport-independent;
  // mobile chrome layout is audited separately in e2e/ui-audit.spec.ts).
  test.skip(({ isMobile }) => isMobile, '3D visual baselines are captured on desktop project only');
  test.skip(
    () => !findLocalPartsChunksDir(),
    'Local parts-chunks/ directory not present; mount thirdparty/parts-chunks to run 3D visual baselines',
  );

  test('Technic axle & liftarm assembly renders cleanly with buildable step order', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'technic-axle-liftarm-assembly.ldr');
    await expectManualPageScreenshot(page, 'technic-axle-liftarm-step-page-1.png');

    runtime.assertClean('Visual: Technic axle & liftarm assembly');
  });

  test('Technic plates with holes stay visually distinct from identical-footprint standard plates', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'technic-plate-vs-standard-plate.ldr');
    await expectManualPageScreenshot(page, 'technic-plate-vs-standard-plate-step-page-1.png');

    runtime.assertClean('Visual: Technic plate vs standard plate');
  });

  test('SNOT wall brick stays in structural wall step while hanging tiles attach cleanly', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'snot-wall-brick-with-hanging-tiles.ldr');
    await expectManualPageScreenshot(page, 'snot-wall-brick-step-page-1.png');

    // If the model spans a second step page, capture it too so both wall & hanging-tile steps are verified
    const nextBtn = page.locator('#nextPage');
    if (await nextBtn.isEnabled()) {
      await nextBtn.click();
      await waitForManualPageSettled(page);
      if ((await page.locator('#pageFrame [data-step-visual]').count()) > 0) {
        await expectManualPageScreenshot(page, 'snot-wall-brick-step-page-2.png');
      }
    }

    runtime.assertClean('Visual: SNOT wall brick with hanging tiles');
  });
});
