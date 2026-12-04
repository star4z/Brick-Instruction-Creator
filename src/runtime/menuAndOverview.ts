/* eslint-disable */
// Brick Instruction Works — Interactive WebGL Manual Studio Runtime
// Compiled & bundled locally by Vite for GitHub Pages and Neocities deployment.

import { getWizardSubpageVisibility } from '../engine/importWizard';
import { announceA11y } from './a11yManager';
import { isRestorableModelRecord } from '../engine/startupLoading';
import { computeMenuVisibility } from '../engine/menuVisibility';
import { computeScrollJumpVisibility } from '../engine/scrollJump';
import { isStepBreakContinuationSlice } from '../engine/pageBreaks';
import { SMART_AUTO_MIN_STEP_AREA_HEIGHT_IN, SMART_AUTO_MIN_STEP_AREA_WIDTH_IN, SMART_AUTO_MIN_STUD_SIZE_CM, buildSmartAutoPageContext, computePageDividerLines, computePageSlotRects, computeRepresentativeStepMetric, computeSmartAutoPreviewGrid, describePageLayoutSpec, getLayoutGroupStepRanges, getPageSizeWarningStepLinks, getSpecStepsPerPageCap, normalizePageLayoutSpec, normalizePageNumberPosition, resolvePageNumberSide } from '../engine/pageLayout';
import { canOpenExtraPageSettings } from '../engine/extraPages';
import { buildPagePreviewCacheKey, buildStepPreviewCacheKey, computeOverviewStepSignatures, computeOverviewThumbDimensions, computeStepPreviewPartSignature, resolveOverviewPagePreviewKind } from '../engine/overviewPreviews';
import { BOM_FIELD_META, computeBomTableColumns, getEnabledBomFields, normalizeBomConfig, packBomGridPages, reorderBomFields, summarizeBomConfig, toggleBomField } from '../engine/partsList';
import { computePaperPreviewBox } from '../engine/stepToolbar';
import { getLayoutGroupOverlapDestructiveNotice } from '../engine/destructiveActions';
import { BUILT_IN_THEMES, BUILT_IN_THEME_IDS, applyThemeBackgroundToElement, applyThemeFontsToElement, resolveThemeById, sanitizeLineWeight, sanitizePlacementArrowStyle, sanitizeProgressBarSpan, sanitizeStepBorderStyle, sanitizeStepLightingMode } from '../themes/customThemes';
import { normalizeCompleteMeta, normalizeCoverMeta } from '../cover/coverLayout';
import { countStepsInRangeSpans, formatAbsRange, formatStepRangeSpans, getAbsStepNum, isStepInRangeSpans, parseStepRangeInput, stepSetToRangeSpans } from '../engine/stepNumbering';
import { clickSpanInSelection, clickStepInSelection, createStepRangeSelection } from '../engine/stepRangeSelection';
import { describeStepEditReasons, isStepManuallyEdited } from '../engine/partialStepRegeneration';
import { buildBomTableHeaderIconSvg, buildBrickGlyphSvg } from '../engine/wordlessMode';
import { BRAND_LOGO_SVG_BODY } from './catalog';
import { getPreviewResolutionScale } from './math3d';


