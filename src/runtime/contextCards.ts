/* eslint-disable */
// Brick Instruction Works — Interactive WebGL Manual Studio Runtime
// Compiled & bundled locally by Vite for GitHub Pages and Neocities deployment.

import { canInsertDividerAfterPage } from '../engine/menuVisibility';
import { MINIFIG_BUILD_CAMERA, MINIFIG_POSE_CAMERA } from '../engine/minifigPose';
import { normalizeMinifigStepStyle } from '../engine/minifigSteps';
import {
  MINIFIG_PLACEMENT_OPTIONS,
  applyMinifigPlacementToChapters,
  normalizeMinifigPlacementMode,
} from '../engine/minifigPlacement';
import { clearAllStepPageBreaks, computeHelpTooltipPosition, countStepPageBreaks, findPageIndexForStep, getPageBreakHelpExplanation, getStepBreakFeedbackMessage, getStepBreakTooltip, hasStepPageBreak, isStepBreakContinuationSlice, toggleStepPageBreakOverride } from '../engine/pageBreaks';
import { CAMERA_ROTATION_STEPS, FOCUS_MODE_OPTIONS, MINIFIG_STYLE_OPTIONS, PAPER_FORMAT_SPECS, clampStepModelScale, clearStepCameraOverride, findMatchingCameraPreset, resolveStepToolbarCapabilities, rotateCameraAzimuth } from '../engine/stepToolbar';
import { getApplyCameraDestructiveNotice, getMergeStepDestructiveNotice, getPartsMoveStepDestructiveNotice, hasCameraAngleOverride, hasCameraFramingOverride, hasCameraZoomOverride, summarizeManualEdits } from '../engine/destructiveActions';
import { clampCoverElevation, clampCoverZoom, createDefaultCompleteMeta, createDefaultCoverMeta, isHeroCameraCustomized, normalizeBackMeta, normalizeCompleteMeta, normalizeCoverMeta, normalizeDesignerNoteMeta } from '../cover/coverLayout';
import { formatAbsRange, formatDualStepLabel, formatStepRangeSpans, getAbsStepNum, getChapterAbsRange, getSectionAbsRange, stepSetToRangeSpans } from '../engine/stepNumbering';
import { clickStepInSelection, computeDragRangeSelection, createStepRangeSelection, resolveDragRangeAction, setStepRangeSelectionSpan } from '../engine/stepRangeSelection';


