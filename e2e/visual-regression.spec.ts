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

  test('Umbrella cap separates wider upper plate from narrower lower plate', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'umbrella-cap-vertical-occlusion.ldr');
    await expectManualPageScreenshot(page, 'umbrella-cap-step-page-1.png');

    runtime.assertClean('Visual: Umbrella cap vertical occlusion');
  });

  test('Enclosed cavity places interior brick before roof plate without entrapment', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'enclosed-cavity-sandwich.ldr');
    await expectManualPageScreenshot(page, 'enclosed-cavity-step-page-1.png');

    runtime.assertClean('Visual: Enclosed cavity sandwich');
  });

  test('Hinged flap assembly builds hinge base before hinge top and flap', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'hinged-flap-assembly.ldr');
    await expectManualPageScreenshot(page, 'hinged-flap-step-page-1.png');

    runtime.assertClean('Visual: Hinged flap assembly');
  });

  test('Concave arch cutout preserves clean interior placement under arch curve', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'concave-arch-cutout.ldr');
    await expectManualPageScreenshot(page, 'concave-arch-step-page-1.png');

    runtime.assertClean('Visual: Concave arch cutout');
  });

  test('Detachable tiled roof stays distinct from smooth-tiled rim walls', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'detachable-tiled-roof.ldr');
    await expectManualPageScreenshot(page, 'detachable-tiled-roof-step-page-1.png');

    runtime.assertClean('Visual: Detachable tiled roof');
  });

  test('Dark bricks render legible light edges and red bricks get contrast-adaptive arrows', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'dark-bricks-and-red-arrow-contrast.ldr');
    await expectManualPageScreenshot(page, 'dark-bricks-contrast-step-page-1.png');

    runtime.assertClean('Visual: Dark bricks and red arrow contrast');
  });

  test('Minifigure exploded stack callout renders upright with clean stacking arrows', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'minifig-exploded-callout.ldr');
    await expectManualPageScreenshot(page, 'minifig-callout-step-page-1.png');

    runtime.assertClean('Visual: Minifigure exploded callout');
  });

  test('Inline micro-subassembly prop renders lidded container callout cleanly', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'inline-micro-subassembly-prop.ldr');
    await expectManualPageScreenshot(page, 'inline-prop-step-page-1.png');

    runtime.assertClean('Visual: Inline micro-subassembly prop');
  });

  test('Inverted-slope underside submodel anchors placement arrow on outer overhanging stud', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'inverted-slope-submodel-arrow.ldr');

    // Step through until we reach the upside-down underside pod attachment step (shows yellow ×1 submodel callout)
    const nextBtn = page.locator('#nextPage');
    let foundSubmodelAttach = false;
    for (let i = 0; i < 15; i++) {
      await waitForManualPageSettled(page);
      const isAttachPage = await page.evaluate(() => {
        const pf = document.getElementById('pageFrame');
        if (!pf) return false;
        if (pf.querySelector('[data-drag="callout"][data-callout-kind="subassembly"]')) return true;
        const txt = pf.textContent?.replace(/\s+/g, ' ').trim() || '';
        // Attached submodel pill shows `×1` (leading ×), distinct from PLI `1×` (trailing ×)
        return /(?:^|\s)×\s*1(?:\s|$)/.test(txt);
      });
      if (isAttachPage) {
        foundSubmodelAttach = true;
        break;
      }
      if (!(await nextBtn.isEnabled())) break;
      await nextBtn.click();
    }

    if (!foundSubmodelAttach) {
      throw new Error('Expected inverted-slope-submodel-arrow.ldr to produce an underside submodel attachment step');
    }
    await expectManualPageScreenshot(page, 'inverted-slope-submodel-arrow-attach.png');

    runtime.assertClean('Visual: Inverted-slope underside submodel arrow');
  });

  test('Hanging cantilever subassembly renders hanging cluster and top anchor cleanly', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'hanging-cantilever-subassembly.ldr');
    await expectManualPageScreenshot(page, 'hanging-cantilever-step-page-1.png');

    // Capture the standalone hanging submodel page and its attachment page
    const nextBtn = page.locator('#nextPage');
    for (let p = 2; p <= 3; p++) {
      if (!(await nextBtn.isEnabled())) break;
      await nextBtn.click();
      await waitForManualPageSettled(page);
      if ((await page.locator('#pageFrame [data-step-visual]').count()) > 0) {
        await expectManualPageScreenshot(page, `hanging-cantilever-step-page-${p}.png`);
      }
    }

    runtime.assertClean('Visual: Hanging cantilever subassembly');
  });

  test('Single base brick with repeated symmetric wheel hubs merges Step 1 with inline callout', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'single-base-repeated-wheel-hubs.ldr');
    await expectManualPageScreenshot(page, 'single-base-repeated-wheel-hubs-step-page-1.png');

    runtime.assertClean('Visual: Single base brick with repeated wheel hubs');
  });

  test('2x2 hanging bracket removes behind overlapping arrow and shortens front arrow tip cleanly before plate edge', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'arrow-overlapping-2x2-hanging-bracket.ldr');
    await expectManualPageScreenshot(page, 'arrow-overlapping-2x2-hanging-bracket-step-page-1.png');

    runtime.assertClean('Visual: 2x2 hanging bracket overlapping arrow removal');
  });

  test('Recessed pocket shortens vertical arrow so arrowhead tip remains fully visible above foreground wall', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'arrow-tip-shortened-recessed-pocket.ldr');
    await expectManualPageScreenshot(page, 'arrow-tip-shortened-recessed-pocket-step-page-1.png');

    runtime.assertClean('Visual: Recessed pocket arrow tip shortening');
  });

  test('Technic coupler keeps headless through-axle and retaining bush seated with dead-on 1:1 axle callout', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'technic-coupler-seated-axle.ldr');
    await expectManualPageScreenshot(page, 'technic-coupler-seated-axle-step-page-1.png');

    runtime.assertClean('Visual: Technic coupler seated headless axle');
  });

  test('32x32 baseplate renders all 1,024 hierarchical stug8 studs without dropping any', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'baseplate-32x32-complete-studs.ldr');
    await expectManualPageScreenshot(page, 'baseplate-32x32-complete-studs-step-page-1.png');

    runtime.assertClean('Visual: 32x32 baseplate complete studs');
  });

  test('Repeated black submodel callout renders one contrasting arrow per instance floating above furthest stud', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'repeated-black-submodel-callout-arrows.ldr');

    // Verify 2 distinct callout arrows with high-contrast (non-black) stroke on black pieces
    const leaderStats = await page.evaluate(() => {
      const host = document.querySelector('#pageFrame [data-callout-leaders]');
      if (!host) return null;
      const polys = Array.from(host.querySelectorAll('polyline'));
      const heads = Array.from(host.querySelectorAll('polygon'));
      const strokes = polys.map((p) => p.getAttribute('stroke') || '');
      return { polylineCount: polys.length, arrowHeadCount: heads.length, strokes };
    });
    if (!leaderStats || leaderStats.polylineCount !== 2 || leaderStats.arrowHeadCount !== 2) {
      throw new Error(`Expected 2 callout leader arrows for 2x repeated submodel, got: ${JSON.stringify(leaderStats)}`);
    }
    if (leaderStats.strokes.some((s) => /^#(?:0|1|2)/i.test(s))) {
      throw new Error(`Expected high-contrast non-black callout arrow stroke against black pieces, got: ${JSON.stringify(leaderStats)}`);
    }

    await expectManualPageScreenshot(page, 'repeated-black-submodel-callout-arrows-step-page-1.png');

    runtime.assertClean('Visual: Repeated black submodel callout arrows');
  });

  test('Minifigure placement in open-top elongated cabin keeps natural 3/4 isometric camera without degree numbers', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'minifig-open-cabin-camera.ldr');

    // Advance to the minifigure placement step (attachedMinifig PLI shows ×1 on the final cabin step)
    const nextBtn = page.locator('#nextPage');
    let foundPlacementPage = false;
    for (let i = 0; i < 15; i++) {
      await waitForManualPageSettled(page);
      const isMfPlacement = await page.evaluate(() => {
        const pf = document.getElementById('pageFrame');
        if (!pf) return false;
        const txt = pf.textContent?.replace(/\s+/g, ' ').trim() || '';
        // Minifigure attachment pill displays leading `×1` (distinct from normal PLI `1×`)
        return /(?:^|\s)×\s*1(?:\s|$)/.test(txt);
      });
      if (isMfPlacement) {
        foundPlacementPage = true;
        break;
      }
      if (!(await nextBtn.isEnabled())) break;
      await nextBtn.click();
    }

    if (!foundPlacementPage) {
      throw new Error('Expected minifig-open-cabin-camera.ldr to produce a minifigure placement step');
    }

    await expectManualPageScreenshot(page, 'minifig-open-cabin-camera-placement.png');

    runtime.assertClean('Visual: Minifigure open-cabin 3/4 isometric camera');
  });

  test('Clip-compatible 4L bar renders with 1:1 bar length callout inside C-clips', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'rod-with-1to1-callout.ldr');
    await expectManualPageScreenshot(page, 'rod-with-1to1-callout-step-page-1.png');

    runtime.assertClean('Visual: Rod with 1:1 callout');
  });

  test('C-clip snaps cleanly onto 1x2 handle bar through its open clip mouth', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'clip-on-bar-attachment.ldr');
    await expectManualPageScreenshot(page, 'clip-on-bar-attachment-step-page-1.png');

    runtime.assertClean('Visual: Clip on bar attachment');
  });

  test('Angled hinged flap builds upright first and emits a rotate-after-placing articulation step', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'hinged-piece-rotate-after-placing.ldr');
    await expectManualPageScreenshot(page, 'hinged-piece-rotate-after-placing-step-page-1.png');

    const nextBtn = page.locator('#nextPage');
    if (await nextBtn.isEnabled()) {
      await nextBtn.click();
      await waitForManualPageSettled(page);
      if ((await page.locator('#pageFrame [data-step-visual]').count()) > 0) {
        await expectManualPageScreenshot(page, 'hinged-piece-rotate-after-placing-step-page-2.png');
      }
    }

    runtime.assertClean('Visual: Hinged piece rotate after placing');
  });

  test('Repeated 10-part towers build on dedicated standalone submodel pages rather than an inline callout', async ({ page }) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await mountLocalPartsChunks(page);

    await loadRegressionFixtureToFirstStep(page, 'standalone-submodel-pages.ldr');
    await expectManualPageScreenshot(page, 'standalone-submodel-pages-step-page-1.png');

    const nextBtn = page.locator('#nextPage');
    for (let p = 2; p <= 3; p++) {
      if (!(await nextBtn.isEnabled())) break;
      await nextBtn.click();
      await waitForManualPageSettled(page);
      if ((await page.locator('#pageFrame [data-step-visual]').count()) > 0) {
        await expectManualPageScreenshot(page, `standalone-submodel-pages-step-page-${p}.png`);
      }
    }

    runtime.assertClean('Visual: Standalone non-callout submodel pages');
  });
});