export function createMenuAndOverview(deps: Record<string, any>) {
  const {
    DESTRUCTIVE_ALERT_SVG,
    PAPER_FORMATS,
    applyDestructiveNoticeToEl,
    attachStepRangeTouchDrag,
    closeBomSetupModal,
    closePageSetupModal,
    computePageFrameDimensions,
    escHtml,
    formatPartCount,
    formatPhysicalDims,
    getActivePagePhysicalInches,
    getActiveTheme,
    getAllParts,
    getAllSteps,
    getBomUsableAreaInches,
    getEffectiveBomConfig,
    getEffectiveMinifigStyle,
    getEffectivePartOffsets,
    getMinifigSequentialPlanForStep,
    getPliThumb,
    getPoseOverlayOptsForStep,
    getPreviousPartsForStep,
    getRenderNewPartsForStep,
    getStepCamera,
    getSubmodelThumb,
    getThemeForPage,
    getWorkspaceViewportSize,
    hasMissingPartsToFetch,
    hidePageBreakHelpTooltip,
    importWizardState,
    isBomSetupModalOpen,
    overviewThumbCache,
    patchBomConfig,
    pushUndo,
    renderAll,
    renderSnapshot,
    resetZoom,
    showToast,
    state,
    syncAppUrlHash,
    syncKeyboardShortcutsMenuSummary,
    syncMinifigStyleButtonsUI,
    syncMinifigPlacementButtonsUI,
    syncStylePanel,
    syncStylePanelChrome,
    userLibRaw,
  } = deps;
// 9. MENU, STYLE POPOVER, PAGE LAYOUT GROUPS & PAGE OVERVIEW OVERLAY SYNC
// =========================================================================
const overviewRangeState: any = {
  active: false,
  selection: createStepRangeSelection(),
  pickerMode: 'default',
  onPickerConfirm: null,
  onPickerCancel: null,
};
const layoutGroupEditorState: any = { editingId: null, slotSizes: [] };

function syncLegacyLayoutFlag() {
  const lc = state.layoutConfig;
  if (lc.mode === 'auto') state.layout = 'auto';
  else if (lc.stepsPerPage === 1 && lc.mixedLayout === 'even') state.layout = '1-up';
  else if (lc.stepsPerPage === 2 && lc.mixedLayout === 'even') state.layout = '2-up';
  else if (lc.stepsPerPage === 4 && lc.mixedLayout === 'even' && lc.flow === 'column') state.layout = '4-up';
  else state.layout = 'custom';
}

function renderSlotSizeButtons(containerEl: any, count: any, sizesArr: any, onChange: any) {
  if (!containerEl) return;
  const n = Math.max(2, Math.min(12, Number(count) || 4));
  const nextLabel = { sm: 'S', md: 'M', lg: 'L' };
  const cycleOrder = { sm: 'md', md: 'lg', lg: 'sm' };
  containerEl.innerHTML = Array.from({ length: n }, (_: any, i: any) => {
    const val = sizesArr[i] === 'sm' || sizesArr[i] === 'lg' ? sizesArr[i] : 'md';
    const tone = val === 'lg'
      ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
      : val === 'sm'
        ? 'border-[var(--border)] bg-[var(--card)] opacity-75'
        : 'border-[var(--primary)]/50 bg-[var(--primary-soft)] text-[var(--primary-ink)]';
    return `<button type="button" data-slot-idx="${i}" class="slot-size-chip px-2.5 py-1 rounded-full border text-[11px] font-bold transition ${tone}">#${i + 1} · ${(nextLabel as Record<string, string>)[val]}</button>`;
  }).join('');
  containerEl.querySelectorAll('.slot-size-chip').forEach((btn: any) => {
    btn.onclick = () => {
      const idx = Number(btn.getAttribute('data-slot-idx'));
      const next = Array.from({ length: n }, (_: any, i: any) => (sizesArr[i] === 'sm' || sizesArr[i] === 'lg' ? sizesArr[i] : 'md'));
      next[idx] = (cycleOrder as Record<string, string>)[next[idx]] || 'md';
      onChange(next);
    };
  });
}

function populateGroupThemeOptions(selectedThemeId = '') {
  const sel: any = document.getElementById('grpThemeSelect');
  if (!sel) return;
  const allThemes = [...Object.values(BUILT_IN_THEMES), ...deps.getCustomThemes()];
  sel.innerHTML = `<option value="">Use Manual Default</option>` +
    allThemes.map((t: any) => `<option value="${escHtml(t.id)}">${escHtml(t.name)}</option>`).join('');
  sel.value = selectedThemeId || '';
}

function renderPaperFormatPreviewUI() {
  const boxEl: any = document.getElementById('paperFormatPreview');
  const dimsEl: any = document.getElementById('paperFormatDimsLabel');
  const ratioEl: any = document.getElementById('paperFormatRatioLabel');
  const selEl: any = document.getElementById('paperFormatSelect');
  if (selEl && selEl.value !== state.paperFormat) {
    selEl.value = state.paperFormat;
  }
  const cDiv = state.customUnit === 'cm' ? 2.54 : 1;
  const cWIn = Math.max(2, (Number(state.customWidth) || 10) / cDiv);
  const cHIn = Math.max(2, (Number(state.customHeight) || 8) / cDiv);
  const wsPaper = getWorkspaceViewportSize();
  const screenAspect = Math.max(0.62, Math.min(1.68, (wsPaper.width - 24) / Math.max(300, wsPaper.height - 170)));
  const preview = computePaperPreviewBox({
    paperFormat: state.paperFormat,
    orientation: state.orientation,
    customWidthIn: cWIn,
    customHeightIn: cHIn,
    screenAspect,
    maxWidthPx: 82,
    maxHeightPx: 66,
  });
  const activeFmt = PAPER_FORMATS[state.paperFormat] || PAPER_FORMATS.a4;
  if (dimsEl) {
    dimsEl.textContent = state.paperFormat === 'screen'
      ? 'Adapts automatically to your current screen'
      : `${formatPhysicalDims(preview.widthIn, preview.heightIn)}`;
  }
  if (ratioEl) {
    ratioEl.textContent = state.paperFormat === 'screen'
      ? (preview.isLandscape ? 'Screen · Wide' : 'Screen · Tall')
      : `${preview.isLandscape ? 'Landscape' : (Math.abs(preview.widthIn - preview.heightIn) < 0.05 ? 'Square' : 'Portrait')} · ${preview.ratioLabel}`;
  }
  if (boxEl) {
    const shortLbl = activeFmt.shortName || activeFmt.name;
    boxEl.innerHTML = `
      <div class="relative rounded-[4px] border-2 border-[var(--primary)] bg-[var(--card)] shadow-xs flex flex-col items-center justify-center transition-all duration-150 overflow-hidden" style="width:${preview.widthPx}px;height:${preview.heightPx}px">
        <span class="absolute top-0.5 left-0.5 w-1.5 h-1.5 border-t border-l border-[var(--primary)]/60"></span>
        <span class="absolute top-0.5 right-0.5 w-1.5 h-1.5 border-t border-r border-[var(--primary)]/60"></span>
        <span class="absolute bottom-0.5 left-0.5 w-1.5 h-1.5 border-b border-l border-[var(--primary)]/60"></span>
        <span class="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 border-b border-r border-[var(--primary)]/60"></span>
        <span class="font-mono text-[9px] font-bold text-[var(--primary-ink)] leading-tight text-center px-1 truncate max-w-full">${escHtml(shortLbl)}</span>
        ${state.paperFormat !== 'screen' ? `<span class="font-mono text-[8px] text-[var(--muted-foreground)] leading-none mt-0.5">${preview.widthIn.toFixed(1)}×${preview.heightIn.toFixed(1)}"</span>` : ''}
      </div>`;
  }
}

function getPrimaryPageSizeAction(warn: any) {
  if (!warn || !warn.hasWarning) return null;
  if (warn.suggestedFormats && warn.suggestedFormats.length > 0) {
    const first = warn.suggestedFormats[0];
    return {
      kind: 'format',
      formatId: first.formatId,
      orientation: first.orientation,
      label: first.label,
      buttonLabel: `Use ${first.label}`,
    };
  }
  if (warn.minRequiredPageWidthIn <= 48 && warn.minRequiredPageHeightIn <= 48) {
    return {
      kind: 'custom',
      widthIn: Math.min(48, Math.max(2, warn.minRequiredPageWidthIn)),
      heightIn: Math.min(48, Math.max(2, warn.minRequiredPageHeightIn)),
      label: 'Custom Size',
      buttonLabel: 'Use Custom Size',
    };
  }
  return null;
}

function applySuggestedPageSize(action: any) {
  if (!action) return;
  if (action.kind === 'format') {
    state.paperFormat = action.formatId;
    if (action.orientation) state.orientation = action.orientation;
    resetZoom();
    renderAll();
    showToast(`Switched page size to ${action.label}.`);
  } else if (action.kind === 'custom') {
    state.paperFormat = 'custom';
    if (state.customUnit === 'cm') {
      state.customWidth = +(action.widthIn * 2.54).toFixed(1);
      state.customHeight = +(action.heightIn * 2.54).toFixed(1);
    } else {
      state.customWidth = +action.widthIn.toFixed(1);
      state.customHeight = +action.heightIn.toFixed(1);
    }
    resetZoom();
    renderAll();
    showToast(`Switched to Custom page size (${state.customWidth} × ${state.customHeight} ${state.customUnit}).`);
  }
}

function jumpToStepById(stepId: any, opts: any = {}) {
  if (!stepId) return false;
  const pIdx = state.pages.findIndex((pg: any) => pg.slots?.some((sl: any) => sl.step.id === stepId));
  if (pIdx < 0) return false;
  deps.setLastPageNavDirection(pIdx < state.pageIdx ? -1 : 1);
  state.pageIdx = pIdx;
  state.selectedStepId = stepId;
  state.selectedPartIds.clear();
  if (opts.closePageSetup) {
    closePageSetupModal();
  }
  if (opts.closeErrorsModal) {
    document.getElementById('errorsModal')?.classList.add('hidden');
  }
  resetZoom();
  renderAll({ pageNavigationOnly: true });
  return true;
}

function renderPageSizeWarningMessageHtml(text: any, stepLinks: any) {
  let html = escHtml(text);
  if (!Array.isArray(stepLinks) || stepLinks.length === 0) return html;

  const linkCls = 'inline p-0 border-0 bg-transparent text-inherit font-bold underline decoration-current/60 underline-offset-2 hover:opacity-80 cursor-pointer';
  if (stepLinks.length > 1) {
    const countRe = new RegExp(`(^|[\\s(])${stepLinks.length} steps\\b`);
    html = html.replace(
      countRe,
      `$1<button type="button" data-toggle-warn-steps aria-expanded="false" class="${linkCls}">${stepLinks.length} steps</button>`,
    );
  }

  const worstStep = stepLinks.find((s: any) => s.isWorst) || (stepLinks.length === 1 ? stepLinks[0] : null);
  if (worstStep) {
    const stepRe = new RegExp(`(^|[\\s(])Step ${worstStep.stepNum}\\b`);
    const tip = `${worstStep.label}${worstStep.pageNum ? ` (Page ${worstStep.pageNum})` : ''} · ${worstStep.detail}`;
    html = html.replace(
      stepRe,
      `$1<button type="button" data-jump-step="${escHtml(worstStep.stepId)}" title="${escHtml(`Go to ${tip}`)}" class="${linkCls}">Step ${worstStep.stepNum}</button>`,
    );
  }
  return html;
}

function renderPageSizeWarningStepTriggerHtml(stepLinks: any) {
  if (!Array.isArray(stepLinks) || stepLinks.length === 0) return '';
  if (stepLinks.length === 1) {
    const only = stepLinks[0];
    return `<button type="button" data-jump-step="${escHtml(only.stepId)}" class="px-2.5 py-1 rounded-md border border-[var(--warning)]/40 bg-[var(--card)]/85 text-[var(--warning)] hover:bg-[var(--card)] font-semibold text-[11px] transition-colors cursor-pointer">Go to ${escHtml(only.label)} →</button>`;
  }
  return `<button type="button" data-toggle-warn-steps aria-expanded="false" class="px-2.5 py-1 rounded-md border border-[var(--warning)]/40 bg-[var(--card)]/85 text-[var(--warning)] hover:bg-[var(--card)] font-semibold text-[11px] transition-colors cursor-pointer inline-flex items-center gap-1"><span data-warn-steps-toggle-label>View ${stepLinks.length} steps</span><span data-warn-steps-caret aria-hidden="true">▾</span></button>`;
}

function renderPageSizeWarningStepListHtml(stepLinks: any) {
  if (!Array.isArray(stepLinks) || stepLinks.length <= 1) return '';
  return `
    <div data-warn-steps-list class="hidden pt-1.5 mt-0.5 border-t border-[var(--warning)]/20">
      <div class="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-0.5">
        ${stepLinks.map((lnk: any) => `
          <button type="button" data-jump-step="${escHtml(lnk.stepId)}" title="${escHtml(`Go to ${lnk.label}${lnk.pageNum ? ` · Page ${lnk.pageNum}` : ''} · ${lnk.detail}`)}" class="inline-flex items-center gap-1 px-2 py-1 rounded-md border ${lnk.isWorst ? 'border-[var(--warning)] bg-[var(--card)] font-bold' : 'border-[var(--warning)]/35 bg-[var(--card)]/80 font-semibold'} text-[11px] text-[var(--warning)] hover:border-[var(--warning)] hover:bg-[var(--card)] transition-colors cursor-pointer">
            <span>${escHtml(lnk.label)}</span>
            ${lnk.reason !== 'area' ? `<span class="font-mono text-[10px] opacity-75">${escHtml(lnk.studSizeCm.toFixed(2))} cm</span>` : ''}
          </button>`).join('')}
      </div>
    </div>`;
}

function bindPageSizeWarningStepLinks(containerEl: any, opts: any = {}) {
  if (!containerEl) return;
  const listEl: any = containerEl.querySelector('[data-warn-steps-list]');
  const toggles = Array.from(containerEl.querySelectorAll('[data-toggle-warn-steps]'));
  const stepCount = containerEl.querySelectorAll('[data-warn-steps-list] [data-jump-step]').length;

  if (listEl && toggles.length > 0) {
    const toggleList = () => {
      const expanded = listEl.classList.toggle('hidden') === false;
      toggles.forEach((btn: any) => {
        btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        const labelEl: any = btn.querySelector('[data-warn-steps-toggle-label]');
        if (labelEl && stepCount > 0) {
          labelEl.textContent = expanded ? `Hide ${stepCount} steps` : `View ${stepCount} steps`;
        }
        const caretEl: any = btn.querySelector('[data-warn-steps-caret]');
        if (caretEl) caretEl.textContent = expanded ? '▴' : '▾';
      });
    };
    toggles.forEach((btn: any) => { btn.onclick = toggleList; });
  }

  containerEl.querySelectorAll('[data-jump-step]').forEach((btn: any) => {
    btn.onclick = () => {
      const sid = btn.getAttribute('data-jump-step');
      if (sid) jumpToStepById(sid, opts);
    };
  });
}

function syncPageSizeWarningUI() {
  const warn = state.model && state.pageSizeWarning?.hasWarning ? state.pageSizeWarning : null;
  const action = warn ? getPrimaryPageSizeAction(warn) : null;

  const menuDot: any = document.getElementById('menuPageSetupWarnDot');
  if (menuDot) menuDot.classList.toggle('hidden', !warn);

  // Contextual inline warning inside Page Setup modal (non-blocking, only shown when a physical print size is too small)
  const setupEl: any = document.getElementById('pageSizeFitWarning');
  if (setupEl) {
    if (!warn) {
      setupEl.classList.add('hidden');
      setupEl.removeAttribute('data-tone');
      setupEl.innerHTML = '';
    } else {
      const stepLinks = getPageSizeWarningStepLinks(warn);
      const triggerHtml = renderPageSizeWarningStepTriggerHtml(stepLinks);
      const listHtml = renderPageSizeWarningStepListHtml(stepLinks);
      setupEl.setAttribute('data-tone', 'warning');
      setupEl.innerHTML = `
        ${DESTRUCTIVE_ALERT_SVG}
        <div class="min-w-0 flex-1 space-y-1.5">
          <div>${renderPageSizeWarningMessageHtml(warn.message, stepLinks)}</div>
          ${(action || triggerHtml) ? `
            <div class="flex items-center gap-1.5 flex-wrap">
              ${action ? `<button id="btnSetupApplySuggestedPageSize" type="button" class="px-2.5 py-1 rounded-md bg-[var(--warning)] text-white hover:opacity-90 font-semibold text-[11px] transition-opacity cursor-pointer">${escHtml(action.buttonLabel)}</button>` : ''}
              ${triggerHtml}
            </div>` : ''}
          ${listHtml}
        </div>`;
      setupEl.classList.remove('hidden');
      const setupBtn: any = setupEl.querySelector('#btnSetupApplySuggestedPageSize');
      if (setupBtn && action) setupBtn.onclick = () => applySuggestedPageSize(action);
      bindPageSizeWarningStepLinks(setupEl, { closePageSetup: true });
    }
  }
}

function getSmartAutoPreviewSample(spec = state.layoutConfig, stepRange: any = null) {
  const dims = computePageFrameDimensions();
  const ctx = buildSmartAutoPageContext({
    pageWidthIn: dims.widthIn,
    pageHeightIn: dims.heightIn,
    density: state.density,
    hasSubmodelIntro: false,
  });
  const allMetrics = Array.isArray(state.lastStepMetrics) ? state.lastStepMetrics : [];
  let scopedMetrics = allMetrics;
  if (stepRange && allMetrics.length > 0) {
    const spans = Array.isArray(stepRange.stepRanges) && stepRange.stepRanges.length > 0
      ? stepRange.stepRanges
      : (Number.isFinite(stepRange.startStepNum) && Number.isFinite(stepRange.endStepNum)
          ? [{ start: stepRange.startStepNum, end: stepRange.endStepNum }]
          : []);
    if (spans.length > 0) {
      const filtered = allMetrics.filter((m: any) => {
        const n = Number.isFinite(m.absStepNum) ? m.absStepNum : m.stepNum;
        return isStepInRangeSpans(n, spans);
      });
      if (filtered.length > 0) scopedMetrics = filtered;
    }
  }
  const repMetric = computeRepresentativeStepMetric(scopedMetrics);
  const est = computeSmartAutoPreviewGrid(ctx, repMetric ?? 45, spec);
  const cols = Math.max(1, est.cols);
  const rows = Math.max(1, est.rows);
  return {
    count: Math.max(1, est.maxSteps),
    grid: { cols, rows },
    fits: est.fits,
    isModelAware: Boolean(repMetric),
    widthIn: dims.widthIn,
    heightIn: dims.heightIn,
    isScreenFit: state.paperFormat === 'screen',
  };
}

function renderGridPreviewInto(containerEl: any, spec: any, maxW = 136, maxH = 92, autoPreview: any = null) {
  if (!containerEl) return;
  const cDiv = state.customUnit === 'cm' ? 2.54 : 1;
  const cWIn = Math.max(2, Math.min(120, (Number(state.customWidth) || 10) / cDiv));
  const cHIn = Math.max(2, Math.min(120, (Number(state.customHeight) || 8) / cDiv));
  const wsGrid = getWorkspaceViewportSize();
  const screenAspect = Math.max(0.62, Math.min(1.68, (wsGrid.width - 24) / Math.max(300, wsGrid.height - 170)));
  const pageBox = computePaperPreviewBox({
    paperFormat: state.paperFormat,
    orientation: state.orientation,
    customWidthIn: cWIn,
    customHeightIn: cHIn,
    screenAspect,
    maxWidthPx: maxW,
    maxHeightPx: maxH,
  });
  const basePadPx = state.density === 'compact' ? 4 : state.density === 'spacious' ? 9 : 6;
  const baseGapPx = state.density === 'compact' ? 2 : state.density === 'spacious' ? 4 : 3;
  const derivedCap = getSpecStepsPerPageCap(spec);
  const resolvedAuto = derivedCap === null ? (autoPreview || getSmartAutoPreviewSample(spec)) : null;
  const sampleCount = derivedCap === null
    ? Math.max(1, resolvedAuto.count)
    : Math.max(1, Math.min(24, derivedCap));
  const maxTracks = resolvedAuto?.grid ? Math.max(resolvedAuto.grid.cols, resolvedAuto.grid.rows) : 1;
  const padPx = maxTracks > 10 ? Math.min(basePadPx, 3) : basePadPx;
  const gapPx = maxTracks > 14 ? 1 : maxTracks > 7 ? Math.min(baseGapPx, 1.5) : baseGapPx;
  const innerW = Math.max(24, pageBox.widthPx - padPx * 2);
  const innerH = Math.max(20, pageBox.heightPx - padPx * 2);
  const rects = computePageSlotRects(
    sampleCount,
    spec,
    pageBox.isLandscape,
    innerW,
    innerH,
    gapPx,
    resolvedAuto?.grid || null,
  );
  const borderStyle = sanitizeStepBorderStyle(state.stepBorderStyle, 'lines');
  const previewDividers = borderStyle === 'lines'
    ? computePageDividerLines(rects, innerW, innerH, spec.flow, {
        junctionGap: Math.max(1.5, gapPx * 0.5),
      })
    : [];
  const previewDividerSvg = previewDividers.length > 0
    ? `<svg data-preview-dividers="true" class="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 ${innerW} ${innerH}" preserveAspectRatio="none" aria-hidden="true">${previewDividers.map((ln: any) => `<line x1="${ln.x1.toFixed(2)}" y1="${ln.y1.toFixed(2)}" x2="${ln.x2.toFixed(2)}" y2="${ln.y2.toFixed(2)}" stroke="var(--foreground)" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="butt" vector-effect="non-scaling-stroke" />`).join('')}</svg>`
    : '';
  const numFontPx = sampleCount > 12 ? 7 : sampleCount > 6 ? 8 : 10;
  containerEl.innerHTML = `
    <div class="relative rounded-[5px] border border-[var(--border-strong)] bg-[var(--card)] shadow-xs overflow-hidden transition-all duration-150" style="width:${pageBox.widthPx}px;height:${pageBox.heightPx}px;padding:${padPx}px">
      <div class="relative w-full h-full">
        ${previewDividerSvg}
        ${rects.map((r: any, i: any) => {
          const leftPct = (r.x / innerW) * 100;
          const topPct = (r.y / innerH) * 100;
          const widthPct = (r.w / innerW) * 100;
          const heightPct = (r.h / innerH) * 100;
          const accentFill = borderStyle === 'lines'
            ? (r.isFeatured ? 'bg-[var(--primary-soft)]/55 text-[var(--primary-ink)]' : 'bg-transparent text-[var(--foreground)]')
            : (r.isFeatured ? 'bg-[var(--primary-soft)] border-[var(--primary)] text-[var(--primary-ink)]' : 'bg-[var(--surface-sunken)] border-[var(--border-strong)] text-[var(--foreground)]');
          const borderCls = borderStyle === 'boxes'
            ? 'border'
            : borderStyle === 'none'
              ? 'border border-dashed opacity-80'
              : '';
          const radiusCls = r.w < 10 || r.h < 10 ? 'rounded-[1px]' : 'rounded-[3px]';
          const showLabel = r.w >= 11 && r.h >= 10;
          return `<div class="absolute ${radiusCls} ${borderCls} ${accentFill} flex items-center justify-center font-mono font-bold" style="left:${leftPct.toFixed(2)}%;top:${topPct.toFixed(2)}%;width:${widthPct.toFixed(2)}%;height:${heightPct.toFixed(2)}%;font-size:${numFontPx}px">${showLabel ? i + 1 : ''}</div>`;
        }).join('')}
      </div>
    </div>`;
}

function readGroupEditorDraftSpec() {
  const colsRaw: any = (document.getElementById('grpColsSelect') as any)?.value || 'auto';
  const rowsRaw: any = (document.getElementById('grpRowsSelect') as any)?.value || 'auto';
  const flow: any = (document.getElementById('grpFlowSelect') as any)?.value === 'row' ? 'row' : 'column';
  const mixedLayout: any = (document.getElementById('grpMixedSelect') as any)?.value || 'even';
  return normalizePageLayoutSpec({
    cols: colsRaw === 'auto' ? 'auto' : parseInt(colsRaw, 10),
    rows: rowsRaw === 'auto' ? 'auto' : parseInt(rowsRaw, 10),
    flow,
    mixedLayout,
    slotSizes: mixedLayout === 'custom_weights' ? [...layoutGroupEditorState.slotSizes] : [],
  });
}

function readGroupEditorStepSpans() {
  const maxStep = Math.max(1, getAllSteps(state.model).length);
  const raw: any = (document.getElementById('grpStepsInput') as any)?.value || '';
  return parseStepRangeInput(raw, maxStep);
}

function renderGroupGridPreviewUI() {
  const el: any = document.getElementById('grpGridPreview');
  if (!el) return;
  const draftSpec = readGroupEditorDraftSpec();
  const spans = readGroupEditorStepSpans();
  const range = spans.length > 0 ? { stepRanges: spans } : null;
  const autoPreview: any = getSpecStepsPerPageCap(draftSpec) === null
    ? getSmartAutoPreviewSample(draftSpec, range)
    : null;
  renderGridPreviewInto(el, draftSpec, 128, 78, autoPreview);
}

function renderLayoutGroupsList() {
  const listEl: any = document.getElementById('layoutGroupsList');
  if (!listEl) return;
  if (!state.layoutGroups || state.layoutGroups.length === 0) {
    listEl.innerHTML = `<div class="text-[11px] text-[var(--muted-foreground)] px-2.5 py-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)]/60">No step groups yet. Create one to customize layout or theme for a range of steps.</div>`;
    return;
  }
  listEl.innerHTML = state.layoutGroups.map((grp: any) => {
    const themeObj = grp.themeId ? resolveThemeById(grp.themeId, deps.getCustomThemes()) : null;
    const summary = describePageLayoutSpec(grp.layout);
    const spans = getLayoutGroupStepRanges(grp);
    const rangeLabel = formatStepRangeSpans(spans);
    const rangeDetail = describeAbsStepSpans(spans);
    return `
      <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)]">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-bold text-xs truncate">${escHtml(grp.name)}</span>
            <span class="px-1.5 py-0.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary-ink)] text-[10px] font-bold font-mono" title="Absolute step range">${escHtml(rangeLabel)}</span>
            ${themeObj ? `<span class="px-1.5 py-0.5 rounded-full border border-[var(--border)] bg-[var(--card)] text-[10px] font-semibold">${escHtml(themeObj.name)}</span>` : ''}
          </div>
          <div class="text-[10px] text-[var(--muted-foreground)] mt-0.5">${escHtml(summary)}${rangeDetail ? ` · ${escHtml(rangeDetail)}` : ''}</div>
        </div>
        <button type="button" data-edit-grp="${escHtml(grp.id)}" class="grp-edit-btn px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--card)] text-[11px] font-semibold hover:border-[var(--primary)] shrink-0 transition cursor-pointer">Edit</button>
      </div>`;
  }).join('');

  listEl.querySelectorAll('.grp-edit-btn').forEach((btn: any) => {
    btn.onclick = () => {
      const id = btn.getAttribute('data-edit-grp');
      const grp = state.layoutGroups.find((g: any) => g.id === id);
      if (grp) openLayoutGroupEditor(grp);
    };
  });
}

/** Finds a step by its absolute step number (unique across the manual). */
function findStepByAbsNum(absNum: any) {
  return getAllSteps(state.model).find(({ step }: any) => getAbsStepNum(step) === absNum) || null;
}

/** Human-readable mapping of an absolute range to chapter + printed step numbers. */
function describeAbsStepRange(lo: any, hi: any) {
  if (!state.model) return '';
  const a = findStepByAbsNum(Math.min(lo, hi));
  const b = findStepByAbsNum(Math.max(lo, hi));
  const fmt = (x: any) => (x ? `${x.ch.name ? `${x.ch.name} ` : ''}Step ${x.step.num}` : 'out of range');
  if (lo === hi) return fmt(a);
  if (a && b && a.ch.id === b.ch.id) return `${a.ch.name ? `${a.ch.name} ` : ''}Steps ${a.step.num}–${b.step.num}`;
  return `${fmt(a)} → ${fmt(b)}`;
}

/** Human-readable summary for one or more (possibly discontinuous) absolute step spans. */
function describeAbsStepSpans(spans: any) {
  if (!Array.isArray(spans) || spans.length === 0) return '';
  if (spans.length === 1) return describeAbsStepRange(spans[0].start, spans[0].end);
  const count = countStepsInRangeSpans(spans);
  return `${count} step${count === 1 ? '' : 's'} across ${spans.length} ranges`;
}

function syncGroupEditorDestructiveNotices(spans = readGroupEditorStepSpans()) {
  if (!spans || spans.length === 0) {
    applyDestructiveNoticeToEl('grpOverlapNotice', null);
    return;
  }
  applyDestructiveNoticeToEl(
    'grpOverlapNotice',
    getLayoutGroupOverlapDestructiveNotice({
      editingId: layoutGroupEditorState.editingId,
      startStepNum: spans[0].start,
      endStepNum: spans[spans.length - 1].end,
      stepRanges: spans,
      existingGroups: state.layoutGroups,
    }),
  );
}

function syncGroupRangeHintUI() {
  const hint: any = document.getElementById('grpRangeHint');
  const saveBtn: any = document.getElementById('btnGrpSave');
  const spans = readGroupEditorStepSpans();
  if (spans.length === 0) {
    if (hint) hint.textContent = 'Enter step numbers or ranges (e.g. 1-4, 7, 10-12)';
    if (saveBtn) saveBtn.disabled = true;
    applyDestructiveNoticeToEl('grpOverlapNotice', null);
    return;
  }
  if (saveBtn) saveBtn.disabled = false;
  if (hint) {
    const detail = describeAbsStepSpans(spans);
    hint.textContent = detail
      ? `${formatStepRangeSpans(spans)} = ${detail}`
      : formatStepRangeSpans(spans);
  }
  syncGroupEditorDestructiveNotices(spans);
  renderGroupGridPreviewUI();
}

function openLayoutGroupEditor(existingGroup: any = null, prefillRange: any = null) {
  const wrap: any = document.getElementById('layoutGroupEditor');
  if (!wrap) return;
  const allSteps = getAllSteps(state.model);
  const maxStep = Math.max(1, allSteps.length);
  const curPage = state.pages[state.pageIdx];
  const curSlots = curPage?.slots || [];
  const defaultStart = prefillRange?.start ?? (curSlots[0]?.step ? getAbsStepNum(curSlots[0].step) : 1);
  const defaultEnd = prefillRange?.end ?? (curSlots[curSlots.length - 1]?.step ? getAbsStepNum(curSlots[curSlots.length - 1].step) : Math.min(maxStep, defaultStart + 3));
  const initialSpans = existingGroup
    ? getLayoutGroupStepRanges(existingGroup)
    : (Array.isArray(prefillRange?.ranges) && prefillRange.ranges.length > 0
        ? prefillRange.ranges
        : [{ start: defaultStart, end: defaultEnd }]);

  layoutGroupEditorState.editingId = existingGroup?.id || null;
  layoutGroupEditorState.slotSizes = existingGroup?.layout?.slotSizes ? [...existingGroup.layout.slotSizes] : [];

  (document.getElementById('grpEditorTitle') as any).textContent = existingGroup ? `Edit "${existingGroup.name}"` : 'New Step Range Group';
  (document.getElementById('grpNameInput') as any).value = existingGroup
    ? existingGroup.name
    : `Steps ${formatStepRangeSpans(initialSpans)}`;
  const stepsInp: any = document.getElementById('grpStepsInput');
  if (stepsInp) {
    stepsInp.value = formatStepRangeSpans(initialSpans, { prefix: '', rangeDash: '-' });
    stepsInp.oninput = syncGroupRangeHintUI;
  }
  syncGroupRangeHintUI();
  (document.getElementById('grpColsSelect') as any).value = existingGroup ? String(existingGroup.layout.cols) : 'auto';
  (document.getElementById('grpRowsSelect') as any).value = existingGroup ? String(existingGroup.layout.rows) : 'auto';
  (document.getElementById('grpFlowSelect') as any).value = existingGroup ? existingGroup.layout.flow : 'column';
  (document.getElementById('grpMixedSelect') as any).value = existingGroup ? existingGroup.layout.mixedLayout : 'even';
  populateGroupThemeOptions(existingGroup?.themeId || '');
  (document.getElementById('btnGrpDelete') as any).classList.toggle('hidden', !existingGroup);
  syncGroupEditorSlotSizesUI();
  renderGroupGridPreviewUI();
  wrap.classList.remove('hidden');
  wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function closeLayoutGroupEditor() {
  layoutGroupEditorState.editingId = null;
  applyDestructiveNoticeToEl('grpOverlapNotice', null);
  const wrap: any = document.getElementById('layoutGroupEditor');
  if (wrap) wrap.classList.add('hidden');
}

function syncGroupEditorSlotSizesUI() {
  const mixed: any = (document.getElementById('grpMixedSelect') as any)?.value || 'even';
  const wrap: any = document.getElementById('grpSlotSizesWrap');
  const list: any = document.getElementById('grpSlotSizesList');
  if (!wrap || !list) return;
  wrap.classList.toggle('hidden', mixed !== 'custom_weights');
  if (mixed === 'custom_weights') {
    const draftSpec = readGroupEditorDraftSpec();
    const draftCap = getSpecStepsPerPageCap(draftSpec);
    const dynamicCount = draftCap ?? getSmartAutoPreviewSample(draftSpec).count;
    const count = Math.max(2, Math.min(12, dynamicCount));
    renderSlotSizeButtons(list, count, layoutGroupEditorState.slotSizes, (next: any) => {
      layoutGroupEditorState.slotSizes = next;
      syncGroupEditorSlotSizesUI();
    });
  }
  renderGroupGridPreviewUI();
}

function syncPageLayoutControlsUI() {
  const lc = state.layoutConfig;
  const derivedCap = getSpecStepsPerPageCap(lc);
  const autoPreview = derivedCap === null ? getSmartAutoPreviewSample(lc) : null;
  const chip: any = document.getElementById('layoutSummaryChip');
  if (chip) {
    chip.textContent = derivedCap === null
      ? (lc.mixedLayout === 'even' ? 'Auto · Dynamic' : describePageLayoutSpec(lc))
      : describePageLayoutSpec(lc);
  }

  // Render live default grid preview & explanatory text
  renderGridPreviewInto(document.getElementById('layoutGridPreview'), lc, 138, 94, autoPreview);
  const gridTitle: any = document.getElementById('layoutGridPreviewTitle');
  const gridDesc: any = document.getElementById('layoutGridPreviewDesc');
  if (gridTitle && gridDesc) {
    if (derivedCap === null) {
      const proportionTitle = lc.mixedLayout === 'hero_left' ? 'Large Left'
        : lc.mixedLayout === 'hero_top' ? 'Large Top'
        : lc.mixedLayout === 'hero_right' ? 'Large Right'
        : lc.mixedLayout === 'custom_weights' ? 'Custom Sizes'
        : 'Dynamic by Page Size';
      gridTitle.textContent = `Smart Auto Grid · ${proportionTitle}`;
      const pageLabel = autoPreview?.isScreenFit
        ? 'the viewport'
        : `${autoPreview!.widthIn.toFixed(1)}″ × ${autoPreview!.heightIn.toFixed(1)}″`;
      const oversizedNote = (state.pageSizeWarning?.hasWarning || (autoPreview?.isModelAware && !autoPreview.fits))
        ? ' Steps larger than this sheet are already placed 1 per page; use a larger paper size to keep every stud ≥ ' + SMART_AUTO_MIN_STUD_SIZE_CM + ' cm.'
        : '';
      gridDesc.textContent = `Adapts columns and rows dynamically to ${pageLabel} and each step's physical size—keeping at least ${SMART_AUTO_MIN_STEP_AREA_WIDTH_IN}″ × ${SMART_AUTO_MIN_STEP_AREA_HEIGHT_IN}″ per step (+ margins) and 1 stud ≥ ${SMART_AUTO_MIN_STUD_SIZE_CM} cm, with no fixed step limit. Page breaks always start a new page.${oversizedNote}`;
    } else {
      const flowTxt = lc.flow === 'column' ? 'top-to-bottom columns' : 'left-to-right rows';
      const mixedTxt = lc.mixedLayout === 'hero_left' ? 'with Step 1 featured large on the left'
        : lc.mixedLayout === 'hero_top' ? 'with Step 1 featured wide across the top'
        : lc.mixedLayout === 'hero_right' ? 'with the final step featured large on the right'
        : lc.mixedLayout === 'custom_weights' ? 'using custom S / M / L slot sizes'
        : 'in evenly sized step cells';
      gridTitle.textContent = `Up to ${derivedCap} Step${derivedCap === 1 ? '' : 's'} per Page · ${describePageLayoutSpec(lc)}`;
      gridDesc.textContent = `Fills ${flowTxt}, ${mixedTxt}. Page breaks end a page early.`;
    }
  }

  const colsSel: any = document.getElementById('layoutColsSelect');
  if (colsSel) colsSel.value = String(lc.cols);
  const rowsSel: any = document.getElementById('layoutRowsSelect');
  if (rowsSel) rowsSel.value = String(lc.rows);

  document.querySelectorAll('.step-flow-btn').forEach((b: any) => {
    const act = b.getAttribute('data-step-flow') === lc.flow;
    b.className = `step-flow-btn py-2 px-3 rounded-md border font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'}`;
  });

  document.querySelectorAll('.mixed-layout-btn').forEach((b: any) => {
    const act = b.getAttribute('data-mixed-layout') === lc.mixedLayout;
    b.className = `mixed-layout-btn py-2 px-2 rounded-md border font-semibold text-xs flex flex-col items-center gap-1 transition cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'}`;
  });

  const defWrap: any = document.getElementById('defaultSlotSizesWrap');
  const defList: any = document.getElementById('defaultSlotSizesList');
  if (defWrap && defList) {
    defWrap.classList.toggle('hidden', lc.mixedLayout !== 'custom_weights');
    if (lc.mixedLayout === 'custom_weights') {
      const slotCount = Math.max(2, Math.min(12, derivedCap ?? autoPreview?.count ?? 4));
      renderSlotSizeButtons(defList, slotCount, lc.slotSizes || [], (next: any) => {
        state.layoutConfig = { ...state.layoutConfig, slotSizes: next };
        renderAll();
      });
    }
  }

  renderLayoutGroupsList();
  syncPageSizeWarningUI();
}

