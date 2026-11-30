/* eslint-disable */
// Brick Instruction Works — Interactive WebGL Manual Studio Runtime
// Compiled & bundled locally by Vite for GitHub Pages and Neocities deployment.

import { canInsertDividerAfterPage } from '../engine/menuVisibility';
import { normalizeMinifigStepStyle } from '../engine/minifigSteps';
import {
  applyMinifigPlacementToChapters,
  normalizeMinifigPlacementMode,
} from '../engine/minifigPlacement';
import { clearAllStepPageBreaks, computeHelpTooltipPosition, countStepPageBreaks, findPageIndexForStep, getPageBreakHelpExplanation, getStepBreakFeedbackMessage, hasStepPageBreak, isStepBreakContinuationSlice, toggleStepPageBreakOverride } from '../engine/pageBreaks';
import { clearAllStepBagBreaks, countStepBagBreaks, getStepBagBreakFeedbackMessage, hasStepBagBreak, toggleStepBagBreakOverride } from '../engine/bags';
import { CAMERA_ROTATION_STEPS, FOCUS_MODE_OPTIONS, MINIFIG_STYLE_OPTIONS, clampStepModelScale, clearStepCameraOverride, findMatchingCameraPreset, resolveStepToolbarCapabilities, rotateCameraAzimuth } from '../engine/stepToolbar';
import { CAMERA_SNAP_TOOLTIP } from '../engine/cameraSnap';
import { getApplyCameraDestructiveNotice, getPartsMoveStepDestructiveNotice, hasCameraAngleOverride, hasCameraFramingOverride, hasCameraZoomOverride, summarizeManualEdits } from '../engine/destructiveActions';
import { createDefaultCompleteMeta, createDefaultCoverMeta, normalizeBackMeta, normalizeCompleteMeta, normalizeCoverMeta, normalizeDesignerNoteMeta } from '../cover/coverLayout';
import { formatAbsRange, formatDualStepLabel, formatStepRangeSpans, getAbsStepNum, getChapterAbsRange, getSectionAbsRange, stepSetToRangeSpans } from '../engine/stepNumbering';
import { clickStepInSelection, computeDragRangeSelection, createStepRangeSelection, resolveDragRangeAction, setStepRangeSelectionSpan } from '../engine/stepRangeSelection';


export function createContextCards(deps: Record<string, any>) {
  const {
    CORNERS,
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
  } = deps;
// 8. FLOATING CONTEXTUAL CARDS (Direct-Selection Top Bar, ⋯ Menu & Parts Bar)
// =========================================================================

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

function clearSelection() {
  state.selectionKind = 'none';
  state.mode = 'pan';
  state.selectedPartIds.clear();
  state.selectedInsertId = null;
  state.contextMenuOpen = false;
  hidePageBreakHelpTooltip();
  renderAll({ pageNavigationOnly: true });
}

function setContextMenuOpen(open: boolean) {
  state.contextMenuOpen = Boolean(open);
  const menuEl: any = document.getElementById('contextOverflowMenu');
  const btnEl: any = document.getElementById('btnContextMenu');
  if (btnEl) btnEl.setAttribute('aria-expanded', state.contextMenuOpen ? 'true' : 'false');
  if (!menuEl) return;
  if (!state.contextMenuOpen) {
    menuEl.classList.add('hidden');
    return;
  }
  const page = state.pages[state.pageIdx];
  if (page) renderContextOverflowMenu(page);
  menuEl.classList.remove('hidden');
}

function openNavHelpModal() {
  setContextMenuOpen(false);
  const modal: any = document.getElementById('navHelpModal');
  if (modal) modal.classList.remove('hidden');
}

function closeNavHelpModal() {
  const modal: any = document.getElementById('navHelpModal');
  if (modal) modal.classList.add('hidden');
}

let noteDialogDraft: any = null;

function closeStepNoteDialog() {
  noteDialogDraft = null;
  const modal: any = document.getElementById('stepNoteDialogModal');
  if (modal) modal.classList.add('hidden');
}

function syncStepNoteDialogUI() {
  if (!noteDialogDraft) return;
  const textEl: any = document.getElementById('stepNoteDialogText');
  const imgWrap: any = document.getElementById('stepNoteDialogImgPreviewWrap');
  const imgEl: any = document.getElementById('stepNoteDialogImgPreview');
  const imgClear: any = document.getElementById('stepNoteDialogImgClear');
  const scalePctEl: any = document.getElementById('stepNoteScalePct');
  const delBtn: any = document.getElementById('stepNoteDialogDelete');
  const titleEl: any = document.getElementById('stepNoteDialogTitle');

  if (titleEl) titleEl.textContent = noteDialogDraft.insertId ? 'Edit Note' : 'Add Note';
  if (delBtn) delBtn.classList.toggle('hidden', !noteDialogDraft.insertId);
  if (textEl && document.activeElement !== textEl) textEl.value = noteDialogDraft.text || '';
  const hasImg = Boolean(noteDialogDraft.src);
  if (imgWrap) imgWrap.classList.toggle('hidden', !hasImg);
  if (imgEl) imgEl.src = noteDialogDraft.src || '';
  if (imgClear) imgClear.classList.toggle('hidden', !hasImg);
  if (scalePctEl) scalePctEl.textContent = `${Math.round((noteDialogDraft.scale || 1) * 100)}%`;

  document.querySelectorAll('.note-dialog-corner').forEach((b: any) => {
    const active = b.getAttribute('data-note-corner') === (noteDialogDraft.corner || 'bottom-right');
    b.className = `note-dialog-corner px-2 py-1 rounded font-mono text-[11px] font-bold transition-colors cursor-pointer ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)] text-[var(--muted-foreground)]'}`;
  });
}

function openStepNoteDialog(step: any, existingInsertId: any = null) {
  if (!step) return;
  setContextMenuOpen(false);
  const existing = existingInsertId
    ? (state.stepInserts[step.id] || []).find((x: any) => x.id === existingInsertId)
    : null;
  noteDialogDraft = {
    stepId: step.id,
    stepNum: step.num,
    insertId: existing ? existing.id : null,
    text: existing?.kind === 'text' ? (existing.text || '') : (existing?.text || ''),
    src: existing?.kind === 'image' ? (existing.src || '') : '',
    corner: existing?.corner || 'bottom-right',
    scale: existing?.scale || 1,
    hadCustomXY: Boolean(existing && typeof existing.x === 'number' && typeof existing.y === 'number'),
    cornerChanged: false,
  };
  const modal: any = document.getElementById('stepNoteDialogModal');
  if (!modal) return;
  const textEl: any = document.getElementById('stepNoteDialogText');
  if (textEl) textEl.value = noteDialogDraft.text;
  syncStepNoteDialogUI();
  modal.classList.remove('hidden');
  textEl?.focus?.();
}

function handleStepNoteDialogImageFile(file: File | null) {
  if (!file || !noteDialogDraft) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (!noteDialogDraft) return;
    noteDialogDraft.src = String(reader.result || '');
    syncStepNoteDialogUI();
  };
  reader.readAsDataURL(file);
}