export function createContextCards(deps: Record<string, any>) {
  const {
    CORNERS,
    applyStageTransform,
    escHtml,
    formatPartCount,
    getActiveStepObj,
    getActiveTheme,
    getAllSteps,
    getBaseDefaultPartOffsets,
    getEffectiveMinifigStyle,
    getPoseOverlayOptsForStep,
    getPreviousPartsForStep,
    getRenderNewPartsForStep,
    getStepCamera,
    openCoverImagePicker,
    openPageSetupModal,
    overviewThumbCache,
    patchActiveTheme,
    pushUndo,
    rebuildPages,
    renderAll,
    renderOverviewModal,
    renderSnapshot,
    resetZoom,
    setStylePopoverOpen,
    showToast,
    state,
    syncStageOverlayClearance,
  } = deps;
// 8. FLOATING CONTEXTUAL CARDS (Scope-Organized: Parts | Camera | Step | Page)
// =========================================================================
function renderScopeBadge(tier: any, label: any) {
  if (tier === 'range') {
    return `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--warning-soft)] text-[var(--warning)] border border-[var(--warning)]/30 whitespace-nowrap shrink-0" title="Affects multiple steps or pages"><svg class="w-2.5 h-2.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg><span>${escHtml(label)}</span></span>`;
  }
  if (tier === 'manual') {
    return `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--info-soft)] text-[var(--info)] border border-[var(--info)]/30 whitespace-nowrap shrink-0" title="Applies across the whole manual"><svg class="w-2.5 h-2.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg><span>${escHtml(label)}</span></span>`;
  }
  return `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--surface-sunken)] text-[var(--muted-foreground)] border border-[var(--border)] whitespace-nowrap shrink-0"><span class="w-1.5 h-1.5 rounded-full bg-current opacity-65"></span><span>${escHtml(label)}</span></span>`;
}

const DESTRUCTIVE_ALERT_SVG = '<svg class="destructive-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>';

function renderDestructiveNoticeHtml(notice: any, { compact = false, extraClass = '' }: any = {}) {
  if (!notice || !notice.message) return '';
  const tone = notice.tone === 'danger' ? 'danger' : notice.tone === 'neutral' ? 'neutral' : 'warning';
  const cls = `destructive-notice${compact ? ' destructive-notice-compact' : ''}${extraClass ? ` ${extraClass}` : ''}`;
  const iconHtml = tone === 'neutral' ? '' : DESTRUCTIVE_ALERT_SVG;
  return `<div role="note" data-tone="${tone}" class="${cls}">${iconHtml}<span class="min-w-0 flex-1">${escHtml(notice.message)}</span></div>`;
}

function applyDestructiveNoticeToEl(elOrId: any, notice: any) {
  const el = typeof elOrId === 'string' ? document.getElementById(elOrId) : elOrId;
  if (!el) return;
  if (!notice || !notice.message) {
    el.classList.add('hidden');
    el.removeAttribute('data-tone');
    el.innerHTML = '';
    return;
  }
  const tone = notice.tone === 'danger' ? 'danger' : notice.tone === 'neutral' ? 'neutral' : 'warning';
  const iconHtml = tone === 'neutral' ? '' : DESTRUCTIVE_ALERT_SVG;
  el.setAttribute('data-tone', tone);
  el.innerHTML = `${iconHtml}<span class="min-w-0 flex-1">${escHtml(notice.message)}</span>`;
  el.classList.remove('hidden');
}

function getCurrentManualEditsSummary() {
  if (!state.model) return summarizeManualEdits({});
  return summarizeManualEdits({
    chapters: state.model.chapters,
    overrides: state.overrides,
    stepInserts: state.stepInserts,
    dividerAfter: state.dividerAfter,
    layoutGroups: state.layoutGroups,
    coverMeta: state.coverMeta,
    completeMeta: state.completeMeta,
    backMeta: state.backMeta,
    modelTitle: state.model.title,
    wordlessMode: state.wordlessMode,
  });
}

let confirmActionResolver: any = null;
let confirmActionPriorFocus: any = null;
let confirmActionChoiceMode = false;

function isConfirmActionDialogOpen() {
  const modal: any = document.getElementById('confirmActionModal');
  return Boolean(modal && !modal.classList.contains('hidden'));
}

function closeConfirmActionDialog(result: any = false) {
  const modal: any = document.getElementById('confirmActionModal');
  if (modal) modal.classList.add('hidden');
  const resolve = confirmActionResolver;
  confirmActionResolver = null;
  const wasChoiceMode = confirmActionChoiceMode;
  confirmActionChoiceMode = false;
  const prior = confirmActionPriorFocus;
  confirmActionPriorFocus = null;
  if (prior && typeof prior.focus === 'function' && document.contains(prior)) {
    try { prior.focus(); } catch (_: any) {}
  }
  if (resolve) {
    if (wasChoiceMode) {
      if (result === true || result === 'confirm') resolve('confirm');
      else if (result === 'secondary') resolve('secondary');
      else resolve('cancel');
    } else {
      resolve(Boolean(result));
    }
  }
}

function showConfirmActionDialogInternal(spec: any, choiceMode: any = false) {
  const modal: any = document.getElementById('confirmActionModal');
  const cardEl: any = document.getElementById('confirmActionCard');
  const iconEl: any = document.getElementById('confirmActionIcon');
  const titleEl: any = document.getElementById('confirmActionTitle');
  const msgEl: any = document.getElementById('confirmActionMessage');
  const detailEl: any = document.getElementById('confirmActionDetail');
  const cancelBtn: any = document.getElementById('confirmActionCancel');
  const secondaryBtn: any = document.getElementById('confirmActionSecondary');
  const confirmBtn: any = document.getElementById('confirmActionConfirm');
  if (!modal || !titleEl || !msgEl || !cancelBtn || !confirmBtn) {
    return Promise.resolve(choiceMode ? 'confirm' : true);
  }
  if (confirmActionResolver) closeConfirmActionDialog(false);
  confirmActionChoiceMode = Boolean(choiceMode);
  confirmActionPriorFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const isWarning = spec.tone === 'warning';
  if (iconEl) {
    iconEl.classList.toggle('bg-[var(--warning-soft)]', isWarning);
    iconEl.classList.toggle('text-[var(--warning)]', isWarning);
    iconEl.classList.toggle('bg-[var(--danger-soft)]', !isWarning);
    iconEl.classList.toggle('text-[var(--danger)]', !isWarning);
  }
  confirmBtn.classList.toggle('bg-[var(--primary)]', isWarning);
  confirmBtn.classList.toggle('hover:bg-[var(--primary-hover)]', isWarning);
  confirmBtn.classList.toggle('text-[var(--primary-foreground)]', isWarning);
  confirmBtn.classList.toggle('bg-[var(--danger)]', !isWarning);
  confirmBtn.classList.toggle('hover:opacity-95', !isWarning);
  confirmBtn.classList.toggle('text-white', !isWarning);
  const secondaryLabel = choiceMode ? String(spec.secondaryLabel || '').trim() : '';
  const hasSecondary = Boolean(choiceMode && secondaryLabel && secondaryBtn);
  if (cardEl) {
    cardEl.classList.toggle('max-w-[520px]', hasSecondary);
    cardEl.classList.toggle('max-w-[420px]', !hasSecondary);
  }
  if (secondaryBtn) {
    secondaryBtn.textContent = secondaryLabel;
    secondaryBtn.classList.toggle('hidden', !hasSecondary);
  }
  titleEl.textContent = spec.title || 'Are you sure?';
  msgEl.textContent = spec.message || '';
  if (detailEl) {
    const detailTxt = (spec.detail || '').trim();
    detailEl.textContent = detailTxt;
    detailEl.classList.toggle('hidden', !detailTxt);
  }
  cancelBtn.textContent = spec.cancelLabel || 'Cancel';
  confirmBtn.textContent = spec.confirmLabel || 'Confirm';
  modal.classList.remove('hidden');
  requestAnimationFrame(() => cancelBtn.focus());
  return new Promise<any>((resolve: any) => {
    confirmActionResolver = resolve;
  });
}

function openConfirmActionDialog(spec: any) {
  if (!spec) return Promise.resolve(true);
  return showConfirmActionDialogInternal(spec, false);
}

function openChoiceActionDialog(spec: any) {
  if (!spec) return Promise.resolve('confirm');
  return showConfirmActionDialogInternal(spec, true);
}

const confirmActionModalEl: any = document.getElementById('confirmActionModal');
if (confirmActionModalEl) {
  confirmActionModalEl.onclick = (e: any) => {
    if (e.target === confirmActionModalEl) closeConfirmActionDialog(false);
  };
}
const confirmActionCancelBtnEl: any = document.getElementById('confirmActionCancel');
if (confirmActionCancelBtnEl) confirmActionCancelBtnEl.onclick = () => closeConfirmActionDialog(false);
const confirmActionSecondaryBtnEl: any = document.getElementById('confirmActionSecondary');
if (confirmActionSecondaryBtnEl) confirmActionSecondaryBtnEl.onclick = () => closeConfirmActionDialog('secondary');
const confirmActionConfirmBtnEl: any = document.getElementById('confirmActionConfirm');
if (confirmActionConfirmBtnEl) confirmActionConfirmBtnEl.onclick = () => closeConfirmActionDialog(true);

// Visual Cube + Simple Stylized Camera SVG icons shared across Cover, Build Complete & Step Camera controls
function buildCameraViewSvg(kind: any) {
  if (kind === 'top') {
    return `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="8" y="2" width="8" height="4.5" rx="1.2" fill="currentColor"/>
      <path d="M10.5 6.5 9 9.5h6l-1.5-3" fill="currentColor" opacity="0.5"/>
      <path d="M12 11.5 18 14.5 12 17.5 6 14.5 12 11.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M6 14.5V19.5L12 22.5L18 19.5V14.5M12 17.5V22.5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
    </svg>`;
  }
  if (kind === 'bottom') {
    return `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 1.5 18 4.5 12 7.5 6 4.5 12 1.5Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M6 4.5V9.5L12 12.5L18 9.5V4.5M12 7.5V12.5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M10.5 17.5 9 14.5h6l-1.5 3" fill="currentColor" opacity="0.5"/>
      <rect x="8" y="17.5" width="8" height="4.5" rx="1.2" fill="currentColor"/>
    </svg>`;
  }
  const camPos = ({
    se: { x: 18.5, y: 18.5, ray: 'M15.8 16.2 13.8 14.6' },
    ne: { x: 18.5, y: 5.5,  ray: 'M15.8 7.8 13.8 9.4' },
    nw: { x: 5.5,  y: 5.5,  ray: 'M8.2 7.8 10.2 9.4' },
    sw: { x: 5.5,  y: 18.5, ray: 'M8.2 16.2 10.2 14.6' },
  } as Record<string, any>)[kind] || { x: 18.5, y: 18.5, ray: 'M15.8 16.2 13.8 14.6' };
  return `<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 7.2 16.4 9.5 12 11.8 7.6 9.5 12 7.2Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M7.6 9.5V14.5L12 16.8L16.4 14.5V9.5M12 11.8V16.8" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="${camPos.ray}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
    <rect x="${(camPos.x - 3).toFixed(1)}" y="${(camPos.y - 2.3).toFixed(1)}" width="6" height="4.6" rx="1.2" fill="currentColor"/>
    <circle cx="${camPos.x}" cy="${camPos.y}" r="1.1" fill="var(--card)"/>
  </svg>`;
}

function buildCameraRotateSvg(kind: any) {
  if (kind === 'ccw') {
    return `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
      <path d="M3 3v5h5"/>
    </svg>`;
  }
  return `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M21 12a9 9 0 1 1-3-6.7L21 8"/>
    <path d="M21 3v5h-5"/>
  </svg>`;
}

function renderZoomStepperHtml({ downId, upId, pct, downLabel, upLabel }: any) {
  return `<div class="inline-flex items-center gap-0.5 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] p-0.5">
    <button type="button" id="${downId}" aria-label="${escHtml(downLabel)}" title="${escHtml(downLabel)}" class="w-6 h-6 rounded bg-[var(--card)] hover:bg-[var(--surface-hover)] font-bold flex items-center justify-center cursor-pointer">−</button>
    <span class="font-mono text-[11px] font-bold tabular-nums min-w-[40px] text-center">${pct}%</span>
    <button type="button" id="${upId}" aria-label="${escHtml(upLabel)}" title="${escHtml(upLabel)}" class="w-6 h-6 rounded bg-[var(--card)] hover:bg-[var(--surface-hover)] font-bold flex items-center justify-center cursor-pointer">+</button>
  </div>`;
}

function insertDividerAfterCurrentPage(page: any) {
  if (!state.model || !canInsertDividerAfterPage(page, state.dividerAfter)) return false;
  pushUndo();
  state.dividerAfter[page.id] = { title: state.wordlessMode ? '' : 'Next Section', note: '' };
  renderAll();
  showToast('Inserted divider page after current page.');
  return true;
}

function renderContextOverlay(page: any) {
  const box: any = document.getElementById('contextOverlay');
  box.innerHTML = '';
  box.classList.remove('is-orbit-dragging');

  // PARTS LIST: Edited directly via the bottom mode pill ("Customize Parts List" -> #bomSetupModal)
  if (page.kind === 'bom') {
    box.classList.add('hidden');
    return;
  }

  if (state.mode === 'pan') { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');

  const icoClose = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  const icoSpark = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>';
  const icoOrbit = '<svg class="w-3.5 h-3.5 text-[var(--primary)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 1-15.5 6.3"/><path d="M3 12a9 9 0 0 1 15.5-6.3"/><polyline points="3 16 3 12 7 12"/><polyline points="21 8 21 12 17 12"/></svg>';

  // =========================================================================
  // COVER & BUILD COMPLETE — CAMERA MODE (Full Orbit + Top/Bottom + Angles + Zoom)
  // =========================================================================
  if ((page.kind === 'cover' || page.kind === 'complete') && state.mode === 'camera') {
    const isCover = page.kind === 'cover';
    if (isCover) state.coverMeta = normalizeCoverMeta(state.coverMeta, !state.wordlessMode);
    else state.completeMeta = normalizeCompleteMeta(state.completeMeta);
    const meta = isCover ? state.coverMeta : state.completeMeta;
    const defaults = isCover ? createDefaultCoverMeta() : createDefaultCompleteMeta();
    const clampedZoom = clampCoverZoom(meta.zoom ?? 1.0);
    const zoomPct = Math.round(clampedZoom * 100);
    const customized = isHeroCameraCustomized(meta, defaults);
    const isBottom = meta.el < 0;
    const heroReadoutText = `${((Math.round(meta.az) % 360) + 360) % 360}° / ${Math.round(meta.el)}°`;

    box.innerHTML = `
      <div class="pointer-events-auto studio-surface rounded-xl p-2.5 sm:p-3.5 w-full space-y-1.5 sm:space-y-2.5 text-xs">
        <div class="hidden sm:flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-2 flex-wrap min-w-0">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--primary-soft)] border border-[var(--primary-border)] text-[var(--foreground)] font-extrabold text-xs tracking-tight">
              ${icoOrbit}
              <span>Drag 3D model to orbit</span>
            </span>
            ${renderScopeBadge('local', isCover ? 'Cover Page' : 'Build Complete')}
            <span id="heroCamReadout" class="hero-cam-readout font-mono text-[11px] font-semibold text-[var(--muted-foreground)] tabular-nums shrink-0">${heroReadoutText}</span>
          </div>
        </div>
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap">
          <span class="hidden sm:inline text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">View</span>
          <div class="inline-flex rounded-md bg-[var(--surface-sunken)] p-0.5 text-[11px] sm:text-xs font-semibold gap-0.5 shrink-0">
            <button type="button" id="heroCamTop" title="Look down from above" class="px-1.5 sm:px-2 py-1 rounded inline-flex items-center gap-1 transition-colors cursor-pointer ${!isBottom ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)]'}">${buildCameraViewSvg('top')}<span>Top</span></button>
            <button type="button" id="heroCamBot" title="Flip model upside down" class="px-1.5 sm:px-2 py-1 rounded inline-flex items-center gap-1 transition-colors cursor-pointer ${isBottom ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)]'}">${buildCameraViewSvg('bottom')}<span class="sm:hidden">Bot</span><span class="hidden sm:inline">Bottom</span></button>
          </div>
          <div class="w-px h-4 bg-[var(--border)] shrink-0 sm:hidden" aria-hidden="true"></div>
          <span class="hidden sm:inline text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] ml-1 mr-0.5">Rotate</span>
          ${CAMERA_ROTATION_STEPS.map((r: any) => `<button type="button" data-hero-rotate="${r.deltaDeg}" title="${escHtml(r.title)}" class="hero-rotate-btn px-1.5 sm:px-2 py-1 rounded-md text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] active:bg-[var(--primary-soft)] active:text-[var(--primary)]"><span class="hidden sm:inline-flex">${buildCameraRotateSvg(r.icon)}</span><span class="font-mono">${r.label}</span></button>`).join('')}
          ${customized ? `<button id="heroResetCam" type="button" title="Reset camera to default" class="px-2 sm:px-2.5 py-1 rounded-md bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] text-[11px] sm:text-xs font-semibold shrink-0 cursor-pointer"><span class="sm:hidden">Reset</span><span class="hidden sm:inline">Reset Camera</span></button>` : ''}
        </div>
        <div class="flex items-center justify-between gap-2 pt-1.5 sm:pt-2 border-t border-[var(--border)]">
          <div class="flex items-center gap-1.5 sm:gap-2">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Zoom</span>
            ${renderZoomStepperHtml({ downId: 'heroZoomOut', upId: 'heroZoomIn', pct: zoomPct, downLabel: 'Zoom model out', upLabel: 'Zoom model in' })}
          </div>
          <span class="sm:hidden hero-cam-readout font-mono text-[10px] font-semibold text-[var(--muted-foreground)] tabular-nums shrink-0">${heroReadoutText}</span>
        </div>
      </div>`;

    box.querySelector('#heroCamTop').onclick = () => {
      pushUndo();
      meta.el = clampCoverElevation(meta.el < 0 ? Math.abs(meta.el) || defaults.el : (meta.el || defaults.el));
      overviewThumbCache.bumpEpoch();
      renderAll();
    };
    box.querySelector('#heroCamBot').onclick = () => {
      pushUndo();
      meta.el = clampCoverElevation(meta.el >= 0 ? -(Math.abs(meta.el) || 24) : meta.el);
      overviewThumbCache.bumpEpoch();
      renderAll();
    };
    box.querySelectorAll('.hero-rotate-btn').forEach((b: any) => {
      b.onclick = () => {
        const deltaDeg = Number(b.getAttribute('data-hero-rotate'));
        if (!Number.isFinite(deltaDeg)) return;
        pushUndo();
        meta.az = rotateCameraAzimuth(meta.az, deltaDeg);
        meta.el = clampCoverElevation(meta.el);
        overviewThumbCache.bumpEpoch();
        renderAll();
      };
    });
    box.querySelector('#heroZoomOut').onclick = () => {
      pushUndo();
      meta.zoom = clampCoverZoom((meta.zoom ?? 1.0) - 0.1);
      overviewThumbCache.bumpEpoch();
      renderAll();
    };
    box.querySelector('#heroZoomIn').onclick = () => {
      pushUndo();
      meta.zoom = clampCoverZoom((meta.zoom ?? 1.0) + 0.1);
      overviewThumbCache.bumpEpoch();
      renderAll();
    };
    const resetBtn: any = box.querySelector('#heroResetCam');
    if (resetBtn) {
      resetBtn.onclick = () => {
        pushUndo();
        meta.az = defaults.az;
        meta.el = defaults.el;
        meta.zoom = defaults.zoom;
        overviewThumbCache.bumpEpoch();
        renderAll();
      };
    }
    return;
  }

  // =========================================================================
  // COVER / BUILD COMPLETE / BACK COVER — PAGE MODE (Content & Branding Only)
  // =========================================================================
  if (page.kind === 'cover' || page.kind === 'complete' || page.kind === 'back') {
    const isCover = page.kind === 'cover';
    const isComplete = page.kind === 'complete';
    const isBack = page.kind === 'back';
    if (isCover) state.coverMeta = normalizeCoverMeta(state.coverMeta, !state.wordlessMode);
    if (isComplete) state.completeMeta = normalizeCompleteMeta(state.completeMeta);
    if (isBack) state.backMeta = normalizeBackMeta(state.backMeta);
    const meta = isCover ? state.coverMeta : isComplete ? state.completeMeta : state.backMeta;
    const defaultTitle = isCover ? state.model.title : 'Build Complete!';

    if (isCover) {
      const showCoverText = meta.showText !== false;
      const hasCreatorLogo = Boolean(meta.creatorLogoSrc);
      const hasThemeImg = Boolean(meta.themeImageSrc);
      const hasBg = Boolean(meta.bgSrc);
      const paperSpec = PAPER_FORMAT_SPECS[state.paperFormat] || PAPER_FORMAT_SPECS.screen;
      const orientTxt = paperSpec.supportsOrientation ? (state.orientation === 'portrait' ? 'Portrait' : 'Landscape') : '';
      const manualSummary = [paperSpec.shortName, orientTxt].filter(Boolean).join(' · ');
      box.innerHTML = `
        <div class="pointer-events-auto studio-surface rounded-xl p-3.5 w-full space-y-2.5 text-xs">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="font-bold">Cover Page</span>
            ${renderScopeBadge('local', 'This Page')}
          </div>
          <div class="grid grid-cols-2 gap-2 ${showCoverText ? '' : 'hidden'}">
            <input id="covTitleIn" value="${escHtml(meta.title || defaultTitle)}" placeholder="Model name" class="px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" />
            <input id="covSubIn" value="${escHtml(meta.subtitle || '')}" placeholder="Subtitle (optional)" class="px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" />
          </div>
          <div class="flex items-center gap-1.5 flex-wrap">
            <button id="covTextToggle" type="button" title="Show or hide front cover title and subtitle" class="px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${showCoverText ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">Title Text</button>
            <div class="inline-flex items-center rounded-md overflow-hidden ${hasCreatorLogo ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">
              <button id="covCreatorLogoBtn" type="button" class="px-2.5 py-1.5 font-semibold cursor-pointer">Creator Logo</button>
              ${hasCreatorLogo ? `<button id="covCreatorLogoClr" type="button" title="Remove creator logo" aria-label="Remove creator logo" class="pr-2 pl-1 py-1.5 flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer">${icoClose}</button>` : ''}
            </div>
            <div class="inline-flex items-center rounded-md overflow-hidden ${hasThemeImg ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">
              <button id="covThemeImgBtn" type="button" title="Upload top-right series or theme logo" class="px-2.5 py-1.5 font-semibold cursor-pointer">Series / Theme Logo</button>
              ${hasThemeImg ? `<button id="covThemeImgClr" type="button" title="Remove series or theme logo" aria-label="Remove series or theme logo" class="pr-2 pl-1 py-1.5 flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer">${icoClose}</button>` : ''}
            </div>
            <div class="inline-flex items-center rounded-md overflow-hidden ${hasBg ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">
              <button id="covBgBtn" type="button" class="px-2.5 py-1.5 font-semibold cursor-pointer">Background Image</button>
              ${hasBg ? `<button id="covBgClr" type="button" title="Remove background image" aria-label="Remove background image" class="pr-2 pl-1 py-1.5 flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer">${icoClose}</button>` : ''}
            </div>
          </div>
          <div class="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2 min-w-0 flex-1">
              ${renderScopeBadge('manual', 'All Pages')}
              <span class="font-mono text-[11px] text-[var(--muted-foreground)] truncate">${escHtml(manualSummary)}</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button id="covOpenPageSetupBtn" type="button" class="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] font-semibold cursor-pointer">Page Setup…</button>
              <button id="covOpenStyleBtn" type="button" class="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] font-semibold cursor-pointer">Style…</button>
            </div>
          </div>
        </div>`;

      box.querySelector('#covOpenPageSetupBtn').onclick = () => openPageSetupModal();
      box.querySelector('#covOpenStyleBtn').onclick = () => setStylePopoverOpen(true);
      box.querySelector('#covTextToggle').onclick = () => { pushUndo(); meta.showText = !(meta.showText !== false); overviewThumbCache.bumpEpoch(); renderAll(); };
      box.querySelector('#covTitleIn').onchange = (e: any) => { pushUndo(); meta.title = e.target.value; renderAll(); };
      box.querySelector('#covSubIn').onchange = (e: any) => { pushUndo(); meta.subtitle = e.target.value; renderAll(); };
      box.querySelector('#covCreatorLogoBtn').onclick = () => openCoverImagePicker('creatorLogo');
      const clrCreator: any = box.querySelector('#covCreatorLogoClr');
      if (clrCreator) clrCreator.onclick = () => { pushUndo(); meta.creatorLogoSrc = null; renderAll(); };
      box.querySelector('#covThemeImgBtn').onclick = () => openCoverImagePicker('themeImage');
      const clrTheme: any = box.querySelector('#covThemeImgClr');
      if (clrTheme) clrTheme.onclick = () => { pushUndo(); meta.themeImageSrc = null; renderAll(); };
      box.querySelector('#covBgBtn').onclick = () => openCoverImagePicker('bg');
      const clrBg: any = box.querySelector('#covBgClr');
      if (clrBg) clrBg.onclick = () => { pushUndo(); meta.bgSrc = null; renderAll(); };
      return;
    }

    const hasBg = Boolean(meta.bgSrc);
    const showCompText = meta.showText !== false;
    const paperSpec = PAPER_FORMAT_SPECS[state.paperFormat] || PAPER_FORMAT_SPECS.screen;
    const orientTxt = paperSpec.supportsOrientation ? (state.orientation === 'portrait' ? 'Portrait' : 'Landscape') : '';
    const manualSummary = [paperSpec.shortName, orientTxt].filter(Boolean).join(' · ');
    box.innerHTML = `
      <div class="pointer-events-auto studio-surface rounded-xl p-3.5 w-full space-y-2.5 text-xs">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-2">
            <span class="font-bold">${isComplete ? 'Build Complete Page' : 'Back Cover'}</span>
            ${renderScopeBadge('local', 'This Page')}
          </div>
          <div class="flex items-center gap-1.5 flex-wrap">
            ${isComplete ? `
              <button id="compToggleText" type="button" class="px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${showCompText ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">Text</button>
              <button id="compToggleFw" type="button" class="px-2.5 py-1.5 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer ${meta.showFireworks !== false ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">${icoSpark}<span>Fireworks</span></button>
            ` : ''}
            <div class="inline-flex items-center rounded-md overflow-hidden ${hasBg ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">
              <button id="covBgBtn" type="button" class="px-2.5 py-1.5 font-semibold cursor-pointer">Background Image</button>
              ${hasBg ? `<button id="covBgClr" type="button" title="Remove background image" aria-label="Remove background image" class="pr-2 pl-1 py-1.5 flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer">${icoClose}</button>` : ''}
            </div>
          </div>
        </div>
        ${!isBack ? `
          <div class="grid grid-cols-2 gap-2 ${showCompText ? '' : 'hidden'}">
            <input id="covTitleIn" value="${escHtml(meta.title || defaultTitle)}" placeholder="Title" class="px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" />
            <input id="covSubIn" value="${escHtml(meta.subtitle || '')}" placeholder="Subtitle" class="px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" />
          </div>
        ` : ''}
        <div class="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-2 min-w-0 flex-1">
            ${renderScopeBadge('manual', 'All Pages')}
            <span class="font-mono text-[11px] text-[var(--muted-foreground)] truncate">${escHtml(manualSummary)}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="covOpenPageSetupBtn" type="button" class="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] font-semibold cursor-pointer">Page Setup…</button>
            <button id="covOpenStyleBtn" type="button" class="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] font-semibold cursor-pointer">Style…</button>
          </div>
        </div>
      </div>`;
    box.querySelector('#covOpenPageSetupBtn').onclick = () => openPageSetupModal();
    box.querySelector('#covOpenStyleBtn').onclick = () => setStylePopoverOpen(true);
    const titleIn: any = box.querySelector('#covTitleIn');
    if (titleIn) titleIn.onchange = (e: any) => { pushUndo(); meta.title = e.target.value; renderAll(); };
    const subIn: any = box.querySelector('#covSubIn');
    if (subIn) subIn.onchange = (e: any) => { pushUndo(); meta.subtitle = e.target.value; renderAll(); };
    const tText: any = box.querySelector('#compToggleText');
    if (tText) tText.onclick = () => { pushUndo(); meta.showText = !(meta.showText !== false); overviewThumbCache.bumpEpoch(); renderAll(); };
    const tFw: any = box.querySelector('#compToggleFw');
    if (tFw) tFw.onclick = () => { pushUndo(); meta.showFireworks = !(meta.showFireworks !== false); renderAll(); };
    box.querySelector('#covBgBtn').onclick = () => openCoverImagePicker('bg');
    const clrBg: any = box.querySelector('#covBgClr');
    if (clrBg) clrBg.onclick = () => { pushUndo(); meta.bgSrc = null; renderAll(); };
    return;
  }

  // DESIGNER'S NOTE — PAGE MODE
  if (page.kind === 'spec_sheet') {
    state.designerNoteMeta = normalizeDesignerNoteMeta(state.designerNoteMeta);
    const meta = state.designerNoteMeta;
    const defaultHeading = state.model?.title || 'About This Model';
    const hasImg = Boolean(meta.imageSrc);
    const showSpecs = meta.showSpecs !== false;
    const paperSpec = PAPER_FORMAT_SPECS[state.paperFormat] || PAPER_FORMAT_SPECS.screen;
    const orientTxt = paperSpec.supportsOrientation ? (state.orientation === 'portrait' ? 'Portrait' : 'Landscape') : '';
    const manualSummary = [paperSpec.shortName, orientTxt].filter(Boolean).join(' · ');
    box.innerHTML = `
      <div class="pointer-events-auto studio-surface rounded-xl p-3.5 w-full space-y-2.5 text-xs">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="font-bold">Designer's Note</span>
          ${renderScopeBadge('local', 'This Page')}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input id="dnHeadingIn" value="${escHtml(meta.heading || '')}" placeholder="${escHtml(defaultHeading)}" class="px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" />
          <input id="dnAuthorIn" value="${escHtml(meta.author || '')}" placeholder="Designer name (optional)" class="px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" />
        </div>
        <textarea id="dnBodyIn" rows="3" placeholder="Share the story, inspiration, or building notes behind this model…" class="w-full px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)] resize-y leading-relaxed">${escHtml(meta.body || '')}</textarea>
        <div class="flex items-center gap-1.5 flex-wrap">
          <button id="dnSpecsToggle" type="button" title="Show or hide piece count and dimensions footer" class="px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${showSpecs ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">Model Specs</button>
          <div class="inline-flex items-center rounded-md overflow-hidden ${hasImg ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">
            <button id="dnImgBtn" type="button" title="Upload a custom photo or illustration instead of the 3D render" class="px-2.5 py-1.5 font-semibold cursor-pointer">Custom Photo</button>
            ${hasImg ? `<button id="dnImgClr" type="button" title="Remove custom photo" aria-label="Remove custom photo" class="pr-2 pl-1 py-1.5 flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer">${icoClose}</button>` : ''}
          </div>
        </div>
        <div class="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-2 min-w-0 flex-1">
            ${renderScopeBadge('manual', 'All Pages')}
            <span class="font-mono text-[11px] text-[var(--muted-foreground)] truncate">${escHtml(manualSummary)}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button id="dnOpenPageSetupBtn" type="button" class="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] font-semibold cursor-pointer">Page Setup…</button>
            <button id="dnOpenStyleBtn" type="button" class="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] font-semibold cursor-pointer">Style…</button>
          </div>
        </div>
      </div>`;
    box.querySelector('#dnOpenPageSetupBtn').onclick = () => openPageSetupModal();
    box.querySelector('#dnOpenStyleBtn').onclick = () => setStylePopoverOpen(true);
    box.querySelector('#dnHeadingIn').onchange = (e: any) => { pushUndo(); meta.heading = e.target.value; overviewThumbCache.bumpEpoch(); renderAll(); };
    box.querySelector('#dnAuthorIn').onchange = (e: any) => { pushUndo(); meta.author = e.target.value; overviewThumbCache.bumpEpoch(); renderAll(); };
    box.querySelector('#dnBodyIn').onchange = (e: any) => { pushUndo(); meta.body = e.target.value; overviewThumbCache.bumpEpoch(); renderAll(); };
    box.querySelector('#dnSpecsToggle').onclick = () => { pushUndo(); meta.showSpecs = !(meta.showSpecs !== false); overviewThumbCache.bumpEpoch(); renderAll(); };
    box.querySelector('#dnImgBtn').onclick = () => openCoverImagePicker('designerNote');
    const clrImg: any = box.querySelector('#dnImgClr');
    if (clrImg) clrImg.onclick = () => { pushUndo(); meta.imageSrc = null; overviewThumbCache.bumpEpoch(); renderAll(); };
    return;
  }

  // DIVIDER — PAGE MODE
  if (page.kind === 'divider') {
    const d = state.dividerAfter[page.sourcePgId] || { title:'Section Divider', note:'' };
    box.innerHTML = `
      <div class="pointer-events-auto studio-surface rounded-xl p-3.5 w-full space-y-2.5 text-xs">
        <div class="flex justify-between items-center gap-2">
          <div class="flex items-center gap-2">
            <span class="font-bold">Divider Page</span>
            ${renderScopeBadge('local', 'This Page')}
          </div>
          <button id="delDividerBtn" type="button" class="px-3 py-1.5 rounded-md bg-[var(--danger-soft)] text-[var(--danger)] font-semibold cursor-pointer">Delete Page</button>
        </div>
        <input id="divTitleIn" value="${escHtml(d.title)}" class="w-full px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" placeholder="Divider Title" />
        <input id="divNoteIn" value="${escHtml(d.note || '')}" class="w-full px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" placeholder="Optional note…" />
      </div>`;
    box.querySelector('#divTitleIn').onchange = (e: any) => { pushUndo(); state.dividerAfter[page.sourcePgId].title = e.target.value; renderAll(); };
    box.querySelector('#divNoteIn').onchange = (e: any) => { pushUndo(); state.dividerAfter[page.sourcePgId].note = e.target.value; renderAll(); };
    box.querySelector('#delDividerBtn').onclick = () => { pushUndo(); delete state.dividerAfter[page.sourcePgId]; state.pageIdx = Math.max(0, state.pageIdx - 1); renderAll(); };
    return;
  }

  if (page.kind !== 'steps') { box.classList.add('hidden'); return; }
  const active = getActiveStepObj();
  if (!active) { box.classList.add('hidden'); return; }
  const { ch, step } = active;
  const ov = state.overrides[step.id] || {};
  const slots = page.slots || [];

  // =========================================================================
  // STEP PAGES — PARTS MODE (Part-Level Controls + Clearly Scoped Split/Move)
  // =========================================================================
  if (state.mode === 'parts') {
    const selCount = state.selectedPartIds.size;
    if (selCount === 0) {
      box.innerHTML = `
        <div class="pointer-events-auto studio-surface rounded-xl px-3.5 py-2.5 w-full space-y-2 text-xs">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-2 h-2 rounded-full bg-[var(--primary)] shrink-0"></span>
              <span class="font-semibold">Tap parts in the 3D step or Parts Box to nudge, tilt, or split them</span>
            </div>
            ${renderScopeBadge('local', `Step ${step.num}`)}
          </div>
          ${slots.length > 1 ? `
            <div class="flex items-center gap-1 flex-wrap">
              <span class="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] mr-0.5">Active</span>
              ${slots.map((sl: any) => `<button type="button" data-parts-slot="${sl.step.id}" class="parts-slot-btn px-2 py-0.5 rounded-md font-semibold cursor-pointer ${sl.step.id === step.id ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}">Step ${sl.step.num}</button>`).join('')}
            </div>` : ''}
        </div>`;
      box.querySelectorAll('.parts-slot-btn').forEach((b: any) => {
        b.onclick = () => {
          const sid = b.getAttribute('data-parts-slot');
          if (sid && state.selectedStepId !== sid) { state.selectedStepId = sid; state.selectedPartIds.clear(); renderAll(); }
        };
      });
      return;
    }

    const selectedPartIdsArr = Array.from<any>(state.selectedPartIds);
    const firstId = selectedPartIdsArr[0];
    const baseDefOffs = getBaseDefaultPartOffsets(step);
    const pOv = ov.partOffsets?.[firstId] || baseDefOffs?.[firstId] || { x:0, y:0, z:0, tilt:0, arrow:true };
    const studY = Math.round((pOv.y || 0) / 20);
    const studX = Math.round((pOv.x || 0) / 20);
    const studZ = Math.round((pOv.z || 0) / 20);
    const tiltDeg = Math.round(pOv.tilt || 0);
    const moveStepNotice = getPartsMoveStepDestructiveNotice({
      stepNum: step.num,
      totalPartsInStep: step.parts.length,
      selectedPartCount: selCount,
      override: ov,
      defaultPartOffsets: baseDefOffs,
      insertCount: (state.stepInserts[step.id] || []).length,
      hasSubassembly: Boolean(step.subassembly),
    });
    const icoArrUp = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m6 11 6-6 6 6"/></svg>';
    const icoArrDown = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m18 13-6 6-6-6"/></svg>';
    const icoArrLeft = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m11 18-6-6 6-6"/></svg>';
    const icoArrRight = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
    const icoArrFwd = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M17 7 7 17"/><path d="M16 17H7V8"/></svg>';
    const icoArrBack = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';
    const icoTiltL = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="10" width="10" height="7" rx="1.2" transform="rotate(-16 12 13.5)" fill="currentColor" fill-opacity="0.14"/><path d="M6.5 6.5A8 8 0 0 1 16 5"/><path d="M6.5 3.5v3.5H10"/></svg>';
    const icoTiltR = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="10" width="10" height="7" rx="1.2" transform="rotate(16 12 13.5)" fill="currentColor" fill-opacity="0.14"/><path d="M17.5 6.5A8 8 0 0 0 8 5"/><path d="M17.5 3.5v3.5H14"/></svg>';

    box.innerHTML = `
      <div class="pointer-events-auto studio-surface rounded-xl p-3.5 w-full max-h-[46vh] overflow-y-auto space-y-2.5 text-xs">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-2 min-w-0">
            <span class="font-bold text-[var(--primary)]">${formatPartCount(selCount)} selected · Step ${step.num}</span>
            ${renderScopeBadge('local', 'Selected Parts')}
          </div>
          <div class="flex items-center gap-1.5">
            <button id="btnToggleArrow" type="button" class="px-2.5 py-1 rounded-md border text-xs font-semibold cursor-pointer ${pOv.arrow !== false ? 'bg-[var(--primary-soft)] border-[var(--primary)] text-[var(--primary)]' : 'border-[var(--border)] bg-[var(--surface-sunken)]'}">Arrow ${pOv.arrow !== false ? 'On' : 'Off'}</button>
            <button id="btnResetSelPos" type="button" class="px-2.5 py-1 rounded-md bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] text-xs font-semibold cursor-pointer">Reset</button>
            <button id="btnClearSel" type="button" aria-label="Clear selection" class="w-7 h-7 rounded-md bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] flex items-center justify-center cursor-pointer">${icoClose}</button>
          </div>
        </div>

        <!-- Part-Level Placement: Visual 3D Axis Move Pad + Brick Tilt -->
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-1.5 flex-wrap">
            <div class="inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)]" title="Move Up / Down">
              <span class="px-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--success)]">Up/Dn</span>
              <button data-nudge="0,20,0" type="button" class="nudge-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--success)] flex items-center justify-center cursor-pointer" title="Lift Up 1 stud" aria-label="Lift Up">${icoArrUp}</button>
              <button data-nudge="0,-20,0" type="button" class="nudge-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--success)] flex items-center justify-center cursor-pointer" title="Lower 1 stud" aria-label="Lower">${icoArrDown}</button>
              ${studY !== 0 ? `<span class="px-1 font-mono text-[10px] font-bold">${studY > 0 ? `+${studY}` : studY}</span>` : ''}
            </div>
            <div class="inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)]" title="Move Left / Right">
              <span class="px-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--primary)]">L/R</span>
              <button data-nudge="-20,0,0" type="button" class="nudge-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--primary)] flex items-center justify-center cursor-pointer" title="Move Left 1 stud" aria-label="Left">${icoArrLeft}</button>
              <button data-nudge="20,0,0" type="button" class="nudge-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--primary)] flex items-center justify-center cursor-pointer" title="Move Right 1 stud" aria-label="Right">${icoArrRight}</button>
              ${studX !== 0 ? `<span class="px-1 font-mono text-[10px] font-bold">${studX > 0 ? `+${studX}` : studX}</span>` : ''}
            </div>
            <div class="inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)]" title="Move Forward / Back">
              <span class="px-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--info)]">Depth</span>
              <button data-nudge="0,0,20" type="button" class="nudge-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--info)] flex items-center justify-center cursor-pointer" title="Move Forward 1 stud" aria-label="Forward">${icoArrFwd}</button>
              <button data-nudge="0,0,-20" type="button" class="nudge-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--info)] flex items-center justify-center cursor-pointer" title="Move Back 1 stud" aria-label="Back">${icoArrBack}</button>
              ${studZ !== 0 ? `<span class="px-1 font-mono text-[10px] font-bold">${studZ > 0 ? `+${studZ}` : studZ}</span>` : ''}
            </div>
          </div>
          <div class="inline-flex items-center gap-1 p-0.5 rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)]" title="Tilt selected part">
            <span class="px-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Tilt</span>
            <button data-tilt="-15" type="button" class="tilt-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] flex items-center justify-center cursor-pointer" title="Tilt Left −15°" aria-label="Tilt Left">${icoTiltL}</button>
            <span class="font-mono text-[11px] font-bold min-w-[30px] text-center">${tiltDeg > 0 ? `+${tiltDeg}°` : `${tiltDeg}°`}</span>
            <button data-tilt="15" type="button" class="tilt-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] flex items-center justify-center cursor-pointer" title="Tilt Right +15°" aria-label="Tilt Right">${icoTiltR}</button>
          </div>
        </div>

        <!-- Cross-Step Reorganization (Explicitly marked as affecting other steps) -->
        <div class="pt-2.5 border-t border-[var(--border)] space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Move or Split Selected Parts</span>
            ${renderScopeBadge('range', 'Affects Other Steps')}
          </div>
          <div class="flex items-center gap-1.5 flex-wrap">
            <button id="actNewBefore" type="button" class="px-2.5 py-1.5 rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] font-semibold cursor-pointer">New Step Before</button>
            <button id="actNewAfter" type="button" class="px-2.5 py-1.5 rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] font-semibold cursor-pointer">New Step After</button>
            <button id="actMoveStep" type="button" class="px-2.5 py-1.5 rounded-md bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] font-semibold cursor-pointer">Move to Step…</button>
            <button id="actMakeSub" type="button" class="px-2.5 py-1.5 rounded-md bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] font-semibold cursor-pointer">Make Submodel</button>
          </div>
          ${renderDestructiveNoticeHtml(moveStepNotice, { compact: true })}
        </div>
      </div>`;

    const nudgeSelected = (dx: any, dy: any, dz: any, dtilt: any) => {
      pushUndo();
      const curOv = state.overrides[step.id] || {};
      const po = { ...(curOv.partOffsets || {}) };
      for (const id of state.selectedPartIds) {
        const cur = po[id] || baseDefOffs?.[id] || { x:0, y:0, z:0, tilt:0, arrow:true };
        po[id] = { x: cur.x + dx, y: cur.y + dy, z: cur.z + dz, tilt: cur.tilt + dtilt, arrow: cur.arrow };
      }
      state.overrides[step.id] = { ...curOv, partOffsets: po };
      renderAll();
    };
    box.querySelectorAll('.nudge-btn').forEach((b: any) => {
      b.onclick = () => { const [dx,dy,dz] = b.getAttribute('data-nudge').split(',').map(Number); nudgeSelected(dx,dy,dz,0); };
    });
    box.querySelectorAll('.tilt-btn').forEach((b: any) => {
      b.onclick = () => nudgeSelected(0,0,0, Number(b.getAttribute('data-tilt')));
    });
    box.querySelector('#btnToggleArrow').onclick = () => {
      pushUndo();
      const curOv = state.overrides[step.id] || {};
      const po = { ...(curOv.partOffsets || {}) };
      const nextVal = pOv.arrow === false;
      for (const id of state.selectedPartIds) {
        const cur = po[id] || baseDefOffs?.[id] || { x:0, y:0, z:0, tilt:0, arrow:true };
        po[id] = { ...cur, arrow: nextVal };
      }
      state.overrides[step.id] = { ...curOv, partOffsets: po };
      renderAll();
    };
    box.querySelector('#btnResetSelPos').onclick = () => {
      pushUndo();
      const curOv = state.overrides[step.id] || {};
      const po = { ...(curOv.partOffsets || {}) };
      for (const id of state.selectedPartIds) {
        if (baseDefOffs?.[id]) po[id] = { x:0, y:0, z:0, tilt:0, arrow:false };
        else delete po[id];
      }
      state.overrides[step.id] = { ...curOv, partOffsets: po };
      renderAll();
    };
    box.querySelector('#btnClearSel').onclick = () => { state.selectedPartIds.clear(); renderAll(); };

    const splitSelectedToOffset = (deltaIdx: any) => {
      const moved = step.parts.filter((p: any) => state.selectedPartIds.has(p.id));
      const kept = step.parts.filter((p: any) => !state.selectedPartIds.has(p.id));
      if (moved.length === 0 || kept.length === 0) { showToast('Select a subset of parts in this step to split.'); return; }
      pushUndo();
      step.parts = kept;
      const idx = ch.steps.indexOf(step);
      const newStep = { id: step.id + '_s_' + Date.now().toString(36), num: step.num, side: step.side, corner: step.corner, cue: 'none', parts: moved };
      ch.steps.splice(idx + (deltaIdx < 0 ? 0 : 1), 0, newStep);
      state.selectedStepId = newStep.id;
      state.selectedPartIds.clear();
      showToast(`Moved ${formatPartCount(moved.length)} into a new step.`);
      renderAll();
    };
    box.querySelector('#actNewBefore').onclick = () => splitSelectedToOffset(-1);
    box.querySelector('#actNewAfter').onclick = () => splitSelectedToOffset(1);
    const openStudioInputPrompt = ({
      title,
      message,
      defaultValue = '',
      placeholder = '',
      inputType = 'text',
      min = '',
      max = '',
      confirmLabel = 'Confirm',
    }: any) => new Promise<any>((resolve: any) => {
      const overlay: any = document.createElement('div');
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', title);
      overlay.className = 'no-print fixed inset-0 z-[70] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4';
      overlay.innerHTML = `
        <div class="studio-sheet bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-2xl w-full max-w-sm p-5 space-y-3">
          <div class="text-base font-semibold text-[var(--foreground)]"></div>
          <p class="text-xs text-[var(--muted-foreground)] leading-relaxed"></p>
          <input class="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]" />
          <div class="flex items-center justify-end gap-2 pt-1">
            <button type="button" data-role="cancel" class="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)]">Cancel</button>
            <button type="button" data-role="ok" class="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--primary)] text-white hover:opacity-95"></button>
          </div>
        </div>
      `;
      const titleEl: any = overlay.querySelector('.text-base');
      const msgEl: any = overlay.querySelector('p');
      const inputEl: any = overlay.querySelector('input');
      const cancelBtn: any = overlay.querySelector('[data-role="cancel"]');
      const okBtn: any = overlay.querySelector('[data-role="ok"]');
      if (titleEl) titleEl.textContent = title;
      if (msgEl) msgEl.textContent = message;
      if (okBtn) okBtn.textContent = confirmLabel;
      if (inputEl) {
        inputEl.type = inputType;
        inputEl.value = String(defaultValue);
        if (placeholder) inputEl.placeholder = placeholder;
        if (min !== '') inputEl.min = String(min);
        if (max !== '') inputEl.max = String(max);
      }
      const finish = (val: any) => {
        document.removeEventListener('keydown', onKey, true);
        overlay.remove();
        resolve(val);
      };
      const onKey = (ev: any) => {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          ev.stopPropagation();
          finish(null);
        } else if (ev.key === 'Enter' && document.activeElement === inputEl) {
          ev.preventDefault();
          ev.stopPropagation();
          finish(inputEl.value);
        }
      };
      overlay.onclick = (ev: any) => { if (ev.target === overlay) finish(null); };
      if (cancelBtn) cancelBtn.onclick = () => finish(null);
      if (okBtn) okBtn.onclick = () => finish(inputEl ? inputEl.value : '');
      document.addEventListener('keydown', onKey, true);
      document.body.appendChild(overlay);
      if (inputEl) {
        inputEl.focus();
        inputEl.select();
      }
    });

    box.querySelector('#actMoveStep').onclick = async () => {
      const totalSteps = getAllSteps(state.model).length;
      const rawTarget = await openStudioInputPrompt({
        title: 'Move Parts to Step',
        message: `Enter destination absolute Step # (1–${totalSteps}). Current step is #${getAbsStepNum(step)}.`,
        defaultValue: String(getAbsStepNum(step)),
        inputType: 'number',
        min: 1,
        max: totalSteps,
        confirmLabel: 'Move',
      });
      if (rawTarget === null) return;
      const targetNum = parseInt(rawTarget, 10);
      if (!targetNum) return;
      const all = getAllSteps(state.model);
      const dest = all.find((x: any) => getAbsStepNum(x.step) === targetNum);
      if (!dest || dest.step.id === step.id) { showToast('Pick a different valid step number.'); return; }
      pushUndo();
      const moved = step.parts.filter((p: any) => state.selectedPartIds.has(p.id));
      step.parts = step.parts.filter((p: any) => !state.selectedPartIds.has(p.id));
      dest.step.parts.push(...moved);
      if (step.parts.length === 0) {
        ch.steps.splice(ch.steps.indexOf(step), 1);
        delete state.overrides[step.id];
      }
      state.selectedPartIds.clear();
      showToast(`Moved ${formatPartCount(moved.length)} to ${dest.ch.name ? `${dest.ch.name} ` : ''}Step ${dest.step.num} (#${targetNum}).`);
      renderAll();
    };
    box.querySelector('#actMakeSub').onclick = async () => {
      const picked = step.parts.filter((p: any) => state.selectedPartIds.has(p.id));
      if (picked.length === 0) return;
      const rawName = await openStudioInputPrompt({
        title: 'Create Submodel Callout',
        message: 'Name this subassembly callout:',
        defaultValue: 'Subassembly',
        placeholder: 'Subassembly',
        confirmLabel: 'Create',
      });
      const name = rawName ? rawName.trim() : '';
      if (!name) return;
      pushUndo();
      step.subassembly = { name, repeatCount: 1, direction: 'horizontal', asPages: false, buildParts: picked };
      state.selectedPartIds.clear();
      showToast(`Created "${name}" callout on Step ${step.num}.`);
      renderAll();
    };
    return;
  }

  const allStepsList = getAllSteps(state.model);
  const stepIdxInCh = ch.steps.indexOf(step);
  const followingCount = stepIdxInCh >= 0 ? Math.max(0, ch.steps.length - 1 - stepIdxInCh) : 0;
  const isMfBuild = Boolean((step.isStandaloneFigure || ch.kind === 'minifigure') && !step.isMinifigPoseStep);
  const curMfStyle = isMfBuild ? getEffectiveMinifigStyle(step) : 'classic';
  const stepInserts = state.stepInserts[step.id] || [];
  const caps = resolveStepToolbarCapabilities({
    isMinifigBuild: isMfBuild,
    minifigStyle: curMfStyle,
    hasSubassembly: Boolean(step.subassembly),
    override: ov,
    stepInsertCount: stepInserts.length,
    totalStepCount: allStepsList.length,
    followingStepCount: followingCount,
    canMergeWithPrev: stepIdxInCh > 0,
    canInsertDividerAfterPage: canInsertDividerAfterPage(page, state.dividerAfter),
  });

  // =========================================================================
  // STEP PAGES — STEP MODE (Inline Sub-Tabs: Camera | Layout | Notes)
  // =========================================================================
  if (state.mode === 'step') {
    const subTab = state.stepSubTab || 'camera';
    const camExpanded = Boolean(state.cameraMobileExpanded);
    const stepCamForHeader = subTab === 'camera' ? getStepCamera(step) : null;
    const stepReadoutText = stepCamForHeader ? `${((Math.round(stepCamForHeader.az) % 360) + 360) % 360}° / ${Math.round(stepCamForHeader.el)}°` : '';
    const absNum = getAbsStepNum(step);
    const stepHeaderLeft = slots.length > 1
      ? `<div class="inline-flex items-center gap-0.5 rounded-md bg-[var(--surface-sunken)] p-0.5 text-xs font-bold overflow-x-auto no-scrollbar max-w-full">
          ${slots.map((sl: any) => `<button type="button" data-pick-slot="${sl.step.id}" class="step-slot-pick-btn px-2 py-0.5 rounded-md whitespace-nowrap transition-colors cursor-pointer ${sl.step.id === step.id ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)]'}">Step ${sl.step.num}</button>`).join('')}
        </div>`
      : `<div class="flex items-center gap-1.5 min-w-0">
          <span class="font-bold truncate">${escHtml(getStepShortLabel(step, ch))}</span>
          ${absNum !== step.num ? `<span class="px-1 py-0.5 rounded border border-[var(--border)] font-mono text-[10px] font-semibold text-[var(--muted-foreground)]" title="Absolute step number">#${absNum}</span>` : ''}
          ${subTab === 'camera' ? `<span class="sm:hidden step-cam-readout font-mono text-[10px] font-semibold text-[var(--muted-foreground)] tabular-nums shrink-0">${stepReadoutText}</span>` : ''}
        </div>`;

    const subTabsHtml = `
      <div class="inline-flex items-center gap-1 shrink-0">
        <div class="inline-flex items-center gap-0.5 rounded-md bg-[var(--surface-sunken)] p-0.5 text-[11px] sm:text-xs font-semibold shrink-0" role="tablist" aria-label="Step control sections">
          <button type="button" role="tab" aria-selected="${subTab === 'camera'}" data-step-subtab="camera" class="step-subtab-btn px-2 sm:px-2.5 py-0.5 sm:py-1 rounded transition-colors cursor-pointer ${subTab === 'camera' ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]'}">Camera</button>
          <button type="button" role="tab" aria-selected="${subTab === 'layout'}" data-step-subtab="layout" class="step-subtab-btn px-2 sm:px-2.5 py-0.5 sm:py-1 rounded transition-colors cursor-pointer ${subTab === 'layout' ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]'}">Layout</button>
          <button type="button" role="tab" aria-selected="${subTab === 'notes'}" data-step-subtab="notes" class="step-subtab-btn px-2 sm:px-2.5 py-0.5 sm:py-1 rounded transition-colors cursor-pointer inline-flex items-center gap-1 ${subTab === 'notes' ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]'}"><span>Notes</span>${stepInserts.length > 0 ? `<span class="font-mono text-[10px] px-1 rounded ${subTab === 'notes' ? 'bg-white/20' : 'bg-[var(--card)] border border-[var(--border)]'}">${stepInserts.length}</span>` : ''}</button>
        </div>
        ${subTab === 'camera' ? `<button type="button" id="btnToggleStepCamMore" aria-expanded="${camExpanded}" title="${camExpanded ? 'Hide extra camera options' : 'Show zoom, framing, and step range options'}" class="sm:hidden inline-flex items-center gap-0.5 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${camExpanded ? 'bg-[var(--primary-soft)] text-[var(--primary)] ring-1 ring-[var(--primary)]' : 'bg-[var(--surface-sunken)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]'}"><span>${camExpanded ? 'Less' : 'More'}</span><svg class="w-3 h-3 transition-transform ${camExpanded ? 'rotate-180' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>` : ''}
      </div>`;

    let bodyHtml = '';

    if (subTab === 'camera') {
      const cam = stepCamForHeader;
      const mfDefaultCam = step.isMinifigPoseStep
        ? { side: 'top', corner: step.corner || MINIFIG_POSE_CAMERA.corner, az: step.az ?? MINIFIG_POSE_CAMERA.az, el: step.el ?? MINIFIG_POSE_CAMERA.el }
        : MINIFIG_BUILD_CAMERA;
      const isMfStep = isMfBuild || Boolean(step.isMinifigPoseStep);
      const isFront34 = isMfStep && Math.abs(cam.az - mfDefaultCam.az) <= 4 && Math.abs(cam.el - mfDefaultCam.el) <= 4;
      const modelScalePct = Math.round((ov.modelScale || 1.0) * 100);
      const fMode = ov.focusMode || 'auto';

      bodyHtml = `
        <div class="space-y-1.5 sm:space-y-2">
          <div class="hidden sm:flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--primary-soft)] border border-[var(--primary-border)] text-[var(--foreground)] font-extrabold text-xs tracking-tight">
                ${icoOrbit}
                <span>Drag 3D model to orbit</span>
              </span>
              ${renderScopeBadge('local', 'This Step')}
              <span id="stepCamReadout" class="step-cam-readout font-mono text-[11px] font-semibold text-[var(--muted-foreground)] tabular-nums">${stepReadoutText}</span>
            </div>
          </div>

          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap">
            <span class="hidden sm:inline text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">View</span>
            <div class="inline-flex rounded-md bg-[var(--surface-sunken)] p-0.5 text-[11px] sm:text-xs font-semibold gap-0.5 shrink-0">
              <button type="button" id="camTop" title="Look down from above" class="px-1.5 sm:px-2 py-1 rounded inline-flex items-center gap-1 transition-colors cursor-pointer ${cam.side === 'top' ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)]'}">${buildCameraViewSvg('top')}<span>Top</span></button>
              <button type="button" id="camBot" title="Flip model upside down" class="px-1.5 sm:px-2 py-1 rounded inline-flex items-center gap-1 transition-colors cursor-pointer ${cam.side === 'bottom' ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)]'}">${buildCameraViewSvg('bottom')}<span class="sm:hidden">Bot</span><span class="hidden sm:inline">Bottom</span></button>
            </div>
            <div class="w-px h-4 bg-[var(--border)] shrink-0 sm:hidden" aria-hidden="true"></div>
            <span class="hidden sm:inline text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] ml-1 mr-0.5">Rotate</span>
            ${isMfStep ? `<button type="button" id="btnMfFront34" class="px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer ${isFront34 ? 'bg-[var(--primary-soft)] text-[var(--primary)] ring-1 ring-[var(--primary)]' : 'bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}"><span>3/4</span><span class="hidden sm:inline">Pose</span></button>` : ''}
            ${CAMERA_ROTATION_STEPS.map((r: any) => `<button type="button" data-step-rotate="${r.deltaDeg}" title="${escHtml(r.title)}" class="step-rotate-btn px-1.5 sm:px-2 py-1 rounded-md text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] active:bg-[var(--primary-soft)] active:text-[var(--primary)]"><span class="hidden sm:inline-flex">${buildCameraRotateSvg(r.icon)}</span><span class="font-mono">${r.label}</span></button>`).join('')}
            ${caps.hasCustomCameraAny ? `<button type="button" id="btnResetCam" title="Reset camera to default" class="px-2 sm:px-2.5 py-1 rounded-md bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] text-[11px] sm:text-xs font-semibold shrink-0 cursor-pointer">Reset</button>` : ''}
          </div>

          <div class="${camExpanded ? 'block' : 'hidden'} sm:block space-y-2 pt-1.5 sm:pt-0 border-t sm:border-t-0 border-[var(--border)]">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-2 flex-wrap">
                <div class="flex items-center gap-1.5">
                  <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Zoom</span>
                  ${renderZoomStepperHtml({ downId: 'stepCamZoomDown', upId: 'stepCamZoomUp', pct: modelScalePct, downLabel: 'Zoom step model out', upLabel: 'Zoom step model in' })}
                </div>
                <div class="flex items-center gap-1.5">
                  <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Framing</span>
                  <div class="inline-flex rounded-md bg-[var(--surface-sunken)] p-0.5 gap-0.5">
                    ${FOCUS_MODE_OPTIONS.map((opt: any) => `<button type="button" data-step-focus="${opt.id}" title="${escHtml(opt.description)}" class="step-focus-btn px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${fMode === opt.id ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)]'}">${escHtml(opt.label)}</button>`).join('')}
                  </div>
                </div>
              </div>
            </div>

            ${caps.canApplyAngleToRange ? `
              <div class="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-[var(--border)]">
                <div class="flex items-center gap-2 min-w-0">
                  ${renderScopeBadge('range', 'Step Range')}
                  <span class="text-[11px] text-[var(--muted-foreground)] truncate">Share this camera across steps</span>
                </div>
                <button type="button" id="btnApplyAngleRange" class="px-3 py-1.5 rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-semibold shrink-0 cursor-pointer">Apply Camera to Steps…</button>
              </div>` : ''}
          </div>
        </div>`;
    } else if (subTab === 'layout') {
      const pliScalePct = Math.round((ov.pliScale || 1.0) * 100);
      const prevStep = stepIdxInCh > 0 ? ch.steps[stepIdxInCh - 1] : null;
      const hasLocalLayout = caps.hasPartsBox || (caps.showSubassemblySettings && !ov.calloutAsPages);
      const sections: any[] = [];

      if (hasLocalLayout) {
        sections.push(`
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Step Display</span>
              ${renderScopeBadge('local', 'This Step')}
            </div>
            ${caps.hasPartsBox ? `
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <span class="font-semibold">Parts Box Size</span>
                <div class="flex items-center gap-1.5">
                  ${renderZoomStepperHtml({ downId: 'stepPliDown', upId: 'stepPliUp', pct: pliScalePct, downLabel: 'Decrease Parts Box size', upLabel: 'Increase Parts Box size' })}
                  ${pliScalePct !== 100 ? `<button type="button" id="stepPliReset" class="px-2 py-1 rounded-md bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] text-xs font-semibold cursor-pointer">Reset</button>` : ''}
                </div>
              </div>` : ''}
            ${caps.showSubassemblySettings && !ov.calloutAsPages ? `
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <span class="font-semibold">Callout Position</span>
                <div class="inline-flex rounded-md bg-[var(--surface-sunken)] p-0.5 gap-0.5">
                  <button type="button" id="stepSubHoriz" class="px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${ov.calloutDir !== 'vertical' ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)]'}">Side-by-Side</button>
                  <button type="button" id="stepSubVert" class="px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${ov.calloutDir === 'vertical' ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)]'}">Stacked</button>
                </div>
              </div>` : ''}
          </div>`);
      }

      if (caps.showSubassemblySettings) {
        sections.push(`
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="font-semibold">${escHtml(step.subassembly.name || 'Subassembly')} Display</span>
              ${renderScopeBadge('range', 'Adds / Removes Pages')}
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              <button type="button" id="stepSubCallout" class="py-1.5 px-2.5 rounded-md border font-semibold transition-colors cursor-pointer ${!ov.calloutAsPages ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'}">Inline Callout Box</button>
              <button type="button" id="stepSubPages" class="py-1.5 px-2.5 rounded-md border font-semibold transition-colors cursor-pointer ${ov.calloutAsPages ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'}">Separate Full Pages</button>
            </div>
          </div>`);
      }

      if (caps.canMergeWithPrev && prevStep) {
        const mergeNotice = getMergeStepDestructiveNotice({
          stepNum: step.num,
          override: ov,
          insertCount: stepInserts.length,
          hasSubassembly: Boolean(step.subassembly),
          defaultPartOffsets: getBaseDefaultPartOffsets(step),
        });
        sections.push(`
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-2 min-w-0">
                ${renderScopeBadge('range', 'Affects Prev Step')}
                <span class="text-[11px] text-[var(--muted-foreground)] truncate">Combine parts into Step ${prevStep.num}</span>
              </div>
              <button type="button" id="stepMergePrevBtn" class="px-2.5 py-1.5 rounded-md border font-semibold shrink-0 transition-colors cursor-pointer ${mergeNotice ? 'border-[var(--warning)]/35 bg-[var(--warning-soft)] text-[var(--warning)] hover:bg-[var(--warning)] hover:text-white' : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'}">Merge into Step ${prevStep.num}</button>
            </div>
            ${renderDestructiveNoticeHtml(mergeNotice, { compact: true })}
          </div>`);
      }

      const activeSlotIdx = slots.findIndex((sl: any) => sl.step.id === step.id);
      const activeSlot = activeSlotIdx >= 0 ? slots[activeSlotIdx] : null;
      const isSeqCont = isStepBreakContinuationSlice(activeSlot);
      if (!isSeqCont) {
        const hasBreak = hasStepPageBreak(state.overrides, step.id, activeSlot);
        const breakCount = countStepPageBreaks(state.model?.chapters, state.overrides);
        const stepShortLabel = getStepShortLabel(step, ch);
        const breakTip = getStepBreakTooltip({
          stepLabel: stepShortLabel,
          pinned: hasBreak,
          slotIndex: Math.max(0, activeSlotIdx),
        });
        const showClearAll = breakCount > 1 || (breakCount > 0 && !hasBreak);
        sections.push(`
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Page Break</span>
              ${renderScopeBadge('range', 'Affects Later Pages')}
            </div>
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="pb-btn-group inline-flex items-stretch rounded-md border transition-colors ${hasBreak ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent' : 'border-[var(--border)] bg-[var(--card)]'}">
                <button id="stepPageBreakBtn" type="button" data-page-break-step="${step.id}" title="${escHtml(breakTip)}" aria-label="${escHtml(`Page break before Step ${step.num}`)}" aria-pressed="${hasBreak ? 'true' : 'false'}" class="page-break-slot-btn pl-2.5 pr-2 py-1.5 rounded-l-[5px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${hasBreak ? 'hover:bg-[var(--primary-hover)]' : 'hover:bg-[var(--surface-hover)]'}">
                  <svg class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4"/><path d="M10 12h4"/><path d="M17 12h4"/><path d="M6 4v3a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V4"/><path d="M6 20v-3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v3"/></svg>
                  <span>Page Break</span>
                </button>
                <button type="button" aria-label="${escHtml(`What is a Page Break? (${stepShortLabel})`)}" aria-expanded="false" data-pb-help-step="${escHtml(stepShortLabel)}" data-pb-help-pinned="${hasBreak ? '1' : '0'}" class="pb-help-btn page-break-help-btn px-2 py-1.5 rounded-r-[5px] border-l inline-flex items-center justify-center font-bold leading-none transition-colors cursor-pointer ${hasBreak ? 'pb-help-btn-pinned' : 'pb-help-btn-default'}"><span aria-hidden="true">?</span></button>
              </span>
              ${showClearAll ? `<button id="stepClearAllPageBreaksBtn" type="button" title="Remove all ${breakCount} page break${breakCount === 1 ? '' : 's'}" class="px-2.5 py-1.5 rounded-md text-xs font-semibold text-[var(--primary)] bg-[var(--primary-soft)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors cursor-pointer">Clear All</button>` : ''}
            </div>
          </div>`);
      }

      const hasDividerAfter = Boolean(page?.id && state.dividerAfter[page.id]);
      if (caps.canInsertDividerAfterPage) {
        sections.push(`
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Page Inserts</span>
              ${renderScopeBadge('range', 'Affects Later Pages')}
            </div>
            <button type="button" id="stepInsertDividerBtn" class="w-full py-2 px-3 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] font-semibold text-left flex items-center gap-2 transition-colors cursor-pointer">
              <svg class="w-4 h-4 text-[var(--primary)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>
              <span>Insert Blank / Divider Page After Current</span>
            </button>
          </div>`);
      } else if (hasDividerAfter) {
        sections.push(`
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Page Inserts</span>
              ${renderScopeBadge('range', 'Affects Later Pages')}
            </div>
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="text-[11px] text-[var(--muted-foreground)] truncate">Blank / divider page inserted after Page ${page.num}</span>
              <button type="button" id="stepGotoDividerBtn" class="px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] font-semibold shrink-0 transition-colors cursor-pointer">Edit Divider Page…</button>
            </div>
          </div>`);
      }

      if (caps.showMinifigSettings) {
        const curMfPlacement = normalizeMinifigPlacementMode(state.minifigPlacement);
        sections.push(`
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="font-semibold">Minifigure Style</span>
              ${renderScopeBadge('manual', 'All Minifigures')}
            </div>
            <div class="grid grid-cols-3 gap-1.5">
              ${MINIFIG_STYLE_OPTIONS.map((opt: any) => `<button type="button" data-step-mf-style="${opt.id}" title="${escHtml(opt.description)}" class="step-mf-style-btn py-1.5 px-2 rounded-md border font-semibold text-xs transition-colors cursor-pointer ${curMfStyle === opt.id ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'}">${escHtml(opt.label)}</button>`).join('')}
            </div>
            <div class="flex items-center justify-between gap-2 flex-wrap pt-1">
              <span class="font-semibold">Minifigure Placement</span>
            </div>
            <div class="grid grid-cols-3 gap-1.5">
              ${MINIFIG_PLACEMENT_OPTIONS.map((opt: any) => `<button type="button" data-step-mf-placement="${opt.id}" title="${escHtml(opt.description)}" class="step-mf-placement-btn py-1.5 px-1.5 rounded-md border font-semibold text-xs transition-colors cursor-pointer ${curMfPlacement === opt.id ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'}">${escHtml(opt.label)}</button>`).join('')}
            </div>
            <label class="flex items-center justify-between gap-2 cursor-pointer">
              <span class="text-[11px] font-medium text-[var(--muted-foreground)]">1:1 Actual-Size Height Card</span>
              <input id="stepMf1to1Chk" type="checkbox" ${state.showMinifig1to1 ? 'checked' : ''} class="w-4 h-4 accent-[var(--primary)] cursor-pointer" />
            </label>
          </div>`);
      }

      bodyHtml = sections.length > 0
        ? sections.map((sec: any, idx: any) => `<div class="${idx > 0 ? 'pt-2.5 border-t border-[var(--border)]' : ''}">${sec}</div>`).join('')
        : `<p class="text-[11px] text-[var(--muted-foreground)]">No additional layout controls for this step.</p>`;
    } else {
      // subTab === 'notes'
      const corners = [
        { id: 'top-left', lbl: 'TL', title: 'Top Left' },
        { id: 'top-right', lbl: 'TR', title: 'Top Right' },
        { id: 'bottom-left', lbl: 'BL', title: 'Bottom Left' },
        { id: 'bottom-right', lbl: 'BR', title: 'Bottom Right' },
      ];
      bodyHtml = `
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="text-[11px] text-[var(--muted-foreground)]">Stays attached to Step ${step.num} even if pages reflow. Drag callouts on the step to position.</span>
            ${renderScopeBadge('local', 'This Step')}
          </div>
          <div class="flex items-center gap-1.5">
            <input id="stepNoteInput" type="text" maxlength="160" placeholder="Add a builder note for Step ${step.num}…" class="flex-1 min-w-0 px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" />
            <button type="button" id="stepAddNoteBtn" class="px-2.5 py-1.5 rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] font-semibold shrink-0 cursor-pointer">+ Note</button>
            <button type="button" id="stepAddImgBtn" class="px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] font-semibold shrink-0 cursor-pointer">+ Image</button>
          </div>
          ${stepInserts.length > 0 ? `
            <div class="space-y-1.5 max-h-28 overflow-y-auto pr-0.5">
              ${stepInserts.map((ins: any) => {
                const curCorner = ins.corner || 'bottom-right';
                const insPct = Math.round((ins.scale || 1) * 100);
                return `
                  <div class="flex items-center justify-between gap-2 flex-wrap px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)]/70">
                    <div class="flex items-center gap-1.5 min-w-0 flex-1">
                      ${ins.kind === 'image'
                        ? `<img src="${ins.src}" alt="Step image" class="w-6 h-6 rounded object-contain border border-[var(--border)] shrink-0 bg-[var(--card)]" />`
                        : `<span class="px-1.5 py-0.5 rounded bg-[var(--primary-soft)] text-[var(--primary)] text-[10px] font-bold shrink-0">Note</span>`}
                      <span class="truncate font-medium">${ins.kind === 'text' ? escHtml(ins.text) : `Image (${insPct}%)`}</span>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                      ${corners.map((c: any) => `<button type="button" data-ins-corner="${ins.id}:${c.id}" title="${c.title}" class="step-ins-corner px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold cursor-pointer ${curCorner === c.id && typeof ins.x !== 'number' ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'}">${c.lbl}</button>`).join('')}
                      <div class="inline-flex items-center gap-0.5 rounded border border-[var(--border)] bg-[var(--card)] px-0.5">
                        <button type="button" data-ins-scale="${ins.id}:down" aria-label="Smaller" class="step-ins-scale w-5 h-5 rounded hover:bg-[var(--surface-hover)] font-bold cursor-pointer">−</button>
                        <span class="font-mono text-[10px] font-bold min-w-[28px] text-center">${insPct}%</span>
                        <button type="button" data-ins-scale="${ins.id}:up" aria-label="Larger" class="step-ins-scale w-5 h-5 rounded hover:bg-[var(--surface-hover)] font-bold cursor-pointer">+</button>
                      </div>
                      <button type="button" data-del-insert="${ins.id}" title="Delete" aria-label="Delete callout" class="step-del-ins w-6 h-6 rounded bg-[var(--danger-soft)] text-[var(--danger)] flex items-center justify-center cursor-pointer">${icoClose}</button>
                    </div>
                  </div>`;
              }).join('')}
            </div>` : ''}
        </div>`;
    }

    box.innerHTML = `
      <div class="pointer-events-auto studio-surface rounded-xl p-2.5 sm:p-3.5 w-full max-h-[40vh] sm:max-h-[46vh] overflow-y-auto space-y-1.5 sm:space-y-2.5 text-xs">
        <div class="flex items-center justify-between gap-2 flex-wrap pb-1.5 sm:pb-2 border-b border-[var(--border)]">
          ${stepHeaderLeft}
          ${subTabsHtml}
        </div>
        ${bodyHtml}
      </div>`;

    box.querySelectorAll('.step-slot-pick-btn').forEach((b: any) => {
      b.onclick = () => {
        const sid = b.getAttribute('data-pick-slot');
        if (sid && state.selectedStepId !== sid) {
          state.selectedStepId = sid;
          state.selectedPartIds.clear();
          renderAll();
        }
      };
    });
    box.querySelectorAll('.step-subtab-btn').forEach((b: any) => {
      b.onclick = () => {
        const nextTab = b.getAttribute('data-step-subtab');
        if (nextTab && state.stepSubTab !== nextTab) {
          state.stepSubTab = nextTab;
          renderAll();
        }
      };
    });
    const toggleStepCamMoreBtn: any = box.querySelector('#btnToggleStepCamMore');
    if (toggleStepCamMoreBtn) {
      toggleStepCamMoreBtn.onclick = () => {
        state.cameraMobileExpanded = !state.cameraMobileExpanded;
        renderContextOverlay(page);
        syncStageOverlayClearance(page);
        applyStageTransform();
      };
    }

    if (subTab === 'camera') {
      const mfDefaultCam = step.isMinifigPoseStep
        ? { side: 'top', corner: step.corner || MINIFIG_POSE_CAMERA.corner, az: step.az ?? MINIFIG_POSE_CAMERA.az, el: step.el ?? MINIFIG_POSE_CAMERA.el }
        : MINIFIG_BUILD_CAMERA;
      const setCam = (patch: any) => {
        pushUndo();
        const cur = state.overrides[step.id] || {};
        const curCam = getStepCamera(step);
        const nextSide = patch.side ?? curCam.side ?? 'top';
        const nextCorner = patch.corner ?? cur.corner ?? step.corner ?? 'front_right';
        const cObj = CORNERS.find((c: any) => c.id === nextCorner) || CORNERS[0];
        const nextAz = patch.az ?? (patch.corner !== undefined ? cObj.az : curCam.az);
        const nextEl = patch.el ?? (nextSide === 'bottom' ? -30 : 30);
        const matched = findMatchingCameraPreset(nextAz);
        const nextOv = {
          ...cur,
          side: nextSide,
          az: nextAz,
          el: nextEl,
        };
        if (patch.corner !== undefined) nextOv.corner = nextCorner;
        else if (matched) nextOv.corner = matched.id;
        else delete nextOv.corner;
        state.overrides[step.id] = nextOv;
        renderAll();
      };
      box.querySelector('#camTop').onclick = () => setCam({ side: 'top' });
      box.querySelector('#camBot').onclick = () => setCam({ side: 'bottom' });
      const mf34Btn: any = box.querySelector('#btnMfFront34');
      if (mf34Btn) {
        mf34Btn.onclick = () => setCam({ side: 'top', corner: mfDefaultCam.corner, az: mfDefaultCam.az, el: mfDefaultCam.el });
      }
      box.querySelectorAll('.step-rotate-btn').forEach((b: any) => {
        b.onclick = () => {
          const deltaDeg = Number(b.getAttribute('data-step-rotate'));
          if (!Number.isFinite(deltaDeg)) return;
          const curCam = getStepCamera(step);
          setCam({
            az: rotateCameraAzimuth(curCam.az, deltaDeg),
            el: curCam.el,
          });
        };
      });
      box.querySelector('#stepCamZoomDown').onclick = () => {
        pushUndo();
        state.overrides[step.id] = { ...(state.overrides[step.id] || {}), modelScale: clampStepModelScale((ov.modelScale || 1) - 0.1) };
        renderAll();
      };
      box.querySelector('#stepCamZoomUp').onclick = () => {
        pushUndo();
        state.overrides[step.id] = { ...(state.overrides[step.id] || {}), modelScale: clampStepModelScale((ov.modelScale || 1) + 0.1) };
        renderAll();
      };
      box.querySelectorAll('.step-focus-btn').forEach((b: any) => {
        b.onclick = () => {
          pushUndo();
          state.overrides[step.id] = { ...(state.overrides[step.id] || {}), focusMode: b.getAttribute('data-step-focus') };
          renderAll();
        };
      });
      const resetCamBtn: any = box.querySelector('#btnResetCam');
      if (resetCamBtn) {
        resetCamBtn.onclick = () => {
          pushUndo();
          state.overrides[step.id] = clearStepCameraOverride(state.overrides[step.id], true);
          showToast(`Reset camera for Step ${step.num}.`);
          renderAll();
        };
      }
      const applyRangeBtn: any = box.querySelector('#btnApplyAngleRange');
      if (applyRangeBtn) {
        applyRangeBtn.onclick = () => openApplyAngleModal(step, ch);
      }
    } else if (subTab === 'layout') {
      const pliDown: any = box.querySelector('#stepPliDown');
      const pliUp: any = box.querySelector('#stepPliUp');
      const pliReset: any = box.querySelector('#stepPliReset');
      if (pliDown) pliDown.onclick = () => { pushUndo(); state.overrides[step.id] = { ...ov, pliScale: Math.max(0.6, Number(((ov.pliScale || 1) - 0.1).toFixed(2))) }; renderAll(); };
      if (pliUp) pliUp.onclick = () => { pushUndo(); state.overrides[step.id] = { ...ov, pliScale: Math.min(1.6, Number(((ov.pliScale || 1) + 0.1).toFixed(2))) }; renderAll(); };
      if (pliReset) pliReset.onclick = () => { pushUndo(); state.overrides[step.id] = { ...ov, pliScale: 1 }; renderAll(); };

      const subHoriz: any = box.querySelector('#stepSubHoriz');
      const subVert: any = box.querySelector('#stepSubVert');
      if (subHoriz) subHoriz.onclick = () => { pushUndo(); state.overrides[step.id] = { ...ov, calloutDir: 'horizontal' }; renderAll(); };
      if (subVert) subVert.onclick = () => { pushUndo(); state.overrides[step.id] = { ...ov, calloutDir: 'vertical' }; renderAll(); };

      const subCallout: any = box.querySelector('#stepSubCallout');
      const subPages: any = box.querySelector('#stepSubPages');
      if (subCallout) subCallout.onclick = () => { pushUndo(); state.overrides[step.id] = { ...ov, calloutAsPages: false }; renderAll(); };
      if (subPages) subPages.onclick = () => { pushUndo(); state.overrides[step.id] = { ...ov, calloutAsPages: true }; renderAll(); };

      const mergeBtn: any = box.querySelector('#stepMergePrevBtn');
      if (mergeBtn) {
        mergeBtn.onclick = () => {
          const idx = ch.steps.indexOf(step);
          if (idx <= 0) { showToast('No previous step in this section to merge into.'); return; }
          pushUndo();
          ch.steps[idx - 1].parts.push(...step.parts);
          ch.steps.splice(idx, 1);
          delete state.overrides[step.id];
          state.selectedStepId = ch.steps[idx - 1].id;
          state.selectedPartIds.clear();
          showToast(`Merged into Step ${ch.steps[idx - 1].num}.`);
          renderAll();
        };
      }

      const stepPageBreakBtn: any = box.querySelector('#stepPageBreakBtn');
      if (stepPageBreakBtn) {
        stepPageBreakBtn.onclick = () => {
          toggleStepPageBreak(step, { ch, followToggledStep: true });
        };
      }
      box.querySelectorAll('.page-break-help-btn').forEach((helpBtn: any) => {
        helpBtn.onclick = (e: any) => {
          e.stopPropagation();
          togglePageBreakHelpTooltip(helpBtn);
        };
      });
      const stepClearAllPageBreaksBtn: any = box.querySelector('#stepClearAllPageBreaksBtn');
      if (stepClearAllPageBreaksBtn) {
        stepClearAllPageBreaksBtn.onclick = () => {
          const anchorStepId = step.id;
          pushUndo();
          const cleared = clearAllStepPageBreaks(state.overrides);
          state.overrides = cleared.overrides;
          rebuildPages();
          const anchorIdx = findPageIndexForStep(state.pages, anchorStepId);
          if (anchorIdx >= 0) state.pageIdx = anchorIdx;
          state.selectedStepId = anchorStepId;
          renderAll({ skipRebuildPages: true });
          showToast('Cleared all page breaks — pages can reflow freely.');
        };
      }

      const stepDivBtn: any = box.querySelector('#stepInsertDividerBtn');
      if (stepDivBtn) {
        stepDivBtn.onclick = () => insertDividerAfterCurrentPage(page);
      }
      const stepGotoDivBtn: any = box.querySelector('#stepGotoDividerBtn');
      if (stepGotoDivBtn) {
        stepGotoDivBtn.onclick = () => {
          const divIdx = state.pages.findIndex((p: any) => p.id === 'div_' + page.id);
          if (divIdx >= 0) {
            deps.setLastPageNavDirection(divIdx < state.pageIdx ? -1 : 1);
            state.pageIdx = divIdx;
            state.mode = 'page';
            state.selectedPartIds.clear();
            resetZoom();
            renderAll({ pageNavigationOnly: true });
          }
        };
      }

      box.querySelectorAll('.step-mf-style-btn').forEach((b: any) => {
        b.onclick = () => applyMinifigStyleChange(b.getAttribute('data-step-mf-style'), step.id);
      });
      box.querySelectorAll('.step-mf-placement-btn').forEach((b: any) => {
        b.onclick = () => applyMinifigPlacementChange(b.getAttribute('data-step-mf-placement'), step.id);
      });
      const mf1to1Chk: any = box.querySelector('#stepMf1to1Chk');
      if (mf1to1Chk) {
        mf1to1Chk.onchange = (e: any) => patchActiveTheme({ showMinifig1to1: Boolean(e.target.checked) });
      }
    } else {
      // subTab === 'notes'
      const noteInput: any = box.querySelector('#stepNoteInput');
      const addNote = () => {
        const txt = (noteInput?.value || '').trim();
        if (!txt) {
          showToast('Enter note text first.');
          noteInput?.focus();
          return;
        }
        pushUndo();
        const arr = state.stepInserts[step.id] || [];
        arr.push({ id: 'ins_' + Date.now().toString(36), kind: 'text', text: txt, corner: 'bottom-right', scale: 1 });
        state.stepInserts[step.id] = arr;
        showToast(`Added note to Step ${step.num}.`);
        renderAll();
      };
      box.querySelector('#stepAddNoteBtn').onclick = addNote;
      if (noteInput) {
        noteInput.onkeydown = (e: any) => { if (e.key === 'Enter') { e.preventDefault(); addNote(); } };
      }
      box.querySelector('#stepAddImgBtn').onclick = () => (document.getElementById('insertImageInput') as any)?.click();
      box.querySelectorAll('.step-ins-corner').forEach((b: any) => {
        b.onclick = () => {
          const [id, corner] = (b.getAttribute('data-ins-corner') || '').split(':');
          const ins = (state.stepInserts[step.id] || []).find((x: any) => x.id === id);
          if (!ins || !corner) return;
          pushUndo();
          ins.corner = corner;
          delete ins.x;
          delete ins.y;
          renderAll();
        };
      });
      box.querySelectorAll('.step-ins-scale').forEach((b: any) => {
        b.onclick = () => {
          const [id, dir] = (b.getAttribute('data-ins-scale') || '').split(':');
          const ins = (state.stepInserts[step.id] || []).find((x: any) => x.id === id);
          if (!ins) return;
          pushUndo();
          const delta = dir === 'up' ? 0.15 : -0.15;
          ins.scale = Math.max(0.5, Math.min(2.2, Number(((ins.scale || 1) + delta).toFixed(2))));
          renderAll();
        };
      });
      box.querySelectorAll('.step-del-ins').forEach((b: any) => {
        b.onclick = () => {
          const id = b.getAttribute('data-del-insert');
          pushUndo();
          state.stepInserts[step.id] = (state.stepInserts[step.id] || []).filter((x: any) => x.id !== id);
          if (state.stepInserts[step.id].length === 0) delete state.stepInserts[step.id];
          renderAll();
        };
      });
    }
    return;
  }
}

// =========================================================================
// 8A. SHARED TOUCH HOLD-AND-DRAG RANGE CONTROLLER + APPLY CAMERA MODAL
// =========================================================================
function attachStepRangeTouchDrag(listEl: any, { isEnabled, getStepNumFromEl, getSelectionModel, onSelectionChanged }: any) {
  if (!listEl || listEl._stepRangeTouchDragController) {
    return listEl?._stepRangeTouchDragController || { shouldSuppressClick: () => false };
  }
  const HOLD_MS = 260;
  const MOVE_CANCEL_PX = 10;
  const EDGE_ZONE_PX = 48;

  let holdTimer: any = null;
  let dragActive = false;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let dragStartStep: any = null;
  let dragLastStep: any = null;
  let dragAction: any = null;
  let baseSelected: any = null;
  let suppressClickUntil = 0;
  let autoScrollRaf = 0;

  const stopAutoScroll = () => {
    if (autoScrollRaf) {
      cancelAnimationFrame(autoScrollRaf);
      autoScrollRaf = 0;
    }
  };

  const updateDragTargetAtPoint = (clientX: any, clientY: any) => {
    const el = document.elementFromPoint(clientX, clientY);
    const targetStep = el ? getStepNumFromEl(el) : null;
    if (targetStep == null || targetStep === dragLastStep) return;
    if (dragAction === null) {
      dragAction = resolveDragRangeAction(baseSelected, dragStartStep, targetStep) || 'select';
    }
    const model = getSelectionModel();
    model.selectedSteps = computeDragRangeSelection(baseSelected, dragStartStep, targetStep, dragAction);
    model.anchorStep = targetStep;
    model.anchorAction = dragAction;
    dragLastStep = targetStep;
    onSelectionChanged();
  };

  const runAutoScroll = () => {
    if (!dragActive) {
      autoScrollRaf = 0;
      return;
    }
    const rect = listEl.getBoundingClientRect();
    let delta = 0;
    if (lastY < rect.top + EDGE_ZONE_PX) {
      delta = -Math.ceil(((rect.top + EDGE_ZONE_PX - lastY) / EDGE_ZONE_PX) * 10);
    } else if (lastY > rect.bottom - EDGE_ZONE_PX) {
      delta = Math.ceil(((lastY - (rect.bottom - EDGE_ZONE_PX)) / EDGE_ZONE_PX) * 10);
    }
    if (delta !== 0) {
      const prevTop = listEl.scrollTop;
      listEl.scrollTop += delta;
      if (listEl.scrollTop !== prevTop) {
        updateDragTargetAtPoint(lastX, lastY);
      }
      autoScrollRaf = requestAnimationFrame(runAutoScroll);
    } else {
      autoScrollRaf = 0;
    }
  };

  const clearPendingHold = () => {
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
  };

  listEl.addEventListener('touchstart', (e: any) => {
    if (!isEnabled() || e.touches.length !== 1) return;
    const stepNum = getStepNumFromEl(e.target);
    if (stepNum == null) return;
    const t = e.touches[0];
    startX = t.clientX;
    startY = t.clientY;
    lastX = t.clientX;
    lastY = t.clientY;
    dragStartStep = stepNum;
    dragLastStep = stepNum;
    dragActive = false;
    clearPendingHold();
    holdTimer = setTimeout(() => {
      holdTimer = null;
      if (!isEnabled()) return;
      const model = getSelectionModel();
      dragActive = true;
      baseSelected = new Set<any>(model.selectedSteps);
      dragAction = resolveDragRangeAction(baseSelected, dragStartStep, null);
      if (dragAction !== null) {
        model.selectedSteps = computeDragRangeSelection(baseSelected, dragStartStep, dragStartStep, dragAction);
        model.anchorStep = dragStartStep;
        model.anchorAction = dragAction;
        onSelectionChanged();
      }
      listEl.classList.add('select-none');
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try { navigator.vibrate(15); } catch {}
      }
    }, HOLD_MS);
  }, { passive: true });

  listEl.addEventListener('touchmove', (e: any) => {
    if (e.touches.length !== 1) {
      clearPendingHold();
      return;
    }
    const t = e.touches[0];
    lastX = t.clientX;
    lastY = t.clientY;
    if (!dragActive) {
      if (holdTimer && Math.hypot(t.clientX - startX, t.clientY - startY) > MOVE_CANCEL_PX) {
        clearPendingHold();
      }
      return;
    }
    e.preventDefault();
    updateDragTargetAtPoint(t.clientX, t.clientY);
    if (!autoScrollRaf) {
      const rect = listEl.getBoundingClientRect();
      if (t.clientY < rect.top + EDGE_ZONE_PX || t.clientY > rect.bottom - EDGE_ZONE_PX) {
        autoScrollRaf = requestAnimationFrame(runAutoScroll);
      }
    }
  }, { passive: false });

  const endTouch = () => {
    clearPendingHold();
    stopAutoScroll();
    if (dragActive) {
      suppressClickUntil = performance.now() + 450;
      dragActive = false;
      baseSelected = null;
      dragStartStep = null;
      dragLastStep = null;
      dragAction = null;
      listEl.classList.remove('select-none');
    }
  };

  listEl.addEventListener('touchend', endTouch, { passive: true });
  listEl.addEventListener('touchcancel', endTouch, { passive: true });

  const controller = {
    shouldSuppressClick: () => performance.now() < suppressClickUntil,
  };
  listEl._stepRangeTouchDragController = controller;
  return controller;
}

const applyAngleState: any = {
  sourceStep: null,
  sourceCh: null,
  camera: null,
  sourceModelScale: 1.0,
  sourceFocusMode: 'auto',
  includeFraming: false,
  allSteps: [],
  selection: createStepRangeSelection(),
  thumbCache: new Map<any, any>(),
  renderJobId: 0,
};

function closeApplyAngleModal() {
  applyAngleState.renderJobId++;
  document.getElementById('applyAngleModal')?.classList.add('hidden');
}

function openApplyAngleModal(step: any, ch: any) {
  const allSteps = getAllSteps(state.model);
  if (allSteps.length < 2) return;
  const cam = getStepCamera(step);
  const ov = state.overrides[step.id] || {};
  const modelScale = clampStepModelScale(ov.modelScale ?? 1.0);
  const focusMode = ov.focusMode || 'auto';
  const focusLabel = (FOCUS_MODE_OPTIONS.find((o: any) => o.id === focusMode) || FOCUS_MODE_OPTIONS[0]).label;
  // All range values below are ABSOLUTE step numbers (unique across the manual).
  const maxNum = getAbsStepNum(allSteps[allSteps.length - 1].step);
  const srcAbs = getAbsStepNum(step);
  const chMaxNum = ch?.steps?.length ? getAbsStepNum(ch.steps[ch.steps.length - 1]) : maxNum;

  applyAngleState.sourceStep = step;
  applyAngleState.sourceCh = ch;
  applyAngleState.camera = { side: cam.side, corner: cam.corner, az: Math.round(cam.az), el: Math.round(cam.el) };
  applyAngleState.sourceModelScale = modelScale;
  applyAngleState.sourceFocusMode = focusMode;
  applyAngleState.includeFraming = false;
  applyAngleState.allSteps = allSteps;
  setStepRangeSelectionSpan(
    applyAngleState.selection,
    srcAbs,
    Math.min(maxNum, Math.max(srcAbs, chMaxNum || maxNum)),
  );
  applyAngleState.thumbCache.clear();
  applyAngleState.renderJobId++;

  const sub: any = document.getElementById('applyAngleSubtitle');
  if (sub) {
    sub.textContent = `Sharing ${ch?.name ? `${ch.name} · ` : ''}${formatDualStepLabel(step, { alwaysShowAbs: true })} camera (${cam.side === 'bottom' ? 'Bottom' : 'Top'} · ${Math.round(cam.az)}° / ${Math.round(cam.el)}°)`;
  }

  const incChk: any = document.getElementById('applyCameraIncludeFraming');
  const incLbl: any = document.getElementById('applyCameraIncludeFramingLabel');
  if (incChk) incChk.checked = false;
  if (incLbl) incLbl.textContent = `Also copy Zoom (${Math.round(modelScale * 100)}%) & Framing (${focusLabel})`;

  const minInp: any = document.getElementById('angleRangeMin');
  const maxInp: any = document.getElementById('angleRangeMax');
  const firstNum = getAbsStepNum(allSteps[0].step);
  if (minInp && maxInp) {
    minInp.min = String(firstNum);
    minInp.max = String(maxNum);
    maxInp.min = String(firstNum);
    maxInp.max = String(maxNum);
  }

  // Range presets: "This Submodel" only for submodel steps; hide "This Section" when it would be identical.
  const subRange = ch?.kind === 'submodel' ? getChapterAbsRange(ch) : null;
  const secRange = getSectionAbsRange(state.model.chapters, ch);
  const subBtn: any = document.getElementById('btnAnglePresetSubmodel');
  if (subBtn) {
    subBtn.classList.toggle('hidden', !subRange);
    subBtn.title = subRange ? `${ch.name} · ${formatAbsRange(subRange.lo, subRange.hi)}` : '';
  }
  const secBtn: any = document.getElementById('btnAnglePresetSection');
  if (secBtn) {
    const sameAsSub = Boolean(subRange && secRange && subRange.lo === secRange.lo && subRange.hi === secRange.hi);
    secBtn.classList.toggle('hidden', !secRange || sameAsSub);
    secBtn.title = secRange ? formatAbsRange(secRange.lo, secRange.hi) : '';
  }

  document.getElementById('applyAngleModal')?.classList.remove('hidden');
  renderApplyAngleModal(true);
}

function syncApplyAngleRangeUI() {
  const allSteps = applyAngleState.allSteps;
  if (!allSteps.length) return;
  const minBound = getAbsStepNum(allSteps[0].step);
  const maxBound = getAbsStepNum(allSteps[allSteps.length - 1].step);
  const selectedSet = applyAngleState.selection.selectedSteps;
  const spans = stepSetToRangeSpans(selectedSet, maxBound);
  const lo = spans.length > 0 ? spans[0].start : minBound;
  const hi = spans.length > 0 ? spans[spans.length - 1].end : minBound;
  const isDiscontinuous = spans.length > 1;

  const minInp: any = document.getElementById('angleRangeMin');
  const maxInp: any = document.getElementById('angleRangeMax');
  if (minInp) minInp.value = String(lo);
  if (maxInp) maxInp.value = String(hi);

  const span = Math.max(1, maxBound - minBound);
  const fill: any = document.getElementById('angleRangeFill');
  const segsEl: any = document.getElementById('angleRangeSegments');
  if (fill && segsEl) {
    if (spans.length === 0) {
      fill.style.left = '0%';
      fill.style.width = '0%';
      fill.classList.remove('hidden');
      segsEl.classList.add('hidden');
      segsEl.innerHTML = '';
    } else if (!isDiscontinuous) {
      const leftPct = ((lo - minBound) / span) * 100;
      const rightPct = ((hi - minBound) / span) * 100;
      fill.style.left = `${leftPct.toFixed(2)}%`;
      fill.style.width = `${Math.max(2, rightPct - leftPct).toFixed(2)}%`;
      fill.classList.remove('hidden');
      segsEl.classList.add('hidden');
      segsEl.innerHTML = '';
    } else {
      fill.classList.add('hidden');
      segsEl.classList.remove('hidden');
      segsEl.innerHTML = spans.map((sp: any) => {
        const l = ((sp.start - minBound) / span) * 100;
        const r = ((sp.end - minBound) / span) * 100;
        const w = Math.max(2, r - l);
        return `<div class="dual-range-fill" style="left:${l.toFixed(2)}%;width:${w.toFixed(2)}%"></div>`;
      }).join('');
    }
  }

  const fromToWrap: any = document.getElementById('angleRangeFromToWrap');
  const summaryPill: any = document.getElementById('angleRangeSummaryPill');
  const startLbl: any = document.getElementById('angleRangeStartLbl');
  const endLbl: any = document.getElementById('angleRangeEndLbl');
  if (fromToWrap && summaryPill) {
    if (spans.length === 0) {
      fromToWrap.classList.add('hidden');
      summaryPill.classList.remove('hidden');
      summaryPill.textContent = 'No steps selected';
      summaryPill.title = 'No steps selected';
    } else if (isDiscontinuous) {
      fromToWrap.classList.add('hidden');
      summaryPill.classList.remove('hidden');
      const formatted = formatStepRangeSpans(spans);
      summaryPill.textContent = formatted;
      summaryPill.title = formatted;
    } else {
      fromToWrap.classList.remove('hidden');
      summaryPill.classList.add('hidden');
      const loStep = allSteps.find(({ step }: any) => getAbsStepNum(step) === lo)?.step;
      const hiStep = allSteps.find(({ step }: any) => getAbsStepNum(step) === hi)?.step;
      if (startLbl) startLbl.textContent = loStep ? formatDualStepLabel(loStep, { alwaysShowAbs: true }) : `#${lo}`;
      if (endLbl) endLbl.textContent = hiStep ? formatDualStepLabel(hiStep, { alwaysShowAbs: true }) : `#${hi}`;
    }
  }

  const selectedCount = allSteps.filter(({ step }: any) => selectedSet.has(getAbsStepNum(step))).length;
  const countBadge: any = document.getElementById('angleRangeCountBadge');
  if (countBadge) countBadge.textContent = `${selectedCount} step${selectedCount === 1 ? '' : 's'}`;

  const confirmBtn: any = document.getElementById('btnConfirmApplyAngle');
  if (confirmBtn) {
    confirmBtn.disabled = selectedCount === 0;
    confirmBtn.textContent = selectedCount === 0
      ? 'Select Steps to Apply'
      : `Apply Camera to ${selectedCount} Step${selectedCount === 1 ? '' : 's'}`;
  }

  const conflictRes = getApplyCameraDestructiveNotice({
    steps: allSteps.map((x: any) => x.step),
    overrides: state.overrides,
    sourceStepId: applyAngleState.sourceStep?.id,
    startNum: lo,
    endNum: hi,
    selectedAbsNums: selectedSet,
    includeFraming: applyAngleState.includeFraming,
  });
  applyDestructiveNoticeToEl('applyAngleConflictNotice', conflictRes.notice);
  const conflictSet = new Set<any>(conflictRes.affectedStepIds);

  // Update row highlights without recreating thumbnails
  const listEl: any = document.getElementById('angleStepList');
  if (!listEl) return;
  listEl.querySelectorAll('.angle-step-row').forEach((row: any) => {
    const num = Number(row.getAttribute('data-step-num'));
    const sid = row.getAttribute('data-step-id');
    const isSelected = selectedSet.has(num);
    const willOverwrite = Boolean(sid && conflictSet.has(sid));
    const badge: any = row.querySelector('.angle-edge-badge');
    const ovChip: any = row.querySelector('.angle-override-chip');
    row.className = `angle-step-row w-full flex items-center gap-3 p-2 rounded-lg border text-left transition-colors cursor-pointer select-none ${
      isSelected
        ? 'border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-inset ring-[var(--primary-border)]'
        : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'
    }`;
    row.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    if (ovChip) {
      if (willOverwrite) {
        ovChip.textContent = 'Will overwrite';
        ovChip.className = 'angle-override-chip px-1.5 py-0.5 rounded bg-[var(--warning-soft)] border border-[var(--warning)]/35 text-[10px] font-semibold text-[var(--warning)] shrink-0';
      } else {
        const baseLbl = ovChip.getAttribute('data-base-label') || '';
        ovChip.textContent = baseLbl;
        ovChip.className = baseLbl
          ? 'angle-override-chip px-1.5 py-0.5 rounded bg-[var(--surface-sunken)] border border-[var(--border)] text-[10px] font-semibold text-[var(--muted-foreground)] shrink-0'
          : 'angle-override-chip hidden';
      }
    }
    if (badge) {
      if (isSelected) {
        badge.textContent = 'Selected';
        badge.className = 'angle-edge-badge px-2 py-0.5 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] text-[10px] font-bold shrink-0';
      } else {
        badge.textContent = '';
        badge.className = 'angle-edge-badge hidden';
      }
    }
  });
}