function syncMenuControls() {
  const hasModel = Boolean(state.model);
  const hasParsedModel = Boolean(state.model?._parsed || isRestorableModelRecord(deps.getLastSourceRecord()));
  const diagCount = Array.isArray(state.diagnostics) ? state.diagnostics.length : 0;
  const vis = computeMenuVisibility({
    hasModel,
    hasParsedModel,
    pageCount: state.pages.length,
    diagnosticCount: diagCount,
    savedLibraryCount: userLibRaw.size,
    hasMissingPartsToFetch: hasModel ? hasMissingPartsToFetch() : false,
    isFetchingLibrary: deps.getFetchPartsInFlight(),
    showPartsList: Boolean(state.showPartsList),
  });

  if (!state.showPartsList && isBomSetupModalOpen()) {
    closeBomSetupModal();
  }

  const setVisible = (id: any, show: any) => {
    const el: any = document.getElementById(id);
    if (el) el.classList.toggle('hidden', !show);
  };

  setVisible('menuModelCard', vis.showModelCard);
  setVisible('menuCloseModelBtn', vis.showCloseModel);
  setVisible('menuModelProjectSection', vis.showModelProjectSection);
  setVisible('menuImportBtn', vis.showImportModel);
  setVisible('menuPrintBtn', vis.showPrintPdf);
  setVisible('menuErrorsBtn', vis.showModelIssues);
  setVisible('menuPagePrintSection', vis.showPagePrintSection || vis.showAutoGenerateSection);
  setVisible('menuPageSetupBtn', vis.showPageSetup);
  setVisible('menuStyleBtn', vis.showStyle);
  setVisible('menuFetchLibWrap', vis.showFetchLibrary);
  setVisible('menuClearLibBtn', vis.showClearLibrary);
  setVisible('menuStepGenBtn', vis.showAutoGenerateSection);
  const settingsSection: any = document.getElementById('menuSettingsSection');
  if (settingsSection) {
    const hasPrecedingSection =
      vis.showModelCard ||
      vis.showModelProjectSection ||
      vis.showPagePrintSection ||
      vis.showAutoGenerateSection;
    settingsSection.classList.toggle('pt-3.5', hasPrecedingSection);
    settingsSection.classList.toggle('border-t', hasPrecedingSection);
    settingsSection.classList.toggle('border-[var(--border)]', hasPrecedingSection);
  }

  const isPageSetupWizard = importWizardState.active && importWizardState.subpage === 'pageSetup';
  const pageSetupWizVis = getWizardSubpageVisibility(isPageSetupWizard);

  setVisible('pageSetupRangeGroupsSection', pageSetupWizVis.showStepRangeGroups);
  setVisible('btnBackPageSetupWizard', pageSetupWizVis.showWizardBackButton);
  if (!pageSetupWizVis.showPageSizeFitWarning) {
    document.getElementById('pageSizeFitWarning')?.classList.add('hidden');
  }
  const pageSetupFooterEl: any = document.getElementById('pageSetupFooter');
  if (pageSetupFooterEl) {
    pageSetupFooterEl.classList.toggle('justify-between', isPageSetupWizard);
    pageSetupFooterEl.classList.toggle('justify-end', !isPageSetupWizard);
  }
  setVisible('pageSetupCancelBtn', isPageSetupWizard);
  const pageSetupDoneBtnEl: any = document.getElementById('pageSetupDoneBtn');
  if (pageSetupDoneBtnEl) {
    pageSetupDoneBtnEl.textContent = isPageSetupWizard ? 'Apply' : 'Done';
  }
  syncStylePanelChrome();

  const activeFmt = PAPER_FORMATS[state.paperFormat] || PAPER_FORMATS.a4;
  (document.getElementById('customSizeWrap') as any).classList.toggle('hidden', state.paperFormat !== 'custom');
  (document.getElementById('orientationWrap') as any).classList.toggle('hidden', !activeFmt.supportsOrientation);
  const wInEl: any = document.getElementById('customWidthIn'), hInEl: any = document.getElementById('customHeightIn');
  if (wInEl && document.activeElement !== wInEl) wInEl.value = String(Number(state.customWidth.toFixed(2)));
  if (hInEl && document.activeElement !== hInEl) hInEl.value = String(Number(state.customHeight.toFixed(2)));
  document.querySelectorAll('.unit-btn').forEach((b: any) => {
    const act = b.getAttribute('data-unit') === state.customUnit;
    b.className = `unit-btn px-2.5 py-1 rounded text-xs font-semibold transition cursor-pointer ${act ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'text-[var(--muted-foreground)]'}`;
  });
  const cDiv = state.customUnit === 'cm' ? 2.54 : 1;
  const cWIn = Math.max(2, (Number(state.customWidth) || 10) / cDiv);
  const cHIn = Math.max(2, (Number(state.customHeight) || 8) / cDiv);
  const equivEl: any = document.getElementById('customUnitEquiv');
  if (equivEl) {
    equivEl.textContent = state.customUnit === 'in'
      ? `= ${(cWIn * 2.54).toFixed(1)} × ${(cHIn * 2.54).toFixed(1)} cm`
      : `= ${cWIn.toFixed(2)} × ${cHIn.toFixed(2)} in`;
  }
  const [actWIn, actHIn] = getActivePagePhysicalInches();
  const pageSetupSub: any = document.getElementById('pageSetupSubtitle');
  if (pageSetupSub) {
    pageSetupSub.textContent = isPageSetupWizard
      ? 'Project-level paper size, default grid, text & labels, and included pages'
      : state.paperFormat === 'screen'
        ? 'Adapts to current screen · Change paper size, grids & step groups'
        : `${activeFmt.shortName || activeFmt.name} · ${formatPhysicalDims(actWIn, actHIn)}`;
  }
  renderPaperFormatPreviewUI();
  document.querySelectorAll('.orient-btn').forEach((b: any) => {
    const act = b.getAttribute('data-orient') === state.orientation;
    b.className = `orient-btn py-2.5 px-3 rounded-lg border font-semibold flex items-center justify-center gap-2.5 transition cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'}`;
  });
  syncPageLayoutControlsUI();
  document.querySelectorAll('.dens-btn').forEach((b: any) => {
    const act = b.getAttribute('data-density') === state.density;
    b.className = `dens-btn py-2.5 px-2 rounded-lg border font-semibold flex flex-col items-center gap-1.5 transition cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'}`;
  });
  const effPgFmt = state.wordlessMode && state.pageNumberFormat === 'page_n' ? 'number' : state.pageNumberFormat;
  document.querySelectorAll('.pgnum-btn').forEach((b: any) => {
    const fmt = b.getAttribute('data-pgnum');
    const disabledByWordless = Boolean(state.wordlessMode && fmt === 'page_n');
    const act = !disabledByWordless && fmt === effPgFmt;
    b.disabled = false;
    b.setAttribute('aria-disabled', disabledByWordless ? 'true' : 'false');
    b.title = disabledByWordless ? 'Hidden by Wordless Instructions — click to jump to Wordless setting' : '';
    b.className = `pgnum-btn py-2.5 px-1.5 rounded-lg border font-semibold flex flex-col items-center gap-1 transition cursor-pointer ${
      disabledByWordless
        ? 'border-[var(--border)] bg-[var(--surface-sunken)] opacity-45 hover:opacity-75'
        : act
          ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
          : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'
    }`;
  });
  const pgNumPos = normalizePageNumberPosition(state.pageNumberPosition);
  const pgNumsOff = effPgFmt === 'none';
  document.querySelectorAll('.pgnum-pos-btn').forEach((b: any) => {
    const pos = b.getAttribute('data-pgnum-pos');
    const act = !pgNumsOff && pos === pgNumPos;
    b.disabled = pgNumsOff;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
    b.title = pgNumsOff ? 'Enable a Page Number Format above to choose page number placement' : '';
    b.className = `pgnum-pos-btn py-2.5 px-2.5 rounded-lg border font-semibold flex flex-col items-center gap-1.5 transition ${
      pgNumsOff
        ? 'border-[var(--border)] bg-[var(--surface-sunken)] opacity-45 cursor-not-allowed'
        : act
          ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer'
          : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] cursor-pointer'
    }`;
  });
  const pgNumPosHintEl: any = document.getElementById('pageNumPosHint');
  if (pgNumPosHintEl) {
    pgNumPosHintEl.textContent = pgNumsOff
      ? 'Page numbers are currently turned off.'
      : pgNumPos === 'outside'
        ? 'Booklet spread: even pages (2, 4, …) on bottom-left, odd pages (1, 3, …) on bottom-right.'
        : 'Every page number is placed in the bottom-right corner.';
  }
  const setChk = (id: any, val: any) => { const el: any = document.getElementById(id); if (el) el.checked = Boolean(val); };
  setChk('toggleWordlessMode', state.wordlessMode);
  syncStepBorderStyleUI(state.stepBorderStyle);
  setChk('togglePageTitle', state.showPageTitle);
  setChk('togglePageTitleSetup', state.showPageTitle);
  syncProgressBarUI(state);
  setChk('toggleShowCover', state.showCover);
  setChk('toggleShowBrickSeparator', state.showBrickSeparator);
  setChk('toggleShowBuildRoadmap', state.showBuildRoadmap);
  setChk('toggleShowPlayFeatures', state.showPlayFeatures);
  setChk('toggleShowComplete', state.showBuildComplete);
  setChk('toggleShowPartsList', state.showPartsList);
  setChk('toggleShowBackCover', state.showBackCover);
  for (const [btnId, kind] of [
    ['btnOpenCoverSettings', 'cover'],
    ['btnOpenCompleteSettings', 'complete'],
    ['btnOpenPartsListSettings', 'bom'],
    ['btnOpenBackCoverSettings', 'back'],
  ]) {
    const canOpen = pageSetupWizVis.showExtraPageSettingsLinks && canOpenExtraPageSettings(state, kind as any, hasModel);
    const btn: any = document.getElementById(btnId);
    if (btn) {
      btn.classList.toggle('hidden', !canOpen);
      btn.classList.toggle('inline-flex', canOpen);
      btn.hidden = !canOpen;
      btn.disabled = !canOpen;
    }
  }
  setChk('toggleDetectDuplicates', state.detectDuplicates);
  setChk('toggleMinifig1to1', state.showMinifig1to1);
  syncMinifigStyleButtonsUI(state.minifigStyle);
  syncMinifigPlacementButtonsUI(state.minifigPlacement);

  syncBomSetupUI();

  const effectiveFade = state.fadePrev ? state.fadeOpacity : 1.0;
  document.querySelectorAll('.fade-chip').forEach((b: any) => {
    const act = Math.abs(parseFloat(b.getAttribute('data-fade')) - effectiveFade) < 0.05;
    b.className = `fade-chip flex flex-col items-center gap-1 py-1.5 px-1 rounded-md border font-semibold text-xs transition cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--background)]'}`;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
  });
  syncFadeVisibilityPreview();
  syncStepLightingUI(state.stepLighting);
  syncArrowStyleUI(state);
  syncHighlightWeightUI(state);
  syncOutlineWeightUI(state);

  syncStylePanel();
  syncKeyboardShortcutsMenuSummary();
}