function commitStepNoteDialog() {
  if (!noteDialogDraft) return;
  const textEl: any = document.getElementById('stepNoteDialogText');
  const txt = (textEl?.value ?? noteDialogDraft.text ?? '').trim();
  const src = (noteDialogDraft.src || '').trim();
  if (!txt && !src) {
    showToast('Enter note text or import an image.');
    textEl?.focus?.();
    return;
  }
  pushUndo();
  const arr = state.stepInserts[noteDialogDraft.stepId] ? [...state.stepInserts[noteDialogDraft.stepId]] : [];
  const kind = src ? 'image' : 'text';
  if (noteDialogDraft.insertId) {
    const idx = arr.findIndex((x: any) => x.id === noteDialogDraft.insertId);
    if (idx >= 0) {
      const prev = arr[idx];
      const next: any = {
        ...prev,
        kind,
        corner: noteDialogDraft.corner || 'bottom-right',
        scale: noteDialogDraft.scale || 1,
      };
      if (kind === 'image') {
        next.src = src;
        if (txt) next.text = txt;
        else delete next.text;
      } else {
        next.text = txt;
        delete next.src;
      }
      if (noteDialogDraft.cornerChanged) {
        delete next.x;
        delete next.y;
      }
      arr[idx] = next;
      state.stepInserts[noteDialogDraft.stepId] = arr;
      state.selectedStepId = noteDialogDraft.stepId;
      state.selectedInsertId = next.id;
      state.selectionKind = 'note';
      state.mode = 'step';
      showToast('Updated note.');
    }
  } else {
    const newId = 'ins_' + Date.now().toString(36);
    const next: any = {
      id: newId,
      kind,
      corner: noteDialogDraft.corner || 'bottom-right',
      scale: noteDialogDraft.scale || 1,
    };
    if (kind === 'image') {
      next.src = src;
      if (txt) next.text = txt;
    } else {
      next.text = txt;
    }
    arr.push(next);
    state.stepInserts[noteDialogDraft.stepId] = arr;
    state.selectedStepId = noteDialogDraft.stepId;
    state.selectedInsertId = newId;
    state.selectionKind = 'note';
    state.mode = 'step';
    showToast(`Added note to Step ${noteDialogDraft.stepNum}.`);
  }
  closeStepNoteDialog();
  renderAll();
}

function deleteStepNoteFromDialog() {
  if (!noteDialogDraft || !noteDialogDraft.insertId) return;
  pushUndo();
  const sid = noteDialogDraft.stepId;
  const delId = noteDialogDraft.insertId;
  state.stepInserts[sid] = (state.stepInserts[sid] || []).filter((x: any) => x.id !== delId);
  if (state.stepInserts[sid].length === 0) delete state.stepInserts[sid];
  if (state.selectedInsertId === delId) {
    state.selectedInsertId = null;
    state.selectionKind = 'none';
    state.mode = 'pan';
  }
  closeStepNoteDialog();
  showToast('Deleted note.');
  renderAll();
}

function closePageEditDialog() {
  const modal: any = document.getElementById('pageEditDialogModal');
  if (modal) modal.classList.add('hidden');
}