function renderApplyAngleModal(scrollToSource: any = false) {
  const listEl: any = document.getElementById('angleStepList');
  if (!listEl) return;
  const allSteps = applyAngleState.allSteps;
  const srcId = applyAngleState.sourceStep?.id;
  const jobId = ++applyAngleState.renderJobId;

  const touchDrag = attachStepRangeTouchDrag(listEl, {
    isEnabled: () => !document.getElementById('applyAngleModal')?.classList.contains('hidden'),
    getStepNumFromEl: (el: any) => {
      const row = el?.closest?.('.angle-step-row');
      if (!row) return null;
      const n = Number(row.getAttribute('data-step-num'));
      return Number.isFinite(n) && n >= 1 ? n : null;
    },
    getSelectionModel: () => applyAngleState.selection,
    onSelectionChanged: () => syncApplyAngleRangeUI(),
  });

  let prevChId: any = null;
  listEl.innerHTML = allSteps.map(({ ch, step }: any) => {
    const isCur = step.id === srcId;
    const stepCam = getStepCamera(step);
    const abs = getAbsStepNum(step);
    const stepOv = state.overrides[step.id];
    const hasAngleOv = !isCur && hasCameraAngleOverride(stepOv);
    const hasFramingOv = !isCur && (hasCameraZoomOverride(stepOv) || hasCameraFramingOverride(stepOv));
    const baseOvLabel = hasAngleOv ? 'Custom cam' : hasFramingOv ? 'Custom zoom' : '';
    const chHeader = ch.id !== prevChId
      ? `<div class="angle-ch-header px-1 pt-2 pb-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--muted-foreground)]">${escHtml(ch.name || 'Steps')} · #${abs}–#${getAbsStepNum(ch.steps[ch.steps.length - 1])}</div>`
      : '';
    prevChId = ch.id;
    return `${chHeader}
      <button type="button" data-step-num="${abs}" data-step-id="${step.id}" class="angle-step-row w-full flex items-center gap-3 p-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-left transition-colors cursor-pointer select-none">
        <div class="w-14 h-14 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] shrink-0 overflow-hidden flex items-center justify-center relative">
          <img data-angle-thumb="${step.id}" alt="Step ${step.num} (absolute #${abs}) 3D preview" class="w-full h-full object-contain opacity-0 transition-opacity duration-150 pointer-events-none" />
          <span data-angle-ph="${step.id}" class="font-mono text-[10px] text-[var(--muted-foreground)] absolute pointer-events-none">#${abs}</span>
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-bold text-xs">Step ${step.num}</span>
            <span class="px-1 py-0.5 rounded border border-[var(--border)] font-mono text-[10px] font-semibold text-[var(--muted-foreground)]" title="Absolute step number (unique across the whole manual)">#${abs}</span>
            ${isCur ? `<span class="px-1.5 py-0.5 rounded bg-[var(--surface-sunken)] border border-[var(--border)] text-[10px] font-bold text-[var(--foreground)]">Current</span>` : ''}
            <span data-base-label="${escHtml(baseOvLabel)}" class="angle-override-chip ${baseOvLabel ? 'px-1.5 py-0.5 rounded bg-[var(--surface-sunken)] border border-[var(--border)] text-[10px] font-semibold text-[var(--muted-foreground)] shrink-0' : 'hidden'}">${escHtml(baseOvLabel)}</span>
            <span class="font-mono text-[10px] text-[var(--muted-foreground)]">${formatPartCount(step.parts.length)}</span>
          </div>
          <div class="text-[11px] text-[var(--muted-foreground)] truncate mt-0.5">${escHtml(ch.name)} · ${stepCam.side === 'bottom' ? 'Bottom' : 'Top'} ${Math.round(stepCam.az)}°</div>
        </div>
        <span class="angle-edge-badge hidden"></span>
      </button>`;
  }).join('');

  listEl.querySelectorAll('.angle-step-row').forEach((row: any) => {
    row.onclick = (e: any) => {
      if (touchDrag.shouldSuppressClick()) return;
      if (e.shiftKey) {
        e.preventDefault();
        window.getSelection?.()?.removeAllRanges();
      }
      const clickedNum = Number(row.getAttribute('data-step-num'));
      clickStepInSelection(applyAngleState.selection, clickedNum, { shiftKey: Boolean(e.shiftKey) });
      syncApplyAngleRangeUI();
    };
  });

  syncApplyAngleRangeUI();

  if (scrollToSource && srcId) {
    const curRow: any = listEl.querySelector(`[data-step-id="${srcId}"]`);
    if (curRow) curRow.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  // Progressively render 3D square step thumbnails in small batches so UI stays 60fps
  const theme = getActiveTheme();
  let idx = 0;
  const renderBatch = () => {
    if (applyAngleState.renderJobId !== jobId) return;
    const end = Math.min(allSteps.length, idx + 4);
    for (; idx < end; idx++) {
      const { ch, step } = allSteps[idx];
      const imgEl: any = listEl.querySelector(`[data-angle-thumb="${step.id}"]`);
      const phEl: any = listEl.querySelector(`[data-angle-ph="${step.id}"]`);
      if (!imgEl) continue;
      let url = applyAngleState.thumbCache.get(step.id);
      if (!url) {
        const prev = getPreviousPartsForStep(state.model, ch, step);
        const c = getStepCamera(step);
        const snap = renderSnapshot(prev, getRenderNewPartsForStep(step), c.az, c.el, 112, 112, 1.0, {
          highlightNew: state.highlightNew,
          highlightColor: state.highlightColor,
          fadePrev: state.fadePrev,
          fadeOpacity: state.fadeOpacity,
          unlit: state.stepLighting === 'none',
          showArrows: false,
          accent: theme.accent,
          ov: state.overrides[step.id] || {},
          ...(getPoseOverlayOptsForStep(step) || {}),
        });
        url = snap.url;
        applyAngleState.thumbCache.set(step.id, url);
      }
      imgEl.src = url;
      imgEl.classList.remove('opacity-0');
      if (phEl) phEl.classList.add('hidden');
    }
    if (idx < allSteps.length) {
      requestAnimationFrame(renderBatch);
    }
  };
  requestAnimationFrame(renderBatch);
}

function getStepShortLabel(step: any, ch: any = null) {
  const isMfBuild = Boolean((step.isStandaloneFigure || ch?.kind === 'minifigure') && !step.isMinifigPoseStep);
  if (isMfBuild && step.minifigName) return `Step ${step.num} (${step.minifigName})`;
  return `Step ${step.num}`;
}

const pageBreakHelpState: any = {
  activeTrigger: null,
  pinned: false,
  hideTimer: 0,
};

function isPageBreakHelpTooltipOpen() {
  const tip: any = document.getElementById('pageBreakHelpTooltip');
  return Boolean(pageBreakHelpState.activeTrigger && tip && !tip.classList.contains('hidden'));
}

function hidePageBreakHelpTooltip() {
  if (pageBreakHelpState.hideTimer) {
    clearTimeout(pageBreakHelpState.hideTimer);
    pageBreakHelpState.hideTimer = 0;
  }
  const prevTrigger = pageBreakHelpState.activeTrigger;
  if (prevTrigger) {
    prevTrigger.classList.remove('is-help-open');
    prevTrigger.setAttribute('aria-expanded', 'false');
    prevTrigger.removeAttribute('aria-describedby');
  }
  pageBreakHelpState.activeTrigger = null;
  pageBreakHelpState.pinned = false;
  const tip: any = document.getElementById('pageBreakHelpTooltip');
  if (tip) {
    tip.classList.add('hidden');
    tip.setAttribute('aria-hidden', 'true');
  }
}

function positionPageBreakHelpTooltip(triggerEl: any) {
  const tip: any = document.getElementById('pageBreakHelpTooltip');
  if (!tip || !triggerEl) return;
  const anchorRect = triggerEl.getBoundingClientRect();
  if (anchorRect.width === 0 && anchorRect.height === 0) {
    hidePageBreakHelpTooltip();
    return;
  }
  const pos = computeHelpTooltipPosition({
    anchor: anchorRect,
    tooltip: { width: tip.offsetWidth || 260, height: tip.offsetHeight || 72 },
    viewport: { width: window.innerWidth, height: window.innerHeight },
  });
  tip.style.left = `${pos.left}px`;
  tip.style.top = `${pos.top}px`;
  tip.dataset.placement = pos.placement;
  tip.style.setProperty('--pb-arrow-left', `${pos.arrowLeft}px`);
}

function showPageBreakHelpTooltip(triggerEl: any, opts: any = {}) {
  const tip: any = document.getElementById('pageBreakHelpTooltip');
  const textEl: any = document.getElementById('pageBreakHelpTooltipText');
  if (!tip || !textEl || !triggerEl) return;
  if (pageBreakHelpState.hideTimer) {
    clearTimeout(pageBreakHelpState.hideTimer);
    pageBreakHelpState.hideTimer = 0;
  }
  if (pageBreakHelpState.activeTrigger && pageBreakHelpState.activeTrigger !== triggerEl) {
    pageBreakHelpState.activeTrigger.classList.remove('is-help-open');
    pageBreakHelpState.activeTrigger.setAttribute('aria-expanded', 'false');
    pageBreakHelpState.activeTrigger.removeAttribute('aria-describedby');
  }
  const stepLabel = triggerEl.dataset?.pbHelpStep || '';
  const isPinnedBreak = triggerEl.dataset?.pbHelpPinned === '1';
  textEl.textContent = getPageBreakHelpExplanation({ stepLabel, pinned: isPinnedBreak });

  pageBreakHelpState.activeTrigger = triggerEl;
  pageBreakHelpState.pinned = Boolean(opts.pinned);
  triggerEl.classList.add('is-help-open');
  triggerEl.setAttribute('aria-expanded', 'true');
  triggerEl.setAttribute('aria-describedby', 'pageBreakHelpTooltip');

  tip.classList.remove('hidden');
  tip.setAttribute('aria-hidden', 'false');
  positionPageBreakHelpTooltip(triggerEl);
}

function togglePageBreakHelpTooltip(triggerEl: any) {
  if (!triggerEl) return;
  if (isPageBreakHelpTooltipOpen() && pageBreakHelpState.activeTrigger === triggerEl && pageBreakHelpState.pinned) {
    hidePageBreakHelpTooltip();
    return;
  }
  showPageBreakHelpTooltip(triggerEl, { pinned: true });
}

function scheduleHidePageBreakHelpTooltip() {
  if (pageBreakHelpState.pinned) return;
  if (pageBreakHelpState.hideTimer) clearTimeout(pageBreakHelpState.hideTimer);
  pageBreakHelpState.hideTimer = window.setTimeout(() => {
    pageBreakHelpState.hideTimer = 0;
    if (!pageBreakHelpState.pinned) hidePageBreakHelpTooltip();
  }, 130);
}

function toggleStepPageBreak(step: any, opts: any = {}) {
  if (!step) return;
  hidePageBreakHelpTooltip();
  const { ch = null, followToggledStep = false, refreshOverview = false } = opts;
  const currentPage = state.pages[state.pageIdx];
  const anchorStepId = state.selectedStepId || currentPage?.slots?.[0]?.step?.id || null;
  const prevPageIdx = findPageIndexForStep(state.pages, step.id);
  const prevPage = prevPageIdx >= 0 ? state.pages[prevPageIdx] : null;
  const prevSlotIdx = prevPage?.slots ? prevPage.slots.findIndex((sl: any) => sl.step.id === step.id) : 0;
  const toggledWasSelectedOnCurrentPage = Boolean(
    currentPage?.slots?.some((sl: any) => sl.step.id === step.id) && state.selectedStepId === step.id,
  );

  pushUndo();
  const res = toggleStepPageBreakOverride(state.overrides, step.id);
  state.overrides = res.overrides;
  rebuildPages();

  const targetIdx = findPageIndexForStep(state.pages, step.id);
  if (followToggledStep || toggledWasSelectedOnCurrentPage) {
    if (targetIdx >= 0) state.pageIdx = targetIdx;
    state.selectedStepId = step.id;
  } else if (anchorStepId) {
    const anchorIdx = findPageIndexForStep(state.pages, anchorStepId);
    if (anchorIdx >= 0) state.pageIdx = anchorIdx;
  }

  renderAll({ skipRebuildPages: true });
  const ovModal: any = document.getElementById('overviewModal');
  if (refreshOverview || (ovModal && !ovModal.classList.contains('hidden'))) {
    renderOverviewModal();
  }

  const targetPg = targetIdx >= 0 ? state.pages[targetIdx] : null;
  const movedToNewPage = res.pinned && prevSlotIdx > 0;
  showToast(getStepBreakFeedbackMessage({
    stepLabel: getStepShortLabel(step, ch),
    pinned: res.pinned,
    movedToNewPage,
    targetPageNum: targetPg?.num ?? null,
  }));
}

function applyMinifigStyleChange(rawStyle: any, anchorStepId: any = null) {
  const nextStyle = normalizeMinifigStepStyle(rawStyle);
  const currentStepId = anchorStepId || state.pages[state.pageIdx]?.slots?.[0]?.step?.id || null;
  state.minifigStyle = nextStyle;
  rebuildPages();
  if (currentStepId) {
    const idx = state.pages.findIndex((pg: any) => pg.slots?.some((sl: any) => sl.step.id === currentStepId));
    if (idx >= 0) state.pageIdx = idx;
  }
  renderAll({ skipRebuildPages: true });
}

function syncMinifigStyleButtonsUI(rawStyle = state.minifigStyle) {
  const activeStyle = normalizeMinifigStepStyle(rawStyle);
  document.querySelectorAll('.mf-style-btn').forEach((b: any) => {
    const act = b.getAttribute('data-mf-style') === activeStyle;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
    b.className = `mf-style-btn flex flex-col items-center justify-center gap-1 py-1.5 px-1.5 rounded-md border font-semibold text-xs transition-colors cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}`;
  });
}

function applyMinifigPlacementChange(rawMode: any, anchorStepId: any = null) {
  const nextMode = normalizeMinifigPlacementMode(rawMode);
  const currentStepId = anchorStepId || state.pages[state.pageIdx]?.slots?.[0]?.step?.id || null;
  if (state.model && Array.isArray(state.model.chapters)) {
    pushUndo();
    state.minifigPlacement = nextMode;
    state.model.chapters = applyMinifigPlacementToChapters(state.model.chapters, nextMode);
    overviewThumbCache.bumpEpoch();
    rebuildPages();
    if (currentStepId) {
      const idx = state.pages.findIndex((pg: any) => pg.slots?.some((sl: any) => sl.step.id === currentStepId));
      if (idx >= 0) state.pageIdx = idx;
    }
    renderAll({ skipRebuildPages: true });
  } else {
    state.minifigPlacement = nextMode;
    syncMinifigPlacementButtonsUI(nextMode);
  }
}

function syncMinifigPlacementButtonsUI(rawMode = state.minifigPlacement) {
  const activeMode = normalizeMinifigPlacementMode(rawMode);
  document.querySelectorAll('.mf-placement-btn').forEach((b: any) => {
    const act = b.getAttribute('data-mf-placement') === activeMode;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
    b.className = `mf-placement-btn flex flex-col items-center justify-center gap-1 py-1.5 px-1.5 rounded-md border font-semibold text-xs transition-colors cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}`;
  });
}

// =========================================================================
  return {
    DESTRUCTIVE_ALERT_SVG,
    applyDestructiveNoticeToEl,
    getCurrentManualEditsSummary,
    isConfirmActionDialogOpen,
    closeConfirmActionDialog,
    openConfirmActionDialog,
    openChoiceActionDialog,
    renderContextOverlay,
    attachStepRangeTouchDrag,
    applyAngleState,
    closeApplyAngleModal,
    syncApplyAngleRangeUI,
    pageBreakHelpState,
    isPageBreakHelpTooltipOpen,
    hidePageBreakHelpTooltip,
    showPageBreakHelpTooltip,
    scheduleHidePageBreakHelpTooltip,
    toggleStepPageBreak,
    applyMinifigStyleChange,
    syncMinifigStyleButtonsUI,
    applyMinifigPlacementChange,
    syncMinifigPlacementButtonsUI,
  };
}