function syncArrowStyleUI(opts = state) {
  const arrowsOn = opts?.autoPlacementArrows !== false;
  const activeStyle = arrowsOn ? sanitizePlacementArrowStyle(opts?.arrowStyle, 'flat') : 'off';
  document.querySelectorAll('.arrow-style-chip').forEach((b: any) => {
    const act = b.getAttribute('data-arrow-style') === activeStyle;
    b.className = `arrow-style-chip flex flex-col items-center justify-end gap-1 py-1.5 px-2 rounded-md border font-semibold text-xs transition cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--background)]'}`;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
  });
  const showLit = activeStyle === '3d';
  const subOpts: any = document.getElementById('arrowSubOptions');
  if (subOpts) {
    subOpts.classList.toggle('hidden', !arrowsOn);
  }
  const colorsWrap: any = document.getElementById('arrowColorsWrap');
  if (colorsWrap) {
    colorsWrap.classList.toggle('hidden', !arrowsOn);
  }
  const litWrap: any = document.getElementById('arrowLightingWrap');
  if (litWrap) {
    litWrap.classList.toggle('hidden', !showLit);
    litWrap.classList.toggle('flex', showLit);
  }
  const arrowOutWrap: any = document.getElementById('arrowOutlineWrap');
  if (arrowOutWrap) {
    arrowOutWrap.classList.toggle('opacity-45', !arrowsOn);
    arrowOutWrap.classList.toggle('cursor-not-allowed', !arrowsOn);
    arrowOutWrap.classList.toggle('cursor-pointer', arrowsOn);
    arrowOutWrap.title = arrowsOn
      ? 'Draw dark outlines around placement arrows'
      : 'Enable Placement Arrows above to outline arrows';
  }
  const outChk: any = document.getElementById('toggleArrowOutlines');
  if (outChk) {
    outChk.checked = Boolean(opts?.arrowOutlines);
    outChk.disabled = !arrowsOn;
  }
  const litChk: any = document.getElementById('toggleArrowLighting');
  if (litChk) litChk.checked = Boolean(opts?.arrowLighting);
}

function syncHighlightWeightUI(opts = state) {
  const hlOn = Boolean(opts?.highlightNew);
  const newChk: any = document.getElementById('toggleOutlineNewParts');
  if (newChk) newChk.checked = hlOn;
  const hlCol: any = document.getElementById('highlightColor');
  if (hlCol) hlCol.classList.toggle('hidden', !hlOn);
}

function syncOutlineWeightUI(opts = state) {
  const outOn = Boolean(opts?.starkBlackOutlines);
  const hlOn = Boolean(opts?.highlightNew);
  const arrowOutOn = opts?.autoPlacementArrows !== false && Boolean(opts?.arrowOutlines);
  const anyOutlineOn = outOn || hlOn || arrowOutOn;
  const allChk: any = document.getElementById('toggleOutlineAllParts');
  if (allChk) allChk.checked = outOn;
  const newChk: any = document.getElementById('toggleOutlineNewParts');
  if (newChk) newChk.checked = hlOn;
  const hlCol: any = document.getElementById('highlightColor');
  if (hlCol) hlCol.classList.toggle('hidden', !hlOn);
  const rowEl: any = document.getElementById('outlineThicknessRow');
  if (rowEl) rowEl.classList.toggle('opacity-45', !anyOutlineOn);
  const activeWeight = sanitizeLineWeight(opts?.outlineLineWeight, 'medium');
  document.querySelectorAll('.outline-weight-chip').forEach((b: any) => {
    const act = b.getAttribute('data-outline-weight') === activeWeight;
    b.className = `outline-weight-chip flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-md border font-semibold text-[11px] leading-tight transition cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--background)]'}`;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
  });
}

function syncStepBorderStyleUI(mode = state.stepBorderStyle) {
  const activeMode = sanitizeStepBorderStyle(mode, state.showStepBorders ? 'boxes' : 'lines');
  document.querySelectorAll('.step-border-style-btn').forEach((b: any) => {
    const act = b.getAttribute('data-step-border-style') === activeMode;
    b.className = `step-border-style-btn flex flex-col items-center justify-end gap-1 py-1.5 px-2 rounded-md border font-semibold text-xs transition-colors cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}`;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
  });
  document.querySelectorAll('.step-border-style-setup-btn').forEach((b: any) => {
    const act = b.getAttribute('data-step-border-style') === activeMode;
    b.className = `step-border-style-setup-btn py-2.5 px-2 rounded-lg border font-semibold flex flex-col items-center justify-end gap-1.5 transition cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'}`;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
  });
  const activeWeight = Number(state.stepNumWeight) === 300 || Number(state.stepNumWeight) === 500 ? Number(state.stepNumWeight) : 800;
  document.querySelectorAll('.step-num-weight-btn').forEach((b: any) => {
    const w = Number(b.getAttribute('data-step-num-weight'));
    const act = w === activeWeight;
    const wCls = w === 300 ? 'font-light' : (w === 500 ? 'font-medium' : 'font-extrabold');
    b.className = `step-num-weight-btn flex flex-col items-center justify-center gap-0.5 py-1.5 px-2 rounded-md border ${wCls} text-xs transition-colors cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}`;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
  });
}

function syncProgressBarUI(opts = state) {
  const showBar = opts?.showProgressBar !== false;
  const activeMode = showBar ? sanitizeProgressBarSpan(opts?.progressBarSpan, 'page') : 'none';
  document.querySelectorAll('.progress-bar-span-btn').forEach((b: any) => {
    const act = b.getAttribute('data-progress-bar-span') === activeMode;
    b.className = `progress-bar-span-btn flex flex-col items-center justify-end gap-1 py-1.5 px-1.5 rounded-md border font-semibold text-xs transition-colors cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}`;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
  });
  document.querySelectorAll('.progress-bar-span-setup-btn').forEach((b: any) => {
    const act = b.getAttribute('data-progress-bar-span') === activeMode;
    b.className = `progress-bar-span-setup-btn py-2.5 px-2 rounded-lg border font-semibold flex flex-col items-center justify-end gap-1.5 transition cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'}`;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
  });
  const hintEl: any = document.getElementById('progressBarSpanHint');
  if (hintEl) {
    hintEl.textContent = !showBar
      ? 'No build progress bar is shown on step pages.'
      : activeMode === 'spread'
        ? 'Booklet print: progress bar spans continuously across facing even (left) and odd (right) pages.'
        : 'Each step page displays its own complete progress bar.';
  }
}

function syncStepLightingUI(mode = state.stepLighting) {
  const activeMode = sanitizeStepLightingMode(mode, state.highQualityStepRender ? 'studio' : 'none');
  document.querySelectorAll('.step-lighting-chip').forEach((b: any) => {
    const act = b.getAttribute('data-step-lighting') === activeMode;
    b.className = `step-lighting-chip flex flex-col items-center justify-center gap-1 py-1.5 px-2 rounded-md border font-semibold text-xs transition cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--background)]'}`;
  });
  const hintEl: any = document.getElementById('stepLightingHint');
  if (hintEl) {
    hintEl.textContent = activeMode === 'none'
      ? 'Flat uniform colors'
      : activeMode === 'studio'
        ? 'Soft shadows & bevels'
        : '3-point brick shading';
  }
}

function syncFadeVisibilityPreview(opts: any = null) {
  const fadePrev = opts ? Boolean(opts.fadePrev) : Boolean(state.fadePrev);
  const fadeOpacity = opts ? Number(opts.fadeOpacity) : Number(state.fadeOpacity);
  const effectiveOpacity = fadePrev ? fadeOpacity : 1.0;
  document.querySelectorAll('.fade-chip').forEach((b: any) => {
    const val = parseFloat(b.getAttribute('data-fade') || '1.0');
    const act = Math.abs(val - effectiveOpacity) < 0.04;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
  });
  const arrowsOn = opts ? opts.autoPlacementArrows !== false : state.autoPlacementArrows !== false;
  const showFadeSub = effectiveOpacity < 0.99 && arrowsOn;
  const fadeSubEl: any = document.getElementById('fadeSubOptions');
  if (fadeSubEl) fadeSubEl.classList.toggle('hidden', !showFadeSub);
  const skipChk: any = document.getElementById('toggleSkipColorCamoOffsets');
  if (skipChk) {
    skipChk.checked = opts
      ? opts.skipColorCamoOffsetsWhenFaded !== false
      : state.skipColorCamoOffsetsWhenFaded !== false;
  }
}

let overviewThumbObserver: any = null;
let overviewThumbQueue: any[] = [];
let overviewThumbRafId = 0;
let overviewThumbRenderJobId = 0;
const overviewThumbTasks = new WeakMap();

function isOverviewModalOpen() {
  const modal: any = document.getElementById('overviewModal');
  return Boolean(modal && !modal.classList.contains('hidden'));
}

function stopOverviewThumbQueue() {
  overviewThumbRenderJobId++;
  overviewThumbQueue = [];
  if (overviewThumbRafId) {
    cancelAnimationFrame(overviewThumbRafId);
    overviewThumbRafId = 0;
  }
  if (overviewThumbObserver) {
    overviewThumbObserver.disconnect();
    overviewThumbObserver = null;
  }
}

function closeOverviewModal(opts: { confirmed?: boolean } = {}) {
  hidePageBreakHelpTooltip();
  stopOverviewThumbQueue();
  document.getElementById('overviewModal')?.classList.add('hidden');
  if (overviewRangeState.pickerMode === 'step_gen') {
    const onCancel = overviewRangeState.onPickerCancel;
    overviewRangeState.pickerMode = 'default';
    overviewRangeState.onPickerConfirm = null;
    overviewRangeState.onPickerCancel = null;
    overviewRangeState.active = false;
    if (!opts?.confirmed && typeof onCancel === 'function') {
      onCancel();
    }
  }
  syncAppUrlHash();
}

function renderOverviewThumbTask(task: any) {
  if (task.kind === 'bom_grid') {
    const imgs = task.bomImgs || [];
    const entries = task.bomEntries || [];
    let anyLoaded = false;
    for (let i = 0; i < imgs.length && i < entries.length; i++) {
      const url = getPliThumb(entries[i].part);
      if (url) {
        imgs[i].src = url;
        imgs[i].classList.remove('opacity-0');
        anyLoaded = true;
      }
    }
    if (anyLoaded && task.phEl) task.phEl.classList.add('hidden');
    return;
  }

  let url = overviewThumbCache.get(task.cacheKey);
  if (!url) {
    if (task.kind === 'step') {
      const { ch, step, minifigSeqSlice, cam, ov, modelScale, effectivePartOffsets, isMfSeq, accent, width, height } = task;
      let prev: any[] = [];
      let next = step.parts || [];
      let snapOpts = {
        highlightNew: state.highlightNew,
        highlightColor: state.highlightColor,
        fadePrev: state.fadePrev,
        fadeOpacity: state.fadeOpacity,
        unlit: state.stepLighting === 'none',
        showArrows: false,
        arrowColor: state.arrowColor,
        arrowFallbackColor: state.arrowFallbackColor,
        arrowStyle: state.arrowStyle,
        arrowOutlines: state.arrowOutlines,
        arrowLighting: state.arrowLighting,
        accent,
        ov,
        partOffsets: effectivePartOffsets,
      };
      if (isMfSeq && minifigSeqSlice) {
        const seqPlan = getMinifigSequentialPlanForStep(step);
        const stageIdx = Math.max(0, Math.min(seqPlan.stages.length - 1, minifigSeqSlice.end - 1));
        const stage = seqPlan.stages[stageIdx];
        if (stage) {
          prev = stage.baseParts || [];
          next = stage.addedParts || [];
          snapOpts = {
            ...snapOpts,
            partOffsets: stage.partOffsets || {},
          };
        }
      } else {
        prev = getPreviousPartsForStep(state.model, ch, step);
        next = getRenderNewPartsForStep(step);
        const poseOverlay = getPoseOverlayOptsForStep(step);
        if (poseOverlay) {
          snapOpts = {
            ...snapOpts,
            ...poseOverlay,
          };
        }
      }
      if (prev.length === 0 && next.length === 0) return;
      const snap = renderSnapshot(prev, next, cam.az, cam.el, width, height, modelScale, snapOpts);
      url = snap.url;
    } else if (task.kind === 'page_3d') {
      if (!task.parts || task.parts.length === 0) return;
      const snap = renderSnapshot([], task.parts, task.az, task.el, task.width, task.height, 1.0, {
        highlightNew: false,
        fadePrev: false,
        showArrows: false,
        tightFit: Boolean(task.tightFit),
        heroShading: Boolean(task.heroShading),
        unlit: !task.heroShading && state.stepLighting === 'none',
        accent: task.accent,
      });
      url = snap.url;
    }
    if (url) overviewThumbCache.set(task.cacheKey, url);
  }

  if (url && task.imgEl) {
    task.imgEl.src = url;
    task.imgEl.classList.remove('opacity-0');
    if (task.phEl) task.phEl.classList.add('hidden');
  }
}

function flushOverviewThumbQueue(jobId: any) {
  overviewThumbRafId = 0;
  if (jobId !== overviewThumbRenderJobId || !isOverviewModalOpen()) {
    overviewThumbQueue = [];
    return;
  }
  const listEl: any = document.getElementById('overviewList');
  const listRect = listEl ? listEl.getBoundingClientRect() : null;
  const budget = 3;
  let rendered = 0;
  while (overviewThumbQueue.length > 0 && rendered < budget) {
    let pickIdx = 0;
    if (listRect && listRect.height > 0 && overviewThumbQueue.length > 1) {
      const visIdx = overviewThumbQueue.findIndex((t: any) => {
        if (!t.targetEl?.isConnected) return false;
        const r = t.targetEl.getBoundingClientRect();
        return r.bottom >= listRect.top - 180 && r.top <= listRect.bottom + 180;
      });
      if (visIdx >= 0) pickIdx = visIdx;
    }
    const task = overviewThumbQueue.splice(pickIdx, 1)[0];
    if (!task || !task.targetEl?.isConnected || task.done) continue;
    task.done = true;
    try {
      renderOverviewThumbTask(task);
    } catch (_: any) {}
    rendered++;
  }
  if (overviewThumbQueue.length > 0 && jobId === overviewThumbRenderJobId) {
    overviewThumbRafId = requestAnimationFrame(() => flushOverviewThumbQueue(jobId));
  }
}

function enqueueOverviewThumbTask(task: any, jobId: any) {
  if (!task || task.done || jobId !== overviewThumbRenderJobId) return;
  if (task.cacheKey) {
    const cached = overviewThumbCache.get(task.cacheKey);
    if (cached && task.imgEl) {
      task.done = true;
      task.imgEl.src = cached;
      task.imgEl.classList.remove('opacity-0');
      if (task.phEl) task.phEl.classList.add('hidden');
      return;
    }
  }
  overviewThumbQueue.push(task);
  if (!overviewThumbRafId) {
    overviewThumbRafId = requestAnimationFrame(() => flushOverviewThumbQueue(jobId));
  }
}