function openPageEditDialog(page: any) {
  if (!page) return;
  setContextMenuOpen(false);
  const modal: any = document.getElementById('pageEditDialogModal');
  const titleEl: any = document.getElementById('pageEditDialogTitle');
  const bodyEl: any = document.getElementById('pageEditDialogBody');
  if (!modal || !bodyEl) return;
  const icoClose = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  const icoSpark = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>';

  if (page.kind === 'cover') {
    state.coverMeta = normalizeCoverMeta(state.coverMeta, !state.wordlessMode);
    const meta = state.coverMeta;
    const defaultTitle = state.model?.title || '';
    const showCoverText = meta.showText !== false;
    const hasCreatorLogo = Boolean(meta.creatorLogoSrc);
    const hasThemeImg = Boolean(meta.themeImageSrc);
    const hasBg = Boolean(meta.bgSrc);
    if (titleEl) titleEl.textContent = 'Edit Cover Page';
    bodyEl.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 ${showCoverText ? '' : 'hidden'}">
        <input id="covTitleIn" value="${escHtml(meta.title || defaultTitle)}" placeholder="Model name" class="px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" />
        <input id="covSubIn" value="${escHtml(meta.subtitle || '')}" placeholder="Subtitle (optional)" class="px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" />
      </div>
      <div class="flex items-center gap-1.5 flex-wrap">
        <button id="covTextToggle" type="button" class="px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${showCoverText ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">Title Text</button>
        <div class="inline-flex items-center rounded-md overflow-hidden ${hasCreatorLogo ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">
          <button id="covCreatorLogoBtn" type="button" class="px-2.5 py-1.5 font-semibold cursor-pointer">Creator Logo</button>
          ${hasCreatorLogo ? `<button id="covCreatorLogoClr" type="button" aria-label="Remove creator logo" class="pr-2 pl-1 py-1.5 flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer">${icoClose}</button>` : ''}
        </div>
        <div class="inline-flex items-center rounded-md overflow-hidden ${hasThemeImg ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">
          <button id="covThemeImgBtn" type="button" class="px-2.5 py-1.5 font-semibold cursor-pointer">Series / Theme Logo</button>
          ${hasThemeImg ? `<button id="covThemeImgClr" type="button" aria-label="Remove series or theme logo" class="pr-2 pl-1 py-1.5 flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer">${icoClose}</button>` : ''}
        </div>
        <div class="inline-flex items-center rounded-md overflow-hidden ${hasBg ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">
          <button id="covBgBtn" type="button" class="px-2.5 py-1.5 font-semibold cursor-pointer">Background Image</button>
          ${hasBg ? `<button id="covBgClr" type="button" aria-label="Remove background image" class="pr-2 pl-1 py-1.5 flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer">${icoClose}</button>` : ''}
        </div>
      </div>`;
    bodyEl.querySelector('#covTextToggle').onclick = () => { pushUndo(); meta.showText = !(meta.showText !== false); overviewThumbCache.bumpEpoch(); renderAll(); openPageEditDialog(page); };
    bodyEl.querySelector('#covTitleIn').onchange = (e: any) => { pushUndo(); meta.title = e.target.value; renderAll(); };
    bodyEl.querySelector('#covSubIn').onchange = (e: any) => { pushUndo(); meta.subtitle = e.target.value; renderAll(); };
    bodyEl.querySelector('#covCreatorLogoBtn').onclick = () => { closePageEditDialog(); openCoverImagePicker('creatorLogo'); };
    const clrCreator: any = bodyEl.querySelector('#covCreatorLogoClr');
    if (clrCreator) clrCreator.onclick = () => { pushUndo(); meta.creatorLogoSrc = null; renderAll(); openPageEditDialog(page); };
    bodyEl.querySelector('#covThemeImgBtn').onclick = () => { closePageEditDialog(); openCoverImagePicker('themeImage'); };
    const clrTheme: any = bodyEl.querySelector('#covThemeImgClr');
    if (clrTheme) clrTheme.onclick = () => { pushUndo(); meta.themeImageSrc = null; renderAll(); openPageEditDialog(page); };
    bodyEl.querySelector('#covBgBtn').onclick = () => { closePageEditDialog(); openCoverImagePicker('bg'); };
    const clrBg: any = bodyEl.querySelector('#covBgClr');
    if (clrBg) clrBg.onclick = () => { pushUndo(); meta.bgSrc = null; renderAll(); openPageEditDialog(page); };
  } else if (page.kind === 'complete' || page.kind === 'back') {
    const isComplete = page.kind === 'complete';
    if (isComplete) state.completeMeta = normalizeCompleteMeta(state.completeMeta);
    else state.backMeta = normalizeBackMeta(state.backMeta);
    const meta = isComplete ? state.completeMeta : state.backMeta;
    const hasBg = Boolean(meta.bgSrc);
    const showCompText = meta.showText !== false;
    if (titleEl) titleEl.textContent = isComplete ? 'Edit Build Complete Page' : 'Edit Back Cover';
    bodyEl.innerHTML = `
      ${isComplete ? `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 ${showCompText ? '' : 'hidden'}">
          <input id="covTitleIn" value="${escHtml(meta.title || 'Build Complete!')}" placeholder="Title" class="px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" />
          <input id="covSubIn" value="${escHtml(meta.subtitle || '')}" placeholder="Subtitle" class="px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" />
        </div>` : ''}
      <div class="flex items-center gap-1.5 flex-wrap">
        ${isComplete ? `
          <button id="compToggleText" type="button" class="px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${showCompText ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">Text</button>
          <button id="compToggleFw" type="button" class="px-2.5 py-1.5 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer ${meta.showFireworks !== false ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">${icoSpark}<span>Fireworks</span></button>
        ` : ''}
        <div class="inline-flex items-center rounded-md overflow-hidden ${hasBg ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">
          <button id="covBgBtn" type="button" class="px-2.5 py-1.5 font-semibold cursor-pointer">Background Image</button>
          ${hasBg ? `<button id="covBgClr" type="button" aria-label="Remove background image" class="pr-2 pl-1 py-1.5 flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer">${icoClose}</button>` : ''}
        </div>
      </div>`;
    const titleIn: any = bodyEl.querySelector('#covTitleIn');
    if (titleIn) titleIn.onchange = (e: any) => { pushUndo(); meta.title = e.target.value; renderAll(); };
    const subIn: any = bodyEl.querySelector('#covSubIn');
    if (subIn) subIn.onchange = (e: any) => { pushUndo(); meta.subtitle = e.target.value; renderAll(); };
    const tText: any = bodyEl.querySelector('#compToggleText');
    if (tText) tText.onclick = () => { pushUndo(); meta.showText = !(meta.showText !== false); overviewThumbCache.bumpEpoch(); renderAll(); openPageEditDialog(page); };
    const tFw: any = bodyEl.querySelector('#compToggleFw');
    if (tFw) tFw.onclick = () => { pushUndo(); meta.showFireworks = !(meta.showFireworks !== false); renderAll(); openPageEditDialog(page); };
    bodyEl.querySelector('#covBgBtn').onclick = () => { closePageEditDialog(); openCoverImagePicker('bg'); };
    const clrBg: any = bodyEl.querySelector('#covBgClr');
    if (clrBg) clrBg.onclick = () => { pushUndo(); meta.bgSrc = null; renderAll(); openPageEditDialog(page); };
  } else if (page.kind === 'spec_sheet') {
    state.designerNoteMeta = normalizeDesignerNoteMeta(state.designerNoteMeta);
    const meta = state.designerNoteMeta;
    const defaultHeading = state.model?.title || 'About This Model';
    const hasImg = Boolean(meta.imageSrc);
    const showSpecs = meta.showSpecs !== false;
    if (titleEl) titleEl.textContent = "Edit Designer's Note";
    bodyEl.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input id="dnHeadingIn" value="${escHtml(meta.heading || '')}" placeholder="${escHtml(defaultHeading)}" class="px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" />
        <input id="dnAuthorIn" value="${escHtml(meta.author || '')}" placeholder="Designer name (optional)" class="px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" />
      </div>
      <textarea id="dnBodyIn" rows="3" placeholder="Share the story, inspiration, or building notes behind this model…" class="w-full px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)] resize-y leading-relaxed">${escHtml(meta.body || '')}</textarea>
      <div class="flex items-center gap-1.5 flex-wrap">
        <button id="dnSpecsToggle" type="button" class="px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${showSpecs ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">Model Specs</button>
        <div class="inline-flex items-center rounded-md overflow-hidden ${hasImg ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)]'}">
          <button id="dnImgBtn" type="button" class="px-2.5 py-1.5 font-semibold cursor-pointer">Custom Photo</button>
          ${hasImg ? `<button id="dnImgClr" type="button" aria-label="Remove custom photo" class="pr-2 pl-1 py-1.5 flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer">${icoClose}</button>` : ''}
        </div>
      </div>`;
    bodyEl.querySelector('#dnHeadingIn').onchange = (e: any) => { pushUndo(); meta.heading = e.target.value; overviewThumbCache.bumpEpoch(); renderAll(); };
    bodyEl.querySelector('#dnAuthorIn').onchange = (e: any) => { pushUndo(); meta.author = e.target.value; overviewThumbCache.bumpEpoch(); renderAll(); };
    bodyEl.querySelector('#dnBodyIn').onchange = (e: any) => { pushUndo(); meta.body = e.target.value; overviewThumbCache.bumpEpoch(); renderAll(); };
    bodyEl.querySelector('#dnSpecsToggle').onclick = () => { pushUndo(); meta.showSpecs = !(meta.showSpecs !== false); overviewThumbCache.bumpEpoch(); renderAll(); openPageEditDialog(page); };
    bodyEl.querySelector('#dnImgBtn').onclick = () => { closePageEditDialog(); openCoverImagePicker('designerNote'); };
    const clrImg: any = bodyEl.querySelector('#dnImgClr');
    if (clrImg) clrImg.onclick = () => { pushUndo(); meta.imageSrc = null; overviewThumbCache.bumpEpoch(); renderAll(); openPageEditDialog(page); };
  } else if (page.kind === 'divider') {
    const d = state.dividerAfter[page.sourcePgId] || { title: 'Section Divider', note: '' };
    if (titleEl) titleEl.textContent = 'Edit Divider Page';
    bodyEl.innerHTML = `
      <input id="divTitleIn" value="${escHtml(d.title)}" class="w-full px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" placeholder="Divider Title" />
      <input id="divNoteIn" value="${escHtml(d.note || '')}" class="w-full px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--surface-sunken)] outline-none focus:border-[var(--primary)]" placeholder="Optional note…" />
      <div class="pt-2 border-t border-[var(--border)]">
        <button id="delDividerBtn" type="button" class="px-3 py-1.5 rounded-md bg-[var(--danger-soft)] text-[var(--danger)] font-semibold cursor-pointer">Delete Divider Page</button>
      </div>`;
    bodyEl.querySelector('#divTitleIn').onchange = (e: any) => { pushUndo(); state.dividerAfter[page.sourcePgId].title = e.target.value; renderAll(); };
    bodyEl.querySelector('#divNoteIn').onchange = (e: any) => { pushUndo(); state.dividerAfter[page.sourcePgId].note = e.target.value; renderAll(); };
    bodyEl.querySelector('#delDividerBtn').onclick = () => { pushUndo(); delete state.dividerAfter[page.sourcePgId]; state.pageIdx = Math.max(0, state.pageIdx - 1); closePageEditDialog(); renderAll(); };
  }
  modal.classList.remove('hidden');
}

