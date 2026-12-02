/* eslint-disable */
// Brick Instruction Works — Interactive WebGL Manual Studio Runtime
// Compiled & bundled locally by Vite for GitHub Pages and Neocities deployment.

import { computePageNavigationState } from '../engine/pageNavigation';
import { announceA11y } from './a11yManager';
import { MINIFIG_BUILD_CAMERA } from '../engine/minifigPose';
import { build1to1RulerCardSvg, buildLengthBadgeSvg, collectStep1to1RulerRows, detectCoaxialPositionCallout, shouldShowCoaxialPositionCallout } from '../engine/lengthBadges';
import { buildProgressBarHtml, classifyLooseUnbaggedParts } from '../engine/buildRoadmap';
import { buildAttachmentStarburstSvg, buildCalmCelebrationSvg, buildCurvedMotionArrowSvg, buildOrthogonalLeadersSvg, computeAttachmentStarburstPlacement, detectConfusablePliColors, detectNonOrthogonalArticulationAngle, routeOrthogonalLeaders, shouldShowGhostSubmodelPreview } from '../engine/calloutCraft';
import { detectRadialSymmetricCompletion } from '../engine/substepStrips';
import {
  applyPlayFeaturePoseToParts,
  buildPlayFeatureArrowSvg,
  buildProjectedPlayFeatureArrowSvg,
  collectPlayFeatureModelInputs,
  computePlayFeatureGridLayout,
  detectPlayFeaturePanels,
  projectPlayFeatureArrow2D,
} from '../engine/playFeatures';
import { BRICK_SEPARATOR_PANELS, drawBrickSeparatorActionArrows } from '../engine/brickSeparatorGuide';
import { buildMosaicChartSvg, detectMosaicGridStep } from '../engine/mosaicChart';
import { computePageDividerLines, computePageSlotRects, resolveEffectiveStepBorderStyle, resolvePageNumberSide } from '../engine/pageLayout';
import { computeStepPreviewPartSignature } from '../engine/overviewPreviews';
import { computeBomCellTypography, computeBomTableColumns, computeBomTableTypography, getEnabledBomFields } from '../engine/partsList';
import { computeProportionalPliLayout } from '../engine/pliProportional';
import { migratePageInsertsToSteps, resolveModeForPage } from '../engine/stepToolbar';
import { formatShortcutTooltip, getEffectiveShortcut } from '../engine/keyboardShortcuts';
import { clampRenderDimensions, computeCoverHeroRenderSize, computeMinifigDiagramRenderSize, computeStepSlotRenderSize } from '../engine/stepRenderResolution';
import { buildLiveStepRenderCacheKey, buildStaticPageSnapCacheKey, computePrewarmPageIndices } from '../engine/pageRenderCache';
import { applyThemeBackgroundToElement, applyThemeFontsToElement, resolveThemeById, getStepDividerLineColor, isDarkHexColor, sanitizePliScale, sanitizeStepBorderStyle, themeCanvasFont, toHexColor } from '../themes/customThemes';
import { PROJECT_FILE_EXT, isProjectFileName } from '../storage/fileFormats';
import { BACK_COVER_CREDIT, COVER_MADE_WITH_LABEL, COVER_QR_HINT_TEXT, PROGRAM_NAME, PROGRAM_URL, computeCoverLayout, normalizeBackMeta, normalizeCompleteMeta, normalizeCoverMeta, normalizeDesignerNoteMeta } from '../cover/coverLayout';
import { buildQrSvg } from '../cover/qrCode';
import { computePageTypography } from '../engine/pageTypography';
import { buildAttachArrowIconSvg, buildBomTableHeaderIconSvg, buildBrickGlyphSvg, buildFlipVerticalIconInnerSvg, buildMinifigPoseIconSvg, buildNumberedBagSvg, buildPoseAdjustIconSvg, buildStepHintIconSvg, buildStepsBookletIconSvg, buildYawRotateIconInnerSvg, classifyStepHintAction, formatMinifig1to1Header, formatMinifigPoseBadgeText, getRotationCueDisplay } from '../engine/wordlessMode';
import { computeRotationBadgeMetrics, resolveRotationBadgeColors } from '../engine/rotationBadgeLayout';
import { BRAND_LOGO_SVG_BODY, COLORS, DENSITY_PAD, normId, resolveColorInfo } from './catalog';
import { getPreviewResolutionScale } from './math3d';
import { isRenderEntryUsable, mountRenderedCanvas, withPinnedRenderPass } from './renderCache';


export function createPageRenderer(deps: Record<string, any>) {
  const {
    applyStageTransform,
    bindHeroCameraInteractions,
    bindStepPageInteractions,
    buildFireworksSvg,
    buildMeshBuffers,
    cancelAdjacentPagePrewarm,
    computePageFrameDimensions,
    computeWorldBox,
    deviceGpuBudget,
    ensureBrickSeparatorPartsLoaded,
    escHtml,
    flushStageTransform,
    formatPageNumber,
    formatPartCount,
    getActiveTheme,
    getActualSizeGuide,
    getAllParts,
    getAllSteps,
    getBomPartThumb,
    getCoverHeroGpuMaxDim,
    getCoverHeroMesh,
    getEffectiveBomConfig,
    getEffectiveMinifigStyle,
    getEffectivePartOffsets,
    getEffectiveStepCue,
    getMinifigSequentialPlanForStep,
    getMinifigThumb,
    getMirroredSubassemblyMap,
    getPliThumb,
    getPliThumbInfo,
    getPoseOverlayOptsForStep,
    getPreviousPartsForStep,
    getRenderNewPartsForStep,
    getStepCamera,
    getStepPartSignaturesForModel,
    getStudioPhotoEngine,
    getSubmodelThumb,
    hideStartupLoadingScreen,
    isMacShortcutsPlatform,
    isOverviewModalOpen,
    pageRenderCache,
    positionVisibleStepRotationBadges,
    rebuildPages,
    renderContextOverlay,
    renderCoverHeroSnapshot,
    renderMinifigExplodedDiagram,
    renderMinifigOneToOne,
    attach1to1Ruler3dImages,
    renderMinifigSequentialStage,
    renderSnapshot,
    resolvePart,
    resolveStepPageProgressBar,
    snapshotEngine,
    state,
    syncMenuControls,
    syncPageSizeWarningUI,
    syncSideMenuLayout,
    syncStageOverlayClearance,
    updateErrorIndicators,
  } = deps;
// 6. MAIN RENDERER (LIVE FULL-SCREEN PAGE + FLOATING CONTEXT OVERLAYS)
// =========================================================================
function getModelFileTypeLabel() {
  const rec = deps.getLastSourceRecord();
  const rawName = (rec?.fileName || '').trim();
  const lower = rawName.toLowerCase();
  if (lower.endsWith('.io') || rec?.kind === 'io') {
    return 'BrickLink Studio (.io)';
  }
  if (lower.endsWith('.mpd')) {
    return 'LDraw Multi-Part (.mpd)';
  }
  if (lower.endsWith('.ldr') || rec?.kind === 'ldr') {
    return 'LDraw (.ldr)';
  }
  if (rec?.kind === 'project' || isProjectFileName(rawName)) {
    return `Saved Project (${PROJECT_FILE_EXT})`;
  }
  return 'Imported Model';
}

let suppressedBlankResetEvent: any = null;

function isPanGestureEnabled() {
  const kind = state.selectionKind || 'none';
  return kind === 'none' || kind === 'partsBox';
}

function syncModePillButtons(_page: any) {
  // Bottom mode pill removed in favor of direct tap-to-select navigation & top contextual bar.
}

function getRotationCueLabel(cue: any, wordless = Boolean(state.wordlessMode)) {
  return getRotationCueDisplay(cue, wordless).text;
}

function renderRotationCueBadgeHtml(cue: any, theme: any, typo: any, isTightSlot: any = false, wordless = Boolean(state.wordlessMode)) {
  if (!cue || cue === 'none') return '';
  const disp = getRotationCueDisplay(cue, wordless);
  const label = disp.text;
  const m = computeRotationBadgeMetrics((p: any) => typo.pt(p), isTightSlot, disp);
  const colors = resolveRotationBadgeColors(theme.accent, theme.bgColor);
  const svgInner = cue === 'flip_vertical'
    ? buildFlipVerticalIconInnerSvg()
    : buildYawRotateIconInnerSvg(cue === 'yaw_90_ccw');

  if (disp.iconOnly) {
    return `<span class="inline-flex items-center justify-center rounded-full shrink-0" style="width:${m.medallionPx}px;height:${m.medallionPx}px;background:${colors.bg};color:${colors.fg}" title="${escHtml(disp.ariaLabel)}" aria-label="${escHtml(disp.ariaLabel)}">
      <svg style="width:${m.svgPx}px;height:${m.svgPx}px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svgInner}</svg>
    </span>`;
  }

  return `<span class="inline-flex items-center font-extrabold whitespace-nowrap shrink-0" style="gap:${m.gapPx}px;font-size:${m.fontPx}px;color:${theme.text || '#18181b'}" title="${escHtml(disp.ariaLabel)}">
    <span class="rounded-full flex items-center justify-center shrink-0" style="width:${m.medallionPx}px;height:${m.medallionPx}px;background:${colors.bg};color:${colors.fg}">
      <svg style="width:${m.svgPx}px;height:${m.svgPx}px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svgInner}</svg>
    </span>
    <span class="tracking-tight leading-none">${escHtml(label)}</span>
  </span>`;
}

function measureRotationCueBadgeCanvas(ctx: any, cue: any, theme: any, typo: any, isTightSlot: any, wordless = Boolean(state.wordlessMode)) {
  const disp = getRotationCueDisplay(cue, wordless);
  const m = computeRotationBadgeMetrics((p: any) => typo.pt(p), isTightSlot, disp);
  ctx.save();
  ctx.font = themeCanvasFont(theme, 800, m.fontPx);
  const textW = disp.iconOnly ? 0 : Math.ceil(ctx.measureText(disp.text).width);
  ctx.restore();
  const cueH = m.medallionPx;
  const cueW = disp.iconOnly ? cueH : (m.medallionPx + m.gapPx + textW);
  return { disp, m, cueW, cueH };
}

function drawRotationCueBadgeCanvasAt(ctx: any, cue: any, cueX: any, cueY: any, theme: any, typo: any, isTightSlot: any, _drawRRect: any, wordless = Boolean(state.wordlessMode)) {
  if (!cue || cue === 'none') return;
  const { disp, m, cueH } = measureRotationCueBadgeCanvas(ctx, cue, theme, typo, isTightSlot, wordless);
  const colors = resolveRotationBadgeColors(theme.accent, theme.bgColor);
  const label = disp.text;
  const medallionD = m.medallionPx;

  ctx.save();
  ctx.font = themeCanvasFont(theme, 800, m.fontPx);

  // Soft muted circular medallion (no outer white/blue outlines)
  const cx = cueX + medallionD / 2;
  const cy = cueY + cueH / 2;
  const r = medallionD / 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = colors.bg;
  ctx.fill();

  // Clean, spacious dual curved arrows inside medallion (no center dash)
  ctx.save();
  ctx.translate(cx, cy);
  if (cue === 'yaw_90_ccw') ctx.scale(-1, 1);
  ctx.strokeStyle = colors.fg;
  ctx.fillStyle = colors.fg;
  ctx.lineWidth = Math.max(1.8, medallionD * 0.082);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const ar = r * 0.6;
  const drawChevronHead = (ax: any, ay: any, tangentAngle: any) => {
    const hs = Math.max(3.4, medallionD * 0.145);
    const spread = Math.PI * 0.24;
    ctx.beginPath();
    ctx.moveTo(ax - Math.cos(tangentAngle - spread) * hs, ay - Math.sin(tangentAngle - spread) * hs);
    ctx.lineTo(ax, ay);
    ctx.lineTo(ax - Math.cos(tangentAngle + spread) * hs, ay - Math.sin(tangentAngle + spread) * hs);
    ctx.stroke();
  };

  if (cue === 'flip_vertical') {
    // Clean opposing top & bottom flip arches with wide open center
    ctx.beginPath();
    ctx.arc(0, -ar * 0.14, ar * 0.96, Math.PI * 1.14, Math.PI * 1.88, false);
    ctx.stroke();
    drawChevronHead(
      Math.cos(Math.PI * 1.88) * ar * 0.96,
      -ar * 0.14 + Math.sin(Math.PI * 1.88) * ar * 0.96,
      Math.PI * 0.38,
    );

    ctx.beginPath();
    ctx.arc(0, ar * 0.14, ar * 0.96, Math.PI * 0.14, Math.PI * 0.88, false);
    ctx.stroke();
    drawChevronHead(
      Math.cos(Math.PI * 0.88) * ar * 0.96,
      ar * 0.14 + Math.sin(Math.PI * 0.88) * ar * 0.96,
      -Math.PI * 0.62,
    );
  } else {
    // Spacious dual opposing rotation arcs
    ctx.beginPath();
    ctx.arc(0, 0, ar, Math.PI * 1.16, Math.PI * 1.9, false);
    ctx.stroke();
    drawChevronHead(Math.cos(Math.PI * 1.9) * ar, Math.sin(Math.PI * 1.9) * ar, Math.PI * 0.4);

    ctx.beginPath();
    ctx.arc(0, 0, ar, Math.PI * 0.16, Math.PI * 0.9, false);
    ctx.stroke();
    drawChevronHead(Math.cos(Math.PI * 0.9) * ar, Math.sin(Math.PI * 0.9) * ar, -Math.PI * 0.6);
  }
  ctx.restore();

  // Bold label (omitted when iconOnly)
  if (!disp.iconOnly) {
    ctx.fillStyle = theme.text || '#18181b';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cueX + medallionD + m.gapPx, cy + 0.5);
  }
  ctx.restore();
}

function getThemeForPage(page: any) {
  if (page?.layoutGroup?.themeId) {
    return resolveThemeById(page.layoutGroup.themeId, deps.getCustomThemes());
  }
  return getActiveTheme();
}

function getCachedStaticPageSnap(kind: any, id: any, parts: any, az: any, el: any, w: any, h: any, opts: any) {
  const partsSignature = computeStepPreviewPartSignature(parts);
  const lightingMode = opts?.stepLighting ?? (opts?.highQualityStepRender ? 'studio' : 'standard');
  const cacheKey = buildStaticPageSnapCacheKey({
    epoch: pageRenderCache.getEpoch(),
    kind,
    id: String(id || ''),
    partsSignature,
    az,
    el,
    width: w,
    height: h,
    accent: opts?.accent || '',
    stepLighting: lightingMode,
    starkBlackOutlines: Boolean(opts?.starkBlackOutlines),
    outlineLineWeight: opts?.outlineLineWeight,
    darkBackground: Boolean(opts?.darkBackground),
  });
  const cached = pageRenderCache.get(cacheKey);
  if (isRenderEntryUsable(cached)) return cached;
  const snap = renderSnapshot([], parts, az, el, w, h, 1.0, opts);
  pageRenderCache.set(cacheKey, snap);
  return snap;
}

function getCachedLiveStepSnapshot(_ch: any, step: any, prev: any, cam: any, ov: any, rw: any, rh: any, modelScale: any, opts: any) {
  const sigMap = getStepPartSignaturesForModel();
  const sig = sigMap?.get(step.id);
  const renderNewParts = getRenderNewPartsForStep(step);
  const prevSignature = sig ? sig.prevSignature : computeStepPreviewPartSignature(prev);
  const stepSignature = sig ? sig.stepSignature : computeStepPreviewPartSignature(renderNewParts);
  const lightingMode = opts?.stepLighting ?? (opts?.highQualityStepRender ? 'studio' : 'standard');
  const rt = opts?.readableTarget;
  const po = opts?.pliObstacle;
  const framingTag = (rt || po)
    ? `${rt ? `rt:${Math.round((rt.autoZoom || 1) * 100)}` : ''}${po ? `:po:${Math.round((po.widthFrac || 0) * 100)}x${Math.round((po.heightFrac || 0) * 100)}` : ''}`
    : '';
  const cacheKey = buildLiveStepRenderCacheKey({
    epoch: pageRenderCache.getEpoch(),
    stepId: step.id,
    prevSignature,
    stepSignature,
    camAz: cam.az,
    camEl: cam.el,
    modelScale,
    width: rw,
    height: rh,
    highlightNew: Boolean(opts?.highlightNew),
    highlightColor: opts?.highlightColor,
    highlightLineWeight: opts?.highlightLineWeight,
    fadePrev: Boolean(opts?.fadePrev),
    fadeOpacity: opts?.fadeOpacity,
    stepLighting: lightingMode,
    starkBlackOutlines: Boolean(opts?.starkBlackOutlines),
    outlineLineWeight: opts?.outlineLineWeight,
    darkBackground: Boolean(opts?.darkBackground),
    showArrows: Boolean(opts?.showArrows),
    arrowColor: opts?.arrowColor,
    arrowFallbackColor: opts?.arrowFallbackColor,
    arrowStyle: opts?.arrowStyle,
    arrowOutlines: Boolean(opts?.arrowOutlines),
    arrowLighting: Boolean(opts?.arrowLighting),
    accent: opts?.accent,
    focusMode: ov?.focusMode,
    framingTag,
    offX: ov?.offX,
    offY: ov?.offY,
    offZ: ov?.offZ,
    panX: (typeof opts?.panX === 'number' ? opts.panX : 0) + (typeof ov?.camPanX === 'number' ? ov.camPanX : 0),
    panY: (typeof opts?.panY === 'number' ? opts.panY : 0) + (typeof ov?.camPanY === 'number' ? ov.camPanY : 0),
    partOffsets: opts?.partOffsets,
    selectedPartIds: opts?.selectedPartIds,
    minifigPrepId: step.minifigPrep?.id || step.hingePose?.id || null,
    minifigIndicatorCount: (step.minifigPrep?.indicators?.length || 0) + (step.hingePose?.indicators?.length || 0),
  });
  const cached = pageRenderCache.get(cacheKey);
  if (isRenderEntryUsable(cached)) return cached;
  const snap = renderSnapshot(prev, renderNewParts, cam.az, cam.el, rw, rh, modelScale, opts);
  pageRenderCache.set(cacheKey, snap);
  return snap;
}

function buildLiveStepMeshOnly(prev: any, parts: any, rw: any, rh: any, opts: any) {
  const lightingMode = opts?.stepLighting ?? (opts?.highQualityStepRender ? 'studio' : 'standard');
  const useStudio = lightingMode === 'studio' && Boolean(getStudioPhotoEngine()?.isAvailable());
  const meshOpts = useStudio ? { ...opts, heroQuality: true, includeHeroEdges: true } : opts;
  const mesh = buildMeshBuffers(prev, parts, meshOpts);
  return { mesh, mvp: null, canvas: null, url: '', w: rw, h: rh };
}