function observeOverviewThumbs(targets: any, scrollRoot: any, jobId: any) {
  if (!targets.length || jobId !== overviewThumbRenderJobId) return;
  if (typeof IntersectionObserver !== 'undefined') {
    overviewThumbObserver = new IntersectionObserver((entries: any) => {
      if (jobId !== overviewThumbRenderJobId) return;
      for (const entry of  entries) {
        if (entry.isIntersecting) {
          overviewThumbObserver?.unobserve(entry.target);
          const task = overviewThumbTasks.get(entry.target);
          if (task) enqueueOverviewThumbTask(task, jobId);
        }
      }
    }, { root: scrollRoot || null, rootMargin: '180px 0px' });
    for (const el of targets) overviewThumbObserver.observe(el);
  } else {
    for (const el of targets) {
      const task = overviewThumbTasks.get(el);
      if (task) enqueueOverviewThumbTask(task, jobId);
    }
  }
}

let bomFieldDragIdx = -1;

function buildBomAlignIconSvg(flowAxis: any, horizontalDir: any, verticalDir: any, align: any) {
  // 4x2 grid (rows mode) or 2x4 grid (columns mode) showing 1 full track + 2-item partial track
  const isCols = flowAxis === 'columns';
  const cols = isCols ? 2 : 4;
  const rows = isCols ? 4 : 2;
  const demoItems = [1, 2, 3, 4, 5, 6];
  const demoSpans = demoItems.map(() => ({ colSpan: 1, rowSpan: 1 }));
  const cells = packBomGridPages(demoItems, demoSpans, cols, rows, {
    flowAxis,
    horizontalDir,
    verticalDir,
    align,
  })[0] || [];

  const w = 36, h = 20, pad = 2, gap = 1.6;
  const cw = (w - pad * 2 - gap * (cols - 1)) / cols;
  const ch = (h - pad * 2 - gap * (rows - 1)) / rows;
  const rects = cells.map((c: any, idx: any) => {
    const x = pad + c.col * (cw + gap);
    const y = pad + c.row * (ch + gap);
    const isHanging = idx >= 4;
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="1" fill="currentColor" fill-opacity="${isHanging ? '0.68' : '0.22'}" stroke="currentColor" stroke-width="0.9" stroke-opacity="${isHanging ? '0.95' : '0.45'}"/>`;
  }).join('');
  return `<svg class="w-9 h-5" viewBox="0 0 ${w} ${h}" fill="none" aria-hidden="true"><rect x="0.6" y="0.6" width="${w - 1.2}" height="${h - 1.2}" rx="2" stroke="currentColor" stroke-width="1" opacity="0.32"/>${rects}</svg>`;
}

const BOM_FIELD_ICONS = {
  image: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
  qty: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/></svg>',
  name: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 6.1H3"/><path d="M21 12.1H3"/><path d="M15.1 18H3"/></svg>',
  partId: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v6M11 9v6M15 9v6M17 9v6"/></svg>',
  color: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
};

function renderBomFieldsList(bc: any) {
  const listEl: any = document.getElementById('bomFieldsList');
  if (!listEl) return;
  const fields = bc.fields || [];
  const showTextFields = Boolean(state.bomShowTextFields);
  const enabledCount = fields.filter((f: any) => f.enabled).length;
  const sig = `${fields.map((f: any) => `${f.id}:${f.enabled ? 1 : 0}`).join('|')}::txt=${showTextFields ? 1 : 0}`;
  if (listEl.dataset.sig === sig && listEl.children.length === fields.length) return;
  listEl.dataset.sig = sig;
  listEl.innerHTML = '';

  fields.forEach((f: any, idx: any) => {
    const meta = (BOM_FIELD_META as Record<string, any>)[f.id] || { label: f.id, sample: '' };
    const isTextField = f.id === 'name' || f.id === 'color';
    const hiddenByWordless = isTextField && !showTextFields;
    const effEnabled = f.enabled && !hiddenByWordless;
    const row: any = document.createElement('div');
    row.setAttribute('role', 'listitem');
    row.draggable = true;
    row.dataset.fieldIdx = String(idx);
    row.dataset.fieldId = f.id;
    row.className = `bom-field-row flex items-center gap-2 px-2.5 py-2 rounded-lg border ${
      effEnabled
        ? 'border-[var(--border)] bg-[var(--card)]'
        : 'border-[var(--border)]/60 bg-[var(--surface-sunken)]/60 opacity-65'
    }`;

    const sampleBadge = hiddenByWordless
      ? '<span class="px-1.5 py-0.5 rounded bg-[var(--surface-sunken)] text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Wordless</span>'
      : f.id === 'color'
        ? '<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--surface-sunken)] text-[10px] font-medium text-[var(--muted-foreground)]"><span class="w-2 h-2 rounded-full bg-[#c91a09] inline-block border border-black/20"></span>Red</span>'
        : `<span class="px-1.5 py-0.5 rounded bg-[var(--surface-sunken)] text-[10px] ${f.id === 'partId' ? 'font-mono' : f.id === 'qty' ? 'font-extrabold' : 'font-medium'} text-[var(--muted-foreground)]">${escHtml(meta.sample)}</span>`;

    const isLastEnabled = effEnabled && enabledCount <= 1;
    row.innerHTML = `
      <span class="bom-field-handle touch-none select-none cursor-grab active:cursor-grabbing text-[var(--muted-foreground)] hover:text-[var(--foreground)] px-0.5 py-1" title="Drag to reorder" aria-hidden="true">
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>
      </span>
      <input type="checkbox" ${effEnabled ? 'checked' : ''} ${isLastEnabled ? 'disabled title="At least one field must stay enabled"' : ''} aria-label="Show ${escHtml(meta.label)}" class="bom-field-chk w-4 h-4 accent-[var(--primary)] cursor-pointer shrink-0 disabled:opacity-50" />
      <span class="text-[var(--muted-foreground)] inline-flex shrink-0">${(BOM_FIELD_ICONS as Record<string, any>)[f.id] || ''}</span>
      <span class="font-semibold flex-1 min-w-0 truncate">${escHtml(meta.label)}</span>
      ${sampleBadge}
      <div class="inline-flex items-center gap-0.5 shrink-0">
        <button type="button" class="bom-field-up w-6 h-6 rounded hover:bg-[var(--surface-hover)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed" ${idx === 0 ? 'disabled' : ''} aria-label="Move ${escHtml(meta.label)} up" title="Move up">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
        </button>
        <button type="button" class="bom-field-down w-6 h-6 rounded hover:bg-[var(--surface-hover)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed" ${idx === fields.length - 1 ? 'disabled' : ''} aria-label="Move ${escHtml(meta.label)} down" title="Move down">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        </button>
      </div>`;

    const chk: any = row.querySelector('.bom-field-chk');
    chk.onchange = (e: any) => {
      if (isTextField && e.target.checked && !state.bomShowTextFields) {
        if (state.model) pushUndo();
        state.bomShowTextFields = true;
        overviewThumbCache.bumpEpoch();
      }
      const nextFields = toggleBomField(normalizeBomConfig(state.bomConfig).fields, f.id, e.target.checked);
      patchBomConfig({ fields: nextFields }, { immediate: true });
    };
    const upBtn: any = row.querySelector('.bom-field-up');
    upBtn.onclick = () => {
      if (idx <= 0) return;
      const nextFields = reorderBomFields(normalizeBomConfig(state.bomConfig).fields, idx, idx - 1);
      patchBomConfig({ fields: nextFields }, { immediate: true });
      announceA11y(`Moved ${meta.label} up to position ${idx}`);
      requestAnimationFrame(() => {
        const movedRow: HTMLElement | null = listEl.querySelector(`.bom-field-row[data-field-id="${f.id}"]`);
        const nextFocus = movedRow?.querySelector(idx - 1 === 0 ? '.bom-field-down' : '.bom-field-up') as HTMLButtonElement | null;
        nextFocus?.focus();
      });
    };
    const downBtn: any = row.querySelector('.bom-field-down');
    downBtn.onclick = () => {
      if (idx >= fields.length - 1) return;
      const nextFields = reorderBomFields(normalizeBomConfig(state.bomConfig).fields, idx, idx + 1);
      patchBomConfig({ fields: nextFields }, { immediate: true });
      announceA11y(`Moved ${meta.label} down to position ${idx + 2}`);
      requestAnimationFrame(() => {
        const movedRow: HTMLElement | null = listEl.querySelector(`.bom-field-row[data-field-id="${f.id}"]`);
        const nextFocus = movedRow?.querySelector(idx + 1 === fields.length - 1 ? '.bom-field-up' : '.bom-field-down') as HTMLButtonElement | null;
        nextFocus?.focus();
      });
    };

    // Touch/Pen pointer-drag on grip handle (iOS/Android support)
    const handleEl: any = row.querySelector('.bom-field-handle');
    if (handleEl) {
      handleEl.addEventListener('pointerdown', (e: any) => {
        if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
        e.preventDefault();
        const pid = e.pointerId;
        handleEl.setPointerCapture?.(pid);
        row.classList.add('is-dragging');
        let targetIdx = idx;

        const clearIndicators = () => {
          listEl.querySelectorAll('.bom-field-row').forEach((el: any) => {
            el.classList.remove('is-drag-over-above', 'is-drag-over-below');
          });
        };
        const onMove = (ev: any) => {
          if (ev.pointerId !== pid) return;
          clearIndicators();
          const rows = Array.from(listEl.querySelectorAll('.bom-field-row')) as HTMLElement[];
          let best = idx;
          for (let ri = 0; ri < rows.length; ri++) {
            const r = rows[ri].getBoundingClientRect();
            if (ev.clientY >= r.top && ev.clientY <= r.bottom) {
              const after = ev.clientY >= r.top + r.height / 2;
              rows[ri].classList.toggle('is-drag-over-above', !after);
              rows[ri].classList.toggle('is-drag-over-below', after);
              let to = after ? ri + 1 : ri;
              if (idx < to) to -= 1;
              best = Math.max(0, Math.min(rows.length - 1, to));
              break;
            }
          }
          targetIdx = best;
        };
        const onFinish = (ev: any) => {
          if (ev.pointerId !== pid) return;
          handleEl.removeEventListener('pointermove', onMove);
          handleEl.removeEventListener('pointerup', onFinish);
          handleEl.removeEventListener('pointercancel', onFinish);
          row.classList.remove('is-dragging');
          clearIndicators();
          if (targetIdx !== idx) {
            const nextFields = reorderBomFields(normalizeBomConfig(state.bomConfig).fields, idx, targetIdx);
            patchBomConfig({ fields: nextFields }, { immediate: true });
          }
        };
        handleEl.addEventListener('pointermove', onMove);
        handleEl.addEventListener('pointerup', onFinish);
        handleEl.addEventListener('pointercancel', onFinish);
      });
    }

    // HTML5 Drag & Drop reordering (desktop)
    row.addEventListener('dragstart', (e: any) => {
      bomFieldDragIdx = idx;
      row.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(idx));
      }
    });
    row.addEventListener('dragover', (e: any) => {
      e.preventDefault();
      if (bomFieldDragIdx < 0 || bomFieldDragIdx === idx) return;
      const rect = row.getBoundingClientRect();
      const above = e.clientY < rect.top + rect.height / 2;
      row.classList.toggle('is-drag-over-above', above);
      row.classList.toggle('is-drag-over-below', !above);
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    });
    row.addEventListener('dragleave', () => {
      row.classList.remove('is-drag-over-above', 'is-drag-over-below');
    });
    row.addEventListener('drop', (e: any) => {
      e.preventDefault();
      row.classList.remove('is-drag-over-above', 'is-drag-over-below');
      const from = bomFieldDragIdx >= 0 ? bomFieldDragIdx : parseInt(e.dataTransfer?.getData('text/plain') || '-1', 10);
      bomFieldDragIdx = -1;
      if (from < 0 || from === idx) return;
      const rect = row.getBoundingClientRect();
      const dropAfter = e.clientY >= rect.top + rect.height / 2;
      let to = dropAfter ? idx + 1 : idx;
      if (from < to) to -= 1;
      to = Math.max(0, Math.min(fields.length - 1, to));
      if (from === to) return;
      const nextFields = reorderBomFields(normalizeBomConfig(state.bomConfig).fields, from, to);
      patchBomConfig({ fields: nextFields }, { immediate: true });
    });
    row.addEventListener('dragend', () => {
      bomFieldDragIdx = -1;
      row.classList.remove('is-dragging');
      listEl.querySelectorAll('.bom-field-row').forEach((el: any) => {
        el.classList.remove('is-drag-over-above', 'is-drag-over-below');
      });
    });

    listEl.appendChild(row);
  });
}

function renderBomSetupPreview(bc: any) {
  const previewEl: any = document.getElementById('bomLayoutPreview');
  const anatomyEl: any = document.getElementById('bomCellAnatomyPreview');
  const captionEl: any = document.getElementById('bomPreviewCaption');
  const metricsEl: any = document.getElementById('bomLiveMetrics');
  if (!previewEl || !anatomyEl) return;

  const theme = getActiveTheme();
  const { dims, contentWidthIn, contentHeightIn } = getBomUsableAreaInches();
  const isCompactViewport = typeof window !== 'undefined' && window.innerWidth < 460;
  const cDiv = state.customUnit === 'cm' ? 2.54 : 1;
  const cWIn = Math.max(2, (Number(state.customWidth) || 10) / cDiv);
  const cHIn = Math.max(2, (Number(state.customHeight) || 8) / cDiv);
  const screenAspect = dims.widthIn / Math.max(0.01, dims.heightIn);
  const box = computePaperPreviewBox({
    paperFormat: state.paperFormat,
    orientation: state.orientation,
    customWidthIn: cWIn,
    customHeightIn: cHIn,
    screenAspect,
    maxWidthPx: isCompactViewport ? 142 : 176,
    maxHeightPx: isCompactViewport ? 104 : 118,
  });
  const enabledFields = getEnabledBomFields(bc);
  const bomPages = state.pages.filter((p: any) => p.kind === 'bom');
  const firstBom = bomPages[0];

  if (bc.format === 'table') {
    const rowsPerPage = firstBom?.bomTableRowsPerPage || (bc.tableRowsMode === 'custom' ? bc.tableRowsPerPage : 18);
    const visRows = Math.min(8, Math.max(4, Math.round(rowsPerPage / 3)));
    const tCols = computeBomTableColumns(enabledFields, Math.max(40, box.widthPx - 14), 14);
    if (captionEl) captionEl.textContent = `Table · ${enabledFields.length} column${enabledFields.length === 1 ? '' : 's'} · ${rowsPerPage} rows/page`;
    if (metricsEl) {
      metricsEl.textContent = bomPages.length > 0
        ? `${rowsPerPage} rows/pg · ${bomPages.length} pg`
        : `${rowsPerPage} rows/pg`;
    }

    const headCols = tCols.map((c: any) => {
      const jc = c.align === 'right' ? 'justify-end' : c.align === 'center' ? 'justify-center' : 'justify-start';
      const inner = state.wordlessMode
        ? buildBomTableHeaderIconSvg(c.id, 7)
        : `<span class="truncate">${escHtml(c.label)}</span>`;
      return `<div class="flex items-center ${jc} overflow-hidden font-bold ${state.wordlessMode ? '' : 'uppercase'}" style="width:${(c.widthFrac * 100).toFixed(1)}%;font-size:6px;padding:0 2px">${inner}</div>`;
    }).join('');
    const rowHtml = Array.from({ length: visRows }, (_: any, ri: any) => {
      const cells = tCols.map((c: any) => {
        if (c.id === 'image') return `<div class="flex items-center justify-center" style="width:${(c.widthFrac * 100).toFixed(1)}%"><span class="inline-block w-2.5 h-2 rounded-[1px]" style="background:${theme.accent};opacity:0.75"></span></div>`;
        if (c.id === 'qty') return `<div class="font-mono font-bold text-right" style="width:${(c.widthFrac * 100).toFixed(1)}%;font-size:6px;padding:0 2px">${(ri + 1) * 2}×</div>`;
        if (c.id === 'color') return `<div class="flex items-center gap-0.5" style="width:${(c.widthFrac * 100).toFixed(1)}%;padding:0 2px"><span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${ri % 2 === 0 ? '#c91a09' : '#0055bf'}"></span><span class="h-1 flex-1 rounded-full" style="background:${theme.muted};opacity:0.45"></span></div>`;
        return `<div class="flex items-center" style="width:${(c.widthFrac * 100).toFixed(1)}%;padding:0 2px"><span class="h-1 rounded-full" style="width:${c.id === 'partId' ? '65%' : '82%'};background:${c.id === 'partId' ? theme.muted : theme.text};opacity:${c.id === 'partId' ? 0.55 : 0.45}"></span></div>`;
      }).join('');
      return `<div class="flex items-center flex-1 border-b" style="border-color:${theme.pliBorder};opacity:0.9;background:${ri % 2 === 1 ? 'rgba(127,127,127,0.08)' : 'transparent'}">${cells}</div>`;
    }).join('');

    previewEl.innerHTML = `<div class="rounded-md border shadow-xs flex flex-col overflow-hidden" style="width:${box.widthPx}px;height:${box.heightPx}px;padding:6px;border-color:${theme.pliBorder};color:${theme.text}">
      ${state.wordlessMode ? '' : `<div class="shrink-0 flex items-center justify-between pb-1 mb-1 border-b" style="border-color:${theme.pliBorder};font-size:7px;font-weight:800"><span>Parts List</span><span style="color:${theme.muted};font-size:6px">Table</span></div>`}
      <div class="flex-1 min-h-0 flex flex-col overflow-hidden">
        <div class="shrink-0 flex items-center py-0.5 border-b" style="background:${theme.pliBg};border-color:${theme.pliBorder};color:${theme.muted}">${headCols}</div>
        <div class="flex-1 min-h-0 flex flex-col">${rowHtml}</div>
      </div>
    </div>`;
    applyThemeBackgroundToElement(previewEl.firstElementChild, theme);
    applyThemeFontsToElement(previewEl.firstElementChild, theme);

    // Sample row anatomy
    const sampleRowCells = enabledFields.map((id: any) => {
      if (id === 'image') return `<span class="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-[#c91a09]/15 text-[#c91a09]">${buildBrickGlyphSvg(13)}</span>`;
      if (id === 'qty') return '<span class="font-extrabold text-[11px]">4×</span>';
      if (id === 'name') {
        return bc.wrapPartNames
          ? '<span class="font-medium text-[10px] leading-tight break-words">Slope, Curved 1×2</span>'
          : '<span class="font-medium text-[10px] truncate max-w-[66px]">Slope, Curved 1×2</span>';
      }
      if (id === 'partId') return '<span class="font-mono text-[10px] text-[var(--muted-foreground)]">3001</span>';
      return '<span class="inline-flex items-center gap-1 text-[10px]"><span class="w-2 h-2 rounded-full bg-[#c91a09] inline-block"></span>Red</span>';
    }).join('<span class="text-[var(--border-strong)]">│</span>');
    anatomyEl.innerHTML = `<div class="p-2 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
      <div class="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Row Column Order</div>
      <div class="flex flex-wrap items-center gap-1 py-1 px-1.5 rounded border border-[var(--border)] bg-[var(--surface-sunken)]">${sampleRowCells}</div>
      <div class="text-[10px] text-[var(--muted-foreground)] leading-snug">Left-to-right column sequence.</div>
    </div>`;
  } else {
    const actualCols = firstBom?.bomCols || (bc.gridMode === 'custom' ? bc.customCols : 6);
    const actualRows = firstBom?.bomRows || (bc.gridMode === 'custom' ? bc.customRows : 5);
    const cellWIn = firstBom?.bomCellWidthIn || (contentWidthIn / Math.max(1, actualCols));
    const cellHIn = firstBom?.bomCellHeightIn || (contentHeightIn / Math.max(1, actualRows));
    const hLabel = bc.horizontalDir === 'rtl' ? 'R → L' : 'L → R';
    const vLabel = bc.verticalDir === 'btt' ? 'Bottom → Top' : 'Top → Bottom';
    if (captionEl) captionEl.textContent = `${bc.flowAxis === 'columns' ? 'Columns' : 'Rows'} · ${hLabel} · ${vLabel}`;
    if (metricsEl) {
      const modeTag = bc.gridMode === 'auto' ? 'Auto ' : '';
      metricsEl.textContent = `${modeTag}${actualCols}×${actualRows} · ${cellWIn.toFixed(2)}"×${cellHIn.toFixed(2)}"`;
    }

    // Miniature page diagram with readable numbered cells demonstrating exact direction, alignment & variable sizing
    const prevCols = Math.min(6, Math.max(3, Math.min(actualCols, dims.isLandscape ? 5 : 4)));
    const prevRows = Math.min(5, Math.max(2, Math.min(actualRows, dims.isLandscape ? 3 : 4)));
    let demoItems: any, demoSpans: any;
    if (bc.variableSizing) {
      demoSpans = [
        { colSpan: Math.min(2, prevCols), rowSpan: Math.min(2, prevRows) },
        { colSpan: Math.min(2, prevCols), rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: Math.min(2, prevRows) },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
        { colSpan: 1, rowSpan: 1 },
      ];
      demoItems = demoSpans.map((_: any, i: any) => i + 1);
    } else {
      // Leave 2 cells open on the final track so hanging alignment is immediately visible!
      const totalSlots = prevCols * prevRows;
      const demoCount = Math.max(2, totalSlots - Math.min(2, Math.max(1, (bc.flowAxis === 'columns' ? prevRows : prevCols) - 1)));
      demoItems = Array.from({ length: demoCount }, (_: any, i: any) => i + 1);
      demoSpans = demoItems.map(() => ({ colSpan: 1, rowSpan: 1 }));
    }
    const demoCells = packBomGridPages(demoItems, demoSpans, prevCols, prevRows, {
      flowAxis: bc.flowAxis,
      horizontalDir: bc.horizontalDir,
      verticalDir: bc.verticalDir,
      align: bc.align,
    })[0] || [];

    const cellsHtml = demoCells.map((c: any, idx: any) => {
      const isFirst = idx === 0;
      const isSpan = c.colSpan > 1 || c.rowSpan > 1;
      const bg = isFirst ? theme.accent : (isSpan ? theme.pliBg : 'rgba(127,127,127,0.12)');
      const fg = isFirst ? '#ffffff' : theme.text;
      const label = isSpan ? `${c.item} (${c.colSpan}×${c.rowSpan})` : String(c.item);
      return `<div class="absolute flex items-center justify-center rounded-[2px] border font-mono font-bold leading-none overflow-hidden" style="left:calc(${(c.xFrac * 100).toFixed(2)}% + 1px);top:calc(${(c.yFrac * 100).toFixed(2)}% + 1px);width:calc(${(c.wFrac * 100).toFixed(2)}% - 2px);height:calc(${(c.hFrac * 100).toFixed(2)}% - 2px);background:${bg};color:${fg};border-color:${isFirst ? theme.accent : theme.pliBorder};font-size:${isSpan ? '6.5px' : '7.5px'}">${label}</div>`;
    }).join('');

    previewEl.innerHTML = `<div class="rounded-md border shadow-xs flex flex-col overflow-hidden" style="width:${box.widthPx}px;height:${box.heightPx}px;padding:6px;border-color:${theme.pliBorder};color:${theme.text}">
      ${state.wordlessMode ? '' : `<div class="shrink-0 flex items-center justify-between pb-1 mb-1 border-b" style="border-color:${theme.pliBorder};font-size:7px;font-weight:800"><span>Parts List</span><span class="font-mono" style="color:${theme.muted};font-size:6.5px">${actualCols}×${actualRows}</span></div>`}
      <div class="relative flex-1 min-h-0 w-full">${cellsHtml}</div>
    </div>`;
    applyThemeBackgroundToElement(previewEl.firstElementChild, theme);
    applyThemeFontsToElement(previewEl.firstElementChild, theme);

    // Sample Grid cell anatomy showing exact field order
    const cellLines = enabledFields.map((id: any) => {
      if (id === 'image') {
        return `<div class="w-full h-8 rounded flex items-center justify-center border border-dashed" style="border-color:${theme.pliBorder};background:${theme.pliBg}">
          <svg class="w-5 h-5 text-[#c91a09]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9l8-4 8 4v7l-8 4-8-4V9z" opacity="0.9"/><path d="M12 5l8 4-8 4-8-4 8-4z" fill="#ef4444"/></svg>
        </div>`;
      }
      if (id === 'qty') return `<div class="font-extrabold text-[11px] leading-tight" style="color:${theme.text}">4×</div>`;
      if (id === 'name') {
        return bc.wrapPartNames
          ? `<div class="font-medium text-[10px] leading-tight break-words w-full" style="color:${theme.text}">Slope, Curved 1×2</div>`
          : `<div class="font-medium text-[10px] leading-tight truncate w-full" style="color:${theme.text}">Slope, Curved 1×2</div>`;
      }
      if (id === 'partId') return `<div class="font-mono text-[9.5px] leading-tight" style="color:${theme.muted}">3001</div>`;
      return `<div class="inline-flex items-center justify-center gap-1 text-[9.5px] leading-tight" style="color:${theme.muted}"><span class="w-2 h-2 rounded-full bg-[#c91a09] inline-block border border-black/20"></span>Red</div>`;
    }).join('');
    anatomyEl.innerHTML = `<div class="p-2 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
      <div class="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Grid Cell Format</div>
      <div id="bomSampleCellInner" class="rounded-md border p-1.5 flex flex-col items-center text-center gap-0.5" style="border-color:${theme.pliBorder}">${cellLines}</div>
    </div>`;
    const sampleInner: any = anatomyEl.querySelector('#bomSampleCellInner');
    if (sampleInner) {
      applyThemeBackgroundToElement(sampleInner, theme);
      applyThemeFontsToElement(sampleInner, theme);
    }
  }
}