function renderSelectionBar(page: any) {
  const controlsEl: any = document.getElementById('selectionControls');
  if (!controlsEl) return;
  const kind = state.selectionKind || 'none';
  if (!page || kind === 'none') {
    controlsEl.innerHTML = '';
    controlsEl.classList.add('hidden');
    return;
  }

  const icoClose = '<svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  const icoSnap = '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15V5a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v10a1 1 0 0 0 2 0V5a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v10a6 6 0 0 1-12 0Z"/><path d="M6 9h5"/><path d="M13 9h5"/></svg>';
  const icoReset = '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';

  let label = '';
  let showSnap = false;
  let resetTitle = 'Reset';
  let onReset: (() => void) | null = null;

  if (kind === 'hero' && (page.kind === 'cover' || page.kind === 'complete')) {
    const isCover = page.kind === 'cover';
    label = isCover ? 'Cover selected' : 'Model selected';
    showSnap = true;
    resetTitle = 'Reset camera to default';
    onReset = () => {
      const meta = isCover ? state.coverMeta : state.completeMeta;
      const defaults = isCover ? createDefaultCoverMeta() : createDefaultCompleteMeta();
      pushUndo();
      meta.az = defaults.az;
      meta.el = defaults.el;
      meta.zoom = defaults.zoom;
      overviewThumbCache.bumpEpoch();
      showToast('Reset camera.');
      renderAll();
    };
  } else if (page.kind === 'steps') {
    const active = getActiveStepObj();
    if (!active) {
      controlsEl.innerHTML = '';
      controlsEl.classList.add('hidden');
      return;
    }
    const { step } = active;
    const ov = state.overrides[step.id] || {};
    if (kind === 'step') {
      label = `Step ${step.num} selected`;
      showSnap = true;
      resetTitle = `Reset camera for Step ${step.num}`;
      onReset = () => {
        pushUndo();
        state.overrides[step.id] = clearStepCameraOverride(state.overrides[step.id], true);
        showToast(`Reset camera for Step ${step.num}.`);
        renderAll();
      };
    } else if (kind === 'parts') {
      const selCount = state.selectedPartIds.size;
      if (selCount === 0) {
        controlsEl.innerHTML = '';
        controlsEl.classList.add('hidden');
        return;
      }
      label = `${formatPartCount(selCount)} selected`;
      resetTitle = 'Reset selected part positions';
      onReset = () => {
        pushUndo();
        const curOv = state.overrides[step.id] || {};
        const baseDefOffs = getBaseDefaultPartOffsets(step);
        const po = { ...(curOv.partOffsets || {}) };
        for (const id of state.selectedPartIds) {
          if (baseDefOffs?.[id]) po[id] = { x: 0, y: 0, z: 0, tilt: 0, arrow: false };
          else delete po[id];
        }
        state.overrides[step.id] = { ...curOv, partOffsets: po };
        showToast('Reset selected parts.');
        renderAll();
      };
    } else if (kind === 'partsBox') {
      label = 'Parts Box selected';
      resetTitle = 'Reset Parts Box size';
      onReset = () => {
        pushUndo();
        const nextOv = { ...ov };
        delete nextOv.pliScale;
        delete nextOv.pliPos;
        state.overrides[step.id] = nextOv;
        showToast('Reset Parts Box.');
        renderAll();
      };
    } else if (kind === 'note') {
      label = 'Note selected';
      resetTitle = 'Reset note position and size';
      onReset = () => {
        const ins = (state.stepInserts[step.id] || []).find((x: any) => x.id === state.selectedInsertId);
        if (!ins) return;
        pushUndo();
        delete ins.x;
        delete ins.y;
        ins.corner = 'bottom-right';
        ins.scale = 1;
        showToast('Reset note.');
        renderAll();
      };
    }
  }

  if (!label) {
    controlsEl.innerHTML = '';
    controlsEl.classList.add('hidden');
    return;
  }

  const snapOn = state.cameraSnapEnabled !== false;
  controlsEl.classList.remove('hidden');
  controlsEl.innerHTML = `
    <div class="studio-pill h-9 pl-3 pr-1.5 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground)] max-w-full">
      <span class="w-2 h-2 rounded-full bg-[var(--primary)] shrink-0" aria-hidden="true"></span>
      <span id="selectionStatusLabel" class="truncate">${escHtml(label)}</span>
      <button id="btnClearSelection" type="button" title="Deselect (Esc)" aria-label="Clear selection" class="h-6 w-6 rounded-full hover:bg-[var(--surface-hover)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors shrink-0 cursor-pointer">${icoClose}</button>
    </div>
    ${showSnap ? `
      <button id="btnCameraSnap" type="button" aria-pressed="${snapOn ? 'true' : 'false'}" title="${escHtml(CAMERA_SNAP_TOOLTIP)}" class="studio-pill h-9 px-2.5 sm:px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${snapOn ? '!bg-[var(--primary)] !text-[var(--primary-foreground)] !border-transparent' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]'}">
        ${icoSnap}
        <span>Snap</span>
      </button>` : ''}
    ${onReset ? `
      <button id="btnContextReset" type="button" title="${escHtml(resetTitle)}" class="studio-pill h-9 px-2.5 sm:px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer">
        ${icoReset}
        <span>Reset</span>
      </button>` : ''}`;

  controlsEl.querySelector('#btnClearSelection')?.addEventListener('click', (e: any) => {
    e.stopPropagation();
    clearSelection();
  });
  controlsEl.querySelector('#btnCameraSnap')?.addEventListener('click', (e: any) => {
    e.stopPropagation();
    state.cameraSnapEnabled = !(state.cameraSnapEnabled !== false);
    renderSelectionBar(page);
  });
  controlsEl.querySelector('#btnContextReset')?.addEventListener('click', (e: any) => {
    e.stopPropagation();
    onReset?.();
  });
}