function collectPrewarmTasksForPage(targetPage: any, dims: any, typo: any, dpr: any) {
  const tasks: any[] = [];
  if (!targetPage || !state.model) return tasks;
  const theme = getThemeForPage(targetPage);
  const padPx = typo.pad;
  const gapPx = typo.gap;
  const footerH = typo.footerH;
  const wordless = Boolean(state.wordlessMode);
  const darkThemeBg = isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff'));

  if (targetPage.kind === 'cover') {
    const dens = (DENSITY_PAD as Record<string, any>)[state.density] || DENSITY_PAD.balanced;
    const cm = normalizeCoverMeta(state.coverMeta, !wordless);
    const showCoverText = cm.showText !== false;
    const title = showCoverText ? (cm.title || state.model.title || 'Untitled Model').trim() : '';
    const sub = showCoverText ? (cm.subtitle || '').trim() : '';
    const layout = computeCoverLayout({
      pageW: dims.width,
      pageH: dims.height,
      hasCreatorLogo: Boolean(cm.creatorLogoSrc),
      hasTitle: showCoverText && title.length > 0,
      hasSubtitle: showCoverText && sub.length > 0,
      hasThemeImage: Boolean(cm.themeImageSrc),
      densityPadFactor: dens.pad / 20,
    });
    const heroSize = computeCoverHeroRenderSize({
      heroWidth: layout.heroRect.w,
      heroHeight: layout.heroRect.h,
      dpr,
      zoom: 1,
      stageFitScale: dims.fitScale,
      mode: 'screen',
      gpuMaxDim: getCoverHeroGpuMaxDim(),
    });
    tasks.push(() => {
      const allParts = getAllParts(state.model);
      renderCoverHeroSnapshot(allParts, cm.az, cm.el, cm.zoom, heroSize.width, heroSize.height, theme);
    });
    return tasks;
  }

  if (targetPage.kind === 'complete') {
    const cm = normalizeCompleteMeta(state.completeMeta);
    const compW = Math.max(240, dims.width - padPx * 2);
    const compH = Math.max(200, Math.round(dims.height * 0.72));
    const heroSize = computeCoverHeroRenderSize({
      heroWidth: compW,
      heroHeight: compH,
      dpr,
      zoom: 1,
      stageFitScale: dims.fitScale,
      mode: 'screen',
      gpuMaxDim: getCoverHeroGpuMaxDim(),
    });
    tasks.push(() => {
      const allParts = getAllParts(state.model);
      renderCoverHeroSnapshot(allParts, cm.az, cm.el, cm.zoom, heroSize.width, heroSize.height, theme);
    });
    return tasks;
  }

  if (targetPage.kind === 'section_divider') {
    const resScale = getPreviewResolutionScale();
    const divSize = clampRenderDimensions(
      Math.round(Math.max(1080, dims.width - padPx * 2) * resScale),
      Math.round(Math.max(680, dims.height - padPx * 2 - footerH - 80) * resScale),
      Math.min(snapshotEngine.maxDim || 3200, 3200),
      7_200_000,
      480,
    );
    tasks.push(() => {
      getCachedStaticPageSnap('section_divider', targetPage.id, targetPage.previewParts || [], 38, 28, divSize.width, divSize.height, {
        highlightNew: false,
        fadePrev: false,
        showArrows: false,
        accent: theme.accent,
        stepLighting: state.stepLighting,
        highQualityStepRender: state.highQualityStepRender,
        starkBlackOutlines: state.starkBlackOutlines,
        outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
        darkBackground: darkThemeBg,
      });
    });
    return tasks;
  }

  if (targetPage.kind === 'submodel_page' && targetPage.step?.subassembly) {
    const sub = targetPage.step.subassembly;
    const resScale = getPreviewResolutionScale();
    const subPageSize = clampRenderDimensions(
      Math.round(Math.max(920, dims.width - padPx * 2) * resScale),
      Math.round(Math.max(580, dims.height - padPx * 2 - footerH - 80) * resScale),
      Math.min(snapshotEngine.maxDim || 2048, 2200),
      3_800_000,
      480,
    );
    tasks.push(() => {
      getCachedStaticPageSnap('submodel_page', targetPage.id, sub.buildParts, 38, 30, subPageSize.width, subPageSize.height, {
        highlightNew: false,
        fadePrev: false,
        showArrows: false,
        accent: theme.accent,
        stepLighting: state.stepLighting,
        highQualityStepRender: state.highQualityStepRender,
        starkBlackOutlines: state.starkBlackOutlines,
        outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
        darkBackground: darkThemeBg,
      });
    });
    return tasks;
  }

  if (targetPage.kind === 'bom' && Array.isArray(targetPage.bomEntries)) {
    const seenBom = new Set<any>();
    for (const entry of targetPage.bomEntries) {
      if (!entry?.part) continue;
      const k = `${entry.part.p}:${entry.part.c}`;
      if (seenBom.has(k)) continue;
      seenBom.add(k);
      tasks.push(() => { getPliThumb(entry.part); });
      if (seenBom.size >= 24) break;
    }
    return tasks;
  }

  if (targetPage.kind !== 'steps' || !Array.isArray(targetPage.slots)) return tasks;

  const slots = targetPage.slots;
  const pageSpec = targetPage.layoutSpec || state.layoutConfig;
  const st = typo.steps;
  const introEstH = targetPage.submodelIntro ? Math.round(st.introThumbH + typo.pt(20)) : 0;
  const gridW = Math.max(120, dims.width - padPx * 2);
  const gridH = Math.max(120, dims.height - padPx * 2 - footerH - introEstH);
  const slotRects = computePageSlotRects(slots.length, pageSpec, dims.isLandscape, gridW, gridH, gapPx, targetPage.autoGrid);
  const resScale = getPreviewResolutionScale();

  // Pre-warm unique PLI thumbnails first so small 420x420 toDataURL readbacks never flush queued multi-megapixel step renders
  const seenPli = new Set<any>();
  for (let slotIdx = 0; slotIdx < slots.length; slotIdx++) {
    const { ch, step } = slots[slotIdx];
    const isMfBuild = Boolean((step.isStandaloneFigure || ch.kind === 'minifigure') && !step.isMinifigPoseStep);
    const mfStyle = isMfBuild ? getEffectiveMinifigStyle(step) : 'classic';
    if (step.attachedSubmodel || step.attachedMinifig || step.minifigPrep || (isMfBuild && (mfStyle === 'exploded' || mfStyle === 'sequential'))) continue;
    for (const p of (step.parts || [])) {
      const k = `${p.p}:${p.c}`;
      if (seenPli.has(k)) continue;
      seenPli.add(k);
      tasks.push(() => { getPliThumb(p); });
      if (seenPli.size >= 16) break;
    }
    if (seenPli.size >= 16) break;
  }

  for (let slotIdx = 0; slotIdx < slots.length; slotIdx++) {
    const { ch, step, minifigSeqSlice } = slots[slotIdx];
    const slotRect = slotRects[slotIdx] || { x: 0, y: 0, w: gridW, h: gridH, isFeatured: slots.length === 1, isCompact: false };
    const estSlotW = Math.max(90, slotRect.w);
    const estSlotH = Math.max(90, slotRect.h);
    const cam = getStepCamera(step);
    const ov = state.overrides[step.id] || {};
    const modelScale = ov.modelScale || 1.0;
    const isMfBuild = Boolean((step.isStandaloneFigure || ch.kind === 'minifigure') && !step.isMinifigPoseStep);
    const mfStyle = isMfBuild ? getEffectiveMinifigStyle(step) : 'classic';
    const isMfExploded = isMfBuild && mfStyle === 'exploded';
    const isMfSeq = isMfBuild && mfStyle === 'sequential';

    if (isMfExploded) {
      const expDims = computeMinifigDiagramRenderSize({
        kind: 'exploded',
        slotCount: slots.length,
        isFeatured: Boolean(slotRect.isFeatured),
        dpr,
        zoom: 1,
        mode: 'screen',
        gpuMaxDim: snapshotEngine.maxDim,
      });
      tasks.push(() => {
        renderMinifigExplodedDiagram(step, cam, expDims.width, expDims.height, theme, modelScale);
      });
    } else if (isMfSeq) {
      const seqPlan = getMinifigSequentialPlanForStep(step);
      const sl = minifigSeqSlice || { start: 0, end: seqPlan.stages.length, cols: Math.min(3, seqPlan.stages.length), pageIdx: 0, pageCount: 1 };
      const visibleStages = seqPlan.stages.slice(sl.start, sl.end);
      const seqDims = computeMinifigDiagramRenderSize({
        kind: 'sequential',
        slotCount: slots.length,
        stageCount: visibleStages.length,
        dpr,
        zoom: 1,
        mode: 'screen',
        gpuMaxDim: snapshotEngine.maxDim,
      });
      for (const stage of visibleStages) {
        tasks.push(() => {
          renderMinifigSequentialStage(step, stage, seqPlan, cam, seqDims.width, seqDims.height, theme, modelScale);
        });
      }
    } else {
      const mfPrep = step.isMinifigPoseStep ? step.minifigPrep : null;
      const stepMeta = state.stepFramingMeta.get(step.id) || null;
      const hasStaticBadgesEarly = Boolean(step.stepHint || step.minifigPrep);
      const useOverlayPli = Boolean(
        slots.length === 1 &&
        !hasStaticBadgesEarly &&
        stepMeta?.canOverlayPli &&
        stepMeta?.pliObstacle,
      );
      const slotPadPx = (slotRect.isCompact || estSlotH < typo.pt(250) || estSlotW < typo.pt(230))
        ? Math.max(4, Math.round(st.slotPad * 0.72))
        : st.slotPad;
      const poseLegendPx = (mfPrep && mfPrep.indicators && mfPrep.indicators.length > 0) ? Math.round(typo.pt(22)) : 0;
      const manualPliScale = sanitizePliScale(state.pliScale);
      const estHeaderPx = (useOverlayPli || step.isHingePoseStep)
        ? 0
        : Math.round((((slotRect.isCompact || estSlotH < typo.pt(250) || estSlotW < typo.pt(230)) ? st.pliThumbTight : st.pliThumb) + typo.pt(18)) * manualPliScale);
      const estVisualW = Math.max(60, estSlotW - slotPadPx * 2);
      const estVisualH = Math.max(60, estSlotH - slotPadPx * 2 - estHeaderPx - poseLegendPx);
      const stepRenderDims = computeStepSlotRenderSize({
        slotWidth: estSlotW,
        slotHeight: estSlotH,
        visualWidth: estVisualW,
        visualHeight: estVisualH,
        slotCount: slots.length,
        isFeatured: Boolean(slotRect.isFeatured),
        isCompact: Boolean(slotRect.isCompact),
        dpr,
        zoom: 1,
        stageFitScale: dims.fitScale,
        mode: 'screen',
        gpuMaxDim: state.highQualityStepRender ? getCoverHeroGpuMaxDim() : snapshotEngine.maxDim,
      });
      tasks.push(() => {
        const prev = getPreviousPartsForStep(state.model, ch, step);
        const effectivePartOffsets = getEffectivePartOffsets(step, ov);
        const opts = {
          highlightNew: state.highlightNew, highlightColor: state.highlightColor,
          highlightLineWeight: state.highlightLineWeight,
          fadePrev: state.fadePrev, fadeOpacity: state.fadeOpacity,
          stepLighting: state.stepLighting,
          unlit: state.stepLighting === 'none',
          highQualityStepRender: state.highQualityStepRender,
          starkBlackOutlines: state.starkBlackOutlines,
          outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
          darkBackground: darkThemeBg,
          showArrows: true, arrowColor: state.arrowColor, arrowFallbackColor: state.arrowFallbackColor, arrowStyle: state.arrowStyle, arrowOutlines: state.arrowOutlines, arrowLighting: state.arrowLighting, accent: theme.accent, ov,
          partOffsets: effectivePartOffsets,
          readableTarget: stepMeta?.readableTarget || null,
          pliObstacle: useOverlayPli ? stepMeta.pliObstacle : null,
          selectedPartIds: null,
          ...(getPoseOverlayOptsForStep(step) || {}),
        };
        getCachedLiveStepSnapshot(ch, step, prev, cam, ov, stepRenderDims.width, stepRenderDims.height, modelScale, opts);
      });
    }

    const allowMf1to1OnPage = !isMfSeq || !minifigSeqSlice || minifigSeqSlice.pageIdx === minifigSeqSlice.pageCount - 1;
    if (state.showMinifig1to1 && isMfBuild && allowMf1to1OnPage) {
      tasks.push(() => {
        renderMinifigOneToOne(step.parts, dims.height, dims.heightIn, Math.round(estSlotW * (isMfSeq ? 0.24 : 0.32)), Math.round(estSlotH * 0.64), theme.accent);
      });
    }

    if (step.subassembly && !ov.calloutAsPages && !isMfExploded && !isMfSeq) {
      const subCalloutDims = clampRenderDimensions(
        Math.round(520 * resScale),
        Math.round(360 * resScale),
        Math.min(snapshotEngine.maxDim || 2400, 2400),
        3_800_000,
        300,
      );
      const subAutoOffs = (state.autoPlacementArrows !== false && step.subassembly.autoPartOffsets && Object.keys(step.subassembly.autoPartOffsets).length > 0)
        ? step.subassembly.autoPartOffsets
        : undefined;
      const showSubArrows = Boolean(state.showArrows && subAutoOffs);
      const subAz = typeof step.subassembly.az === 'number' ? step.subassembly.az : 38;
      const subEl = typeof step.subassembly.el === 'number' ? step.subassembly.el : 30;
      const subCacheId = `${step.id}${showSubArrows ? `_a_${state.arrowColor || ''}_${state.arrowFallbackColor || ''}` : ''}${step.subassembly.side === 'bottom' ? '_b' : ''}`;
      tasks.push(() => {
        getCachedStaticPageSnap('sub_callout', subCacheId, step.subassembly.buildParts, subAz, subEl, subCalloutDims.width, subCalloutDims.height, {
          highlightNew: false,
          fadePrev: false,
          showArrows: showSubArrows,
          ...(subAutoOffs ? { partOffsets: subAutoOffs } : {}),
          arrowColor: state.arrowColor,
          arrowFallbackColor: state.arrowFallbackColor,
          accent: theme.accent,
          stepLighting: state.stepLighting,
          highQualityStepRender: state.highQualityStepRender,
          starkBlackOutlines: state.starkBlackOutlines,
          outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
          darkBackground: darkThemeBg,
        });
      });
    }
  }

  return tasks;
}

function scheduleAdjacentPagePrewarm() {
  cancelAdjacentPagePrewarm();
  if (!state.model || state.pages.length <= 1 || state.zoom > 1.05) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  if (isOverviewModalOpen()) return;

  const gen = deps.getPrewarmGen();
  const neighborIndices = computePrewarmPageIndices(state.pageIdx, state.pages.length, deps.getLastPageNavDirection());
  if (neighborIndices.length === 0) return;

  const scheduleNext = (fn: any, delayMs = 0) => {
    if (delayMs > 0) {
      deps.setPrewarmIsIdle(false);
      deps.setPrewarmHandle(window.setTimeout(fn, delayMs));
    } else if (typeof requestIdleCallback === 'function') {
      deps.setPrewarmIsIdle(true);
      deps.setPrewarmHandle(requestIdleCallback(fn, { timeout: 350 }));
    } else {
      deps.setPrewarmIsIdle(false);
      deps.setPrewarmHandle(window.setTimeout(fn, 24));
    }
  };

  const startPrewarmQueue = () => {
    if (gen !== deps.getPrewarmGen() || !state.model) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const dims = computePageFrameDimensions();
    const typo = computePageTypography({
      widthIn: dims.widthIn,
      heightIn: dims.heightIn,
      pxPerInch: dims.pxPerInch,
      density: state.density,
      bomDensity: state.bomConfig?.density,
    });
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
    const queue: any[] = [];
    for (const idx of neighborIndices) {
      const pg = state.pages[idx];
      if (!pg) continue;
      queue.push(...collectPrewarmTasksForPage(pg, dims, typo, dpr));
    }
    if (queue.length === 0) return;

    let cursor = 0;
    const runOne = () => {
      if (gen !== deps.getPrewarmGen() || !state.model || cursor >= queue.length) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      try {
        queue[cursor++]();
      } catch (_: any) {}
      if (gen === deps.getPrewarmGen() && cursor < queue.length) {
        scheduleNext(runOne, 0);
      }
    };
    scheduleNext(runOne, 0);
  };

  // Wait for two animation frames so the current page finishes painting before we touch WebGL for neighbors
  if (typeof requestAnimationFrame === 'function') {
    deps.setPrewarmRafId(requestAnimationFrame(() => {
      if (gen !== deps.getPrewarmGen()) return;
      deps.setPrewarmRafId(requestAnimationFrame(() => {
        deps.setPrewarmRafId(0);
        if (gen !== deps.getPrewarmGen()) return;
        scheduleNext(startPrewarmQueue, 24);
      }));
    }));
  } else {
    scheduleNext(startPrewarmQueue, 120);
  }
}