function syncBomSetupUI() {
  const bc = normalizeBomConfig(state.bomConfig);
  const theme = getActiveTheme();
  const isBuiltIn = Boolean(theme.builtIn || BUILT_IN_THEME_IDS.has(theme.id));

  const activeCls = 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]';
  const idleCls = 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]';

  // Theme ownership banner
  const themeNameEl: any = document.getElementById('bomThemeName');
  if (themeNameEl) themeNameEl.textContent = theme.name;
  const themeSwatchEl: any = document.getElementById('bomThemeSwatch');
  if (themeSwatchEl) themeSwatchEl.style.background = theme.bg || theme.bgColor;
  document.getElementById('bomThemeBuiltInNote')?.classList.toggle('hidden', !isBuiltIn);

  // Format buttons
  document.querySelectorAll('.bom-format-btn').forEach((b: any) => {
    const act = b.getAttribute('data-bom-format') === bc.format;
    b.className = `bom-format-btn p-2.5 rounded-lg border font-semibold flex items-center gap-3 text-left transition cursor-pointer ${act ? activeCls : idleCls}`;
  });
  document.getElementById('bomGridSettingsWrap')?.classList.toggle('hidden', bc.format === 'table');
  document.getElementById('bomTableSettingsWrap')?.classList.toggle('hidden', bc.format !== 'table');

  // Grid mode (Auto vs Custom)
  document.querySelectorAll('.bom-gridmode-btn').forEach((b: any) => {
    const act = b.getAttribute('data-bom-grid-mode') === bc.gridMode;
    b.className = `bom-gridmode-btn p-2.5 rounded-lg border font-semibold flex items-center gap-2.5 text-left transition cursor-pointer ${act ? activeCls : idleCls}`;
  });
  document.getElementById('bomAutoSizeWrap')?.classList.toggle('hidden', bc.gridMode !== 'auto');
  document.getElementById('bomCustomSizeWrap')?.classList.toggle('hidden', bc.gridMode !== 'custom');

  // Auto min cell size controls
  const minSlider: any = document.getElementById('bomMinCellSlider');
  if (minSlider && Math.abs(parseFloat(minSlider.value) - bc.minCellSizeIn) > 0.005) {
    minSlider.value = String(bc.minCellSizeIn);
  }
  const minReadout: any = document.getElementById('bomMinCellReadout');
  if (minReadout) {
    minReadout.textContent = `${bc.minCellSizeIn.toFixed(2)} in · ${(bc.minCellSizeIn * 25.4).toFixed(1)} mm`;
  }
  document.querySelectorAll('.bom-minsize-btn').forEach((b: any) => {
    const v = parseFloat(b.getAttribute('data-bom-minsize'));
    const act = Math.abs(v - bc.minCellSizeIn) < 0.03;
    b.className = `bom-minsize-btn py-2 px-1.5 rounded-md border font-semibold flex flex-col items-center gap-1 transition cursor-pointer ${act ? activeCls : idleCls}`;
  });

  // Custom cols × rows controls
  const colsEl: any = document.getElementById('bomCustomCols');
  if (colsEl && document.activeElement !== colsEl) colsEl.value = String(bc.customCols);
  const rowsEl: any = document.getElementById('bomCustomRows');
  if (rowsEl && document.activeElement !== rowsEl) rowsEl.value = String(bc.customRows);
  document.querySelectorAll('.bom-preset-btn').forEach((b: any) => {
    const [pc, pr] = String(b.getAttribute('data-bom-preset') || '').split('x').map(Number);
    const act = pc === bc.customCols && pr === bc.customRows;
    b.className = `bom-preset-btn px-2 py-1 rounded border font-mono text-[11px] font-semibold transition cursor-pointer ${act ? activeCls : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'}`;
  });
  const customHint: any = document.getElementById('bomCustomCellHint');
  if (customHint) {
    const { contentWidthIn, contentHeightIn } = getBomUsableAreaInches();
    const cw = contentWidthIn / Math.max(1, bc.customCols);
    const ch = contentHeightIn / Math.max(1, bc.customRows);
    customHint.textContent = `${bc.customCols * bc.customRows} cells/page · ${cw.toFixed(2)}" × ${ch.toFixed(2)}" (${(cw * 25.4).toFixed(0)} × ${(ch * 25.4).toFixed(0)} mm) per 1×1 cell`;
  }

  // Variable Part Sizing buttons
  document.querySelectorAll('.bom-varsize-btn').forEach((b: any) => {
    const wantVar = b.getAttribute('data-bom-varsize') === 'variable';
    const act = wantVar === Boolean(bc.variableSizing);
    b.className = `bom-varsize-btn p-2.5 rounded-lg border font-semibold flex items-center gap-2.5 text-left transition cursor-pointer ${act ? activeCls : idleCls}`;
  });
  const bomRelScaleChk: any = document.getElementById('bomRelativeScale');
  if (bomRelScaleChk) bomRelScaleChk.checked = Boolean(bc.relativeScale);
  const bomLenBadgesChk: any = document.getElementById('bomShowLengthBadges');
  if (bomLenBadgesChk) bomLenBadgesChk.checked = bc.showLengthBadges !== false;
  const bomVarColsChk: any = document.getElementById('bomVariableWidthColumns');
  if (bomVarColsChk) bomVarColsChk.checked = Boolean(bc.variableWidthColumns);

  // Fill order, Horizontal, Vertical buttons
  document.querySelectorAll('.bom-flowaxis-btn').forEach((b: any) => {
    const act = b.getAttribute('data-bom-flow-axis') === bc.flowAxis;
    b.className = `bom-flowaxis-btn p-2.5 rounded-lg border font-semibold flex items-center gap-2.5 text-left transition cursor-pointer ${act ? activeCls : idleCls}`;
  });
  document.querySelectorAll('.bom-hdir-btn').forEach((b: any) => {
    const act = b.getAttribute('data-bom-hdir') === bc.horizontalDir;
    b.className = `bom-hdir-btn py-2 px-2 rounded-lg border font-semibold flex flex-col items-center gap-1 transition cursor-pointer ${act ? activeCls : idleCls}`;
  });
  document.querySelectorAll('.bom-vdir-btn').forEach((b: any) => {
    const act = b.getAttribute('data-bom-vdir') === bc.verticalDir;
    b.className = `bom-vdir-btn py-2 px-2 rounded-lg border font-semibold flex flex-col items-center gap-1 transition cursor-pointer ${act ? activeCls : idleCls}`;
  });

  // Hanging alignment (labels & dynamic SVGs follow active flow direction)
  const alignHead: any = document.getElementById('bomAlignHeading');
  if (alignHead) alignHead.textContent = bc.flowAxis === 'columns' ? 'Hanging Column Alignment' : 'Hanging Row Alignment';
  const alignLabels = bc.flowAxis === 'columns'
    ? (bc.verticalDir === 'btt'
      ? { start: 'Bottom', center: 'Center', end: 'Top' }
      : { start: 'Top', center: 'Center', end: 'Bottom' })
    : (bc.horizontalDir === 'rtl'
      ? { start: 'Right', center: 'Center', end: 'Left' }
      : { start: 'Left', center: 'Center', end: 'Right' });
  document.querySelectorAll('.bom-align-btn').forEach((b: any) => {
    const id = b.getAttribute('data-bom-align');
    const act = id === bc.align;
    b.className = `bom-align-btn py-2 px-2 rounded-lg border font-semibold flex flex-col items-center gap-1 transition cursor-pointer ${act ? activeCls : idleCls}`;
    const lblEl: any = document.getElementById(`bomAlignLabel_${id}`);
    if (lblEl) lblEl.textContent = (alignLabels as Record<string, string>)[id] || id;
    const icoEl: any = document.getElementById(`bomAlignIcon_${id}`);
    if (icoEl) icoEl.innerHTML = buildBomAlignIconSvg(bc.flowAxis, bc.horizontalDir, bc.verticalDir, id);
  });

  // Table rows controls
  document.querySelectorAll('.bom-tablemode-btn').forEach((b: any) => {
    const act = b.getAttribute('data-bom-table-mode') === bc.tableRowsMode;
    b.className = `bom-tablemode-btn p-2.5 rounded-lg border font-semibold flex items-center gap-2.5 text-left transition cursor-pointer ${act ? activeCls : idleCls}`;
  });
  document.getElementById('bomTableCustomRowsWrap')?.classList.toggle('hidden', bc.tableRowsMode !== 'custom');
  const tRowsInput: any = document.getElementById('bomTableRowsInput');
  if (tRowsInput && document.activeElement !== tRowsInput) tRowsInput.value = String(bc.tableRowsPerPage);
  document.querySelectorAll('.bom-trows-btn').forEach((b: any) => {
    const act = Number(b.getAttribute('data-bom-trows')) === bc.tableRowsPerPage;
    b.className = `bom-trows-btn px-2 py-1 rounded border font-mono text-[11px] font-semibold transition cursor-pointer ${act ? activeCls : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'}`;
  });

  // Draggable fields & columns list
  document.getElementById('bomWordlessFieldsBanner')?.classList.toggle('hidden', Boolean(state.bomShowTextFields));
  renderBomFieldsList(bc);
  const bomWrapNamesChk: any = document.getElementById('bomWrapPartNames');
  if (bomWrapNamesChk) bomWrapNamesChk.checked = Boolean(bc.wrapPartNames);

  // Sorting selects
  const spEl: any = document.getElementById('bomSortPrimary');
  if (spEl) spEl.value = bc.sortPrimary;
  const ssEl: any = document.getElementById('bomSortSecondary');
  if (ssEl) ssEl.value = bc.sortSecondary;

  // Summaries in modal subtitle and Style popover
  const effBc = getEffectiveBomConfig();
  const traitNames = { color: 'Color', category: 'Category', qty: 'Quantity', size: 'Size', name: 'Name', partId: 'Part ID' };
  const bomSub: any = document.getElementById('bomSetupSubtitle');
  if (bomSub) {
    const bomPages = state.pages.filter((p: any) => p.kind === 'bom');
    const uniqueN = bomPages[0]?.bomTotalUnique || 0;
    bomSub.textContent = bomPages.length > 0
      ? `${uniqueN} unique parts across ${bomPages.length} page${bomPages.length === 1 ? '' : 's'} · ${traitNames[bc.sortPrimary] || 'Color'} → ${traitNames[bc.sortSecondary] || 'Category'}`
      : `${summarizeBomConfig(effBc)} · Then by ${traitNames[bc.sortSecondary] || 'Category'}`;
  }

  // Live preview inside modal
  renderBomSetupPreview(effBc);
}