function renderContextOverflowMenu(page: any) {
  const menuEl: any = document.getElementById('contextOverflowMenu');
  if (!menuEl || !page) return;

  if (page.kind === 'bom') {
    menuEl.innerHTML = `
      <button type="button" id="menuBomCustomize" role="menuitem" class="w-full px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] font-semibold text-left flex items-center justify-between gap-2 transition-colors cursor-pointer">
        <span>Customize Parts List…</span>
      </button>`;
    menuEl.querySelector('#menuBomCustomize').onclick = () => {
      setContextMenuOpen(false);
      deps.openBomSetupModal?.();
    };
    return;
  }

  if (page.kind === 'cover' || page.kind === 'complete' || page.kind === 'back' || page.kind === 'divider' || page.kind === 'spec_sheet') {
    const editLbl = page.kind === 'cover'
      ? 'Edit Cover Page…'
      : page.kind === 'complete'
        ? 'Edit Build Complete Page…'
        : page.kind === 'back'
          ? 'Edit Back Cover…'
          : page.kind === 'spec_sheet'
            ? "Edit Designer's Note…"
            : 'Edit Divider Page…';
    menuEl.innerHTML = `
      <div class="space-y-0.5">
        <button type="button" id="menuEditPageBtn" role="menuitem" class="w-full px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] font-semibold text-left flex items-center justify-between gap-2 transition-colors cursor-pointer">
          <span>${escHtml(editLbl)}</span>
        </button>
        ${(page.kind === 'cover' || page.kind === 'complete') ? `
          <button type="button" id="menuHeroCamBtn" role="menuitem" class="w-full px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] font-semibold text-left flex items-center justify-between gap-2 transition-colors cursor-pointer">
            <span>${state.selectionKind === 'hero' ? 'Done Adjusting 3D Model' : 'Adjust 3D Model Camera'}</span>
          </button>` : ''}
        <div class="my-1 border-t border-[var(--border)]"></div>
        <button type="button" id="menuOpenPageSetup" role="menuitem" class="w-full px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] font-semibold text-left transition-colors cursor-pointer">Page Setup…</button>
        <button type="button" id="menuOpenStyle" role="menuitem" class="w-full px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] font-semibold text-left transition-colors cursor-pointer">Style…</button>
      </div>`;
    menuEl.querySelector('#menuEditPageBtn').onclick = () => openPageEditDialog(page);
    const heroBtn: any = menuEl.querySelector('#menuHeroCamBtn');
    if (heroBtn) {
      heroBtn.onclick = () => {
        setContextMenuOpen(false);
        if (state.selectionKind === 'hero') {
          clearSelection();
        } else {
          state.selectionKind = 'hero';
          state.mode = 'camera';
          renderAll({ pageNavigationOnly: true });
        }
      };
    }
    menuEl.querySelector('#menuOpenPageSetup').onclick = () => { setContextMenuOpen(false); openPageSetupModal(); };
    menuEl.querySelector('#menuOpenStyle').onclick = () => { setContextMenuOpen(false); setStylePopoverOpen(true); };
    return;
  }

  if (page.kind !== 'steps') {
    menuEl.innerHTML = `<div class="px-3 py-2 text-[var(--muted-foreground)]">No options for this page.</div>`;
    return;
  }

  const active = getActiveStepObj();
  if (!active) return;
  const { ch, step } = active;
  const ov = state.overrides[step.id] || {};
  const slots = page.slots || [];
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

  const selectedNote = state.selectionKind === 'note'
    ? stepInserts.find((x: any) => x.id === state.selectedInsertId)
    : null;
  const pliScalePct = Math.round((ov.pliScale || 1.0) * 100);
  const activeSlotIdx = slots.findIndex((sl: any) => sl.step.id === step.id);
  const activeSlot = activeSlotIdx >= 0 ? slots[activeSlotIdx] : null;
  const isSeqCont = isStepBreakContinuationSlice(activeSlot);
  const hasBreak = !isSeqCont && hasStepPageBreak(state.overrides, step.id, activeSlot);
  const breakCount = countStepPageBreaks(state.model?.chapters, state.overrides);
  const hasBagBreak = !isSeqCont && hasStepBagBreak(state.overrides, step.id, activeSlot);
  const bagBreakCount = countStepBagBreaks(state.model?.chapters, state.overrides);
  const stepBagNum = state.manualBags?.bagStartByStepId?.get(step.id) ?? null;
  const hasDividerAfter = Boolean(page?.id && state.dividerAfter[page.id]);
  const cam = getStepCamera(step);
  const fMode = ov.focusMode || 'auto';
  const prevStep = stepIdxInCh > 0 ? ch.steps[stepIdxInCh - 1] : null;

  menuEl.innerHTML = `
    <div class="space-y-1">
      ${selectedNote ? `
        <button type="button" id="menuEditSelectedNote" role="menuitem" class="w-full px-3 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] font-semibold text-left flex items-center justify-between gap-2 transition-colors cursor-pointer">
          <span>Edit Note…</span>
        </button>
        <div class="my-1 border-t border-[var(--border)]"></div>` : ''}

      ${caps.hasPartsBox ? `
        <div class="px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2 ${state.selectionKind === 'partsBox' ? 'bg-[var(--primary-soft)]' : ''}">
          <span class="font-semibold">Parts Box Size</span>
          ${renderZoomStepperHtml({ downId: 'menuPliDown', upId: 'menuPliUp', pct: pliScalePct, downLabel: 'Decrease Parts Box size', upLabel: 'Increase Parts Box size' })}
        </div>` : ''}

      ${!isSeqCont ? `
        <button type="button" id="menuPageBreakBtn" role="menuitem" aria-pressed="${hasBreak ? 'true' : 'false'}" class="w-full px-2.5 py-2 rounded-lg hover:bg-[var(--surface-hover)] font-semibold text-left flex items-center justify-between gap-2 transition-colors cursor-pointer">
          <span>Page Break Before Step ${step.num}</span>
          <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${hasBreak ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)] text-[var(--muted-foreground)]'}">${hasBreak ? 'On' : 'Off'}</span>
        </button>
        ${breakCount > 0 ? `
          <button type="button" id="menuClearBreaksBtn" role="menuitem" class="w-full px-2.5 py-1.5 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--primary-ink)] font-semibold text-left transition-colors cursor-pointer">
            Clear All Page Breaks (${breakCount})
          </button>` : ''}
        <button type="button" id="menuBagBreakBtn" role="menuitem" aria-pressed="${hasBagBreak ? 'true' : 'false'}" class="w-full px-2.5 py-2 rounded-lg hover:bg-[var(--surface-hover)] font-semibold text-left flex items-center justify-between gap-2 transition-colors cursor-pointer">
          <span>New Bag at Step ${step.num}</span>
          <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${hasBagBreak ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)] text-[var(--muted-foreground)]'}">${hasBagBreak && stepBagNum != null ? `Bag ${stepBagNum}` : 'Off'}</span>
        </button>
        ${bagBreakCount > 0 ? `
          <button type="button" id="menuClearBagBreaksBtn" role="menuitem" class="w-full px-2.5 py-1.5 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--primary-ink)] font-semibold text-left transition-colors cursor-pointer">
            Clear All Bag Starts (${bagBreakCount})
          </button>` : ''}` : ''}

      ${caps.canInsertDividerAfterPage ? `
        <button type="button" id="menuInsertDividerBtn" role="menuitem" class="w-full px-2.5 py-2 rounded-lg hover:bg-[var(--surface-hover)] font-semibold text-left transition-colors cursor-pointer">
          Insert Blank / Divider Page After Current
        </button>` : hasDividerAfter ? `
        <button type="button" id="menuGotoDividerBtn" role="menuitem" class="w-full px-2.5 py-2 rounded-lg hover:bg-[var(--surface-hover)] font-semibold text-left transition-colors cursor-pointer">
          Edit Divider Page…
        </button>` : ''}

      <button type="button" id="menuAddNoteBtn" role="menuitem" class="w-full px-2.5 py-2 rounded-lg hover:bg-[var(--surface-hover)] font-semibold text-left flex items-center justify-between gap-2 transition-colors cursor-pointer">
        <span>Notes — Add Note / Image…</span>
        ${stepInserts.length > 0 ? `<span class="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-sunken)] text-[var(--muted-foreground)]">${stepInserts.length}</span>` : ''}
      </button>
      ${stepInserts.length > 0 && !selectedNote ? `
        <div class="px-1.5 space-y-0.5">
          ${stepInserts.map((ins: any) => `
            <button type="button" data-menu-edit-note="${ins.id}" role="menuitem" class="menu-edit-note-item w-full px-2 py-1.5 rounded-md hover:bg-[var(--surface-hover)] text-left flex items-center justify-between gap-2 text-[11px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer">
              <span class="truncate">${ins.kind === 'image' ? 'Image Note' : escHtml(ins.text)}</span>
              <span class="shrink-0 font-semibold text-[var(--primary-ink)]">Edit</span>
            </button>`).join('')}
        </div>` : ''}

      <div class="my-1 border-t border-[var(--border)]"></div>

      <div class="px-2.5 py-1.5 space-y-1.5">
        <div class="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Step ${step.num} Camera</div>
        <div class="flex items-center gap-1 flex-wrap">
          <div class="inline-flex rounded-md bg-[var(--surface-sunken)] p-0.5 text-[11px] font-semibold gap-0.5">
            <button type="button" id="menuCamTop" class="px-2 py-1 rounded transition-colors cursor-pointer ${cam.side === 'top' ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)]'}">Top</button>
            <button type="button" id="menuCamBot" class="px-2 py-1 rounded transition-colors cursor-pointer ${cam.side === 'bottom' ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)]'}">Bottom</button>
          </div>
          ${CAMERA_ROTATION_STEPS.map((r: any) => `<button type="button" data-menu-rotate="${r.deltaDeg}" title="${escHtml(r.title)}" class="menu-rotate-btn px-2 py-1 rounded-md bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] font-mono text-[11px] font-semibold cursor-pointer">${r.label}</button>`).join('')}
        </div>
        <div class="inline-flex rounded-md bg-[var(--surface-sunken)] p-0.5 gap-0.5 w-full">
          ${FOCUS_MODE_OPTIONS.map((opt: any) => `<button type="button" data-menu-focus="${opt.id}" title="${escHtml(opt.description)}" class="menu-focus-btn flex-1 px-1.5 py-1 rounded text-[10px] font-semibold transition-colors cursor-pointer ${fMode === opt.id ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)]'}">${escHtml(opt.label)}</button>`).join('')}
        </div>
        ${caps.canApplyAngleToRange ? `
          <button type="button" id="menuApplyAngleBtn" role="menuitem" class="w-full mt-1 px-2.5 py-1.5 rounded-md bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] font-semibold text-left transition-colors cursor-pointer">
            Apply Camera to Steps…
          </button>` : ''}
      </div>

      ${(caps.canMergeWithPrev && prevStep) || caps.showSubassemblySettings || caps.showMinifigSettings ? `<div class="my-1 border-t border-[var(--border)]"></div>` : ''}

      ${caps.canMergeWithPrev && prevStep ? `
        <button type="button" id="menuMergePrevBtn" role="menuitem" class="w-full px-2.5 py-2 rounded-lg hover:bg-[var(--surface-hover)] font-semibold text-left transition-colors cursor-pointer">
          Merge into Step ${prevStep.num}
        </button>` : ''}

      ${caps.showSubassemblySettings ? `
        <div class="px-2.5 py-1.5 space-y-1.5">
          <div class="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Subassembly</div>
          <div class="grid grid-cols-2 gap-1">
            <button type="button" id="menuSubCallout" class="py-1 px-2 rounded-md text-[11px] font-semibold cursor-pointer ${!ov.calloutAsPages ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}">Callout Box</button>
            <button type="button" id="menuSubPages" class="py-1 px-2 rounded-md text-[11px] font-semibold cursor-pointer ${ov.calloutAsPages ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}">Full Pages</button>
          </div>
          ${!ov.calloutAsPages ? `
            <div class="grid grid-cols-2 gap-1">
              <button type="button" id="menuSubHoriz" class="py-1 px-2 rounded-md text-[11px] font-semibold cursor-pointer ${ov.calloutDir !== 'vertical' ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}">Side-by-Side</button>
              <button type="button" id="menuSubVert" class="py-1 px-2 rounded-md text-[11px] font-semibold cursor-pointer ${ov.calloutDir === 'vertical' ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}">Stacked</button>
            </div>` : ''}
        </div>` : ''}

      ${caps.showMinifigSettings ? `
        <div class="px-2.5 py-1.5 space-y-1.5">
          <div class="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Minifigure Style</div>
          <div class="grid grid-cols-3 gap-1">
            ${MINIFIG_STYLE_OPTIONS.map((opt: any) => `<button type="button" data-menu-mf-style="${opt.id}" class="menu-mf-style-btn py-1 px-1 rounded-md text-[11px] font-semibold cursor-pointer ${curMfStyle === opt.id ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}">${escHtml(opt.label)}</button>`).join('')}
          </div>
          <label class="flex items-center justify-between gap-2 pt-1 cursor-pointer">
            <span class="text-[11px] font-medium text-[var(--muted-foreground)]">1:1 Height Card</span>
            <input id="menuMf1to1Chk" type="checkbox" ${state.showMinifig1to1 ? 'checked' : ''} class="w-4 h-4 accent-[var(--primary)] cursor-pointer" />
          </label>
        </div>` : ''}
    </div>`;

  // Wire menu actions
  const editSelNoteBtn: any = menuEl.querySelector('#menuEditSelectedNote');
  if (editSelNoteBtn && selectedNote) {
    editSelNoteBtn.onclick = () => openStepNoteDialog(step, selectedNote.id);
  }
  const pliDown: any = menuEl.querySelector('#menuPliDown');
  const pliUp: any = menuEl.querySelector('#menuPliUp');
  if (pliDown) pliDown.onclick = () => { pushUndo(); state.overrides[step.id] = { ...ov, pliScale: Math.max(0.6, Number(((ov.pliScale || 1) - 0.1).toFixed(2))) }; renderAll(); renderContextOverflowMenu(page); };
  if (pliUp) pliUp.onclick = () => { pushUndo(); state.overrides[step.id] = { ...ov, pliScale: Math.min(1.6, Number(((ov.pliScale || 1) + 0.1).toFixed(2))) }; renderAll(); renderContextOverflowMenu(page); };

  const pbBtn: any = menuEl.querySelector('#menuPageBreakBtn');
  if (pbBtn) pbBtn.onclick = () => { toggleStepPageBreak(step, { ch, followToggledStep: true }); setContextMenuOpen(false); };
  const clearPbBtn: any = menuEl.querySelector('#menuClearBreaksBtn');
  if (clearPbBtn) {
    clearPbBtn.onclick = () => {
      const anchorStepId = step.id;
      pushUndo();
      const cleared = clearAllStepPageBreaks(state.overrides);
      state.overrides = cleared.overrides;
      rebuildPages();
      const anchorIdx = findPageIndexForStep(state.pages, anchorStepId);
      if (anchorIdx >= 0) state.pageIdx = anchorIdx;
      state.selectedStepId = anchorStepId;
      setContextMenuOpen(false);
      renderAll({ skipRebuildPages: true });
      showToast('Cleared all page breaks.');
    };
  }
  const bagBtn: any = menuEl.querySelector('#menuBagBreakBtn');
  if (bagBtn) bagBtn.onclick = () => { toggleStepBagBreak(step, { ch, followToggledStep: true }); setContextMenuOpen(false); };
  const clearBagBtn: any = menuEl.querySelector('#menuClearBagBreaksBtn');
  if (clearBagBtn) {
    clearBagBtn.onclick = () => {
      const anchorStepId = step.id;
      pushUndo();
      const cleared = clearAllStepBagBreaks(state.overrides);
      state.overrides = cleared.overrides;
      rebuildPages();
      const anchorIdx = findPageIndexForStep(state.pages, anchorStepId);
      if (anchorIdx >= 0) state.pageIdx = anchorIdx;
      state.selectedStepId = anchorStepId;
      setContextMenuOpen(false);
      renderAll({ skipRebuildPages: true });
      const ovModal: any = document.getElementById('overviewModal');
      if (ovModal && !ovModal.classList.contains('hidden')) {
        renderOverviewModal();
      }
      showToast('Cleared all bag starts.');
    };
  }
  const insDivBtn: any = menuEl.querySelector('#menuInsertDividerBtn');
  if (insDivBtn) insDivBtn.onclick = () => { setContextMenuOpen(false); insertDividerAfterCurrentPage(page); };
  const gotoDivBtn: any = menuEl.querySelector('#menuGotoDividerBtn');
  if (gotoDivBtn) {
    gotoDivBtn.onclick = () => {
      setContextMenuOpen(false);
      const divIdx = state.pages.findIndex((p: any) => p.id === 'div_' + page.id);
      if (divIdx >= 0) {
        deps.setLastPageNavDirection(divIdx < state.pageIdx ? -1 : 1);
        state.pageIdx = divIdx;
        state.selectionKind = 'none';
        state.mode = 'pan';
        state.selectedPartIds.clear();
        resetZoom();
        renderAll({ pageNavigationOnly: true });
      }
    };
  }
  menuEl.querySelector('#menuAddNoteBtn')?.addEventListener('click', () => openStepNoteDialog(step, null));
  menuEl.querySelectorAll('.menu-edit-note-item').forEach((b: any) => {
    b.onclick = () => openStepNoteDialog(step, b.getAttribute('data-menu-edit-note'));
  });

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
    const nextOv: any = { ...cur, side: nextSide, az: nextAz, el: nextEl };
    if (patch.corner !== undefined) nextOv.corner = nextCorner;
    else if (matched) nextOv.corner = matched.id;
    else delete nextOv.corner;
    state.overrides[step.id] = nextOv;
    renderAll();
    renderContextOverflowMenu(page);
  };
  menuEl.querySelector('#menuCamTop')?.addEventListener('click', () => setCam({ side: 'top' }));
  menuEl.querySelector('#menuCamBot')?.addEventListener('click', () => setCam({ side: 'bottom' }));
  menuEl.querySelectorAll('.menu-rotate-btn').forEach((b: any) => {
    b.onclick = () => {
      const deltaDeg = Number(b.getAttribute('data-menu-rotate'));
      if (!Number.isFinite(deltaDeg)) return;
      const curCam = getStepCamera(step);
      setCam({ az: rotateCameraAzimuth(curCam.az, deltaDeg), el: curCam.el });
    };
  });
  menuEl.querySelectorAll('.menu-focus-btn').forEach((b: any) => {
    b.onclick = () => {
      pushUndo();
      state.overrides[step.id] = { ...(state.overrides[step.id] || {}), focusMode: b.getAttribute('data-menu-focus') };
      renderAll();
      renderContextOverflowMenu(page);
    };
  });
  menuEl.querySelector('#menuApplyAngleBtn')?.addEventListener('click', () => {
    setContextMenuOpen(false);
    openApplyAngleModal(step, ch);
  });
  menuEl.querySelector('#menuMergePrevBtn')?.addEventListener('click', () => {
    const idx = ch.steps.indexOf(step);
    if (idx <= 0) return;
    pushUndo();
    ch.steps[idx - 1].parts.push(...step.parts);
    ch.steps.splice(idx, 1);
    delete state.overrides[step.id];
    state.selectedStepId = ch.steps[idx - 1].id;
    state.selectedPartIds.clear();
    setContextMenuOpen(false);
    showToast(`Merged into Step ${ch.steps[idx - 1].num}.`);
    renderAll();
  });
  menuEl.querySelector('#menuSubCallout')?.addEventListener('click', () => { pushUndo(); state.overrides[step.id] = { ...ov, calloutAsPages: false }; renderAll(); renderContextOverflowMenu(page); });
  menuEl.querySelector('#menuSubPages')?.addEventListener('click', () => { pushUndo(); state.overrides[step.id] = { ...ov, calloutAsPages: true }; renderAll(); renderContextOverflowMenu(page); });
  menuEl.querySelector('#menuSubHoriz')?.addEventListener('click', () => { pushUndo(); state.overrides[step.id] = { ...ov, calloutDir: 'horizontal' }; renderAll(); renderContextOverflowMenu(page); });
  menuEl.querySelector('#menuSubVert')?.addEventListener('click', () => { pushUndo(); state.overrides[step.id] = { ...ov, calloutDir: 'vertical' }; renderAll(); renderContextOverflowMenu(page); });
  menuEl.querySelectorAll('.menu-mf-style-btn').forEach((b: any) => {
    b.onclick = () => { applyMinifigStyleChange(b.getAttribute('data-menu-mf-style'), step.id); renderContextOverflowMenu(page); };
  });
  const mf1to1Chk: any = menuEl.querySelector('#menuMf1to1Chk');
  if (mf1to1Chk) mf1to1Chk.onchange = (e: any) => patchActiveTheme({ showMinifig1to1: Boolean(e.target.checked) });
}

