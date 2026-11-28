/* eslint-disable */
// Brick Instruction Works — Interactive WebGL Manual Studio Runtime
// Compiled & bundled locally by Vite for GitHub Pages and Neocities deployment.

import { formatPhysicalDimensionsForUnit } from '../engine/appSettings';
import { STAGE_RESET_ANIM_DURATION_MS, interpolateStageReset } from '../engine/stageGestures';
import { computeStageOverlayClearance, isLiveCameraOverlayMode } from '../engine/stepToolbar';
import { computeCoverHeroRenderSize, computeMinifigDiagramRenderSize, computeStepSlotRenderSize, shouldUpgradeStepRenderForZoom } from '../engine/stepRenderResolution';
import { computeCanonicalPageMetrics } from '../engine/pageTypography';
import { isRenderEntryUsable, mountRenderedCanvas } from './renderCache';


export function createStageZoomPan(deps: Record<string, any>) {
  const {
    PAPER_FORMATS,
    appSettings,
    getCoverHeroGpuMaxDim,
    getWorkspaceViewportSize,
    renderCoverHeroSnapshot,
    renderMeshSnapshot,
    renderMinifigExplodedDiagram,
    snapshotEngine,
    state,
  } = deps;
// 5. ZOOM & PAN ENGINE (Hardware-Accelerated CSS Transform — Zero Crash!)
// =========================================================================
let stageRafId = 0, lastZoomText = '', currentPageFitScale = 1, basePageFitScale = 1;
let currentPageCanonicalWidth = 0, currentPageCanonicalHeight = 0;
let zoomHiResTimer = 0, lastZoomRendered = 1;
function getEffectiveStageScale() {
  return Math.max(0.1, currentPageFitScale * state.zoom);
}
function syncStageOverlayClearance(page: any) {
  const stage: any = document.getElementById('stageViewport');
  const box: any = document.getElementById('contextOverlay');
  if (!stage) return;
  const isCameraOverlayOpen = Boolean(
    page
    && box
    && !box.classList.contains('hidden')
    && isLiveCameraOverlayMode(page.kind, state.mode, state.stepSubTab),
  );
  const cs = getComputedStyle(stage);
  const padTop = parseFloat(cs.paddingTop) || 0;
  const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
  const overlayH = isCameraOverlayOpen ? box.getBoundingClientRect().height : 0;
  const overlayBottomOffset = isCameraOverlayOpen
    ? (parseFloat(getComputedStyle(box).bottom) || 114)
    : 114;
  const clearance = computeStageOverlayClearance({
    isCameraOverlayOpen,
    stageHeight: stage.clientHeight || window.innerHeight,
    stageWidth: stage.clientWidth || window.innerWidth,
    stagePaddingTop: padTop,
    stagePaddingX: padX,
    defaultPaddingBottom: 112,
    overlayBottomOffset,
    overlayHeight: overlayH,
    pageWidth: currentPageCanonicalWidth,
    pageHeight: currentPageCanonicalHeight,
    baseFitScale: basePageFitScale,
    gapPx: 10,
  });
  stage.style.paddingBottom = clearance.paddingBottomPx !== null ? `${clearance.paddingBottomPx}px` : '';
  currentPageFitScale = clearance.fitScale;
}
let currentCoverHeroInfo: any = null;
function swapRenderedElement(existingEl: any, upgraded: any) {
  if (!existingEl || !upgraded) return;
  if (isRenderEntryUsable(upgraded)) {
    if (existingEl.tagName === 'CANVAS') {
      const attrs: any = {};
      if (existingEl.hasAttribute('data-pick-step')) attrs['data-pick-step'] = existingEl.getAttribute('data-pick-step');
      if (existingEl.hasAttribute('data-cover-hero-img')) attrs['data-cover-hero-img'] = existingEl.getAttribute('data-cover-hero-img');
      mountRenderedCanvas(existingEl, upgraded, {
        className: existingEl.className,
        style: existingEl.style.cssText,
        alt: existingEl.getAttribute('aria-label') || '',
        attrs,
      });
      return;
    }
  }
  if (existingEl.tagName === 'IMG' && upgraded.url) {
    existingEl.src = upgraded.url;
  }
}

function refreshStepModelsForZoom() {
  zoomHiResTimer = 0;
  if (!state.model) return;
  const pg = state.pages[state.pageIdx];
  const frame: any = document.getElementById('pageFrame');
  if (!pg || !frame) return;
  const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
  lastZoomRendered = state.zoom;

  if ((pg.kind === 'cover' || pg.kind === 'complete') && currentCoverHeroInfo) {
    const target = computeCoverHeroRenderSize({
      heroWidth: currentCoverHeroInfo.heroW,
      heroHeight: currentCoverHeroInfo.heroH,
      dpr,
      zoom: state.zoom,
      stageFitScale: currentPageFitScale,
      mode: 'screen',
      gpuMaxDim: getCoverHeroGpuMaxDim(),
    });
    if (shouldUpgradeStepRenderForZoom(currentCoverHeroInfo.w, currentCoverHeroInfo.h, target.width, target.height)) {
      const upgraded = renderCoverHeroSnapshot(
        currentCoverHeroInfo.parts,
        currentCoverHeroInfo.az,
        currentCoverHeroInfo.el,
        currentCoverHeroInfo.zoom,
        target.width,
        target.height,
        currentCoverHeroInfo.theme,
      );
      currentCoverHeroInfo.w = upgraded.w;
      currentCoverHeroInfo.h = upgraded.h;
      const el: any = frame.querySelector('[data-cover-hero-img="true"]');
      swapRenderedElement(el, upgraded);
    }
    return;
  }

  if (pg.kind !== 'steps' || deps.getCurrentSlotRenderInfo().size === 0) return;

  for (const [stepId, info] of deps.getCurrentSlotRenderInfo().entries()) {
    if (state.mode === 'step' && state.stepSubTab === 'camera' && state.selectedStepId === stepId) continue;
    if (info.isMfExploded) {
      const expSize = computeMinifigDiagramRenderSize({
        kind: 'exploded',
        slotCount: info.slotCount || 1,
        isFeatured: Boolean(info.isFeatured),
        dpr,
        zoom: state.zoom,
        mode: 'screen',
        gpuMaxDim: snapshotEngine.maxDim,
      });
      if (!shouldUpgradeStepRenderForZoom(info.mfExplodedW || 0, info.mfExplodedH || 0, expSize.width, expSize.height)) continue;
      const upgraded = renderMinifigExplodedDiagram(info.step, info.cam, expSize.width, expSize.height, info.theme, info.modelScale);
      info.mfExplodedW = upgraded.w;
      info.mfExplodedH = upgraded.h;
      const el: any = frame.querySelector(`[data-pick-step="${stepId}"]`);
      swapRenderedElement(el, upgraded);
    } else if (!info.isMfSeq && info.snap?.mesh) {
      const target = computeStepSlotRenderSize({
        slotWidth: info.estSlotW || 640,
        slotHeight: info.estSlotH || 440,
        slotCount: info.slotCount || 1,
        isFeatured: Boolean(info.isFeatured),
        isCompact: Boolean(info.isCompact),
        dpr,
        zoom: state.zoom,
        stageFitScale: currentPageFitScale,
        mode: 'screen',
        gpuMaxDim: snapshotEngine.maxDim,
      });
      if (!shouldUpgradeStepRenderForZoom(info.snap.w, info.snap.h, target.width, target.height)) continue;
      const upgraded = renderMeshSnapshot(
        info.snap.mesh,
        info.cam.az,
        info.cam.el,
        target.width,
        target.height,
        info.modelScale,
        info.opts,
      );
      info.snap = upgraded;
      const el: any = frame.querySelector(`.step-render-img[data-pick-step="${stepId}"]`);
      swapRenderedElement(el, upgraded);
    }
  }
}
function scheduleZoomHiResRefresh() {
  if (zoomHiResTimer) clearTimeout(zoomHiResTimer);
  if (state.zoom <= 1.05 || Math.abs(state.zoom - lastZoomRendered) < 0.14) return;
  zoomHiResTimer = window.setTimeout(refreshStepModelsForZoom, 180);
}
function getStageOrigin() {
  const stage: any = document.getElementById('stageViewport');
  if (!stage) return { cx: window.innerWidth / 2, cy: window.innerHeight / 2 };
  const rect = stage.getBoundingClientRect();
  const cs = getComputedStyle(stage);
  const pl = parseFloat(cs.paddingLeft) || 0;
  const pr = parseFloat(cs.paddingRight) || 0;
  const pt = parseFloat(cs.paddingTop) || 0;
  const pb = parseFloat(cs.paddingBottom) || 0;
  return {
    cx: rect.left + pl + (rect.width - pl - pr) / 2,
    cy: rect.top + pt + (rect.height - pt - pb) / 2,
  };
}
function flushStageTransform() {
  stageRafId = 0;
  const container: any = document.getElementById('stageContainer');
  if (!container) return;
  // Softly clamp pan so the page can't be lost completely offscreen
  const ws = getWorkspaceViewportSize();
  const limX = Math.max(ws.width * 0.75, ws.width * state.zoom * 0.65);
  const limY = Math.max(ws.height * 0.75, ws.height * state.zoom * 0.65);
  state.panX = Math.max(-limX, Math.min(limX, state.panX));
  state.panY = Math.max(-limY, Math.min(limY, state.panY));
  const effScale = getEffectiveStageScale();
  container.style.transform = `translate3d(${state.panX.toFixed(2)}px, ${state.panY.toFixed(2)}px, 0) scale(${effScale.toFixed(4)})`;
  const txt = Math.round(state.zoom * 100) + '%';
  if (txt !== lastZoomText) {
    lastZoomText = txt;
    const lbl: any = document.getElementById('btnZoomFit');
    if (lbl) lbl.textContent = txt;
  }
  scheduleZoomHiResRefresh();
}

function applyStageTransform() {
  if (!stageRafId) stageRafId = requestAnimationFrame(flushStageTransform);
}

let stageZoomAnimId = 0;

function cancelStageZoomAnimation() {
  if (stageZoomAnimId) {
    cancelAnimationFrame(stageZoomAnimId);
    stageZoomAnimId = 0;
  }
}

function setZoom(nextZoom: any, focalX: any = null, focalY: any = null) {
  cancelStageZoomAnimation();
  const prevZoom = state.zoom;
  const clamped = Math.max(0.45, Math.min(4.5, nextZoom));
  if (focalX !== null && focalY !== null) {
    const { cx, cy } = getStageOrigin();
    const vx = focalX - cx, vy = focalY - cy;
    const ratio = clamped / prevZoom;
    state.panX = vx - (vx - state.panX) * ratio;
    state.panY = vy - (vy - state.panY) * ratio;
  }
  state.zoom = clamped;
  if (Math.abs(state.zoom - 1) < 0.03 && focalX === null) { state.zoom = 1; state.panX = 0; state.panY = 0; }
  applyStageTransform();
}

function resetZoom() {
  cancelStageZoomAnimation();
  state.zoom = 1;
  state.panX = 0;
  state.panY = 0;
  applyStageTransform();
}

function animateResetZoom(durationMs = STAGE_RESET_ANIM_DURATION_MS) {
  cancelStageZoomAnimation();
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const alreadyFit =
    Math.abs(state.zoom - 1) < 0.002 &&
    Math.abs(state.panX) < 0.5 &&
    Math.abs(state.panY) < 0.5;
  if (reducedMotion || alreadyFit || durationMs <= 0) {
    resetZoom();
    return;
  }
  const from = { zoom: state.zoom, panX: state.panX, panY: state.panY };
  const startTime = performance.now();
  const step = (now: any) => {
    const progress = Math.min(1, Math.max(0, (now - startTime) / durationMs));
    const next = interpolateStageReset(from, progress);
    state.zoom = next.zoom;
    state.panX = next.panX;
    state.panY = next.panY;
    applyStageTransform();
    if (progress < 1) {
      stageZoomAnimId = requestAnimationFrame(step);
    } else {
      stageZoomAnimId = 0;
    }
  };
  stageZoomAnimId = requestAnimationFrame(step);
}

function getActivePagePhysicalInches() {
  if (state.paperFormat === 'custom') {
    const div = state.customUnit === 'cm' ? 2.54 : 1;
    const wIn = Math.max(2, Math.min(120, (Number(state.customWidth) || 10) / div));
    const hIn = Math.max(2, Math.min(120, (Number(state.customHeight) || 8) / div));
    return [wIn, hIn];
  }
  const fmt = PAPER_FORMATS[state.paperFormat] || PAPER_FORMATS.letter;
  if (!fmt.supportsOrientation) return [fmt.wIn, fmt.hIn];
  const shortSide = Math.min(fmt.wIn, fmt.hIn), longSide = Math.max(fmt.wIn, fmt.hIn);
  return state.orientation === 'portrait' ? [shortSide, longSide] : [longSide, shortSide];
}

function formatPhysicalDims(wIn: any, hIn: any) {
  return formatPhysicalDimensionsForUnit(wIn, hIn, appSettings.measurementUnit);
}

function computePageFrameDimensions() {
  const [wIn, hIn] = getActivePagePhysicalInches();
  const ws = getWorkspaceViewportSize();
  return computeCanonicalPageMetrics({
    paperFormat: state.paperFormat,
    widthIn: wIn,
    heightIn: hIn,
    viewportW: ws.width,
    viewportH: ws.height,
  });
}

// =========================================================================
  return {
    getCurrentPageCanonicalWidth: () => currentPageCanonicalWidth,
    setCurrentPageCanonicalWidth: (v: number) => { currentPageCanonicalWidth = v; },
    getCurrentPageCanonicalHeight: () => currentPageCanonicalHeight,
    setCurrentPageCanonicalHeight: (v: number) => { currentPageCanonicalHeight = v; },
    getCurrentPageFitScale: () => currentPageFitScale,
    setCurrentPageFitScale: (v: number) => { currentPageFitScale = v; },
    getBasePageFitScale: () => basePageFitScale,
    setBasePageFitScale: (v: number) => { basePageFitScale = v; },
    getZoomHiResTimer: () => zoomHiResTimer,
    setZoomHiResTimer: (v: any) => { zoomHiResTimer = v; },
    getLastZoomRendered: () => lastZoomRendered,
    setLastZoomRendered: (v: number) => { lastZoomRendered = v; },
    getCurrentCoverHeroInfo: () => currentCoverHeroInfo,
    setCurrentCoverHeroInfo: (v: any) => { currentCoverHeroInfo = v; },
    getEffectiveStageScale,
    syncStageOverlayClearance,
    getStageOrigin,
    flushStageTransform,
    applyStageTransform,
    cancelStageZoomAnimation,
    setZoom,
    resetZoom,
    animateResetZoom,
    getActivePagePhysicalInches,
    formatPhysicalDims,
    computePageFrameDimensions,
  };
}