function syncOverviewRangeSelectionDOM() {
  const rangeModeBtn: any = document.getElementById('btnOverviewRangeMode');
  const rangeBar: any = document.getElementById('overviewRangeBar');
  const rangeStatus: any = document.getElementById('overviewRangeStatus');
  const rangeCreateBtn: any = document.getElementById('btnOverviewRangeCreate');
  const rangeToEndBtn: any = document.getElementById('btnOverviewRangeToEnd');
  const rangeRegenBtn: any = document.getElementById('btnOverviewRangeRegen');
  const rangePickerConfirmBtn: any = document.getElementById('btnOverviewRangePickerConfirm');
  const ovSub: any = document.getElementById('overviewSubtitle');
  const list: any = document.getElementById('overviewList');
  const isStepGenPicker = overviewRangeState.pickerMode === 'step_gen';

  if (rangeModeBtn) {
    rangeModeBtn.classList.toggle('hidden', isStepGenPicker);
    rangeModeBtn.textContent = overviewRangeState.active ? 'Done Selecting' : 'Select';
    rangeModeBtn.className = `${isStepGenPicker ? 'hidden ' : ''}px-2.5 py-1.5 rounded-full border text-[11px] font-semibold transition ${overviewRangeState.active ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]'}`;
  }
  if (ovSub) {
    ovSub.textContent = isStepGenPicker
      ? 'Select steps to regenerate · Shift+click or hold & drag for ranges'
      : overviewRangeState.active
        ? 'Click steps to toggle · Shift+click or hold & drag for a range'
        : 'Tap any page or step to jump to it';
  }
  if (rangeBar) rangeBar.classList.toggle('hidden', !overviewRangeState.active);
  if (rangeCreateBtn) rangeCreateBtn.classList.toggle('hidden', isStepGenPicker);
  if (rangeRegenBtn) rangeRegenBtn.classList.toggle('hidden', isStepGenPicker);
  if (rangePickerConfirmBtn) rangePickerConfirmBtn.classList.toggle('hidden', !isStepGenPicker);

  const selectedSet = overviewRangeState.selection.selectedSteps;
  const maxStep = Math.max(1, getAllSteps(state.model).length);
  const spans = stepSetToRangeSpans(selectedSet, maxStep);
  const hasSelection = spans.length > 0;
  const canExtendToEnd = hasSelection && !selectedSet.has(maxStep);

  if (rangeToEndBtn) rangeToEndBtn.disabled = !canExtendToEnd;
  if (rangeCreateBtn) rangeCreateBtn.disabled = !hasSelection;
  if (rangeRegenBtn) rangeRegenBtn.disabled = !hasSelection;
  if (rangePickerConfirmBtn) rangePickerConfirmBtn.disabled = !hasSelection;

  if (rangeStatus) {
    if (spans.length === 1) {
      const sp = spans[0];
      const msg = `Selected ${formatAbsRange(sp.start, sp.end)} · ${describeAbsStepRange(sp.start, sp.end)}`;
      rangeStatus.textContent = msg;
      rangeStatus.title = msg;
    } else if (spans.length > 1) {
      const count = countStepsInRangeSpans(spans);
      const msg = `Selected ${formatStepRangeSpans(spans)} (${count} steps)`;
      rangeStatus.textContent = msg;
      rangeStatus.title = msg;
    } else {
      const msg = 'Click steps to select · Shift+click or hold & drag for ranges';
      rangeStatus.textContent = msg;
      rangeStatus.title = msg;
    }
  }

  if (!list) return;
  list.querySelectorAll('[data-abs-step]').forEach((row: any) => {
    const absNum = Number(row.getAttribute('data-abs-step'));
    const isStepActive = row.getAttribute('data-active') === 'true';
    const inSelRange = overviewRangeState.active && selectedSet.has(absNum);
    row.className = `flex items-center justify-between gap-2 px-3 py-2 cursor-pointer transition ${overviewRangeState.active ? 'select-none ' : ''}${inSelRange ? 'bg-[var(--primary-soft)] ring-1 ring-inset ring-[var(--primary-border)]' : (isStepActive ? 'bg-[var(--primary-soft)]' : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]')}`;
    const thumbBox: any = row.querySelector('.ov-step-thumb-box');
    if (thumbBox) {
      const highlighted = inSelRange || isStepActive;
      thumbBox.classList.toggle('border-[var(--primary)]', highlighted);
      thumbBox.classList.toggle('ring-1', highlighted);
      thumbBox.classList.toggle('ring-[var(--primary-border)]', highlighted);
      thumbBox.classList.toggle('border-[var(--border)]', !highlighted);
      let chk: any = thumbBox.querySelector('.ov-step-check');
      if (inSelRange && !chk) {
        chk = document.createElement('span');
        chk.className = 'ov-step-check absolute top-0.5 left-0.5 w-4 h-4 rounded bg-[var(--primary)] text-[var(--primary-foreground)] text-[10px] font-bold inline-flex items-center justify-center shadow-xs pointer-events-none';
        chk.setAttribute('aria-hidden', 'true');
        chk.textContent = '✓';
        thumbBox.appendChild(chk);
      } else if (!inSelRange && chk) {
        chk.remove();
      }
    }
    const titleEl: any = row.querySelector('.ov-step-title');
    if (titleEl) {
      titleEl.classList.toggle('text-[var(--primary-ink)]', inSelRange || isStepActive);
    }
    const activeDot: any = row.querySelector('.ov-active-dot');
    if (activeDot) {
      activeDot.classList.toggle('hidden', inSelRange || !isStepActive);
    }
  });
}

