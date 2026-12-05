import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';


function readStudioRuntimeSource(): string {
  const parts = [fs.readFileSync(path.resolve(process.cwd(), 'src/studioRuntime.ts'), 'utf8')];
  const runtimeDir = path.resolve(process.cwd(), 'src/runtime');
  if (fs.existsSync(runtimeDir)) {
    const files = fs.readdirSync(runtimeDir).filter((f) => f.endsWith('.ts')).sort();
    for (const f of files) {
      parts.push(fs.readFileSync(path.join(runtimeDir, f), 'utf8'));
    }
  }
  return parts.join('\n');
}

describe('studioRuntime safety checks', () => {
  it('has no @ts-nocheck directives in studioRuntime.ts or src/runtime modules (enforced by tsc --noEmit)', () => {
    const files = [path.resolve(process.cwd(), 'src/studioRuntime.ts')];
    const runtimeDir = path.resolve(process.cwd(), 'src/runtime');
    if (fs.existsSync(runtimeDir)) {
      for (const f of fs.readdirSync(runtimeDir).filter((n) => n.endsWith('.ts')).sort()) {
        files.push(path.join(runtimeDir, f));
      }
    }
    const offenders = files.filter((f) => /@ts-nocheck/.test(fs.readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('implements procedural geometry for every shape declared in PARTS_CATALOG', () => {
    const sourceText = readStudioRuntimeSource();

    const catalogMatch = sourceText.match(/const PARTS_CATALOG(?:[^=]*)?= \{([\s\S]*?)\n\};/);
    expect(catalogMatch).not.toBeNull();
    const declaredShapes = new Set<string>();
    for (const m of catalogMatch![1].matchAll(/shape:\s*'([^']+)'/g)) {
      declaredShapes.add(m[1]);
    }
    expect(declaredShapes.size).toBeGreaterThanOrEqual(20);

    const emitStart = sourceText.indexOf('const emitSingleLeaf =');
    const emitEnd = sourceText.indexOf('const emitPart =', emitStart);
    expect(emitStart).toBeGreaterThan(-1);
    expect(emitEnd).toBeGreaterThan(emitStart);
    const emitBody = sourceText.slice(emitStart, emitEnd);

    const unhandled = Array.from(declaredShapes).filter(
      (shape) => !emitBody.includes(`def.shape === '${shape}'`),
    );
    expect(unhandled).toEqual([]);
  });

  it('applies Style Rendering Style (lighting, outlines, outline weight) to Bricks Library thumbnails and 3D inspector', () => {
    const sourceText = readStudioRuntimeSource();

    const fnStart = sourceText.indexOf('function getLibRenderStyleState(');
    const fnEnd = sourceText.indexOf('function stopLibThumbQueue(', fnStart);
    expect(fnStart).toBeGreaterThan(-1);
    expect(fnEnd).toBeGreaterThan(fnStart);
    const fnBody = sourceText.slice(fnStart, fnEnd);

    expect(fnBody).toContain('function buildLibThumbCacheKey(');
    expect(fnBody).toContain('function drawLibPartMesh(');
    expect(fnBody).toContain('sanitizeStepLightingMode(');
    expect(fnBody).toContain('photo.renderToCanvas(mesh');
    expect(fnBody).toContain("unlit: style.stepLighting === 'none'");
    expect(fnBody).toContain('starkBlackOutlines: style.starkBlackOutlines');
    expect(fnBody).toContain('outlineLineWeight: style.outlineLineWeight');
    expect(fnBody).toContain('heroQuality: true, includeHeroEdges: true');
    expect(fnBody).toContain('tightFit: true');

    // Enqueue lookup must share the style-aware cache key helper
    const enqStart = sourceText.indexOf('function enqueueLibThumbImg(');
    const enqEnd = sourceText.indexOf('function observeLibThumbImgs(', enqStart);
    expect(enqStart).toBeGreaterThan(-1);
    expect(enqEnd).toBeGreaterThan(enqStart);
    expect(sourceText.slice(enqStart, enqEnd)).toContain('buildLibThumbCacheKey(');
  });

  it('uses camera-relative primary and secondary light sources in WebGLBrickEngine', () => {
    const engBody = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/webglEngine.ts'), 'utf8');

    expect(engBody).toContain('uniform vec3 uEyePos;');
    expect(engBody).toContain('uniform vec3 uKeyDir;');
    expect(engBody).toContain('uniform vec3 uFillDir;');
    expect(engBody).toContain('uniform vec3 uRimDir;');
    expect(engBody).toContain('uniform vec3 uCamUp;');
    expect(engBody).toContain('shadeAbsPlastic(');
    expect(engBody).toContain('sampleStudioAbsEnv(');
    expect(engBody).toContain('computePreviewLightDirs(right, up, forward)');
    expect(engBody).toContain('this.loc.tEyePos');
    expect(engBody).toContain('this.loc.xEyePos');
    expect(engBody).toContain('this.loc.tFillDir');
    expect(engBody).toContain('this.loc.xFillDir');
  });

  it('renders step, library, and import previews at HiDPI resolution', () => {
    const sourceText = readStudioRuntimeSource();

    const thumbMatch = sourceText.match(/const LIB_THUMB_SIZE = (\d+);/);
    const inspectorMatch = sourceText.match(/const LIB_INSPECTOR_SIZE = (\d+);/);
    expect(thumbMatch).not.toBeNull();
    expect(inspectorMatch).not.toBeNull();
    expect(Number(thumbMatch![1])).toBeGreaterThanOrEqual(300);
    expect(Number(inspectorMatch![1])).toBeGreaterThanOrEqual(768);
    expect(sourceText).toContain('function getPreviewResolutionScale()');
    expect(sourceText).toContain('const resScale = getPreviewResolutionScale();');
    expect(sourceText).toContain('computeStepSlotRenderSize(');
    expect(sourceText).toContain('computePdfPagePixelDimensions(');
    expect(sourceText).toContain('function refreshStepModelsForZoom()');
  });

  it('renders Pages & Steps list with cached HiDPI lazy step & page previews', () => {
    const sourceText = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/menuAndOverview.ts'), 'utf8');

    const fnStart = sourceText.indexOf('function renderOverviewModal(');
    expect(fnStart).toBeGreaterThan(-1);
    const fnBody = sourceText.slice(fnStart);

    expect(fnBody).toContain('computeOverviewThumbDimensions(resScale)');
    expect(fnBody).toContain('buildStepPreviewCacheKey(');
    expect(fnBody).toContain('buildPagePreviewCacheKey(');
    expect(fnBody).toContain('observeOverviewThumbs(');
    expect(fnBody).toContain('applyThemeBackgroundToElement(');
  });

  it('wires jump-to-top and jump-to-bottom arrows in the Pages & Steps overview list', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    expect(html).toContain('id="btnOverviewJumpTop"');
    expect(html).toContain('id="btnOverviewJumpBottom"');
    const jumpTopChunk = html.slice(html.indexOf('id="btnOverviewJumpTop"'), html.indexOf('id="btnOverviewJumpBottom"'));
    const jumpBottomStart = html.indexOf('id="btnOverviewJumpBottom"');
    const jumpBottomChunk = html.slice(jumpBottomStart, html.indexOf('</button>', jumpBottomStart));
    expect(jumpTopChunk).toContain('<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>');
    expect(jumpTopChunk).not.toContain('M5 4h14');
    expect(jumpBottomChunk).toContain('<path d="m5 12 7 7 7-7"/><path d="M12 5v14"/>');
    expect(jumpBottomChunk).not.toContain('M5 20h14');
    expect(runtime).toContain('computeScrollJumpVisibility');
    expect(runtime).toContain('function syncOverviewScrollButtons()');
    expect(runtime).toContain('function scrollOverviewListTo(');
  });

  it('wires jump-to-first and jump-to-last buttons in the page navigation pill', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    expect(html).toContain('id="firstPage"');
    expect(html).toContain('id="lastPage"');
    expect(runtime).toContain('computePageNavigationState');
    expect(runtime).toContain('resolvePageNavigationTarget');
    expect(runtime).toContain("navigatePage('first')");
    expect(runtime).toContain("navigatePage('last')");
  });

  it('tints the entire model one color for Single Continuous Build in Section Colors mode', () => {
    const sourceText = readStudioRuntimeSource();

    const fnStart = sourceText.indexOf('function getPreviewPartMaps()');
    const fnEnd = sourceText.indexOf('function rebuildAndDrawImportPreview()', fnStart);
    expect(fnStart).toBeGreaterThan(-1);
    expect(fnEnd).toBeGreaterThan(fnStart);
    const fnBody = sourceText.slice(fnStart, fnEnd);

    expect(fnBody).toMatch(/const partColorOverrides[^=]*= impState\.colorMode === 'sections' \? \{\} : null;/);
    expect(fnBody).toContain('SECTION_PREVIEW_PALETTE[0]');
  });

  it('keeps front and back cover Brick Instruction Works attribution non-editable with Made with and QR hint copy', () => {
    const runtime = readStudioRuntimeSource();

    // No QR code toggle or back-cover credit editor input in overlay controls
    expect(runtime).not.toContain('id="covQrToggle"');
    expect(runtime).not.toContain('#covQrToggle');
    expect(runtime).not.toContain('placeholder="Back cover text"');

    // Front cover no longer splits "Brick Instruction" and "Works" across two lines
    expect(runtime).not.toContain('>Brick Instruction<');
    expect(runtime).not.toContain("fillText('Brick Instruction'");

    // Both live DOM and PDF canvas render Made with, unified PROGRAM_NAME, QR hint, and fixed back credit
    expect(runtime.match(/COVER_MADE_WITH_LABEL/g)?.length).toBeGreaterThanOrEqual(3);
    expect(runtime.match(/COVER_QR_HINT_TEXT/g)?.length).toBeGreaterThanOrEqual(4);
    expect(runtime.match(/BACK_COVER_CREDIT/g)?.length).toBeGreaterThanOrEqual(4);
  });

  it('replaces inline page break instructions with `?` help tooltip triggers on Page Break buttons', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    // Always-visible instructions copy removed from overview modal & step/page controls
    expect(html).not.toContain('locks a step to the start of a new page so editing earlier steps');
    expect(runtime).not.toContain('Pins a page break before Step ${step.num} so adding, splitting, or merging earlier steps');

    // Global tooltip exists in index.html, while overviewPinsBar is removed from Pages & Steps Overview
    expect(html).toContain('id="pageBreakHelpTooltip"');
    expect(html).not.toContain('id="overviewPinsBar"');

    // Overflow menu exposes Page Break toggle and Clear All; Overview no longer renders per-step page breaks
    expect(runtime).toContain('id="menuPageBreakBtn"');
    expect(runtime).toContain('id="menuClearBreaksBtn"');
    expect(runtime).not.toContain('class="ov-step-pin');
    expect(runtime).toContain('function showPageBreakHelpTooltip(');
    expect(runtime).toContain('function hidePageBreakHelpTooltip(');
    expect(runtime).toContain('computeHelpTooltipPosition(');
    expect(runtime).toContain('getPageBreakHelpExplanation(');
  });

  it('wires direct tap-to-select navigation, top selection bar with Snap & Reset, 3-dots menu, and live Cover/Complete + Step 3D camera controls', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const sourceText = readStudioRuntimeSource();

    expect(html).not.toContain('id="modePill"');
    expect(html).toContain('id="selectionBar"');
    expect(html).toContain('id="btnNavHelp"');
    expect(html).toContain('id="navHelpModal"');
    expect(html).toContain('id="btnContextMenu"');
    expect(html).toContain('id="contextOverflowMenu"');
    expect(html).toContain('popover-tail context-popover-tail popover-tail-right');
    expect(html).toContain('id="contextOverflowMenuBody"');
    expect(html).toContain('id="stepNoteDialogModal"');
    expect(html).toContain('id="pageEditDialogModal"');

    expect(sourceText).toContain('function renderSelectionBar(');
    expect(sourceText).toContain('function renderContextOverflowMenu(');
    expect(sourceText).toContain('function bindHeroCameraInteractions(');
    expect(sourceText).toContain('id="liveHeroCanvas"');
    expect(sourceText).toContain('id="btnCameraSnap"');
    expect(sourceText).toContain('id="btnContextReset"');
    expect(sourceText).toContain('snapCameraAngles(');
    expect(sourceText).toContain('rotateCameraAzimuth(');
    expect(sourceText).not.toContain('hero-corner-btn');
    expect(sourceText).not.toContain('class="corner-btn');
    expect(sourceText).not.toContain('openStepEditModal');
    expect(sourceText).not.toContain('closeStepEditModal');

    // Regression guard: drag-to-orbit must always read/write the live coverMeta/completeMeta state ref.
    const heroFnStart = sourceText.indexOf('function bindHeroCameraInteractions(');
    const heroFnEnd = sourceText.indexOf('function bindStepPageInteractions(', heroFnStart);
    expect(heroFnStart).toBeGreaterThan(-1);
    expect(heroFnEnd).toBeGreaterThan(heroFnStart);
    const heroFnBody = sourceText.slice(heroFnStart, heroFnEnd);
    expect(heroFnBody).toContain('const getHeroMeta = () => (isCover ? state.coverMeta : state.completeMeta);');
    expect(heroFnBody).not.toContain('const meta = isCover ? state.coverMeta : state.completeMeta;');
  });

  it('wires Rendering Style lighting (None/Standard/Studio), outlines, and fades inside Style popover', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    const popStart = html.indexOf('id="stylePopover"');
    const popEnd = html.indexOf('id="overviewModal"');
    expect(popStart).toBeGreaterThan(-1);
    expect(popEnd).toBeGreaterThan(popStart);
    const popChunk = html.slice(popStart, popEnd);
    const renderStyleIdx = popChunk.indexOf('>Rendering Style<');
    const stepDisplayIdx = popChunk.indexOf('>Step Display<');
    expect(renderStyleIdx).toBeGreaterThan(-1);
    expect(stepDisplayIdx).toBeGreaterThan(renderStyleIdx);
    const renderStyleChunk = popChunk.slice(renderStyleIdx, stepDisplayIdx);

    expect(renderStyleChunk).toContain('data-step-lighting="none"');
    expect(renderStyleChunk).toContain('data-step-lighting="standard"');
    expect(renderStyleChunk).toContain('data-step-lighting="studio"');
    expect(renderStyleChunk).toContain('data-arrow-style="off"');
    expect(renderStyleChunk.indexOf('id="arrowColorsWrap"')).toBeGreaterThan(renderStyleChunk.indexOf('data-arrow-style="3d"'));
    expect(renderStyleChunk.indexOf('id="arrowColor"')).toBeGreaterThan(renderStyleChunk.indexOf('id="arrowColorsWrap"'));
    expect(renderStyleChunk.indexOf('id="arrowFallbackColor"')).toBeGreaterThan(renderStyleChunk.indexOf('id="arrowColorsWrap"'));
    expect(renderStyleChunk).toContain('id="toggleOutlineAllParts"');
    expect(renderStyleChunk).toContain('id="toggleOutlineNewParts"');
    expect(renderStyleChunk).toContain('id="outlineNewPartsRow"');
    expect(renderStyleChunk).not.toContain('id="toggleAutoPlacementArrows"');
    expect(renderStyleChunk).not.toContain('id="toggleHighlight"');
    expect(renderStyleChunk).not.toContain('id="toggleStarkBlackOutlines"');
    expect(renderStyleChunk).not.toContain('data-hl-weight=');
    expect(renderStyleChunk).toContain('data-outline-weight="light"');
    expect(renderStyleChunk).toContain('data-outline-weight="extra-heavy"');
    expect(renderStyleChunk.indexOf('id="outlineThicknessRow"')).toBeGreaterThan(-1);
    expect(renderStyleChunk.indexOf('id="outlineThicknessRow"')).toBeLessThan(renderStyleChunk.indexOf('id="toggleOutlineAllParts"'));
    expect(renderStyleChunk).toContain('Fade Earlier Parts');

    expect(runtime).toContain("querySelectorAll('.step-lighting-chip')");
    expect(runtime).toContain("querySelectorAll('.outline-weight-chip')");
    expect(runtime).toContain('function renderStepWithStudioPhoto(');
    expect(runtime).toContain('uniform float uUnlit;');
    expect(runtime).toContain('stepLighting');
    expect(runtime).toContain('starkBlackOutlines');
    expect(runtime).toContain('highlightLineWeight');
    expect(runtime).toContain('outlineLineWeight');
  });

  it('keeps the Parts List live layout preview pinned above the scroll pane with valid paper preview dimensions', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    const modalStart = html.indexOf('id="bomSetupModal"');
    const previewHeaderIdx = html.indexOf('id="bomSetupPreviewHeader"', modalStart);
    const scrollIdx = html.indexOf('id="bomSetupScroll"', modalStart);
    const layoutPreviewIdx = html.indexOf('id="bomLayoutPreview"', modalStart);
    const anatomyPreviewIdx = html.indexOf('id="bomCellAnatomyPreview"', modalStart);
    const liveMetricsIdx = html.indexOf('id="bomLiveMetrics"', modalStart);

    expect(modalStart).toBeGreaterThan(-1);
    expect(previewHeaderIdx).toBeGreaterThan(modalStart);
    expect(scrollIdx).toBeGreaterThan(previewHeaderIdx);
    // All live preview pieces stay inside the pinned header before the scrollable settings container
    expect(layoutPreviewIdx).toBeGreaterThan(previewHeaderIdx);
    expect(layoutPreviewIdx).toBeLessThan(scrollIdx);
    expect(anatomyPreviewIdx).toBeGreaterThan(previewHeaderIdx);
    expect(anatomyPreviewIdx).toBeLessThan(scrollIdx);
    expect(liveMetricsIdx).toBeGreaterThan(previewHeaderIdx);
    expect(liveMetricsIdx).toBeLessThan(scrollIdx);

    const headerChunk = html.slice(previewHeaderIdx, scrollIdx);
    expect(headerChunk).toContain('shrink-0');

    const fnStart = runtime.indexOf('function renderBomSetupPreview(');
    const fnEnd = runtime.indexOf('function syncBomSetupUI(', fnStart);
    expect(fnStart).toBeGreaterThan(-1);
    expect(fnEnd).toBeGreaterThan(fnStart);
    const fnBody = runtime.slice(fnStart, fnEnd);

    expect(fnBody).toContain('computePaperPreviewBox({');
    expect(fnBody).toContain('box.widthPx');
    expect(fnBody).toContain('box.heightPx');
    expect(fnBody).not.toContain('box.w ');
    expect(fnBody).not.toContain('${box.w}');
    expect(fnBody).not.toContain('${box.h}');
  });

  it('updates rotation indicators live during free-orbit dragging and commits renderAll on endOrbit', () => {
    const runtime = readStudioRuntimeSource();

    expect(runtime).toContain('resolveStudioStepCamera(');
    expect(runtime).toContain('resolveEffectiveStudioStepCue(');
    expect(runtime).toContain('data-rot-cue-host=');
    expect(runtime).toContain('data-step-badges=');
    expect(runtime).toContain('function syncVisibleStepRotationBadges()');

    const canvasIntSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/canvasInteractions.ts'), 'utf8');
    const orbitStart = canvasIntSrc.indexOf("document.getElementById('liveRotateCanvas');");
    const orbitEnd = canvasIntSrc.indexOf('liveCanvas.onpointercancel = endPointer;', orbitStart);
    expect(orbitStart).toBeGreaterThan(-1);
    expect(orbitEnd).toBeGreaterThan(orbitStart);
    const orbitBody = canvasIntSrc.slice(orbitStart, orbitEnd);

    expect(orbitBody).toContain('syncVisibleStepRotationBadges();');
    expect(orbitBody).toContain('renderAll();');
    expect(orbitBody).not.toContain('renderContextOverlay(page);');
  });

  it('uses inline notices only for undoable off-screen override impacts and #confirmActionModal for permanent actions', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();
    const css = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');

    expect(css).toContain('.destructive-notice');
    expect(css).toContain('.destructive-notice[data-tone="warning"]');

    // Static inline notice slots are strictly for undoable off-screen / cross-surface overrides
    for (const id of [
      'impActionNotice',
      'grpOverlapNotice',
      'applyAngleConflictNotice',
    ]) {
      expect(html).toContain(`id="${id}"`);
      expect(runtime).toContain(`'${id}'`);
    }

    // Unified confirmation & 3-way choice dialog
    for (const id of [
      'confirmActionModal',
      'confirmActionCard',
      'confirmActionTitle',
      'confirmActionMessage',
      'confirmActionDetail',
      'confirmActionCancel',
      'confirmActionSecondary',
      'confirmActionConfirm',
    ]) {
      expect(html).toContain(`id="${id}"`);
      expect(runtime).toContain(`'${id}'`);
    }
    expect(runtime).toContain('function openConfirmActionDialog(');
    expect(runtime).toContain('function openChoiceActionDialog(');
    expect(runtime).toContain('if (isConfirmActionDialogOpen())');
    // No raw browser window.confirm() calls left for permanent actions
    expect(runtime).not.toMatch(/\bconfirm\(/);

    // Neither undoable on-screen actions nor permanent actions render inline warning banners
    for (const removedId of [
      'overviewClearPinsNotice',
      'grpDeleteNotice',
      'menuCloseModelNotice',
      'themeDeleteNotice',
      'mpReplaceModelNotice',
      'openModelReplaceNotice',
      'libClearModelImpactNotice',
      'libClearConfirmWrap',
      'wordlessToggleNotice',
      'btnCloseExport',
    ]) {
      expect(html).not.toContain(`id="${removedId}"`);
      expect(runtime).not.toContain(`'${removedId}'`);
    }

    for (const fnName of [
      'getApplyCameraDestructiveNotice(',
      'getPartsMoveStepDestructiveNotice(',
      'getStepGenerationDestructiveNotice(',
      'getStepRegenerationPageBreakDialog(',
      'analyzePageBreakChangesOnRegeneration(',
      'remapPageBreaksAfterRegeneration(',
      'getLayoutGroupOverlapDestructiveNotice(',
      'getCloseModelConfirmDialog(',
      'getDeleteThemeConfirmDialog(',
      'getDocumentLinkConfirmDialog(',
      'getLibraryRemovePartConfirmDialog(',
      'getLibraryClearSavedConfirmDialog(',
      'flushCurrentProjectSnapshot(',
    ]) {
      expect(runtime).toContain(fnName);
    }
    expect(runtime).toContain("pageFrame.addEventListener('click', handleDocumentLinkClick)");
    expect(runtime).toContain("pageFrame.addEventListener('auxclick', handleDocumentLinkClick)");

    for (const removedFn of [
      'getStepResetCameraDestructiveNotice',
      'getHeroResetCameraDestructiveNotice',
      'getClearAllPageBreaksDestructiveNotice',
      'getDeleteDividerDestructiveNotice',
      'getPartsActionDestructiveNotices',
      'getLayoutGroupDestructiveNotices',
      'getCloseModelDestructiveNotice',
      'getReplaceModelConfirmDialog',
      'getReplaceModelModalDestructiveNotice',
      'getDeleteThemeDestructiveNotice',
      'getLibraryRemovePartDestructiveNotice',
      'getLibraryClearSavedDestructiveNotice',
    ]) {
      expect(runtime).not.toContain(removedFn);
    }
  });

  it('does not include a Print / Save PDF button in the Page Setup dialog', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    const modalStart = html.indexOf('id="pageSetupModal"');
    const modalEnd = html.indexOf('id="bomSetupModal"', modalStart);
    expect(modalStart).toBeGreaterThan(-1);
    expect(modalEnd).toBeGreaterThan(modalStart);

    const pageSetupHtml = html.slice(modalStart, modalEnd);
    expect(pageSetupHtml).not.toContain('pageSetupPrintBtn');
    expect(pageSetupHtml).not.toContain('Print / Save PDF');
    expect(pageSetupHtml).toContain('id="pageSetupDoneBtn"');
    expect(runtime).not.toContain('pageSetupPrintBtn');
  });

  it('keeps the 3-arc half-barbed brand logo synchronized across public/logo.svg, index.html, and studioRuntime.ts', () => {
    const logoSvg = fs.readFileSync(path.resolve(process.cwd(), 'public/logo.svg'), 'utf8');
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    const svgPaths = Array.from(logoSvg.matchAll(/<path d="([^"]+)" fill="([^"]+)"\/>/g)).map(
      ([, d, fill]) => [d, fill] as const,
    );
    expect(svgPaths).toHaveLength(3);
    expect(svgPaths.map(([, fill]) => fill)).toEqual(['#38bdf8', '#7c152e', '#ed7d1f']);

    // Every path in public/logo.svg appears in all 4 inline SVG logos in index.html
    // (unified menu header, welcome sheet, startup loading screen, open-model modal) and in BRAND_LOGO_PATHS
    for (const [d, fill] of svgPaths) {
      const htmlTag = `<path d="${d}" fill="${fill}"/>`;
      expect(html.split(htmlTag).length - 1).toBe(4);
      expect(runtime).toContain(`['${d}', '${fill}']`);
    }
  });

  it('provides a complete cross-platform web app icon set and valid site.webmanifest', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const publicDir = path.resolve(process.cwd(), 'public');

    // iOS Safari requires a PNG apple-touch-icon (SVG is ignored on iOS Home Screen)
    expect(html).toContain('<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png" />');
    expect(html).toContain('<link rel="icon" href="./favicon.ico" sizes="48x48" />');
    expect(html).toContain('<link rel="icon" type="image/svg+xml" href="./logo.svg" />');
    expect(html).toContain('<link rel="icon" type="image/png" sizes="32x32" href="./favicon-32x32.png" />');
    expect(html).toContain('<link rel="icon" type="image/png" sizes="16x16" href="./favicon-16x16.png" />');
    expect(html).toContain('<link rel="manifest" href="./site.webmanifest" />');

    // Verify ICO header (00 00 01 00) and PNG magic bytes (89 50 4E 47)
    const icoBuf = fs.readFileSync(path.join(publicDir, 'favicon.ico'));
    expect(icoBuf.readUInt16LE(0)).toBe(0);
    expect(icoBuf.readUInt16LE(2)).toBe(1);
    expect(icoBuf.readUInt16LE(4)).toBeGreaterThanOrEqual(2);

    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const pngFile of ['favicon-16x16.png', 'favicon-32x32.png', 'apple-touch-icon.png']) {
      const buf = fs.readFileSync(path.join(publicDir, pngFile));
      expect(buf.subarray(0, 8).equals(pngMagic)).toBe(true);
    }

    // Verify site.webmanifest JSON and every referenced icon file
    const manifest = JSON.parse(fs.readFileSync(path.join(publicDir, 'site.webmanifest'), 'utf8')) as {
      name: string;
      short_name: string;
      start_url: string;
      display: string;
      icons: Array<{ src: string; sizes: string; type: string; purpose?: string }>;
    };
    expect(manifest.name).toBe('Brick Instruction Works');
    expect(manifest.start_url).toBe('./');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
    for (const icon of manifest.icons) {
      const relPath = icon.src.replace(/^\.\//, '');
      const buf = fs.readFileSync(path.join(publicDir, relPath));
      if (icon.type === 'image/svg+xml') {
        expect(buf.toString('utf8')).toContain('<svg');
      } else {
        expect(buf.subarray(0, 8).equals(pngMagic)).toBe(true);
      }
    }
  });

  it('uses physical Smart Auto Grid packing (no 1–2 step cap) and surfaces page-size warnings as regular diagnostics', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    // Old 1–2 step auto copy and "Up to N Steps/Page" max-number framing are gone
    expect(html).not.toContain('fits 1–2 steps per page');
    expect(runtime).not.toContain('chooses 1–2 steps per page');
    expect(runtime).not.toContain('Smart Auto Grid · Up to ');
    expect(runtime).toContain('Smart Auto Grid · ${proportionTitle}');
    expect(html).not.toContain('Step Proportions (Mixed Layouts)');
    expect(html).toContain('>Step Proportions<');

    // Intrusive floating canvas overlay banner is removed
    expect(html).not.toContain('id="pageSizeWarningBanner"');
    expect(runtime).not.toContain("'pageSizeWarningBanner'");

    // Physical Smart Auto Grid & page-size warning engine are wired into pagination, DOM, and PDF export
    expect(runtime).toContain('buildSmartAutoPageContext(');
    expect(runtime).toContain('packSmartAutoPage(');
    expect(runtime).toContain('analyzePageSizeFit(');
    expect(runtime).toContain('getPageSizeWarningStepLinks(');
    expect(runtime).toContain('function jumpToStepById(');
    expect(runtime).toContain('function renderPageSizeWarningMessageHtml(');
    expect(runtime).toContain('function bindPageSizeWarningStepLinks(');
    expect(runtime).toContain('computePageSlotRects(slots.length, pageSpec, dims.isLandscape, gridW, gridH, gapPx, page.autoGrid)');
    expect(runtime).toContain('computePageSlotRects(slots.length, pageSpec, isLand, availW, availH, gap, page.autoGrid)');

    // Regular warning integration in Model Issues + non-blocking Page Setup / menu indicators
    expect(runtime).toContain('function buildLayoutDiagnostic(');
    expect(runtime).toContain('function syncLayoutDiagnostic(');
    expect(runtime).toContain("category: 'layout'");
    expect(runtime).toContain('Page Layout (');
    expect(runtime).toContain('#errApplyLargerSizeQuick');
    expect(runtime).toContain('#errOpenPageSetupQuick');

    for (const id of [
      'pageSizeFitWarning',
      'menuPageSetupWarnDot',
      'menuErrorCountBadge',
      'errorBannerDot',
    ]) {
      expect(html).toContain(`id="${id}"`);
      expect(runtime).toContain(`'${id}'`);
    }
  });

  it('wires customizable keyboard shortcuts inside Settings and handles every registered action', async () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();
    const css = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
    const { SHORTCUT_ACTIONS } = await import('../engine/keyboardShortcuts');

    // Keyboard Shortcuts and Bricks Library launchers live inside Settings (#settingsModal),
    // not as top-level items in the main menu drawer (#menuScrollBody)
    const menuBodyStart = html.indexOf('id="menuScrollBody"');
    const menuFooterStart = html.indexOf('id="menuProvideFeedbackLink"', menuBodyStart);
    const menuBodyHtml = html.slice(menuBodyStart, menuFooterStart);
    const settingsStart = html.indexOf('id="settingsModal"');
    const shortcutsModalIdx = html.indexOf('id="shortcutsModal"');
    expect(menuBodyStart).toBeGreaterThan(-1);
    expect(menuBodyHtml).not.toContain('id="menuShortcutsSection"');
    expect(menuBodyHtml).not.toContain('id="menuShortcutsBtn"');
    expect(menuBodyHtml).not.toContain('id="menuBricksLibSection"');
    expect(menuBodyHtml).not.toContain('id="menuBricksLibBtn"');
    expect(settingsStart).toBeGreaterThan(menuFooterStart);
    expect(shortcutsModalIdx).toBeGreaterThan(menuFooterStart);
    expect(html).not.toContain('id="menuShortcutsPanel"');

    for (const id of [
      'btnSettingsShortcuts',
      'settingsShortcutsCustomBadge',
      'btnBackShortcutsSettings',
      'btnSettingsBricksLib',
      'btnBackBricksLibSettings',
      'shortcutsModal',
      'shortcutsModalCustomBadge',
      'btnCloseShortcuts',
      'shortcutsDoneBtn',
      'shortcutsSearchInput',
      'shortcutsConflictBanner',
      'shortcutsGroupsList',
      'btnResetAllShortcuts',
      'shortcutsResetAllNotice',
    ]) {
      expect(html).toContain(`id="${id}"`);
      expect(runtime).toContain(`'${id}'`);
    }

    expect(css).toContain('.shortcut-kbd-btn');
    expect(css).toContain('.shortcut-kbd-btn[data-recording="true"]');
    expect(css).toContain('.shortcut-kbd-btn[data-customized="true"]');

    // Every registered shortcut action must have a case inside executeShortcutAction()
    const execStart = runtime.indexOf('function executeShortcutAction(actionId');
    const execEnd = runtime.indexOf("document.addEventListener('keydown'", execStart);
    expect(execStart).toBeGreaterThan(-1);
    expect(execEnd).toBeGreaterThan(execStart);
    const execBody = runtime.slice(execStart, execEnd);

    for (const action of SHORTCUT_ACTIONS) {
      expect(execBody).toContain(`case '${action.id}':`);
    }

    expect(runtime).toContain('function performUndo(');
    expect(runtime).toContain('function performRedo(');
    expect(runtime).toContain('resolveShortcutActionForEvent(');
    expect(runtime).toContain('syncShortcutTooltips()');
    expect(runtime).toContain('loadShortcutOverridesFromStorage()');
    expect(runtime).toContain('saveShortcutOverridesToStorage(');
  });

  it('keeps the Parts List section in the Style popover to a direct link to the Parts List Setup dialog', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    const styleStart = html.indexOf('id="stylePopover"');
    const styleEnd = html.indexOf('id="overviewModal"', styleStart);
    expect(styleStart).toBeGreaterThan(-1);
    expect(styleEnd).toBeGreaterThan(styleStart);

    const styleHtml = html.slice(styleStart, styleEnd);
    const partsListStart = styleHtml.indexOf('<!-- Parts List');
    expect(partsListStart).toBeGreaterThan(-1);
    const partsListEnd = styleHtml.indexOf('id="styleWizardFooter"', partsListStart);
    const partsListHtml = partsListEnd > partsListStart
      ? styleHtml.slice(partsListStart, partsListEnd)
      : styleHtml.slice(partsListStart);

    // Only the Parts List Setup link button remains — no inline format buttons, toggles, or summary text
    expect(partsListHtml).toContain('id="btnStyleOpenBomSetup"');
    expect(partsListHtml).not.toContain('id="styleBomSummary"');
    expect(partsListHtml).toContain('Parts List Setup');
    expect(partsListHtml).not.toContain('style-bom-format-btn');
    expect(partsListHtml).not.toContain('data-style-bom-format');
    expect(partsListHtml).not.toContain('styleToggleBomPartId');
    expect(partsListHtml).not.toContain('<input');
    expect(partsListHtml.match(/<button\b/g)?.length).toBe(1);

    // Runtime keeps link wiring and drops dead inline control references
    expect(runtime).toContain("document.getElementById('btnStyleOpenBomSetup')");
    expect(runtime).toContain('openBomSetupModal();');
    expect(runtime).not.toContain('style-bom-format-btn');
    expect(runtime).not.toContain('styleToggleBomPartId');
  });

  it('places Insert Blank / Divider Page After Current in the ⋯ overflow menu rather than the side menu drawer', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    expect(html).not.toContain('id="menuPageInsertsSection"');
    expect(html).not.toContain('id="menuAddDivider"');
    expect(runtime).not.toContain('menuPageInsertsSection');
    expect(runtime).not.toContain('menuAddDivider');

    const overflowStart = runtime.indexOf('function renderContextOverflowMenu(');
    const overlayStart = runtime.indexOf('function renderContextOverlay(', overflowStart);
    expect(overflowStart).toBeGreaterThan(-1);
    expect(overlayStart).toBeGreaterThan(overflowStart);

    const overflowHtml = runtime.slice(overflowStart, overlayStart);
    expect(overflowHtml).toContain('id="menuInsertDividerBtn"');
    expect(overflowHtml).toContain('Insert Blank / Divider Page After Current');
    expect(overflowHtml).toContain('id="menuGotoDividerBtn"');

    expect(runtime).toContain('function insertDividerAfterCurrentPage(');
    expect(runtime).toContain("menuEl.querySelector('#menuInsertDividerBtn')");
    expect(runtime).toContain("menuEl.querySelector('#menuGotoDividerBtn')");
  });

  it('combines the menu button and site title into the side menu without Instruction Studio copy and expands by default on desktop', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    // "Instruction Studio" subtitle must not appear in the UI
    expect(html.toLowerCase()).not.toContain('instruction studio');

    // Top-left floating header holds the standalone menu toggle button and borderless site title
    const headerStart = html.indexOf('id="menuHeaderBar"');
    const drawerStart = html.indexOf('id="menuDrawer"');
    const drawerEnd = html.indexOf('</aside>', drawerStart);
    expect(headerStart).toBeGreaterThan(-1);
    expect(drawerStart).toBeGreaterThan(headerStart);
    expect(drawerEnd).toBeGreaterThan(drawerStart);
    const headerHtml = html.slice(headerStart, drawerStart);
    const drawerHtml = html.slice(drawerStart, drawerEnd);

    expect(headerHtml).toContain('id="btnOpenMenu"');
    expect(headerHtml).toContain('<div id="desktopModelChip"');
    expect(headerHtml).toContain('Brick Instruction Works');

    // Main menu is an anchored popover dialog without repeating the site title
    expect(drawerHtml).toContain('popover-tail');
    expect(drawerHtml).toContain('id="menuDrawerPanel"');
    expect(drawerHtml).toContain('id="menuStyleBtn"');
    expect(drawerHtml).not.toContain('id="menuStyleSummary"');
    expect(drawerHtml).not.toContain('Brick Instruction Works');
    expect(drawerHtml).not.toContain('id="btnCloseMenu"');
    expect(html).not.toContain('id="menuDismissArea"');

    // Workspace area wraps stage and floating dock so docked desktop side menu never obscures content
    const wsStart = html.indexOf('id="workspaceArea"');
    expect(wsStart).toBeGreaterThan(drawerEnd);
    expect(html.indexOf('id="emptyState"', wsStart)).toBeGreaterThan(wsStart);
    expect(html.indexOf('id="stageViewport"', wsStart)).toBeGreaterThan(wsStart);
    expect(html.indexOf('id="bottomDock"', wsStart)).toBeGreaterThan(wsStart);

    // Runtime wires pure desktop-default side menu state machine and workspace viewport sizing
    expect(runtime).toContain('createInitialSideMenuState(');
    expect(runtime).toContain('computeSideMenuLayout(');
    expect(runtime).toContain('toggleSideMenuState(');
    expect(runtime).toContain('closeSideMenuOverlayState(');
    expect(runtime).toContain('computeWorkspaceViewportSize(');
    expect(runtime).toContain('function syncSideMenuLayout(');
    expect(runtime).toContain("setVisible('menuStyleBtn', vis.showStyle)");
    expect(runtime).toContain("setTitle('menuStyleBtn', 'toggleStyle'");
    expect(runtime).toContain('menuStyleBtnEl.contains(t)');
  });

  it('switches the bottom mode pill back to Pan when clicking blank stage space outside #pageFrame', () => {
    const runtime = readStudioRuntimeSource();
    const gesturesBody = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/stageGestures.ts'), 'utf8');

    expect(gesturesBody).toContain("document.getElementById('pageFrame');");
    expect(gesturesBody).toContain('isBlankStageClickTarget(');
    expect(gesturesBody).toContain('shouldResetModeOnBlankStageClick({');
    expect(gesturesBody).toContain("switchStudioMode('pan');");
    expect(gesturesBody).toContain('SuppressedBlankResetEvent');

    expect(runtime).toContain('function switchStudioMode(');
    expect(runtime).toContain('setSuppressedBlankResetEvent(e);');
  });

  it('removes duplicate Extra Pages text toggles from Page Setup and exposes separate toggles with per-page Settings links', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    const modalStart = html.indexOf('id="pageSetupModal"');
    const modalEnd = html.indexOf('id="bomSetupModal"', modalStart);
    expect(modalStart).toBeGreaterThan(-1);
    expect(modalEnd).toBeGreaterThan(modalStart);

    const pageSetupHtml = html.slice(modalStart, modalEnd);
    for (const removed of [
      'Extra Pages',
      'toggleExtras',
      'toggleCoverText',
      'toggleCompleteText',
      'toggleCompleteFireworks',
      'toggleBomTextFields',
    ]) {
      expect(pageSetupHtml).not.toContain(removed);
      expect(runtime).not.toContain(removed);
    }

    for (const requiredId of [
      'toggleShowCover',
      'toggleShowBrickSeparator',
      'toggleShowBuildRoadmap',
      'toggleShowPlayFeatures',
      'toggleShowComplete',
      'toggleShowPartsList',
      'toggleShowBackCover',
      'btnOpenCoverSettings',
      'btnOpenCompleteSettings',
      'btnOpenPartsListSettings',
      'btnOpenBackCoverSettings',
    ]) {
      expect(pageSetupHtml).toContain(`id="${requiredId}"`);
      expect(runtime).toContain(`'${requiredId}'`);
    }

    expect(runtime).toContain('if (state.showCover)');
    expect(runtime).toContain('if (state.showBrickSeparator)');
    expect(runtime).toContain('if (state.showBuildRoadmap');
    expect(runtime).toContain('if (state.showPlayFeatures)');
    expect(runtime).toContain('if (state.showBuildComplete)');
    expect(runtime).toContain('if (state.showPartsList)');
    expect(runtime).toContain('if (state.showBackCover)');
    expect(runtime).toContain('openExtraPageSettings');
  });

  it('persists and restores all Included Pages flags across .biw files, session prefs, undo history, and wizard snapshots', () => {
    const libraryStorage = fs.readFileSync(
      path.resolve(process.cwd(), 'src/runtime/libraryAndStorage.ts'),
      'utf8',
    );
    const eventWiring = fs.readFileSync(
      path.resolve(process.cwd(), 'src/runtime/eventWiring.ts'),
      'utf8',
    );
    const studioRuntime = fs.readFileSync(
      path.resolve(process.cwd(), 'src/studioRuntime.ts'),
      'utf8',
    );

    const buildBiwStart = libraryStorage.indexOf('function buildBiwProjectPayload(');
    const buildBiwEnd = libraryStorage.indexOf('\nfunction ', buildBiwStart + 1);
    expect(libraryStorage.slice(buildBiwStart, buildBiwEnd)).toContain('...pickExtraPagesConfig(state)');

    const savePrefsStart = libraryStorage.indexOf('function scheduleSaveSessionPrefs(');
    const savePrefsEnd = libraryStorage.indexOf('\nfunction ', savePrefsStart + 1);
    expect(libraryStorage.slice(savePrefsStart, savePrefsEnd)).toContain('...pickExtraPagesConfig(state)');

    const restoreStart = libraryStorage.indexOf('async function restoreLastSessionOnStart(');
    expect(restoreStart).toBeGreaterThan(-1);
    const restoreEnd = libraryStorage.indexOf('\nfunction ', restoreStart + 1);
    const restoreBody = restoreEnd > restoreStart ? libraryStorage.slice(restoreStart, restoreEnd) : libraryStorage.slice(restoreStart);
    expect(restoreBody).toContain('applyExtraPagesConfig(state,');

    const importProjStart = eventWiring.indexOf('async function handleIncomingProjectFile(');
    const importProjEnd = eventWiring.indexOf('\nconst triggerProjectLoad', importProjStart + 1);
    expect(eventWiring.slice(importProjStart, importProjEnd)).toContain('applyExtraPagesConfig(state, data)');

    const snapStart = eventWiring.indexOf('function capturePreWizardStateSnapshot(');
    const snapEnd = eventWiring.indexOf('function clearImportWizardState(', snapStart + 1);
    const snapBody = eventWiring.slice(snapStart, snapEnd);
    expect(snapBody).toContain('...pickExtraPagesConfig(state)');
    expect(snapBody).toContain('applyExtraPagesConfig(state, snap)');

    const histStart = studioRuntime.indexOf('function captureHistorySnap(');
    const histEnd = studioRuntime.indexOf('let toastTimer', histStart + 1);
    const histBody = studioRuntime.slice(histStart, histEnd);
    expect(histBody).toContain('...pickExtraPagesConfig(state)');
    expect(histBody).toContain('hasAnyExtraPagesFlag(s)');
    expect(histBody).toContain('applyExtraPagesConfig(state, s)');
  });

  it('keeps text selectable across the app and exported HTML viewer', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const exporter = fs.readFileSync(
      path.resolve(process.cwd(), 'src/export/interactiveHtmlExporter.ts'),
      'utf8',
    );

    const bodyMatch = html.match(/<body[^>]*>/);
    expect(bodyMatch).not.toBeNull();
    expect(bodyMatch![0]).not.toContain('select-none');

    const activeBodyStart = exporter.indexOf('html.js-3d-active, html.js-3d-active body {');
    const activeBodyEnd = exporter.indexOf('}', activeBodyStart);
    expect(activeBodyStart).toBeGreaterThan(-1);
    expect(exporter.slice(activeBodyStart, activeBodyEnd)).not.toContain('user-select: none');
  });

  it('includes a desktop Shift+Scroll hint and left-margin alignment on the Style dialog theme strip', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const css = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
    const runtime = readStudioRuntimeSource();

    const settingsStart = html.indexOf('id="settingsModal"');
    const settingsEnd = html.indexOf('id="confirmActionModal"', settingsStart);
    expect(settingsStart).toBeGreaterThan(-1);
    expect(settingsEnd).toBeGreaterThan(settingsStart);

    const settingsHtml = html.slice(settingsStart, settingsEnd);
    expect(settingsHtml).toContain('id="settingsDefThemeStrip"');
    expect(settingsHtml).toContain('p-1 -mx-1');
    expect(settingsHtml).toContain('id="btnSettingsEditDefTheme"');
    expect(settingsHtml).toContain('Shift');
    expect(settingsHtml).toContain('Scroll');

    expect(css).toContain('scroll-padding-inline: 0.25rem;');
    expect(css).toContain('.theme-strip-scroll-hint');
    expect(css).toContain('@media (hover: hover) and (pointer: fine)');
    expect(runtime).toContain('function attachHorizontalWheelScroll(');
    expect(runtime).toContain('function renderThemeSelector(');
  });

  it('does not include a redundant View Parts List button in the Parts List Setup dialog', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    const modalStart = html.indexOf('id="bomSetupModal"');
    const modalEnd = html.indexOf('id="applyAngleModal"', modalStart);
    expect(modalStart).toBeGreaterThan(-1);
    expect(modalEnd).toBeGreaterThan(modalStart);

    const bomSetupHtml = html.slice(modalStart, modalEnd);
    expect(bomSetupHtml).not.toContain('bomSetupJumpBtn');
    expect(bomSetupHtml).not.toContain('View Parts List');
    expect(bomSetupHtml).toContain('id="bomSetupDoneBtn"');
    expect(runtime).not.toContain('bomSetupJumpBtn');
  });

  it('links the Parts List Setup Saved with theme banner to the shared Theme Editor', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    const modalStart = html.indexOf('id="bomSetupModal"');
    const modalEnd = html.indexOf('id="applyAngleModal"', modalStart);
    expect(modalStart).toBeGreaterThan(-1);
    expect(modalEnd).toBeGreaterThan(modalStart);

    const bomSetupHtml = html.slice(modalStart, modalEnd);
    const btnStart = bomSetupHtml.indexOf('<button id="btnBomOpenStyle"');
    const btnEnd = bomSetupHtml.indexOf('</button>', btnStart);
    expect(btnStart).toBeGreaterThan(-1);
    expect(btnEnd).toBeGreaterThan(btnStart);

    const bannerHtml = bomSetupHtml.slice(btnStart, btnEnd);
    expect(bannerHtml).toContain('Saved with theme:');
    expect(bannerHtml).toContain('id="bomThemeName"');
    expect(bannerHtml).toContain('Edit Theme');

    const wireStart = runtime.indexOf("document.getElementById('btnBomOpenStyle');");
    const wireEnd = runtime.indexOf('document.querySelectorAll(\'.bom-gridmode-btn\')', wireStart);
    expect(wireStart).toBeGreaterThan(-1);
    expect(wireEnd).toBeGreaterThan(wireStart);

    const wireBlock = runtime.slice(wireStart, wireEnd);
    expect(wireBlock).toContain('closeBomSetupModal();');
    expect(wireBlock).toContain("openThemeEditor({ origin: 'bom-setup'");
  });

  it('warns iOS users with a dialog when selecting Export HTML before generating the file', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    expect(html).toContain('id="confirmActionIcon"');
    expect(runtime).toContain("const isWarning = spec.tone === 'warning';");
    expect(runtime).toContain("iconEl.classList.toggle('bg-[var(--warning-soft)]', isWarning);");

    const fnStart = runtime.indexOf('async function runInteractiveHtmlExport()');
    const fnEnd = runtime.indexOf('const htmlDoc = generateInteractiveHtmlDocument(', fnStart);
    expect(fnStart).toBeGreaterThan(-1);
    expect(fnEnd).toBeGreaterThan(fnStart);
    const exportHead = runtime.slice(fnStart, fnEnd);
    expect(exportHead).toContain('const iosWarning = getIosHtmlExportWarningDialog();');
    expect(exportHead).toContain('if (iosWarning && !(await openConfirmActionDialog(iosWarning))) return;');
  });

  it('supports in-app Interactive 3D HTML preview with blob iframe CSP and clean teardown without iOS export warning', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    expect(html).toContain("frame-src 'self' blob:;");
    expect(html).not.toContain('id="menuPreviewHtmlBtn"');
    expect(html).not.toContain('id="menuExportHtmlBtn"');
    expect(html).toContain('id="btnExpNav3dViewer"');
    expect(html).toContain('id="btnPreviewInteractiveHtml"');
    expect(html).toContain('id="interactiveHtmlPreviewModal"');
    expect(html).toContain('id="interactiveHtmlPreviewFrame"');

    const previewStart = runtime.indexOf('async function runInteractiveHtmlPreview()');
    const previewEnd = runtime.indexOf('async function buildInteractiveHtmlArtifact(', previewStart);
    expect(previewStart).toBeGreaterThan(-1);
    expect(previewEnd).toBeGreaterThan(previewStart);
    const previewBody = runtime.slice(previewStart, previewEnd);
    expect(previewBody).not.toContain('getIosHtmlExportWarningDialog');
    expect(previewBody).toContain("buildInteractiveHtmlArtifact('preview')");
    expect(previewBody).toContain('openInteractiveHtmlPreview(');

    const closeStart = runtime.indexOf('function closeInteractiveHtmlPreview()');
    const closeEnd = runtime.indexOf('function openInteractiveHtmlPreview(', closeStart);
    expect(closeStart).toBeGreaterThan(-1);
    expect(closeEnd).toBeGreaterThan(closeStart);
    const closeBody = runtime.slice(closeStart, closeEnd);
    expect(closeBody).toContain("frame.src = 'about:blank'");
    expect(closeBody).toContain('URL.revokeObjectURL(');
  });

  it('prevents opening settings for disabled extra pages from Menu, Style popover, Page Setup, and shortcuts', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    expect(html).toContain('id="styleBomSection"');
    expect(runtime).toContain('showPartsList: Boolean(state.showPartsList)');
    expect(runtime).toContain("document.getElementById('styleBomSection')");
    expect(runtime).toContain('if (!state.showPartsList && isBomSetupModalOpen())');

    const openBomStart = runtime.indexOf('function openBomSetupModal()');
    const openBomEnd = runtime.indexOf('function closePageSetupModal()', openBomStart);
    expect(openBomStart).toBeGreaterThan(-1);
    expect(openBomEnd).toBeGreaterThan(openBomStart);
    expect(runtime.slice(openBomStart, openBomEnd)).toContain(
      "if (!canOpenExtraPageSettings(state, 'bom', Boolean(state.model))) return;",
    );

    const openExtraStart = runtime.indexOf('const openExtraPageSettings =');
    const openExtraEnd = runtime.indexOf("for (const [chkId, key] of [", openExtraStart);
    expect(openExtraStart).toBeGreaterThan(-1);
    expect(openExtraEnd).toBeGreaterThan(openExtraStart);
    const openExtraBody = runtime.slice(openExtraStart, openExtraEnd);
    expect(openExtraBody).toContain('if (!canOpenExtraPageSettings(state, kind, Boolean(state.model))) return;');
    expect(openExtraBody).toContain('if (idx < 0) return;');
  });

  it('keeps Step Generation focused on slicing and wires a read-only Import Wizard linking to project-level pages', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    // Step Generation modal (#importModal) focuses on slicing — no Wordless controls
    const stepGenStart = html.indexOf('id="importModal"');
    const stepGenEnd = html.indexOf('id="exportModal"', stepGenStart);
    expect(stepGenStart).toBeGreaterThan(-1);
    expect(stepGenEnd).toBeGreaterThan(stepGenStart);
    const stepGenHtml = html.slice(stepGenStart, stepGenEnd);
    expect(stepGenHtml).not.toContain('imp-wordless-btn');
    expect(stepGenHtml).not.toContain('Instruction Language');
    expect(stepGenHtml).toContain('id="impProposalPicker"');
    expect(stepGenHtml).toContain('id="impMinifigStepsSection"');
    expect(stepGenHtml).toContain('data-mf-style="exploded"');
    expect(stepGenHtml).not.toContain('id="toggleDetectDuplicates"');
    expect(stepGenHtml).not.toContain('id="impKeepWrap"');
    expect(stepGenHtml).toContain('id="impBtnWizardDone"');

    // Minifigure Steps setting lives in Step Generation, not Style Popover
    const stylePopStart = html.indexOf('id="stylePopover"');
    const stylePopEnd = html.indexOf('id="importWizardModal"', stylePopStart);
    expect(stylePopStart).toBeGreaterThan(-1);
    expect(stylePopEnd).toBeGreaterThan(stylePopStart);
    const stylePopHtml = html.slice(stylePopStart, stylePopEnd);
    expect(stylePopHtml).not.toContain('data-mf-style=');
    expect(stylePopHtml).not.toContain('Minifigure Steps');

    // Wordless toggle lives in Page Setup (#pageSetupModal)
    expect(html).toContain('id="pageSetupWordlessSection"');
    expect(html).toContain('id="pageSetupRangeGroupsSection"');
    expect(html).toContain('id="toggleWordlessMode"');

    // Main Import Wizard modal (#importWizardModal) is read-only (no form inputs) and links to editable pages
    const wizStart = html.indexOf('id="importWizardModal"');
    const wizEnd = html.indexOf('id="importModal"', wizStart);
    expect(wizStart).toBeGreaterThan(-1);
    expect(wizEnd).toBeGreaterThan(wizStart);
    const wizHtml = html.slice(wizStart, wizEnd);
    expect(wizHtml).toContain('id="impWizItemsList"');
    expect(wizHtml).toContain('id="impWizBtnGenerate"');
    expect(wizHtml).not.toContain('<input');
    expect(wizHtml).not.toContain('<select');
    expect(wizHtml).not.toContain('<textarea');

    // Style modal supports unified header, top-left back arrow, Cancel + Apply footer, and section targeting
    expect(html).toContain('id="stylePopoverHeader"');
    expect(html).toContain('id="btnStyleBack"');
    expect(html).toContain('id="styleWizardFooter"');
    expect(html).toContain('id="btnCancelStyleWizard"');
    expect(html).toContain('id="styleStepDisplaySection"');

    // Page Setup and Step Generation include top-left back arrows and Cancel + Apply footer for wizard mode
    expect(html).toContain('id="btnBackPageSetupWizard"');
    expect(html).toContain('id="pageSetupCancelBtn"');
    expect(html).toContain('id="btnBackStepGenWizard"');
    expect(html).toContain('Text &amp; Labels');
    expect(html).not.toContain('Instruction Language');

    // Runtime wires Import Wizard defaults, summary, subpage links, and project-level visibility
    expect(runtime).toContain('getFreshImportWizardDefaults(');
    expect(runtime).toContain('buildImportWizardSummaryItems(');
    expect(runtime).toContain('getWizardSubpageVisibility(');
    expect(runtime).toContain('function openImportWizard(');
    expect(runtime).toContain('function openSlicingFromImportWizard(');
    expect(runtime).toContain('function openStyleFromImportWizard(');
    expect(runtime).toContain('function openPageSetupFromImportWizard(');
    expect(runtime).toContain('if (importWizardState.active) {\n    syncMenuControls();\n    return;\n  }');
    expect(runtime).toContain('if (!state.model || importWizardState.active) return;');
    expect(runtime).not.toContain('imp-wordless-btn');
  });

  it('opens Bricks Library Part Preview as a dedicated mobile page without browse filters and hoists color popover to sheet level', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    const modalStart = html.indexOf('id="bricksLibraryModal"');
    const modalEnd = html.indexOf('id="shortcutsModal"', modalStart);
    expect(modalStart).toBeGreaterThan(-1);
    expect(modalEnd).toBeGreaterThan(modalStart);
    const modalHtml = html.slice(modalStart, modalEnd);

    expect(modalHtml).toContain('id="libTopTabsBar"');
    expect(modalHtml).toContain('id="libBrowseFiltersBar"');
    expect(modalHtml).toContain('id="libPreviewPane"');
    expect(modalHtml).toContain('id="btnCloseLibPreview"');

    // #libColorPopover must live outside #libBrowseGridWrap so it remains usable on the Part Preview page
    const gridWrapStart = modalHtml.indexOf('id="libBrowseGridWrap"');
    const previewPaneStart = modalHtml.indexOf('id="libPreviewPane"', gridWrapStart);
    const colorPopoverPos = modalHtml.indexOf('id="libColorPopover"');
    expect(gridWrapStart).toBeGreaterThan(-1);
    expect(previewPaneStart).toBeGreaterThan(gridWrapStart);
    expect(colorPopoverPos).toBeGreaterThan(previewPaneStart);

    // Runtime syncs mobile page visibility for tabs, filters, grid, and preview pane
    const syncStart = runtime.indexOf('function syncLibMobilePreviewPageState(');
    const syncEnd = runtime.indexOf('function closeLibPartPreview(', syncStart);
    expect(syncStart).toBeGreaterThan(-1);
    expect(syncEnd).toBeGreaterThan(syncStart);
    const syncBody = runtime.slice(syncStart, syncEnd);
    expect(syncBody).toContain("getElementById('libTopTabsBar')");
    expect(syncBody).toContain("getElementById('libBrowseFiltersBar')");
    expect(syncBody).toContain("getElementById('libBrowseGridWrap')");
    expect(syncBody).toContain("getElementById('libPreviewPane')");
    expect(syncBody).toContain("tabsBar.classList.toggle('hidden', active)");
    expect(syncBody).toContain("filtersBar.classList.toggle('hidden', active)");
    expect(syncBody).toContain("gridWrap.classList.toggle('hidden', active)");
  });

  it('wires the App Settings page with New Manual Defaults, Creator/Cover Defaults, Workspace, Missing Parts, and Reset', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    expect(html).toContain('id="menuSettingsBtn"');
    expect(html).not.toContain('id="menuSettingsSummary"');

    const settingsStart = html.indexOf('id="settingsModal"');
    const settingsEnd = html.indexOf('id="confirmActionModal"', settingsStart);
    expect(settingsStart).toBeGreaterThan(-1);
    expect(settingsEnd).toBeGreaterThan(settingsStart);
    const settingsHtml = html.slice(settingsStart, settingsEnd);

    for (const id of [
      'settingsCustomDefaultsWrap',
      'btnSettingsCopyFromProject',
      'settingsDefThemeStrip',
      'btnSettingsEditDefTheme',
      'settingsDefPaperFormat',
      'settingsDefCols',
      'settingsDefRows',
      'settingsDefWordless',
      'settingsDefShowCover',
      'settingsDefShowComplete',
      'settingsDefShowPartsList',
      'settingsDefShowBackCover',
      'btnSettingsUploadLogo',
      'btnSettingsClearLogo',
      'settingsDefCoverSubtitle',
      'btnSettingsShortcuts',
      'settingsShortcutsCustomBadge',
      'btnSettingsBricksLib',
      'btnSettingsReset',
      'settingsDoneBtn',
    ]) {
      expect(settingsHtml).toContain(`id="${id}"`);
    }

    expect(settingsHtml).toContain('Never Fetch');
    expect(settingsHtml).not.toContain('Offline Only');
    expect(settingsHtml).not.toContain('Duplicate Submodels');

    expect(runtime).toContain('loadAppSettings()');
    expect(runtime).toContain('resolveImportStartDefaults(');
    expect(runtime).toContain('shouldOpenImportWizard(');
    expect(runtime).toContain('resolveInitialDesktopSideMenuExpanded(');
    expect(runtime).toContain('formatPhysicalDimensionsForUnit(');
    expect(runtime).toContain('function openSettingsModal()');
    expect(runtime).toContain('function closeSettingsModal()');
  });

  it('omits inline summaries and item descriptions from the side menu items', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    const menuBodyStart = html.indexOf('id="menuScrollBody"');
    const menuFooterStart = html.indexOf('id="menuDrawerFooter"', menuBodyStart);
    const menuDrawerEnd = html.indexOf('</aside>', menuBodyStart);
    expect(menuBodyStart).toBeGreaterThan(-1);
    expect(menuFooterStart).toBeGreaterThan(menuBodyStart);
    expect(menuDrawerEnd).toBeGreaterThan(menuFooterStart);
    const menuBodyHtml = html.slice(menuBodyStart, menuFooterStart);

    // #menuDrawerFooter (User Guide & Provide Feedback) lives inside #menuScrollBody (not sticky)
    const afterFooterHtml = html.slice(menuFooterStart, menuDrawerEnd);
    const closeDivCountAfterFooter = (afterFooterHtml.match(/<\/div>/g) || []).length;
    // Closes #menuDrawerFooter, #menuSettingsSection, #menuScrollBody, and #menuDrawerPanel
    expect(closeDivCountAfterFooter).toBe(4);

    // #menuBackdrop is transparent and does not fade lower layers
    const backdropLine = html.split('\n').find((line) => line.includes('id="menuBackdrop"')) || '';
    expect(backdropLine).toContain('bg-transparent');
    expect(backdropLine).not.toMatch(/bg-black\/\d+/);

    // No paragraph descriptions under side menu items
    expect(menuBodyHtml).not.toContain('<p ');
    expect(menuBodyHtml).not.toContain('<p>');

    // No inline summary elements in side menu buttons
    for (const removedId of [
      'menuPageSetupSummary',
      'menuStyleSummary',
      'menuBomSetupSummary',
      'menuStepGenSummary',
      'libStatusText',
      'menuShortcutsSummary',
      'menuShortcutsHintKey',
      'menuSettingsSummary',
    ]) {
      expect(html).not.toContain(`id="${removedId}"`);
      expect(runtime).not.toContain(`'${removedId}'`);
    }
  });

  it('places minifigures directly without standalone pose steps and uses standing front-facing PLI thumbnails', () => {
    const runtime = readStudioRuntimeSource();

    // Neither step-generation pipeline emits standalone isMinifigPoseStep / _mfpose_ steps
    expect(runtime).not.toContain('_mfpose_');
    expect(runtime).not.toContain('isMinifigPoseStep: true');

    // Both HTML page rendering and PDF export use standing front-facing canonicalParts for attachedMinifig thumbs
    const htmlAttStart = runtime.indexOf('const attMfImg = step.attachedMinifig');
    expect(htmlAttStart).toBeGreaterThan(-1);
    const htmlAttChunk = runtime.slice(htmlAttStart, htmlAttStart + 320);
    expect(htmlAttChunk).toContain('step.attachedMinifig.canonicalParts || step.attachedMinifig.previewParts');
    expect(htmlAttChunk).toContain('MINIFIG_BUILD_CAMERA.az');

    const pdfAttStart = runtime.indexOf('const attUrl = getMinifigThumb(');
    expect(pdfAttStart).toBeGreaterThan(-1);
    const pdfAttChunk = runtime.slice(pdfAttStart, pdfAttStart + 260);
    expect(pdfAttChunk).toContain('att.canonicalParts || att.previewParts');
    expect(pdfAttChunk).toContain('MINIFIG_BUILD_CAMERA.az');
  });

  it('renders only the completed 3D hero on Build Complete without a duplicate overlapping minifigure ensemble strip', () => {
    const runtime = readStudioRuntimeSource();
    const completeStart = runtime.indexOf("} else if (page.kind === 'complete') {");
    const backStart = runtime.indexOf("} else if (page.kind === 'back') {", completeStart);
    expect(completeStart).toBeGreaterThan(-1);
    expect(backStart).toBeGreaterThan(completeStart);
    const completeChunk = runtime.slice(completeStart, backStart);

    // Minifigures are already placed in allParts; flattening a minifigure chapter's steps
    // would superimpose every origin-normalized minifigure on top of each other.
    expect(completeChunk).not.toContain('ensembleChapters');
    expect(completeChunk).not.toContain('ensembleHtml');
    expect(completeChunk).not.toContain('getMinifigThumb(');
    expect(completeChunk).toContain('renderCoverHeroSnapshot(allParts');
  });

  it('reuses shared snapshotEngine with rAF throttling and iOS GPU memory guards during live step and hero orbit', () => {
    const runtime = readStudioRuntimeSource();

    // Never allocate duplicate WebGL contexts / VBOs for live orbit canvases
    expect(runtime).not.toContain('new WebGLBrickEngine(liveCanvas)');
    expect(runtime).toContain('resolveDeviceGpuBudget()');
    expect(runtime).toContain('computeLiveOrbitRenderSize(');
    expect(runtime).toContain('.releaseTransientBuffers()');

    // Live step orbit must throttle all drags via requestAnimationFrame and use single-tap interactive LOD
    const canvasIntSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/canvasInteractions.ts'), 'utf8');
    const orbitStart = canvasIntSrc.indexOf("document.getElementById('liveRotateCanvas');");
    const orbitEnd = canvasIntSrc.indexOf('liveCanvas.onpointercancel = endPointer;', orbitStart);
    expect(orbitStart).toBeGreaterThan(-1);
    expect(orbitEnd).toBeGreaterThan(orbitStart);
    const orbitBody = canvasIntSrc.slice(orbitStart, orbitEnd);
    expect(orbitBody).toContain('requestAnimationFrame(');
    expect(orbitBody).toContain("outlineLineWeight: 'light'");
    expect(orbitBody).toContain('activePointers');
    expect(orbitBody).toContain('snapshotEngine.draw(');
  });

  it('mounts #startupLoadingScreen inside #workspaceArea and wires synchronous session hint restoration', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    const wsStart = html.indexOf('id="workspaceArea"');
    const loadingIdx = html.indexOf('id="startupLoadingScreen"', wsStart);
    const stageIdx = html.indexOf('id="stageViewport"', wsStart);
    expect(wsStart).toBeGreaterThan(-1);
    expect(loadingIdx).toBeGreaterThan(wsStart);
    expect(stageIdx).toBeGreaterThan(loadingIdx);
    expect(html).toContain('id="startupLoadingTitle"');
    expect(html).toContain('id="startupLoadingStatus"');
    expect(html).toContain('id="startupLoadingBar"');
    expect(html).toContain('biw.lastModelHint.v1');

    expect(runtime).toContain('readStartupModelHint(');
    expect(runtime).toContain('writeStartupModelHint(');
    expect(runtime).toContain('showStartupLoadingScreen(');
    expect(runtime).toContain('hideStartupLoadingScreen(');
    expect(runtime).toContain('isRestorableModelRecord(');

    // Shared operation loading overlay for model import, manual generation, .biw project import, part fetching, and HTML export
    expect(html).not.toContain('id="importFetchOverlay"');
    expect(html).toContain('id="operationLoadingOverlay"');
    expect(html).toContain('id="opLoadTitle"');
    expect(html).toContain('id="opLoadStatus"');
    expect(html).toContain('id="opLoadPct"');
    expect(html).toContain('id="opLoadBar"');
    expect(html).toContain('id="opLoadActions"');
    expect(html).toContain('id="opLoadSkipBtn"');
    expect(runtime).toContain('showOperationLoadingOverlay(');
    expect(runtime).toContain('hideOperationLoadingOverlay(');
    expect(runtime).toContain('setOperationLoadingSkipHandler(');
  });

  it('gives the Styles popover a Styles header with Expand/Collapse All, collapsible sections, and widgets moved off section headers', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    const popStart = html.indexOf('id="stylePopover"');
    const popEnd = html.indexOf('id="overviewModal"', popStart);
    expect(popStart).toBeGreaterThan(-1);
    expect(popEnd).toBeGreaterThan(popStart);
    const styleHtml = html.slice(popStart, popEnd);

    // Unified header with Back button, Styles title, and Expand/Collapse All control
    expect(styleHtml).toContain('id="stylePopoverHeader"');
    expect(styleHtml).toContain('id="btnStyleBack"');
    expect(styleHtml).toContain('>Styles<');
    expect(styleHtml).toContain('id="btnToggleAllStyleSections"');
    expect(styleHtml).toContain('Collapse All');

    // Separate Theme Selector page and Theme Editor page
    expect(styleHtml).toContain('id="styleSelectorView"');
    expect(styleHtml).toContain('id="styleEditorView"');
    expect(styleHtml).toContain('id="themeStrip"');
    expect(styleHtml).toContain('id="btnEditActiveTheme"');
    expect(styleHtml).toContain('id="btnNewCustomTheme"');
    expect(styleHtml).toContain('id="btnImportTheme"');
    expect(styleHtml).toContain('id="btnExportTheme"');
    expect(styleHtml).toContain('id="btnDeleteTheme"');
    expect(styleHtml).toContain('id="themeNameInput"');
    expect(styleHtml).not.toContain('id="btnSelectorDeleteTheme"');
    expect(styleHtml).not.toContain('id="styleThemeIdentitySection"');
    expect(styleHtml).toContain('id="themeEditorPreview"');
    expect(styleHtml).toContain('id="themeCardContextMenu"');

    const selectorStart = styleHtml.indexOf('id="styleSelectorView"');
    const editorStart = styleHtml.indexOf('id="styleEditorView"');
    expect(editorStart).toBeGreaterThan(selectorStart);
    const selectorHtml = styleHtml.slice(selectorStart, editorStart);
    const editorHtml = styleHtml.slice(editorStart);
    expect(selectorHtml).toContain('id="themeStrip"');
    expect(selectorHtml).toContain('id="btnEditActiveTheme"');
    expect(selectorHtml).not.toContain('id="btnSelectorDeleteTheme"');

    // All Theme Editor sections are collapsible <details class="style-section" ...>
    for (const id of [
      'stylePageBgSection',
      'stylePaletteSection',
      'styleStepDisplaySection',
      'styleStepFeaturesSection',
      'styleBomSection',
    ]) {
      expect(editorHtml).toContain(`<details id="${id}" class="style-section`);
    }

    // No redundant All Pages / All Steps scope badges
    expect(editorHtml).not.toContain('All Steps in Theme');
    expect(editorHtml).not.toContain('All Parts List Pages');
    expect(editorHtml).not.toContain('>All Pages<');
    expect(editorHtml).not.toContain('>All Steps<');

    // Solid / Gradient is inside Page Background body (after </summary>) and at the top (before themeColorBg)
    const bgStart = editorHtml.indexOf('id="stylePageBgSection"');
    const bgSummaryEnd = editorHtml.indexOf('</summary>', bgStart);
    const bgSolidIdx = editorHtml.indexOf('data-bg-type="solid"', bgStart);
    const bgColorIdx = editorHtml.indexOf('id="themeColorBg"', bgStart);
    expect(bgSummaryEnd).toBeGreaterThan(bgStart);
    expect(bgSolidIdx).toBeGreaterThan(bgSummaryEnd);
    expect(bgColorIdx).toBeGreaterThan(bgSolidIdx);

    // Colors and Fonts subheadings live inside Text, Boxes & Accents (#stylePaletteSection)
    const paletteStart = editorHtml.indexOf('id="stylePaletteSection"');
    const paletteEnd = editorHtml.indexOf('</details>', paletteStart);
    const paletteHtml = editorHtml.slice(paletteStart, paletteEnd);
    expect(paletteHtml).toContain('>Colors<');
    expect(paletteHtml).toContain('>Fonts<');
    expect(paletteHtml).toContain('id="styleTypographySection"');
    const fontPickerIdx = paletteHtml.indexOf('id="themeFontPickerPanel"');
    const uploadFontIdx = paletteHtml.indexOf('id="btnUploadCustomFont"');
    expect(uploadFontIdx).toBeGreaterThan(fontPickerIdx);

    // Runtime wires Expand/Collapse All toggle, unified chrome sync, sticky preview, and shared delete
    expect(runtime).toContain('function syncStyleSectionsToggleAllUI(');
    expect(runtime).toContain('function syncStylePanelChrome(');
    expect(runtime).toContain('function openThemeEditor(');
    expect(runtime).toContain('function renderThemeEditorPreview(');
    expect(runtime).toContain('async function deleteThemeById(');
  });

  it('omits the submodel intro multiplier pill when repeatCount <= 1 instead of falling back to part count', () => {
    const runtime = readStudioRuntimeSource();

    // Live DOM submodelIntro block
    const domStart = runtime.indexOf('${page.submodelIntro ? (() => {');
    const domEnd = runtime.indexOf("})() : ''}", domStart);
    expect(domStart).toBeGreaterThan(-1);
    expect(domEnd).toBeGreaterThan(domStart);
    const domBlock = runtime.slice(domStart, domEnd);
    expect(domBlock).toContain('const hasMult = page.submodelIntro.repeatCount > 1;');
    expect(domBlock).toContain('hasMult ?');
    expect(domBlock).not.toContain('pieceCount');
    expect(domBlock).not.toContain('canonicalParts.length');
    expect(domBlock).not.toContain('buildBrickGlyphSvg');
    expect(domBlock).not.toContain(' pcs');

    // PDF canvas submodelIntro block
    const pdfStart = runtime.indexOf('if (page.submodelIntro) {');
    const pdfEnd = runtime.indexOf('topY = pad + bannerH', pdfStart);
    expect(pdfStart).toBeGreaterThan(-1);
    expect(pdfEnd).toBeGreaterThan(pdfStart);
    const pdfBlock = runtime.slice(pdfStart, pdfEnd);
    expect(pdfBlock).toContain('const hasMult = sub.repeatCount > 1;');
    expect(pdfBlock).toContain('if (hasMult) {');
    expect(pdfBlock).not.toContain('pieceCount');
    expect(pdfBlock).not.toContain('canonicalParts');
    expect(pdfBlock).not.toContain('drawBrickGlyphCanvas');
    expect(pdfBlock).not.toContain(' pcs');
  });

  it('guards Step Generation against WebGL lost-context reuse, uncapped mobile DPR, and stuck loading overlays', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const runtime = readStudioRuntimeSource();

    // Progress overlay exists in #importModal
    expect(html).toContain('id="impLoadingOverlay"');
    expect(html).toContain('id="impLoadingLabel"');
    expect(html).toContain('id="impLoadingBarFill"');

    // WebGLBrickEngine guards already-lost contexts before compiling shaders
    const engineCtorStart = runtime.indexOf('class WebGLBrickEngine');
    const engineCtorEnd = runtime.indexOf('const fragPrec =', engineCtorStart);
    expect(engineCtorStart).toBeGreaterThan(-1);
    expect(engineCtorEnd).toBeGreaterThan(engineCtorStart);
    expect(runtime.slice(engineCtorStart, engineCtorEnd)).toContain('gl.isContextLost()');

    // closeImportAssistant replaces #impPreviewCanvas after dispose() so reopening never reuses a lost-context canvas
    const closeStart = runtime.indexOf('function closeImportAssistant(');
    const closeEnd = runtime.indexOf('function getPreviewPartMaps(', closeStart);
    expect(closeStart).toBeGreaterThan(-1);
    expect(closeEnd).toBeGreaterThan(closeStart);
    const closeBody = runtime.slice(closeStart, closeEnd);
    expect(closeBody).toContain('impOpenSeq++');
    expect(closeBody).toContain('setImportAssistantLoading(false)');
    expect(closeBody).toContain('replaceImportPreviewCanvas()');

    // drawImportPreviewFrame caps DPR on compact/mobile viewports to prevent iOS Safari GPU OOM
    const drawStart = runtime.indexOf('function drawImportPreviewFrame(');
    const drawEnd = runtime.indexOf('const IMP_EXPLODED_PCT', drawStart);
    expect(drawStart).toBeGreaterThan(-1);
    expect(drawEnd).toBeGreaterThan(drawStart);
    const drawBody = runtime.slice(drawStart, drawEnd);
    expect(drawBody).toContain('isCompactMemoryViewport');
    expect(drawBody).toContain('1.5');
    expect(drawBody).toMatch(/catch \(err\b/);

    // openImportAssistant wraps async analysis & preview in try/catch/finally so loading overlay never hangs
    const openStart = runtime.indexOf('async function openImportAssistant(');
    const openEnd = runtime.indexOf('// IMPORT WIZARD', openStart);
    expect(openStart).toBeGreaterThan(-1);
    expect(openEnd).toBeGreaterThan(openStart);
    const openBody = runtime.slice(openStart, openEnd);
    expect(openBody).toContain('try {');
    expect(openBody).toMatch(/catch \(err\b/);
    expect(openBody).toContain('finally {');
    expect(openBody).toContain('setImportAssistantLoading(false)');
  });

  it('auto-recovers lost/disposed WebGLBrickEngine contexts and releases PDF page/transient canvases to prevent blank PDF exports', () => {
    const runtime = readStudioRuntimeSource();
    const webglSource = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/webglEngine.ts'), 'utf8');
    const pdfSource = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/pdfExporter.ts'), 'utf8');

    // WebGLBrickEngine recovers lost/disposed contexts (including fresh offscreen canvas) before drawing
    expect(webglSource).toContain('ensureContext(): boolean');
    expect(webglSource).toContain("canvas.addEventListener('webglcontextrestored'");
    expect(webglSource).toContain("document.createElement('canvas')");
    const drawIdx = webglSource.indexOf('draw(mesh: RuntimeMeshBuffers');
    expect(drawIdx).toBeGreaterThan(-1);
    expect(webglSource.slice(drawIdx, drawIdx + 500)).toContain('if (!this.ensureContext()) return null;');

    // studioRuntime reads live snapshotEngine.canvas (never stale pre-recovery snapshotCanvas)
    expect(runtime).toContain('captureOffscreenCanvas(snapshotEngine.canvas)');
    expect(runtime).toContain('studioPhotoEngine && !studioPhotoEngine.isAvailable()');

    // pdfExporter ensures snapshotEngine context upfront and releases page & transient canvases immediately
    expect(pdfSource).toContain('snapshotEngine?.ensureContext?.()');
    expect(pdfSource).toContain('releaseTransientCanvas(renderedStepSnap)');
    expect(pdfSource).toContain('releaseTransientCanvas(subSnapPdf)');
    expect(pdfSource).toContain('canvas.width = 0;\n    canvas.height = 0;');
    expect(pdfSource).toContain('releaseStudioTransientBuffers?.()');
  });

  it('releases background WebGL contexts and offscreen caches before Step Generation opens to prevent iOS Safari Jetsam crashes', () => {
    const runtime = readStudioRuntimeSource();
    const mathSource = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/math3d.ts'), 'utf8');
    const meshSource = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/meshBuilder.ts'), 'utf8');

    // isCompactMemoryViewport includes constrained iOS/iPadOS WebKit devices regardless of viewport orientation
    const compactIdx = runtime.indexOf('const isCompactMemoryViewport =');
    expect(compactIdx).toBeGreaterThan(-1);
    expect(runtime.slice(compactIdx, compactIdx + 220)).toContain('deviceGpuBudget.constrained');

    // releaseBackgroundMemoryForStepGen cancels prewarm and disposes background WebGL engines & caches
    const relStart = runtime.indexOf('function releaseBackgroundMemoryForStepGen(');
    const relEnd = runtime.indexOf('function getStudioPhotoEngine(', relStart);
    expect(relStart).toBeGreaterThan(-1);
    expect(relEnd).toBeGreaterThan(relStart);
    const relBody = runtime.slice(relStart, relEnd);
    expect(relBody).toContain('cancelAdjacentPagePrewarm()');
    expect(relBody).toContain('activeLiveEngine.dispose()');
    expect(relBody).toContain('studioPhotoEngine.dispose()');
    expect(relBody).toContain('snapshotEngine?.dispose?.()');
    expect(relBody).toContain('coverHeroCache.clear()');
    expect(relBody).toContain('pageRenderCache.clear()');
    expect(relBody).toContain('minifigDiagramCache.clear()');

    // openStepGenerationForCurrentModel (used by menuStepGenBtn and overview Regenerate Steps) calls releaseBackgroundMemoryForStepGen BEFORE ensureParsedModelHydrated
    const menuBtnStart = runtime.indexOf('async function openStepGenerationForCurrentModel(');
    const menuBtnEnd = runtime.indexOf('async function exportProjectFile(', menuBtnStart);
    expect(menuBtnStart).toBeGreaterThan(-1);
    const menuBtnBody = runtime.slice(menuBtnStart, menuBtnEnd);
    const relCallIdx = menuBtnBody.indexOf('releaseBackgroundMemoryForStepGen()');
    const hydrateIdx = menuBtnBody.indexOf('ensureParsedModelHydrated()');
    expect(relCallIdx).toBeGreaterThan(-1);
    expect(hydrateIdx).toBeGreaterThan(relCallIdx);

    // openImportAssistant calls releaseBackgroundMemoryForStepGen BEFORE prepareSubdivisionData
    const openStart = runtime.indexOf('async function openImportAssistant(');
    const openEnd = runtime.indexOf('// IMPORT WIZARD', openStart);
    const openBody = runtime.slice(openStart, openEnd);
    const openRelIdx = openBody.indexOf('releaseBackgroundMemoryForStepGen()');
    const prepIdx = openBody.indexOf('prepareSubdivisionData(');
    expect(openRelIdx).toBeGreaterThan(-1);
    expect(prepIdx).toBeGreaterThan(openRelIdx);

    // rebuildAndDrawImportPreview drops uploadedMesh before buildMeshBuffers, skips condlines, and releases CPU arrays after GPU upload
    const rebuildStart = runtime.indexOf('function rebuildAndDrawImportPreview(');
    const rebuildEnd = runtime.indexOf('function drawImportPreviewFrame(', rebuildStart);
    const rebuildBody = runtime.slice(rebuildStart, rebuildEnd);
    expect(rebuildBody).toContain('impPreviewEngine.uploadedMesh = null');
    expect(rebuildBody).toContain('skipCondLines: true');
    expect(rebuildBody).toContain('skipEdges:');
    expect(rebuildBody).toContain('releaseUploadedCpuArrays(impPreviewMesh)');

    // openImportWizard caches subdivision analysis on parsed._cachedSubdivisionAnalysis
    const wizStart = runtime.indexOf('function openImportWizard(');
    const wizEnd = runtime.indexOf('const impWizBtnGenerateEl', wizStart);
    expect(wizStart).toBeGreaterThan(-1);
    expect(runtime.slice(wizStart, wizEnd)).toContain('parsed._cachedSubdivisionAnalysis = { prep, analyzed }');

    // ensureParsedModelHydrated avoids re-extracting embedded PNG/DAT assets when already loaded
    const hydStart = runtime.indexOf('async function ensureParsedModelHydrated(');
    const hydEnd = runtime.indexOf('let urlRoutingReady', hydStart);
    expect(hydStart).toBeGreaterThan(-1);
    expect(runtime.slice(hydStart, hydEnd)).toContain('skipAssets: hasLoadedAssets');

    // animateImportExplode skips per-frame full-mesh rebuild loop on constrained/compact devices
    const animStart = runtime.indexOf('function animateImportExplode(');
    const animEnd = runtime.indexOf('let impPreviewResizeObserver', animStart);
    const animBody = runtime.slice(animStart, animEnd);
    expect(animBody).toContain('skipPerFrameMeshRebuild');

    // meshBuilder supports skipCondLines, skipEdges, guards condEdges before transforming, and releases FloatBuf/ByteBuf buffers
    expect(meshSource).toContain('const skipEdges = Boolean(opts.skipEdges)');
    expect(meshSource).toContain('const skipCondLines = Boolean(opts.skipCondLines)');
    expect(meshSource).toContain('if (!skipCondLines && !skipEdges');
    expect(meshSource).toContain('opPos.release()');
    expect(mathSource).toContain('Math.max(16, this.d.length * 2)');
    expect(mathSource).toContain('release(): void');
  });

  it('guards installed iOS PWA against top edge fade blur and bottom safe-area corner clipping', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const css = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');

    // Early standalone detection and fixed top color-extension strip in index.html
    expect(html).toContain('id="iosPwaStatusStrip"');
    expect(html).toContain("document.documentElement.dataset.standalone = 'true'");
    expect(html).toContain('<meta name="theme-color" content="#e4e7ec" media="(prefers-color-scheme: light)" />');
    expect(html).toContain('<meta name="theme-color" content="#151318" media="(prefers-color-scheme: dark)" />');

    // Safe-area custom properties and iOS standalone top strip CSS
    expect(css).toContain('--safe-top: env(safe-area-inset-top, 0px);');
    expect(css).toContain('--safe-bottom: env(safe-area-inset-bottom, 0px);');
    expect(css).toContain('--safe-left: env(safe-area-inset-left, 0px);');
    expect(css).toContain('--safe-right: env(safe-area-inset-right, 0px);');
    expect(css).toContain('.ios-pwa-status-strip');
    expect(css).toContain('height: 11px;');
    expect(css).toContain('background-clip: text;');

    // Floating bars, stage, side menu, and bottom-sheet dialogs respect safe-area insets
    expect(css).toContain('#bottomDock {\n  bottom: max(0.75rem, var(--safe-bottom));');
    expect(css).toContain('#contextOverlay {\n  bottom: calc(66px + max(0.75rem, var(--safe-bottom)));');
    expect(css).toContain('#settingsModal > .studio-sheet > :last-child');
    expect(css).toContain('#pageSetupModal > .studio-sheet > :last-child');
    expect(css).toContain('#bomSetupModal > .studio-sheet > :last-child');
    expect(css).toContain('#importWizardModal > .studio-sheet > :last-child');
    expect(css).toContain('#btnOverviewJumpBottom');
  });

  it('applies strong earlier-step piece fade when either a step or part(s) in that step are selected', () => {
    const pageRenderer = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/pageRenderer.ts'), 'utf8');
    expect(pageRenderer).toContain("state.selectionKind === 'step' || ((state.selectionKind === 'parts' || state.mode === 'parts') && state.selectedPartIds.size > 0)");
    expect(pageRenderer).toContain('const effectiveFadePrev = isStepSelectedForFade ? true : state.fadePrev;');
    expect(pageRenderer).toContain("Math.min(typeof state.fadeOpacity === 'number' ? state.fadeOpacity : 1, 0.22)");
  });

  it('guards IndexedDB open/read and startup session restore against indefinite hangs on Opening saved session', () => {
    const libraryStorage = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/libraryAndStorage.ts'), 'utf8');
    const eventWiring = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/eventWiring.ts'), 'utf8');

    // openSessionDB retries once and settles on timeout or onblocked
    expect(libraryStorage).toContain('req.onblocked = () => finishErr(');
    expect(libraryStorage).toContain('IDB_OPEN_TIMEOUT_MS');
    expect(libraryStorage).toContain('openSessionDBOnce(IDB_OPEN_TIMEOUT_MS)\n    .catch(() => openSessionDBOnce(IDB_OPEN_TIMEOUT_MS))');

    // dbGetMany handles tx.onabort, tx.onerror, and read timeouts
    expect(libraryStorage).toContain('IDB_READ_TIMEOUT_MS');
    expect(libraryStorage).toContain('tx.onabort = done;');

    // restoreLastSessionOnStart wraps its entire body in try/catch and batches reads in one transaction
    const restoreIdx = libraryStorage.indexOf('async function restoreLastSessionOnStart()');
    expect(restoreIdx).toBeGreaterThan(-1);
    const restoreHead = libraryStorage.slice(restoreIdx, restoreIdx + 1200);
    expect(restoreHead).toContain('  try {\n    const initialHint = readStartupModelHint();');
    expect(restoreHead).toContain("withDeadline(dbGetMany(\n      ['lastModel', 'lastProject', 'customUploadedFonts', 'deps.getCustomThemes()', 'prefs']");

    // Bootstrap start() also clears the startup overlay on any unexpected rejection
    expect(eventWiring).toContain('Promise.resolve(restoreLastSessionOnStart())\n    .catch(() => {\n      libStorage.hideStartupLoadingScreen();\n    })');
    // failed restore is atomic: clears partial model and surfaces an error instead of degrading silently
    expect(libraryStorage).toContain('state.model = null;\n    lastSourceRecord = null;\n    clearTimeout(savePrefsTimer);');
    expect(libraryStorage).toContain('Could not open the saved session:');
    // Cancel option on the loading screen after 10s; cancelling rejects the restore without applying a model
    expect(libraryStorage).toContain('STARTUP_CANCEL_REVEAL_MS = 10000');
    expect(libraryStorage).toContain('RestoreCancelledError');
    expect(fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8')).toContain('id="startupLoadingCancelBtn"');
  });

  it('wires Quick Bug Capture setting (Off / Copy Report / GitHub) and non-overlapping floating bug button', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const css = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
    const eventWiring = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/eventWiring.ts'), 'utf8');

    // Settings unified single-choice button group with Off first on the left
    const offIdx = html.indexOf('data-settings-debug-capture="off"');
    const copyIdx = html.indexOf('data-settings-debug-capture="copy"');
    const githubIdx = html.indexOf('data-settings-debug-capture="github"');
    expect(offIdx).toBeGreaterThan(-1);
    expect(copyIdx).toBeGreaterThan(offIdx);
    expect(githubIdx).toBeGreaterThan(copyIdx);

    // Floating bug button is non-printing, hidden by default, sits above modals, and clears bottom navigation
    expect(html).toContain('id="btnDebugCapture"');
    expect(html).toContain('no-print hidden fixed z-[68]');
    expect(css).toContain('#btnDebugCapture {\n  left: calc(0.75rem + var(--safe-left));\n  bottom: calc(76px + max(0.75rem, var(--safe-bottom)));');
    expect(css).toContain('#appShell:has(#workspaceArea[data-menu-docked="true"]):not(:has([aria-modal="true"]:not(.hidden))) #btnDebugCapture');

    // Clicking the floating bug button preserves open popovers/tooltips and runs capture + clipboard copy
    expect(eventWiring).toContain('captureDebugScreenshotBlob');
    expect(eventWiring).toContain("target.closest('#btnDebugCapture')");
    expect(eventWiring).toContain('syncDebugCaptureButtonUI();');

    // Modal inert isolation keeps #btnDebugCapture clickable over any open modal
    const a11yManager = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/a11yManager.ts'), 'utf8');
    expect(a11yManager).toContain("'btnDebugCapture'");
  });

  it('tracks Recent Projects (not raw model files) in Welcome screen and Open dialog', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const eventWiring = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/eventWiring.ts'), 'utf8');
    const libraryStorage = fs.readFileSync(path.resolve(process.cwd(), 'src/runtime/libraryAndStorage.ts'), 'utf8');

    expect(html).toContain('class="recent-projects hidden" role="group" aria-label="Recent projects"');
    expect(html).not.toContain('recent-files');

    // handleIncomingModelFile must not add raw .io/.ldr/.mpd model files to recent storage
    const modelIdx = eventWiring.indexOf('async function handleIncomingModelFile(');
    const modelEnd = eventWiring.indexOf('\nfunction ', modelIdx + 1);
    const modelBody = modelEnd > modelIdx ? eventWiring.slice(modelIdx, modelEnd) : eventWiring.slice(modelIdx, modelIdx + 2000);
    expect(modelBody).not.toContain('addRecentFile');
    expect(modelBody).not.toContain('saveRecentProject');

    // Projects are saved to Recent Projects on project persistence and opened via loadRecentProject + loadProjectData
    expect(libraryStorage).toContain('saveRecentProject(');
    expect(eventWiring).toContain('loadRecentProject(');
    expect(eventWiring).toContain("title.textContent = 'Recent Projects';");
  });
});