function renderContextOverlay(page: any) {
  renderSelectionBar(page);
  if (state.contextMenuOpen && page) {
    renderContextOverflowMenu(page);
  }

  const box: any = document.getElementById('contextOverlay');
  if (!box) return;
  box.innerHTML = '';
  box.classList.remove('is-orbit-dragging');

  // Bottom contextual bar is ONLY shown when 1+ parts are selected (for fast nudge/tilt/split)
  if (!page || page.kind !== 'steps' || state.selectionKind !== 'parts' || state.selectedPartIds.size === 0) {
    box.classList.add('hidden');
    return;
  }

  const active = getActiveStepObj();
  if (!active) { box.classList.add('hidden'); return; }
  const { ch, step } = active;
  const ov = state.overrides[step.id] || {};
  const selCount = state.selectedPartIds.size;
  const selectedPartIdsArr = Array.from<any>(state.selectedPartIds);
  const firstId = selectedPartIdsArr[0];
  const baseDefOffs = getBaseDefaultPartOffsets(step);
  const pOv = ov.partOffsets?.[firstId] || baseDefOffs?.[firstId] || { x: 0, y: 0, z: 0, tilt: 0, arrow: true };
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

  box.classList.remove('hidden');
  box.innerHTML = `
    <div class="pointer-events-auto studio-surface rounded-xl p-2.5 sm:p-3 w-full max-h-[40vh] overflow-y-auto space-y-2 text-xs">
      <div class="flex items-center justify-between gap-1.5 flex-wrap">
        <div class="flex items-center gap-1.5 flex-wrap">
          <div class="inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)]" title="Move Up / Down">
            <span class="px-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--success)]">Up/Dn</span>
            <button data-nudge="0,20,0" type="button" class="nudge-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--success)] flex items-center justify-center cursor-pointer" title="Lift Up 1 stud" aria-label="Lift Up">${icoArrUp}</button>
            <button data-nudge="0,-20,0" type="button" class="nudge-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--success)] flex items-center justify-center cursor-pointer" title="Lower 1 stud" aria-label="Lower">${icoArrDown}</button>
            ${studY !== 0 ? `<span class="px-1 font-mono text-[10px] font-bold">${studY > 0 ? `+${studY}` : studY}</span>` : ''}
          </div>
          <div class="inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)]" title="Move Left / Right">
            <span class="px-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--primary-ink)]">L/R</span>
            <button data-nudge="-20,0,0" type="button" class="nudge-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--primary-ink)] flex items-center justify-center cursor-pointer" title="Move Left 1 stud" aria-label="Left">${icoArrLeft}</button>
            <button data-nudge="20,0,0" type="button" class="nudge-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--primary-ink)] flex items-center justify-center cursor-pointer" title="Move Right 1 stud" aria-label="Right">${icoArrRight}</button>
            ${studX !== 0 ? `<span class="px-1 font-mono text-[10px] font-bold">${studX > 0 ? `+${studX}` : studX}</span>` : ''}
          </div>
          <div class="inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)]" title="Move Forward / Back">
            <span class="px-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--info)]">Depth</span>
            <button data-nudge="0,0,20" type="button" class="nudge-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--info)] flex items-center justify-center cursor-pointer" title="Move Forward 1 stud" aria-label="Forward">${icoArrFwd}</button>
            <button data-nudge="0,0,-20" type="button" class="nudge-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--info)] flex items-center justify-center cursor-pointer" title="Move Back 1 stud" aria-label="Back">${icoArrBack}</button>
            ${studZ !== 0 ? `<span class="px-1 font-mono text-[10px] font-bold">${studZ > 0 ? `+${studZ}` : studZ}</span>` : ''}
          </div>
          <div class="inline-flex items-center gap-1 p-0.5 rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)]" title="Tilt selected part">
            <span class="px-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Tilt</span>
            <button data-tilt="-15" type="button" class="tilt-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] flex items-center justify-center cursor-pointer" title="Tilt Left −15°" aria-label="Tilt Left">${icoTiltL}</button>
            <span class="font-mono text-[11px] font-bold min-w-[30px] text-center">${tiltDeg > 0 ? `+${tiltDeg}°` : `${tiltDeg}°`}</span>
            <button data-tilt="15" type="button" class="tilt-btn h-7 w-7 rounded-md bg-[var(--card)] hover:bg-[var(--surface-hover)] flex items-center justify-center cursor-pointer" title="Tilt Right +15°" aria-label="Tilt Right">${icoTiltR}</button>
          </div>
        </div>
        <button id="btnToggleArrow" type="button" class="px-2.5 py-1.5 rounded-md border text-xs font-semibold cursor-pointer ${pOv.arrow !== false ? 'bg-[var(--primary-soft)] border-[var(--primary)] text-[var(--primary-ink)]' : 'border-[var(--border)] bg-[var(--surface-sunken)]'}">Arrow ${pOv.arrow !== false ? 'On' : 'Off'}</button>
      </div>

      <div class="pt-2 border-t border-[var(--border)] flex items-center gap-1.5 flex-wrap">
        <button id="actNewBefore" type="button" class="px-2.5 py-1 rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] font-semibold cursor-pointer">New Step Before</button>
        <button id="actNewAfter" type="button" class="px-2.5 py-1 rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] font-semibold cursor-pointer">New Step After</button>
        <button id="actMoveStep" type="button" class="px-2.5 py-1 rounded-md bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] font-semibold cursor-pointer">Move to Step…</button>
        <button id="actMakeSub" type="button" class="px-2.5 py-1 rounded-md bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] font-semibold cursor-pointer">Make Submodel</button>
      </div>
      ${renderDestructiveNoticeHtml(moveStepNotice, { compact: true })}
    </div>`;

  const nudgeSelected = (dx: any, dy: any, dz: any, dtilt: any) => {
    pushUndo();
    const curOv = state.overrides[step.id] || {};
    const po = { ...(curOv.partOffsets || {}) };
    for (const id of state.selectedPartIds) {
      const cur = po[id] || baseDefOffs?.[id] || { x: 0, y: 0, z: 0, tilt: 0, arrow: true };
      po[id] = { x: cur.x + dx, y: cur.y + dy, z: cur.z + dz, tilt: cur.tilt + dtilt, arrow: cur.arrow };
    }
    state.overrides[step.id] = { ...curOv, partOffsets: po };
    renderAll();
  };
  box.querySelectorAll('.nudge-btn').forEach((b: any) => {
    b.onclick = () => { const [dx, dy, dz] = b.getAttribute('data-nudge').split(',').map(Number); nudgeSelected(dx, dy, dz, 0); };
  });
  box.querySelectorAll('.tilt-btn').forEach((b: any) => {
    b.onclick = () => nudgeSelected(0, 0, 0, Number(b.getAttribute('data-tilt')));
  });
  box.querySelector('#btnToggleArrow').onclick = () => {
    pushUndo();
    const curOv = state.overrides[step.id] || {};
    const po = { ...(curOv.partOffsets || {}) };
    const nextVal = pOv.arrow === false;
    for (const id of state.selectedPartIds) {
      const cur = po[id] || baseDefOffs?.[id] || { x: 0, y: 0, z: 0, tilt: 0, arrow: true };
      po[id] = { ...cur, arrow: nextVal };
    }
    state.overrides[step.id] = { ...curOv, partOffsets: po };
    renderAll();
  };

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
    state.selectionKind = 'none';
    state.mode = 'pan';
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
      </div>`;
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
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); finish(null); }
      else if (ev.key === 'Enter' && document.activeElement === inputEl) { ev.preventDefault(); ev.stopPropagation(); finish(inputEl.value); }
    };
    overlay.onclick = (ev: any) => { if (ev.target === overlay) finish(null); };
    if (cancelBtn) cancelBtn.onclick = () => finish(null);
    if (okBtn) okBtn.onclick = () => finish(inputEl ? inputEl.value : '');
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(overlay);
    if (inputEl) { inputEl.focus(); inputEl.select(); }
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
    state.selectionKind = 'none';
    state.mode = 'pan';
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
    state.selectionKind = 'none';
    state.mode = 'pan';
    showToast(`Created "${name}" callout on Step ${step.num}.`);
    renderAll();
  };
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

function toggleStepBagBreak(step: any, opts: any = {}) {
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
  const res = toggleStepBagBreakOverride(state.overrides, step.id);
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
  const movedToNewPage = res.bagBreak && prevSlotIdx > 0;
  const bagNum = state.manualBags?.bagStartByStepId?.get(step.id) ?? null;
  showToast(getStepBagBreakFeedbackMessage({
    stepLabel: getStepShortLabel(step, ch),
    isBagStart: res.bagBreak,
    bagNumber: bagNum,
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
    clearSelection,
    setContextMenuOpen,
    openNavHelpModal,
    closeNavHelpModal,
    openStepNoteDialog,
    closeStepNoteDialog,
    handleStepNoteDialogImageFile,
    commitStepNoteDialog,
    deleteStepNoteFromDialog,
    syncStepNoteDialogUI,
    getNoteDialogDraft: () => noteDialogDraft,
    openPageEditDialog,
    closePageEditDialog,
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
    toggleStepBagBreak,
    applyMinifigStyleChange,
    syncMinifigStyleButtonsUI,
    applyMinifigPlacementChange,
    syncMinifigPlacementButtonsUI,
  };
}