function renderOverviewModal(opts: any = {}) {
  const list: any = document.getElementById('overviewList');
  if (!list) return;
  hidePageBreakHelpTooltip();
  const prevScrollTop = list.scrollTop;
  stopOverviewThumbQueue();
  const jobId = overviewThumbRenderJobId;
  list.innerHTML = '';

  const touchDrag = attachStepRangeTouchDrag(list, {
    isEnabled: () => overviewRangeState.active && !document.getElementById('overviewModal')?.classList.contains('hidden'),
    getStepNumFromEl: (el: any) => {
      const row = el?.closest?.('[data-abs-step]');
      if (!row) return null;
      const n = Number(row.getAttribute('data-abs-step'));
      return Number.isFinite(n) && n >= 1 ? n : null;
    },
    getSelectionModel: () => overviewRangeState.selection,
    onSelectionChanged: () => syncOverviewRangeSelectionDOM(),
  });

  const resScale = getPreviewResolutionScale();
  const { width: thumbW, height: thumbH } = computeOverviewThumbDimensions(resScale);
  const thumbEpoch = overviewThumbCache.getEpoch();
  const stepSigs = computeOverviewStepSignatures(state.model?.chapters);
  const allModelParts = state.model ? getAllParts(state.model) : [];
  const allModelPartsSig = computeStepPreviewPartSignature(allModelParts);
  const observedTargets: any[] = [];

  syncOverviewRangeSelectionDOM();

  const pickRangeStep = (stepNum: any, shiftKey: any = false) => {
    clickStepInSelection(overviewRangeState.selection, stepNum, { shiftKey });
    syncOverviewRangeSelectionDOM();
  };
  const pickRangeSpan = (lo: any, hi: any, shiftKey: any = false) => {
    clickSpanInSelection(overviewRangeState.selection, lo, hi, { shiftKey });
    syncOverviewRangeSelectionDOM();
  };
  const isStepInOverviewRange = (num: any) => {
    return overviewRangeState.active && overviewRangeState.selection.selectedSteps.has(num);
  };

  const jumpToPageAndStep = (idx: any, stepId: any = null) => {
    deps.setLastPageNavDirection(idx < state.pageIdx ? -1 : 1);
    state.pageIdx = idx;
    if (stepId) state.selectedStepId = stepId;
    state.selectedPartIds.clear();
    closeOverviewModal();
    resetZoom();
    renderAll({ pageNavigationOnly: true });
  };

  const createPreviewBox = (pageTheme: any, highlighted: any, mirrorBg = false) => {
    const box: any = document.createElement('div');
    box.className = `w-14 h-[44px] sm:w-[76px] sm:h-[56px] rounded-md border shrink-0 overflow-hidden flex items-center justify-center relative select-none ${highlighted ? 'border-[var(--primary)] ring-1 ring-[var(--primary-border)]' : 'border-[var(--border)]'}`;
    applyThemeBackgroundToElement(box, pageTheme, { mirror: mirrorBg });
    return box;
  };

  const overviewSubmodelThumbs = new Map<any, any>();
  const getOverviewSubmodelThumb = (ch: any) => {
    if (!ch) return '';
    const key = (ch.isSectionModule && ch.sectionId) ? `sec_${ch.sectionId}` : `ch_${ch.id}`;
    if (overviewSubmodelThumbs.has(key)) return overviewSubmodelThumbs.get(key);
    const chapters = state.model?.chapters || [];
    const matching = (ch.isSectionModule && ch.sectionId)
      ? chapters.filter((c: any) => c.kind === 'submodel' && c.sectionId === ch.sectionId)
      : [ch];
    const canonicalParts: any[] = [];
    for (const mc of matching) {
      for (const st of mc.steps || []) {
        for (const p of st.parts || []) canonicalParts.push(p);
      }
    }
    const url = canonicalParts.length > 0
      ? (getSubmodelThumb({ id: `ov_${key}`, name: ch.name || 'Submodel', canonicalParts }, 120, 90) || '')
      : '';
    overviewSubmodelThumbs.set(key, url);
    return url;
  };

  state.pages.forEach((pg: any, idx: any) => {
    const active = idx === state.pageIdx;
    const slots = pg.slots || [];
    const pageTheme = getThemeForPage(pg);

    // Non-step pages (Cover, Divider, Submodel Page, Build Complete, Parts List, Back Cover)
    if (slots.length === 0) {
      const row: any = document.createElement('div');
      if (active) row.dataset.active = 'true';
      row.className = `flex items-center justify-between gap-2.5 sm:gap-3 px-3 py-2 rounded-lg border cursor-pointer transition ${active ? 'border-[var(--primary)] bg-[var(--primary-soft)]' : 'border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary-border)]'}`;

      const thumbBox = createPreviewBox(pageTheme, active, resolvePageNumberSide(pg.num, 'outside') === 'left');
      const previewKind = resolveOverviewPagePreviewKind(pg);

      if (previewKind === 'model_3d') {
        let parts: any[] = [];
        let partsSig = '0:0';
        let az = 38;
        let el = 28;
        let tightFit = false;
        let heroShading = false;
        if (pg.kind === 'cover') {
          const cm = normalizeCoverMeta(state.coverMeta);
          parts = allModelParts;
          partsSig = allModelPartsSig;
          az = cm.az;
          el = cm.el;
          tightFit = true;
          heroShading = true;
        } else if (pg.kind === 'complete') {
          const cm = normalizeCompleteMeta(state.completeMeta);
          parts = allModelParts;
          partsSig = allModelPartsSig;
          az = cm.az;
          el = cm.el;
          tightFit = true;
          heroShading = true;
        } else if (pg.kind === 'section_divider') {
          parts = pg.previewParts || [];
          partsSig = computeStepPreviewPartSignature(parts);
          az = 38;
          el = 28;
        } else if (pg.kind === 'submodel_page') {
          parts = pg.step?.subassembly?.buildParts || [];
          partsSig = computeStepPreviewPartSignature(parts);
          az = 38;
          el = 30;
        }
        const cacheKey = buildPagePreviewCacheKey({
          epoch: thumbEpoch,
          kind: pg.kind,
          pageId: pg.id,
          partsSignature: partsSig,
          camAz: az,
          camEl: el,
          accent: pageTheme.accent,
          width: thumbW,
          height: thumbH,
        });
        const cachedUrl = parts.length > 0 ? overviewThumbCache.get(cacheKey) : undefined;
        const img: any = document.createElement('img');
        img.alt = `${pg.label} preview`;
        img.className = `w-full h-full object-contain p-0.5 pointer-events-none ${cachedUrl ? '' : 'opacity-0 transition-opacity duration-150'}`;
        if (cachedUrl) img.src = cachedUrl;
        const ph: any = document.createElement('span');
        ph.className = `font-mono text-[10px] font-semibold absolute pointer-events-none ${cachedUrl ? 'hidden' : ''}`;
        ph.style.color = pageTheme.muted || '#64748b';
        ph.setAttribute('aria-hidden', 'true');
        ph.textContent = `P${pg.num}`;
        thumbBox.appendChild(img);
        thumbBox.appendChild(ph);
        if (!cachedUrl && parts.length > 0) {
          overviewThumbTasks.set(thumbBox, {
            kind: 'page_3d',
            targetEl: thumbBox,
            imgEl: img,
            phEl: ph,
            cacheKey,
            parts,
            az,
            el,
            tightFit,
            heroShading,
            accent: pageTheme.accent,
            width: thumbW,
            height: thumbH,
            done: false,
          });
          observedTargets.push(thumbBox);
        }
      } else if (previewKind === 'bom_grid') {
        const bomSample = (pg.bomEntries || []).slice(0, 4);
        const grid: any = document.createElement('div');
        grid.className = 'w-full h-full grid grid-cols-2 grid-rows-2 gap-0.5 p-1 pointer-events-none';
        const bomImgs: any[] = [];
        for (let i = 0; i < 4; i++) {
          const cell: any = document.createElement('div');
          cell.className = 'w-full h-full flex items-center justify-center overflow-hidden';
          if (bomSample[i]) {
            const im: any = document.createElement('img');
            im.alt = '';
            im.className = 'w-full h-full object-contain opacity-0 transition-opacity duration-150';
            cell.appendChild(im);
            bomImgs.push(im);
          }
          grid.appendChild(cell);
        }
        const ph: any = document.createElement('span');
        ph.className = 'absolute pointer-events-none flex items-center justify-center';
        ph.style.color = pageTheme.muted || '#64748b';
        ph.setAttribute('aria-hidden', 'true');
        ph.innerHTML = '<svg class="w-4 h-4 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';
        thumbBox.appendChild(grid);
        thumbBox.appendChild(ph);
        if (bomSample.length > 0) {
          overviewThumbTasks.set(thumbBox, {
            kind: 'bom_grid',
            targetEl: thumbBox,
            bomImgs,
            bomEntries: bomSample,
            phEl: ph,
            done: false,
          });
          observedTargets.push(thumbBox);
        }
      } else if (previewKind === 'divider_card') {
        thumbBox.innerHTML = `
          <div class="w-full h-full flex flex-col items-center justify-center gap-1 px-2 pointer-events-none" aria-hidden="true">
            <span class="w-5 h-1 rounded-full" style="background:${escHtml(pageTheme.accent || '#7c152e')}"></span>
            <span class="w-8 h-0.5 rounded-full opacity-45" style="background:${escHtml(pageTheme.muted || '#64748b')}"></span>
            <span class="w-6 h-0.5 rounded-full opacity-30" style="background:${escHtml(pageTheme.muted || '#64748b')}"></span>
          </div>`;
      } else if (previewKind === 'back_card') {
        thumbBox.innerHTML = `
          <div class="w-7 h-7 rounded-md flex items-center justify-center pointer-events-none" style="background:${escHtml(pageTheme.pliBg || 'rgba(255,255,255,0.75)')};border:1px solid ${escHtml(pageTheme.pliBorder || 'rgba(15,23,42,0.12)')}" aria-hidden="true">
            <svg class="w-4 h-4" viewBox="0 0 64 64" fill="none">${BRAND_LOGO_SVG_BODY}</svg>
          </div>`;
      } else {
        thumbBox.innerHTML = `<span class="font-mono text-[10px] font-semibold" style="color:${escHtml(pageTheme.muted || '#64748b')}" aria-hidden="true">P${pg.num}</span>`;
      }

      const showChapterSub = Boolean(pg.chapterName && pg.chapterName !== pg.label);
      const infoWrap: any = document.createElement('div');
      infoWrap.className = 'flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1';
      infoWrap.appendChild(thumbBox);
      const textWrap: any = document.createElement('div');
      textWrap.className = 'min-w-0 flex-1';
      textWrap.innerHTML = `
        <div class="flex items-center gap-1.5 min-w-0">
          ${active ? '<span class="w-1.5 h-1.5 rounded-full bg-[var(--primary)] shrink-0" aria-hidden="true"></span>' : ''}
          <span class="font-bold truncate ${active ? 'text-[var(--primary-ink)]' : ''}">${escHtml(`Page ${pg.num} · ${pg.label}`)}</span>
        </div>
        ${showChapterSub ? `<div class="text-xs text-[var(--muted-foreground)] truncate mt-0.5">${escHtml(pg.chapterName)}</div>` : ''}`;
      infoWrap.appendChild(textWrap);
      row.appendChild(infoWrap);
      row.onclick = () => jumpToPageAndStep(idx, null);
      list.appendChild(row);
      return;
    }

    const firstSlot = slots[0];
    const firstStep = firstSlot.step;

    const card: any = document.createElement('div');
    card.className = `rounded-lg border overflow-hidden transition ${active ? 'border-[var(--primary)] bg-[var(--primary-soft)]' : 'border-[var(--border)] bg-[var(--background)]'}`;

    const pageHeader: any = document.createElement('div');
    pageHeader.className = `flex items-center justify-between gap-2 px-3 py-1.5 border-b cursor-pointer transition ${active ? 'border-[var(--primary-border)] bg-[var(--primary-soft)]' : 'border-[var(--border)]/70 bg-black/[0.02] dark:bg-white/[0.03] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'}`;
    const showChapterName = Boolean(pg.chapterName);
    const grpBadge = pg.layoutGroup
      ? `<span class="px-1.5 py-0.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary-ink)] text-[9px] font-bold truncate max-w-[110px]">${escHtml(pg.layoutGroup.name)}</span>`
      : '';
    pageHeader.innerHTML = `
      <div class="flex items-center gap-1.5 min-w-0 text-xs">
        <span class="font-bold shrink-0">Page ${pg.num}</span>
        ${showChapterName ? `<span class="text-[var(--muted-foreground)] truncate">· ${escHtml(pg.chapterName)}</span>` : ''}
        ${grpBadge}
      </div>
      <span class="text-xs font-semibold text-[var(--muted-foreground)] shrink-0">${slots.length === 1 ? '1 step' : `${slots.length} steps`}</span>`;
    pageHeader.onclick = (e: any) => {
      if (overviewRangeState.active) {
        if (touchDrag.shouldSuppressClick()) return;
        if (e.shiftKey) {
          e.preventDefault();
          window.getSelection?.()?.removeAllRanges();
        }
        pickRangeSpan(getAbsStepNum(slots[0].step), getAbsStepNum(slots[slots.length - 1].step), Boolean(e.shiftKey));
      } else {
        jumpToPageAndStep(idx, firstStep.id);
      }
    };
    card.appendChild(pageHeader);

    const stepsWrap: any = document.createElement('div');
    stepsWrap.className = 'divide-y divide-[var(--border)]/60';

    slots.forEach((slot: any, slotIdx: any) => {
      const step = slot.step;
      const isSeqCont = isStepBreakContinuationSlice(slot);
      const isStepActive = active && (state.selectedStepId === step.id || (!state.selectedStepId && slotIdx === 0));
      const inSelRange = isStepInOverviewRange(getAbsStepNum(step));
      const isMfBuild = Boolean((step.isStandaloneFigure || slot.ch?.kind === 'minifigure') && !step.isMinifigPoseStep);
      const mfStyle = isMfBuild ? getEffectiveMinifigStyle(step) : null;
      const isMfSeq = Boolean(isMfBuild && mfStyle === 'sequential');

      const stepTitle = isMfBuild && step.minifigName
        ? `Step ${step.num} · ${step.minifigName}`
        : `Step ${step.num}`;
      const absNum = getAbsStepNum(step);
      const absBadge = `#${absNum}`;

      const metaParts: any[] = [];
      if (slot.minifigSeqSlice) {
        const sl = slot.minifigSeqSlice;
        metaParts.push(sl.end - sl.start === 1 ? `Sub-step ${sl.start + 1}` : `Sub-steps ${sl.start + 1}–${sl.end}`);
      } else {
        const partCount = (step.parts || []).length;
        if (partCount > 0) metaParts.push(formatPartCount(partCount));
      }
      if (step.subassembly) metaParts.push(step.subassembly.name || 'Callout');
      else if (step.attachedSubmodel) metaParts.push(`Attach ${step.attachedSubmodel.name || 'Submodel'}`);
      else if (step.attachedMinifig) metaParts.push(`Place ${step.attachedMinifig.name || 'Minifigure'}`);
      else if (step.isMinifigPoseStep) metaParts.push('Pose');
      else if (step.isHingePoseStep) metaParts.push('Angle');
      const stepMeta = metaParts.join(' · ');

      const stepRow: any = document.createElement('div');
      stepRow.dataset.absStep = String(absNum);
      stepRow.dataset.stepId = String(step.id);
      if (isStepActive) stepRow.dataset.active = 'true';
      stepRow.className = `flex items-center justify-between gap-2 px-3 py-2 cursor-pointer transition ${overviewRangeState.active ? 'select-none ' : ''}${inSelRange ? 'bg-[var(--primary-soft)] ring-1 ring-inset ring-[var(--primary-border)]' : (isStepActive ? 'bg-[var(--primary-soft)]' : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]')}`;

      const cam = getStepCamera(step);
      const ov = state.overrides[step.id] || {};
      const modelScale = ov.modelScale || 1.0;
      const effectivePartOffsets = getEffectivePartOffsets(step, ov);
      const sigInfo = stepSigs.get(step.id) || {
        prevCount: 0,
        prevSignature: '0:0',
        stepSignature: computeStepPreviewPartSignature(getRenderNewPartsForStep(step)),
      };
      const cacheKey = buildStepPreviewCacheKey({
        epoch: thumbEpoch,
        stepId: step.id,
        prevSignature: sigInfo.prevSignature,
        stepSignature: sigInfo.stepSignature,
        camAz: cam.az,
        camEl: cam.el,
        modelScale,
        partOffsets: effectivePartOffsets,
        highlightNew: state.highlightNew,
        highlightColor: state.highlightColor,
        fadePrev: state.fadePrev,
        fadeOpacity: state.fadeOpacity,
        accent: pageTheme.accent,
        minifigStyle: mfStyle,
        seqSlice: slot.minifigSeqSlice ? { start: slot.minifigSeqSlice.start, end: slot.minifigSeqSlice.end } : null,
        isMinifigPoseStep: Boolean(step.isMinifigPoseStep || step.isHingePoseStep),
        width: thumbW,
        height: thumbH,
      });
      const cachedUrl = overviewThumbCache.get(cacheKey);

      const thumbBox = createPreviewBox(pageTheme, inSelRange || isStepActive, resolvePageNumberSide(pg.num, 'outside') === 'left');
      thumbBox.classList.add('ov-step-thumb-box');
      const img: any = document.createElement('img');
      img.alt = `Step ${step.num} (absolute #${absNum}) preview`;
      img.className = `w-full h-full object-contain p-0.5 pointer-events-none ${cachedUrl ? '' : 'opacity-0 transition-opacity duration-150'}`;
      if (cachedUrl) img.src = cachedUrl;
      const ph: any = document.createElement('span');
      ph.className = `font-mono text-[10px] font-semibold absolute pointer-events-none ${cachedUrl ? 'hidden' : ''}`;
      ph.style.color = pageTheme.muted || '#64748b';
      ph.setAttribute('aria-hidden', 'true');
      ph.textContent = absBadge;
      thumbBox.appendChild(img);
      thumbBox.appendChild(ph);
      if (inSelRange) {
        const chk: any = document.createElement('span');
        chk.className = 'ov-step-check absolute top-0.5 left-0.5 w-4 h-4 rounded bg-[var(--primary)] text-[var(--primary-foreground)] text-[10px] font-bold inline-flex items-center justify-center shadow-xs pointer-events-none';
        chk.setAttribute('aria-hidden', 'true');
        chk.textContent = '✓';
        thumbBox.appendChild(chk);
      }

      if (!cachedUrl) {
        overviewThumbTasks.set(thumbBox, {
          kind: 'step',
          targetEl: thumbBox,
          imgEl: img,
          phEl: ph,
          cacheKey,
          ch: slot.ch,
          step,
          minifigSeqSlice: slot.minifigSeqSlice || null,
          cam,
          ov,
          modelScale,
          effectivePartOffsets,
          isMfSeq,
          accent: pageTheme.accent,
          width: thumbW,
          height: thumbH,
          done: false,
        });
        observedTargets.push(thumbBox);
      }

      const leftWrap: any = document.createElement('div');
      leftWrap.className = 'flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1';
      leftWrap.appendChild(thumbBox);

      const isSubStep = Boolean((step.isSubmodelStep || slot.ch?.kind === 'submodel') && !step.attachedSubmodel);
      const subThumbUrl = isSubStep ? getOverviewSubmodelThumb(slot.ch) : '';
      const rawSubRep = isSubStep ? Number(step.submodelRepeat || slot.ch?.repeatCount || 1) : 1;
      const subPreviewHtml = subThumbUrl
        ? `<span class="inline-flex items-center gap-0.5 px-1 py-0.5 rounded border border-[var(--border)] bg-[var(--background)]/90 shrink-0" title="Submodel"><img src="${subThumbUrl}" alt="" class="w-6 h-4 object-contain pointer-events-none" />${rawSubRep > 1 ? `<span class="text-[10px] font-extrabold text-[var(--primary-ink)] leading-none">${rawSubRep}×</span>` : ''}</span>`
        : '';

      const bagStartNum = !isSeqCont ? (state.manualBags?.bagStartByStepId?.get(step.id) ?? null) : null;
      const bagPillHtml = bagStartNum != null
        ? `<span class="shrink-0 px-1.5 py-0.5 rounded-full bg-[var(--primary-soft)] border border-[var(--primary-border)] text-[var(--primary-ink)] text-[11px] font-bold whitespace-nowrap" title="Starts Bag ${bagStartNum}">Bag ${bagStartNum}</span>`
        : '';
      const stepIsEdited = !isSeqCont && isStepManuallyEdited(step, state.overrides, state.stepInserts);
      const editReasons = stepIsEdited ? describeStepEditReasons(step, state.overrides, state.stepInserts) : [];
      const editedPillHtml = stepIsEdited
        ? `<span class="shrink-0 px-1.5 py-0.5 rounded-full bg-[var(--warning-soft)] text-[var(--warning)] text-xs font-bold whitespace-nowrap" title="${escHtml(editReasons.length > 0 ? `Edited: ${editReasons.join(', ')}` : 'Manually edited step')}">Edited</span>`
        : '';

      const textWrap: any = document.createElement('div');
      textWrap.className = 'min-w-0 flex-1';
      textWrap.innerHTML = `
        <div class="flex items-center gap-1.5 min-w-0">
          ${isStepActive ? `<span class="ov-active-dot w-1.5 h-1.5 rounded-full bg-[var(--primary)] shrink-0 ${inSelRange ? 'hidden' : ''}" aria-hidden="true"></span>` : ''}
          ${subPreviewHtml}
          <span class="ov-step-title font-semibold truncate ${inSelRange || isStepActive ? 'text-[var(--primary-ink)]' : ''}">${escHtml(stepTitle)}</span>
          <span class="shrink-0 px-1 py-0.5 rounded border border-[var(--border)] font-mono text-[10px] font-semibold text-[var(--muted-foreground)]" title="Absolute step number (unique across the whole manual)">${absBadge}</span>
          ${bagPillHtml}
          ${editedPillHtml}
        </div>
        ${stepMeta ? `<div class="text-xs text-[var(--muted-foreground)] truncate mt-0.5">${escHtml(stepMeta)}</div>` : ''}`;
      leftWrap.appendChild(textWrap);

      stepRow.appendChild(leftWrap);
      if (isSeqCont) {
        const rightWrap: any = document.createElement('div');
        rightWrap.className = 'flex items-center gap-1 shrink-0';
        rightWrap.innerHTML = '<span class="px-2 py-0.5 rounded-md text-xs font-medium text-[var(--muted-foreground)] bg-black/5 dark:bg-white/10">Continued</span>';
        stepRow.appendChild(rightWrap);
      }

      stepRow.onclick = (e: any) => {
        if (overviewRangeState.active) {
          if (touchDrag.shouldSuppressClick()) return;
          if (e.shiftKey) {
            e.preventDefault();
            window.getSelection?.()?.removeAllRanges();
          }
          pickRangeStep(absNum, Boolean(e.shiftKey));
        } else {
          jumpToPageAndStep(idx, step.id);
        }
      };

      stepsWrap.appendChild(stepRow);
    });

    card.appendChild(stepsWrap);
    list.appendChild(card);
  });

  if (opts && opts.scrollActiveIntoView) {
    const activeRow: any = list.querySelector('[data-active="true"]');
    if (activeRow) activeRow.scrollIntoView({ block: 'center', behavior: 'instant' });
  } else {
    list.scrollTop = prevScrollTop;
  }

  observeOverviewThumbs(observedTargets, list, jobId);
  syncOverviewScrollButtons();
  requestAnimationFrame(syncOverviewScrollButtons);
}

function syncOverviewScrollButtons() {
  const list: any = document.getElementById('overviewList');
  const topBtn: any = document.getElementById('btnOverviewJumpTop');
  const bottomBtn: any = document.getElementById('btnOverviewJumpBottom');
  if (!list || !topBtn || !bottomBtn) return;
  const { showJumpTop, showJumpBottom } = computeScrollJumpVisibility({
    scrollTop: list.scrollTop,
    clientHeight: list.clientHeight,
    scrollHeight: list.scrollHeight,
  });
  topBtn.classList.toggle('hidden', !showJumpTop);
  bottomBtn.classList.toggle('hidden', !showJumpBottom);
}

function scrollOverviewListTo(edge: any) {
  const list: any = document.getElementById('overviewList');
  if (!list) return;
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const targetTop = edge === 'top' ? 0 : Math.max(0, list.scrollHeight - list.clientHeight);
  if (typeof list.scrollTo === 'function') {
    list.scrollTo({ top: targetTop, behavior: reducedMotion ? 'auto' : 'smooth' });
  } else {
    list.scrollTop = targetTop;
  }
  syncOverviewScrollButtons();
}

// =========================================================================
  return {
    overviewRangeState,
    layoutGroupEditorState,
    syncLegacyLayoutFlag,
    getPrimaryPageSizeAction,
    applySuggestedPageSize,
    jumpToStepById,
    renderPageSizeWarningMessageHtml,
    renderPageSizeWarningStepListHtml,
    bindPageSizeWarningStepLinks,
    syncPageSizeWarningUI,
    readGroupEditorStepSpans,
    renderGroupGridPreviewUI,
    syncGroupRangeHintUI,
    openLayoutGroupEditor,
    closeLayoutGroupEditor,
    syncGroupEditorSlotSizesUI,
    syncMenuControls,
    syncArrowStyleUI,
    syncHighlightWeightUI,
    syncOutlineWeightUI,
    syncStepBorderStyleUI,
    syncProgressBarUI,
    syncStepLightingUI,
    syncFadeVisibilityPreview,
    isOverviewModalOpen,
    stopOverviewThumbQueue,
    closeOverviewModal,
    renderBomSetupPreview,
    syncOverviewRangeSelectionDOM,
    renderOverviewModal,
    syncOverviewScrollButtons,
    scrollOverviewListTo,
  };
}