function renderAll(renderOpts: any = {}) {
  cancelAdjacentPagePrewarm();
  if (deps.getActiveLiveEngine()) { deps.getActiveLiveEngine().dispose(); deps.setActiveLiveEngine(null); }
  const prevLiveStep: any = document.getElementById('liveRotateCanvas');
  if (prevLiveStep instanceof HTMLCanvasElement) { prevLiveStep.width = 0; prevLiveStep.height = 0; }
  const prevLiveHero: any = document.getElementById('liveHeroCanvas');
  if (prevLiveHero instanceof HTMLCanvasElement) { prevLiveHero.width = 0; prevLiveHero.height = 0; }
  deps.getCurrentSlotRenderInfo().clear();

  const pageNavOnly = Boolean(renderOpts?.pageNavigationOnly) && Boolean(state.model) && state.pages.length > 0;
  const skipRebuild = pageNavOnly || Boolean(renderOpts?.skipRebuildPages);

  const hasModel = Boolean(state.model);
  if (hasModel && deps.getStartupLoadingActive()) hideStartupLoadingScreen();
  (document.getElementById('emptyState') as any).classList.toggle('hidden', hasModel || deps.getStartupLoadingActive());
  (document.getElementById('stageViewport') as any).classList.toggle('hidden', !hasModel);
  (document.getElementById('topRightPills') as any).classList.toggle('hidden', !hasModel);
  (document.getElementById('selectionBar') as any)?.classList.toggle('hidden', !hasModel);
  (document.getElementById('bottomDock') as any).classList.toggle('hidden', !hasModel);

  const desktopNameEl: any = document.getElementById('desktopModelName');

  const fileNameEl: any = document.getElementById('menuModelFileName');
  const fileTypeEl: any = document.getElementById('menuModelFileType');
  const statsEl: any = document.getElementById('menuModelStats');

  if (!hasModel) {
    if (desktopNameEl) desktopNameEl.textContent = '';
    (document.getElementById('menuModelName') as any).textContent = 'No model loaded';
    if (fileNameEl) { fileNameEl.textContent = ''; fileNameEl.classList.add('hidden'); }
    if (fileTypeEl) { fileTypeEl.textContent = 'Import a model below to get started.'; fileTypeEl.classList.remove('hidden'); }
    if (statsEl) { statsEl.innerHTML = ''; statsEl.classList.add('hidden'); }
    (document.getElementById('contextOverlay') as any).classList.add('hidden');
    syncStageOverlayClearance(null);
    syncSideMenuLayout();
    syncMenuControls();
    syncPageSizeWarningUI();
    updateErrorIndicators();
    return;
  }

  if (!skipRebuild) {
    rebuildPages();
  }
  const page = state.pages[state.pageIdx];
  if (
    deviceGpuBudget.constrained &&
    deps.getStudioPhotoEngineRef() &&
    page?.kind !== 'cover' &&
    page?.kind !== 'complete' &&
    state.stepLighting !== 'studio' &&
    !state.highQualityStepRender
  ) {
    deps.getStudioPhotoEngineRef().releaseTransientBuffers();
  }
  const theme = getThemeForPage(page);
  const allParts = (page.kind === 'cover' || page.kind === 'complete' || page.kind === 'play_features' || page.kind === 'spec_sheet' || page.kind === 'roadmap' || !pageNavOnly)
    ? getAllParts(state.model)
    : null;

  if (!pageNavOnly) {
    const allSteps = getAllSteps(state.model);
    const fileTypeLabel = getModelFileTypeLabel();
    const sourceFileName = String(deps.getLastSourceRecord()?.fileName || '').trim();

    if (desktopNameEl) desktopNameEl.textContent = state.model.title;
    (document.getElementById('menuModelName') as any).textContent = state.model.title;
    if (fileNameEl) {
      fileNameEl.textContent = sourceFileName;
      fileNameEl.classList.toggle('hidden', !sourceFileName);
    }
    if (fileTypeEl) {
      fileTypeEl.textContent = fileTypeLabel;
      fileTypeEl.classList.remove('hidden');
    }
    if (statsEl) {
      statsEl.innerHTML = `
        <span>${formatPartCount(allParts.length)}</span>
        <span aria-hidden="true">·</span>
        <span>${allSteps.length} step${allSteps.length === 1 ? '' : 's'}</span>
        <span aria-hidden="true">·</span>
        <span>${state.pages.length} page${state.pages.length === 1 ? '' : 's'}</span>`;
      statsEl.classList.remove('hidden');
    }
    syncSideMenuLayout();
  }

  (document.getElementById('btnUndo') as any).disabled = state.undoStack.length === 0;
  (document.getElementById('btnRedo') as any).disabled = state.redoStack.length === 0;

  const fullLabel = `${page.label} · ${page.num}/${state.pages.length}`;
  (document.getElementById('pageLabelText') as any).textContent = page.label;
  const pageCountEl: any = document.getElementById('pageCountText');
  if (pageCountEl) pageCountEl.textContent = `· ${page.num}/${state.pages.length}`;
  if (state._lastAnnouncedPage !== fullLabel) {
    state._lastAnnouncedPage = fullLabel;
    announceA11y(`${page.label}, page ${page.num} of ${state.pages.length}`);
  }
  (document.getElementById('btnPageOverview') as any).title = formatShortcutTooltip(
    fullLabel,
    getEffectiveShortcut('toggleOverview', deps.getShortcutOverrides()),
    isMacShortcutsPlatform,
  );
  const navState = computePageNavigationState(state.pageIdx, state.pages.length);
  const firstPageEl: any = document.getElementById('firstPage');
  if (firstPageEl) firstPageEl.disabled = !navState.canGoFirst;
  (document.getElementById('prevPage') as any).disabled = !navState.canGoPrev;
  (document.getElementById('nextPage') as any).disabled = !navState.canGoNext;
  const lastPageEl: any = document.getElementById('lastPage');
  if (lastPageEl) lastPageEl.disabled = !navState.canGoLast;

  state.mode = resolveModeForPage(state.mode, page?.kind);
  if (state.mode !== 'parts' && state.selectedPartIds.size > 0) {
    state.selectedPartIds.clear();
  }
  if (state.pageInserts && Object.keys(state.pageInserts).length > 0 && state.pages.length > 0) {
    state.stepInserts = migratePageInsertsToSteps(state.pageInserts, state.stepInserts, state.pages);
    state.pageInserts = {};
  }

  // Update Mode Pill visibility & styling for the current page type
  syncModePillButtons(page);

  // Apply Canonical Physical Print / Screen Proportions & Unified Typography to Live Page Frame!
  const frame: any = document.getElementById('pageFrame');
  const dims = computePageFrameDimensions();
  deps.setBasePageFitScale(dims.fitScale);
  deps.setCurrentPageFitScale(dims.fitScale);
  deps.setCurrentPageCanonicalWidth(dims.width);
  deps.setCurrentPageCanonicalHeight(dims.height);
  const typo = computePageTypography({
    widthIn: dims.widthIn,
    heightIn: dims.heightIn,
    pxPerInch: dims.pxPerInch,
    density: state.density,
    bomDensity: state.bomConfig?.density,
  });
  const padPx = typo.pad;
  const gapPx = typo.gap;
  const footerH = typo.footerH;
  const invFit = 1 / Math.max(0.25, dims.fitScale);
  frame.style.width = dims.width + 'px';
  frame.style.height = dims.height + 'px';
  frame.style.minHeight = '';
  frame.style.borderRadius = Math.round(14 * invFit) + 'px';
  frame.style.borderWidth = Math.max(1, Number(invFit.toFixed(2))) + 'px';
  frame.classList.remove('blueprint-grid');
  const mirrorBg = resolvePageNumberSide(page.num, 'outside') === 'left';
  applyThemeBackgroundToElement(frame, theme, { mirror: mirrorBg });
  applyThemeFontsToElement(frame, theme);
  frame.style.color = theme.text;
  frame.innerHTML = '';
  // Apply stage scale immediately so there is never an unscaled flash before rAF
  flushStageTransform();

  const mountedCanvases = new Set<any>();
  const footerPadBottom = Math.max(4, Math.round(padPx * 0.42));
  const wordless = Boolean(state.wordlessMode);
  const showFooterTitle = !wordless && Boolean(state.showPageTitle);
  const renderPageFooterHtml = ({ titleText = '', progressBar = null, zIndexClass = '' }: any = {}) => {
    const pgNumText = formatPageNumber(page.num, state.pages.length);
    const hasNum = Boolean(pgNumText);
    const pgNumSide = hasNum ? resolvePageNumberSide(page.num, state.pageNumberPosition) : 'right';
    const hasTitle = Boolean(showFooterTitle && titleText);
    const progressFrac = typeof progressBar === 'number'
      ? progressBar
      : (progressBar && typeof progressBar.fraction === 'number' ? progressBar.fraction : null);
    const hasBar = typeof progressFrac === 'number' && state.showProgressBar !== false;
    const barSegment = hasBar && progressBar && typeof progressBar === 'object' && (progressBar.segment === 'left' || progressBar.segment === 'right')
      ? progressBar.segment
      : 'full';
    if (!hasNum && !hasTitle && !hasBar) return '';

    const barHeightPx = Math.max(3, Math.round(typo.pt(3)));
    const barBeadPx = Math.max(9, barHeightPx * 2 + 2);
    const barHtml = hasBar
      ? buildProgressBarHtml(progressFrac, { accent: theme.accent, heightPx: barHeightPx, segment: barSegment })
      : '';
    const numSpan = hasNum
      ? `<span data-page-number="true" data-page-number-side="${pgNumSide}" style="color:${theme.text}" class="font-bold shrink-0">${escHtml(pgNumText)}</span>`
      : '';
    const titleAlignClass = barSegment === 'right'
      ? 'text-right'
      : barSegment === 'left'
        ? 'text-left'
        : (pgNumSide === 'left' ? 'text-right' : 'text-left');
    const titleSpan = hasTitle
      ? `<span class="truncate ${hasBar ? 'shrink-0 max-w-[32%]' : 'min-w-0'} ${titleAlignClass}">${escHtml(titleText)}</span>`
      : '';
    const spacer = !hasBar ? '<span class="min-w-0"></span>' : '';

    if (barSegment === 'left') {
      // Even (verso) spread page: progress bar exits flush at the right spine (right: 0).
      if (pgNumSide === 'left' && hasNum) {
        return `<div data-page-footer="true" data-page-number-side="${pgNumSide}" class="absolute ${zIndexClass ? `${zIndexClass} ` : ''}flex items-center justify-between font-medium pointer-events-none" style="gap:${Math.round(typo.pt(10))}px;bottom:${footerPadBottom}px;left:${padPx}px;right:0px;font-size:${typo.footerFont}px;color:${theme.muted}">${numSpan}${titleSpan}${barHtml}</div>`;
      }
      // If page numbers are set to 'right' while spread bar is active, float the page number
      // cleanly above the bar at the right margin so the continuous spine bar is uninterrupted.
      const floatingNum = hasNum
        ? `<div class="absolute ${zIndexClass ? `${zIndexClass} ` : ''}font-bold pointer-events-none" style="bottom:${footerPadBottom + barBeadPx + 2}px;right:${padPx}px;font-size:${typo.footerFont}px;color:${theme.text}">${numSpan}</div>`
        : '';
      return `${floatingNum}<div data-page-footer="true" data-page-number-side="${pgNumSide}" class="absolute ${zIndexClass ? `${zIndexClass} ` : ''}flex items-center justify-between font-medium pointer-events-none" style="gap:${Math.round(typo.pt(10))}px;bottom:${footerPadBottom}px;left:${padPx}px;right:0px;font-size:${typo.footerFont}px;color:${theme.muted}">${titleSpan}${barHtml}</div>`;
    }

    if (barSegment === 'right') {
      // Odd (recto) spread page: progress bar enters flush from the left spine (left: 0).
      return `<div data-page-footer="true" data-page-number-side="${pgNumSide}" class="absolute ${zIndexClass ? `${zIndexClass} ` : ''}flex items-center justify-between font-medium pointer-events-none" style="gap:${Math.round(typo.pt(10))}px;bottom:${footerPadBottom}px;left:0px;right:${padPx}px;font-size:${typo.footerFont}px;color:${theme.muted}">${barHtml}${titleSpan}${numSpan}</div>`;
    }

    const inner = pgNumSide === 'left' && hasNum
      ? `${numSpan}${barHtml}${hasTitle ? titleSpan : spacer}`
      : `${hasTitle ? titleSpan : spacer}${barHtml}${numSpan}`;
    return `<div data-page-footer="true" data-page-number-side="${pgNumSide}" class="absolute ${zIndexClass ? `${zIndexClass} ` : ''}flex items-center justify-between font-medium pointer-events-none" style="gap:${Math.round(typo.pt(10))}px;bottom:${footerPadBottom}px;left:${padPx}px;right:${padPx}px;font-size:${typo.footerFont}px;color:${theme.muted}">${inner}</div>`;
  };

  // Render Page Contents (pin all in-flight canvases until mounted so multi-slot pages never self-evict)
  withPinnedRenderPass(() => {
  if (page.kind === 'cover') {
    const dens = (DENSITY_PAD as Record<string, any>)[state.density] || DENSITY_PAD.balanced;
    state.coverMeta = normalizeCoverMeta(state.coverMeta, !wordless);
    const cm = state.coverMeta;
    const showCoverText = cm.showText !== false;
    const title = showCoverText ? (cm.title || state.model.title || 'Untitled Model').trim() : '';
    const sub = showCoverText ? (cm.subtitle || '').trim() : '';
    const layout = computeCoverLayout({
      pageW: dims.width,
      pageH: dims.height,
      hasCreatorLogo: Boolean(cm.creatorLogoSrc),
      hasTitle: showCoverText && title.length > 0,
      hasSubtitle: showCoverText && sub.length > 0,
      hasThemeImage: Boolean(cm.themeImageSrc),
      densityPadFactor: dens.pad / 20,
    });
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
    const heroSize = computeCoverHeroRenderSize({
      heroWidth: layout.heroRect.w,
      heroHeight: layout.heroRect.h,
      dpr,
      zoom: state.zoom,
      stageFitScale: deps.getCurrentPageFitScale(),
      mode: 'screen',
      gpuMaxDim: getCoverHeroGpuMaxDim(),
    });
    const isLiveHeroCamera = state.selectionKind === 'hero';
    const snap = isLiveHeroCamera
      ? { mesh: getCoverHeroMesh(allParts, theme).mesh, w: heroSize.width, h: heroSize.height, canvas: null }
      : renderCoverHeroSnapshot(
          allParts,
          cm.az,
          cm.el,
          cm.zoom,
          heroSize.width,
          heroSize.height,
          theme,
        );
    deps.setCurrentCoverHeroInfo({
      kind: 'cover',
      parts: allParts,
      mesh: snap.mesh,
      az: cm.az,
      el: cm.el,
      zoom: cm.zoom,
      heroW: layout.heroRect.w,
      heroH: layout.heroRect.h,
      w: snap.w,
      h: snap.h,
      theme,
    });
    const darkBg = isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff'));
    const badgeSurface = darkBg ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.92)';
    const badgeBorder = darkBg ? 'rgba(255,255,255,0.20)' : 'rgba(15,23,42,0.14)';
    const badgeTextColor = darkBg ? '#f8fafc' : '#1e293b';
    const qrSvg = buildQrSvg(PROGRAM_URL, {
      fg: '#111827',
      bg: '#ffffff',
      quietZone: 1,
      ariaLabel: `${COVER_QR_HINT_TEXT} — ${PROGRAM_NAME}`,
    });
    const titleShadow = cm.bgSrc ? 'text-shadow:0 1px 8px rgba(0,0,0,0.28);' : '';
    const maxBrandCardDomW = Math.max(
      layout.brandCardRect.w,
      dims.width - layout.pad * 2 - layout.qrCardRect.w - layout.brandGap,
    );
    const qrHintArrowGap = Math.max(3, Math.round(layout.brandQrHintFontPx * 0.35));
    const qrHintArrowSize = Math.max(7, Math.round(layout.brandQrHintFontPx * 1.05));

    frame.innerHTML = `
      <div class="relative w-full h-full overflow-hidden" style="${cm.bgSrc ? `background-image:url(${cm.bgSrc});background-size:cover;background-position:center;` : ''}">
        <!-- High-Quality Page-Filling Hero Render -->
        <div data-hero-pick="true" class="absolute z-0 flex items-center justify-center pointer-events-auto ${isLiveHeroCamera ? '' : 'cursor-pointer'}" style="left:${layout.heroRect.x}px;top:${layout.heroRect.y}px;width:${layout.heroRect.w}px;height:${layout.heroRect.h}px;">
          ${isLiveHeroCamera
            ? `<canvas id="liveHeroCanvas" class="w-full h-full object-contain cursor-grab active:cursor-grabbing touch-none select-none"></canvas>`
            : `<span data-canvas-mount="cover_hero"></span>`}
        </div>

        <!-- Top-Left: Optional Creator Logo + Optional Model Name & Subtitle -->
        ${(cm.creatorLogoSrc || (showCoverText && (title || sub))) ? `
          <div class="absolute z-10 flex flex-col items-start pointer-events-none" style="left:${layout.pad}px;top:${layout.pad}px;max-width:${layout.topLeftMaxW}px;">
            ${cm.creatorLogoSrc ? `
              <img src="${cm.creatorLogoSrc}" alt="Creator logo" class="block object-contain object-left pointer-events-none select-none" style="max-width:${layout.creatorLogoMaxW}px;max-height:${layout.creatorLogoMaxH}px;margin-bottom:${showCoverText && (title || sub) ? layout.creatorLogoGap : 0}px;" />
            ` : ''}
            ${showCoverText && title ? `
              <h1 class="font-extrabold tracking-tight" style="font-size:${layout.titleFontPx}px;line-height:${layout.titleLineHeightPx}px;letter-spacing:-0.02em;color:${theme.text};display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;${titleShadow}">${escHtml(title)}</h1>
            ` : ''}
            ${showCoverText && sub ? `
              <p class="font-medium" style="font-size:${layout.subtitleFontPx}px;line-height:1.25;margin-top:${layout.subtitleGap}px;color:${theme.muted};display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;${titleShadow}">${escHtml(sub)}</p>
            ` : ''}
          </div>
        ` : ''}

        <!-- Top-Right: Optional Series / Theme Logo -->
        ${cm.themeImageSrc ? `
          <div class="absolute z-10 flex items-start justify-end pointer-events-none" style="right:${layout.pad}px;top:${layout.pad}px;max-width:${layout.topRightMaxW}px;max-height:${layout.topRightMaxH}px;">
            <img src="${cm.themeImageSrc}" alt="Series / Theme logo" class="block object-contain object-right-top pointer-events-none select-none" style="max-width:${layout.topRightMaxW}px;max-height:${layout.topRightMaxH}px;" />
          </div>
        ` : ''}

        <!-- Bottom-Right: Non-Editable Clickable Program Attribution + QR Code -->
        <a href="${PROGRAM_URL}" target="_blank" rel="noopener noreferrer" data-cover-link="true" title="Open ${PROGRAM_NAME}" class="absolute z-10 flex items-stretch hover:opacity-90 active:scale-[0.98] transition cursor-pointer" style="right:${layout.pad}px;bottom:${layout.pad}px;height:${layout.brandGroupRect.h}px;gap:${layout.brandGap}px;text-decoration:none;">
          <div class="flex items-center shrink-0 shadow-xs overflow-hidden" style="min-width:${layout.brandCardRect.w}px;max-width:${maxBrandCardDomW}px;height:${layout.brandCardRect.h}px;border-radius:${layout.cardRadius}px;padding:0 ${layout.brandPadX}px;gap:${layout.brandInnerGap}px;background:${badgeSurface};border:1px solid ${badgeBorder};backdrop-filter:blur(6px);">
            <svg class="shrink-0" style="width:${layout.brandIconSize}px;height:${layout.brandIconSize}px;" viewBox="0 0 64 64" fill="none" aria-hidden="true">${BRAND_LOGO_SVG_BODY}</svg>
            <div class="min-w-0 flex flex-col justify-center" style="color:${badgeTextColor};">
              <div class="font-semibold whitespace-nowrap" style="font-size:${layout.brandEyebrowFontPx}px;line-height:1.15;opacity:0.72;">${escHtml(COVER_MADE_WITH_LABEL)}</div>
              <div class="font-extrabold tracking-tight whitespace-nowrap" style="font-size:${layout.brandTitleFontPx}px;line-height:1.16;">${escHtml(PROGRAM_NAME)}</div>
              <div class="font-medium whitespace-nowrap flex items-center" style="font-size:${layout.brandQrHintFontPx}px;line-height:1.15;margin-top:${layout.brandQrHintGap}px;gap:${qrHintArrowGap}px;opacity:0.76;">
                <span>${escHtml(COVER_QR_HINT_TEXT)}</span>
                <svg class="shrink-0" style="width:${qrHintArrowSize}px;height:${qrHintArrowSize}px;" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 8h11"/><path d="M9.5 4.2 13.5 8l-4 3.8"/></svg>
              </div>
            </div>
          </div>
          <div class="shrink-0 shadow-xs overflow-hidden flex items-center justify-center" style="width:${layout.qrCardRect.w}px;height:${layout.qrCardRect.h}px;border-radius:${layout.cardRadius}px;padding:${layout.qrInnerInset}px;background:#ffffff;border:1px solid rgba(15,23,42,0.14);">
            <div class="w-full h-full">${qrSvg}</div>
          </div>
        </a>
      </div>`;
    if (!isLiveHeroCamera) {
      mountRenderedCanvas(
        frame.querySelector('[data-canvas-mount="cover_hero"]'),
        snap,
        {
          className: 'w-full h-full object-contain pointer-events-none select-none',
          alt: title || state.model.title || 'Model',
          attrs: { 'data-cover-hero-img': 'true' },
        },
        mountedCanvases,
      );
    }
  } else if (page.kind === 'spec_sheet') {
    state.designerNoteMeta = normalizeDesignerNoteMeta(state.designerNoteMeta);
    const dn = state.designerNoteMeta;
    const spParts = allParts || getAllParts(state.model);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of spParts) {
      const b = computeWorldBox(p);
      if (b.min[0] < minX) minX = b.min[0]; if (b.max[0] > maxX) maxX = b.max[0];
      if (b.min[1] < minY) minY = b.min[1]; if (b.max[1] > maxY) maxY = b.max[1];
      if (b.min[2] < minZ) minZ = b.min[2]; if (b.max[2] > maxZ) maxZ = b.max[2];
    }
    const wLdu = Number.isFinite(maxX - minX) ? Math.max(20, maxX - minX) : 20;
    const hLdu = Number.isFinite(maxY - minY) ? Math.max(24, maxY - minY) : 24;
    const dLdu = Number.isFinite(maxZ - minZ) ? Math.max(20, maxZ - minZ) : 20;
    const wStuds = Math.max(1, Math.round(wLdu / 20));
    const dStuds = Math.max(1, Math.round(dLdu / 20));
    const wCm = (wLdu * 0.04).toFixed(1), hCm = (hLdu * 0.04).toFixed(1), dCm = (dLdu * 0.04).toFixed(1);
    const isLandscape = dims.width >= dims.height;
    const heading = (dn.heading || '').trim() || state.model?.title || 'About This Model';
    const authorTxt = (dn.author || '').trim();
    const bodyParas = (dn.body || '').trim().split(/\n+/).map((s: string) => s.trim()).filter(Boolean);
    const showSpecs = dn.showSpecs !== false;
    const specSnap = dn.imageSrc ? null : renderSnapshot([], spParts, 35, 22, 920, 760, 1.0, {
      highlightNew: false, fadePrev: false, showArrows: false,
      stepLighting: state.stepLighting, highQualityStepRender: state.highQualityStepRender,
      starkBlackOutlines: state.starkBlackOutlines, outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
      darkBackground: isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff')), accent: theme.accent,
    });
    const textColHtml = `
      <div class="${isLandscape ? 'w-[48%] h-full justify-center' : 'w-full flex-1 min-h-0 justify-start'} flex flex-col overflow-hidden" style="gap:${Math.round(typo.pt(9))}px">
        ${wordless ? '' : `<div class="font-extrabold uppercase tracking-[0.12em]" style="font-size:${Math.round(typo.pt(7.5))}px;color:${theme.accent}">About This Model</div>`}
        <div class="font-extrabold tracking-tight leading-tight" style="font-size:${Math.round(typo.pt(18))}px;color:${theme.text}">${escHtml(heading)}</div>
        <div class="rounded-full shrink-0" style="width:${Math.round(typo.pt(32))}px;height:${Math.max(2, Math.round(typo.pt(2.2)))}px;background:${theme.accent}"></div>
        <div class="flex flex-col overflow-hidden" style="gap:${Math.round(typo.pt(6.5))}px">
          ${bodyParas.length > 0
            ? bodyParas.map((para: string) => `<p class="m-0 leading-[1.55] opacity-90" style="font-size:${Math.round(typo.pt(9.8))}px;color:${theme.text}">${escHtml(para)}</p>`).join('')
            : `<p class="m-0 italic opacity-55 print:hidden" style="font-size:${Math.round(typo.pt(9.5))}px;color:${theme.muted}">Open Page mode to write a designer's note about this model…</p>`}
        </div>
        ${authorTxt ? `<div class="italic font-semibold opacity-80" style="font-size:${Math.round(typo.pt(9.5))}px;color:${theme.muted}">— ${escHtml(authorTxt)}</div>` : ''}
        ${showSpecs ? `
          <div class="mt-auto pt-2.5 flex items-center flex-wrap tabular-nums font-semibold opacity-75" style="border-top:1px solid ${theme.calloutBorder};gap:${Math.round(typo.pt(8))}px;font-size:${Math.round(typo.pt(8.2))}px;color:${theme.muted}">
            <span>${spParts.length} pcs</span>
            <span>·</span>
            <span>${wStuds} × ${dStuds} studs</span>
            <span>·</span>
            <span>${wCm} × ${dCm} × ${hCm} cm</span>
          </div>` : ''}
      </div>`;
    const visualColHtml = `
      <div class="${isLandscape ? 'flex-1 min-w-0 h-full' : 'w-full h-[44%] shrink-0'} min-h-0 flex items-center justify-center rounded-xl overflow-hidden ${dn.imageSrc ? '' : 'p-2.5'}" style="background:${theme.calloutBg};border:1.5px solid ${theme.calloutBorder}">
        ${dn.imageSrc
          ? `<img src="${escHtml(dn.imageSrc)}" alt="${escHtml(heading)}" class="w-full h-full object-cover pointer-events-none select-none" />`
          : `<span data-canvas-mount="spec_hero" class="w-full h-full flex items-center justify-center"></span>`}
      </div>`;
    frame.innerHTML = `
      <div class="relative w-full h-full flex ${isLandscape ? 'flex-row items-center' : 'flex-col'} overflow-hidden" style="padding:${padPx}px;padding-bottom:${padPx + footerH}px;gap:${Math.round(typo.pt(16))}px">
        ${isLandscape ? `${textColHtml}${visualColHtml}` : `${visualColHtml}${textColHtml}`}
      </div>`;
    if (specSnap) {
      mountRenderedCanvas(
        frame.querySelector('[data-canvas-mount="spec_hero"]'),
        specSnap,
        { className: 'w-full h-full object-contain pointer-events-none select-none', alt: heading },
        mountedCanvases,
      );
    }
  } else if (page.kind === 'brick_separator') {
    if (typeof ensureBrickSeparatorPartsLoaded === 'function') {
      void ensureBrickSeparatorPartsLoaded(true);
    }
    const isDarkSep = isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff'));
    const sepSnaps = BRICK_SEPARATOR_PANELS.map((pn) => {
      const snap = renderSnapshot([], pn.parts, pn.az, pn.el, 720, 500, pn.zoom, {
        highlightNew: false, fadePrev: false, showArrows: false,
        stepLighting: state.stepLighting, highQualityStepRender: state.highQualityStepRender,
        starkBlackOutlines: state.starkBlackOutlines, outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
        darkBackground: isDarkSep, accent: theme.accent,
      });
      if (snap?.canvas && snap?.mvp) {
        const sctx = snap.canvas.getContext('2d');
        if (sctx) {
          drawBrickSeparatorActionArrows(sctx, pn, snap.mvp, snap.canvas.width, snap.canvas.height, { darkBackground: isDarkSep });
        }
      }
      return snap;
    });
    const sepBorderStyle = sanitizeStepBorderStyle(state.stepBorderStyle, 'lines');
    const sepDividerColor = getStepDividerLineColor(theme);
    const sepDividerPx = Math.max(1, Number(typo.pt(1.1).toFixed(2)));
    const sepGapPx = sepBorderStyle === 'boxes' ? Math.round(typo.pt(10)) : Math.round(typo.pt(12));
    const sepCardStyle = sepBorderStyle === 'boxes'
      ? `border:1px solid ${theme.pliBorder};gap:${Math.round(typo.pt(4))}px`
      : `gap:${Math.round(typo.pt(4))}px`;
    const sepCrosshairHtml = sepBorderStyle === 'lines'
      ? `<div data-step-dividers="true" aria-hidden="true" class="pointer-events-none absolute inset-0">` +
        `<div class="absolute inset-y-0 left-1/2 -translate-x-1/2" style="width:${sepDividerPx}px;background:${sepDividerColor}"></div>` +
        `<div class="absolute inset-x-0 top-1/2 -translate-y-1/2" style="height:${sepDividerPx}px;background:${sepDividerColor}"></div>` +
        `</div>`
      : '';
    frame.innerHTML = `
      <div class="relative w-full h-full flex flex-col overflow-hidden" style="padding:${padPx}px;padding-bottom:${padPx + footerH}px;gap:${Math.round(typo.pt(10))}px">
        ${wordless ? '' : `
          <div class="shrink-0">
            <div class="font-extrabold tracking-tight" style="font-size:${Math.round(typo.pt(15))}px;color:${theme.text}">Brick Separator Guide</div>
          </div>`}
        <div class="relative flex-1 min-h-0 grid grid-cols-2 grid-rows-2" style="gap:${sepGapPx}px">
          ${sepCrosshairHtml}
          ${BRICK_SEPARATOR_PANELS.map((pn: any, idx: any) => `
            <div class="${sepBorderStyle === 'boxes' ? 'rounded-lg' : ''} overflow-hidden flex flex-col items-center p-2.5 text-center" style="${sepCardStyle}">
              <div class="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
                <div data-canvas-mount="sep_${pn.id}"></div>
              </div>
              ${wordless ? `<span class="shrink-0 font-extrabold tabular-nums" style="font-size:${Math.round(typo.pt(11))}px;color:${theme.text}">${idx + 1}</span>` : `
                <div class="shrink-0">
                  <div class="font-extrabold leading-tight" style="font-size:${Math.round(typo.pt(10.5))}px;color:${theme.text}">${idx + 1}. ${escHtml(pn.title)}</div>
                  <div class="opacity-75 leading-tight" style="font-size:${Math.round(typo.pt(8.5))}px;color:${theme.muted}">${escHtml(pn.caption)}</div>
                </div>`}
            </div>
          `).join('')}
        </div>
      </div>`;
    BRICK_SEPARATOR_PANELS.forEach((pn: any, idx: number) => {
      mountRenderedCanvas(
        frame.querySelector(`[data-canvas-mount="sep_${pn.id}"]`),
        sepSnaps[idx],
        { className: 'max-w-full max-h-full w-auto h-auto object-contain pointer-events-none select-none', alt: pn.title },
        mountedCanvases,
      );
    });
  } else if (page.kind === 'roadmap') {
    const rp = page.roadmapPage || { cols: 2, rows: 1, stages: [] };
    const isPortraitPage = dims.height > dims.width;
    const rmCols = (isPortraitPage && (rp.stages || []).length === 2) ? 1 : rp.cols;
    const rmRows = Math.max(1, Math.ceil((rp.stages || []).length / Math.max(1, rmCols)));
    const totalBags = Number(page.totalBags) || (rp.stages || []).length;
    const headerReserve = wordless ? 0 : Math.round(typo.pt(28));
    const gapPx = Math.round(typo.pt(9));
    const cardW = Math.max(180, Math.round((dims.width - padPx * 2 - (rmCols - 1) * gapPx) / Math.max(1, rmCols)));
    const cardH = Math.max(160, Math.round((dims.height - padPx * 2 - footerH - headerReserve - (rmRows - 1) * gapPx) / Math.max(1, rmRows)));
    const resScale = getPreviewResolutionScale();
    const maxGpuDim = state.highQualityStepRender ? getCoverHeroGpuMaxDim() : (snapshotEngine.maxDim || 1600);
    const snapW = Math.min(maxGpuDim, Math.max(480, Math.round(cardW * Math.min(2, resScale))));
    const snapH = Math.min(maxGpuDim, Math.max(360, Math.round(cardH * Math.min(2, resScale))));
    const darkThemeBg = isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff'));
    const roadmapRenderOpts = {
      highlightNew: state.highlightNew,
      highlightColor: state.highlightColor,
      highlightLineWeight: state.highlightLineWeight,
      fadePrev: state.fadePrev,
      fadeOpacity: state.fadeOpacity,
      stepLighting: state.stepLighting,
      unlit: state.stepLighting === 'none',
      highQualityStepRender: state.highQualityStepRender,
      starkBlackOutlines: state.starkBlackOutlines,
      outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
      darkBackground: darkThemeBg,
      showArrows: false,
      accent: theme.accent,
    };
    const rmSnaps = (rp.stages || []).map((stg: any) => {
      const prevParts = Array.isArray(stg.prevParts) ? stg.prevParts : [];
      const newParts = Array.isArray(stg.newParts) && stg.newParts.length > 0
        ? stg.newParts
        : (stg.resultParts || stg.cumulativeParts || []);
      return renderSnapshot(prevParts, newParts, 38, 28, snapW, snapH, 1.0, roadmapRenderOpts);
    });
    const bagIconH = Math.max(36, Math.round(typo.pt(rmRows >= 3 ? 28 : 34)));
    frame.innerHTML = `
      <div class="relative w-full h-full flex flex-col overflow-hidden" style="padding:${padPx}px;padding-bottom:${padPx + footerH}px;gap:${Math.round(typo.pt(8))}px">
        ${wordless ? '' : `
          <div class="shrink-0 flex items-center justify-between">
            <div class="font-extrabold tracking-tight" style="font-size:${Math.round(typo.pt(15))}px;color:${theme.text}">Build Roadmap</div>
            <span class="text-xs font-bold opacity-65" style="color:${theme.muted}">${totalBags} Bag${totalBags === 1 ? '' : 's'}</span>
          </div>`}
        <div class="flex-1 min-h-0 grid" style="grid-template-columns:repeat(${rmCols},minmax(0,1fr));grid-template-rows:repeat(${rmRows},minmax(0,1fr));gap:${gapPx}px">
          ${(rp.stages || []).map((stg: any, idx: any) => {
            const bagNum = stg.bagNumber || stg.stageNumber || (idx + 1);
            return `
            <div class="relative rounded-xl overflow-hidden flex flex-col p-2" style="background:${theme.calloutBg};border:1.5px solid ${theme.calloutBorder}">
              <div class="shrink-0 flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  ${buildNumberedBagSvg(bagNum, bagIconH, theme.accent, theme.pliBg, theme.text)}
                  ${wordless ? '' : `<span class="font-bold truncate" style="font-size:${Math.round(typo.pt(10))}px;color:${theme.text}">${escHtml(stg.title || `Bag ${bagNum}`)}</span>`}
                </div>
                ${wordless ? '' : `<span class="font-semibold tabular-nums opacity-70 shrink-0" style="font-size:${Math.round(typo.pt(8.5))}px;color:${theme.muted}">${stg.partCount} pcs</span>`}
              </div>
              <div class="flex-1 min-h-0 flex items-center justify-center overflow-hidden">
                <span data-canvas-mount="rm_${idx}" class="w-full h-full flex items-center justify-center"></span>
              </div>
            </div>`;
          }).join('')}
        </div>
        ${renderPageFooterHtml({ titleText: state.model.title })}
      </div>`;
    (rp.stages || []).forEach((stg: any, idx: any) => {
      const bagNum = stg.bagNumber || stg.stageNumber || (idx + 1);
      mountRenderedCanvas(
        frame.querySelector(`[data-canvas-mount="rm_${idx}"]`),
        rmSnaps[idx],
        { className: 'w-full h-full object-contain pointer-events-none select-none', alt: stg.title || `Bag ${bagNum}` },
        mountedCanvases,
      );
    });
  } else if (page.kind === 'play_features') {
    const pfParts = allParts || getAllParts(state.model);
    const pfInputs = collectPlayFeatureModelInputs(state.model, pfParts, resolvePart, computeWorldBox);
    const panels = detectPlayFeaturePanels(pfInputs.parts, pfInputs.chapters, {
      hingePoses: pfInputs.hingePoses,
    });
    const isLand = dims.width >= dims.height;
    const grid = computePlayFeatureGridLayout(panels.length, isLand);
    const gapPx = Math.round(typo.pt(10));
    const usableW = Math.max(200, dims.width - padPx * 2);
    const usableH = Math.max(180, dims.height - padPx * 2 - footerH - (wordless ? 0 : Math.round(typo.pt(26))));
    const darkBg = isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff'));
    const snaps = panels.map((pn: any, idx: number) => {
      const slot = grid.slots[idx] || grid.slots[0];
      const panelW = Math.max(180, Math.round(usableW * slot.w - gapPx));
      const panelH = Math.max(160, Math.round(usableH * slot.h - gapPx));
      const snapW = Math.min(960, Math.round(panelW * 2));
      const snapH = Math.min(960, Math.round(panelH * 2));
      const posedParts = applyPlayFeaturePoseToParts(pfParts, pn);
      return renderSnapshot([], posedParts, pn.az, pn.el, snapW, snapH, pn.zoom ?? 1.0, {
        highlightNew: false,
        fadePrev: false,
        showArrows: false,
        stepLighting: state.stepLighting,
        highQualityStepRender: state.highQualityStepRender,
        starkBlackOutlines: state.starkBlackOutlines,
        outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
        darkBackground: darkBg,
        accent: theme.accent,
      });
    });
    const arrowOverlays = panels.map((pn: any, idx: number) => {
      const snap = snaps[idx];
      const sw = snap?.w || snap?.canvas?.width || 0;
      const sh = snap?.h || snap?.canvas?.height || 0;
      const projected = (pn.arrow3d && snap?.mvp && sw > 0 && sh > 0)
        ? projectPlayFeatureArrow2D(pn.arrow3d, snap.mvp, 0, 0, sw, sh)
        : null;
      if (projected) {
        return buildProjectedPlayFeatureArrowSvg(projected, sw, sh);
      }
      if (pn.kind === 'view') {
        return `<div class="absolute top-2 right-2 pointer-events-none opacity-80">${buildPlayFeatureArrowSvg(pn.kind, Math.max(28, Math.round(typo.pt(28))))}</div>`;
      }
      return `<div class="absolute top-2 right-2 pointer-events-none drop-shadow-xs">${buildPlayFeatureArrowSvg(pn.kind, Math.max(32, Math.round(typo.pt(32))))}</div>`;
    });
    const subtleTint = darkBg ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.025)';
    const subtleBorder = darkBg ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)';
    frame.innerHTML = `
      <div class="relative w-full h-full flex flex-col overflow-hidden" style="padding:${padPx}px;padding-bottom:${padPx + footerH}px;gap:${gapPx}px">
        ${wordless ? '' : `
          <div class="shrink-0 flex items-center justify-between">
            <div class="font-extrabold tracking-tight" style="font-size:${Math.round(typo.pt(15))}px;color:${theme.text}">Play &amp; Display Features</div>
          </div>`}
        <div class="flex-1 min-h-0 grid" style="grid-template-columns:repeat(${grid.cols},minmax(0,1fr));grid-template-rows:repeat(${grid.rows},minmax(0,1fr));gap:${gapPx}px">
          ${panels.map((pn: any, idx: number) => {
            const slot = grid.slots[idx] || grid.slots[0];
            return `
            <div class="relative rounded-lg overflow-hidden flex flex-col items-center justify-center p-2" style="grid-column:${slot.colStart} / span ${slot.colSpan};grid-row:${slot.rowStart} / span ${slot.rowSpan};background:${subtleTint};border:1px solid ${subtleBorder}">
              <div class="relative flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
                <span data-canvas-mount="pf_${idx}" class="w-full h-full flex items-center justify-center"></span>
                ${arrowOverlays[idx]}
              </div>
              ${wordless ? '' : `<div class="shrink-0 font-bold tracking-tight pt-1" style="font-size:${Math.round(typo.pt(9.5))}px;color:${theme.text}">${escHtml(pn.label)}</div>`}
            </div>`;
          }).join('')}
        </div>
      </div>`;
    panels.forEach((pn: any, idx: number) => {
      mountRenderedCanvas(
        frame.querySelector(`[data-canvas-mount="pf_${idx}"]`),
        snaps[idx],
        { className: 'w-full h-full object-contain pointer-events-none select-none', alt: pn.label },
        mountedCanvases,
      );
    });
  } else if (page.kind === 'complete') {
    state.completeMeta = normalizeCompleteMeta(state.completeMeta);
    const cm = state.completeMeta;
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
    const compW = Math.max(240, dims.width - padPx * 2);
    const compH = Math.max(200, Math.round(dims.height * 0.72));
    const heroSize = computeCoverHeroRenderSize({
      heroWidth: compW,
      heroHeight: compH,
      dpr,
      zoom: state.zoom,
      stageFitScale: deps.getCurrentPageFitScale(),
      mode: 'screen',
      gpuMaxDim: getCoverHeroGpuMaxDim(),
    });
    const isLiveHeroCamera = state.selectionKind === 'hero';
    const snap = isLiveHeroCamera
      ? { mesh: getCoverHeroMesh(allParts, theme).mesh, w: heroSize.width, h: heroSize.height, canvas: null }
      : renderCoverHeroSnapshot(allParts, cm.az, cm.el, cm.zoom, heroSize.width, heroSize.height, theme);
    deps.setCurrentCoverHeroInfo({
      kind: 'complete',
      parts: allParts,
      mesh: snap.mesh,
      az: cm.az,
      el: cm.el,
      zoom: cm.zoom,
      heroW: compW,
      heroH: compH,
      w: snap.w,
      h: snap.h,
      theme,
    });
    const showText = cm.showText !== false;
    const showFw = cm.showFireworks !== false;
    const celebStyle = cm.celebrationStyle || 'starburst';
    const celebBgHtml = showFw
      ? (celebStyle === 'fireworks'
          ? buildFireworksSvg()
          : `<div class="absolute inset-0 pointer-events-none">${buildCalmCelebrationSvg(dims.width, dims.height, { starStroke: theme.accent })}</div>`)
      : '';
    frame.innerHTML = `
      <div class="relative w-full h-full text-center flex flex-col items-center justify-between overflow-hidden" style="padding:${padPx}px;padding-bottom:${padPx + footerH}px;${cm.bgSrc ? `background-image:url(${cm.bgSrc});background-size:cover;background-position:center;` : ''}">
        ${celebBgHtml}
        <div class="relative z-10 shrink-0 pointer-events-none ${showText ? '' : 'hidden'}">
          <h2 class="font-extrabold leading-tight" style="font-size:${typo.complete.titleFont}px">${escHtml(cm.title || 'Build Complete!')}</h2>
          ${cm.subtitle ? `<p style="color:${theme.muted};font-size:${typo.complete.subtitleFont}px;margin-top:${Math.round(typo.pt(2.5))}px">${escHtml(cm.subtitle)}</p>` : ''}
        </div>
        <div data-hero-pick="true" class="relative z-10 flex-1 min-h-0 w-full overflow-hidden pointer-events-auto ${isLiveHeroCamera ? '' : 'cursor-pointer'}" style="margin:${Math.round(typo.pt(8))}px 0;">
          ${isLiveHeroCamera
            ? `<canvas id="liveHeroCanvas" class="absolute inset-0 w-full h-full object-contain cursor-grab active:cursor-grabbing touch-none select-none"></canvas>`
            : `<span data-canvas-mount="complete_hero"></span>`}
        </div>
        ${renderPageFooterHtml({ titleText: state.model.title, zIndexClass: 'z-10' })}
      </div>`;
    if (!isLiveHeroCamera) {
      mountRenderedCanvas(
        frame.querySelector('[data-canvas-mount="complete_hero"]'),
        snap,
        {
          className: 'absolute inset-0 w-full h-full object-contain pointer-events-none select-none',
          alt: 'Completed build',
          attrs: { 'data-cover-hero-img': 'true' },
        },
        mountedCanvases,
      );
    }
  } else if (page.kind === 'back') {
    const bm = normalizeBackMeta(state.backMeta);
    const credit = BACK_COVER_CREDIT;
    frame.innerHTML = `
      <div class="relative w-full h-full text-center flex flex-col items-center justify-center overflow-hidden" style="padding:${padPx + Math.round(typo.pt(8))}px;${bm.bgSrc ? `background-image:url(${bm.bgSrc});background-size:cover;background-position:center;` : ''}">
        <a href="${PROGRAM_URL}" target="_blank" rel="noopener noreferrer" data-cover-link="true" title="Open ${PROGRAM_NAME}" class="inline-flex flex-col items-center hover:opacity-90 transition cursor-pointer" style="gap:${Math.round(typo.pt(12))}px;text-decoration:none;">
          <div class="flex items-center justify-center shadow-sm" style="width:${typo.back.logoBox}px;height:${typo.back.logoBox}px;border-radius:${Math.round(typo.back.logoBox * 0.28)}px;background:${theme.pliBg};border:1px solid ${theme.pliBorder}">
            <svg style="width:${typo.back.logoIcon}px;height:${typo.back.logoIcon}px" viewBox="0 0 64 64" fill="none" aria-hidden="true">${BRAND_LOGO_SVG_BODY}</svg>
          </div>
          <span class="font-semibold" style="color:${theme.muted};font-size:${typo.back.creditFont}px">${escHtml(credit)}</span>
        </a>
      </div>`;
  } else if (page.kind === 'divider') {
    const d = state.dividerAfter[page.sourcePgId] || { title: wordless ? '' : 'Section Divider', note:'' };
    const divTitle = (d.title || '').trim();
    const divNote = (d.note || '').trim() || (wordless ? '' : 'Switch to Page mode to edit this divider page.');
    frame.innerHTML = `
      <div class="w-full h-full flex flex-col items-center justify-center text-center" style="padding:${padPx + Math.round(typo.pt(10))}px;gap:${Math.round(typo.pt(8))}px">
        ${divTitle ? `<div class="font-extrabold" style="font-size:${typo.divider.customTitleFont}px">${escHtml(divTitle)}</div>` : ''}
        ${divNote ? `<div style="color:${theme.muted};font-size:${typo.divider.customNoteFont}px;max-width:${Math.round(typo.pt(320))}px">${escHtml(divNote)}</div>` : ''}
      </div>`;
  } else if (page.kind === 'section_divider') {
    const resScale = getPreviewResolutionScale();
    const divSize = clampRenderDimensions(
      Math.round(Math.max(1080, dims.width - padPx * 2) * resScale),
      Math.round(Math.max(680, dims.height - padPx * 2 - footerH - 80) * resScale),
      Math.min(snapshotEngine.maxDim || 3200, 3200),
      7_200_000,
      480,
    );
    const snap = getCachedStaticPageSnap('section_divider', page.id, page.previewParts || [], 38, 28, divSize.width, divSize.height, {
      highlightNew: false,
      fadePrev: false,
      showArrows: false,
      accent: theme.accent,
      stepLighting: state.stepLighting,
      highQualityStepRender: state.highQualityStepRender,
      starkBlackOutlines: state.starkBlackOutlines,
      outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
      darkBackground: isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff')),
    });
    const pillPadX = Math.round(typo.pt(8));
    const pillPadY = Math.round(typo.pt(2.5));
    const looseParts = classifyLooseUnbaggedParts(
      (page.previewParts || []).map((p: any) => {
        const def = resolvePart(p.p);
        return {
          partId: normId(p.p),
          colorId: p.c,
          title: def.name,
          maxDimLdu: Math.max((def.sx || 1) * 20, (def.sz || 1) * 20, def.h || 24),
        };
      }),
    );
    const loosePartsHtml = looseParts.length > 0
      ? `<div class="inline-flex items-center rounded-xl border px-2 py-1 shadow-xs" style="gap:${Math.round(typo.pt(6))}px;background:${theme.pliBg};border-color:${theme.pliBorder};font-size:${typo.divider.subMetaFont}px">
          ${looseParts.map((lp: any) => `<span class="inline-flex items-center font-extrabold tabular-nums" style="gap:3px">${lp.count}× <span class="font-mono opacity-80">${escHtml(lp.partId)}</span></span>`).join('<span class="opacity-40">·</span>')}
          <span class="font-black opacity-60">+</span>
        </div>`
      : '';
    const bagHeaderHtml = wordless
      ? `<div class="shrink-0 flex items-center justify-between" style="gap:${Math.round(typo.pt(12))}px">
          <div class="shrink-0 flex items-center" style="gap:${Math.round(typo.pt(8))}px">${loosePartsHtml}${buildNumberedBagSvg(page.bagNumber || 1, Math.round(typo.pt(56)), theme.accent, theme.pliBg, theme.text)}</div>
          <div class="shrink-0 flex flex-col items-end font-bold" style="gap:${Math.round(typo.pt(4))}px;font-size:${typo.divider.metaFont}px">
            <span class="inline-flex items-center rounded-full tabular-nums" style="gap:${Math.round(typo.pt(4))}px;background:${theme.pliBg};border:1px solid ${theme.pliBorder};padding:${pillPadY}px ${pillPadX}px">${buildBrickGlyphSvg(Math.max(12, Math.round(typo.divider.metaFont * 1.1)))}<span>${page.pieceCount || 0}</span></span>
            <span class="inline-flex items-center tabular-nums" style="gap:${Math.round(typo.pt(4))}px;color:${theme.muted};font-size:${typo.divider.subMetaFont}px">${buildStepsBookletIconSvg(Math.max(11, Math.round(typo.divider.subMetaFont * 1.15)))}<span>${page.firstStepNum}–${page.lastStepNum}</span></span>
          </div>
        </div>`
      : `<div class="shrink-0 flex items-center justify-between" style="gap:${Math.round(typo.pt(12))}px">
          <div class="min-w-0 flex items-center" style="gap:${Math.round(typo.pt(10))}px">
            ${loosePartsHtml}
            <div class="min-w-0">
              <span class="inline-block font-extrabold uppercase tracking-wider rounded-full text-white" style="background:${theme.accent};font-size:${typo.divider.badgeFont}px;padding:${pillPadY}px ${pillPadX}px;margin-bottom:${Math.round(typo.pt(4))}px">Build Stage ${page.bagNumber || 1}</span>
              <h2 class="font-extrabold tracking-tight leading-tight truncate" style="font-size:${typo.divider.titleFont}px">${escHtml(page.chapterName || page.label)}</h2>
            </div>
          </div>
          <div class="shrink-0 flex flex-col items-end font-bold" style="gap:${Math.round(typo.pt(3))}px;font-size:${typo.divider.metaFont}px">
            <span class="rounded-full" style="background:${theme.pliBg};border:1px solid ${theme.pliBorder};padding:${pillPadY}px ${pillPadX}px">${page.pieceCount || 0} pcs</span>
            <span style="color:${theme.muted};font-size:${typo.divider.subMetaFont}px">Steps ${page.firstStepNum}–${page.lastStepNum}</span>
          </div>
        </div>`;
    frame.innerHTML = `
      <div class="relative w-full h-full flex flex-col justify-between overflow-hidden" style="padding:${padPx}px;padding-bottom:${padPx + footerH}px">
        ${bagHeaderHtml}
        <div class="relative flex-1 min-h-0 overflow-hidden" style="margin:${Math.round(typo.pt(8))}px 0">
          <span data-canvas-mount="section_divider"></span>
        </div>
        ${renderPageFooterHtml({ titleText: state.model.title })}
      </div>`;
    mountRenderedCanvas(
      frame.querySelector('[data-canvas-mount="section_divider"]'),
      snap,
      {
        className: 'absolute inset-0 w-full h-full object-contain pointer-events-none',
        alt: page.chapterName || 'Stage',
      },
      mountedCanvases,
    );
  } else if (page.kind === 'submodel_page') {
    const sub = page.step.subassembly;
    const resScale = getPreviewResolutionScale();
    const subPageSize = clampRenderDimensions(
      Math.round(Math.max(920, dims.width - padPx * 2) * resScale),
      Math.round(Math.max(580, dims.height - padPx * 2 - footerH - 80) * resScale),
      Math.min(snapshotEngine.maxDim || 2048, 2200),
      3_800_000,
      480,
    );
    const snap = getCachedStaticPageSnap('submodel_page', page.id, sub.buildParts, 38, 30, subPageSize.width, subPageSize.height, {
      highlightNew: false,
      fadePrev: false,
      showArrows: false,
      accent: theme.accent,
      stepLighting: state.stepLighting,
      highQualityStepRender: state.highQualityStepRender,
      starkBlackOutlines: state.starkBlackOutlines,
      outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
      darkBackground: isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff')),
    });
    frame.innerHTML = `
      <div class="relative w-full h-full flex flex-col justify-between overflow-hidden" style="padding:${padPx}px;padding-bottom:${padPx + footerH}px">
        <div class="shrink-0 flex items-center ${wordless ? 'justify-end' : 'justify-between'}">
          ${wordless ? '' : `<h2 class="font-extrabold" style="font-size:${typo.submodelPage.titleFont}px">${escHtml(sub.name)}</h2>`}
          <span class="rounded-full font-black text-white" style="background:${theme.accent};font-size:${typo.submodelPage.badgeFont}px;padding:${Math.round(typo.pt(2.5))}px ${Math.round(typo.pt(9))}px">${wordless ? `×${sub.repeatCount}` : `Build ${sub.repeatCount}×`}</span>
        </div>
        <div class="relative flex-1 min-h-0 overflow-hidden" style="margin:${Math.round(typo.pt(8))}px 0">
          <span data-canvas-mount="submodel_page"></span>
        </div>
        ${renderPageFooterHtml({ titleText: page.chapterName })}
      </div>`;
    mountRenderedCanvas(
      frame.querySelector('[data-canvas-mount="submodel_page"]'),
      snap,
      {
        className: 'absolute inset-0 w-full h-full object-contain pointer-events-none',
        alt: sub.name || 'Submodel',
      },
      mountedCanvases,
    );
  } else if (page.kind === 'bom') {
    const cfg = getEffectiveBomConfig();
    const enabledFields = getEnabledBomFields(cfg);
    const wrapPartNames = Boolean(cfg.wrapPartNames);
    const entries = page.bomEntries || [];
    const bt = typo.bom;
    const bomHeaderH = wordless ? 0 : bt.headerH;
    const bodyW = Math.max(60, dims.width - padPx * 2);
    const bodyH = Math.max(60, dims.height - padPx * 2 - footerH - bomHeaderH);

    let bomBodyHtml = '';
    if (page.bomFormat === 'table') {
      const rowsPerPage = page.bomTableRowsPerPage || 20;
      const tTypo = computeBomTableTypography({
        tableHeightPx: bodyH,
        rowsPerPage,
        pxPerInch: dims.pxPerInch,
        typeScale: typo.typeScale,
      });
      const tCols = computeBomTableColumns(enabledFields, bodyW, tTypo.rowH);
      const headerRowHtml = `
        <div class="shrink-0 flex items-center border-b font-bold ${wordless ? '' : 'uppercase tracking-wider'}" style="height:${tTypo.headerH}px;background:${theme.pliBg};border-color:${theme.pliBorder};color:${theme.muted};font-size:${tTypo.headerFont}px;border-top-left-radius:${Math.round(typo.pt(4))}px;border-top-right-radius:${Math.round(typo.pt(4))}px">
          ${tCols.map((c: any) => {
            const ta = c.align === 'right' ? 'text-right justify-end' : c.align === 'center' ? 'text-center justify-center' : 'text-left justify-start';
            const colInner = wordless
              ? buildBomTableHeaderIconSvg(c.id, Math.max(12, Math.min(tTypo.headerH - 4, Math.round(tTypo.headerFont * 1.45))))
              : `<span class="truncate">${escHtml(c.label)}</span>`;
            return `<div class="h-full flex items-center overflow-hidden ${ta}" style="width:${(c.widthFrac * 100).toFixed(4)}%;padding:0 ${tTypo.cellPadX}px" title="${escHtml(c.label)}">${colInner}</div>`;
          }).join('')}
        </div>`;

      const tableNameMaxLines = wrapPartNames
        ? Math.max(2, Math.min(3, Math.floor((tTypo.rowH - 4) / Math.max(1, tTypo.bodyFont * 1.18))))
        : 1;
      const rowsHtml = entries.map((entry: any, idx: any) => {
        const { part, qty, meta, partIdDisplay, colorName, colorHex } = entry;
        const stripeBg = idx % 2 === 1 ? 'rgba(127,127,127,0.06)' : 'transparent';
        const cellsHtml = tCols.map((c: any) => {
          const wStyle = `width:${(c.widthFrac * 100).toFixed(4)}%;padding:0 ${tTypo.cellPadX}px`;
          if (c.id === 'image') {
            const thumb = getPliThumb(part);
            return `<div class="h-full flex items-center justify-center overflow-hidden" style="${wStyle};padding:${tTypo.imgPad}px ${tTypo.cellPadX}px">
              <img src="${thumb}" alt="${escHtml(meta.name)}" class="max-w-full max-h-full object-contain pointer-events-none" />
            </div>`;
          }
          if (c.id === 'qty') {
            return `<div class="h-full flex items-center justify-end font-extrabold tabular-nums overflow-hidden" style="${wStyle};font-size:${tTypo.qtyFont}px;color:${theme.text}"><span class="truncate">${qty}×</span></div>`;
          }
          if (c.id === 'partId') {
            return `<div class="h-full flex items-center justify-start font-mono overflow-hidden" style="${wStyle};font-size:${tTypo.monoFont}px;color:${theme.muted}"><span class="truncate">${escHtml(partIdDisplay)}</span></div>`;
          }
          if (c.id === 'color') {
            return `<div class="h-full flex items-center justify-start overflow-hidden" style="${wStyle};gap:${Math.max(3, Math.round(tTypo.swatchSize * 0.5))}px;font-size:${tTypo.bodyFont}px;color:${theme.text}">
              <span class="shrink-0 rounded-full" style="width:${tTypo.swatchSize}px;height:${tTypo.swatchSize}px;background:${escHtml(colorHex)};border:1px solid rgba(127,127,127,0.45)"></span>
              <span class="truncate">${escHtml(colorName)}</span>
            </div>`;
          }
          if (wrapPartNames) {
            return `<div class="h-full flex items-center justify-start font-medium overflow-hidden" style="${wStyle};font-size:${tTypo.bodyFont}px;line-height:1.18;color:${theme.text}" title="${escHtml(meta.name)}"><span data-bom-part-name="wrapped" style="display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${tableNameMaxLines};overflow:hidden;overflow-wrap:break-word;word-break:break-word">${escHtml(meta.name)}</span></div>`;
          }
          return `<div class="h-full flex items-center justify-start font-medium overflow-hidden" style="${wStyle};font-size:${tTypo.bodyFont}px;color:${theme.text}" title="${escHtml(meta.name)}"><span data-bom-part-name="truncated" class="truncate">${escHtml(meta.name)}</span></div>`;
        }).join('');
        return `<div class="shrink-0 flex items-center border-b overflow-hidden" style="height:${tTypo.rowH}px;background:${stripeBg};border-color:color-mix(in srgb, ${theme.pliBorder} 48%, transparent)">${cellsHtml}</div>`;
      }).join('');

      bomBodyHtml = `<div class="flex-1 min-h-0 w-full flex flex-col overflow-hidden">${headerRowHtml}<div class="flex-1 min-h-0 flex flex-col overflow-hidden">${rowsHtml}</div></div>`;
    } else {
      const cells = page.bomCells || [];
      const renderTextFieldHtml = (fieldId: any, entry: any, ct: any, alignLeft: any) => {
        const alignCls = alignLeft ? 'text-left' : 'text-center';
        if (fieldId === 'qty') {
          return `<div class="shrink-0 font-extrabold w-full truncate ${alignCls}" style="font-size:${ct.qtyFont}px;line-height:1.12;color:${theme.text}">${entry.qty}×</div>`;
        }
        if (fieldId === 'name') {
          if (wrapPartNames) {
            return `<div data-bom-part-name="wrapped" class="shrink-0 font-medium w-full opacity-85 ${alignCls}" style="font-size:${ct.nameFont}px;line-height:1.18;color:${theme.text};display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${ct.nameMaxLines};overflow:hidden;overflow-wrap:break-word;word-break:break-word" title="${escHtml(entry.meta.name)}">${escHtml(entry.meta.name)}</div>`;
          }
          return `<div data-bom-part-name="truncated" class="shrink-0 font-medium w-full truncate opacity-85 ${alignCls}" style="font-size:${ct.nameFont}px;line-height:1.18;color:${theme.text}" title="${escHtml(entry.meta.name)}">${escHtml(entry.meta.name)}</div>`;
        }
        if (fieldId === 'partId') {
          return `<div class="shrink-0 font-mono w-full truncate opacity-75 ${alignCls}" style="font-size:${ct.partIdFont}px;line-height:1.15;color:${theme.muted}">${escHtml(entry.partIdDisplay)}</div>`;
        }
        if (fieldId === 'color') {
          const jc = alignLeft ? 'justify-start' : 'justify-center';
          return `<div class="shrink-0 w-full flex items-center ${jc} overflow-hidden" style="gap:${Math.max(2, Math.round(ct.swatchSize * 0.45))}px;font-size:${ct.colorFont}px;line-height:1.18;color:${theme.muted}">
            <span class="shrink-0 rounded-full" style="width:${ct.swatchSize}px;height:${ct.swatchSize}px;background:${escHtml(entry.colorHex)};border:1px solid rgba(127,127,127,0.45)"></span>
            <span class="truncate">${escHtml(entry.colorName)}</span>
          </div>`;
        }
        return '';
      };

      const gridCellsHtml = cells.map(({ item, colSpan, rowSpan, xFrac, yFrac, wFrac, hFrac }: any) => {
        const cellW = wFrac * bodyW;
        const cellH = hFrac * bodyH;
        const ct = computeBomCellTypography({
          cellW,
          cellH,
          pxPerInch: dims.pxPerInch,
          enabledFields,
          typeScale: typo.typeScale,
          wrapPartNames,
        });
        const thumb = enabledFields.includes('image') ? getBomPartThumb(item.part, colSpan, rowSpan) : '';
        const bomLengthBadge = state.bomConfig?.showLengthBadges !== false ? getActualSizeGuide(item.part.p) : null;
        const bomBadgeOverlay = bomLengthBadge
          ? `<span class="absolute top-0.5 right-0.5 pointer-events-none">${buildLengthBadgeSvg(bomLengthBadge, Math.max(13, Math.round(ct.qtyFont * 1.35)))}</span>`
          : '';
        const bomRelScaleStyle = state.bomConfig?.relativeScale
          ? (() => {
              const def = resolvePart(item.part.p);
              const span = Math.max(20, (def.sx || 1) * 20, (def.sz || 1) * 20, def.h || 24);
              const sf = Math.max(0.48, Math.min(1.0, Math.pow(span / 120, 0.65)));
              return `transform:scale(${sf.toFixed(3)});`;
            })()
          : '';
        const posStyle = `left:${(xFrac * 100).toFixed(4)}%;top:${(yFrac * 100).toFixed(4)}%;width:${(wFrac * 100).toFixed(4)}%;height:${(hFrac * 100).toFixed(4)}%;padding:${ct.padY}px ${ct.padX}px;background:transparent`;

        if (ct.layoutMode === 'horizontal-img-first' || ct.layoutMode === 'horizontal-img-last') {
          const textFields = enabledFields.filter((f: any) => f !== 'image');
          const imgHtml = `<div class="relative h-full shrink-0" style="width:44%">
            <img src="${thumb}" alt="${escHtml(item.meta.name)}" class="absolute inset-0 w-full h-full object-contain pointer-events-none" style="padding:${ct.imgPad}px;${bomRelScaleStyle}" />
            ${bomBadgeOverlay}
          </div>`;
          const textsHtml = `<div class="flex-1 min-w-0 h-full flex flex-col justify-center overflow-hidden" style="gap:${ct.textGap}px;padding-left:${ct.layoutMode === 'horizontal-img-first' ? Math.max(3, ct.padX) : 0}px;padding-right:${ct.layoutMode === 'horizontal-img-last' ? Math.max(3, ct.padX) : 0}px">
            ${textFields.map((f: any) => renderTextFieldHtml(f, item, ct, true)).join('')}
          </div>`;
          return `<div class="absolute flex flex-row items-center overflow-hidden" style="${posStyle}">${
            ct.layoutMode === 'horizontal-img-first' ? (imgHtml + textsHtml) : (textsHtml + imgHtml)
          }</div>`;
        }

        const hasImage = enabledFields.includes('image');
        const innerHtml = enabledFields.map((f: any) => {
          if (f === 'image') {
            return `<div class="relative flex-1 min-h-0 w-full">
              <img src="${thumb}" alt="${escHtml(item.meta.name)}" class="absolute inset-0 w-full h-full object-contain pointer-events-none" style="padding:${ct.imgPad}px;${bomRelScaleStyle}" />
              ${bomBadgeOverlay}
            </div>`;
          }
          return renderTextFieldHtml(f, item, ct, false);
        }).join('');

        return `<div class="absolute flex flex-col items-center ${hasImage ? 'justify-between' : 'justify-center'} text-center overflow-hidden" style="${posStyle};gap:${ct.textGap}px">${innerHtml}</div>`;
      }).join('');

      bomBodyHtml = `<div class="relative flex-1 min-h-0 w-full">${gridCellsHtml}</div>`;
    }

    const bomHeaderHtml = wordless
      ? ''
      : `<div class="shrink-0 flex items-baseline justify-between border-b" style="border-color:${theme.pliBorder};padding-bottom:${bt.headerPb}px;margin-bottom:${bt.headerMb}px;gap:${Math.round(typo.pt(8))}px">
          <div class="flex items-baseline min-w-0" style="gap:${Math.round(typo.pt(8))}px">
            <h2 class="font-bold truncate leading-tight" style="font-size:${bt.titleFont}px">Parts List</h2>
            ${page.bomPageCount > 1 ? `<span class="font-semibold opacity-70 shrink-0" style="font-size:${bt.pageCountFont}px">${page.bomPageIdx + 1} / ${page.bomPageCount}</span>` : ''}
          </div>
          <span class="shrink-0 font-medium" style="color:${theme.muted};font-size:${bt.summaryFont}px">${page.bomTotalPieces} pcs · ${page.bomTotalUnique} unique</span>
        </div>`;

    frame.innerHTML = `
      <div class="relative w-full h-full flex flex-col overflow-hidden" style="padding:${padPx}px;padding-bottom:${padPx + footerH}px">
        ${bomHeaderHtml}
        ${bomBodyHtml}
        ${renderPageFooterHtml({ titleText: state.model.title })}
      </div>`;
  } else {
    // STEPS PAGE
    if (deps.getZoomHiResTimer()) { clearTimeout(deps.getZoomHiResTimer()); deps.setZoomHiResTimer(0); }
    deps.setLastZoomRendered(state.zoom);
    const slots = page.slots;
    const pageSpec = page.layoutSpec || state.layoutConfig;
    const subIntroImg = page.submodelIntro ? getSubmodelThumb(page.submodelIntro, 480, 300) : null;
    const effectivePageHIn = dims.heightIn;
    const st = typo.steps;
    const introEstH = page.submodelIntro ? Math.round(st.introThumbH + typo.pt(20)) : 0;
    const gridW = Math.max(120, dims.width - padPx * 2);
    const gridH = Math.max(120, dims.height - padPx * 2 - footerH - introEstH);
    const slotRects = computePageSlotRects(slots.length, pageSpec, dims.isLandscape, gridW, gridH, gapPx, page.autoGrid);
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
    const isLiveStepCamera = state.selectionKind === 'step' || (state.selectionKind === 'parts' && state.selectedPartIds.size > 0);
    const isStepNotesMode = state.selectionKind === 'note';
    const isPartsMode = state.selectionKind === 'parts';
    const isArrangeMode = false;

    // Warm small 420x420 PLI thumbnails before queuing multi-megapixel step renders so toDataURL
    // never forces a synchronous GPU pipeline flush behind queued step frames on snapshotCanvas.
    for (const { ch, step } of slots) {
      const isMfBuildSlot = Boolean((step.isStandaloneFigure || ch.kind === 'minifigure') && !step.isMinifigPoseStep);
      const mfStyleSlot = isMfBuildSlot ? getEffectiveMinifigStyle(step) : 'classic';
      if (step.attachedSubmodel || step.attachedMinifig || step.minifigPrep || (isMfBuildSlot && (mfStyleSlot === 'exploded' || mfStyleSlot === 'sequential'))) continue;
      for (const p of (step.parts || [])) getPliThumb(p);
    }

    const slotData = slots.map(({ ch, step, minifigSeqSlice }: any, slotIdx: any) => {
      const slotRect = slotRects[slotIdx] || { x: 0, y: 0, w: gridW, h: gridH, isFeatured: slots.length === 1, isCompact: false };
      const estSlotW = Math.max(90, slotRect.w);
      const estSlotH = Math.max(90, slotRect.h);
      const cam = getStepCamera(step);
      const ov = state.overrides[step.id] || {};
      const modelScale = ov.modelScale || 1.0;
      const isMfBuild = Boolean((step.isStandaloneFigure || ch.kind === 'minifigure') && !step.isMinifigPoseStep);
      const mfStyle = isMfBuild ? getEffectiveMinifigStyle(step) : 'classic';
      const isMfExploded = isMfBuild && mfStyle === 'exploded';
      const isMfSeq = isMfBuild && mfStyle === 'sequential';
      const isOfficialMf = isMfExploded || isMfSeq;
      const showLive3D = isLiveStepCamera && state.selectedStepId === step.id;
      const prev = (!isOfficialMf || showLive3D) ? getPreviousPartsForStep(state.model, ch, step) : [];
      const effectivePartOffsets = getEffectivePartOffsets(step, ov);
      const mfPrep = step.isMinifigPoseStep ? step.minifigPrep : null;
      const darkThemeBg = isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff'));
      const isOfficialMfStyle = isMfExploded || isMfSeq;
      const stepMeta = state.stepFramingMeta.get(step.id) || null;
      const hasStaticBadgesEarly = Boolean(step.stepHint || step.minifigPrep);
      const useOverlayPli = Boolean(
        slots.length === 1 &&
        !isOfficialMfStyle &&
        !hasStaticBadgesEarly &&
        stepMeta?.canOverlayPli &&
        stepMeta?.pliObstacle,
      );
      const isStepSelectedForFade =
        state.selectedStepId === step.id &&
        (state.selectionKind === 'step' || ((state.selectionKind === 'parts' || state.mode === 'parts') && state.selectedPartIds.size > 0));
      const effectiveFadePrev = isStepSelectedForFade ? true : state.fadePrev;
      const effectiveFadeOpacity = isStepSelectedForFade
        ? Math.min(typeof state.fadeOpacity === 'number' ? state.fadeOpacity : 1, 0.22)
        : state.fadeOpacity;
      const opts = {
        highlightNew: state.highlightNew, highlightColor: state.highlightColor,
        highlightLineWeight: state.highlightLineWeight,
        fadePrev: effectiveFadePrev, fadeOpacity: effectiveFadeOpacity,
        stepLighting: state.stepLighting,
        unlit: state.stepLighting === 'none',
        highQualityStepRender: state.highQualityStepRender,
        starkBlackOutlines: state.starkBlackOutlines,
        outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
        darkBackground: darkThemeBg,
        showArrows: true, arrowColor: state.arrowColor, arrowFallbackColor: state.arrowFallbackColor, arrowStyle: state.arrowStyle, arrowOutlines: state.arrowOutlines, arrowLighting: state.arrowLighting, accent: theme.accent, ov,
        partOffsets: effectivePartOffsets,
        readableTarget: stepMeta?.readableTarget || null,
        pliObstacle: useOverlayPli ? stepMeta.pliObstacle : null,
        selectedPartIds: (state.selectionKind === 'parts' || state.mode === 'parts') && state.selectedStepId === step.id ? state.selectedPartIds : null,
        ...(getPoseOverlayOptsForStep(step) || {}),
      };
      const resScale = getPreviewResolutionScale();
      const slotPadPx = isOfficialMfStyle
        ? Math.round(st.slotPad * 0.5)
        : (slotRect.isCompact || estSlotH < typo.pt(250) || estSlotW < typo.pt(230)
            ? Math.max(4, Math.round(st.slotPad * 0.72))
            : st.slotPad);
      const poseLegendPx = (mfPrep && mfPrep.indicators && mfPrep.indicators.length > 0) ? Math.round(typo.pt(22)) : 0;
      const manualPliScale = sanitizePliScale(state.pliScale);
      const estHeaderPx = (isOfficialMfStyle || useOverlayPli || step.isHingePoseStep)
        ? 0
        : Math.round((((slotRect.isCompact || estSlotH < typo.pt(250) || estSlotW < typo.pt(230)) ? st.pliThumbTight : st.pliThumb) + typo.pt(18)) * manualPliScale);
      const estVisualW = Math.max(60, estSlotW - slotPadPx * 2);
      const estVisualH = Math.max(60, estSlotH - slotPadPx * 2 - estHeaderPx - poseLegendPx);
      let snap: any = null;
      if (!isOfficialMf || showLive3D) {
        const rawStepRenderDims = computeStepSlotRenderSize({
          slotWidth: estSlotW,
          slotHeight: estSlotH,
          visualWidth: estVisualW,
          visualHeight: estVisualH,
          slotCount: slots.length,
          isFeatured: Boolean(slotRect.isFeatured),
          isCompact: Boolean(slotRect.isCompact),
          dpr,
          zoom: state.zoom,
          stageFitScale: deps.getCurrentPageFitScale(),
          mode: 'screen',
          gpuMaxDim: state.highQualityStepRender ? getCoverHeroGpuMaxDim() : snapshotEngine.maxDim,
        });
        const stepRenderDims = deviceGpuBudget.constrained
          ? clampRenderDimensions(
              rawStepRenderDims.width,
              rawStepRenderDims.height,
              deviceGpuBudget.maxWebGlDim,
              deviceGpuBudget.screenMaxPixels,
              240,
            )
          : rawStepRenderDims;
        const rw = stepRenderDims.width;
        const rh = stepRenderDims.height;
        snap = showLive3D
          ? buildLiveStepMeshOnly(prev, getRenderNewPartsForStep(step), rw, rh, { ...opts, cameraAz: cam.az, cameraEl: cam.el })
          : getCachedLiveStepSnapshot(ch, step, prev, cam, ov, rw, rh, modelScale, opts);
      }

      let mfExploded: any = null;
      let mfSeqStages: any = null;
      if (isMfExploded && !showLive3D) {
        const expDims = computeMinifigDiagramRenderSize({
          kind: 'exploded',
          slotCount: slots.length,
          isFeatured: Boolean(slotRect.isFeatured),
          dpr,
          zoom: state.zoom,
          mode: 'screen',
          gpuMaxDim: snapshotEngine.maxDim,
        });
        mfExploded = renderMinifigExplodedDiagram(step, cam, expDims.width, expDims.height, theme, modelScale);
      } else if (isMfSeq && !showLive3D) {
        const seqPlan = getMinifigSequentialPlanForStep(step);
        const sl = minifigSeqSlice || { start: 0, end: seqPlan.stages.length, cols: Math.min(3, seqPlan.stages.length), pageIdx: 0, pageCount: 1 };
        const visibleStages = seqPlan.stages.slice(sl.start, sl.end);
        const seqDims = computeMinifigDiagramRenderSize({
          kind: 'sequential',
          slotCount: slots.length,
          stageCount: visibleStages.length,
          dpr,
          zoom: state.zoom,
          mode: 'screen',
          gpuMaxDim: snapshotEngine.maxDim,
        });
        mfSeqStages = visibleStages.map((st: any) => ({
          stage: st,
          img: renderMinifigSequentialStage(step, st, seqPlan, cam, seqDims.width, seqDims.height, theme, modelScale),
        }));
      }

      const isTightSlot = slotRect.isCompact || estSlotH < typo.pt(250) || estSlotW < typo.pt(230);
      const effectiveCue = getEffectiveStepCue(ch, step);
      const hasStaticBadges = Boolean(step.stepHint || step.minifigPrep);

      deps.getCurrentSlotRenderInfo().set(step.id, {
        ch,
        step,
        prev,
        cam,
        ov,
        snap,
        modelScale,
        opts,
        isMfBuild,
        isMfExploded,
        isMfSeq,
        estSlotW,
        estSlotH,
        slotCount: slots.length,
        isFeatured: Boolean(slotRect.isFeatured),
        isCompact: Boolean(slotRect.isCompact),
        isTightSlot,
        theme,
        typo,
        wordless,
        hasStaticBadges,
        lastEffectiveCue: effectiveCue,
        mfExplodedW: mfExploded?.w || 0,
        mfExplodedH: mfExploded?.h || 0,
      });

      const subCalloutDims = clampRenderDimensions(
        Math.round(520 * resScale),
        Math.round(360 * resScale),
        Math.min(snapshotEngine.maxDim || 2400, 2400),
        3_800_000,
        300,
      );
      const subAutoOffs = (step.subassembly && state.autoPlacementArrows !== false && step.subassembly.autoPartOffsets && Object.keys(step.subassembly.autoPartOffsets).length > 0)
        ? step.subassembly.autoPartOffsets
        : undefined;
      const showSubArrows = Boolean(state.showArrows && subAutoOffs);
      const subAz = typeof step.subassembly?.az === 'number' ? step.subassembly.az : 38;
      const subEl = typeof step.subassembly?.el === 'number' ? step.subassembly.el : 30;
      const subCacheId = `${step.id}${showSubArrows ? `_a_${state.arrowColor || ''}_${state.arrowFallbackColor || ''}` : ''}${step.subassembly?.side === 'bottom' ? '_b' : ''}`;
      const subSnap = (step.subassembly && !ov.calloutAsPages && !isOfficialMf)
        ? getCachedStaticPageSnap('sub_callout', subCacheId, step.subassembly.buildParts, subAz, subEl, subCalloutDims.width, subCalloutDims.height, {
            highlightNew: false,
            fadePrev: false,
            showArrows: showSubArrows,
            ...(subAutoOffs ? { partOffsets: subAutoOffs } : {}),
            arrowColor: state.arrowColor,
            arrowFallbackColor: state.arrowFallbackColor,
            accent: theme.accent,
            stepLighting: state.stepLighting,
            highQualityStepRender: state.highQualityStepRender,
            starkBlackOutlines: state.starkBlackOutlines,
            outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
            darkBackground: darkThemeBg,
          })
        : null;
      const attSubImg = step.attachedSubmodel ? getSubmodelThumb(step.attachedSubmodel, 360, 270) : null;
      const mfPrepImg = step.minifigPrep
        ? getMinifigThumb(step.minifigPrep.canonicalParts, `prep_${step.minifigPrep.id}`, MINIFIG_BUILD_CAMERA.az, MINIFIG_BUILD_CAMERA.el, 320, 320)
        : null;
      const attMfImg = step.attachedMinifig
        ? getMinifigThumb(
            step.attachedMinifig.canonicalParts || step.attachedMinifig.previewParts,
            `att_${step.attachedMinifig.id}`,
            MINIFIG_BUILD_CAMERA.az,
            MINIFIG_BUILD_CAMERA.el,
            320,
            320,
          )
        : null;
      const allowMf1to1OnPage = !isMfSeq || !minifigSeqSlice || minifigSeqSlice.pageIdx === minifigSeqSlice.pageCount - 1;
      const mf1to1 = (state.showMinifig1to1 && isMfBuild && allowMf1to1OnPage)
        ? renderMinifigOneToOne(step.parts, dims.height, effectivePageHIn, Math.round(estSlotW * (isMfSeq ? 0.24 : 0.32)), Math.round(estSlotH * 0.64), theme.accent)
        : null;

      // Group PLI items + detect 1:1 Actual-Size Guides (skip individual bricks on official exploded/sequential minifig styles or submodel attachments!)
      const pliMap = new Map<any, any>();
      if (!step.attachedSubmodel && !step.attachedMinifig && !step.minifigPrep && !isMfExploded && !isMfSeq) {
        for (const p of step.parts) {
          const k = `${p.p}:${p.c}`;
          if (!pliMap.has(k)) pliMap.set(k, { part: p, ids: [], qty: 0, guide: getActualSizeGuide(p.p) });
          const item = pliMap.get(k);
          item.qty++; item.ids.push(p.id);
        }
      }
      return { ch, step, slotIdx, minifigSeqSlice, slotRect, estSlotW, estSlotH, prev, cam, ov, snap, isMfBuild, isMfExploded, isMfSeq, mfExploded, mfSeqStages, subSnap, attSubImg, mfPrepImg, attMfImg, mf1to1, useOverlayPli, slotPadPx, estVisualW, estVisualH, pli: Array.from(pliMap.values()) };
    });

    const effectiveBorderStyle = resolveEffectiveStepBorderStyle(
      page.layoutGroup,
      sanitizeStepBorderStyle(state.stepBorderStyle, 'lines'),
    );
    const dividerLines = effectiveBorderStyle === 'lines'
      ? computePageDividerLines(slotRects, gridW, gridH, pageSpec.flow, {
          junctionGap: Math.max(3, Math.round(gapPx * 0.5)),
        })
      : [];
    const dividerLineColor = dividerLines.length > 0 ? getStepDividerLineColor(theme) : '';
    const dividerStrokePx = Math.max(1, Number(typo.pt(1.1).toFixed(2)));
    const dividerLinesSvg = dividerLines.length > 0
      ? `<svg data-step-dividers="true" data-divider-flow="${pageSpec.flow}" class="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 ${gridW} ${gridH}" preserveAspectRatio="none" aria-hidden="true">${dividerLines.map((ln: any) => `<line data-divider-orientation="${ln.orientation}" data-divider-level="${ln.level}" x1="${ln.x1.toFixed(2)}" y1="${ln.y1.toFixed(2)}" x2="${ln.x2.toFixed(2)}" y2="${ln.y2.toFixed(2)}" stroke="${dividerLineColor}" stroke-width="${dividerStrokePx}" stroke-linecap="butt" vector-effect="non-scaling-stroke" />`).join('')}</svg>`
      : '';

    frame.innerHTML = `
      <div class="relative w-full h-full flex flex-col overflow-hidden" style="padding:${padPx}px;padding-bottom:${padPx + footerH}px">
        ${page.submodelIntro ? (() => {
          const mirrorInfo = getMirroredSubassemblyMap(state.model).get(page.submodelIntro.id) || null;
          const hasMult = page.submodelIntro.repeatCount > 1;
          const hasRightPills = Boolean(mirrorInfo) || hasMult;
          return `
          <div class="shrink-0 flex items-center ${wordless ? 'w-fit self-start' : 'justify-between'} shadow-xs overflow-hidden" style="margin-bottom:${Math.round(typo.pt(7))}px;padding:${Math.round(typo.pt(5))}px ${Math.round(typo.pt(10))}px;border-radius:${Math.round(typo.pt(10))}px;gap:${Math.round(typo.pt(10))}px;background:${theme.calloutBg};border:1.5px solid ${theme.calloutBorder}">
            <div class="flex items-center min-w-0 ${wordless ? '' : 'flex-1'}" style="gap:${Math.round(typo.pt(8))}px">
              <img src="${subIntroImg}" alt="${escHtml(page.submodelIntro.name)}" style="width:${st.introThumbW}px;height:${st.introThumbH}px" class="object-contain shrink-0 pointer-events-none" />
              ${wordless ? '' : `
                <div class="min-w-0 flex-1 overflow-hidden">
                  <div class="font-bold uppercase tracking-wider opacity-65 truncate" style="font-size:${st.introLabelFont}px">${page.submodelIntro.isSectionModule ? 'Build Section' : 'Submodel'}</div>
                  <div class="font-extrabold truncate" style="font-size:${st.introTitleFont}px">${escHtml(page.submodelIntro.name)}</div>
                </div>`}
            </div>
            ${hasRightPills ? `<div class="shrink-0 flex items-center" style="gap:${Math.round(typo.pt(4))}px">
              ${mirrorInfo ? `<span class="inline-flex items-center rounded-full font-bold tabular-nums" title="${escHtml(`Mirrored pair with ${mirrorInfo.partnerName}`)}" style="background:rgba(15,23,42,0.08);color:${theme.text};border:1px solid ${theme.calloutBorder};font-size:${Math.max(9, Math.round(st.introPillFont * 0.85))}px;padding:${Math.round(typo.pt(2))}px ${Math.round(typo.pt(7))}px">${wordless ? '⇄' : `⇄ Mirror ${mirrorInfo.role}`}</span>` : ''}
              ${hasMult ? `<span class="shrink-0 inline-flex items-center rounded-full font-black text-white shadow-xs tabular-nums" style="gap:${Math.round(typo.pt(3.5))}px;background:${theme.accent};font-size:${st.introPillFont}px;padding:${Math.round(typo.pt(3))}px ${Math.round(typo.pt(10))}px">×${page.submodelIntro.repeatCount}</span>` : ''}
            </div>` : ''}
          </div>`;
        })() : ''}
        <div class="relative flex-1 min-h-0">
          ${dividerLinesSvg}
          ${slotData.map(({ ch, step, slotIdx, minifigSeqSlice, slotRect, estSlotW, estSlotH, prev, ov, snap, isMfExploded, isMfSeq, mfExploded, mfSeqStages, subSnap, attSubImg, mfPrepImg, attMfImg, mf1to1, useOverlayPli, slotPadPx, pli }: any) => {
            const isTightSlot = slotRect.isCompact || estSlotH < typo.pt(250) || estSlotW < typo.pt(230);
            const stepNumPx = (slots.length === 1 || slotRect.isFeatured) ? st.stepNum1Up : (isTightSlot ? st.stepNumTight : st.stepNum2Up);
            const pliThumbPx = isTightSlot ? st.pliThumbTight : st.pliThumb;
            const pliQtyPx = isTightSlot ? st.pliQtyFontTight : st.pliQtyFont;
            const slotLeftPct = (slotRect.x / gridW) * 100;
            const slotTopPct = (slotRect.y / gridH) * 100;
            const slotWidthPct = (slotRect.w / gridW) * 100;
            const slotHeightPct = (slotRect.h / gridH) * 100;
            const isSelStep = state.selectedStepId === step.id;
            const showLive3D = isLiveStepCamera && isSelStep;
            const isOfficialMfStyle = isMfExploded || isMfSeq;
            const manualPliScale = sanitizePliScale(state.pliScale);
            const pliScale = isTightSlot ? Number((manualPliScale * 0.9).toFixed(3)) : manualPliScale;
            const pliPos = ov.pliPos || { x: 0, y: 0 };
            const calloutPos = ov.calloutPos || { x: 0, y: 0 };
            const calloutSel = isArrangeMode && state.selectedArrangeEl?.stepId === step.id && state.selectedArrangeEl?.kind === 'callout';
            const pliSel = state.selectionKind === 'partsBox' && isSelStep;
            const showSlotFrame = effectiveBorderStyle === 'boxes' && !(isOfficialMfStyle && slots.length === 1);
            const isStepHighlighted = isSelStep && state.selectionKind === 'step';
            const slotBorderStyle = showSlotFrame
              ? (isStepHighlighted ? `2px solid ${theme.accent}` : `1px solid ${theme.pliBorder}`)
              : (isStepHighlighted ? `1.5px dashed ${theme.accent}` : '1px solid transparent');
            const slotBgStyle = showSlotFrame ? 'rgba(255,255,255,0.05)' : 'transparent';

            const calloutPliScale = manualPliScale;
            const calloutPliStyle = `gap:${Math.round(typo.pt(isTightSlot ? 4.5 : 6))}px;padding:${Math.round(typo.pt(3.5))}px ${Math.round(typo.pt(isTightSlot ? 5.5 : 7))}px;border-radius:${Math.round(typo.pt(8))}px;background:${theme.calloutBg};border:${pliSel ? `2px solid ${theme.accent}` : `1.5px solid ${theme.calloutBorder}`};transform:translate(${pliPos.x}px,${pliPos.y}px) scale(${calloutPliScale});transform-origin:top left;`;
            const renderCalloutPli = (imgSrc: any, imgW: any, imgH: any, topText: any, topWeightCls: any, nameText: any, wordlessBadgeHtml = '') => wordless
              ? `<div data-drag="pli" data-step="${step.id}" title="${escHtml(`${topText} — ${nameText}`)}" class="draggable-el flex items-center shadow-xs w-fit max-w-full min-w-0 overflow-hidden ${isArrangeMode ? 'cursor-move' : ''}" style="${calloutPliStyle}">
                  <img src="${imgSrc}" alt="${escHtml(nameText)}" style="width:${imgW}px;height:${imgH}px" class="shrink-0 object-contain pointer-events-none" />
                  <div class="inline-flex items-center shrink-0 font-black leading-none" style="gap:${Math.round(typo.pt(3))}px;color:${theme.accent};font-size:${st.pliSubCountFont}px">${wordlessBadgeHtml}</div>
                </div>`
              : `<div data-drag="pli" data-step="${step.id}" title="${escHtml(`${topText} — ${nameText}`)}" class="draggable-el flex items-center shadow-xs w-fit max-w-full min-w-0 overflow-hidden ${isArrangeMode ? 'cursor-move' : ''}" style="${calloutPliStyle}">
                  <img src="${imgSrc}" alt="${escHtml(nameText)}" style="width:${imgW}px;height:${imgH}px" class="shrink-0 object-contain pointer-events-none" />
                  <div class="min-w-0 flex-1 overflow-hidden leading-tight">
                    <div class="${topWeightCls} truncate" style="color:${theme.accent};font-size:${st.pliSubCountFont}px">${escHtml(topText)}</div>
                    <div class="font-semibold opacity-75 truncate" style="font-size:${st.pliSubNameFont}px">${escHtml(nameText)}</div>
                  </div>
                </div>`;

            const pliIconPx = Math.max(13, Math.round(st.pliSubCountFont * 1.18));
            const pliBoxHtml = isOfficialMfStyle
              ? ''
              : step.attachedSubmodel
              ? renderCalloutPli(
                  attSubImg,
                  isTightSlot ? st.pliSubThumbWTight : st.pliSubThumbW,
                  isTightSlot ? st.pliSubThumbHTight : st.pliSubThumbH,
                  step.attachedSubmodel.isSectionAttach ? (step.attachedSubmodel.attachVerb || 'Connect') : `×${step.attachedSubmodel.repeatCount}`,
                  'font-black',
                  step.attachedSubmodel.name || 'Submodel',
                  step.attachedSubmodel.isSectionAttach
                    ? `${buildAttachArrowIconSvg(pliIconPx)}${(step.attachedSubmodel.repeatCount || 1) > 1 ? `<span>×${step.attachedSubmodel.repeatCount}</span>` : ''}`
                    : `<span>×${step.attachedSubmodel.repeatCount}</span>`,
                )
              : step.minifigPrep
              ? renderCalloutPli(
                  mfPrepImg,
                  isTightSlot ? st.pliMfThumbTight : st.pliMfThumb,
                  isTightSlot ? st.pliMfThumbTight : st.pliMfThumb,
                  step.minifigPrep.label || 'Position',
                  'font-extrabold',
                  step.minifigPrep.name || 'Minifigure',
                  buildPoseAdjustIconSvg(pliIconPx),
                )
              : step.attachedMinifig
              ? renderCalloutPli(
                  attMfImg,
                  isTightSlot ? st.pliMfThumbTight : st.pliMfThumb,
                  isTightSlot ? st.pliMfThumbTight : st.pliMfThumb,
                  `×${step.attachedMinifig.repeatCount || 1}`,
                  'font-black',
                  step.attachedMinifig.name || 'Minifigure',
                  `<span>×${step.attachedMinifig.repeatCount || 1}</span>`,
                )
              : (pli.length > 0 ? (() => {
                const pliSlice = pli.slice(0, 7);
                const confusableColors = detectConfusablePliColors(
                  pliSlice.map((it: any) => {
                    const ci = resolveColorInfo(it.part.c) || COLORS[71];
                    return { colorId: it.part.c, hex: ci.hex, name: ci.name };
                  }),
                );
                const thumbInfos = pliSlice.map((it: any) => getPliThumbInfo(it.part));
                const pliLayout = computeProportionalPliLayout(thumbInfos, {
                  baseThumbPx: pliThumbPx,
                  proportional: state.proportionalPli !== false,
                  maxThumbW: Math.min(Math.round(pliThumbPx * 2.85), Math.max(pliThumbPx, Math.round(estSlotW * 0.42))),
                  maxThumbH: Math.round(pliThumbPx * 1.95),
                });
                return `
                <div data-drag="pli" data-step="${step.id}" class="draggable-el flex items-center flex-wrap shadow-xs w-fit max-w-full min-w-0 cursor-pointer" style="gap:${Math.round(typo.pt(5))}px;padding:${Math.round(typo.pt(2.5))}px ${Math.round(typo.pt(6))}px;border-radius:${Math.round(typo.pt(8))}px;background:${theme.pliBg};border:${pliSel ? `2px solid ${theme.accent}` : `1px solid ${theme.pliBorder}`};transform:translate(${pliPos.x}px,${pliPos.y}px) scale(${pliScale});transform-origin:top left;">
                  ${pliSlice.map((item: any, itemIdx: any) => {
                    const anySel = isPartsMode && state.selectedStepId === step.id && item.ids.some((id: any) => state.selectedPartIds.has(id));
                    const thumb = thumbInfos[itemIdx].url;
                    const guideRingPx = Math.max(12, Math.round(st.pliGuideFont * 1.45));
                    const itemDim = pliLayout.items[itemIdx] || { width: pliThumbPx, height: pliThumbPx };
                    const isConfusable = confusableColors.has(item.part.c);
                    const cInfoPli = resolveColorInfo(item.part.c) || COLORS[71];
                    const confusableBadge = isConfusable
                      ? `<span class="inline-flex items-center rounded-full border border-black/25 bg-white/90 text-[#0f172a] font-mono font-bold" style="gap:2px;font-size:${Math.max(7, Math.round(st.pliGuideFont * 0.85))}px;padding:0 3px" title="${escHtml(cInfoPli.name || `Color ${item.part.c}`)}"><span class="inline-block rounded-full border border-black/30" style="width:6px;height:6px;background:${escHtml(cInfoPli.hex)}"></span>${item.part.c}</span>`
                      : '';
                    const lengthBadgeInline = state.showSizeGuides && item.guide
                      ? buildLengthBadgeSvg(item.guide, guideRingPx)
                      : '';
                    return `<button type="button" data-pli-ids="${item.ids.join(',')}" data-step="${step.id}" class="pli-chip flex items-center rounded-lg transition cursor-pointer ${anySel ? 'ring-2 ring-[var(--primary)] bg-[var(--primary-soft)]' : ''}" style="gap:${Math.round(typo.pt(2.5))}px;padding:${Math.round(typo.pt(1.5))}px ${Math.round(typo.pt(2))}px;font-size:${pliQtyPx}px" title="${escHtml(resolvePart(item.part.p).name)}">
                      <img src="${thumb}" style="width:${itemDim.width}px;height:${itemDim.height}px" class="shrink-0 object-contain pointer-events-none" />
                      <span class="font-bold">${item.qty}×</span>
                      ${lengthBadgeInline}
                      ${confusableBadge}
                    </button>`;
                  }).join('')}
                </div>`;
              })() : '');

            const effectiveCue = getEffectiveStepCue(ch, step);
            const iconBadgeOuterPx = Math.max(isTightSlot ? 24 : 28, Math.round(typo.pt(isTightSlot ? 22 : 26)));
            const iconBadgeSvgPx = Math.max(13, Math.round(iconBadgeOuterPx * 0.58));
            const staticHeaderBadgesHtml = [
              step.stepHint
                ? (wordless
                  ? `<span class="inline-flex items-center justify-center rounded-full bg-white shadow-xs shrink-0" style="width:${iconBadgeOuterPx}px;height:${iconBadgeOuterPx}px;border:1.8px solid ${theme.accent};color:${theme.accent}" title="${escHtml(step.stepHint)}" aria-label="${escHtml(step.stepHint)}">${buildStepHintIconSvg(classifyStepHintAction(step.stepHint), iconBadgeSvgPx)}</span>`
                  : `<span class="font-bold rounded-full bg-white text-[#202124] shadow-xs whitespace-nowrap max-w-full truncate" style="border:1.5px solid ${theme.accent};font-size:${st.cueFont}px;padding:${Math.round(typo.pt(2))}px ${Math.round(typo.pt(6))}px">${escHtml(step.stepHint)}</span>`)
                : '',
              step.minifigPrep
                ? (wordless
                  ? `<span class="inline-flex items-center justify-center rounded-full bg-white shadow-xs shrink-0" style="width:${iconBadgeOuterPx}px;height:${iconBadgeOuterPx}px;border:1.8px solid ${theme.accent};color:${theme.accent}" title="Prepare minifigure pose" aria-label="Prepare minifigure pose">${buildPoseAdjustIconSvg(iconBadgeSvgPx)}</span>`
                  : `<span class="font-bold rounded-full bg-white text-[#202124] shadow-xs whitespace-nowrap max-w-full truncate" style="border:1.5px solid ${theme.accent};font-size:${st.cueFont}px;padding:${Math.round(typo.pt(2))}px ${Math.round(typo.pt(6))}px">↻ Prepare</span>`)
                : '',
            ].filter(Boolean).join('');
            const rotBadgeHtml = state.showRotCues && effectiveCue && effectiveCue !== 'none'
              ? renderRotationCueBadgeHtml(effectiveCue, theme, typo, isTightSlot, wordless)
              : '';
            const hasHeaderBadges = Boolean(staticHeaderBadgesHtml);
            const headerBadgesInnerHtml = staticHeaderBadgesHtml;
            const stackHeaderBadges = hasHeaderBadges && (isTightSlot || estSlotW < typo.pt(250));
            const rotInitPos = { leftPct: 80, topPct: 4 };
            const coaxialCallout = shouldShowCoaxialPositionCallout(step, {
              showSizeGuides: state.showSizeGuides,
              isOfficialMfStyle,
              calloutAsPages: Boolean(ov.calloutAsPages),
            })
              ? detectCoaxialPositionCallout(
                  (step.parts || []).map((p: any) => ({ id: p.id, title: resolvePart(p.p).name, colorHex: (resolveColorInfo(p.c) || COLORS[71]).hex, box: computeWorldBox(p) })),
                  (prev || []).map((p: any) => ({ id: p.id, title: resolvePart(p.p).name, colorHex: (resolveColorInfo(p.c) || COLORS[71]).hex, box: computeWorldBox(p) })),
                )
              : null;

            return `
              <div data-step="${step.id}" class="step-slot absolute flex flex-col min-h-0 overflow-hidden transition ${isArrangeMode && slots.length > 1 ? 'cursor-pointer' : ''}" style="left:${slotLeftPct.toFixed(4)}%;top:${slotTopPct.toFixed(4)}%;width:${slotWidthPct.toFixed(4)}%;height:${slotHeightPct.toFixed(4)}%;border-radius:${typo.borderRadius}px;padding:${slotPadPx}px;border:${slotBorderStyle};background:${slotBgStyle}">
                <!-- Step Number & Draggable Parts List Box -->
                ${(() => {
                  const pinBadgeHtml = '';
                  const bagStartNum = (!minifigSeqSlice || minifigSeqSlice.pageIdx === 0)
                    ? (state.manualBags?.bagStartByStepId?.get(step.id) ?? null)
                    : null;
                  const bagBadgeHtml = bagStartNum != null
                    ? `<span class="inline-flex items-center shrink-0" title="Bag ${bagStartNum}" aria-label="Bag ${bagStartNum}">${buildNumberedBagSvg(bagStartNum, Math.max(36, Math.round(typo.pt(34))), theme.accent, theme.pliBg, theme.text)}</span>`
                    : '';
                  if (isOfficialMfStyle) {
                    const showMfLabel = !wordless && (ch.steps.length > 1 || slots.length > 1);
                    if (!showMfLabel && !pinBadgeHtml && !bagBadgeHtml && !hasHeaderBadges) return '';
                    return `
                <div class="relative z-10 shrink-0 flex items-center justify-between gap-1.5 px-1 min-w-0">
                  <div class="flex items-center gap-1.5 min-w-0">
                    ${bagBadgeHtml}
                    ${showMfLabel ? `<span class="font-bold tracking-tight opacity-75 truncate" style="font-size:${st.pliSubNameFont}px">${escHtml(step.minifigName || `Minifigure ${step.num}`)}</span>` : ''}
                    ${pinBadgeHtml}
                  </div>
                  <div data-step-badges="${step.id}" class="${hasHeaderBadges ? 'flex' : 'hidden'} items-center gap-1.5 shrink-0">${headerBadgesInnerHtml}</div>
                </div>`;
                  }
                  const stepNumW = theme.stepNumWeight || state.stepNumWeight || 800;
                  const rulerCardHtml = (() => {
                    if (!state.showSizeGuides || isOfficialMfStyle) return '';
                    const rulerRows = collectStep1to1RulerRows(
                      (Array.isArray(pli) ? pli : []).map((item: any) => ({
                        badge: item.guide || getActualSizeGuide(item.part.p),
                        colorHex: (resolveColorInfo(item.part.c) || COLORS[71]).hex,
                        partId: item.part.p,
                        colorId: item.part.c,
                      })),
                      coaxialCallout,
                    );
                    if (!rulerRows.length) return '';
                    const pxPerMm = dims.pxPerInch / 25.4;
                    attach1to1Ruler3dImages(rulerRows, step.parts || [], prev || [], pxPerMm);
                    const maxCardW = Math.max(88, Math.round(estSlotW - slotPadPx * 2));
                    return `<div class="shrink-0 self-start pointer-events-none shadow-xs">${build1to1RulerCardSvg(rulerRows, pxPerMm, {
                      bg: theme.calloutBg,
                      border: theme.calloutBorder,
                      text: theme.text,
                      accent: theme.accent,
                      maxWidthPx: maxCardW,
                      borderRadiusPx: Math.round(typo.pt(8)),
                      wordless,
                    })}</div>`;
                  })();
                  if (useOverlayPli) {
                    return `
                <div class="absolute z-10 flex items-start justify-between min-w-0 pointer-events-none" style="top:${slotPadPx}px;left:${slotPadPx}px;right:${slotPadPx}px;gap:${Math.round(typo.pt(5))}px">
                  <div class="flex items-start flex-wrap min-w-0 pointer-events-auto" style="gap:${Math.round(typo.pt(6))}px">
                    ${bagBadgeHtml}
                    <span class="leading-none shrink-0" style="font-size:${stepNumPx}px;font-weight:${stepNumW}">${step.num}</span>
                    ${pinBadgeHtml}
                    ${pliBoxHtml}
                    ${rulerCardHtml}
                  </div>
                  <div data-step-badges="${step.id}" class="${hasHeaderBadges ? 'flex' : 'hidden'} items-center shrink-0 flex-wrap justify-end max-w-[55%] pointer-events-auto" style="gap:${Math.round(typo.pt(4))}px">${headerBadgesInnerHtml}</div>
                </div>`;
                  }
                  return stackHeaderBadges ? `
                <div class="relative z-10 shrink-0 flex flex-col min-w-0" style="gap:${Math.round(typo.pt(4))}px">
                  <div class="flex items-center justify-between min-w-0" style="gap:${Math.round(typo.pt(4))}px">
                    <div class="flex items-center min-w-0 shrink-0" style="gap:${Math.round(typo.pt(4))}px">
                      ${bagBadgeHtml}
                      <span class="leading-none shrink-0" style="font-size:${stepNumPx}px;font-weight:${stepNumW}">${step.num}</span>
                      ${pinBadgeHtml}
                    </div>
                    <div data-step-badges="${step.id}" class="${hasHeaderBadges ? 'flex' : 'hidden'} items-center min-w-0 max-w-[82%] justify-end" style="gap:${Math.round(typo.pt(4))}px">${headerBadgesInnerHtml}</div>
                  </div>
                  ${(pliBoxHtml || rulerCardHtml) ? `<div class="min-w-0 max-w-full flex items-start flex-wrap" style="gap:${Math.round(typo.pt(6))}px">${pliBoxHtml}${rulerCardHtml}</div>` : ''}
                </div>` : `
                <div class="relative z-10 shrink-0 flex items-start justify-between min-w-0" style="gap:${Math.round(typo.pt(5))}px">
                  <div class="flex items-start flex-wrap min-w-0 flex-1" style="gap:${Math.round(typo.pt(6))}px">
                    ${bagBadgeHtml}
                    <span class="leading-none shrink-0" style="font-size:${stepNumPx}px;font-weight:${stepNumW}">${step.num}</span>
                    ${pinBadgeHtml}
                    ${pliBoxHtml}
                    ${rulerCardHtml}
                  </div>
                  <div data-step-badges="${step.id}" class="${hasHeaderBadges ? 'flex' : 'hidden'} items-center shrink-0 flex-wrap justify-end max-w-[55%]" style="gap:${Math.round(typo.pt(4))}px">${headerBadgesInnerHtml}</div>
                </div>`;
                })()}

                <!-- Step Visual Area (Callout + Orthogonal Leaders + 3D Render + Minifig 1:1 Ruler Card + Regional Locator + Starburst — STRICT min-h-0 so NEVER clipped!) -->
                ${(() => {
                  const radialRing = (!isOfficialMfStyle && (step.parts || []).length >= 3)
                    ? detectRadialSymmetricCompletion(
                        (step.parts || []).map((p: any) => ({ id: p.id, partId: p.p, colorId: p.c, center: computeWorldBox(p).center })),
                      )
                    : null;
                  const showAttachStarburst = Boolean(state.showAttachmentStarburst === true && (step.attachedSubmodel || step.subassembly || radialRing) && !isOfficialMfStyle);
                  const attachStarburstInit = showAttachStarburst
                    ? computeAttachmentStarburstPlacement({
                        containerW: estSlotW,
                        containerH: estSlotH,
                        snapW: snap?.w || estSlotW,
                        snapH: snap?.h || estSlotH,
                        mvp: snap?.mvp || null,
                        newPartBoxes: snap?.mesh?.newPartBoxes || null,
                      })
                    : null;
                  const attachStarburstDiam = attachStarburstInit ? Math.max(48, Math.round(attachStarburstInit.radius * 2)) : 0;
                  const showGhostCalloutCue = Boolean(
                    step.subassembly && shouldShowGhostSubmodelPreview((step.subassembly.parts || []).length, true),
                  );
                  const hasHingeArticulation = Boolean(
                    !isOfficialMfStyle &&
                    !step.isHingePoseStep &&
                    (Math.abs(ov.hingeAngleDeg || 0) >= 10 ||
                      (step.parts || []).some((p: any) => p.m && detectNonOrthogonalArticulationAngle(p.m) !== null)),
                  );
                  const stepLocator = (!isOfficialMfStyle && snap?.mesh?.locator) ? snap.mesh.locator : null;
                  const inlineLeaderHtml = (step.subassembly && !ov.calloutAsPages && !isOfficialMfStyle)
                    ? (() => {
                        const reps = Math.min(4, Math.max(1, step.subassembly.repeatCount || 1));
                        const callRect = { x: 10, y: 12, w: 96, h: 64 };
                        const targets = reps === 1
                          ? [{ x: 168, y: 78 }]
                          : Array.from({ length: reps }, (_: any, rIdx: any) => ({
                              x: 145 + rIdx * Math.round(52 / Math.max(1, reps - 1)),
                              y: 78 + (rIdx % 2) * 14,
                            }));
                        const paths = routeOrthogonalLeaders(callRect, targets);
                        return `<div class="absolute inset-0 pointer-events-none z-10 opacity-85">${buildOrthogonalLeadersSvg(paths, 240, 140, { stroke: theme.text, strokeWidth: 1.35, arrowSize: 6.5 })}</div>`;
                      })()
                    : '';
                  return `
                <div class="relative flex-1 min-h-0 flex ${ov.calloutDir === 'vertical' ? 'flex-col' : 'flex-row'} items-center justify-center overflow-hidden" style="gap:${Math.round(typo.pt(6))}px;margin-top:${(isOfficialMfStyle || useOverlayPli) ? 0 : Math.round(typo.pt(4))}px">
                  ${inlineLeaderHtml}
                  ${step.subassembly && !ov.calloutAsPages && !isOfficialMfStyle && subSnap ? (() => {
                    const hasSubRep = (step.subassembly.repeatCount || 1) > 1;
                    const showCalloutHeader = !wordless || showGhostCalloutCue || hasSubRep;
                    return `
                    <div data-drag="callout" data-step="${step.id}" class="draggable-el relative z-10 shrink-0 ${ov.calloutDir === 'vertical' ? 'max-w-full' : 'max-w-[48%]'} max-h-full flex flex-col overflow-hidden ${isArrangeMode ? 'cursor-move' : ''}" style="width:${isTightSlot ? st.calloutWTight : st.calloutW}px;padding:${Math.round(typo.pt(5))}px;border-radius:${Math.round(typo.pt(8))}px;background:${theme.calloutBg};border:${calloutSel ? `2px solid ${theme.accent}` : `1.5px solid ${theme.calloutBorder}`};transform:translate(${calloutPos.x}px,${calloutPos.y}px)">
                      ${showCalloutHeader ? `<div class="flex items-center ${wordless ? 'justify-end' : 'justify-between'} font-bold shrink-0 min-w-0" style="gap:${Math.round(typo.pt(4))}px;font-size:${st.calloutFont}px">
                        ${wordless ? '' : `<span class="min-w-0 truncate">${escHtml(step.subassembly.name)}</span>`}
                        ${(showGhostCalloutCue || hasSubRep) ? `<span class="shrink-0 flex items-center" style="gap:${Math.round(typo.pt(3))}px">
                          ${showGhostCalloutCue ? `<span class="rounded-full opacity-75" style="border:1px dashed ${theme.calloutBorder};padding:0 ${Math.round(typo.pt(3.5))}px;font-size:${Math.max(8, Math.round(st.calloutFont * 0.82))}px" title="Completed subassembly preview">↳</span>` : ''}
                          ${hasSubRep ? `<span class="rounded-full text-white shrink-0" style="background:${theme.accent};padding:${Math.round(typo.pt(1))}px ${Math.round(typo.pt(4.5))}px">${step.subassembly.repeatCount}×</span>` : ''}
                        </span>` : ''}
                      </div>` : ''}
                      <span data-canvas-mount="sub_${slotIdx}"></span>
                    </div>`;
                  })() : ''}

                  <div data-step-visual="${step.id}" class="flex-1 min-w-0 min-h-0 w-full h-full flex items-center justify-center relative overflow-hidden">
                    ${showAttachStarburst && attachStarburstInit ? `<div data-attach-starburst="${step.id}" class="absolute pointer-events-none opacity-80" style="left:${attachStarburstInit.cx.toFixed(1)}px;top:${attachStarburstInit.cy.toFixed(1)}px;width:${attachStarburstDiam}px;height:${attachStarburstDiam}px;transform:translate(-50%,-50%)">${buildAttachmentStarburstSvg(attachStarburstDiam)}</div>` : ''}
                    ${(() => {
                      const mosaicPlan = (!showLive3D && !isOfficialMfStyle && (step.parts || []).length >= 12)
                        ? detectMosaicGridStep(
                            (step.parts || []).map((p: any) => {
                              const b = computeWorldBox(p);
                              const ci = resolveColorInfo(p.c) || COLORS[71];
                              const title = resolvePart(p.p).name || '';
                              return {
                                id: p.id,
                                partId: p.p,
                                colorId: p.c,
                                colorHex: ci.hex,
                                colorName: ci.name,
                                isRound: /round/i.test(title),
                                center: b.center,
                                spanLdu: [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]],
                              };
                            }),
                          )
                        : null;
                      if (mosaicPlan) {
                        const mCell = Math.max(9, Math.min(20, Math.floor(Math.min(estSlotW - 90, estSlotH - 36) / Math.max(mosaicPlan.cols, mosaicPlan.rows))));
                        return `<div class="w-full h-full flex items-center justify-center overflow-hidden p-1">${buildMosaicChartSvg(mosaicPlan, mCell)}</div>`;
                      }
                      return showLive3D
                        ? `<canvas id="liveRotateCanvas" class="absolute inset-0 w-full h-full object-contain cursor-grab active:cursor-grabbing" style="touch-action:none;"></canvas>`
                        : isMfExploded && mfExploded
                          ? `<span data-canvas-mount="mf_exp_${slotIdx}"></span>`
                          : isMfSeq && mfSeqStages
                            ? `<div class="w-full h-full grid items-center justify-items-center gap-1 sm:gap-2 px-1" style="grid-template-columns:repeat(${mfSeqStages.length},minmax(0,1fr))">
                                ${mfSeqStages.map((_entry: any, si: any) => `
                                  <div class="w-full h-full min-w-0 min-h-0 flex items-center justify-center overflow-hidden">
                                    <span data-canvas-mount="mf_seq_${slotIdx}_${si}"></span>
                                  </div>`).join('')}
                              </div>`
                            : `<span data-canvas-mount="step_${slotIdx}"></span>`;
                    })()}
                    ${hasHingeArticulation ? `<span class="absolute top-1.5 right-1.5 z-10 pointer-events-none" title="Articulated angle">${buildCurvedMotionArrowSvg(Math.max(26, Math.round(typo.pt(26))), 'cw')}</span>` : ''}
                    ${stepLocator ? `<div class="absolute bottom-1.5 left-1.5 z-10 pointer-events-none rounded-md border bg-white/85 shadow-xs" style="width:${Math.round(typo.pt(38))}px;height:${Math.round(typo.pt(28))}px;border-color:${theme.pliBorder}" title="Regional close-up locator"><div class="relative w-full h-full"><span class="absolute rounded-sm border-2" style="border-color:${theme.accent};background:${theme.accent}22;left:${Math.max(4, Math.min(72, Math.round((stepLocator.cxNorm - stepLocator.radiusNorm * 0.4) * 100)))}%;top:${Math.max(4, Math.min(68, Math.round((stepLocator.czNorm - stepLocator.radiusNorm * 0.4) * 100)))}%;width:${Math.max(20, Math.min(70, Math.round(stepLocator.radiusNorm * 75)))}%;height:${Math.max(20, Math.min(70, Math.round(stepLocator.radiusNorm * 75)))}%"></span></div></div>` : ''}
                    <span data-rot-cue-host="${step.id}" class="${rotBadgeHtml ? 'inline-flex' : 'hidden'} items-center absolute z-10 pointer-events-none" style="left:${rotInitPos.leftPct.toFixed(3)}%;top:${rotInitPos.topPct.toFixed(3)}%">${rotBadgeHtml}</span>
                    ${step.isSubmodelFinal ? `<span data-submodel-final-pill="${step.id}" class="absolute rounded-full font-black text-white shadow-md pointer-events-none" style="bottom:${Math.round(typo.pt(5))}px;right:${Math.round(typo.pt(5))}px;padding:${Math.round(typo.pt(3))}px ${Math.round(typo.pt(9))}px;font-size:${st.subFinalFont}px;background:${theme.accent}">×${step.submodelRepeat || 2}</span>` : ''}
                  </div>

                  ${mf1to1 ? (() => {
                    const mf1Hdr = formatMinifig1to1Header(mf1to1.heightMm, mf1to1.isExact, wordless);
                    return `
                    <div class="shrink-0 max-w-[45%] flex flex-col items-center justify-center max-h-full overflow-hidden shadow-xs" style="border-radius:${Math.round(typo.pt(8))}px;padding:${Math.round(typo.pt(5))}px ${Math.round(typo.pt(7))}px;gap:${Math.round(typo.pt(4))}px;background:${theme.calloutBg};border:1.5px solid ${theme.calloutBorder}" title="Actual-size 1:1 minifigure reference (${Math.round(mf1to1.heightMm)} mm tall)">
                      <div class="flex items-center font-extrabold leading-none max-w-full overflow-hidden whitespace-nowrap" style="gap:${Math.round(typo.pt(4))}px;font-size:${st.mf1to1Font}px">
                        <span class="rounded-full text-white shrink-0" style="background:${theme.accent};padding:${Math.round(typo.pt(1.5))}px ${Math.round(typo.pt(5))}px">${escHtml(mf1Hdr.badge)}</span>
                        ${mf1Hdr.detail ? `<span class="opacity-75 tabular-nums truncate">${escHtml(mf1Hdr.detail)}</span>` : ''}
                      </div>
                      <div class="flex items-center" style="gap:${Math.round(typo.pt(4))}px">
                        <span data-canvas-mount="mf1_${slotIdx}"></span>
                        <div class="flex flex-col items-center justify-between opacity-55" style="height:${Math.max(24, Math.round(mf1to1.displayPxH * 0.92))}px">
                          <span class="w-1.5 h-[1.5px] bg-current"></span>
                          <span class="w-[1.5px] flex-1 bg-current"></span>
                          <span class="w-1.5 h-[1.5px] bg-current"></span>
                        </div>
                      </div>
                    </div>`;
                  })() : ''}
                </div>`;
                })()}
                ${step.isMinifigPoseStep && step.minifigPrep?.indicators?.length > 0 ? `
                  <div class="shrink-0 flex items-center justify-center flex-wrap pointer-events-none" style="gap:${Math.round(typo.pt(4))}px;margin-top:${Math.round(typo.pt(4))}px">
                    ${step.minifigPrep.indicators.map((ind: any) => `
                      <span class="inline-flex items-center font-bold rounded-full shadow-xs bg-white/90 text-[#1e293b] whitespace-nowrap" style="gap:${Math.round(typo.pt(3.5))}px;padding:${Math.round(typo.pt(1.5))}px ${Math.round(typo.pt(6))}px;font-size:${st.cueFont}px;border:1.5px solid ${ind.color || theme.accent}" title="${escHtml(ind.label)}">
                        <span class="rounded-full shrink-0" style="width:${Math.max(6, Math.round(st.cueFont * 0.72))}px;height:${Math.max(6, Math.round(st.cueFont * 0.72))}px;background:${ind.color || theme.accent}"></span>
                        ${wordless ? `<span class="inline-flex items-center shrink-0" style="color:${ind.color || theme.accent}">${buildMinifigPoseIconSvg(ind.kind, Math.max(11, Math.round(st.cueFont * 1.22)))}</span>` : ''}
                        <span class="tabular-nums">${escHtml(formatMinifigPoseBadgeText(ind, wordless))}</span>
                      </span>`).join('')}
                  </div>` : ''}
                <!-- Step-Specific Custom Callouts (Notes & Images bound to this exact step) -->
                ${(state.stepInserts[step.id] || []).map((ins: any, insIdx: any) => {
                  const corner = ins.corner || 'bottom-right';
                  const hasCustomXY = typeof ins.x === 'number' && typeof ins.y === 'number';
                  const offsetPx = Math.round(typo.pt(8));
                  const stackShift = insIdx * Math.round(typo.pt(28));
                  const posStyle = hasCustomXY
                    ? `left:${ins.x}px;top:${ins.y}px;transform-origin:top left;`
                    : corner === 'top-left'
                      ? `left:${offsetPx}px;top:${offsetPx + stackShift}px;transform-origin:top left;`
                      : corner === 'top-right'
                        ? `right:${offsetPx}px;top:${offsetPx + stackShift}px;transform-origin:top right;`
                        : corner === 'bottom-left'
                          ? `left:${offsetPx}px;bottom:${offsetPx + stackShift}px;transform-origin:bottom left;`
                          : `right:${offsetPx}px;bottom:${offsetPx + stackShift}px;transform-origin:bottom right;`;
                  const isThisNoteSelected = isStepNotesMode && state.selectedStepId === step.id && state.selectedInsertId === ins.id;
                  return `<div data-drag="step-insert" data-step="${step.id}" data-insert-id="${ins.id}" class="draggable-el absolute z-20 ${isThisNoteSelected ? 'cursor-move ring-2 ring-[var(--primary)]' : 'cursor-pointer'}" style="${posStyle}padding:${Math.round(typo.pt(5))}px ${Math.round(typo.pt(7))}px;border-radius:${Math.round(typo.pt(8))}px;transform:scale(${ins.scale || 1});border:1px solid ${ins.kind === 'text' ? theme.calloutBorder : 'transparent'};background:${ins.kind === 'text' ? theme.calloutBg : 'transparent'};box-shadow:0 2px 6px rgba(0,0,0,0.08);touch-action:${isThisNoteSelected ? 'none' : 'manipulation'};">
                    ${ins.kind === 'text'
                      ? `<div class="font-bold leading-snug break-words overflow-hidden" style="font-size:${st.insertTextFont}px;max-width:${st.insertTextMaxW}px">${escHtml(ins.text)}</div>`
                      : `<img src="${ins.src}" style="width:${st.insertImgSize}px;height:${st.insertImgSize}px" class="object-contain rounded-lg pointer-events-none" />`}
                  </div>`;
                }).join('')}
              </div>`;
          }).join('')}
        </div>

        <!-- Page Footer (+ Official-Style Bottom Build Progress Bar) -->
        ${renderPageFooterHtml({ titleText: page.chapterName, progressBar: resolveStepPageProgressBar(page) })}
      </div>`;

    // Mount cached high-resolution canvases directly into the step slots (zero PNG encode/decode!)
    for (const slotItem of slotData) {
      const { step, slotIdx, snap, isMfExploded, isMfSeq, mfExploded, mfSeqStages, subSnap, mf1to1 } = slotItem;
      const showLive3D = isLiveStepCamera && state.selectedStepId === step.id;
      if (subSnap) {
        mountRenderedCanvas(
          frame.querySelector(`[data-canvas-mount="sub_${slotIdx}"]`),
          subSnap,
          { className: 'w-full flex-1 min-h-0 object-contain pointer-events-none', alt: step.subassembly?.name || 'Subassembly' },
          mountedCanvases,
        );
      }
      if (!showLive3D) {
        if (isMfExploded && mfExploded) {
          mountRenderedCanvas(
            frame.querySelector(`[data-canvas-mount="mf_exp_${slotIdx}"]`),
            mfExploded,
            {
              className: 'absolute inset-0 w-full h-full object-contain pointer-events-none',
              alt: step.minifigName || 'Minifigure assembly',
              attrs: { 'data-pick-step': step.id },
            },
            mountedCanvases,
          );
        } else if (isMfSeq && mfSeqStages) {
          for (let si = 0; si < mfSeqStages.length; si++) {
            const { stage, img } = mfSeqStages[si];
            mountRenderedCanvas(
              frame.querySelector(`[data-canvas-mount="mf_seq_${slotIdx}_${si}"]`),
              img,
              {
                className: 'max-w-full max-h-full w-full h-full object-contain pointer-events-none',
                alt: `Step ${stage.stepNumber}: ${stage.label}`,
              },
              mountedCanvases,
            );
          }
        } else if (snap) {
          mountRenderedCanvas(
            frame.querySelector(`[data-canvas-mount="step_${slotIdx}"]`),
            snap,
            {
              className: `step-render-img absolute inset-0 w-full h-full object-contain ${isPartsMode ? 'cursor-crosshair' : 'cursor-pointer'}`,
              alt: `Step ${step.num}`,
              attrs: { 'data-pick-step': step.id },
            },
            mountedCanvases,
          );
        }
      }
      if (mf1to1) {
        mountRenderedCanvas(
          frame.querySelector(`[data-canvas-mount="mf1_${slotIdx}"]`),
          mf1to1,
          {
            className: 'block shrink-0 pointer-events-none',
            style: `width:${mf1to1.displayPxW}px;height:${mf1to1.displayPxH}px`,
            alt: '1:1 actual size minifigure',
          },
          mountedCanvases,
        );
      }
    }

    bindStepPageInteractions(page);
    positionVisibleStepRotationBadges();
  }
  });

  if (page.kind === 'cover' || page.kind === 'complete') {
    bindHeroCameraInteractions(page);
  }

  renderContextOverlay(page);
  syncStageOverlayClearance(page);
  if (!pageNavOnly) {
    syncMenuControls();
    syncPageSizeWarningUI();
  }
  applyStageTransform();
  scheduleAdjacentPagePrewarm();
}

// =========================================================================
  return {
    getSuppressedBlankResetEvent: () => suppressedBlankResetEvent,
    setSuppressedBlankResetEvent: (v: any) => { suppressedBlankResetEvent = v; },
    isPanGestureEnabled,
    syncModePillButtons,
    getRotationCueLabel,
    renderRotationCueBadgeHtml,
    measureRotationCueBadgeCanvas,
    drawRotationCueBadgeCanvasAt,
    getThemeForPage,
    renderAll,
  };
}
