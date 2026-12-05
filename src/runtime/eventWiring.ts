/* eslint-disable */
// Brick Instruction Works — Interactive WebGL Manual Studio Runtime
// Compiled & bundled locally by Vite for GitHub Pages and Neocities deployment.

import { buildFireworksSvg } from '../engine/fireworksSvg';
import { buildCalmCelebrationSvg } from '../engine/calloutCraft';
import { analyzeModelSubdivisions, SECTION_PREVIEW_PALETTE } from '../engine/subdivisionAnalyzer';
import { initPwaSupport } from './pwa';
import { captureDebugScreenshotBlob, downloadBlobAsFile } from './debugScreenshot';
import {
  buildImportWizardSummaryItems,
  getFreshImportWizardDefaults,
  getWizardSubpageVisibility,
} from '../engine/importWizard';
import {
  createDefaultAppSettings,
  formatDesktopGestureModifierLabel,
  normalizeAppSettings,
  resolveImportStartDefaults,
  saveAppSettings,
  shouldOpenImportWizard,
  updateDesktopGestureModifier,
} from '../engine/appSettings';
import {
  buildImportSettingsSnapshot,
  collectPagesForStepIds,
  createEmptyDebugReportLog,
  describePageObject,
  formatPageNumbers,
  formatStepNumbers,
} from '../engine/debugReport';
import { readStartupModelHint, writeStartupModelHint } from '../engine/startupLoading';
import { textureStore } from '../engine/textureStore';
import { analyzeMissingParts } from '../engine/missingParts';
import { collectLeafPartIdsFromChapters, hasComputedAutoPlacementOffsets } from '../engine/sessionCache';
import { formatMenuIconErrorBadge, getMenuIconErrorBadgeCount } from '../engine/diagnosticsBadge';
import { closeSideMenuOverlayState, toggleSideMenuState } from '../engine/sideMenuState';
import { detectDefaultPaperFormat, isSupportedLanguage, t } from '../i18n/index';
import {
  computePageLabelSwipeVisualOffset,
  computePageNavigationState,
  resolvePageLabelSwipeAction,
  resolvePageNavigationTarget,
  shouldLockPageLabelSwipe,
} from '../engine/pageNavigation';
import { MINIFIG_BUILD_CAMERA } from '../engine/minifigPose';
import { build1to1RulerCardSvg, collectStep1to1RulerRows, detectCoaxialPositionCallout, shouldShowCoaxialPositionCallout } from '../engine/lengthBadges';
import { computeAnimatedStepOffsets, filterAutoPartOffsets } from '../engine/placementArrows';
import { normalizeMinifigStepStyle } from '../engine/minifigSteps';
import {
  MINIFIG_PREVIEW_COLOR,
  normalizeMinifigPlacementMode,
  resolveMinifigPreviewAssignments,
} from '../engine/minifigPlacement';
import { analyzePageBreakChangesOnRegeneration, clearAllStepPageBreaks, remapPageBreaksAfterRegeneration } from '../engine/pageBreaks';
import { createDefaultPageLayoutSpec, describePageLayoutSpec, DEFAULT_PAGE_NUMBER_POSITION, normalizeLayoutGroups, normalizePageLayoutSpec, normalizePageNumberPosition, withDerivedStepsPerPage } from '../engine/pageLayout';
import { applyExtraPagesConfig, canOpenExtraPageSettings, getExtraPageSettingsAction, pickExtraPagesConfig } from '../engine/extraPages';
import { MAX_BOM_GRID_TRACKS, MAX_BOM_TABLE_ROWS, MIN_BOM_GRID_TRACKS, MIN_BOM_TABLE_ROWS, getEnabledBomFields, normalizeBomConfig } from '../engine/partsList';
import { applyCameraAngleToStepSelection, clearStepCameraOverride, resolveStepToolbarCapabilities, rotateCameraAzimuth } from '../engine/stepToolbar';
import {
  findCanonicalCornerForAzimuth,
  resolveCanonicalHeroSnapTargets,
  resolveCanonicalStepSnapTargets,
  stepCanonicalAzimuth,
} from '../engine/cameraSnap';
import { computePdfPagePixelDimensions } from '../engine/stepRenderResolution';
import { getCloseModelConfirmDialog, getDeleteThemeConfirmDialog, getLibraryClearSavedConfirmDialog, getStepGenerationDestructiveNotice, getStepRegenerationPageBreakDialog } from '../engine/destructiveActions';
import { SHORTCUT_ACTION_MAP, SHORTCUT_CATEGORIES, countCustomizedShortcuts, eventToCanonicalCombo, filterShortcutActions, findShortcutConflict, formatShortcutCombo, formatShortcutTooltip, getEffectiveShortcut, getResetAllShortcutsNotice, isEditableEventTarget, isInteractiveActivationTarget, isShortcutCustomized, resetAllShortcutOverrides, resetShortcutOverride, resolveShortcutActionForEvent, saveShortcutOverridesToStorage, setShortcutOverride, validateRecordedCombo } from '../engine/keyboardShortcuts';
import {
  DEFAULT_EDITOR_URL,
  buildInteractiveHtmlFilename,
  encodeTypedArrayBase64,
  generateInteractiveHtmlDocument,
  getIosHtmlExportWarningDialog,
  isIosDevice,
  type InteractiveStepScene,
} from '../export/interactiveHtmlExporter';
import {
  applyPlayFeaturePoseToParts,
  collectPlayFeatureModelInputs,
  detectPlayFeaturePanels,
} from '../engine/playFeatures';
import { BUILT_IN_THEME_IDS, MAX_PLI_SCALE, MIN_PLI_SCALE, PLI_SCALE_STEP, THEME_FONT_CATEGORIES, applyThemeBackgroundToElement, applyThemeFontsToElement, collectReferencedCustomFonts, getAllThemeFontOptions, getAllThemes, getCustomUploadedFonts, getThemeFontOption, getThemeFontStack, getThemeStyleOptions, hydrateCustomUploadedFonts, mergeImportedThemes, normalizeCustomTheme, orderThemesByRecent, parseImportedThemeFileWithFonts, parseUploadedFontFile, resolveThemeById, sanitizePliScale, sanitizeThemeFontId, saveThemeRecentsToStorage, serializeThemeExport, getStepDividerLineColor, isDarkHexColor, sanitizeLineWeight, sanitizePlacementArrowStyle, sanitizeProgressBarSpan, sanitizeStepBorderStyle, sanitizeStepLightingMode, toHexColor, touchThemeRecent, unregisterCustomUploadedFont } from '../themes/customThemes';
import { createInitialThemeEditorSession, getStylePanelPresentation, type ThemeEditorOrigin } from '../themes/themeEditorState';
import { listRecentProjects, loadRecentProject, removeRecentProject, resolveProjectIdForImport } from '../storage/recentProjects';
import { PROJECT_FILE_EXT, THEME_FILE_EXT, assertProjectFileName, buildProjectFileName, buildThemeFileName, isProjectFileName, parseStudioProjectJson } from '../storage/fileFormats';
import { BACK_COVER_CREDIT, PROGRAM_URL, clampCoverElevation, createDefaultBackMeta, createDefaultCompleteMeta, createDefaultCoverMeta, isHeroCameraCustomized, normalizeBackMeta, normalizeCompleteMeta, normalizeCoverMeta } from '../cover/coverLayout';
import {
  buildLDrawMpd,
  buildLDrawMpdFilename,
  buildStudioIoArchive,
  buildStudioIoFilename,
} from '../export/ldrawStudioExporter';
import { getAllStarterPackPartIds, isOnlineOnlyItem, parsePartIdListInput } from '../engine/bricksLibrary';
import { formatStepRangeSpans, getAbsStepNum, getChapterAbsRange, getSectionAbsRange, stepSetToRangeSpans } from '../engine/stepNumbering';
import { clearStepRangeSelection, setStepRangeSelectionSpan } from '../engine/stepRangeSelection';
import {
  analyzeSelectedStepEdits,
  computeEditedStepPolicyOptions,
  getPartialRegenDestructiveNotice,
  remapLayoutGroupsAfterPartialRegen,
  resolveEffectiveRegenerationSpans,
  type EditedStepPolicy,
} from '../engine/partialStepRegeneration';
import {
  normalizeStepGenMethod,
  normalizeStepGenPacing,
  type StepGenMethod,
  type StepGenPacing,
} from '../engine/dynamicStepSizer';
import { DEFAULT_WORDLESS_MODE, getWordlessSurfaceDefaults, resolvePageNumberFormatForMode } from '../engine/wordlessMode';
import { COLORS, getPartIdFallbacks, normId, resolveColorInfo } from './catalog';
import { R_ID, xformNorm, xformPt } from './math3d';
import { WebGLBrickEngine } from './webglEngine';


export function createEventWiring(deps: Record<string, any>) {
  const {
    LIB_PAGE_BATCH_SIZE,
    LIB_STORE,
    PAPER_FORMATS,
    adoptLegacyStyleOptions,
    appendLibBrowseBatch,
    applyActiveThemeStyleToState,
    applyAngleState,
    applyAppAppearance,
    applyAppLanguage,
    applyDestructiveNoticeToEl,
    applyHistorySnap,
    applyLibColorFilter,
    applyMinifigStyleChange,
    applyMinifigPlacementChange,
    applyWordlessMode,
    assignAutoPlacementOffsets,
    autoFetchMissingPartsForIds,
    buildBiwProjectPayload,
    buildManualFromParsed,
    buildSyntheticParsedFromModel,
    regenerateModelStepsSubset,
    buildMeshBuffers,
    captureHistorySnap,
    clearMinifigDiagramCaches,
    closeApplyAngleModal,
    closeBomSetupModal,
    closeBricksLibraryModal,
    closeConfirmActionDialog,
    closeLayoutGroupEditor,
    closeLibPartPreview,
    closeOverviewModal,
    closePageSetupModal,
    compileEmbeddedDat,
    compositePartDefs,
    computeModelDiagnostics,
    computeWorldBox,
    computeWorldSubBoxes,
    coverHeroCache,
    currentSlotRenderInfo,
    dbClearStore,
    dbDelete,
    dbPut,
    deviceGpuBudget,
    dismissErrorBanner,
    drawLibPreviewCanvas,
    embeddedDatCompiled,
    embeddedDatRaw,
    embeddedDatTitles,
    ensureBrickSeparatorPartsLoaded,
    ensureOnlinePartsCatalog,
    ensureParsedModelHydrated,
    escHtml,
    extractIoArchive,
    fetchMissingPartsOnline,
    fetchPartsOnline,
    forkThemeIntoCustom,
    formatPhysicalDims,
    getActivePageLayoutAspect,
    getActivePagePhysicalInches,
    getActiveStepObj,
    getActiveTheme,
    getAllParts,
    getAllSteps,
    getBaseDefaultPartOffsets,
    getCurrentManualEditsSummary,
    getDisplayPartIdForPart,
    getEditedTheme,
    getEffectiveBomConfig,
    getEffectiveMinifigStyle,
    getEffectivePartOffsets,
    getEffectivePreviewColorForPart,
    getEffectiveStepCue,
    getHumanPartName,
    getLastGeneratedPdf,
    getLibrarySnapshot,
    getMinifigThumb,
    getPdfPaperPts,
    getActualSizeGuide,
    attach1to1Ruler3dImages,
    getPliThumb,
    getPliThumbInfo,
    getPreviousPartsForStep,
    getRenderNewPartsForStep,
    getRotationCueLabel,
    getSideMenuLayout,
    getStepCamera,
    getSubmodelThumb,
    hasKnownShape,
    hideOperationLoadingOverlay,
    hidePageBreakHelpTooltip,
    importBricksLibraryFiles,
    importWizardState,
    invalidateLibraryRenderCaches,
    isBomSetupModalOpen,
    isBricksLibraryModalOpen,
    isCompactMemoryViewport,
    isConfirmActionDialogOpen,
    isEditingSettingsTheme,
    isMacShortcutsPlatform,
    isOverviewModalOpen,
    isPageBreakHelpTooltipOpen,
    layoutGroupEditorState,
    libStorage,
    libThumbCache,
    libUiState,
    loadPartsFromLibraryForIds,
    lookupExactRawDat,
    movedToAliases,
    notFoundDatCache,
    clearSelection,
    closeNavHelpModal,
    closePageEditDialog,
    closeStepNoteDialog,
    commitStepNoteDialog,
    deleteStepNoteFromDialog,
    getNoteDialogDraft,
    handleStepNoteDialogImageFile,
    openBomSetupModal,
    openBricksLibraryModal,
    openChoiceActionDialog,
    openConfirmActionDialog,
    openErrorsModal,
    openLayoutGroupEditor,
    openNavHelpModal,
    openPageEditDialog,
    openPageSetupModal,
    toggleContextMenu,
    closeContextMenuOverlay,
    syncContextMenuLayout,
    isContextMenuOverlayOpen,
    syncStepNoteDialogUI,
    overviewRangeState,
    overviewThumbCache,
    pageBreakHelpState,
    pageRenderer,
    parseImportedModel,
    patchActiveTheme,
    patchBomConfig,
    patchEditedTheme,
    persistCustomThemes,
    persistCustomUploadedFonts,
    persistInternalBiwProject,
    pliThumbCache,
    positionLibColorFilterPopover,
    positionLibColorPopover,
    prepareSubdivisionData,
    pushUndo,
    readGroupEditorStepSpans,
    rebuildPages,
    releaseBackgroundMemoryForStepGen,
    renderAll,
    renderBomSetupPreview,
    renderBricksLibraryModal,
    renderGroupGridPreviewUI,
    renderLibBrowseTab,
    renderLibColorFilterControls,
    renderLibColorSwatches,
    renderOverviewModal,
    renderPageToJpegBytes,
    renderSnapshot,
    resetZoom,
    resolvePart,
    resolveStepInlineCallout,
    restoreEmbeddedModelAssets,
    restoreLastSessionOnStart,
    runPdfExport,
    scheduleHidePageBreakHelpTooltip,
    scheduleSaveSessionPrefs,
    scrollOverviewListTo,
    selectTheme,
    setLibColorFilterOpen,
    setLibColorPickerOpen,
    setZoom,
    shareOrDownloadCustomFile,
    shortcutUiState,
    shouldSkipColorCamoOffsets,
    showImportErrorBanner,
    showOperationLoadingOverlay,
    showPageBreakHelpTooltip,
    showStartupLoadingScreen,
    showToast,
    snapshotCanvas,
    snapshotEngine,
    state,
    stopOverviewThumbQueue,
    submodelThumbCache,
    syncAppUrlHash,
    syncApplyAngleRangeUI,
    syncArrowStyleUI,
    syncFadeVisibilityPreview,
    syncGroupEditorSlotSizesUI,
    syncGroupRangeHintUI,
    syncHighlightWeightUI,
    syncLegacyLayoutFlag,
    syncMenuControls,
    syncMinifigStyleButtonsUI,
    syncMinifigPlacementButtonsUI,
    syncModePillButtons,
    syncOutlineWeightUI,
    syncOverviewRangeSelectionDOM,
    syncOverviewScrollButtons,
    syncProgressBarUI,
    syncStepBorderStyleUI,
    syncDebugDiffBaseline,
    flushDebugModificationCheck,
    recordDebugEvent,
    buildDebugReportPayload,
    syncStepLightingUI,
    toggleStepPageBreak,
    updateLibraryStatusUI,
    userLibRaw,
    userLibTitles,
    yieldToBrowserPaint,
  } = deps;
// 13. EVENT WIRING & FILE IMPORT / EXPORT
// =========================================================================
function isMenuOpen() {
  return getSideMenuLayout().isOverlay;
}

function getMenuToggleTooltipLabel(layout: any) {
  const base = layout.isExpanded
    ? (layout.isDesktop ? 'Collapse menu' : 'Close menu')
    : 'Open menu';
  return {
    base,
    title: formatShortcutTooltip(base, getEffectiveShortcut('toggleMenu', deps.getShortcutOverrides()), isMacShortcutsPlatform),
  };
}

function syncSideMenuLayout({ animate = false }: any = {}) {
  const layout = getSideMenuLayout();
  const headerBarEl: any = document.getElementById('menuHeaderBar');
  const drawerEl: any = document.getElementById('menuDrawer');
  const panelEl: any = document.getElementById('menuDrawerPanel');
  const backdropEl: any = document.getElementById('menuBackdrop');
  const workspaceEl: any = document.getElementById('workspaceArea');
  const toggleBtnEl: any = document.getElementById('btnOpenMenu');
  const brandChipEl: any = document.getElementById('desktopModelChip');
  const desktopSepEl: any = document.getElementById('desktopModelSep');
  const desktopNameEl: any = document.getElementById('desktopModelName');
  const menuDotEl: any = document.getElementById('menuBtnErrorBadge');

  if (headerBarEl) {
    headerBarEl.dataset.hasModel = state.model ? 'true' : 'false';
    headerBarEl.dataset.overlay = layout.isOverlay ? 'true' : 'false';
  }
  if (drawerEl) {
    drawerEl.dataset.expanded = layout.isExpanded ? 'true' : 'false';
    drawerEl.dataset.mode = layout.mode;
    drawerEl.dataset.compact = layout.isCompactPill ? 'true' : 'false';
    drawerEl.dataset.hasModel = state.model ? 'true' : 'false';
    drawerEl.dataset.animated = animate ? 'true' : 'false';
    drawerEl.classList.toggle('hidden', !layout.isExpanded);
  }
  if (panelEl) {
    panelEl.classList.toggle('hidden', !layout.isExpanded);
  }
  if (backdropEl) {
    backdropEl.classList.toggle('hidden', !layout.showBackdrop);
  }
  if (workspaceEl) {
    workspaceEl.dataset.menuDocked = layout.isDocked ? 'true' : 'false';
  }
  if (toggleBtnEl) {
    const { base, title } = getMenuToggleTooltipLabel(layout);
    toggleBtnEl.setAttribute('aria-expanded', layout.isExpanded ? 'true' : 'false');
    toggleBtnEl.setAttribute('aria-label', base);
    toggleBtnEl.title = title;
    toggleBtnEl.classList.toggle('style-chip-open', layout.isExpanded);
  }
  if (brandChipEl) {
    brandChipEl.classList.toggle('hidden', !layout.showBrandTitleInHeader);
    brandChipEl.classList.toggle('inline-flex', layout.showBrandTitleInHeader);
  }
  if (desktopSepEl) {
    desktopSepEl.classList.toggle('hidden', !layout.showModelNameInHeader);
  }
  if (desktopNameEl) {
    desktopNameEl.classList.toggle('hidden', !layout.showModelNameInHeader);
  }
  if (menuDotEl) {
    const diags = Array.isArray(state.diagnostics) ? state.diagnostics : [];
    const seen = state.seenDiagnosticKeys instanceof Set ? state.seenDiagnosticKeys : new Set<any>();
    const badgeCount = getMenuIconErrorBadgeCount(diags, seen);
    menuDotEl.textContent = formatMenuIconErrorBadge(badgeCount);
    menuDotEl.classList.toggle('hidden', !(badgeCount > 0 && layout.showMenuButtonErrorBadge));
  }
  if (layout.isExpanded) {
    updateMenuPopoverTail();
  }
  return layout;
}

function applySideMenuTransition(nextState: any, { animate = true }: any = {}) {
  const prevInset = getSideMenuLayout().workspaceLeftInsetPx;
  const prevWsWidth = deps.getWorkspaceViewportSize ? deps.getWorkspaceViewportSize().width : prevInset;
  deps.setSideMenuState(nextState);
  const nextLayout = syncSideMenuLayout({ animate });
  if (!nextLayout.isExpanded) {
    stopShortcutRecording();
  }
  if (nextLayout.isOverlay) {
    setStylePopoverOpen(false);
    closeExportModal({ syncHash: false });
  }
  if (nextLayout.isExpanded) {
    syncMenuControls();
    void ensureOnlinePartsCatalog();
  }
  const nextWsWidth = deps.getWorkspaceViewportSize ? deps.getWorkspaceViewportSize().width : nextLayout.workspaceLeftInsetPx;
  if (prevWsWidth !== nextWsWidth && state.model) {
    renderAll();
  }
  if (prevInset !== nextLayout.workspaceLeftInsetPx) {
    updateStylePopoverTail();
    updateExportPopoverTail();
    updateContextOverflowPopoverTail();
  }
  return nextLayout;
}

function closeMenu() {
  applySideMenuTransition(closeSideMenuOverlayState(deps.getSideMenuState(), window.innerWidth), { animate: false });
}
function toggleMenu() {
  applySideMenuTransition(toggleSideMenuState(deps.getSideMenuState(), window.innerWidth), { animate: true });
  if (deps.getAppSettings().lastDesktopSideMenuExpanded !== deps.getSideMenuState().desktopExpanded) {
    deps.setAppSettings({ ...deps.getAppSettings(), lastDesktopSideMenuExpanded: deps.getSideMenuState().desktopExpanded });
    saveAppSettings(deps.getAppSettings());
  }
}

(document.getElementById('btnOpenMenu') as any).onclick = toggleMenu;
const menuBackdropEl: any = document.getElementById('menuBackdrop');
if (menuBackdropEl) menuBackdropEl.onclick = closeMenu;

const stylePopEl: any = document.getElementById('stylePopover');
const btnStylePopEl: any = document.getElementById('btnStylePop');
const menuStyleBtnEl: any = document.getElementById('menuStyleBtn');
const exportPopEl: any = document.getElementById('exportModal');
const btnHeaderExportEl: any = document.getElementById('btnHeaderExport');
const menuPrintBtnEl: any = document.getElementById('menuPrintBtn');

function updateAnchoredPopoverTail(popEl: HTMLElement | null, btnEl: HTMLElement | null, align: 'left' | 'right') {
  if (!popEl || !btnEl || popEl.classList.contains('hidden')) return;
  const btnRect = btnEl.getBoundingClientRect();
  const popRect = popEl.getBoundingClientRect();
  if (btnRect.width <= 0 || popRect.width <= 0) return;
  const btnCenterX = btnRect.left + btnRect.width / 2;
  if (align === 'left') {
    const tailLeft = Math.max(20, Math.min(popRect.width - 20, btnCenterX - popRect.left));
    popEl.style.setProperty('--popover-tail-left', `${tailLeft.toFixed(1)}px`);
  } else {
    const tailRight = Math.max(20, Math.min(popRect.width - 20, popRect.right - btnCenterX));
    popEl.style.setProperty('--popover-tail-right', `${tailRight.toFixed(1)}px`);
  }
}

function updateStylePopoverTail() {
  updateAnchoredPopoverTail(stylePopEl, btnStylePopEl, 'right');
}

function updateExportPopoverTail() {
  updateAnchoredPopoverTail(exportPopEl, btnHeaderExportEl, 'right');
}

function updateMenuPopoverTail() {
  updateAnchoredPopoverTail(
    document.getElementById('menuDrawer'),
    document.getElementById('btnOpenMenu'),
    'left',
  );
}

function updateContextOverflowPopoverTail() {
  updateAnchoredPopoverTail(
    document.getElementById('contextOverflowMenu'),
    document.getElementById('btnContextMenu'),
    'right',
  );
}

function isStyleWizardActive(): boolean {
  return Boolean(importWizardState.active && importWizardState.subpage === 'style');
}

function syncStylePanelChrome() {
  const isWizardStyle = isStyleWizardActive();
  const pres = getStylePanelPresentation(deps.getThemeEditorSession(), isWizardStyle);
  const editedTheme = getEditedTheme();
  const activeTheme = getActiveTheme();

  if (stylePopEl) {
    stylePopEl.classList.toggle('style-popover-wizard-mode', isWizardStyle);
    stylePopEl.classList.toggle('style-popover-modal-mode', pres.isModal);
  }

  document.getElementById('styleSelectorView')?.classList.toggle('hidden', !pres.showSelectorView);
  document.getElementById('styleEditorView')?.classList.toggle('hidden', !pres.showEditorView);

  const backBtn: any = document.getElementById('btnStyleBack');
  if (backBtn) {
    backBtn.classList.toggle('hidden', !pres.showBackButton);
    backBtn.setAttribute('aria-label', pres.backAriaLabel);
    backBtn.setAttribute('title', pres.backAriaLabel);
  }
  document.getElementById('styleHeaderIcon')?.classList.toggle('hidden', !pres.showHeaderIcon);

  const titleEl: any = document.getElementById('styleHeaderTitle');
  if (titleEl) {
    titleEl.textContent = pres.headerTitle;
    titleEl.classList.toggle('hidden', pres.showEditorView);
  }

  const nameInputEl: any = document.getElementById('themeNameInput');
  if (nameInputEl) {
    nameInputEl.classList.toggle('hidden', !pres.showEditorView);
    if (pres.showEditorView && document.activeElement !== nameInputEl && nameInputEl.value !== editedTheme.name) {
      nameInputEl.value = editedTheme.name;
    }
  }

  const selHdrActs: any = document.getElementById('styleSelectorHeaderActions');
  if (selHdrActs) {
    selHdrActs.classList.toggle('hidden', !pres.showSelectorView);
    selHdrActs.classList.toggle('flex', pres.showSelectorView);
  }
  const edHdrActs: any = document.getElementById('styleEditorHeaderActions');
  if (edHdrActs) {
    edHdrActs.classList.toggle('hidden', !pres.showEditorView);
    edHdrActs.classList.toggle('flex', pres.showEditorView);
  }
  document.getElementById('btnToggleAllStyleSections')?.classList.toggle('hidden', !pres.showCollapseAll);

  const closeBtn: any = document.getElementById('btnCloseStyleWizard');
  if (closeBtn) {
    closeBtn.classList.toggle('hidden', !pres.showModalClose);
    closeBtn.setAttribute('aria-label', pres.backAriaLabel);
  }

  document.getElementById('styleWizardFooter')?.classList.toggle('hidden', !pres.showModalFooter);
  document.getElementById('btnCancelStyleWizard')?.classList.toggle('hidden', !pres.showModalCancel);
  const doneBtn: any = document.getElementById('btnDoneStyleWizard');
  if (doneBtn) doneBtn.textContent = pres.footerButtonLabel;

  const editActiveLabel: any = document.getElementById('btnEditActiveThemeLabel');
  if (editActiveLabel) editActiveLabel.textContent = `Edit "${activeTheme.name}"`;

  const canOpenBom = pres.showBomLink && canOpenExtraPageSettings(state, 'bom', Boolean(state.model));
  document.getElementById('styleBomSection')?.classList.toggle('hidden', !canOpenBom);
  const styleBomBtn: any = document.getElementById('btnStyleOpenBomSetup');
  if (styleBomBtn) styleBomBtn.disabled = !canOpenBom;
}

let styleModalSnapshot: any = null;

function captureStyleModalSnapshot() {
  return {
    themeId: state.themeId,
    customThemes: JSON.parse(JSON.stringify(deps.getCustomThemes() || [])),
    themeRecents: [...(deps.getThemeRecents() || [])],
    appSettings: JSON.parse(JSON.stringify(deps.getAppSettings())),
  };
}

function restoreStyleModalSnapshot(snap: any, { renderLive = false }: { renderLive?: boolean } = {}) {
  if (!snap) return;
  deps.setCustomThemes(snap.customThemes || []);
  persistCustomThemes();
  if (Array.isArray(snap.themeRecents)) {
    deps.setThemeRecents(snap.themeRecents);
    saveThemeRecentsToStorage(snap.themeRecents);
  }
  if (snap.appSettings) {
    persistAndSyncAppSettings(snap.appSettings);
  }
  state.themeId = snap.themeId;
  applyActiveThemeStyleToState();
  overviewThumbCache.bumpEpoch();
  if (renderLive && state.model && !importWizardState.active) {
    renderAll();
  } else {
    syncMenuControls();
  }
}

function setStylePopoverOpen(
  open: boolean,
  opts: {
    view?: 'selector' | 'editor';
    origin?: ThemeEditorOrigin | null;
    targetThemeId?: string | null;
    commit?: boolean;
  } = {},
) {
  if (!stylePopEl || !btnStylePopEl) return;
  closeThemeCardContextMenu();
  closeAllSwipedThemeCards();
  if (!open) {
    const prevOrigin = deps.getThemeEditorSession().origin;
    const wasWizardStyle = isStyleWizardActive();
    const shouldRevert = Boolean(styleModalSnapshot) && opts.commit !== true;
    const snapToRestore = shouldRevert ? styleModalSnapshot : null;
    styleModalSnapshot = null;
    deps.setThemeEditorSession(createInitialThemeEditorSession());
    stylePopEl.classList.remove('style-popover-wizard-mode', 'style-popover-modal-mode');
    stylePopEl.classList.add('hidden');
    btnStylePopEl.classList.remove('style-chip-open');
    btnStylePopEl.setAttribute('aria-expanded', 'false');
    menuStyleBtnEl?.setAttribute('aria-expanded', 'false');
    closeThemeFontPicker();
    frozenStyleThemeOrderIds = null;
    if (snapToRestore) {
      restoreStyleModalSnapshot(snapToRestore, { renderLive: !wasWizardStyle });
    }
    if (wasWizardStyle) {
      returnToImportWizard();
    } else if (prevOrigin === 'bom-setup') {
      openBomSetupModal();
    } else if (prevOrigin === 'settings') {
      openSettingsModal();
    }
    return;
  }

  deps.setThemeEditorSession({
    view: opts.view || 'selector',
    origin: opts.origin ?? null,
    targetThemeId: opts.targetThemeId ?? null,
  });
  if (deps.getThemeEditorSession().view === 'selector') {
    frozenStyleThemeOrderIds = snapshotThemeOrderIds(state.themeId);
  }
  const isWizardStyle = isStyleWizardActive();
  const pres = getStylePanelPresentation(deps.getThemeEditorSession(), isWizardStyle);
  if (pres.isModal && !styleModalSnapshot) {
    styleModalSnapshot = captureStyleModalSnapshot();
  } else if (!pres.isModal) {
    styleModalSnapshot = null;
  }
  closeExportModal({ syncHash: false });
  stylePopEl.classList.remove('hidden');
  btnStylePopEl.classList.toggle('style-chip-open', !pres.isModal);
  btnStylePopEl.setAttribute('aria-expanded', !pres.isModal ? 'true' : 'false');
  menuStyleBtnEl?.setAttribute('aria-expanded', !pres.isModal ? 'true' : 'false');
  syncMenuControls();
  syncStylePanelChrome();
  syncStylePanel();
  syncStyleSectionsToggleAllUI();
  if (!pres.isModal) updateStylePopoverTail();
}

function openThemeEditor(opts: {
  origin: ThemeEditorOrigin;
  themeId?: string | null;
  section?: string | null;
}) {
  setStylePopoverOpen(true, {
    view: 'editor',
    origin: opts.origin,
    targetThemeId: opts.origin === 'settings' ? (opts.themeId || deps.getAppSettings().customDefaults.themeId || 'blue') : null,
  });
  requestAnimationFrame(() => {
    const scrollEl: any = document.getElementById('stylePopoverScroll');
    if (!scrollEl) return;
    if (opts.section === 'rendering') {
      const target: any = document.getElementById('styleStepDisplaySection');
      if (target) {
        if (target instanceof HTMLDetailsElement) target.open = true;
        target.scrollIntoView({ block: 'start', behavior: 'smooth' });
        return;
      }
    }
    scrollEl.scrollTop = 0;
  });
}

function handleStyleBackAction() {
  if (
    deps.getThemeEditorSession().view === 'editor' &&
    (deps.getThemeEditorSession().origin === 'style-selector' || deps.getThemeEditorSession().origin === 'wizard-selector')
  ) {
    const nameEl: any = document.getElementById('themeNameInput');
    if (nameEl && document.activeElement === nameEl) nameEl.blur();
    closeThemeFontPicker();
    deps.setThemeEditorSession(createInitialThemeEditorSession());
    frozenStyleThemeOrderIds = snapshotThemeOrderIds(state.themeId);
    syncStylePanelChrome();
    syncStylePanel();
    if (!isStyleWizardActive()) updateStylePopoverTail();
    return;
  }
  setStylePopoverOpen(false, { commit: false });
}

btnStylePopEl.onclick = () => {
  setStylePopoverOpen(stylePopEl.classList.contains('hidden'));
};
if (menuStyleBtnEl) {
  menuStyleBtnEl.onclick = () => {
    const shouldOpen = Boolean(stylePopEl && stylePopEl.classList.contains('hidden'));
    closeMenu();
    setStylePopoverOpen(shouldOpen);
  };
}
const btnStyleBackEl: any = document.getElementById('btnStyleBack');
if (btnStyleBackEl) btnStyleBackEl.onclick = () => handleStyleBackAction();
const btnCloseStyleWizardEl: any = document.getElementById('btnCloseStyleWizard');
if (btnCloseStyleWizardEl) btnCloseStyleWizardEl.onclick = () => setStylePopoverOpen(false, { commit: false });
const btnCancelStyleWizardEl: any = document.getElementById('btnCancelStyleWizard');
if (btnCancelStyleWizardEl) btnCancelStyleWizardEl.onclick = () => setStylePopoverOpen(false, { commit: false });
const btnDoneStyleWizardEl: any = document.getElementById('btnDoneStyleWizard');
if (btnDoneStyleWizardEl) btnDoneStyleWizardEl.onclick = () => setStylePopoverOpen(false, { commit: true });
const btnEditActiveThemeEl: any = document.getElementById('btnEditActiveTheme');
if (btnEditActiveThemeEl) {
  btnEditActiveThemeEl.onclick = () => {
    openThemeEditor({ origin: isStyleWizardActive() ? 'wizard-selector' : 'style-selector' });
  };
}
if (stylePopEl) {
  stylePopEl.addEventListener('click', (e: any) => {
    if (e.target === stylePopEl && getStylePanelPresentation(deps.getThemeEditorSession(), isStyleWizardActive()).isModal) {
      setStylePopoverOpen(false, { commit: false });
    }
  });
}

function getStyleCollapsibleSections(): HTMLDetailsElement[] {
  return Array.from(document.querySelectorAll<HTMLDetailsElement>('#styleEditorView details.style-section'));
}

function syncStyleSectionsToggleAllUI() {
  const sections = getStyleCollapsibleSections();
  if (!sections.length) return;
  const anyOpen = sections.some((s: any) => s.open);
  const labelText = anyOpen ? 'Collapse All' : 'Expand All';
  const titleText = anyOpen ? 'Collapse all sections' : 'Expand all sections';
  const iconPath = anyOpen
    ? '<path d="m7 20 5-5 5 5"/><path d="m7 4 5 5 5-5"/>'
    : '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>';
  document.querySelectorAll('.btn-toggle-all-style-sections').forEach((btn: any) => {
    btn.setAttribute('data-action', anyOpen ? 'collapse' : 'expand');
    btn.setAttribute('title', titleText);
    btn.setAttribute('aria-label', titleText);
    const lbl: any = btn.querySelector('.toggle-all-style-sections-label');
    if (lbl) lbl.textContent = labelText;
    const svg: any = btn.querySelector('.toggle-all-style-sections-icon');
    if (svg) svg.innerHTML = iconPath;
  });
}

document.querySelectorAll('.btn-toggle-all-style-sections').forEach((btn: any) => {
  btn.addEventListener('click', () => {
    const sections = getStyleCollapsibleSections();
    const shouldOpen = !sections.some((s: any) => s.open);
    sections.forEach((s: any) => { s.open = shouldOpen; });
    syncStyleSectionsToggleAllUI();
  });
});

getStyleCollapsibleSections().forEach((s: any) => {
  s.addEventListener('toggle', syncStyleSectionsToggleAllUI);
});
syncStyleSectionsToggleAllUI();

document.addEventListener('pointerdown', (e: any) => {
  if (!stylePopEl || stylePopEl.classList.contains('hidden')) return;
  if (getStylePanelPresentation(deps.getThemeEditorSession(), isStyleWizardActive()).isModal) return;
  const t = e.target;
  if (t instanceof Node && (stylePopEl.contains(t) || (btnStylePopEl && btnStylePopEl.contains(t)) || (menuStyleBtnEl && menuStyleBtnEl.contains(t)))) return;
  pageRenderer.setSuppressedBlankResetEvent(e);
  setStylePopoverOpen(false);
}, true);

document.addEventListener('pointerdown', (e: any) => {
  if (!exportPopEl || exportPopEl.classList.contains('hidden')) return;
  if (isPrintPrepActive) return;
  const t = e.target;
  if (t instanceof Node && (exportPopEl.contains(t) || (btnHeaderExportEl && btnHeaderExportEl.contains(t)) || (menuPrintBtnEl && menuPrintBtnEl.contains(t)))) return;
  pageRenderer.setSuppressedBlankResetEvent(e);
  closeExportModal();
}, true);

/* ------------------------------------------------------------------
 * Shared Theme Selector component + Unified Theme Editor sync
 * ------------------------------------------------------------------ */
const THEME_COLOR_FIELDS = [
  ['themeColorBg', 'bgColor', '#d8ecfd'],
  ['themeColorBgEnd', 'bgColorEnd', '#b7daf9'],
  ['themeColorText', 'text', '#172536'],
  ['themeColorMuted', 'muted', '#4a607a'],
  ['themeColorAccent', 'accent', '#1a73e8'],
  ['themeColorPliBg', 'pliBg', '#ffffff'],
  ['themeColorPliBorder', 'pliBorder', '#8ab8e6'],
  ['themeColorCalloutBg', 'calloutBg', '#fffbe6'],
  ['themeColorCalloutBorder', 'calloutBorder', '#eab308'],
  ['themeBlueprintGridColor', 'bpColor', '#74d3ff'],
];

function attachHorizontalWheelScroll(el: any) {
  if (!el || el.dataset.hWheelBound === '1') return;
  el.dataset.hWheelBound = '1';
  el.addEventListener('wheel', (e: any) => {
    if (e.shiftKey && Math.abs(e.deltaY) > 0 && Math.abs(e.deltaX) === 0) {
      e.preventDefault();
      const scale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? el.clientWidth : 1;
      el.scrollLeft += e.deltaY * scale;
    }
  }, { passive: false });
}

let activeSwipedThemeCard: HTMLElement | null = null;
let themeContextMenuTarget: { themeId: string; source: 'styles' | 'settings' } | null = null;

function setThemeCardSwipeOffset(wrap: HTMLElement | null, offsetPx: number, open: boolean) {
  if (!wrap) return;
  const fg = wrap.querySelector<HTMLElement>('.theme-card-swipe-fg');
  if (fg) fg.style.transform = offsetPx > 0 ? `translateX(-${offsetPx}px)` : '';
  wrap.dataset.swiped = open ? 'true' : 'false';
  if (open) {
    if (activeSwipedThemeCard && activeSwipedThemeCard !== wrap) {
      setThemeCardSwipeOffset(activeSwipedThemeCard, 0, false);
    }
    activeSwipedThemeCard = wrap;
  } else if (activeSwipedThemeCard === wrap) {
    activeSwipedThemeCard = null;
  }
}

function closeAllSwipedThemeCards() {
  if (activeSwipedThemeCard) {
    setThemeCardSwipeOffset(activeSwipedThemeCard, 0, false);
  }
}

function closeThemeCardContextMenu() {
  themeContextMenuTarget = null;
  document.getElementById('themeCardContextMenu')?.classList.add('hidden');
}

function openThemeCardContextMenu(
  theme: any,
  clientX: number,
  clientY: number,
  source: 'styles' | 'settings',
) {
  const menu: any = document.getElementById('themeCardContextMenu');
  if (!menu) return;
  closeAllSwipedThemeCards();
  themeContextMenuTarget = { themeId: theme.id, source };
  const isBuiltIn = Boolean(theme.builtIn || BUILT_IN_THEME_IDS.has(theme.id));
  const delItem: any = document.getElementById('themeCtxDelete') as HTMLButtonElement | null;
  if (delItem) {
    delItem.disabled = isBuiltIn;
    delItem.title = isBuiltIn ? 'Built-in themes cannot be deleted' : `Delete "${theme.name}"`;
  }
  menu.classList.remove('hidden');
  const rect = menu.getBoundingClientRect();
  const pad = 12;
  const x = Math.max(pad, Math.min(window.innerWidth - rect.width - pad, clientX));
  const y = Math.max(pad, Math.min(window.innerHeight - rect.height - pad, clientY));
  menu.style.left = `${Math.round(x)}px`;
  menu.style.top = `${Math.round(y)}px`;
}

document.getElementById('themeCtxEdit')?.addEventListener('click', () => {
  const target = themeContextMenuTarget;
  closeThemeCardContextMenu();
  if (!target) return;
  if (target.source === 'settings') {
    if (deps.getAppSettings().customDefaults.themeId !== target.themeId) {
      patchCustomDefaults({ themeId: target.themeId });
    }
    closeSettingsModal();
    openThemeEditor({ origin: 'settings', themeId: target.themeId });
  } else {
    if (state.themeId !== target.themeId) selectTheme(target.themeId);
    openThemeEditor({ origin: isStyleWizardActive() ? 'wizard-selector' : 'style-selector' });
  }
});

document.getElementById('themeCtxDuplicate')?.addEventListener('click', () => {
  const target = themeContextMenuTarget;
  closeThemeCardContextMenu();
  if (!target) return;
  const base = resolveThemeById(target.themeId, deps.getCustomThemes());
  if (target.source === 'settings') {
    const created = forkThemeIntoCustom(base, {}, { selectInProject: false });
    patchCustomDefaults({ themeId: created.id });
    showToast(`Created "${created.name}".`);
    closeSettingsModal();
    openThemeEditor({ origin: 'settings', themeId: created.id });
  } else {
    const created = forkThemeIntoCustom(base);
    renderAll();
    showToast(`Created "${created.name}".`);
    openThemeEditor({ origin: isStyleWizardActive() ? 'wizard-selector' : 'style-selector' });
  }
  requestAnimationFrame(() => {
    const nameEl: any = document.getElementById('themeNameInput') as HTMLInputElement | null;
    if (nameEl) { nameEl.focus(); nameEl.select(); }
  });
});

document.getElementById('themeCtxDelete')?.addEventListener('click', async () => {
  const target = themeContextMenuTarget;
  closeThemeCardContextMenu();
  if (!target) return;
  await deleteThemeById(target.themeId);
});

document.addEventListener('pointerdown', (e: any) => {
  const menu: any = document.getElementById('themeCardContextMenu');
  if (menu && !menu.classList.contains('hidden')) {
    if (!(e.target instanceof Node) || !menu.contains(e.target)) {
      closeThemeCardContextMenu();
    }
  }
  if (activeSwipedThemeCard && e.target instanceof Node && !activeSwipedThemeCard.contains(e.target)) {
    closeAllSwipedThemeCards();
  }
}, true);

window.addEventListener('resize', closeThemeCardContextMenu);

function buildThemeSelectorCard(
  t: any,
  isActive: boolean,
  {
    layout = 'grid',
    source = 'styles',
    allowSwipeDelete = false,
    onSelect,
    onReselect,
  }: {
    layout?: 'grid' | 'strip';
    source?: 'styles' | 'settings';
    allowSwipeDelete?: boolean;
    onSelect: (themeId: string) => void;
    onReselect?: (themeId: string) => void;
  },
) {
  const isBuiltIn = Boolean(t.builtIn || BUILT_IN_THEME_IDS.has(t.id));
  const card: any = document.createElement('button');
  card.type = 'button';
  card.setAttribute('role', 'option');
  card.setAttribute('aria-selected', isActive ? 'true' : 'false');
  card.setAttribute('data-theme-id', t.id);
  card.title = `${t.name}${isBuiltIn ? '' : ' (custom)'}${isActive ? ' — selected (click to edit)' : ''}`;
  const sizeClass = layout === 'strip' ? 'snap-start shrink-0 w-[112px]' : 'w-full min-w-0';
  card.className = `theme-strip-card ${allowSwipeDelete && !isBuiltIn ? 'theme-card-swipe-fg ' : ''}${sizeClass} rounded-lg border p-1.5 text-left transition cursor-pointer ${
    isActive
      ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
      : 'border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--primary-border)]'
  }`;

  const preview: any = document.createElement('div');
  preview.className = 'theme-card-preview h-[58px] rounded-md border border-black/15 relative overflow-hidden px-2 py-1.5 flex flex-col justify-between';
  applyThemeBackgroundToElement(preview, t);
  applyThemeFontsToElement(preview, t);
  preview.style.color = t.text;

  const top: any = document.createElement('div');
  top.className = 'flex items-start justify-between gap-1';
  const num: any = document.createElement('span');
  num.className = 'font-black text-lg leading-none';
  num.textContent = '1';
  const pli: any = document.createElement('span');
  pli.className = 'px-1 py-0.5 rounded-[3px] text-[9px] font-bold leading-none flex items-center gap-0.5';
  pli.style.background = t.pliBg;
  pli.style.border = `1px solid ${t.pliBorder}`;
  pli.innerHTML = '<span class="w-2 h-1.5 rounded-[1px] bg-[#c91a09] inline-block"></span><span>2×</span>';
  top.appendChild(num);
  top.appendChild(pli);

  const bottom: any = document.createElement('div');
  bottom.className = 'flex items-center justify-between gap-1 text-[9px] font-medium leading-none';
  const muted: any = document.createElement('span');
  muted.className = 'truncate';
  muted.style.color = t.muted;
  muted.textContent = 'Aa Bb';
  const dot: any = document.createElement('span');
  dot.className = 'w-2.5 h-2.5 rounded-full border border-white/70 shrink-0';
  dot.style.background = t.accent;
  bottom.appendChild(muted);
  bottom.appendChild(dot);

  preview.appendChild(top);
  preview.appendChild(bottom);

  const label: any = document.createElement('div');
  label.className = 'mt-1 flex items-center gap-1 min-w-0';
  const name: any = document.createElement('span');
  name.className = 'text-[11px] font-semibold truncate min-w-0';
  name.textContent = t.name;
  label.appendChild(name);

  card.appendChild(preview);
  card.appendChild(label);

  let suppressNextClick = false;
  let longPressTimer: number | null = null;
  let startX = 0;
  let startY = 0;

  const clearLongPress = () => {
    if (longPressTimer !== null) {
      window.clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  };

  card.addEventListener('contextmenu', (e: any) => {
    e.preventDefault();
    clearLongPress();
    openThemeCardContextMenu(t, e.clientX, e.clientY, source);
  });

  card.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
      e.preventDefault();
      const rect = card.getBoundingClientRect();
      openThemeCardContextMenu(t, rect.left + rect.width / 2, rect.top + rect.height / 2, source);
    }
  });

  // Touch long-press to open context menu
  card.addEventListener('pointerdown', (e: any) => {
    if (e.button !== 0) return;
    startX = e.clientX;
    startY = e.clientY;
    if (e.pointerType !== 'mouse') {
      clearLongPress();
      longPressTimer = window.setTimeout(() => {
        longPressTimer = null;
        suppressNextClick = true;
        openThemeCardContextMenu(t, startX, startY, source);
      }, 480);
    }
  });
  card.addEventListener('pointermove', (e: any) => {
    if (longPressTimer !== null && (Math.abs(e.clientX - startX) > 8 || Math.abs(e.clientY - startY) > 8)) {
      clearLongPress();
    }
  });
  card.addEventListener('pointerup', clearLongPress);
  card.addEventListener('pointercancel', clearLongPress);

  card.onclick = () => {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    if (isActive && onReselect) {
      onReselect(t.id);
    } else {
      onSelect(t.id);
    }
  };

  if (!allowSwipeDelete || isBuiltIn) {
    return card;
  }

  // Swipe-left container for custom theme cards (reveals iOS Mail style circular Delete button on the right)
  const wrap: any = document.createElement('div');
  wrap.className = 'theme-card-swipe-wrap w-full min-w-0';
  wrap.dataset.swiped = 'false';

  const delAction: any = document.createElement('button');
  delAction.type = 'button';
  delAction.className = 'theme-card-swipe-delete';
  delAction.setAttribute('aria-label', `Delete ${t.name}`);
  delAction.innerHTML = '<span class="theme-card-swipe-circle"><svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg></span><span>Delete</span>';
  delAction.onclick = async (e: any) => {
    e.stopPropagation();
    closeAllSwipedThemeCards();
    await deleteThemeById(t.id);
  };

  const MAX_SWIPE = 72;
  let dragging = false;
  let swipeLocked = false;
  let swipeStartX = 0;
  let swipeStartY = 0;
  let baseOffset = 0;
  let currentOffset = 0;

  card.addEventListener('pointerdown', (e: any) => {
    if (e.button !== 0) return;
    dragging = true;
    swipeLocked = false;
    swipeStartX = e.clientX;
    swipeStartY = e.clientY;
    baseOffset = wrap.dataset.swiped === 'true' ? MAX_SWIPE : 0;
    currentOffset = baseOffset;
  });

  card.addEventListener('pointermove', (e: any) => {
    if (!dragging) return;
    const dx = e.clientX - swipeStartX;
    const dy = e.clientY - swipeStartY;
    if (!swipeLocked) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        dragging = false;
        return;
      }
      if (Math.abs(dx) > 10 && (dx < 0 || baseOffset > 0)) {
        swipeLocked = true;
        clearLongPress();
        wrap.classList.add('is-swiping');
      } else {
        return;
      }
    }
    currentOffset = Math.max(0, Math.min(MAX_SWIPE, baseOffset - dx));
    card.style.transform = currentOffset > 0 ? `translateX(-${currentOffset}px)` : '';
  });

  const finishSwipe = () => {
    if (!dragging) return;
    dragging = false;
    wrap.classList.remove('is-swiping');
    if (swipeLocked) {
      suppressNextClick = true;
      const shouldOpen = currentOffset >= MAX_SWIPE / 2;
      setThemeCardSwipeOffset(wrap, shouldOpen ? MAX_SWIPE : 0, shouldOpen);
      swipeLocked = false;
    }
  };
  card.addEventListener('pointerup', finishSwipe);
  card.addEventListener('pointercancel', finishSwipe);

  wrap.appendChild(delAction);
  wrap.appendChild(card);
  return wrap;
}

let frozenStyleThemeOrderIds: string[] | null = null;
let frozenSettingsThemeOrderIds: string[] | null = null;

function snapshotThemeOrderIds(selectedThemeId: string): string[] {
  const resolvedId = resolveThemeById(selectedThemeId, deps.getCustomThemes()).id;
  return orderThemesByRecent(getAllThemes(deps.getCustomThemes()), deps.getThemeRecents(), resolvedId).map((t: any) => t.id);
}

function resolveOrderedThemes(selectedThemeId: string, frozenOrderIds?: string[] | null) {
  const all = getAllThemes(deps.getCustomThemes());
  if (frozenOrderIds && frozenOrderIds.length > 0) {
    const byId = new Map<any, any>(all.map((t: any) => [t.id, t]));
    const ordered: any[] = [];
    const seen = new Set<string>();
    for (const id of frozenOrderIds) {
      const found = byId.get(id);
      if (found && !seen.has(id)) {
        ordered.push(found);
        seen.add(id);
      }
    }
    for (const t of all) {
      if (!seen.has(t.id)) {
        ordered.push(t);
        seen.add(t.id);
      }
    }
    return ordered;
  }
  return orderThemesByRecent(all, deps.getThemeRecents(), selectedThemeId);
}

/**
 * Shared Theme Selector renderer used in the Styles Theme Selector page,
 * Import Wizard Theme Selector, and App Settings Default Theme picker.
 */
function renderThemeSelector(
  containerEl: any,
  {
    selectedThemeId,
    layout = 'grid',
    source = 'styles',
    allowSwipeDelete = false,
    frozenOrderIds = null,
    onSelect,
    onReselect,
  }: {
    selectedThemeId: string;
    layout?: 'grid' | 'strip';
    source?: 'styles' | 'settings';
    allowSwipeDelete?: boolean;
    frozenOrderIds?: string[] | null;
    onSelect: (themeId: string) => void;
    onReselect?: (themeId: string) => void;
  },
) {
  if (!containerEl) return;
  if (layout === 'strip') attachHorizontalWheelScroll(containerEl);
  const resolvedId = resolveThemeById(selectedThemeId, deps.getCustomThemes()).id;
  const ordered = resolveOrderedThemes(resolvedId, frozenOrderIds);
  const sig = ordered.map((t: any) => `${t.id}:${t.updatedAt || ''}:${t.name}`).join('|') + `#${resolvedId}#${layout}#${allowSwipeDelete ? '1' : '0'}`;
  if (containerEl.dataset.sig === sig) return;
  const keepScroll = containerEl.scrollLeft;
  containerEl.dataset.sig = sig;
  containerEl.innerHTML = '';
  for (const t of ordered) {
    containerEl.appendChild(
      buildThemeSelectorCard(t, t.id === resolvedId, { layout, source, allowSwipeDelete, onSelect, onReselect }),
    );
  }
  if (layout === 'strip') containerEl.scrollLeft = keepScroll;
}

function renderThemeStrip() {
  const strip: any = document.getElementById('themeStrip');
  if (!strip) return;
  renderThemeSelector(strip, {
    selectedThemeId: state.themeId,
    layout: 'grid',
    source: 'styles',
    allowSwipeDelete: true,
    frozenOrderIds: frozenStyleThemeOrderIds,
    onSelect: (id: any) => {
      if (id === state.themeId) return;
      selectTheme(id);
    },
    onReselect: () => {
      openThemeEditor({ origin: isStyleWizardActive() ? 'wizard-selector' : 'style-selector' });
    },
  });
}

function renderThemeEditorPreview(t: any) {
  const preview: any = document.getElementById('themeEditorPreview');
  if (!preview) return;
  applyThemeBackgroundToElement(preview, t);
  applyThemeFontsToElement(preview, t);
  preview.style.color = t.text;
  const opts = getThemeStyleOptions(t);
  const headingStack = getThemeFontStack(t.headingFont, state.customFonts);
  const bodyStack = getThemeFontStack(t.bodyFont, state.customFonts);
  const dividerColor = getStepDividerLineColor(t);
  const stepBorderCss =
    opts.stepBorderStyle === 'boxes'
      ? `border:1px solid ${dividerColor};border-radius:4px;`
      : opts.stepBorderStyle === 'lines'
        ? `border-right:1px solid ${dividerColor};`
        : '';

  const previewPliScale = Math.max(0.75, Math.min(1.25, sanitizePliScale(opts.pliScale)));

  preview.innerHTML = `
    <div class="flex items-stretch justify-between gap-2 min-h-0 flex-1">
      <div class="flex-1 min-w-0 pr-2 flex flex-col justify-between" style="${stepBorderCss}">
        <div class="flex items-center justify-between gap-1.5">
          <span class="text-lg leading-none" style="font-family:${escHtml(headingStack)};font-weight:${opts.stepNumWeight};color:${escHtml(t.text)}">12</span>
          <span class="px-1.5 py-0.5 rounded-[4px] text-[9px] font-bold leading-none inline-flex items-center gap-1" style="background:${escHtml(t.pliBg)};border:1px solid ${escHtml(t.pliBorder)};color:${escHtml(t.text)};font-family:${escHtml(headingStack)};transform:scale(${previewPliScale});transform-origin:right center">
            <span class="w-2.5 h-1.5 rounded-[1px] bg-[#c91a09] inline-block"></span>
            <span>2×</span>
          </span>
        </div>
        <div class="text-[9px] truncate" style="color:${escHtml(t.muted)};font-family:${escHtml(bodyStack)}">${opts.showPageTitle ? 'Model Title · Step 12' : '2×4 Brick'}</div>
      </div>
      <div class="w-[78px] shrink-0 rounded-[4px] px-1.5 py-1 flex flex-col justify-between" style="background:${escHtml(t.calloutBg)};border:1px solid ${escHtml(t.calloutBorder)};color:${escHtml(t.text)}">
        <span class="text-[8px] font-bold uppercase tracking-wider leading-none" style="font-family:${escHtml(headingStack)}">×2</span>
        <span class="text-[8px] truncate leading-none" style="color:${escHtml(t.muted)};font-family:${escHtml(bodyStack)}">Callout</span>
      </div>
    </div>
    ${opts.showProgressBar ? `<div class="mt-1.5 h-1 rounded-full overflow-hidden" style="background:rgba(100,116,139,0.28)"><div class="h-full w-3/5 rounded-full" style="background:${escHtml(t.accent)}"></div></div>` : ''}
  `;
}

function syncPliScaleUI(rawScale: any) {
  const scale = sanitizePliScale(rawScale);
  const valEl: any = document.getElementById('pliScaleValue');
  if (valEl) valEl.textContent = `${Math.round(scale * 100)}%`;
  const downBtn: any = document.getElementById('pliScaleDown');
  if (downBtn) downBtn.disabled = scale <= MIN_PLI_SCALE + 0.001;
  const upBtn: any = document.getElementById('pliScaleUp');
  if (upBtn) upBtn.disabled = scale >= MAX_PLI_SCALE - 0.001;
}

function syncStylePanel() {
  const t = getEditedTheme();
  const isBuiltIn = Boolean(t.builtIn || BUILT_IN_THEME_IDS.has(t.id));
  renderThemeStrip();
  syncStylePanelChrome();
  renderThemeEditorPreview(t);

  const nameInput: any = document.getElementById('themeNameInput');
  if (nameInput && document.activeElement !== nameInput && nameInput.value !== t.name) nameInput.value = t.name;
  document.getElementById('themeBuiltInHint')?.classList.toggle('hidden', !isBuiltIn);
  const delBtn: any = document.getElementById('btnDeleteTheme');
  if (delBtn) {
    delBtn.disabled = isBuiltIn;
    delBtn.title = isBuiltIn ? 'Built-in themes cannot be deleted' : `Delete "${t.name}"`;
  }
  const expBtn: any = document.getElementById('btnExportTheme');
  if (expBtn) expBtn.title = `Export "${t.name}" (${THEME_FILE_EXT})`;

  for (const [elId, field, fallback] of THEME_COLOR_FIELDS) {
    const el: any = document.getElementById(elId);
    if (el) {
      const v = toHexColor(t[field] || fallback, t.bgColor);
      if (el.value !== v) el.value = v;
    }
  }
  const bpEl: any = document.getElementById('themeBlueprintGrid');
  if (bpEl) bpEl.checked = Boolean(t.bp);
  document.getElementById('themeBlueprintGridColor')?.classList.toggle('hidden', !t.bp);
  const isGrad = t.bgType === 'gradient';
  document.getElementById('themeColorBgEndWrap')?.classList.toggle('hidden', !isGrad);
  document.getElementById('themeAngleWrap')?.classList.toggle('hidden', !isGrad);
  document.querySelectorAll('.theme-bgtype-btn').forEach((b: any) => {
    const act = b.getAttribute('data-bg-type') === t.bgType;
    b.className = `theme-bgtype-btn flex flex-col items-center justify-center gap-1 py-1.5 px-2 rounded-md border font-semibold text-xs transition-colors cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}`;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
  });
  document.querySelectorAll('.theme-angle-btn').forEach((b: any) => {
    const act = Number(b.getAttribute('data-bg-angle')) === Number(t.bgAngle);
    b.className = `theme-angle-btn flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-md border font-semibold text-[11px] leading-tight transition-colors cursor-pointer ${act ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)]'}`;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
  });
  const mirrorEl: any = document.getElementById('themeBgMirrorOpposite');
  if (mirrorEl) mirrorEl.checked = Boolean(t.bgMirrorOppositePages);
  const mirrorWrap: any = document.getElementById('themeBgMirrorWrap');
  if (mirrorWrap) {
    const isVert = Number(t.bgAngle) === 180;
    mirrorWrap.classList.toggle('opacity-50', isVert);
    mirrorWrap.title = isVert
      ? 'Vertical gradients are already horizontally symmetric'
      : 'Flip the gradient horizontally on opposite (even/left) booklet pages';
  }

  syncThemeFontUI(t);

  const opts = getThemeStyleOptions(t);
  const setChk = (id: any, val: any) => { const el: any = document.getElementById(id); if (el) el.checked = Boolean(val); };
  syncArrowStyleUI(opts);
  syncHighlightWeightUI(opts);
  syncFadeVisibilityPreview(opts);
  syncStepLightingUI(opts.stepLighting);
  syncOutlineWeightUI(opts);
  setChk('toggleRotCues', opts.showRotCues);
  setChk('toggleSizeGuides', opts.showSizeGuides);
  setChk('toggleProportionalPli', opts.proportionalPli);
  syncPliScaleUI(opts.pliScale);
  setChk('toggleAttachmentStarburst', opts.showAttachmentStarburst);
  setChk('toggleMinifig1to1', opts.showMinifig1to1);
  syncStepBorderStyleUI(opts.stepBorderStyle);
  setChk('togglePageTitle', opts.showPageTitle);
  setChk('togglePageTitleSetup', getThemeStyleOptions(getActiveTheme()).showPageTitle);
  syncProgressBarUI(opts);
  const wordlessForEditor = isEditingSettingsTheme()
    ? Boolean(deps.getAppSettings().customDefaults.wordlessMode)
    : Boolean(state.wordlessMode);
  const wordlessForProject = Boolean(state.wordlessMode);
  for (const [chkId, lblId, noteId, isWl] of [
    ['togglePageTitle', 'togglePageTitleLabel', 'pageTitleWordlessNote', wordlessForEditor],
    ['togglePageTitleSetup', 'togglePageTitleSetupLabel', 'pageTitleSetupWordlessNote', wordlessForProject],
  ] as [string, string, string, boolean][]) {
    const chk: any = document.getElementById(chkId);
    const lbl: any = document.getElementById(lblId);
    const note: any = document.getElementById(noteId);
    if (chk) chk.disabled = isWl;
    if (lbl) {
      lbl.classList.toggle('opacity-55', isWl);
      lbl.title = isWl ? 'Hidden while Wordless Instructions is enabled' : '';
    }
    if (note) note.classList.toggle('hidden', !isWl);
  }
  const arrColEl: any = document.getElementById('arrowColor');
  if (arrColEl && arrColEl.value !== opts.arrowColor) arrColEl.value = opts.arrowColor;
  const arrFbColEl: any = document.getElementById('arrowFallbackColor');
  if (arrFbColEl && arrFbColEl.value !== opts.arrowFallbackColor) arrFbColEl.value = opts.arrowFallbackColor;
  const hlEl: any = document.getElementById('highlightColor');
  if (hlEl && hlEl.value !== opts.highlightColor) hlEl.value = opts.highlightColor;
}

let activeFontPickerRole: any = null; // 'heading' | 'body' | null
let activeFontPickerCategory = 'all';
let activeFontPickerQuery = '';

function syncThemeFontUI(t: any) {
  const theme = t || getActiveTheme();
  const hOpt = getThemeFontOption(theme?.headingFont);
  const bOpt = getThemeFontOption(theme?.bodyFont);

  const hLabel: any = document.getElementById('themeHeadingFontLabel');
  if (hLabel) {
    hLabel.textContent = hOpt.label;
    hLabel.style.fontFamily = hOpt.stack;
  }

  const bLabel: any = document.getElementById('themeBodyFontLabel');
  if (bLabel) {
    bLabel.textContent = bOpt.label;
    bLabel.style.fontFamily = bOpt.stack;
  }

  const hBtn: any = document.getElementById('btnThemeHeadingFont');
  const bBtn: any = document.getElementById('btnThemeBodyFont');
  const hChev: any = document.getElementById('themeHeadingFontChevron');
  const bChev: any = document.getElementById('themeBodyFontChevron');
  const hOpen = activeFontPickerRole === 'heading';
  const bOpen = activeFontPickerRole === 'body';

  if (hBtn) {
    hBtn.setAttribute('aria-expanded', hOpen ? 'true' : 'false');
    hBtn.classList.toggle('border-[var(--primary)]', hOpen);
    hBtn.classList.toggle('bg-[var(--primary-soft)]', hOpen);
    hBtn.classList.toggle('border-transparent', !hOpen);
  }
  if (bBtn) {
    bBtn.setAttribute('aria-expanded', bOpen ? 'true' : 'false');
    bBtn.classList.toggle('border-[var(--primary)]', bOpen);
    bBtn.classList.toggle('bg-[var(--primary-soft)]', bOpen);
    bBtn.classList.toggle('border-transparent', !bOpen);
  }
  if (hChev) hChev.style.transform = hOpen ? 'rotate(180deg)' : '';
  if (bChev) bChev.style.transform = bOpen ? 'rotate(180deg)' : '';

  if (activeFontPickerRole) renderThemeFontPicker();
}

function closeThemeFontPicker() {
  activeFontPickerRole = null;
  document.getElementById('themeFontPickerPanel')?.classList.add('hidden');
  syncThemeFontUI(getActiveTheme());
}

function openThemeFontPicker(role: any) {
  if (activeFontPickerRole === role) {
    closeThemeFontPicker();
    return;
  }
  activeFontPickerRole = role;
  const panel: any = document.getElementById('themeFontPickerPanel');
  const title: any = document.getElementById('themeFontPickerRoleTitle');
  if (title) {
    title.textContent = role === 'heading' ? 'Choose Heading & Number Font' : 'Choose Body & Label Font';
  }
  panel?.classList.remove('hidden');
  syncThemeFontUI(getEditedTheme());
  renderThemeFontPicker();
  const activeItem: any = document.querySelector('#themeFontList [data-font-selected="true"]');
  if (activeItem && typeof activeItem.scrollIntoView === 'function') {
    activeItem.scrollIntoView({ block: 'nearest' });
  }
}

function renderThemeFontPicker() {
  if (!activeFontPickerRole) return;
  const tabsEl: any = document.getElementById('themeFontCategoryTabs');
  const listEl: any = document.getElementById('themeFontList');
  if (!tabsEl || !listEl) return;

  const theme = getEditedTheme();
  const currentId = sanitizeThemeFontId(
    activeFontPickerRole === 'heading' ? theme.headingFont : theme.bodyFont,
  );
  const allOptions = getAllThemeFontOptions();
  const customCount = getCustomUploadedFonts().length;

  const shortLabels = {
    all: 'All',
    sans: 'Sans',
    technical: 'Tech',
    serif: 'Serif',
    display: 'Display',
    custom: customCount > 0 ? `Yours (${customCount})` : 'Yours',
  };

  const tabIds = ['all', ...THEME_FONT_CATEGORIES.map((c: any) => c.id)];
  tabsEl.innerHTML = tabIds.map((catId: any) => {
    const active = activeFontPickerCategory === catId;
    return `<button type="button" role="tab" aria-selected="${active ? 'true' : 'false'}" data-font-cat="${catId}" class="px-2 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
      active
        ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
        : 'bg-[var(--surface-sunken)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]'
    }">${escHtml((shortLabels as Record<string, string>)[catId] || catId)}</button>`;
  }).join('');

  tabsEl.querySelectorAll('[data-font-cat]').forEach((btn: any) => {
    btn.onclick = () => {
      activeFontPickerCategory = btn.getAttribute('data-font-cat') || 'all';
      renderThemeFontPicker();
    };
  });

  const q = activeFontPickerQuery.trim().toLowerCase();
  const filtered = allOptions.filter((opt: any) => {
    if (activeFontPickerCategory !== 'all' && opt.category !== activeFontPickerCategory) return false;
    if (!q) return true;
    return (
      opt.label.toLowerCase().includes(q) ||
      opt.tagline.toLowerCase().includes(q) ||
      opt.category.toLowerCase().includes(q)
    );
  });

  if (filtered.length === 0) {
    if (activeFontPickerCategory === 'custom' && customCount === 0) {
      listEl.innerHTML = `<div class="py-5 px-3 text-center space-y-2">
        <p class="text-xs text-[var(--muted-foreground)]">No custom fonts imported yet.</p>
        <button id="btnEmptyUploadFont" type="button" class="px-3 py-1.5 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer">Import .ttf / .otf / .woff2</button>
      </div>`;
      const upBtn: any = document.getElementById('btnEmptyUploadFont');
      if (upBtn) upBtn.onclick = () => (document.getElementById('customFontUploadInput') as any)?.click();
    } else {
      listEl.innerHTML = `<div class="py-5 px-3 text-center text-xs text-[var(--muted-foreground)]">No fonts match "${escHtml(activeFontPickerQuery)}".</div>`;
    }
    return;
  }

  const isHeading = activeFontPickerRole === 'heading';
  const grouped = new Map<any, any>();
  for (const cat of THEME_FONT_CATEGORIES) {
    const items = filtered.filter((o: any) => o.category === cat.id);
    if (items.length > 0) grouped.set(cat.label, items);
  }
  const showGroupHeaders = activeFontPickerCategory === 'all' && !q;

  const htmlParts: any[] = [];
  for (const [groupLabel, items] of grouped.entries()) {
    if (showGroupHeaders) {
      htmlParts.push(
        `<div class="px-1.5 pt-1.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">${escHtml(groupLabel)}</div>`,
      );
    }
    for (const opt of items) {
      const selected = opt.id === currentId;
      const safeStack = opt.stack.replace(/"/g, '&quot;');
      const deleteBtn = opt.isCustom
        ? `<button type="button" data-delete-custom-font="${escHtml(opt.id)}" title="Remove uploaded font" aria-label="Remove ${escHtml(opt.label)}" class="w-6 h-6 rounded-md hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] text-[var(--muted-foreground)] flex items-center justify-center shrink-0 cursor-pointer"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>`
        : '';
      htmlParts.push(`
        <div class="flex items-center gap-1 rounded-lg border transition-colors ${
          selected
            ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
            : 'border-transparent hover:border-[var(--border)] hover:bg-[var(--surface-sunken)]'
        }" data-font-selected="${selected ? 'true' : 'false'}">
          <button type="button" role="option" aria-selected="${selected ? 'true' : 'false'}" data-pick-font="${escHtml(opt.id)}" class="flex-1 min-w-0 px-2.5 py-2 text-left cursor-pointer">
            <div class="text-sm ${isHeading ? 'font-extrabold' : 'font-semibold'} text-[var(--foreground)] truncate" style="font-family:${safeStack}">${escHtml(opt.label)}</div>
            <div class="text-[10px] text-[var(--muted-foreground)] truncate mt-0.5">${escHtml(opt.tagline)}</div>
          </button>
          ${deleteBtn}
        </div>
      `);
    }
  }
  listEl.innerHTML = htmlParts.join('');

  listEl.querySelectorAll('[data-pick-font]').forEach((btn: any) => {
    btn.onclick = () => {
      const picked = sanitizeThemeFontId(btn.getAttribute('data-pick-font'));
      patchEditedTheme({ [activeFontPickerRole === 'heading' ? 'headingFont' : 'bodyFont']: picked });
      renderThemeFontPicker();
    };
  });

  listEl.querySelectorAll('[data-delete-custom-font]').forEach((btn: any) => {
    btn.onclick = (ev: any) => {
      ev.stopPropagation();
      const delId = btn.getAttribute('data-delete-custom-font');
      if (!delId) return;
      const opt = getThemeFontOption(delId);
      unregisterCustomUploadedFont(delId);
      persistCustomUploadedFonts();
      // Reset any custom themes referencing the deleted font back to default
      let changedThemes = false;
      deps.setCustomThemes(deps.getCustomThemes().map((ct: any) => {
        if (ct.headingFont === delId || ct.bodyFont === delId) {
          changedThemes = true;
          return {
            ...ct,
            headingFont: ct.headingFont === delId ? 'public-sans' : ct.headingFont,
            bodyFont: ct.bodyFont === delId ? 'public-sans' : ct.bodyFont,
          };
        }
        return ct;
      }));
      if (changedThemes) persistCustomThemes();
      renderAll();
      renderThemeFontPicker();
      showToast(`Removed font "${opt.label}".`);
    };
  });
}

document.getElementById('btnThemeHeadingFont')?.addEventListener('click', () => openThemeFontPicker('heading'));
document.getElementById('btnThemeBodyFont')?.addEventListener('click', () => openThemeFontPicker('body'));
document.getElementById('btnCloseFontPicker')?.addEventListener('click', closeThemeFontPicker);
document.getElementById('themeFontSearchInput')?.addEventListener('input', (e: any) => {
  activeFontPickerQuery = e.target.value || '';
  renderThemeFontPicker();
});
document.getElementById('btnUploadCustomFont')?.addEventListener('click', () => {
  (document.getElementById('customFontUploadInput') as any)?.click();
});
document.getElementById('customFontUploadInput')?.addEventListener('change', async (e: any) => {
  const files = Array.from(e.target.files || []) as File[];
  e.target.value = '';
  if (files.length === 0) return;
  let lastUploaded: any = null;
  let errorCount = 0;
  let lastError = '';
  const fontResults = await Promise.allSettled(files.map((file: any) => parseUploadedFontFile(file)));
  fontResults.forEach((res: any, idx: any) => {
    if (res.status === 'fulfilled') {
      lastUploaded = res.value;
    } else {
      errorCount++;
      lastError = res.reason?.message || `Could not load ${files[idx].name}.`;
    }
  });
  if (lastUploaded) {
    persistCustomUploadedFonts();
    const targetRole = activeFontPickerRole || 'heading';
    patchEditedTheme({ [targetRole === 'heading' ? 'headingFont' : 'bodyFont']: lastUploaded.id });
    activeFontPickerCategory = 'custom';
    if (!activeFontPickerRole) openThemeFontPicker(targetRole);
    else renderThemeFontPicker();
    showToast(
      files.length === 1
        ? `Added "${lastUploaded.name}" font.`
        : `Added ${files.length - errorCount} custom font${files.length - errorCount === 1 ? '' : 's'}.`,
    );
  } else if (lastError) {
    showToast(lastError);
  }
});

for (const [elId, field] of THEME_COLOR_FIELDS) {
  const el: any = document.getElementById(elId);
  if (el) el.oninput = (e: any) => patchEditedTheme({ [field]: e.target.value });
}
document.querySelectorAll('.theme-bgtype-btn').forEach((b: any) => {
  b.onclick = () => patchEditedTheme({ bgType: b.getAttribute('data-bg-type') === 'gradient' ? 'gradient' : 'solid' });
});
document.querySelectorAll('.theme-angle-btn').forEach((b: any) => {
  b.onclick = () => patchEditedTheme({ bgAngle: Number(b.getAttribute('data-bg-angle')) || 180 });
});
const bgMirrorEl: any = document.getElementById('themeBgMirrorOpposite');
if (bgMirrorEl) {
  bgMirrorEl.onchange = (e: any) => patchEditedTheme({ bgMirrorOppositePages: e.target.checked });
}
(document.getElementById('themeBlueprintGrid') as any).onchange = (e: any) => patchEditedTheme({ bp: e.target.checked });

const themeNameInputEl: any = document.getElementById('themeNameInput');
themeNameInputEl.oninput = (e: any) => {
  const v = String(e.target.value || '').slice(0, 40);
  if (!v.trim()) return; // keep the old name until something is typed
  patchEditedTheme({ name: v });
};
themeNameInputEl.onblur = () => { themeNameInputEl.value = getEditedTheme().name; };
themeNameInputEl.onkeydown = (e: any) => { if (e.key === 'Enter') themeNameInputEl.blur(); };

(document.getElementById('btnNewCustomTheme') as any).onclick = () => {
  const created = forkThemeIntoCustom(getActiveTheme());
  renderAll();
  showToast(`Created "${created.name}" from the current theme.`);
  openThemeEditor({ origin: isStyleWizardActive() ? 'wizard-selector' : 'style-selector' });
  requestAnimationFrame(() => {
    themeNameInputEl.focus();
    themeNameInputEl.select();
  });
};

async function deleteThemeById(themeId: string) {
  const t = resolveThemeById(themeId, deps.getCustomThemes());
  if (!t || t.builtIn || BUILT_IN_THEME_IDS.has(t.id)) return;
  const referencingGroupNames = (state.layoutGroups || [])
    .filter((g: any) => g.themeId === t.id)
    .map((g: any) => g.name);
  const confirmSpec = getDeleteThemeConfirmDialog({
    themeName: t.name,
    isBuiltIn: false,
    referencingGroupNames,
  });
  if (!confirmSpec || !(await openConfirmActionDialog(confirmSpec))) return;
  deps.setCustomThemes(deps.getCustomThemes().filter((c: any) => c.id !== t.id));
  deps.setThemeRecents(deps.getThemeRecents().filter((id: any) => id !== t.id));
  saveThemeRecentsToStorage(deps.getThemeRecents());
  persistCustomThemes();
  const next = orderThemesByRecent(getAllThemes(deps.getCustomThemes()), deps.getThemeRecents(), '')[0];
  const fallbackId = next ? next.id : 'blue';
  if (isEditingSettingsTheme() && deps.getThemeEditorSession().targetThemeId === t.id) {
    deps.getThemeEditorSession().targetThemeId = fallbackId;
    patchCustomDefaults({ themeId: fallbackId });
    if (state.themeId === t.id) selectTheme(fallbackId);
    syncStylePanel();
  } else {
    if (deps.getAppSettings().customDefaults.themeId === t.id) {
      patchCustomDefaults({ themeId: fallbackId });
    }
    if (state.themeId === t.id) {
      selectTheme(fallbackId);
    } else {
      renderAll();
      renderSettingsModalUI();
    }
  }
  showToast(`Deleted "${t.name}".`);
}

(document.getElementById('btnDeleteTheme') as any).onclick = async () => {
  await deleteThemeById(getEditedTheme().id);
};

(document.getElementById('btnExportTheme') as any).onclick = async () => {
  const t = getEditedTheme();
  const payload = serializeThemeExport(t);
  const fileName = buildThemeFileName(t.name);
  await shareOrDownloadCustomFile(payload, fileName, `Shared "${t.name}" theme.`, `Exported ${fileName}`);
};

(document.getElementById('btnImportTheme') as any).onclick = () => {
  (document.getElementById('themeImportInput') as any).click();
};

async function handleIncomingThemeFile(f: File) {
  try {
    const { themes: incoming, customFonts: incomingFonts } = await parseImportedThemeFileWithFonts(f);
    if (incomingFonts.length > 0) {
      await hydrateCustomUploadedFonts(incomingFonts);
      persistCustomUploadedFonts();
    }
    const { merged, importedIds } = mergeImportedThemes(deps.getCustomThemes(), incoming);
    deps.setCustomThemes(merged);
    persistCustomThemes();
    // Older theme packs may contain several themes; surface them all in the strip.
    for (const id of [...importedIds].reverse()) deps.setThemeRecents(touchThemeRecent(deps.getThemeRecents(), id));
    saveThemeRecentsToStorage(deps.getThemeRecents());
    if (importedIds.length > 0) selectTheme(importedIds[0]);
    else renderAll();
    const first = deps.getCustomThemes().find((t: any) => t.id === importedIds[0]);
    showToast(
      importedIds.length === 1 && first
        ? `Imported theme "${first.name}".`
        : `Imported ${importedIds.length} custom themes.`,
    );
  } catch (err: any) {
    showToast(err?.message || 'Could not import theme file.');
  }
}

(document.getElementById('themeImportInput') as any).onchange = async (e: any) => {
  const f = e.target.files?.[0];
  e.target.value = '';
  if (!f) return;
  await handleIncomingThemeFile(f);
};

/* ------------------------------------------------------------------
 * Keyboard Shortcuts: Undo/Redo, Navigation, Modes, Camera, Parts,
 * Panels, Hierarchical Escape & Inline Main Menu Customizer
 * ------------------------------------------------------------------ */
function performUndo({ announce = false }: any = {}) {
  if (!state.model || !state.undoStack.length) return false;
  flushDebugModificationCheck();
  state.redoStack.push(captureHistorySnap());
  applyHistorySnap(state.undoStack.pop());
  const activePg = Array.isArray(state.pages) ? state.pages[state.pageIdx] : null;
  const stepsCount = getAllSteps(state.model).length;
  recordDebugEvent(
    {
      kind: 'undo',
      page: activePg ? describePageObject(activePg) : undefined,
      stepsAfter: `${stepsCount} steps`,
      summary: `Undid last change (${stepsCount} steps, ${state.pages.length} pages)`,
    },
    { syncBaseline: true },
  );
  if (announce) showToast('Undid last change.');
  return true;
}

function performRedo({ announce = false }: any = {}) {
  if (!state.model || !state.redoStack.length) return false;
  flushDebugModificationCheck();
  state.undoStack.push(captureHistorySnap());
  applyHistorySnap(state.redoStack.pop());
  const activePg = Array.isArray(state.pages) ? state.pages[state.pageIdx] : null;
  const stepsCount = getAllSteps(state.model).length;
  recordDebugEvent(
    {
      kind: 'redo',
      page: activePg ? describePageObject(activePg) : undefined,
      stepsAfter: `${stepsCount} steps`,
      summary: `Redid change (${stepsCount} steps, ${state.pages.length} pages)`,
    },
    { syncBaseline: true },
  );
  if (announce) showToast('Redid change.');
  return true;
}

function openOverviewModal() {
  if (!state.model) return;
  closeMenu();
  const modal: any = document.getElementById('overviewModal');
  if (!modal) return;
  modal.classList.remove('hidden');
  renderOverviewModal({ scrollActiveIntoView: true });
  syncAppUrlHash();
}

function switchStudioMode(nextMode: any) {
  if (!state.model || !nextMode) return;
  const curPage = state.pages[state.pageIdx];
  closeContextMenuOverlay();
  if (nextMode === 'pan') {
    clearSelection();
    return;
  }
  if (nextMode === 'page') {
    if (curPage?.kind === 'bom') {
      if (isBomSetupModalOpen()) closeBomSetupModal();
      else openBomSetupModal();
      return;
    }
    if (curPage?.kind === 'cover' || curPage?.kind === 'complete' || curPage?.kind === 'back' || curPage?.kind === 'divider') {
      openPageEditDialog(curPage);
      return;
    }
  }
  if ((nextMode === 'step' || nextMode === 'camera') && (curPage?.kind === 'cover' || curPage?.kind === 'complete')) {
    state.selectionKind = 'hero';
    state.mode = 'camera';
    state.selectedPartIds.clear();
    state.selectedInsertId = null;
    renderAll({ pageNavigationOnly: true });
    return;
  }
  if (curPage?.kind === 'steps') {
    if (nextMode === 'step') {
      state.selectionKind = 'step';
      state.mode = 'step';
      state.stepSubTab = 'camera';
      state.selectedPartIds.clear();
      state.selectedInsertId = null;
      renderAll({ pageNavigationOnly: true });
      return;
    }
    if (nextMode === 'parts') {
      state.selectionKind = state.selectedPartIds.size > 0 ? 'parts' : 'none';
      state.mode = state.selectedPartIds.size > 0 ? 'parts' : 'pan';
      renderAll({ pageNavigationOnly: true });
      return;
    }
  }
}

function rotateActiveCameraByStep(dir: any) {
  if (!state.model) return;
  const pg = state.pages[state.pageIdx];
  if (!pg) return;
  const stepDir: -1 | 1 = dir < 0 ? -1 : 1;
  const deltaDeg = stepDir * 90;
  const snapOn = state.cameraSnapEnabled !== false;
  if (pg.kind === 'cover' || pg.kind === 'complete') {
    const isCover = pg.kind === 'cover';
    if (isCover) state.coverMeta = normalizeCoverMeta(state.coverMeta, !state.wordlessMode);
    else state.completeMeta = normalizeCompleteMeta(state.completeMeta);
    const meta = isCover ? state.coverMeta : state.completeMeta;
    const defaults = isCover ? createDefaultCoverMeta() : createDefaultCompleteMeta();
    const heroTargets = resolveCanonicalHeroSnapTargets(defaults.az, defaults.el);
    pushUndo();
    meta.az = snapOn
      ? stepCanonicalAzimuth(meta.az, stepDir, heroTargets.snapAzimuths)
      : rotateCameraAzimuth(meta.az, deltaDeg);
    meta.el = clampCoverElevation(meta.el);
    overviewThumbCache.bumpEpoch();
    renderAll();
    return;
  }
  if (pg.kind !== 'steps') return;
  const active = getActiveStepObj();
  if (!active) return;
  const { step } = active;
  const cur = state.overrides[step.id] || {};
  const curCam = getStepCamera(step);
  const stepTargets = resolveCanonicalStepSnapTargets(step);
  pushUndo();
  const nextAz = snapOn
    ? stepCanonicalAzimuth(curCam.az, stepDir, stepTargets.snapAzimuths)
    : rotateCameraAzimuth(curCam.az, deltaDeg);
  const nextCorner = findCanonicalCornerForAzimuth(nextAz, stepTargets.snapAzimuths);
  const nextOv = {
    ...cur,
    side: curCam.side || 'top',
    az: nextAz,
    el: curCam.el ?? ((curCam.side || 'top') === 'bottom' ? stepTargets.bottomElevation : stepTargets.topElevation),
  };
  if (nextCorner) nextOv.corner = nextCorner;
  else delete nextOv.corner;
  state.overrides[step.id] = nextOv;
  renderAll();
}

function flipActiveCameraSide() {
  if (!state.model) return;
  const pg = state.pages[state.pageIdx];
  if (!pg) return;
  if (pg.kind === 'cover' || pg.kind === 'complete') {
    const isCover = pg.kind === 'cover';
    if (isCover) state.coverMeta = normalizeCoverMeta(state.coverMeta, !state.wordlessMode);
    else state.completeMeta = normalizeCompleteMeta(state.completeMeta);
    const meta = isCover ? state.coverMeta : state.completeMeta;
    const defaults = isCover ? createDefaultCoverMeta() : createDefaultCompleteMeta();
    const heroTargets = resolveCanonicalHeroSnapTargets(defaults.az, defaults.el);
    pushUndo();
    meta.az = rotateCameraAzimuth(meta.az, 180);
    meta.el = clampCoverElevation(
      meta.el < 0
        ? (Math.abs(meta.el) || heroTargets.topElevation)
        : -(Math.abs(meta.el) || heroTargets.topElevation),
    );
    overviewThumbCache.bumpEpoch();
    renderAll();
    return;
  }
  if (pg.kind !== 'steps') return;
  const active = getActiveStepObj();
  if (!active) return;
  const { step } = active;
  const cur = state.overrides[step.id] || {};
  const curCam = getStepCamera(step);
  const stepTargets = resolveCanonicalStepSnapTargets(step);
  const nextSide = curCam.side === 'bottom' ? 'top' : 'bottom';
  const nextAz = rotateCameraAzimuth(curCam.az, 180);
  const nextEl = nextSide === 'bottom' ? stepTargets.bottomElevation : stepTargets.topElevation;
  const matched = findCanonicalCornerForAzimuth(nextAz, stepTargets.snapAzimuths);
  pushUndo();
  const nextOv = {
    ...cur,
    side: nextSide,
    az: nextAz,
    el: nextEl,
  };
  if (matched) nextOv.corner = matched;
  else delete nextOv.corner;
  state.overrides[step.id] = nextOv;
  renderAll();
}

function resetActiveCamera() {
  if (!state.model) return;
  const pg = state.pages[state.pageIdx];
  if (!pg) return;
  if (pg.kind === 'cover' || pg.kind === 'complete') {
    const isCover = pg.kind === 'cover';
    if (isCover) state.coverMeta = normalizeCoverMeta(state.coverMeta, !state.wordlessMode);
    else state.completeMeta = normalizeCompleteMeta(state.completeMeta);
    const meta = isCover ? state.coverMeta : state.completeMeta;
    const defaults = isCover ? createDefaultCoverMeta() : createDefaultCompleteMeta();
    if (!isHeroCameraCustomized(meta, defaults)) return;
    pushUndo();
    meta.az = defaults.az;
    meta.el = defaults.el;
    meta.zoom = defaults.zoom;
    showToast(`Reset ${isCover ? 'Cover' : 'Build Complete'} camera.`);
    renderAll();
    return;
  }
  if (pg.kind !== 'steps') return;
  const active = getActiveStepObj();
  if (!active) return;
  const { ch, step } = active;
  const ov = state.overrides[step.id] || {};
  const isMfBuild = Boolean((step.isStandaloneFigure || ch.kind === 'minifigure') && !step.isMinifigPoseStep);
  const caps = resolveStepToolbarCapabilities({
    isMinifigBuild: isMfBuild,
    minifigStyle: isMfBuild ? getEffectiveMinifigStyle(step) : 'classic',
    hasSubassembly: Boolean(step.subassembly),
    override: ov,
  });
  if (!caps.hasCustomCameraAny) return;
  pushUndo();
  state.overrides[step.id] = clearStepCameraOverride(state.overrides[step.id], true);
  showToast(`Reset camera for Step ${step.num}.`);
  renderAll();
}

function cycleActiveStepSlot(delta: any) {
  if (!state.model) return;
  const pg = state.pages[state.pageIdx];
  if (!pg || pg.kind !== 'steps' || !pg.slots || pg.slots.length <= 1) return;
  const curIdx = Math.max(0, pg.slots.findIndex((sl: any) => sl.step.id === state.selectedStepId));
  const nextIdx = (curIdx + delta + pg.slots.length) % pg.slots.length;
  state.selectedStepId = pg.slots[nextIdx].step.id;
  state.selectedPartIds.clear();
  renderAll();
}

function nudgeSelectedPartsByKeyboard(dx: any, dy: any, dz: any) {
  if (!state.model || state.mode !== 'parts' || state.selectedPartIds.size === 0) return;
  const active = getActiveStepObj();
  if (!active) return;
  const { step } = active;
  pushUndo();
  const curOv = state.overrides[step.id] || {};
  const baseDef = getBaseDefaultPartOffsets(step);
  const po = { ...(curOv.partOffsets || {}) };
  for (const id of state.selectedPartIds) {
    const cur = po[id] || baseDef?.[id] || { x: 0, y: 0, z: 0, tilt: 0, arrow: true };
    po[id] = { x: cur.x + dx, y: cur.y + dy, z: cur.z + dz, tilt: cur.tilt, arrow: cur.arrow };
  }
  state.overrides[step.id] = { ...curOv, partOffsets: po };
  renderAll();
}

function toggleSelectedPartsArrow() {
  if (!state.model || state.mode !== 'parts' || state.selectedPartIds.size === 0) return;
  const active = getActiveStepObj();
  if (!active) return;
  const { step } = active;
  const firstId = Array.from<any>(state.selectedPartIds)[0];
  const curOv = state.overrides[step.id] || {};
  const baseDef = getBaseDefaultPartOffsets(step);
  const firstOv = curOv.partOffsets?.[firstId] || baseDef?.[firstId] || { x: 0, y: 0, z: 0, tilt: 0, arrow: true };
  const nextVal = firstOv.arrow === false;
  pushUndo();
  const po = { ...(curOv.partOffsets || {}) };
  for (const id of state.selectedPartIds) {
    const cur = po[id] || baseDef?.[id] || { x: 0, y: 0, z: 0, tilt: 0, arrow: true };
    po[id] = { ...cur, arrow: nextVal };
  }
  state.overrides[step.id] = { ...curOv, partOffsets: po };
  renderAll();
}

function syncShortcutTooltips() {
  const tip = (actionId: any, base: any) =>
    formatShortcutTooltip(base, getEffectiveShortcut(actionId, deps.getShortcutOverrides()), isMacShortcutsPlatform);
  const setTitle = (id: any, actionId: any, base: any) => {
    const el: any = document.getElementById(id);
    if (el) el.title = tip(actionId, base);
  };
  setTitle('btnUndo', 'undo', 'Undo');
  setTitle('btnRedo', 'redo', 'Redo');
  setTitle('btnOpenMenu', 'toggleMenu', getMenuToggleTooltipLabel(getSideMenuLayout()).base);
  setTitle('btnStylePop', 'toggleStyle', 'Style & Themes');
  setTitle('btnHeaderExport', 'openExport', 'Print or export');
  setTitle('firstPage', 'pageFirst', 'First Page');
  setTitle('prevPage', 'pagePrev', 'Previous Page');
  setTitle('nextPage', 'pageNext', 'Next Page');
  setTitle('lastPage', 'pageLast', 'Last Page');
  setTitle('btnZoomOut', 'zoomOut', 'Zoom Page View Out');
  setTitle('btnZoomFit', 'zoomReset', 'Reset Page View Zoom');
  setTitle('btnZoomIn', 'zoomIn', 'Zoom Page View In');
  setTitle('menuImportBtn', 'importFile', 'Import Model or Project');
  setTitle('btnExpProjectBiw', 'exportProject', 'Export as Project (.biw)');
  setTitle('menuPageSetupBtn', 'openPageSetup', 'Page Setup');
  setTitle('menuStyleBtn', 'toggleStyle', 'Style & Themes');
  setTitle('menuPrintBtn', 'openExport', 'Export & Print');
  setTitle('btnSettingsBricksLib', 'openBricksLibrary', 'Bricks Library');
  setTitle('btnSettingsShortcuts', 'openShortcuts', 'Keyboard Shortcuts');

  const curPage = state.pages[state.pageIdx];
  if (curPage) {
    syncModePillButtons(curPage);
    const fullLabel = `${curPage.label} · ${curPage.num}/${state.pages.length}`;
    const ovBtn: any = document.getElementById('btnPageOverview');
    if (ovBtn) ovBtn.title = tip('toggleOverview', fullLabel);
  }
}

function isShortcutsModalOpen() {
  const modal: any = document.getElementById('shortcutsModal');
  return Boolean(modal && !modal.classList.contains('hidden'));
}

function stopShortcutRecording() {
  if (!shortcutUiState.recordingActionId && !shortcutUiState.pendingConflict && !shortcutUiState.validationMsg) return;
  shortcutUiState.recordingActionId = null;
  shortcutUiState.pendingConflict = null;
  shortcutUiState.validationMsg = null;
  if (isShortcutsModalOpen()) renderKeyboardShortcutsPanel();
}

function persistAndRefreshShortcuts() {
  saveShortcutOverridesToStorage(deps.getShortcutOverrides());
  syncShortcutTooltips();
  syncKeyboardShortcutsMenuSummary();
  if (isShortcutsModalOpen()) renderKeyboardShortcutsPanel();
}

function syncKeyboardShortcutsMenuSummary() {
  const customCount = countCustomizedShortcuts(deps.getShortcutOverrides());
  const badgeEl: any = document.getElementById('settingsShortcutsCustomBadge');
  if (badgeEl) {
    badgeEl.textContent = customCount > 0 ? `${customCount} custom` : '';
    badgeEl.classList.toggle('hidden', customCount === 0);
  }
  const modalBadgeEl: any = document.getElementById('shortcutsModalCustomBadge');
  if (modalBadgeEl) {
    modalBadgeEl.textContent = `${customCount} custom`;
    modalBadgeEl.classList.toggle('hidden', customCount === 0);
  }

  const resetAllBtn: any = document.getElementById('btnResetAllShortcuts');
  if (resetAllBtn) {
    resetAllBtn.disabled = customCount === 0;
    resetAllBtn.className = customCount > 0
      ? 'px-3.5 py-2.5 rounded-md border border-[var(--warning)]/35 bg-[var(--warning-soft)] text-[var(--warning)] hover:bg-[var(--warning)] hover:text-white font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer'
      : 'px-3.5 py-2.5 rounded-md border border-[var(--border)] bg-[var(--card)] font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-45 disabled:cursor-not-allowed';
  }
  applyDestructiveNoticeToEl('shortcutsResetAllNotice', getResetAllShortcutsNotice(customCount));

  if (isShortcutsModalOpen()) {
    renderKeyboardShortcutsPanel();
  }
}

function renderKeyboardShortcutsPanel() {
  const listEl: any = document.getElementById('shortcutsGroupsList');
  const conflictEl: any = document.getElementById('shortcutsConflictBanner');
  if (!listEl) return;

  if (conflictEl) {
    const c = shortcutUiState.pendingConflict;
    if (c) {
      const targetDef = (SHORTCUT_ACTION_MAP as Record<string, any>)[c.actionId];
      const otherDef = (SHORTCUT_ACTION_MAP as Record<string, any>)[c.conflictActionId];
      const keyTxt = formatShortcutCombo(c.combo, isMacShortcutsPlatform);
      conflictEl.innerHTML = `
        <div class="font-semibold leading-snug">
          <kbd class="shortcut-kbd-inline">${escHtml(keyTxt)}</kbd> is already assigned to <strong>${escHtml(otherDef?.label || c.conflictActionId)}</strong>.
        </div>
        <div class="flex items-center gap-1.5 flex-wrap">
          <button type="button" id="btnShortcutConflictReplace" class="px-2.5 py-1 rounded-md bg-[var(--warning)] text-white font-semibold cursor-pointer">Assign to ${escHtml(targetDef?.label || 'Action')} &amp; Unbind</button>
          <button type="button" id="btnShortcutConflictCancel" class="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] font-semibold cursor-pointer">Cancel</button>
        </div>`;
      conflictEl.classList.remove('hidden');
      const repBtn: any = conflictEl.querySelector('#btnShortcutConflictReplace');
      if (repBtn) {
        repBtn.onclick = () => {
          const res = setShortcutOverride(deps.getShortcutOverrides(), c.actionId, c.combo, { unbindConflicting: true });
          deps.setShortcutOverrides(res.overrides);
          shortcutUiState.recordingActionId = null;
          shortcutUiState.pendingConflict = null;
          shortcutUiState.validationMsg = null;
          persistAndRefreshShortcuts();
          showToast(`Assigned ${keyTxt} to ${targetDef?.label || 'action'} (unbound ${otherDef?.label || 'previous'}).`);
        };
      }
      const canBtn: any = conflictEl.querySelector('#btnShortcutConflictCancel');
      if (canBtn) {
        canBtn.onclick = () => {
          shortcutUiState.pendingConflict = null;
          shortcutUiState.validationMsg = null;
          renderKeyboardShortcutsPanel();
        };
      }
    } else {
      conflictEl.classList.add('hidden');
      conflictEl.innerHTML = '';
    }
  }

  const filtered = filterShortcutActions(shortcutUiState.query, deps.getShortcutOverrides(), isMacShortcutsPlatform);
  if (filtered.length === 0) {
    listEl.innerHTML = `<p class="py-8 text-center text-xs text-[var(--muted-foreground)]">No shortcuts match &ldquo;${escHtml(shortcutUiState.query)}&rdquo;.</p>`;
    return;
  }

  const byCategory = new Map<any, any>();
  for (const act of filtered) {
    if (!byCategory.has(act.category)) byCategory.set(act.category, []);
    byCategory.get(act.category).push(act);
  }

  const icoReset = '<svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
  const sectionsHtml: any[] = [];

  for (const cat of SHORTCUT_CATEGORIES) {
    const items = byCategory.get(cat.id);
    if (!items || items.length === 0) continue;
    const rowsHtml = items.map((act: any) => {
      const eff = getEffectiveShortcut(act.id, deps.getShortcutOverrides());
      const customized = isShortcutCustomized(act.id, deps.getShortcutOverrides());
      const isRec = shortcutUiState.recordingActionId === act.id;
      const formatted = eff ? formatShortcutCombo(eff, isMacShortcutsPlatform) : 'Unbound';
      const defaultFormatted = formatShortcutCombo(act.defaultCombo, isMacShortcutsPlatform);
      const secondaryHint =
        !customized && act.secondaryDefaultCombo && !(act.secondaryNonMacOnly && isMacShortcutsPlatform)
          ? `also ${formatShortcutCombo(act.secondaryDefaultCombo, isMacShortcutsPlatform)}`
          : '';
      const recStripHtml = isRec
        ? `<div class="mt-2 pt-2 border-t border-[var(--border)] flex items-center justify-between gap-2 flex-wrap">
            <span class="text-xs font-medium ${shortcutUiState.validationMsg ? 'text-[var(--danger)]' : 'text-[var(--primary-ink)]'}">${escHtml(shortcutUiState.validationMsg || 'Press any key or combo…')}</span>
            <div class="flex items-center gap-1.5 shrink-0">
              ${eff ? `<button type="button" data-shortcut-clear="${act.id}" class="shortcut-clear-btn px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] text-xs font-semibold cursor-pointer">Clear</button>` : ''}
              ${customized ? `<button type="button" data-shortcut-reset="${act.id}" class="shortcut-reset-btn px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] text-xs font-semibold cursor-pointer">Default</button>` : ''}
              <button type="button" data-shortcut-cancel="${act.id}" class="shortcut-cancel-btn px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] text-xs font-semibold cursor-pointer">Cancel</button>
            </div>
          </div>`
        : '';

      return `<div class="rounded-lg px-3 py-2.5 transition-colors border ${isRec ? 'bg-[var(--primary-soft)] border-[var(--primary-border)]' : 'border-transparent hover:bg-[var(--surface-sunken)]/75'}">
        <div class="flex items-center justify-between gap-3">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-xs font-semibold text-[var(--foreground)]">${escHtml(act.label)}</span>
              ${secondaryHint ? `<span class="text-[11px] font-mono text-[var(--muted-foreground)]">${escHtml(secondaryHint)}</span>` : ''}
            </div>
            <div class="text-xs text-[var(--muted-foreground)] leading-snug mt-0.5">${escHtml(act.description)}</div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-shortcut-record="${act.id}" title="${escHtml(isRec ? 'Listening for keys…' : `${act.label}: click to customize (default ${defaultFormatted})`)}" aria-pressed="${isRec ? 'true' : 'false'}" class="shortcut-kbd-btn cursor-pointer" data-recording="${isRec ? 'true' : 'false'}" data-customized="${customized ? 'true' : 'false'}" data-unbound="${eff === null ? 'true' : 'false'}">${escHtml(isRec ? 'Press keys…' : formatted)}</button>
            ${customized && !isRec ? `<button type="button" data-shortcut-reset="${act.id}" title="${escHtml(`Reset ${act.label} to default (${defaultFormatted})`)}" aria-label="${escHtml(`Reset ${act.label} to default`)}" class="shortcut-reset-btn w-6 h-6 rounded border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] hover:text-[var(--primary-ink)] text-[var(--muted-foreground)] flex items-center justify-center shrink-0 transition-colors cursor-pointer">${icoReset}</button>` : ''}
          </div>
        </div>
        ${recStripHtml}
      </div>`;
    }).join('');

    sectionsHtml.push(`<section class="space-y-1.5">
      <div class="px-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">${escHtml(cat.label)}</div>
      <div class="rounded-lg border border-[var(--border)] bg-[var(--card)] divide-y divide-[var(--border)]/60 p-1">${rowsHtml}</div>
    </section>`);
  }

  listEl.innerHTML = sectionsHtml.join('');

  listEl.querySelectorAll('[data-shortcut-record]').forEach((btn: any) => {
    btn.onclick = () => {
      const actionId = btn.getAttribute('data-shortcut-record');
      if (!actionId) return;
      if (shortcutUiState.recordingActionId === actionId) {
        stopShortcutRecording();
      } else {
        shortcutUiState.recordingActionId = actionId;
        shortcutUiState.pendingConflict = null;
        shortcutUiState.validationMsg = null;
        renderKeyboardShortcutsPanel();
      }
    };
  });

  listEl.querySelectorAll('.shortcut-clear-btn').forEach((btn: any) => {
    btn.onclick = () => {
      const actionId = btn.getAttribute('data-shortcut-clear');
      if (!actionId) return;
      const res = setShortcutOverride(deps.getShortcutOverrides(), actionId, null);
      deps.setShortcutOverrides(res.overrides);
      shortcutUiState.recordingActionId = null;
      shortcutUiState.pendingConflict = null;
      shortcutUiState.validationMsg = null;
      persistAndRefreshShortcuts();
      showToast(`Cleared shortcut for ${(SHORTCUT_ACTION_MAP as Record<string, any>)[actionId]?.label || 'action'}.`);
    };
  });

  listEl.querySelectorAll('.shortcut-reset-btn').forEach((btn: any) => {
    btn.onclick = () => {
      const actionId = btn.getAttribute('data-shortcut-reset');
      if (!actionId) return;
      const res = resetShortcutOverride(deps.getShortcutOverrides(), actionId);
      deps.setShortcutOverrides(res.overrides);
      shortcutUiState.recordingActionId = null;
      shortcutUiState.pendingConflict = null;
      shortcutUiState.validationMsg = null;
      persistAndRefreshShortcuts();
      const def = (SHORTCUT_ACTION_MAP as Record<string, any>)[actionId];
      const unboundDef = res.unboundActionId ? (SHORTCUT_ACTION_MAP as Record<string, any>)[res.unboundActionId] : null;
      showToast(
        unboundDef
          ? `Reset ${def?.label || 'shortcut'} to ${formatShortcutCombo(def?.defaultCombo, isMacShortcutsPlatform)} (unbound ${unboundDef.label}).`
          : `Reset ${def?.label || 'shortcut'} to default.`,
      );
    };
  });

  listEl.querySelectorAll('.shortcut-cancel-btn').forEach((btn: any) => {
    btn.onclick = () => stopShortcutRecording();
  });
}

let shortcutsReturnToSettings = false;

function syncShortcutsSettingsBackChrome() {
  const backBtn: any = document.getElementById('btnBackShortcutsSettings');
  if (backBtn) backBtn.classList.toggle('hidden', !shortcutsReturnToSettings);
  const doneBtn: any = document.getElementById('shortcutsDoneBtn');
  if (doneBtn) doneBtn.textContent = 'Done';
}

function openShortcutsModal(opts: any = null) {
  closeMenu();
  shortcutsReturnToSettings = Boolean(opts && opts.returnToSettings);
  syncShortcutsSettingsBackChrome();
  const modal: any = document.getElementById('shortcutsModal');
  if (modal) modal.classList.remove('hidden');
  syncKeyboardShortcutsMenuSummary();
  renderSettingsModalUI();
  syncAppUrlHash();
  requestAnimationFrame(() => {
    (document.getElementById('shortcutsSearchInput') as any)?.focus();
  });
}

function closeShortcutsModal(opts: any = null) {
  const shouldReturnToSettings = shortcutsReturnToSettings && !(opts && opts.skipReturnToSettings);
  shortcutsReturnToSettings = false;
  syncShortcutsSettingsBackChrome();
  stopShortcutRecording();
  const modal: any = document.getElementById('shortcutsModal');
  if (modal) modal.classList.add('hidden');
  if (shouldReturnToSettings) {
    openSettingsModal();
  } else {
    syncAppUrlHash();
  }
}

const btnSettingsShortcutsEl: any = document.getElementById('btnSettingsShortcuts');
if (btnSettingsShortcutsEl) {
  btnSettingsShortcutsEl.onclick = () => {
    closeSettingsModal();
    openShortcutsModal({ returnToSettings: true });
  };
}
const btnBackShortcutsSettingsEl: any = document.getElementById('btnBackShortcutsSettings');
if (btnBackShortcutsSettingsEl) {
  btnBackShortcutsSettingsEl.onclick = () => closeShortcutsModal();
}
const btnCloseShortcutsEl: any = document.getElementById('btnCloseShortcuts');
if (btnCloseShortcutsEl) {
  btnCloseShortcutsEl.onclick = () => closeShortcutsModal();
}
const shortcutsDoneBtnEl: any = document.getElementById('shortcutsDoneBtn');
if (shortcutsDoneBtnEl) {
  shortcutsDoneBtnEl.onclick = () => closeShortcutsModal();
}
const shortcutsModalEl: any = document.getElementById('shortcutsModal');
if (shortcutsModalEl) {
  shortcutsModalEl.onclick = (e: any) => {
    if (e.target.id === 'shortcutsModal') closeShortcutsModal();
  };
}

const shortcutsSearchInputEl: any = document.getElementById('shortcutsSearchInput');
const shortcutsSearchClearBtnEl: any = document.getElementById('shortcutsSearchClearBtn');
if (shortcutsSearchInputEl) {
  shortcutsSearchInputEl.onfocus = () => stopShortcutRecording();
  shortcutsSearchInputEl.oninput = (e: any) => {
    shortcutUiState.query = e.target.value || '';
    if (shortcutsSearchClearBtnEl) shortcutsSearchClearBtnEl.classList.toggle('hidden', !shortcutUiState.query);
    renderKeyboardShortcutsPanel();
  };
}
if (shortcutsSearchClearBtnEl) {
  shortcutsSearchClearBtnEl.onclick = () => {
    shortcutUiState.query = '';
    if (shortcutsSearchInputEl) {
      shortcutsSearchInputEl.value = '';
      shortcutsSearchInputEl.focus();
    }
    shortcutsSearchClearBtnEl.classList.add('hidden');
    renderKeyboardShortcutsPanel();
  };
}

const btnResetAllShortcutsEl: any = document.getElementById('btnResetAllShortcuts');
if (btnResetAllShortcutsEl) {
  btnResetAllShortcutsEl.onclick = () => {
    const prevCount = countCustomizedShortcuts(deps.getShortcutOverrides());
    if (prevCount === 0) return;
    deps.setShortcutOverrides(resetAllShortcutOverrides());
    shortcutUiState.recordingActionId = null;
    shortcutUiState.pendingConflict = null;
    shortcutUiState.validationMsg = null;
    persistAndRefreshShortcuts();
    showToast(`Reset ${prevCount} custom shortcut${prevCount === 1 ? '' : 's'} to defaults.`);
  };
}

function getActiveShortcutBlockingSurface() {
  const isOpen = (id: any) => {
    const el: any = document.getElementById(id);
    return Boolean(el && !el.classList.contains('hidden'));
  };
  if (isConfirmActionDialogOpen()) return 'confirmAction';
  if (isInteractiveHtmlPreviewOpen()) return 'export';
  if (isOpen('debugReportModal')) return 'shortcuts';
  if (isOpen('settingsModal')) return 'shortcuts';
  if (isShortcutsModalOpen()) return 'shortcuts';
  if (isBricksLibraryModalOpen()) return 'bricksLibrary';
  if (isOpen('applyAngleModal')) return 'applyAngle';
  if (isBomSetupModalOpen()) return 'bomSetup';
  if (isOpen('pageSetupModal')) return 'pageSetup';
  if (isOpen('exportModal')) return 'export';
  if (isOpen('errorsModal')) return 'errors';
  if (isOpen('openModelModal')) return 'openModel';
  if (isOpen('missingPartsModal')) return 'missingParts';
  if (isOpen('importModal')) return 'import';
  if (isOpen('importWizardModal')) return 'import';
  if (importWizardState.active && importWizardState.subpage === 'style') return 'import';
  if (isOverviewModalOpen()) return 'overview';
  if (isMenuOpen()) return 'menu';
  return 'none';
}

function handleGlobalEscapeKey() {
  const isOpen = (id: any) => {
    const el: any = document.getElementById(id);
    return Boolean(el && !el.classList.contains('hidden'));
  };
  if (isConfirmActionDialogOpen()) {
    closeConfirmActionDialog(false);
    return true;
  }
  if (isInteractiveHtmlPreviewOpen()) {
    closeInteractiveHtmlPreview();
    return true;
  }
  if (isOpen('debugReportModal')) {
    closeDebugReportModal();
    return true;
  }
  if (isOpen('settingsModal')) {
    closeSettingsModal();
    return true;
  }
  if (shortcutUiState.recordingActionId || shortcutUiState.pendingConflict) {
    stopShortcutRecording();
    return true;
  }
  if (isShortcutsModalOpen()) {
    closeShortcutsModal();
    return true;
  }
  if (isPageBreakHelpTooltipOpen()) {
    hidePageBreakHelpTooltip();
    return true;
  }
  if (isBricksLibraryModalOpen() && libUiState.colorFilterOpen) {
    setLibColorFilterOpen(false);
    return true;
  }
  if (isBricksLibraryModalOpen() && libUiState.colorPickerOpen) {
    setLibColorPickerOpen(false);
    return true;
  }
  if (isBricksLibraryModalOpen() && libUiState.mobilePreviewPageActive && window.innerWidth < 768) {
    closeLibPartPreview();
    return true;
  }
  if (isBricksLibraryModalOpen()) {
    closeBricksLibraryModal();
    return true;
  }
  if (isOpen('applyAngleModal')) {
    closeApplyAngleModal();
    return true;
  }
  if (isBomSetupModalOpen()) {
    closeBomSetupModal();
    return true;
  }
  if (isOpen('pageSetupModal')) {
    closePageSetupModal();
    return true;
  }
  if (isOpen('exportModal')) {
    if (!isPrintPrepActive) closeExportModal();
    return true;
  }
  if (isOpen('errorsModal')) {
    document.getElementById('errorsModal')?.classList.add('hidden');
    return true;
  }
  if (isOpen('openModelModal')) {
    closeOpenModelModal();
    return true;
  }
  if (isOpen('missingPartsModal')) {
    if (!mpState.fetching) closeMissingPartsPrompt(false);
    return true;
  }
  if (isOpen('importModal')) {
    closeImportAssistant(false);
    return true;
  }
  const themeCtxMenu: any = document.getElementById('themeCardContextMenu');
  if (themeCtxMenu && !themeCtxMenu.classList.contains('hidden')) {
    closeThemeCardContextMenu();
    return true;
  }
  if (stylePopEl && !stylePopEl.classList.contains('hidden')) {
    handleStyleBackAction();
    return true;
  }
  if (isOpen('importWizardModal')) {
    cancelImportWizard();
    return true;
  }
  if (isOverviewModalOpen()) {
    closeOverviewModal();
    return true;
  }
  if (isOpen('stepNoteDialogModal')) {
    closeStepNoteDialog();
    return true;
  }
  if (isOpen('pageEditDialogModal')) {
    closePageEditDialog();
    return true;
  }
  if (isOpen('navHelpModal')) {
    closeNavHelpModal();
    return true;
  }
  if (isContextMenuOverlayOpen()) {
    closeContextMenuOverlay();
    return true;
  }
  if (isMenuOpen()) {
    closeMenu();
    return true;
  }
  if (state.model && (state.selectionKind !== 'none' || state.selectedPartIds.size > 0 || state.mode !== 'pan')) {
    clearSelection();
    return true;
  }
  return false;
}

function executeShortcutAction(actionId: any) {
  switch (actionId) {
    case 'undo':
      performUndo({ announce: true });
      return;
    case 'redo':
      performRedo({ announce: true });
      return;
    case 'pagePrev':
      navigatePage('prev');
      return;
    case 'pageNext':
      navigatePage('next');
      return;
    case 'pageFirst':
      navigatePage('first');
      return;
    case 'pageLast':
      navigatePage('last');
      return;
    case 'stepPrevSlot':
      cycleActiveStepSlot(-1);
      return;
    case 'stepNextSlot':
      cycleActiveStepSlot(1);
      return;
    case 'zoomIn':
      setZoom(state.zoom * 1.22);
      return;
    case 'zoomOut':
      setZoom(state.zoom * 0.82);
      return;
    case 'zoomReset':
      resetZoom();
      return;
    case 'modePan':
      switchStudioMode('pan');
      return;
    case 'modeParts':
      switchStudioMode('parts');
      return;
    case 'modeStepCamera':
      switchStudioMode('step');
      return;
    case 'modePage':
      switchStudioMode('page');
      return;
    case 'cameraRotateLeft':
      rotateActiveCameraByStep(-1);
      return;
    case 'cameraRotateRight':
      rotateActiveCameraByStep(1);
      return;
    case 'cameraFlipSide':
      flipActiveCameraSide();
      return;
    case 'cameraReset':
      resetActiveCamera();
      return;
    case 'togglePageBreak': {
      const active = getActiveStepObj();
      if (active) toggleStepPageBreak(active.step, { ch: active.ch, followToggledStep: true });
      return;
    }
    case 'partNudgeUp':
      nudgeSelectedPartsByKeyboard(0, 20, 0);
      return;
    case 'partNudgeDown':
      nudgeSelectedPartsByKeyboard(0, -20, 0);
      return;
    case 'partNudgeLeft':
      nudgeSelectedPartsByKeyboard(-20, 0, 0);
      return;
    case 'partNudgeRight':
      nudgeSelectedPartsByKeyboard(20, 0, 0);
      return;
    case 'partToggleArrow':
      toggleSelectedPartsArrow();
      return;
    case 'toggleMenu':
      toggleMenu();
      return;
    case 'toggleOverview':
      if (isOverviewModalOpen()) closeOverviewModal();
      else openOverviewModal();
      return;
    case 'toggleStyle':
      if (isMenuOpen()) closeMenu();
      setStylePopoverOpen(Boolean(stylePopEl && stylePopEl.classList.contains('hidden')));
      return;
    case 'openPageSetup': {
      const el: any = document.getElementById('pageSetupModal');
      if (el && !el.classList.contains('hidden')) closePageSetupModal();
      else openPageSetupModal();
      return;
    }
    case 'openBomSetup':
      if (isBomSetupModalOpen()) closeBomSetupModal();
      else if (canOpenExtraPageSettings(state, 'bom', Boolean(state.model))) openBomSetupModal();
      return;
    case 'openBricksLibrary':
      if (isBricksLibraryModalOpen()) closeBricksLibraryModal();
      else openBricksLibraryModal();
      return;
    case 'importFile': {
      const el: any = document.getElementById('openModelModal');
      if (el && !el.classList.contains('hidden')) closeOpenModelModal();
      else openOpenModelModal();
      return;
    }
    case 'exportProject':
      exportProjectFile();
      return;
    case 'openExport': {
      const el: any = document.getElementById('exportModal');
      if (el && !el.classList.contains('hidden')) {
        if (!isPrintPrepActive) el.classList.add('hidden');
      } else {
        openExportModal();
      }
      return;
    }
    case 'openShortcuts':
      if (isShortcutsModalOpen()) closeShortcutsModal();
      else openShortcutsModal();
      return;
  }
}

document.addEventListener('keydown', (e: any) => {
  // 1. Live shortcut recording inside the Keyboard Shortcuts screen modal
  if (shortcutUiState.recordingActionId) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      stopShortcutRecording();
      return;
    }
    const combo = eventToCanonicalCombo(e, isMacShortcutsPlatform);
    if (!combo) return; // Waiting for non-modifier key
    e.preventDefault();
    e.stopPropagation();

    const checked = validateRecordedCombo(combo);
    if (!checked.valid) {
      shortcutUiState.validationMsg = checked.reason;
      shortcutUiState.pendingConflict = null;
      renderKeyboardShortcutsPanel();
      return;
    }

    const actionId = shortcutUiState.recordingActionId;
    const conflictId = findShortcutConflict(checked.combo, actionId, deps.getShortcutOverrides());
    if (conflictId) {
      shortcutUiState.pendingConflict = {
        actionId,
        combo: checked.combo,
        conflictActionId: conflictId,
      };
      shortcutUiState.validationMsg = null;
      renderKeyboardShortcutsPanel();
      document.getElementById('shortcutsConflictBanner')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    const res = setShortcutOverride(deps.getShortcutOverrides(), actionId, checked.combo);
    deps.setShortcutOverrides(res.overrides);
    shortcutUiState.recordingActionId = null;
    shortcutUiState.pendingConflict = null;
    shortcutUiState.validationMsg = null;
    persistAndRefreshShortcuts();
    const def = (SHORTCUT_ACTION_MAP as Record<string, any>)[actionId];
    showToast(`Set ${def?.label || 'shortcut'} to ${formatShortcutCombo(checked.combo, isMacShortcutsPlatform)}.`);
    return;
  }

  // 2. Universal hierarchical Escape dismiss (works even inside inputs inside modals)
  if (e.key === 'Escape') {
    if (handleGlobalEscapeKey()) {
      e.preventDefault();
    }
    return;
  }

  // 3. Never hijack typing, sliders, selects, or native text-field undo/redo
  if (e.isComposing || isEditableEventTarget(e.target)) return;

  // Preserve native button/checkbox/link activation for unmodified Space or Enter
  if (
    !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey
    && (e.key === ' ' || e.key === 'Enter')
    && isInteractiveActivationTarget(e.target)
  ) {
    return;
  }

  const curPage = state.pages[state.pageIdx] || null;
  const actionId = resolveShortcutActionForEvent(e, deps.getShortcutOverrides(), {
    blockingSurface: getActiveShortcutBlockingSurface() as any,
    hasModel: Boolean(state.model),
    pageKind: curPage?.kind || null,
    mode: state.mode,
    selectedPartCount: state.selectedPartIds.size,
    showPartsList: Boolean(state.showPartsList),
    isRepeat: Boolean(e.repeat),
    isMac: isMacShortcutsPlatform,
  });

  if (!actionId) return;
  e.preventDefault();
  executeShortcutAction(actionId);
});

syncShortcutTooltips();
syncKeyboardShortcutsMenuSummary();

// Delegated hover, keyboard focus, and outside-click handlers for Page Break `?` help buttons
document.addEventListener('pointerover', (e: any) => {
  if (e.pointerType === 'touch') return;
  const target = e.target;
  if (!(target instanceof Element)) return;
  if (target.closest('#pageBreakHelpTooltip')) {
    if (pageBreakHelpState.hideTimer) {
      clearTimeout(pageBreakHelpState.hideTimer);
      pageBreakHelpState.hideTimer = 0;
    }
    return;
  }
  const trigger: any = target.closest('.pb-help-btn');
  if (!trigger) return;
  if (pageBreakHelpState.hideTimer) {
    clearTimeout(pageBreakHelpState.hideTimer);
    pageBreakHelpState.hideTimer = 0;
  }
  if (pageBreakHelpState.pinned && pageBreakHelpState.activeTrigger !== trigger) return;
  if (!isPageBreakHelpTooltipOpen() || pageBreakHelpState.activeTrigger !== trigger) {
    showPageBreakHelpTooltip(trigger, {
      pinned: pageBreakHelpState.pinned && pageBreakHelpState.activeTrigger === trigger,
    });
  }
});

document.addEventListener('pointerout', (e: any) => {
  if (e.pointerType === 'touch') return;
  if (!isPageBreakHelpTooltipOpen() || pageBreakHelpState.pinned) return;
  const target = e.target;
  if (!(target instanceof Element)) return;
  const fromHelp: any = target.closest('.pb-help-btn') || target.closest('#pageBreakHelpTooltip');
  if (!fromHelp) return;
  const related = e.relatedTarget;
  if (
    related instanceof Element
    && (related.closest('.pb-help-btn') === pageBreakHelpState.activeTrigger || related.closest('#pageBreakHelpTooltip'))
  ) {
    return;
  }
  scheduleHidePageBreakHelpTooltip();
});

document.addEventListener('focusin', (e: any) => {
  const target = e.target;
  if (!(target instanceof Element)) return;
  const trigger: any = target.closest('.pb-help-btn');
  if (!trigger) {
    if (isPageBreakHelpTooltipOpen() && !pageBreakHelpState.pinned && !target.closest('#pageBreakHelpTooltip')) {
      hidePageBreakHelpTooltip();
    }
    return;
  }
  let isKeyboardFocus = false;
  try { isKeyboardFocus = trigger.matches(':focus-visible'); } catch {}
  if (!isKeyboardFocus) return;
  if (pageBreakHelpState.pinned && pageBreakHelpState.activeTrigger !== trigger) return;
  showPageBreakHelpTooltip(trigger, {
    pinned: pageBreakHelpState.pinned && pageBreakHelpState.activeTrigger === trigger,
  });
});

document.addEventListener('focusout', (e: any) => {
  if (!isPageBreakHelpTooltipOpen() || pageBreakHelpState.pinned) return;
  const target = e.target;
  if (!(target instanceof Element)) return;
  if (!target.closest('.pb-help-btn')) return;
  const related = e.relatedTarget;
  if (related instanceof Element && related.closest('#pageBreakHelpTooltip')) return;
  hidePageBreakHelpTooltip();
});

const dismissPageBreakHelpOnOutside = (e: any) => {
  if (!isPageBreakHelpTooltipOpen()) return;
  const target = e.target;
  if (
    target instanceof Element &&
    (target.closest('#pageBreakHelpTooltip') || target.closest('.pb-help-btn') || target.closest('#btnDebugCapture'))
  ) {
    return;
  }
  if (e.type === 'pointerdown' && pageBreakHelpState.pinned) {
    pageRenderer.setSuppressedBlankResetEvent(e);
  }
  hidePageBreakHelpTooltip();
};
document.addEventListener('pointerdown', dismissPageBreakHelpOnOutside, true);
document.addEventListener('click', dismissPageBreakHelpOnOutside, true);
window.addEventListener('resize', () => {
  if (isPageBreakHelpTooltipOpen()) hidePageBreakHelpTooltip();
});

const btnPageOverviewEl: any = document.getElementById('btnPageOverview');
if (btnPageOverviewEl) {
  const swipeTrackEl: HTMLElement | null = document.getElementById('pageOverviewSwipeTrack');
  let activePageSwipe: {
    pointerId: number;
    startX: number;
    startY: number;
    locked: boolean;
  } | null = null;
  let suppressOverviewClick = false;
  let suppressOverviewClickTimer: ReturnType<typeof setTimeout> | null = null;

  const scheduleSuppressOverviewClick = () => {
    suppressOverviewClick = true;
    if (suppressOverviewClickTimer) clearTimeout(suppressOverviewClickTimer);
    suppressOverviewClickTimer = setTimeout(() => {
      suppressOverviewClick = false;
      suppressOverviewClickTimer = null;
    }, 120);
  };

  const resetPageSwipeTrack = (animate: boolean) => {
    if (!swipeTrackEl) return;
    swipeTrackEl.style.transition = animate ? 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)' : '';
    swipeTrackEl.style.transform = '';
  };

  const cancelPageSwipe = (animate: boolean) => {
    if (!activePageSwipe) return;
    const pointerId = activePageSwipe.pointerId;
    activePageSwipe = null;
    try {
      if (btnPageOverviewEl.hasPointerCapture?.(pointerId)) {
        btnPageOverviewEl.releasePointerCapture?.(pointerId);
      }
    } catch {}
    resetPageSwipeTrack(animate);
  };

  btnPageOverviewEl.onclick = () => {
    if (suppressOverviewClick) {
      suppressOverviewClick = false;
      if (suppressOverviewClickTimer) {
        clearTimeout(suppressOverviewClickTimer);
        suppressOverviewClickTimer = null;
      }
      return;
    }
    openOverviewModal();
  };

  btnPageOverviewEl.addEventListener('pointerdown', (e: any) => {
    if (!state.model) return;
    if (e.isPrimary === false) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    activePageSwipe = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      locked: false,
    };
  });

  window.addEventListener('pointermove', (e: any) => {
    if (!activePageSwipe || e.pointerId !== activePageSwipe.pointerId) return;
    const dx = e.clientX - activePageSwipe.startX;
    const dy = e.clientY - activePageSwipe.startY;
    if (!activePageSwipe.locked) {
      const decision = shouldLockPageLabelSwipe(dx, dy);
      if (decision === 'abort') {
        cancelPageSwipe(true);
        return;
      }
      if (decision === 'pending') return;
      activePageSwipe.locked = true;
      try { btnPageOverviewEl.setPointerCapture?.(e.pointerId); } catch {}
      if (swipeTrackEl) swipeTrackEl.style.transition = 'none';
    }
    if (swipeTrackEl) {
      const navState = computePageNavigationState(state.pageIdx, state.pages.length);
      const offset = computePageLabelSwipeVisualOffset(dx, navState.canGoPrev, navState.canGoNext);
      swipeTrackEl.style.transform = offset !== 0 ? `translateX(${offset}px)` : '';
    }
  });

  window.addEventListener('pointerup', (e: any) => {
    if (!activePageSwipe || e.pointerId !== activePageSwipe.pointerId) return;
    const dx = e.clientX - activePageSwipe.startX;
    const dy = e.clientY - activePageSwipe.startY;
    const wasLocked = activePageSwipe.locked;
    cancelPageSwipe(true);

    const action = resolvePageLabelSwipeAction(dx, dy);
    if (action || wasLocked) {
      scheduleSuppressOverviewClick();
    }
    if (action) {
      navigatePage(action);
    }
  });

  window.addEventListener('pointercancel', (e: any) => {
    if (!activePageSwipe || e.pointerId !== activePageSwipe.pointerId) return;
    cancelPageSwipe(true);
  });

  window.addEventListener('blur', () => {
    cancelPageSwipe(false);
  });
}
(document.getElementById('btnCloseOverview') as any).onclick = () => closeOverviewModal();
(document.getElementById('overviewModal') as any).onclick = (e: any) => {
  if (e.target === e.currentTarget) closeOverviewModal();
};
const overviewListEl: any = document.getElementById('overviewList');
if (overviewListEl) {
  overviewListEl.addEventListener('scroll', () => {
    syncOverviewScrollButtons();
    if (isPageBreakHelpTooltipOpen()) hidePageBreakHelpTooltip();
  }, { passive: true });
  if (typeof ResizeObserver === 'function') {
    const overviewRo = new ResizeObserver(() => syncOverviewScrollButtons());
    overviewRo.observe(overviewListEl);
  }
}
const contextOverlayEl: any = document.getElementById('contextOverlay');
if (contextOverlayEl) {
  contextOverlayEl.addEventListener('scroll', () => {
    if (isPageBreakHelpTooltipOpen()) hidePageBreakHelpTooltip();
  }, { capture: true, passive: true });
}
const btnOverviewJumpTop: any = document.getElementById('btnOverviewJumpTop');
if (btnOverviewJumpTop) {
  btnOverviewJumpTop.onclick = () => scrollOverviewListTo('top');
}
const btnOverviewJumpBottom: any = document.getElementById('btnOverviewJumpBottom');
if (btnOverviewJumpBottom) {
  btnOverviewJumpBottom.onclick = () => scrollOverviewListTo('bottom');
}

(document.getElementById('btnUndo') as any).onclick = () => performUndo();
(document.getElementById('btnRedo') as any).onclick = () => performRedo();

// Apply Camera to Step Range Modal bindings
const applyAngleModalEl: any = document.getElementById('applyAngleModal');
if (applyAngleModalEl) {
  applyAngleModalEl.onclick = (e: any) => { if (e.target === applyAngleModalEl) closeApplyAngleModal(); };
}
const btnCloseApplyAngle: any = document.getElementById('btnCloseApplyAngle');
if (btnCloseApplyAngle) btnCloseApplyAngle.onclick = closeApplyAngleModal;
const btnCancelApplyAngle: any = document.getElementById('btnCancelApplyAngle');
if (btnCancelApplyAngle) btnCancelApplyAngle.onclick = closeApplyAngleModal;
const angleRangeMinEl: any = document.getElementById('angleRangeMin');
const angleRangeMaxEl: any = document.getElementById('angleRangeMax');
if (angleRangeMinEl) {
  angleRangeMinEl.oninput = (e: any) => {
    const val = Number(e.target.value);
    const maxBound = applyAngleState.allSteps.length > 0
      ? getAbsStepNum(applyAngleState.allSteps[applyAngleState.allSteps.length - 1].step)
      : val;
    const spans = stepSetToRangeSpans(applyAngleState.selection.selectedSteps, maxBound);
    const curHi = spans.length > 0 ? spans[spans.length - 1].end : val;
    setStepRangeSelectionSpan(applyAngleState.selection, Math.min(val, curHi), curHi);
    syncApplyAngleRangeUI();
  };
}
if (angleRangeMaxEl) {
  angleRangeMaxEl.oninput = (e: any) => {
    const val = Number(e.target.value);
    const maxBound = applyAngleState.allSteps.length > 0
      ? getAbsStepNum(applyAngleState.allSteps[applyAngleState.allSteps.length - 1].step)
      : val;
    const spans = stepSetToRangeSpans(applyAngleState.selection.selectedSteps, maxBound);
    const curLo = spans.length > 0 ? spans[0].start : val;
    setStepRangeSelectionSpan(applyAngleState.selection, curLo, Math.max(val, curLo));
    syncApplyAngleRangeUI();
  };
}
const btnAnglePresetFollowing: any = document.getElementById('btnAnglePresetFollowing');
if (btnAnglePresetFollowing) {
  btnAnglePresetFollowing.onclick = () => {
    const all = applyAngleState.allSteps;
    if (!all.length || !applyAngleState.sourceStep) return;
    setStepRangeSelectionSpan(
      applyAngleState.selection,
      getAbsStepNum(applyAngleState.sourceStep),
      getAbsStepNum(all[all.length - 1].step),
    );
    syncApplyAngleRangeUI();
  };
}
const btnAnglePresetSubmodel: any = document.getElementById('btnAnglePresetSubmodel');
if (btnAnglePresetSubmodel) {
  btnAnglePresetSubmodel.onclick = () => {
    const r = applyAngleState.sourceCh?.kind === 'submodel' ? getChapterAbsRange(applyAngleState.sourceCh) : null;
    if (!r) return;
    setStepRangeSelectionSpan(applyAngleState.selection, r.lo, r.hi);
    syncApplyAngleRangeUI();
  };
}
const btnAnglePresetSection: any = document.getElementById('btnAnglePresetSection');
if (btnAnglePresetSection) {
  btnAnglePresetSection.onclick = () => {
    const r = getSectionAbsRange(state.model?.chapters || [], applyAngleState.sourceCh);
    if (!r) return;
    setStepRangeSelectionSpan(applyAngleState.selection, r.lo, r.hi);
    syncApplyAngleRangeUI();
  };
}
const btnAnglePresetAll: any = document.getElementById('btnAnglePresetAll');
if (btnAnglePresetAll) {
  btnAnglePresetAll.onclick = () => {
    const all = applyAngleState.allSteps;
    if (!all.length) return;
    setStepRangeSelectionSpan(
      applyAngleState.selection,
      getAbsStepNum(all[0].step),
      getAbsStepNum(all[all.length - 1].step),
    );
    syncApplyAngleRangeUI();
  };
}
const applyCameraIncludeFramingEl: any = document.getElementById('applyCameraIncludeFraming');
if (applyCameraIncludeFramingEl) {
  applyCameraIncludeFramingEl.onchange = (e: any) => {
    applyAngleState.includeFraming = Boolean(e.target.checked);
    syncApplyAngleRangeUI();
  };
}
const btnConfirmApplyAngle: any = document.getElementById('btnConfirmApplyAngle');
if (btnConfirmApplyAngle) {
  btnConfirmApplyAngle.onclick = () => {
    if (!applyAngleState.camera || !applyAngleState.allSteps.length) return;
    if (applyAngleState.selection.selectedSteps.size === 0) return;
    pushUndo();
    const cameraPayload = applyAngleState.includeFraming
      ? {
          ...applyAngleState.camera,
          modelScale: applyAngleState.sourceModelScale,
          focusMode: applyAngleState.sourceFocusMode,
        }
      : applyAngleState.camera;
    const res = applyCameraAngleToStepSelection(
      applyAngleState.allSteps.map((x: any) => x.step),
      state.overrides,
      applyAngleState.selection.selectedSteps,
      cameraPayload,
    );
    state.overrides = res.overrides;
    closeApplyAngleModal();
    showToast(`Applied camera${applyAngleState.includeFraming ? ', zoom & framing' : ''} to ${res.appliedCount} step${res.appliedCount === 1 ? '' : 's'}.`);
    renderAll();
  };
}

// Top Contextual Bar: Navigation Help (?) + 3-dots Overflow Menu (⋯) + Dialogs
(document.getElementById('btnNavHelp') as any)?.addEventListener('click', (e: any) => {
  e.stopPropagation();
  openNavHelpModal();
});
(document.getElementById('closeNavHelpModal') as any)?.addEventListener('click', closeNavHelpModal);
(document.getElementById('navHelpDoneBtn') as any)?.addEventListener('click', closeNavHelpModal);
(document.getElementById('navHelpModal') as any)?.addEventListener('click', (e: any) => {
  if (e.target === e.currentTarget) closeNavHelpModal();
});

(document.getElementById('btnContextMenu') as any)?.addEventListener('click', (e: any) => {
  e.stopPropagation();
  toggleContextMenu();
});
document.addEventListener('pointerdown', (e: any) => {
  if (!isContextMenuOverlayOpen()) return;
  const target = e.target;
  if (target instanceof Element && (target.closest('#contextOverflowMenu') || target.closest('#btnContextMenu'))) return;
  closeContextMenuOverlay();
}, true);

// Edit / Add Step Note Dialog
(document.getElementById('closeStepNoteDialog') as any)?.addEventListener('click', closeStepNoteDialog);
(document.getElementById('stepNoteDialogCancel') as any)?.addEventListener('click', closeStepNoteDialog);
(document.getElementById('stepNoteDialogSave') as any)?.addEventListener('click', commitStepNoteDialog);
(document.getElementById('stepNoteDialogDelete') as any)?.addEventListener('click', deleteStepNoteFromDialog);
(document.getElementById('stepNoteDialogModal') as any)?.addEventListener('click', (e: any) => {
  if (e.target === e.currentTarget) closeStepNoteDialog();
});
(document.getElementById('stepNoteDialogText') as any)?.addEventListener('input', (e: any) => {
  const draft = getNoteDialogDraft();
  if (draft) draft.text = e.target.value;
});
(document.getElementById('stepNoteDialogImgBtn') as any)?.addEventListener('click', () => {
  (document.getElementById('insertImageInput') as any)?.click();
});
(document.getElementById('stepNoteDialogImgClear') as any)?.addEventListener('click', () => {
  const draft = getNoteDialogDraft();
  if (!draft) return;
  draft.src = '';
  syncStepNoteDialogUI();
});
document.querySelectorAll('.note-dialog-corner').forEach((b: any) => {
  b.addEventListener('click', () => {
    const draft = getNoteDialogDraft();
    if (!draft) return;
    draft.corner = b.getAttribute('data-note-corner') || 'bottom-right';
    draft.cornerChanged = true;
    syncStepNoteDialogUI();
  });
});
(document.getElementById('stepNoteScaleDown') as any)?.addEventListener('click', () => {
  const draft = getNoteDialogDraft();
  if (!draft) return;
  draft.scale = Math.max(0.5, Number(((draft.scale || 1) - 0.15).toFixed(2)));
  syncStepNoteDialogUI();
});
(document.getElementById('stepNoteScaleUp') as any)?.addEventListener('click', () => {
  const draft = getNoteDialogDraft();
  if (!draft) return;
  draft.scale = Math.min(2.2, Number(((draft.scale || 1) + 0.15).toFixed(2)));
  syncStepNoteDialogUI();
});

// Edit Cover / Complete / Back / Divider Page Dialog
(document.getElementById('closePageEditDialog') as any)?.addEventListener('click', closePageEditDialog);
(document.getElementById('pageEditDialogDone') as any)?.addEventListener('click', closePageEditDialog);
(document.getElementById('pageEditDialogModal') as any)?.addEventListener('click', (e: any) => {
  if (e.target === e.currentTarget) closePageEditDialog();
});

function navigatePage(action: any) {
  dismissErrorBanner();
  const targetIdx = resolvePageNavigationTarget(state.pageIdx, state.pages.length, action);
  if (targetIdx !== state.pageIdx) {
    deps.setLastPageNavDirection(targetIdx < state.pageIdx ? -1 : 1);
    state.pageIdx = targetIdx;
    state.selectionKind = 'none';
    state.mode = 'pan';
    state.selectedPartIds.clear();
    state.selectedInsertId = null;
    closeContextMenuOverlay();
    resetZoom();
    renderAll({ pageNavigationOnly: true });
  }
}
const firstPageBtn: any = document.getElementById('firstPage');
if (firstPageBtn) firstPageBtn.onclick = () => navigatePage('first');
(document.getElementById('prevPage') as any).onclick = () => navigatePage('prev');
(document.getElementById('nextPage') as any).onclick = () => navigatePage('next');
const lastPageBtn: any = document.getElementById('lastPage');
if (lastPageBtn) lastPageBtn.onclick = () => navigatePage('last');
(document.getElementById('btnZoomIn') as any).onclick = () => setZoom(state.zoom * 1.22);
(document.getElementById('btnZoomOut') as any).onclick = () => setZoom(state.zoom * 0.82);
(document.getElementById('btnZoomFit') as any).onclick = resetZoom;

// Print & Page Setup + Parts List Setup
const paperFormatSelectEl: any = document.getElementById('paperFormatSelect');
if (paperFormatSelectEl) {
  paperFormatSelectEl.onchange = (e: any) => {
    state.paperFormat = e.target.value;
    if (!importWizardState.active) resetZoom();
    renderAll();
  };
}
document.querySelectorAll('.unit-btn').forEach((b: any) => {
  b.onclick = () => {
    const nextUnit = b.getAttribute('data-unit');
    if (nextUnit === state.customUnit) return;
    if (nextUnit === 'cm') { state.customWidth = +(state.customWidth * 2.54).toFixed(1); state.customHeight = +(state.customHeight * 2.54).toFixed(1); }
    else { state.customWidth = +(state.customWidth / 2.54).toFixed(2); state.customHeight = +(state.customHeight / 2.54).toFixed(2); }
    state.customUnit = nextUnit;
    renderAll();
  };
});
const onCustomDimChange = () => {
  const w = parseFloat((document.getElementById('customWidthIn') as any).value);
  const h = parseFloat((document.getElementById('customHeightIn') as any).value);
  if (isFinite(w) && w >= 2) state.customWidth = w;
  if (isFinite(h) && h >= 2) state.customHeight = h;
  if (!importWizardState.active) resetZoom();
  renderAll();
};
(document.getElementById('customWidthIn') as any).onchange = onCustomDimChange;
(document.getElementById('customHeightIn') as any).onchange = onCustomDimChange;
document.querySelectorAll('.orient-btn').forEach((b: any) => { b.onclick = () => { state.orientation = b.getAttribute('data-orient'); if (!importWizardState.active) resetZoom(); renderAll(); }; });

// Customizable Step Grid, Order Direction, Mixed Layouts & Step Range Groups
// (steps per page is derived from the grid / mixed layout and page breaks — not edited directly)
const setLayoutConfig = (patch: any) => {
  state.layoutConfig = withDerivedStepsPerPage({ ...state.layoutConfig, ...patch });
  syncLegacyLayoutFlag();
  renderAll();
};
const layoutColsSel: any = document.getElementById('layoutColsSelect');
if (layoutColsSel) {
  layoutColsSel.onchange = (e: any) => {
    const v = e.target.value === 'auto' ? 'auto' : Math.max(1, Math.min(6, parseInt(e.target.value, 10) || 1));
    setLayoutConfig({ cols: v });
  };
}
const layoutRowsSel: any = document.getElementById('layoutRowsSelect');
if (layoutRowsSel) {
  layoutRowsSel.onchange = (e: any) => {
    const v = e.target.value === 'auto' ? 'auto' : Math.max(1, Math.min(6, parseInt(e.target.value, 10) || 1));
    setLayoutConfig({ rows: v });
  };
}
document.querySelectorAll('.step-flow-btn').forEach((b: any) => {
  b.onclick = () => {
    setLayoutConfig({ flow: b.getAttribute('data-step-flow') === 'column' ? 'column' : 'row' });
  };
});
document.querySelectorAll('.mixed-layout-btn').forEach((b: any) => {
  b.onclick = () => {
    setLayoutConfig({ mixedLayout: b.getAttribute('data-mixed-layout') || 'even' });
  };
});

// Step Range Group Editor controls
const btnNewLayoutGroup: any = document.getElementById('btnNewLayoutGroup');
if (btnNewLayoutGroup) btnNewLayoutGroup.onclick = () => openLayoutGroupEditor(null);
const btnGrpCancel: any = document.getElementById('btnGrpCancel');
if (btnGrpCancel) btnGrpCancel.onclick = closeLayoutGroupEditor;
const btnGrpUseCur: any = document.getElementById('btnGrpUseCurrentPage');
if (btnGrpUseCur) {
  btnGrpUseCur.onclick = () => {
    const curSlots = state.pages[state.pageIdx]?.slots || [];
    if (curSlots.length === 0) { showToast('Navigate to a step page first.'); return; }
    const s1 = getAbsStepNum(curSlots[0].step);
    const s2 = getAbsStepNum(curSlots[curSlots.length - 1].step);
    const stepsInp: any = document.getElementById('grpStepsInput');
    if (stepsInp) {
      stepsInp.value = formatStepRangeSpans([{ start: s1, end: s2 }], { prefix: '', rangeDash: '-' });
    }
    syncGroupRangeHintUI();
  };
}
const grpMixedSel: any = document.getElementById('grpMixedSelect');
if (grpMixedSel) grpMixedSel.onchange = syncGroupEditorSlotSizesUI;
const grpColsSel: any = document.getElementById('grpColsSelect');
if (grpColsSel) grpColsSel.onchange = syncGroupEditorSlotSizesUI;
const grpRowsSel: any = document.getElementById('grpRowsSelect');
if (grpRowsSel) grpRowsSel.onchange = syncGroupEditorSlotSizesUI;
const grpFlowSel: any = document.getElementById('grpFlowSelect');
if (grpFlowSel) grpFlowSel.onchange = renderGroupGridPreviewUI;
const btnGrpSave: any = document.getElementById('btnGrpSave');
if (btnGrpSave) {
  btnGrpSave.onclick = () => {
    const stepRanges = readGroupEditorStepSpans();
    if (stepRanges.length === 0) {
      showToast('Enter at least one step number or range (e.g. 1-4, 7).');
      return;
    }
    const startStepNum = stepRanges[0].start;
    const endStepNum = stepRanges[stepRanges.length - 1].end;
    const colsRaw: any = (document.getElementById('grpColsSelect') as any)?.value || 'auto';
    const rowsRaw: any = (document.getElementById('grpRowsSelect') as any)?.value || 'auto';
    const flow: any = (document.getElementById('grpFlowSelect') as any)?.value === 'row' ? 'row' : 'column';
    const mixedLayout: any = (document.getElementById('grpMixedSelect') as any)?.value || 'even';
    const themeId = ((document.getElementById('grpThemeSelect') as any)?.value || '').trim() || null;
    const name = ((document.getElementById('grpNameInput') as any)?.value || '').trim() || `Steps ${formatStepRangeSpans(stepRanges)}`;

    const newGroup = {
      id: layoutGroupEditorState.editingId || `grp_${Date.now().toString(36)}`,
      name,
      startStepNum,
      endStepNum,
      stepRanges,
      stepBasis: 'absolute',
      layout: normalizePageLayoutSpec({
        cols: colsRaw === 'auto' ? 'auto' : parseInt(colsRaw, 10),
        rows: rowsRaw === 'auto' ? 'auto' : parseInt(rowsRaw, 10),
        flow,
        mixedLayout,
        slotSizes: mixedLayout === 'custom_weights' ? [...layoutGroupEditorState.slotSizes] : [],
      }),
      themeId,
    };

    pushUndo();
    const existingIdx = state.layoutGroups.findIndex((g: any) => g.id === newGroup.id);
    if (existingIdx >= 0) {
      state.layoutGroups[existingIdx] = newGroup;
    } else {
      state.layoutGroups = [...state.layoutGroups, newGroup];
    }
    closeLayoutGroupEditor();
    renderAll();
    showToast(`Saved step group "${newGroup.name}".`);
  };
}
const btnGrpDelete: any = document.getElementById('btnGrpDelete');
if (btnGrpDelete) {
  btnGrpDelete.onclick = () => {
    if (!layoutGroupEditorState.editingId) return;
    pushUndo();
    state.layoutGroups = state.layoutGroups.filter((g: any) => g.id !== layoutGroupEditorState.editingId);
    closeLayoutGroupEditor();
    renderAll();
    showToast('Removed step group.');
  };
}

// Pages & Steps Overview: Select Range -> Group shortcut
const btnOverviewRangeMode: any = document.getElementById('btnOverviewRangeMode');
if (btnOverviewRangeMode) {
  btnOverviewRangeMode.onclick = () => {
    overviewRangeState.active = !overviewRangeState.active;
    if (!overviewRangeState.active) {
      clearStepRangeSelection(overviewRangeState.selection);
    }
    syncOverviewRangeSelectionDOM();
  };
}
const btnOverviewRangeClear: any = document.getElementById('btnOverviewRangeClear');
if (btnOverviewRangeClear) {
  btnOverviewRangeClear.onclick = () => {
    clearStepRangeSelection(overviewRangeState.selection);
    syncOverviewRangeSelectionDOM();
  };
}
const btnOverviewRangeToEnd: any = document.getElementById('btnOverviewRangeToEnd');
if (btnOverviewRangeToEnd) {
  btnOverviewRangeToEnd.onclick = () => {
    const maxStep = Math.max(1, getAllSteps(state.model).length);
    const sel = overviewRangeState.selection.selectedSteps;
    if (sel.size === 0) return;
    const anchor = overviewRangeState.selection.anchorStep;
    const startStep = (anchor !== null && sel.has(anchor))
      ? anchor
      : Math.min(...Array.from<number>(sel));
    for (let n = Math.max(1, startStep); n <= maxStep; n++) {
      sel.add(n);
    }
    overviewRangeState.selection.anchorStep = maxStep;
    overviewRangeState.selection.anchorAction = 'select';
    syncOverviewRangeSelectionDOM();
  };
}
const btnOverviewRangeCreate: any = document.getElementById('btnOverviewRangeCreate');
if (btnOverviewRangeCreate) {
  btnOverviewRangeCreate.onclick = () => {
    const maxStep = Math.max(1, getAllSteps(state.model).length);
    const ranges = stepSetToRangeSpans(overviewRangeState.selection.selectedSteps, maxStep);
    if (ranges.length === 0) return;
    overviewRangeState.active = false;
    clearStepRangeSelection(overviewRangeState.selection);
    closeOverviewModal();
    openPageSetupModal();
    openLayoutGroupEditor(null, { ranges, start: ranges[0].start, end: ranges[ranges.length - 1].end });
  };
}
const btnOverviewRangeRegen: any = document.getElementById('btnOverviewRangeRegen');
if (btnOverviewRangeRegen) {
  btnOverviewRangeRegen.onclick = () => {
    const chosen = new Set<number>(overviewRangeState.selection.selectedSteps);
    if (chosen.size === 0) return;
    overviewRangeState.active = false;
    clearStepRangeSelection(overviewRangeState.selection);
    closeOverviewModal();
    void openStepGenerationForCurrentModel({ initialSelectedSteps: chosen });
  };
}
const btnOverviewRangePickerConfirm: any = document.getElementById('btnOverviewRangePickerConfirm');
if (btnOverviewRangePickerConfirm) {
  btnOverviewRangePickerConfirm.onclick = () => {
    const chosen = new Set<number>(overviewRangeState.selection.selectedSteps);
    if (chosen.size === 0) return;
    const onConfirm = overviewRangeState.onPickerConfirm;
    clearStepRangeSelection(overviewRangeState.selection);
    closeOverviewModal({ confirmed: true });
    if (typeof onConfirm === 'function') onConfirm(chosen);
  };
}

document.querySelectorAll('.dens-btn').forEach((b: any) => { b.onclick = () => { state.density = b.getAttribute('data-density'); renderAll(); }; });
document.querySelectorAll('.pgnum-btn').forEach((b: any) => {
  b.onclick = () => {
    const fmt = b.getAttribute('data-pgnum');
    if (state.wordlessMode && fmt === 'page_n') {
      jumpToWordlessSetting('page_setup');
      return;
    }
    state.pageNumberFormat = fmt;
    renderAll();
  };
});
document.querySelectorAll('.pgnum-pos-btn').forEach((b: any) => {
  b.onclick = () => {
    if (state.pageNumberFormat === 'none') return;
    const pos = normalizePageNumberPosition(b.getAttribute('data-pgnum-pos'));
    if (state.pageNumberPosition === pos) return;
    if (state.model && !importWizardState.active) pushUndo();
    state.pageNumberPosition = pos;
    renderAll();
  };
});
document.querySelectorAll('.step-lighting-chip').forEach((b: any) => {
  b.onclick = () => {
    const mode = sanitizeStepLightingMode(b.getAttribute('data-step-lighting'), 'none');
    pliThumbCache.clear();
    submodelThumbCache.clear();
    clearMinifigDiagramCaches();
    libThumbCache.clear();
    libStorage.setLibPreviewMeshCache({ key: '', mesh: null });
    overviewThumbCache.bumpEpoch();
    patchEditedTheme({ stepLighting: mode, highQualityStepRender: mode === 'studio' });
    if (isBricksLibraryModalOpen()) renderBricksLibraryModal(false);
  };
});
document.querySelectorAll('.fade-chip').forEach((b: any) => {
  b.onclick = () => {
    overviewThumbCache.bumpEpoch();
    const val = parseFloat(b.getAttribute('data-fade'));
    patchEditedTheme({ fadeOpacity: val, fadePrev: val < 0.99 });
  };
});
const toggleSkipColorCamoEl: any = document.getElementById('toggleSkipColorCamoOffsets');
if (toggleSkipColorCamoEl) toggleSkipColorCamoEl.onchange = (e: any) => {
  overviewThumbCache.bumpEpoch();
  patchEditedTheme({ skipColorCamoOffsetsWhenFaded: e.target.checked });
};
const toggleOutlineAllPartsEl: any = document.getElementById('toggleOutlineAllParts');
if (toggleOutlineAllPartsEl) {
  toggleOutlineAllPartsEl.onchange = (e: any) => {
    pliThumbCache.clear();
    clearMinifigDiagramCaches();
    libThumbCache.clear();
    libStorage.setLibPreviewMeshCache({ key: '', mesh: null });
    overviewThumbCache.bumpEpoch();
    patchEditedTheme({ starkBlackOutlines: e.target.checked });
    if (isBricksLibraryModalOpen()) renderBricksLibraryModal(false);
  };
}
const toggleOutlineNewPartsEl: any = document.getElementById('toggleOutlineNewParts');
if (toggleOutlineNewPartsEl) {
  toggleOutlineNewPartsEl.onchange = (e: any) => {
    overviewThumbCache.bumpEpoch();
    patchEditedTheme({ highlightNew: e.target.checked });
  };
}
document.querySelectorAll('.outline-weight-chip').forEach((b: any) => {
  b.onclick = () => {
    pliThumbCache.clear();
    clearMinifigDiagramCaches();
    libThumbCache.clear();
    libStorage.setLibPreviewMeshCache({ key: '', mesh: null });
    overviewThumbCache.bumpEpoch();
    const w = sanitizeLineWeight(b.getAttribute('data-outline-weight'), 'medium');
    patchEditedTheme({ outlineLineWeight: w, highlightLineWeight: w });
    if (isBricksLibraryModalOpen()) renderBricksLibraryModal(false);
  };
});

// Parts List Setup controls (saved with active theme; built-ins auto-fork on edit)
document.querySelectorAll('.bom-format-btn').forEach((b: any) => {
  b.onclick = () => patchBomConfig({ format: b.getAttribute('data-bom-format') === 'table' ? 'table' : 'grid' }, { immediate: true });
});
const btnStyleOpenBomSetup: any = document.getElementById('btnStyleOpenBomSetup');
if (btnStyleOpenBomSetup) {
  btnStyleOpenBomSetup.onclick = () => {
    if (!canOpenExtraPageSettings(state, 'bom', Boolean(state.model))) return;
    setStylePopoverOpen(false);
    openBomSetupModal();
  };
}
const btnBomOpenStyle: any = document.getElementById('btnBomOpenStyle');
if (btnBomOpenStyle) {
  btnBomOpenStyle.onclick = () => {
    closeBomSetupModal();
    openThemeEditor({ origin: 'bom-setup', themeId: state.themeId });
  };
}

document.querySelectorAll('.bom-gridmode-btn').forEach((b: any) => {
  b.onclick = () => patchBomConfig({ gridMode: b.getAttribute('data-bom-grid-mode') === 'custom' ? 'custom' : 'auto' }, { immediate: true });
});
document.querySelectorAll('.bom-minsize-btn').forEach((b: any) => {
  b.onclick = () => {
    const val = parseFloat(b.getAttribute('data-bom-minsize'));
    if (Number.isFinite(val)) patchBomConfig({ gridMode: 'auto', minCellSizeIn: val }, { immediate: true });
  };
});
const bomMinCellSliderEl: any = document.getElementById('bomMinCellSlider');
if (bomMinCellSliderEl) {
  bomMinCellSliderEl.oninput = (e: any) => {
    const val = parseFloat(e.target.value);
    if (Number.isFinite(val)) patchBomConfig({ gridMode: 'auto', minCellSizeIn: val });
  };
}

const setBomCustomTrack = (field: any, rawVal: any) => {
  const n = Math.max(MIN_BOM_GRID_TRACKS, Math.min(MAX_BOM_GRID_TRACKS, Math.round(Number(rawVal) || 1)));
  patchBomConfig({ gridMode: 'custom', [field]: n }, { immediate: true });
};
const bomColsInput: any = document.getElementById('bomCustomCols');
const bomRowsInput: any = document.getElementById('bomCustomRows');
if (bomColsInput) {
  bomColsInput.onchange = (e: any) => setBomCustomTrack('customCols', e.target.value);
  bomColsInput.oninput = (e: any) => {
    const v = parseInt(e.target.value, 10);
    if (Number.isFinite(v) && v >= MIN_BOM_GRID_TRACKS && v <= MAX_BOM_GRID_TRACKS) {
      patchBomConfig({ gridMode: 'custom', customCols: v });
    }
  };
}
if (bomRowsInput) {
  bomRowsInput.onchange = (e: any) => setBomCustomTrack('customRows', e.target.value);
  bomRowsInput.oninput = (e: any) => {
    const v = parseInt(e.target.value, 10);
    if (Number.isFinite(v) && v >= MIN_BOM_GRID_TRACKS && v <= MAX_BOM_GRID_TRACKS) {
      patchBomConfig({ gridMode: 'custom', customRows: v });
    }
  };
}
const bomColsDec: any = document.getElementById('bomColsDec');
const bomColsInc: any = document.getElementById('bomColsInc');
const bomRowsDec: any = document.getElementById('bomRowsDec');
const bomRowsInc: any = document.getElementById('bomRowsInc');
if (bomColsDec) bomColsDec.onclick = () => setBomCustomTrack('customCols', normalizeBomConfig(state.bomConfig).customCols - 1);
if (bomColsInc) bomColsInc.onclick = () => setBomCustomTrack('customCols', normalizeBomConfig(state.bomConfig).customCols + 1);
if (bomRowsDec) bomRowsDec.onclick = () => setBomCustomTrack('customRows', normalizeBomConfig(state.bomConfig).customRows - 1);
if (bomRowsInc) bomRowsInc.onclick = () => setBomCustomTrack('customRows', normalizeBomConfig(state.bomConfig).customRows + 1);
document.querySelectorAll('.bom-preset-btn').forEach((b: any) => {
  b.onclick = () => {
    const [pc, pr] = String(b.getAttribute('data-bom-preset') || '').split('x').map(Number);
    if (pc >= 1 && pr >= 1) patchBomConfig({ gridMode: 'custom', customCols: pc, customRows: pr }, { immediate: true });
  };
});

document.querySelectorAll('.bom-varsize-btn').forEach((b: any) => {
  b.onclick = () => patchBomConfig({ variableSizing: b.getAttribute('data-bom-varsize') === 'variable' }, { immediate: true });
});
const bomRelScaleEl: any = document.getElementById('bomRelativeScale');
if (bomRelScaleEl) bomRelScaleEl.onchange = (e: any) => patchBomConfig({ relativeScale: e.target.checked }, { immediate: true });
const bomLenBadgesEl: any = document.getElementById('bomShowLengthBadges');
if (bomLenBadgesEl) bomLenBadgesEl.onchange = (e: any) => patchBomConfig({ showLengthBadges: e.target.checked }, { immediate: true });
const bomVarColsEl: any = document.getElementById('bomVariableWidthColumns');
if (bomVarColsEl) bomVarColsEl.onchange = (e: any) => patchBomConfig({ variableWidthColumns: e.target.checked }, { immediate: true });
const bomWrapNamesEl: any = document.getElementById('bomWrapPartNames');
if (bomWrapNamesEl) bomWrapNamesEl.onchange = (e: any) => patchBomConfig({ wrapPartNames: e.target.checked }, { immediate: true });
document.querySelectorAll('.bom-flowaxis-btn').forEach((b: any) => {
  b.onclick = () => patchBomConfig({ flowAxis: b.getAttribute('data-bom-flow-axis') === 'columns' ? 'columns' : 'rows' }, { immediate: true });
});
document.querySelectorAll('.bom-hdir-btn').forEach((b: any) => {
  b.onclick = () => patchBomConfig({ horizontalDir: b.getAttribute('data-bom-hdir') === 'rtl' ? 'rtl' : 'ltr' }, { immediate: true });
});
document.querySelectorAll('.bom-vdir-btn').forEach((b: any) => {
  b.onclick = () => patchBomConfig({ verticalDir: b.getAttribute('data-bom-vdir') === 'btt' ? 'btt' : 'ttb' }, { immediate: true });
});
document.querySelectorAll('.bom-align-btn').forEach((b: any) => {
  b.onclick = () => patchBomConfig({ align: b.getAttribute('data-bom-align') }, { immediate: true });
});

document.querySelectorAll('.bom-tablemode-btn').forEach((b: any) => {
  b.onclick = () => patchBomConfig({ tableRowsMode: b.getAttribute('data-bom-table-mode') === 'custom' ? 'custom' : 'auto' }, { immediate: true });
});
const setBomTableRows = (rawVal: any) => {
  const n = Math.max(MIN_BOM_TABLE_ROWS, Math.min(MAX_BOM_TABLE_ROWS, Math.round(Number(rawVal) || 20)));
  patchBomConfig({ tableRowsMode: 'custom', tableRowsPerPage: n }, { immediate: true });
};
const bomTableRowsInputEl: any = document.getElementById('bomTableRowsInput');
if (bomTableRowsInputEl) {
  bomTableRowsInputEl.onchange = (e: any) => setBomTableRows(e.target.value);
  bomTableRowsInputEl.oninput = (e: any) => {
    const v = parseInt(e.target.value, 10);
    if (Number.isFinite(v) && v >= MIN_BOM_TABLE_ROWS && v <= MAX_BOM_TABLE_ROWS) {
      patchBomConfig({ tableRowsMode: 'custom', tableRowsPerPage: v });
    }
  };
}
const bomTableRowsDec: any = document.getElementById('bomTableRowsDec');
const bomTableRowsInc: any = document.getElementById('bomTableRowsInc');
if (bomTableRowsDec) bomTableRowsDec.onclick = () => setBomTableRows(normalizeBomConfig(state.bomConfig).tableRowsPerPage - 1);
if (bomTableRowsInc) bomTableRowsInc.onclick = () => setBomTableRows(normalizeBomConfig(state.bomConfig).tableRowsPerPage + 1);
document.querySelectorAll('.bom-trows-btn').forEach((b: any) => {
  b.onclick = () => setBomTableRows(b.getAttribute('data-bom-trows'));
});

(document.getElementById('bomSortPrimary') as any).onchange = (e: any) => patchBomConfig({ sortPrimary: e.target.value }, { immediate: true });
(document.getElementById('bomSortSecondary') as any).onchange = (e: any) => patchBomConfig({ sortSecondary: e.target.value }, { immediate: true });

const toggleExtraPage = (key: any, checked: any) => {
  if (state.model) pushUndo();
  const prevPageId = state.pages[state.pageIdx]?.id || null;
  state[key] = Boolean(checked);
  if (key === 'showPartsList' && !state.showPartsList && isBomSetupModalOpen()) {
    closeBomSetupModal();
  }
  rebuildPages();
  if (prevPageId) {
    const keptIdx = state.pages.findIndex((p: any) => p.id === prevPageId);
    if (keptIdx >= 0) state.pageIdx = keptIdx;
  }
  overviewThumbCache.bumpEpoch();
  renderAll({ skipRebuildPages: true });
};
const openExtraPageSettings = (kind: any) => {
  if (!canOpenExtraPageSettings(state, kind, Boolean(state.model))) return;
  const action = getExtraPageSettingsAction(kind);
  const idx = state.pages.findIndex((p: any) => p.kind === action.pageKind);
  if (idx < 0) return;
  closePageSetupModal();
  deps.setLastPageNavDirection(idx < state.pageIdx ? -1 : 1);
  state.pageIdx = idx;
  state.mode = action.targetMode;
  state.selectedPartIds.clear();
  state.selectedArrangeEl = null;
  resetZoom();
  renderAll({ pageNavigationOnly: true });
  if (action.openBomModal) {
    openBomSetupModal();
  } else {
    openPageEditDialog(state.pages[idx]);
  }
};
for (const [chkId, key] of [
  ['toggleShowCover', 'showCover'],
  ['toggleShowBrickSeparator', 'showBrickSeparator'],
  ['toggleShowBuildRoadmap', 'showBuildRoadmap'],
  ['toggleShowPlayFeatures', 'showPlayFeatures'],
  ['toggleShowComplete', 'showBuildComplete'],
  ['toggleShowPartsList', 'showPartsList'],
  ['toggleShowBackCover', 'showBackCover'],
]) {
  const el: any = document.getElementById(chkId);
  if (el) el.onchange = (e: any) => {
    toggleExtraPage(key, e.target.checked);
    if (key === 'showBuildRoadmap' && e.target.checked && !(state.manualBags?.bags?.length > 0)) {
      showToast('Mark bag starts in the Step Editor to populate the Build Roadmap.');
    }
    if (key === 'showBrickSeparator' && e.target.checked && typeof ensureBrickSeparatorPartsLoaded === 'function') {
      void ensureBrickSeparatorPartsLoaded(true);
    }
  };
}
for (const [btnId, kind] of [
  ['btnOpenCoverSettings', 'cover'],
  ['btnOpenCompleteSettings', 'complete'],
  ['btnOpenPartsListSettings', 'bom'],
  ['btnOpenBackCoverSettings', 'back'],
]) {
  const el: any = document.getElementById(btnId);
  if (el) el.onclick = () => openExtraPageSettings(kind);
}
// Rendering style & step display options are part of the edited theme (built-ins fork on first edit)
const arrowColorEl: any = document.getElementById('arrowColor');
if (arrowColorEl) arrowColorEl.oninput = (e: any) => {
  clearMinifigDiagramCaches();
  overviewThumbCache.bumpEpoch();
  patchEditedTheme({ arrowColor: e.target.value });
};
const arrowFallbackColorEl: any = document.getElementById('arrowFallbackColor');
if (arrowFallbackColorEl) arrowFallbackColorEl.oninput = (e: any) => {
  clearMinifigDiagramCaches();
  overviewThumbCache.bumpEpoch();
  patchEditedTheme({ arrowFallbackColor: e.target.value });
};
document.querySelectorAll('.arrow-style-chip').forEach((b: any) => {
  b.onclick = () => {
    clearMinifigDiagramCaches();
    overviewThumbCache.bumpEpoch();
    const raw = b.getAttribute('data-arrow-style');
    if (raw === 'off') {
      patchEditedTheme({ autoPlacementArrows: false });
      return;
    }
    patchEditedTheme({ autoPlacementArrows: true, arrowStyle: sanitizePlacementArrowStyle(raw, 'flat') });
  };
});
const toggleArrowOutlinesEl: any = document.getElementById('toggleArrowOutlines');
if (toggleArrowOutlinesEl) toggleArrowOutlinesEl.onchange = (e: any) => {
  clearMinifigDiagramCaches();
  overviewThumbCache.bumpEpoch();
  patchEditedTheme({ arrowOutlines: e.target.checked });
};
const toggleArrowLightingEl: any = document.getElementById('toggleArrowLighting');
if (toggleArrowLightingEl) toggleArrowLightingEl.onchange = (e: any) => {
  clearMinifigDiagramCaches();
  overviewThumbCache.bumpEpoch();
  patchEditedTheme({ arrowLighting: e.target.checked });
};
const highlightColorEl: any = document.getElementById('highlightColor');
if (highlightColorEl) highlightColorEl.oninput = (e: any) => patchEditedTheme({ highlightColor: e.target.value });
(document.getElementById('toggleRotCues') as any).onchange = (e: any) => patchEditedTheme({ showRotCues: e.target.checked });
(document.getElementById('toggleSizeGuides') as any).onchange = (e: any) => patchEditedTheme({ showSizeGuides: e.target.checked });
const propPliToggleEl: any = document.getElementById('toggleProportionalPli');
if (propPliToggleEl) {
  propPliToggleEl.onchange = (e: any) => {
    overviewThumbCache.bumpEpoch();
    patchEditedTheme({ proportionalPli: e.target.checked });
  };
}
const stepPliScale = (delta: number) => {
  const cur = sanitizePliScale(getThemeStyleOptions(getEditedTheme()).pliScale);
  const next = sanitizePliScale(Number((cur + delta).toFixed(2)));
  if (Math.abs(next - cur) < 0.001) return;
  overviewThumbCache.bumpEpoch();
  patchEditedTheme({ pliScale: next });
};
const pliScaleDownEl: any = document.getElementById('pliScaleDown');
if (pliScaleDownEl) pliScaleDownEl.onclick = () => stepPliScale(-PLI_SCALE_STEP);
const pliScaleUpEl: any = document.getElementById('pliScaleUp');
if (pliScaleUpEl) pliScaleUpEl.onclick = () => stepPliScale(PLI_SCALE_STEP);
const attachStarburstToggleEl: any = document.getElementById('toggleAttachmentStarburst');
if (attachStarburstToggleEl) {
  attachStarburstToggleEl.onchange = (e: any) => {
    overviewThumbCache.bumpEpoch();
    patchEditedTheme({ showAttachmentStarburst: e.target.checked });
  };
}
const mf1to1ToggleEl: any = document.getElementById('toggleMinifig1to1');
if (mf1to1ToggleEl) mf1to1ToggleEl.onchange = (e: any) => patchEditedTheme({ showMinifig1to1: e.target.checked });
document.querySelectorAll('.mf-style-btn').forEach((b: any) => {
  b.onclick = () => {
    const nextStyle = normalizeMinifigStepStyle(b.getAttribute('data-mf-style'));
    impState.minifigStyle = nextStyle;
    renderImportAssistantUI();
  };
});
document.querySelectorAll('.mf-placement-btn').forEach((b: any) => {
  b.onclick = () => {
    const nextPlacement = normalizeMinifigPlacementMode(b.getAttribute('data-mf-placement'));
    const changed = nextPlacement !== impState.minifigPlacement;
    impState.minifigPlacement = nextPlacement;
    renderImportAssistantUI();
    if (changed) rebuildAndDrawImportPreview();
  };
});
const applyStepBorderStyle = (mode: any, useEdited: any = false) => {
  const next = sanitizeStepBorderStyle(mode, 'lines');
  overviewThumbCache.bumpEpoch();
  (useEdited ? patchEditedTheme : patchActiveTheme)({ stepBorderStyle: next, showStepBorders: next === 'boxes' });
};
document.querySelectorAll('.step-border-style-btn').forEach((b: any) => {
  b.onclick = () => applyStepBorderStyle(b.getAttribute('data-step-border-style'), true);
});
document.querySelectorAll('.step-border-style-setup-btn').forEach((b: any) => {
  b.onclick = () => applyStepBorderStyle(b.getAttribute('data-step-border-style'), false);
});
document.querySelectorAll('.step-num-weight-btn').forEach((b: any) => {
  b.onclick = () => {
    const w = Number(b.getAttribute('data-step-num-weight'));
    patchEditedTheme({ stepNumWeight: w === 300 || w === 500 ? w : 800 });
  };
});
(document.getElementById('togglePageTitle') as any).onchange = (e: any) => patchEditedTheme({ showPageTitle: e.target.checked });
(document.getElementById('togglePageTitleSetup') as any).onchange = (e: any) => patchActiveTheme({ showPageTitle: e.target.checked });
const applyProgressBarSpan = (span: any, useEdited: any = false) => {
  overviewThumbCache.bumpEpoch();
  if (span === 'none') {
    (useEdited ? patchEditedTheme : patchActiveTheme)({ showProgressBar: false });
    return;
  }
  const next = sanitizeProgressBarSpan(span, 'page');
  (useEdited ? patchEditedTheme : patchActiveTheme)({ showProgressBar: true, progressBarSpan: next });
};
document.querySelectorAll('.progress-bar-span-btn').forEach((b: any) => {
  b.onclick = () => applyProgressBarSpan(b.getAttribute('data-progress-bar-span'), true);
});
document.querySelectorAll('.progress-bar-span-setup-btn').forEach((b: any) => {
  b.onclick = () => applyProgressBarSpan(b.getAttribute('data-progress-bar-span'), false);
});
function highlightWordlessJumpTarget(el: HTMLElement | null) {
  if (!el) return;
  el.classList.remove('wordless-jump-highlight');
  void el.offsetWidth;
  el.classList.add('wordless-jump-highlight');
  setTimeout(() => el.classList.remove('wordless-jump-highlight'), 950);
}

function jumpToWordlessSetting(target: 'page_setup' | 'settings' = 'page_setup') {
  if (target === 'settings') {
    setStylePopoverOpen(false);
    openSettingsModal();
    requestAnimationFrame(() => {
      const chk: any = document.getElementById('settingsDefWordless');
      const row: any = chk?.closest('label') || chk;
      row?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      highlightWordlessJumpTarget(row);
      chk?.focus?.({ preventScroll: true });
    });
    return;
  }
  const pageSetupEl: any = document.getElementById('pageSetupModal');
  const alreadyOpen = pageSetupEl && !pageSetupEl.classList.contains('hidden');
  if (!alreadyOpen) {
    setStylePopoverOpen(false);
    closeBomSetupModal();
    openPageSetupModal();
  }
  requestAnimationFrame(() => {
    const sec: any = document.getElementById('pageSetupWordlessSection');
    const card: any = sec?.querySelector('label') || sec;
    const chk: any = document.getElementById('toggleWordlessMode');
    sec?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    highlightWordlessJumpTarget(card);
    chk?.focus?.({ preventScroll: true });
  });
}

const toggleWordlessEl: any = document.getElementById('toggleWordlessMode');
if (toggleWordlessEl) {
  toggleWordlessEl.onchange = (e: any) => applyWordlessMode(e.target.checked);
}
const pageTitleWordlessNoteEl: any = document.getElementById('pageTitleWordlessNote');
if (pageTitleWordlessNoteEl) {
  pageTitleWordlessNoteEl.onclick = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    jumpToWordlessSetting(isEditingSettingsTheme() ? 'settings' : 'page_setup');
  };
}
const pageTitleSetupWordlessNoteEl: any = document.getElementById('pageTitleSetupWordlessNote');
if (pageTitleSetupWordlessNoteEl) {
  pageTitleSetupWordlessNoteEl.onclick = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    jumpToWordlessSetting('page_setup');
  };
}
const btnBomJumpWordlessEl: any = document.getElementById('btnBomJumpWordless');
if (btnBomJumpWordlessEl) {
  btnBomJumpWordlessEl.onclick = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    jumpToWordlessSetting('page_setup');
  };
}
const btnBomEnableTextEl: any = document.getElementById('btnBomEnableTextFields');
if (btnBomEnableTextEl) {
  btnBomEnableTextEl.onclick = () => {
    if (state.model) pushUndo();
    state.bomShowTextFields = true;
    overviewThumbCache.bumpEpoch();
    renderAll();
  };
}
const toggleDupEl: any = document.getElementById('toggleDetectDuplicates');
if (toggleDupEl) {
  toggleDupEl.onchange = (e: any) => {
    state.detectDuplicates = e.target.checked;
    scheduleSaveSessionPrefs();
    syncMenuControls();
    const impModal: any = document.getElementById('importModal');
    if (impState.parsed && impModal && !impModal.classList.contains('hidden')) {
      renderImportAssistantUI();
    }
  };
}

// Self-Contained Interactive 3D HTML Export & In-App Preview (LEGO Builder-style offline shareable viewer)
let isInteractiveHtmlBuildActive = false;
let activeInteractiveHtmlPreview: { fileName: string; blobUrl: string; restoreLivePage: boolean } | null = null;

function isInteractiveHtmlPreviewOpen() {
  const el: any = document.getElementById('interactiveHtmlPreviewModal');
  return Boolean(el && !el.classList.contains('hidden'));
}

function closeInteractiveHtmlPreview() {
  const prev = activeInteractiveHtmlPreview;
  activeInteractiveHtmlPreview = null;
  const modal: any = document.getElementById('interactiveHtmlPreviewModal');
  if (modal) modal.classList.add('hidden');
  const frame: any = document.getElementById('interactiveHtmlPreviewFrame') as HTMLIFrameElement | null;
  if (frame) {
    try { frame.contentWindow?.dispatchEvent(new Event('pagehide')); } catch (_: any) {}
    try { frame.src = 'about:blank'; } catch (_: any) {}
  }
  if (prev?.blobUrl) {
    try { URL.revokeObjectURL(prev.blobUrl); } catch (_: any) {}
  }
  if (prev?.restoreLivePage && state.model && state.pages.length > 0) {
    requestAnimationFrame(() => {
      if (!isInteractiveHtmlPreviewOpen() && state.model && state.pages.length > 0) {
        renderAll();
      }
    });
  }
  syncAppUrlHash();
}

function openInteractiveHtmlPreview(htmlDoc: string, fileName: string) {
  closeInteractiveHtmlPreview();
  const modal: any = document.getElementById('interactiveHtmlPreviewModal');
  const frame: any = document.getElementById('interactiveHtmlPreviewFrame') as HTMLIFrameElement | null;
  if (!modal || !frame) return false;
  // Release parent WebGL/GPU backing stores while the fullscreen preview is active (prevents iOS Safari Jetsam crashes).
  const hadLiveEngine = Boolean(deps.getActiveLiveEngine());
  if (deps.getActiveLiveEngine()) {
    try { deps.getActiveLiveEngine().dispose(); } catch (_: any) {}
    deps.setActiveLiveEngine(null);
  }
  try { deps.getStudioPhotoEngine()?.releaseTransientBuffers?.(); } catch (_: any) {}
  const snapCv = snapshotEngine?.canvas || snapshotCanvas;
  if (snapCv) {
    snapCv.width = 1;
    snapCv.height = 1;
  }
  const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  activeInteractiveHtmlPreview = { fileName, blobUrl, restoreLivePage: hadLiveEngine };
  frame.src = blobUrl;
  modal.classList.remove('hidden');
  syncAppUrlHash();
  (document.getElementById('btnCloseInteractiveHtmlPreview') as any)?.focus();
  return true;
}

async function downloadInteractiveHtmlArtifact(htmlDoc: string, fileName: string) {
  const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
  let shared = false;
  if (navigator.canShare && typeof File !== 'undefined') {
    try {
      const file = new File([blob], fileName, { type: 'text/html' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        shared = true;
      }
    } catch (_: any) {}
  }
  if (!shared) {
    const url = URL.createObjectURL(blob);
    const a: any = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  showToast(`Exported ${fileName}`);
}

async function runInteractiveHtmlExport() {
  if (!state.model || state.pages.length === 0) {
    showToast('Import a model first.');
    return;
  }
  if (isInteractiveHtmlBuildActive) return;
  closeMenu();
  const iosWarning = getIosHtmlExportWarningDialog();
  if (iosWarning && !(await openConfirmActionDialog(iosWarning))) return;
  const artifact = await buildInteractiveHtmlArtifact('export');
  if (!artifact) return;
  await downloadInteractiveHtmlArtifact(artifact.htmlDoc, artifact.fileName);
}

async function runInteractiveHtmlPreview() {
  if (!state.model || state.pages.length === 0) {
    showToast('Import a model first.');
    return;
  }
  if (isInteractiveHtmlBuildActive) return;
  closeMenu();
  const artifact = await buildInteractiveHtmlArtifact('preview');
  if (!artifact) return;
  document.getElementById('exportModal')?.classList.add('hidden');
  openInteractiveHtmlPreview(artifact.htmlDoc, artifact.fileName);
}

async function buildInteractiveHtmlArtifact(mode: 'export' | 'preview' = 'export') {
  if (isInteractiveHtmlBuildActive) return null;
  isInteractiveHtmlBuildActive = true;
  const isPreview = mode === 'preview';
  const phaseMeshes = isPreview ? 'preview_html_meshes' : 'export_html_meshes';
  const phasePages = isPreview ? 'preview_html_pages' : 'export_html_pages';
  const phasePackaging = isPreview ? 'preview_html_packaging' : 'export_html_packaging';
  const progWrap: any = document.getElementById('expProgressWrap');
  const progLbl: any = document.getElementById('expProgressLabel');
  const progPct: any = document.getElementById('expProgressPct');
  const progBar: any = document.getElementById('expProgressBar');
  const modalOpen = !(document.getElementById('exportModal') as any).classList.contains('hidden');
  if (modalOpen && progWrap) {
    progWrap.classList.remove('hidden');
    if (progLbl) progLbl.textContent = isPreview ? 'Building Interactive 3D Preview…' : 'Building Interactive 3D Viewer…';
    if (progPct) progPct.textContent = '15%';
    if (progBar) progBar.style.width = '15%';
    await new Promise<any>((r: any) => setTimeout(r, 15));
  } else {
    showOperationLoadingOverlay(phaseMeshes, { progressPct: 15 });
    await yieldToBrowserPaint();
  }

  try {
    const theme = getActiveTheme();
    const themeBgHex = toHexColor(theme.bgColor || theme.bg || '#ffffff', '#ffffff');
    const isDarkThemeBg = isDarkHexColor(themeBgHex);
    const allParts = getAllParts(state.model);
    const allSteps = getAllSteps(state.model);
    const protoIndexByKey = new Map<any, any>();
    const prototypes: any[] = [];
    const textures: any = {};
    const partIndexById = new Map<any, any>();
    const exportedParts: any[] = [];

    const ensurePrototype = (part: any) => {
      const key = `${normId(part.p)}:${part.c}`;
      if (protoIndexByKey.has(key)) return protoIndexByKey.get(key);
      const idPart = { id: 'proto', p: part.p, c: part.c, x: 0, y: 0, z: 0, m: [1, 0, 0, 0, 1, 0, 0, 0, 1] };
      const mesh = buildMeshBuffers([], [idPart], {
        highlightNew: false,
        fadePrev: false,
        fadeOpacity: 1.0,
        showArrows: false,
        darkBackground: isDarkThemeBg,
        accent: theme.accent,
      });

      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      const scanPos = (arr: any) => {
        for (let i = 0; i < arr.length; i += 3) {
          const x = arr[i], y = arr[i + 1], z = arr[i + 2];
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
          if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
        }
      };
      scanPos(mesh.triPos);
      const texDraws: any[] = [];
      if (Array.isArray(mesh.texDraws)) {
        for (const td of mesh.texDraws) {
          if (!td.triPos || td.triPos.length < 9) continue;
          scanPos(td.triPos);
          if (!textures[td.texKey]) {
            const rec = textureStore.getRecord(td.texKey);
            if (rec && rec.base64Png) {
              textures[td.texKey] = `data:${rec.mimeType || 'image/png'};base64,${rec.base64Png}`;
            }
          }
          texDraws.push({
            k: td.texKey,
            tp: encodeTypedArrayBase64(td.triPos),
            tn: encodeTypedArrayBase64(td.triNorm),
            uv: encodeTypedArrayBase64(td.triUv),
            tc: encodeTypedArrayBase64(td.triCol),
          });
        }
      }
      if (!Number.isFinite(minX)) { minX = -10; minY = -10; minZ = -10; maxX = 10; maxY = 10; maxZ = 10; }

      const idx = prototypes.length;
      prototypes.push({
        tp: encodeTypedArrayBase64(mesh.triPos),
        tn: encodeTypedArrayBase64(mesh.triNorm),
        tc: encodeTypedArrayBase64(mesh.triCol),
        oc: mesh.opaqueCount || 0,
        xc: mesh.transCount || 0,
        lp: encodeTypedArrayBase64(mesh.linePos),
        lc: encodeTypedArrayBase64(mesh.lineCol),
        ...(texDraws.length > 0 ? { td: texDraws } : {}),
        b: [+minX.toFixed(2), +minY.toFixed(2), +minZ.toFixed(2), +maxX.toFixed(2), +maxY.toFixed(2), +maxZ.toFixed(2)],
      });
      protoIndexByKey.set(key, idx);
      return idx;
    };

    const registerSingleLeaf = (leaf: any, extraOffset: any = null, fallbackKey = '') => {
      const baseId = leaf.id || fallbackKey;
      const m = leaf.m || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const rx = +((leaf.x || 0) + (extraOffset?.x || 0)).toFixed(2);
      const ry = +((leaf.y || 0) + (extraOffset?.y || 0)).toFixed(2);
      const rz = +((leaf.z || 0) + (extraOffset?.z || 0)).toFixed(2);
      const isId = Math.abs(m[0] - 1) < 1e-4 && Math.abs(m[4] - 1) < 1e-4 && Math.abs(m[8] - 1) < 1e-4 &&
        Math.abs(m[1]) < 1e-4 && Math.abs(m[2]) < 1e-4 && Math.abs(m[3]) < 1e-4 &&
        Math.abs(m[5]) < 1e-4 && Math.abs(m[6]) < 1e-4 && Math.abs(m[7]) < 1e-4;
      const mKey = isId ? 'I' : m.map((v: any) => Math.round(Number(v) * 1000)).join(',');
      const cacheKey = baseId ? `${baseId}@${rx},${ry},${rz}|${mKey}` : '';
      if (cacheKey && partIndexById.has(cacheKey)) return partIndexById.get(cacheKey);
      const k = ensurePrototype(leaf);
      const entry = {
        k,
        x: rx,
        y: ry,
        z: rz,
        ...(isId ? {} : { m: m.map((v: any) => +Number(v).toFixed(5)) }),
      };
      const idx = exportedParts.length;
      exportedParts.push(entry);
      if (cacheKey) partIndexById.set(cacheKey, idx);
      return idx;
    };

    const registerPartLeaves = (part: any, extraOffset: any = null, parentKey = '') => {
      const baseKey = part.id || parentKey || `p_${exportedParts.length}`;
      if (part.children && part.children.length > 0) {
        const out: any[] = [];
        for (let ci = 0; ci < part.children.length; ci++) {
          out.push(...registerPartLeaves(part.children[ci], extraOffset, `${baseKey}#${ci}`));
        }
        return out;
      }
      return [registerSingleLeaf(part, extraOffset, baseKey)];
    };

    const allPartIndices = allParts.flatMap((p: any) => registerPartLeaves(p));
    if (modalOpen && progPct && progBar) {
      progPct.textContent = '55%';
      progBar.style.width = '55%';
      await new Promise<any>((r: any) => setTimeout(r, 10));
    } else if (!modalOpen) {
      showOperationLoadingOverlay(phasePages, { progressPct: 55 });
      await yieldToBrowserPaint();
    }

    const fbCanvas = isPreview ? null : document.createElement('canvas');
    if (fbCanvas) {
      fbCanvas.width = 480;
      fbCanvas.height = 320;
    }
    const fbCtx = fbCanvas ? fbCanvas.getContext('2d') : null;
    const renderFallbackPreview = (prevList: any, newList: any, az: any, el: any, zoom: any, extraOpts: any = {}) => {
      if (isPreview) return undefined;
      try {
        const snap = renderSnapshot(prevList, newList, az, el, 480, 320, zoom || 1.0, {
          highlightNew: state.highlightNew,
          highlightColor: state.highlightColor,
          fadePrev: state.fadePrev,
          fadeOpacity: state.fadeOpacity,
          stepLighting: state.stepLighting,
          unlit: state.stepLighting === 'none',
          showArrows: false,
          accent: theme.accent,
          ...extraOpts,
        });
        const srcCv = snap?.canvas || snapshotEngine?.canvas || snapshotCanvas;
        if (!fbCtx || !fbCanvas || !srcCv) return snap?.url || '';
        fbCtx.fillStyle = theme.bg || '#ffffff';
        fbCtx.fillRect(0, 0, fbCanvas.width, fbCanvas.height);
        fbCtx.drawImage(srcCv, 0, 0, fbCanvas.width, fbCanvas.height);
        if (snap?.canvas && !snap.canvas.isConnected) {
          snap.canvas.width = 0;
          snap.canvas.height = 0;
        }
        return fbCanvas.toDataURL('image/jpeg', 0.78);
      } catch (_: any) {
        return '';
      }
    };

    const wordless = Boolean(state.wordlessMode);
    const cm = normalizeCoverMeta(state.coverMeta, !wordless);
    const showCoverText = cm.showText !== false;
    const showCompleteText = state.completeMeta?.showText !== false;
    const exportPages: any[] = [];
    const submodelThumbs: any = {};
    const ensureSubmodelThumb = (ch: any) => {
      if (!ch) return undefined;
      const key = (ch.isSectionModule && ch.sectionId) ? `sec_${ch.sectionId}` : `ch_${ch.id}`;
      if (submodelThumbs[key]) return key;
      const chapters = state.model?.chapters || [];
      const matchingChapters = (ch.isSectionModule && ch.sectionId)
        ? chapters.filter((c: any) => c.kind === 'submodel' && c.sectionId === ch.sectionId)
        : [ch];
      const canonicalParts: any[] = [];
      for (const mc of matchingChapters) {
        for (const st of mc.steps || []) {
          for (const p of st.parts || []) canonicalParts.push(p);
        }
      }
      if (canonicalParts.length === 0) return undefined;
      const url = getSubmodelThumb({ id: `ih_${key}`, name: ch.name || 'Submodel', canonicalParts }, 180, 135);
      if (!url) return undefined;
      submodelThumbs[key] = url;
      return key;
    };
    const toAnimatedPartInput = (part: any) => {
      const studs: any[] = [];
      const clips: any[] = [];
      const pushLeafGeometry = (leaf: any) => {
        const compiled = compileEmbeddedDat(leaf.p);
        if (!compiled) return;
        const m = leaf.m || R_ID;
        const ox = leaf.x || 0, oy = leaf.y || 0, oz = leaf.z || 0;
        if (compiled.studs && compiled.studs.length > 0 && compiled.studs.length <= 512) {
          for (let i = 0; i < compiled.studs.length; i++) {
            const st = compiled.studs[i];
            const wb = xformPt([st[0], st[1], st[2]], m, ox, oy, oz, 0);
            const wn = xformNorm([st[3], st[4], st[5]], m, 0);
            studs.push([wb[0], wb[1], wb[2], wn[0], wn[1], wn[2]]);
          }
        }
        if (compiled.clips && compiled.clips.length > 0 && compiled.clips.length <= 64) {
          for (let i = 0; i < compiled.clips.length; i++) {
            const cl = compiled.clips[i];
            const wc = xformPt([cl[0], cl[1], cl[2]], m, ox, oy, oz, 0);
            const wg = xformNorm([cl[3], cl[4], cl[5]], m, 0);
            clips.push([wc[0], wc[1], wc[2], wg[0], wg[1], wg[2]]);
          }
        }
      };
      if (part.children && part.children.length > 0) {
        for (const c of part.children) pushLeafGeometry(c);
      } else {
        pushLeafGeometry(part);
      }
      const localUp = (!part.children || part.children.length === 0)
        ? xformNorm([0, 1, 0], part.m || R_ID, 0)
        : undefined;
      const subBoxes = computeWorldSubBoxes(part);
      return {
        id: part.id,
        box: computeWorldBox(part),
        rgb: [156, 163, 175],
        sku: `${part.p}:${part.c}`,
        ...(localUp ? { localUp } : {}),
        ...(studs.length > 0 ? { studs } : {}),
        ...(clips.length > 0 ? { clips } : {}),
        ...(subBoxes && subBoxes.length > 1 ? { subBoxes } : {}),
      };
    };

    for (const pg of state.pages) {
      if (pg.kind === 'cover') {
        const az = cm.az ?? 38, el = cm.el ?? 26, zoom = cm.zoom ?? 1.0;
        exportPages.push({
          id: pg.id,
          kind: 'cover',
          num: pg.num,
          label: pg.label || 'Cover',
          title: showCoverText ? (cm.title || state.model.title || 'Untitled Model').trim() : '',
          subtitle: showCoverText
            ? (cm.subtitle || (wordless ? '' : `${allParts.length} pieces · ${allSteps.length} steps`)).trim()
            : '',
          badge: wordless
            ? (showCoverText && (cm as any).creatorName ? (cm as any).creatorName.trim() : '')
            : ((cm as any).creatorName ? (cm as any).creatorName.trim() : `${allParts.length} pcs`),
          previewUrl: renderFallbackPreview([], allParts, az, el, zoom, { highlightNew: false, fadePrev: false }),
          scene: {
            prevPartIdx: [],
            newPartIdx: allPartIndices,
            az,
            el,
            zoom,
            hero: true,
          },
        });
      } else if (pg.kind === 'brick_separator') {
        // Intentionally excluded from the interactive 3D viewer (print/PDF-oriented spread).
      } else if (pg.kind === 'play_features') {
        const pfInputs = collectPlayFeatureModelInputs(state.model, allParts, resolvePart, computeWorldBox);
        const pfPanels = detectPlayFeaturePanels(pfInputs.parts, pfInputs.chapters, {
          hingePoses: pfInputs.hingePoses,
        });
        const pfSteps: InteractiveStepScene[] = pfPanels.map((pn, idx) => {
          const movingSet = new Set(pn.partIds || []);
          const hasMovingSubset = movingSet.size > 0 && Boolean(pn.poseTransform);
          const staticParts = hasMovingSubset ? allParts.filter((p: any) => !movingSet.has(p.id)) : [];
          const movingParts = hasMovingSubset ? allParts.filter((p: any) => movingSet.has(p.id)) : allParts;
          const prevPartIdx = staticParts.flatMap((p: any) => registerPartLeaves(p));
          const newPartIdx = movingParts.flatMap((p: any) => registerPartLeaves(p));
          const focusBounds = pn.focusBox
            ? {
                center: [
                  +((pn.focusBox.min[0] + pn.focusBox.max[0]) * 0.5).toFixed(2),
                  +((pn.focusBox.min[1] + pn.focusBox.max[1]) * 0.5).toFixed(2),
                  +((pn.focusBox.min[2] + pn.focusBox.max[2]) * 0.5).toFixed(2),
                ] as [number, number, number],
                radius: +Math.max(
                  24,
                  Math.hypot(
                    pn.focusBox.max[0] - pn.focusBox.min[0],
                    pn.focusBox.max[1] - pn.focusBox.min[1],
                    pn.focusBox.max[2] - pn.focusBox.min[2],
                  ) * 0.5,
                ).toFixed(2),
              }
            : undefined;
          const playFeatureAnim = pn.poseTransform
            ? (pn.poseTransform.type === 'translate'
                ? {
                    type: 'translate' as const,
                    offset: [
                      +pn.poseTransform.offset[0].toFixed(2),
                      +pn.poseTransform.offset[1].toFixed(2),
                      +pn.poseTransform.offset[2].toFixed(2),
                    ] as [number, number, number],
                    mode: 'oscillate' as const,
                  }
                : {
                    type: 'rotate' as const,
                    pivot: [
                      +pn.poseTransform.pivot[0].toFixed(2),
                      +pn.poseTransform.pivot[1].toFixed(2),
                      +pn.poseTransform.pivot[2].toFixed(2),
                    ] as [number, number, number],
                    axis: [
                      +pn.poseTransform.axis[0].toFixed(5),
                      +pn.poseTransform.axis[1].toFixed(5),
                      +pn.poseTransform.axis[2].toFixed(5),
                    ] as [number, number, number],
                    angleDeg: +pn.poseTransform.angleDeg.toFixed(2),
                    mode: (pn.animationMode === 'spin' ? 'spin' : 'oscillate') as 'spin' | 'oscillate',
                  })
            : undefined;
          const playFeatureArrow = pn.arrow3d && pn.arrow3d.kind !== 'view'
            ? {
                kind: pn.arrow3d.kind as 'hinge' | 'rotate' | 'detach' | 'couple',
                anchor: [
                  +pn.arrow3d.anchor[0].toFixed(2),
                  +pn.arrow3d.anchor[1].toFixed(2),
                  +pn.arrow3d.anchor[2].toFixed(2),
                ] as [number, number, number],
                axis: [
                  +pn.arrow3d.axis[0].toFixed(5),
                  +pn.arrow3d.axis[1].toFixed(5),
                  +pn.arrow3d.axis[2].toFixed(5),
                ] as [number, number, number],
                ...(pn.arrow3d.tangent
                  ? {
                      tangent: [
                        +pn.arrow3d.tangent[0].toFixed(5),
                        +pn.arrow3d.tangent[1].toFixed(5),
                        +pn.arrow3d.tangent[2].toFixed(5),
                      ] as [number, number, number],
                    }
                  : {}),
                spanLdu: +pn.arrow3d.spanLdu.toFixed(2),
                ...(typeof pn.arrow3d.startAngleDeg === 'number' ? { startAngleDeg: +pn.arrow3d.startAngleDeg.toFixed(2) } : {}),
                ...(typeof pn.arrow3d.endAngleDeg === 'number' ? { endAngleDeg: +pn.arrow3d.endAngleDeg.toFixed(2) } : {}),
                ...(typeof pn.arrow3d.headAtStart === 'boolean' ? { headAtStart: pn.arrow3d.headAtStart } : {}),
                ...(typeof pn.arrow3d.headAtEnd === 'boolean' ? { headAtEnd: pn.arrow3d.headAtEnd } : {}),
                color: state.arrowColor,
              }
            : undefined;
          const posedParts = applyPlayFeaturePoseToParts(allParts, pn);
          return {
            stepId: `${pg.id}_${pn.id}_${idx}`,
            stepNum: idx + 1,
            label: wordless ? String(idx + 1) : pn.label,
            pli: [],
            isPlayFeature: true,
            prevPartIdx,
            newPartIdx,
            az: pn.az,
            el: pn.el,
            zoom: pn.zoom ?? 1.0,
            hero: true,
            ...(focusBounds ? { focusBounds } : {}),
            ...(playFeatureAnim ? { playFeatureAnim } : {}),
            ...(playFeatureArrow ? { playFeatureArrow } : {}),
            previewUrl: !isPreview
              ? renderFallbackPreview([], posedParts, pn.az, pn.el, pn.zoom ?? 1.0, {
                  highlightNew: false,
                  fadePrev: false,
                  showArrows: false,
                  playFeatureArrow: pn.arrow3d || null,
                  focusBox: pn.focusBox || null,
                  arrowColor: state.arrowColor,
                  arrowFallbackColor: state.arrowFallbackColor,
                  arrowStyle: state.arrowStyle,
                  arrowOutlines: state.arrowOutlines,
                  arrowLighting: state.arrowLighting,
                })
              : undefined,
          };
        });
        if (pfSteps.length > 0) {
          exportPages.push({
            id: pg.id,
            kind: 'play_features',
            num: pg.num,
            label: pg.label || 'Play Features',
            title: wordless ? '' : (pg.label || 'Play Features'),
            steps: pfSteps,
          });
        }
      } else if (pg.kind === 'roadmap') {
        const az = 38;
        const el = pg.kind === 'roadmap' ? 28 : 24;
        const zoom = 1.0;
        const lastStage = pg.kind === 'roadmap' && pg.roadmapPage?.stages?.length
          ? pg.roadmapPage.stages[pg.roadmapPage.stages.length - 1]
          : null;
        const pgPrevParts = lastStage && Array.isArray(lastStage.prevParts) ? lastStage.prevParts : [];
        const pgNewParts = lastStage
          ? ((Array.isArray(lastStage.newParts) && lastStage.newParts.length > 0)
              ? lastStage.newParts
              : (lastStage.resultParts || lastStage.cumulativeParts || allParts))
          : allParts;
        const pgPrevIdx = pgPrevParts.flatMap((p: any) => registerPartLeaves(p));
        const pgNewIdx = pgNewParts.flatMap((p: any) => registerPartLeaves(p));
        const totalBags = Number(pg.totalBags) || (pg.roadmapPage?.stages?.length || 0);
        const rmRenderOpts = pg.kind === 'roadmap'
          ? {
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
            }
          : { highlightNew: false, fadePrev: false };
        exportPages.push({
          id: pg.id,
          kind: 'divider',
          num: pg.num,
          label: pg.label || 'Overview',
          title: wordless ? '' : (pg.label || 'Overview'),
          subtitle: wordless ? '' : `${totalBags} Bag${totalBags === 1 ? '' : 's'}`,
          previewUrl: renderFallbackPreview(pgPrevParts, pgNewParts, az, el, zoom, rmRenderOpts),
          scene: {
            prevPartIdx: pgPrevIdx,
            newPartIdx: pgNewIdx,
            az,
            el,
            zoom,
            hero: pg.kind !== 'roadmap',
          },
        });
      } else if (pg.kind === 'complete') {
        const comp = normalizeCompleteMeta(state.completeMeta);
        const az = comp.az, el = comp.el, zoom = comp.zoom;
        exportPages.push({
          id: pg.id,
          kind: 'complete',
          num: pg.num,
          label: pg.label || 'Build Complete',
          title: showCompleteText ? (comp.title || 'Build Complete!') : '',
          subtitle: showCompleteText
            ? (comp.subtitle || (wordless ? '' : `${allParts.length} pieces assembled`))
            : '',
          badge: wordless ? '' : 'Complete',
          bgSrc: comp.bgSrc || undefined,
          celebrationSvg: comp.showFireworks !== false
            ? ((comp as any).celebrationStyle === 'fireworks'
                ? buildFireworksSvg()
                : buildCalmCelebrationSvg(1100, 850, { starStroke: theme.accent }))
            : undefined,
          previewUrl: renderFallbackPreview([], allParts, az, el, zoom, { highlightNew: false, fadePrev: false }),
          scene: {
            prevPartIdx: [],
            newPartIdx: allPartIndices,
            az,
            el,
            zoom,
            hero: true,
          },
        });
      } else if (pg.kind === 'back') {
        const bm = normalizeBackMeta(state.backMeta);
        const az = bm.az ?? 215, el = bm.el ?? 24;
        exportPages.push({
          id: pg.id,
          kind: 'back',
          num: pg.num,
          label: pg.label || 'Back Cover',
          title: wordless ? '' : (bm.title || state.model.title),
          subtitle: BACK_COVER_CREDIT,
          bgSrc: bm.bgSrc || undefined,
          note: wordless ? '' : `${allParts.length} pieces · ${allSteps.length} steps`,
          previewUrl: renderFallbackPreview([], allParts, az, el, 0.95, { highlightNew: false, fadePrev: false }),
          scene: {
            prevPartIdx: [],
            newPartIdx: allPartIndices,
            az,
            el,
            zoom: 0.95,
            hero: true,
          },
        });
      } else if (pg.kind === 'section_divider') {
        const previewIdx = (pg.previewParts || []).flatMap((p: any) => registerPartLeaves(p));
        exportPages.push({
          id: pg.id,
          kind: 'section_divider',
          num: pg.num,
          bagNumber: pg.bagNumber || 1,
          label: wordless ? String(pg.bagNumber || 1) : (pg.label || pg.chapterName || 'Section'),
          title: wordless ? '' : (pg.chapterName || pg.label),
          subtitle: wordless
            ? `${pg.pieceCount || previewIdx.length}`
            : `${pg.pieceCount || previewIdx.length} pieces · ${pg.stepCount || 0} steps`,
          badge: wordless
            ? String(pg.bagNumber || 1)
            : (pg.bagNumber ? `Section ${pg.bagNumber}` : 'Section'),
          previewUrl: (pg.previewParts || []).length > 0 ? renderFallbackPreview([], pg.previewParts, 38, 28, 1.0, { highlightNew: false, fadePrev: false }) : undefined,
          scene: previewIdx.length > 0 ? { prevPartIdx: [], newPartIdx: previewIdx, az: 38, el: 28, zoom: 1.0, hero: true } : undefined,
        });
      } else if (pg.kind === 'submodel_page' && pg.step?.subassembly) {
        const subRaw = pg.step.subassembly.buildParts || [];
        const subParts = subRaw.flatMap((p: any) => registerPartLeaves(p));
        const rep = pg.step.subassembly.repeatCount || 1;
        exportPages.push({
          id: pg.id,
          kind: 'submodel_page',
          num: pg.num,
          label: wordless ? `×${rep}` : (pg.label || pg.step.subassembly.name),
          title: wordless ? '' : (pg.step.subassembly.name || 'Submodel'),
          badge: `×${rep}`,
          previewUrl: subRaw.length > 0 ? renderFallbackPreview([], subRaw, 38, 28, 1.0, { highlightNew: false, fadePrev: false }) : undefined,
          scene: { prevPartIdx: [], newPartIdx: subParts, az: 38, el: 28, zoom: 1.0, hero: false },
        });
      } else if (pg.kind === 'bom') {
        const bomCfg = getEffectiveBomConfig();
        const rawEntries = pg.bomEntries || pg.entries || [];
        const bomItems = rawEntries.map((e: any) => {
          const colInfo = resolveColorInfo(e.part.c);
          return {
            partId: e.partIdDisplay || getDisplayPartIdForPart(e.part),
            name: e.meta?.name || resolvePart(e.part.p).name,
            colorName: e.colorName || colInfo?.name || `Color ${e.part.c}`,
            colorHex: e.colorHex || colInfo?.hex || '#9ea3a8',
            qty: e.qty,
            key: `${e.part.p}:${e.part.c}`,
            thumb: getPliThumb(e.part),
          };
        });
        const pageCount = pg.bomPageCount || pg.bomTotal || 1;
        const pageIdx = pg.bomPageIdx ?? pg.bomIdx ?? 0;
        exportPages.push({
          id: pg.id,
          kind: 'bom',
          num: pg.num,
          label: pg.label || 'Parts List',
          title: wordless
            ? (pageCount > 1 ? `${pageIdx + 1}/${pageCount}` : '')
            : (pageCount > 1 ? `Parts List (${pageIdx + 1}/${pageCount})` : 'Parts List'),
          bomFormat: pg.bomFormat || bomCfg.format,
          bomFields: getEnabledBomFields(bomCfg),
          bomItems,
          bomMinCellIn: bomCfg.minCellSizeIn,
        });
      } else if (pg.kind === 'divider') {
        const divMeta = state.dividerAfter[pg.sourcePgId] || {};
        exportPages.push({
          id: pg.id,
          kind: 'divider',
          num: pg.num,
          label: pg.label || 'Divider',
          title: divMeta.title || (wordless ? '' : 'Next Section'),
          subtitle: divMeta.note || '',
        });
      } else if (pg.kind === 'steps' && pg.slots?.length > 0) {
        const stepScenes: any[] = [];
        for (let si = 0; si < pg.slots.length; si++) {
          if (si > 0 && si % 2 === 0) await new Promise<any>((r: any) => setTimeout(r, 0));
          const { ch, step } = pg.slots[si];
          const prev = getPreviousPartsForStep(state.model, ch, step);
          const cam = getStepCamera(step);
          const ov = state.overrides[step.id] || {};
          const effOffsets = getEffectivePartOffsets(step, ov);
          const prevPartIdx = prev.flatMap((p: any) => registerPartLeaves(p));
          const explicitOffsets = (step.defaultPartOffsets || ov.partOffsets)
            ? { ...(step.defaultPartOffsets || {}), ...(ov.partOffsets || {}) }
            : undefined;
          const autoOffsets = (state.autoPlacementArrows !== false && step.autoPartOffsets)
            ? (filterAutoPartOffsets(step.autoPartOffsets, shouldSkipColorCamoOffsets(state)) || undefined)
            : undefined;
          const stepPartsForScene = getRenderNewPartsForStep(step);
          const isRigidSubassembly = Boolean(step.attachedSubmodel || step.attachedMinifig || step.subassembly);
          const rigidSubassemblyCount = step.attachedSubmodel
            ? Math.max(1, Number(step.attachedSubmodel.repeatCount) || 1)
            : step.subassembly
              ? Math.max(1, Number(step.subassembly.repeatCount) || 1)
              : 1;
          const animatedOffsetMap = step.isHingePoseStep
            ? new Map<any, any>()
            : computeAnimatedStepOffsets({
                stepParts: stepPartsForScene.map(toAnimatedPartInput),
                prevParts: prev.map(toAnimatedPartInput),
                explicitOffsets,
                autoOffsets: autoOffsets as any,
                ...(isRigidSubassembly ? { rigidSubassembly: true, rigidSubassemblyCount } : {}),
              });

          const newPartIdx: any[] = [];
          const newPartOffsets: any[] = [];
          for (const p of stepPartsForScene) {
            const leafIndices = registerPartLeaves(p);
            const offVec = step.isHingePoseStep ? [0, 0, 0] : (animatedOffsetMap.get(p.id) || [0, 32, 0]);
            for (const li of leafIndices) {
              newPartIdx.push(li);
              newPartOffsets.push(offVec);
            }
          }

          let pliEntries: any[] = [];
          let htmlRulerCardSvg: string | undefined;
          const buildLooseHtmlPliEntries = (sourceParts: any[]) => {
            const pliMap = new Map<any, any>();
            for (const p of sourceParts || []) {
              const k = `${p.p}:${p.c}`;
              if (!pliMap.has(k)) {
                const tInfo = getPliThumbInfo(p);
                const guide = state.showSizeGuides ? getActualSizeGuide(p.p) : null;
                const cInfo = resolveColorInfo(p.c) || COLORS[71];
                pliMap.set(k, {
                  part: p,
                  partId: p.p,
                  name: resolvePart(p.p).name,
                  colorName: cInfo?.name || COLORS[p.c]?.name || '',
                  colorHex: cInfo?.hex || '#9ea3a8',
                  qty: 0,
                  thumb: tInfo.url,
                  projW: tInfo.projW,
                  projH: tInfo.projH,
                  guide,
                  lengthBadge: guide ? { label: guide.label, shape: guide.shape } : null,
                });
              }
              pliMap.get(k).qty++;
            }
            const rawPliList = Array.from(pliMap.values());
            const entries = rawPliList.map((e: any) => ({
              partId: e.partId,
              key: `${e.part.p}:${e.part.c}`,
              name: e.name,
              colorName: e.colorName,
              colorHex: e.colorHex,
              qty: e.qty,
              thumb: e.thumb,
              projW: e.projW,
              projH: e.projH,
              lengthBadge: e.lengthBadge,
            }));
            return { rawPliList, entries };
          };
          if (step.attachedSubmodel) {
            const compParts = Array.isArray(step.attachedSubmodel.companionParts) ? step.attachedSubmodel.companionParts : [];
            const compEntries = compParts.length > 0 ? buildLooseHtmlPliEntries(compParts).entries : [];
            const attThumb = getSubmodelThumb(step.attachedSubmodel, 220, 165) || '';
            pliEntries = [
              ...compEntries,
              {
                partId: step.attachedSubmodel.name || 'Submodel',
                name: step.attachedSubmodel.name || 'Submodel',
                qty: step.attachedSubmodel.repeatCount || 1,
                thumb: attThumb,
                isSubmodel: true,
              },
            ];
          } else if (step.attachedMinifig) {
            const attMfThumb = getMinifigThumb(
              step.attachedMinifig.canonicalParts || step.attachedMinifig.previewParts,
              `att_${step.attachedMinifig.id}`,
              MINIFIG_BUILD_CAMERA.az,
              MINIFIG_BUILD_CAMERA.el,
              220,
              220,
            ) || '';
            pliEntries = [{
              partId: step.attachedMinifig.name || 'Minifigure',
              name: step.attachedMinifig.name || 'Minifigure',
              qty: 1,
              thumb: attMfThumb,
              isSubmodel: true,
            }];
          } else {
            const { rawPliList, entries } = buildLooseHtmlPliEntries(step.parts || []);
            pliEntries = entries;
            if (state.showSizeGuides) {
              const htmlCoax = shouldShowCoaxialPositionCallout(step, {
                showSizeGuides: state.showSizeGuides,
                isOfficialMfStyle: false,
                calloutAsPages: Boolean(ov.calloutAsPages),
              })
                ? detectCoaxialPositionCallout(
                    (step.parts || []).map((p: any) => ({ id: p.id, title: resolvePart(p.p).name, colorHex: (resolveColorInfo(p.c) || COLORS[71]).hex, box: computeWorldBox(p) })),
                    (prev || []).map((p: any) => ({ id: p.id, title: resolvePart(p.p).name, colorHex: (resolveColorInfo(p.c) || COLORS[71]).hex, box: computeWorldBox(p) })),
                  )
                : null;
              const htmlRulerRows = collectStep1to1RulerRows(
                rawPliList.map((e: any) => ({
                  badge: e.guide,
                  colorHex: e.colorHex,
                  partId: e.part?.p,
                  colorId: e.part?.c,
                })),
                htmlCoax,
              );
              if (htmlRulerRows.length > 0) {
                const htmlPxPerMm = 96 / 25.4;
                attach1to1Ruler3dImages(htmlRulerRows, step.parts || [], prev || [], htmlPxPerMm);
                htmlRulerCardSvg = build1to1RulerCardSvg(htmlRulerRows, htmlPxPerMm, {
                  bg: theme.calloutBg,
                  border: theme.calloutBorder,
                  text: theme.text,
                  accent: theme.accent,
                  maxWidthPx: 260,
                  borderRadiusPx: 8,
                  wordless,
                });
              }
            }
          }
          const isSubmodelStep = Boolean((step.isSubmodelStep || ch.kind === 'submodel') && !step.attachedSubmodel);
          const submodelThumbKey = isSubmodelStep ? ensureSubmodelThumb(ch) : undefined;
          const rawSubRep = Number(step.submodelRepeat || ch.repeatCount || 1);
          const submodelRepeat = (isSubmodelStep && rawSubRep > 1) ? rawSubRep : undefined;
          let inlineCalloutThumbKey: any;
          let inlineCalloutStepThumbKeys: string[] | undefined;
          let inlineCalloutRepeat: any;
          const htmlInlineCallout = resolveStepInlineCallout(step, cam, ov, false);
          if (htmlInlineCallout && Array.isArray(htmlInlineCallout.buildParts) && htmlInlineCallout.buildParts.length > 0) {
            const icKey = `ic_${step.id}${htmlInlineCallout.isSynthetic ? '_tp' : ''}`;
            const htmlBuildSteps = Array.isArray(htmlInlineCallout.buildSteps) && htmlInlineCallout.buildSteps.length >= 2
              ? htmlInlineCallout.buildSteps
              : null;
            if (htmlBuildSteps) {
              const stepKeys: string[] = [];
              const accPrevHtml: any[] = [];
              for (let bi = 0; bi < htmlBuildSteps.length; bi++) {
                const bs = htmlBuildSteps[bi];
                const bsParts = Array.isArray(bs.parts) ? bs.parts : [];
                const bsKey = `${icKey}_s${bi}`;
                if (!submodelThumbs[bsKey]) {
                  const bsAutoOffs = (state.autoPlacementArrows !== false && bs.autoPartOffsets && Object.keys(bs.autoPartOffsets).length > 0)
                    ? bs.autoPartOffsets
                    : undefined;
                  const bsShowArrows = Boolean(state.showArrows && bsAutoOffs);
                  const bsAz = typeof bs.az === 'number' ? bs.az : (typeof htmlInlineCallout.az === 'number' ? htmlInlineCallout.az : 38);
                  const bsEl = typeof bs.el === 'number' ? bs.el : (typeof htmlInlineCallout.el === 'number' ? htmlInlineCallout.el : 30);
                  const bsSnap = renderSnapshot(accPrevHtml.slice(), bsParts, bsAz, bsEl, 220, 160, 1.0, {
                    highlightNew: false,
                    fadePrev: false,
                    showArrows: bsShowArrows,
                    ...(bsAutoOffs ? { partOffsets: bsAutoOffs } : {}),
                    arrowColor: state.arrowColor,
                    accent: theme.accent,
                    stepLighting: state.stepLighting,
                    highQualityStepRender: state.highQualityStepRender,
                    starkBlackOutlines: state.starkBlackOutlines,
                    outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
                  });
                  if (bsSnap?.url) submodelThumbs[bsKey] = bsSnap.url;
                }
                if (submodelThumbs[bsKey]) stepKeys.push(bsKey);
                accPrevHtml.push(...bsParts);
              }
              if (stepKeys.length >= 2) inlineCalloutStepThumbKeys = stepKeys;
            }
            if (!inlineCalloutStepThumbKeys) {
              if (!submodelThumbs[icKey]) {
                const subAutoOffsHtml = (state.autoPlacementArrows !== false && htmlInlineCallout.autoPartOffsets && Object.keys(htmlInlineCallout.autoPartOffsets).length > 0)
                  ? htmlInlineCallout.autoPartOffsets
                  : undefined;
                const showSubArrowsHtml = Boolean(state.showArrows && subAutoOffsHtml);
                const subAzHtml = typeof htmlInlineCallout.az === 'number' ? htmlInlineCallout.az : 38;
                const subElHtml = typeof htmlInlineCallout.el === 'number' ? htmlInlineCallout.el : 30;
                const icSnap = renderSnapshot([], htmlInlineCallout.buildParts, subAzHtml, subElHtml, 240, 180, 1.0, {
                  highlightNew: false,
                  fadePrev: false,
                  showArrows: showSubArrowsHtml,
                  ...(subAutoOffsHtml ? { partOffsets: subAutoOffsHtml } : {}),
                  arrowColor: state.arrowColor,
                  accent: theme.accent,
                  stepLighting: state.stepLighting,
                  highQualityStepRender: state.highQualityStepRender,
                  starkBlackOutlines: state.starkBlackOutlines,
                  outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
                });
                const icUrl = icSnap?.url || getSubmodelThumb(
                  { id: `ih_${icKey}`, name: htmlInlineCallout.name || 'Submodel', canonicalParts: htmlInlineCallout.buildParts },
                  180,
                  135,
                );
                if (icUrl) submodelThumbs[icKey] = icUrl;
              }
              if (submodelThumbs[icKey]) inlineCalloutThumbKey = icKey;
            }
            const icRep = Number(htmlInlineCallout.repeatCount || 1);
            if (icRep > 1) inlineCalloutRepeat = icRep;
          }
          const effectiveCue = getEffectiveStepCue(ch, step);
          const hasCue = Boolean(state.showRotCues && effectiveCue && effectiveCue !== 'none');
          const cueLabel = hasCue ? getRotationCueLabel(effectiveCue, wordless) : undefined;
          const subLabel = (!wordless && step.subassembly)
            ? `Includes ${step.subassembly.name}${(step.subassembly.repeatCount || 1) > 1 ? ` (×${step.subassembly.repeatCount})` : ''}`
            : undefined;

          const poseRotation = (
            step.isHingePoseStep &&
            step.hingePose &&
            Array.isArray(step.hingePose.pivot) &&
            Array.isArray(step.hingePose.axis) &&
            typeof step.hingePose.angleDeg === 'number' &&
            Math.abs(step.hingePose.angleDeg) > 0.5
          )
            ? {
                pivot: [
                  +Number(step.hingePose.pivot[0]).toFixed(2),
                  +Number(step.hingePose.pivot[1]).toFixed(2),
                  +Number(step.hingePose.pivot[2]).toFixed(2),
                ] as [number, number, number],
                axis: [
                  +Number(step.hingePose.axis[0]).toFixed(5),
                  +Number(step.hingePose.axis[1]).toFixed(5),
                  +Number(step.hingePose.axis[2]).toFixed(5),
                ] as [number, number, number],
                angleDeg: +Number(step.hingePose.angleDeg).toFixed(2),
              }
            : undefined;

          stepScenes.push({
            stepId: step.id,
            stepNum: step.num,
            label: wordless ? String(step.num) : `Step ${step.num}`,
            rotationCue: cueLabel,
            rotationCueKind: hasCue ? effectiveCue : undefined,
            subLabel,
            isSubmodelStep: isSubmodelStep || undefined,
            submodelThumbKey,
            submodelRepeat,
            inlineCalloutThumbKey,
            ...(inlineCalloutStepThumbKeys ? { inlineCalloutStepThumbKeys } : {}),
            inlineCalloutRepeat,
            pli: pliEntries,
            ...(htmlRulerCardSvg ? { rulerCardSvg: htmlRulerCardSvg } : {}),
            previewUrl: allSteps.length <= 24
              ? renderFallbackPreview(prev, stepPartsForScene, cam.az, cam.el, ov.modelScale || 1.0, {
                  partOffsets: effOffsets,
                  arrowColor: state.arrowColor,
                  arrowStyle: state.arrowStyle,
                  arrowOutlines: state.arrowOutlines,
                  arrowLighting: state.arrowLighting,
                })
              : undefined,
            prevPartIdx,
            newPartIdx,
            newPartOffsets: !poseRotation && newPartOffsets.length > 0 ? newPartOffsets : undefined,
            ...(poseRotation ? { poseRotation } : {}),
            az: cam.az,
            el: cam.el,
            zoom: ov.modelScale || 1.0,
          });
        }
        await new Promise<any>((r: any) => setTimeout(r, 0));
        exportPages.push({
          id: pg.id,
          kind: 'steps',
          num: pg.num,
          label: pg.label,
          chapterName: wordless ? '' : pg.chapterName,
          steps: stepScenes,
        });
      }
    }

    if (modalOpen && progPct && progBar) {
      progPct.textContent = '90%';
      progBar.style.width = '90%';
    } else if (!modalOpen) {
      showOperationLoadingOverlay(phasePackaging, { progressPct: 90 });
      await yieldToBrowserPaint();
    }

    const htmlDoc = generateInteractiveHtmlDocument({
      version: 1,
      title: cm.title || state.model.title || 'Brick Instruction Manual',
      subtitle: cm.subtitle || '',
      author: (cm as any).creatorName || '',
      editorUrl: PROGRAM_URL || DEFAULT_EDITOR_URL,
      wordless,
      totalPieces: allParts.length,
      totalSteps: allSteps.length,
      theme: {
        bg: themeBgHex,
        bgEnd: theme.bgEnd,
        bgType: theme.bgType || 'solid',
        bgAngle: theme.bgAngle ?? 180,
        text: theme.text,
        muted: theme.muted,
        accent: theme.accent,
        pliBg: theme.pliBg,
        pliBorder: theme.pliBorder,
        calloutBg: theme.calloutBg,
        calloutBorder: theme.calloutBorder,
        headingFont: getThemeFontStack(theme, 'heading'),
        bodyFont: getThemeFontStack(theme, 'body'),
        customFontFaces: collectReferencedCustomFonts([theme]).map(({ family, format, dataUrl }: any) => ({ family, format, dataUrl })),
        isDark: isDarkThemeBg,
      },
      highlightNew: state.highlightNew,
      highlightColor: state.highlightColor,
      arrowColor: state.arrowColor,
      arrowStyle: state.arrowStyle,
      arrowOutlines: state.arrowOutlines,
      arrowLighting: state.arrowLighting,
      fadePrev: state.fadePrev,
      fadeOpacity: state.fadeOpacity,
      unlit: state.stepLighting === 'none',
      proportionalPli: state.proportionalPli !== false,
      pliScale: sanitizePliScale(state.pliScale),
      skipStaticFallback: isPreview,
      prototypes,
      textures,
      submodelThumbs: Object.keys(submodelThumbs).length > 0 ? submodelThumbs : undefined,
      parts: exportedParts,
      pages: exportPages,
    });

    const fileName = buildInteractiveHtmlFilename(state.model.title);
    if (modalOpen && progWrap) progWrap.classList.add('hidden');
    else hideOperationLoadingOverlay();
    return { htmlDoc, fileName };
  } catch (err: any) {
    if (modalOpen && progWrap) progWrap.classList.add('hidden');
    else hideOperationLoadingOverlay();
    showToast(isPreview ? 'Could not preview Interactive 3D HTML.' : 'Could not export Interactive 3D HTML.');
    return null;
  } finally {
    isInteractiveHtmlBuildActive = false;
  }
}

let isPrintPrepActive = false;

function cleanupPrintAllPages() {
  document.body.classList.remove('printing-all-pages');
  const container: any = document.getElementById('printAllPagesContainer');
  if (container) container.innerHTML = '';
  const dynStyle: any = document.getElementById('dynamicPrintPageStyle');
  if (dynStyle) dynStyle.remove();
}

async function runSystemPrintAllPages() {
  if (!state.model || state.pages.length === 0 || isPrintPrepActive) return;
  if (typeof window.print !== 'function') {
    showToast('Printing is not supported in this browser.');
    return;
  }
  isPrintPrepActive = true;
  const progWrap: any = document.getElementById('expProgressWrap');
  const progLbl: any = document.getElementById('expProgressLabel');
  const progPct: any = document.getElementById('expProgressPct');
  const progBar: any = document.getElementById('expProgressBar');
  const readyWrap: any = document.getElementById('expReadyWrap');
  const printContainer: any = document.getElementById('printAllPagesContainer');

  try {
    cleanupPrintAllPages();
    if (readyWrap) readyWrap.classList.add('hidden');
    if (progWrap) progWrap.classList.remove('hidden');

    const pagesToPrint = state.pages;
    const [pageWpt, pageHpt] = getPdfPaperPts();
    const [wIn, hIn] = getActivePagePhysicalInches();

    const renderedPages: any[] = [];
    for (let i = 0; i < pagesToPrint.length; i++) {
      const pct = Math.round(((i + 1) / pagesToPrint.length) * 100);
      if (progLbl) progLbl.textContent = `Preparing page ${i + 1} of ${pagesToPrint.length} for print…`;
      if (progPct) progPct.textContent = `${pct}%`;
      if (progBar) progBar.style.width = `${pct}%`;
      await new Promise<any>((r: any) => setTimeout(r, 8));
      const pg = pagesToPrint[i];
      const pgDims = computePdfPagePixelDimensions(pageWpt, pageHpt, pg.kind);
      renderedPages.push(await renderPageToJpegBytes(pg, pgDims.width, pgDims.height, pageWpt, pageHpt));
    }

    if (printContainer) {
      const decodePromises: any[] = [];
      for (let i = 0; i < renderedPages.length; i++) {
        const sheet: any = document.createElement('div');
        sheet.className = 'print-page-sheet';
        const img: any = document.createElement('img');
        img.className = 'print-page-img';
        img.alt = `Page ${i + 1}`;
        img.src = renderedPages[i].dataUrl;
        sheet.appendChild(img);
        printContainer.appendChild(sheet);
        if (typeof img.decode === 'function') {
          decodePromises.push(img.decode().catch(() => {}));
        }
      }
      await Promise.all(decodePromises);

      const styleEl: any = document.createElement('style');
      styleEl.id = 'dynamicPrintPageStyle';
      styleEl.textContent = `@media print { @page { size: ${wIn.toFixed(2)}in ${hIn.toFixed(2)}in; margin: 0; } }`;
      document.head.appendChild(styleEl);
      document.body.classList.add('printing-all-pages');
    }

    if (progWrap) progWrap.classList.add('hidden');
    (document.getElementById('exportModal') as any).classList.add('hidden');
    resetZoom();

    const onAfterPrint = () => {
      window.removeEventListener('afterprint', onAfterPrint);
      cleanupPrintAllPages();
    };
    window.addEventListener('afterprint', onAfterPrint);
    window.print();
  } catch (_: any) {
    cleanupPrintAllPages();
    if (progWrap) progWrap.classList.add('hidden');
    showToast('Could not prepare pages for printing.');
  } finally {
    isPrintPrepActive = false;
  }
}

function closeExportModal({ syncHash = true }: { syncHash?: boolean } = {}) {
  const el: any = exportPopEl || document.getElementById('exportModal');
  const wasOpen = Boolean(el && !el.classList.contains('hidden'));
  if (el) el.classList.add('hidden');
  if (btnHeaderExportEl) {
    btnHeaderExportEl.classList.remove('export-chip-open');
    btnHeaderExportEl.setAttribute('aria-expanded', 'false');
  }
  if (syncHash && wasOpen) syncAppUrlHash();
}

type ExportModalStep = 'main' | 'print_pdf' | 'viewer_3d' | 'model_3d';

function setExportModalStep(step: ExportModalStep) {
  const panes: Record<ExportModalStep, string> = {
    main: 'expStepMain',
    print_pdf: 'expStepPrintPdf',
    viewer_3d: 'expStep3dViewer',
    model_3d: 'expStep3dModel',
  };
  const titles: Record<ExportModalStep, string> = {
    main: 'Export & Print',
    print_pdf: 'Print / PDF Instructions',
    viewer_3d: '3D Instructions',
    model_3d: 'Model with Steps',
  };
  for (const [k, id] of Object.entries(panes)) {
    document.getElementById(id)?.classList.toggle('hidden', k !== step);
  }
  const backBtn: any = document.getElementById('btnExportBack');
  if (backBtn) backBtn.classList.toggle('hidden', step === 'main');
  const titleEl: any = document.getElementById('expModalTitle');
  if (titleEl) titleEl.textContent = titles[step];
  const summaryEl: any = document.getElementById('expFormatSummary');
  if (summaryEl) summaryEl.classList.toggle('hidden', step !== 'main' && step !== 'print_pdf');
  if (!isPrintPrepActive && !isInteractiveHtmlBuildActive) {
    document.getElementById('expProgressWrap')?.classList.add('hidden');
    document.getElementById('expReadyWrap')?.classList.add('hidden');
  }
}

// Open anchored Export & Print popover (never silently closes during export!)
function openExportModal() {
  if (!state.model || state.pages.length === 0) { showToast('Import a model first.'); return; }
  cleanupPrintAllPages();
  closeMenu();
  setStylePopoverOpen(false);
  closeBricksLibraryModal({ skipReturnToSettings: true });
  closeBomSetupModal();
  (document.getElementById('pageSetupModal') as any).classList.add('hidden');
  const fmt = PAPER_FORMATS[state.paperFormat] || PAPER_FORMATS.a4;
  const [wIn, hIn] = getActivePagePhysicalInches();
  const bookletNote = state.pageNumberFormat !== 'none' && normalizePageNumberPosition(state.pageNumberPosition) === 'outside'
    ? ' · Booklet outside page numbers'
    : '';
  const fmtLabel = fmt.shortName || fmt.name;
  (document.getElementById('expFormatSummary') as any).textContent = `${fmtLabel} (${formatPhysicalDims(wIn, hIn)}) · ${state.pages.length} pages${bookletNote}`;
  const sysPrintBtn: any = document.getElementById('btnSysPrint');
  if (sysPrintBtn) sysPrintBtn.classList.toggle('hidden', typeof window.print !== 'function');
  setExportModalStep('main');
  (document.getElementById('expProgressWrap') as any).classList.add('hidden');
  (document.getElementById('expReadyWrap') as any).classList.add('hidden');
  (document.getElementById('exportModal') as any).classList.remove('hidden');
  if (btnHeaderExportEl) {
    btnHeaderExportEl.classList.add('export-chip-open');
    btnHeaderExportEl.setAttribute('aria-expanded', 'true');
  }
  updateExportPopoverTail();
  syncAppUrlHash();
}

function toggleExportModal() {
  const el: any = exportPopEl || document.getElementById('exportModal');
  if (el && !el.classList.contains('hidden')) {
    if (!isPrintPrepActive) closeExportModal();
    return;
  }
  openExportModal();
}
(document.getElementById('menuPrintBtn') as any).onclick = openExportModal;
const btnExportBack: any = document.getElementById('btnExportBack');
if (btnExportBack) {
  btnExportBack.onclick = () => {
    if (isPrintPrepActive || isInteractiveHtmlBuildActive) return;
    setExportModalStep('main');
  };
}
const btnExpNavPrintPdf: any = document.getElementById('btnExpNavPrintPdf');
if (btnExpNavPrintPdf) btnExpNavPrintPdf.onclick = () => setExportModalStep('print_pdf');
const btnExpNav3dViewer: any = document.getElementById('btnExpNav3dViewer');
if (btnExpNav3dViewer) btnExpNav3dViewer.onclick = () => setExportModalStep('viewer_3d');
const btnExpNav3dModel: any = document.getElementById('btnExpNav3dModel');
if (btnExpNav3dModel) btnExpNav3dModel.onclick = () => setExportModalStep('model_3d');
const btnExpInteractiveHtml: any = document.getElementById('btnExpInteractiveHtml');
if (btnExpInteractiveHtml) btnExpInteractiveHtml.onclick = runInteractiveHtmlExport;
const btnPreviewInteractiveHtml: any = document.getElementById('btnPreviewInteractiveHtml');
if (btnPreviewInteractiveHtml) btnPreviewInteractiveHtml.onclick = runInteractiveHtmlPreview;
const btnCloseInteractiveHtmlPreview: any = document.getElementById('btnCloseInteractiveHtmlPreview');
if (btnCloseInteractiveHtmlPreview) btnCloseInteractiveHtmlPreview.onclick = closeInteractiveHtmlPreview;
const btnDownloadInteractiveHtmlPreview: any = document.getElementById('btnDownloadInteractiveHtmlPreview');
if (btnDownloadInteractiveHtmlPreview) {
  btnDownloadInteractiveHtmlPreview.onclick = async () => {
    const iosWarning = getIosHtmlExportWarningDialog();
    if (iosWarning && !(await openConfirmActionDialog(iosWarning))) return;
    closeInteractiveHtmlPreview();
    const artifact = await buildInteractiveHtmlArtifact('export');
    if (!artifact) return;
    await downloadInteractiveHtmlArtifact(artifact.htmlDoc, artifact.fileName);
  };
}
(document.getElementById('menuPageSetupBtn') as any).onclick = openPageSetupModal;
const btnBackPageSetupWizardEl: any = document.getElementById('btnBackPageSetupWizard');
if (btnBackPageSetupWizardEl) btnBackPageSetupWizardEl.onclick = closePageSetupModal;
const pageSetupCancelBtnEl: any = document.getElementById('pageSetupCancelBtn');
if (pageSetupCancelBtnEl) pageSetupCancelBtnEl.onclick = closePageSetupModal;
(document.getElementById('btnClosePageSetup') as any).onclick = closePageSetupModal;
(document.getElementById('pageSetupDoneBtn') as any).onclick = () => {
  if (importWizardState.active && importWizardState.subpage === 'pageSetup') {
    importWizardState.subpageSnapshot = null;
  }
  closePageSetupModal();
};
(document.getElementById('pageSetupModal') as any).onclick = (e: any) => { if (e.target.id === 'pageSetupModal') closePageSetupModal(); };

(document.getElementById('btnCloseBomSetup') as any).onclick = closeBomSetupModal;
(document.getElementById('bomSetupDoneBtn') as any).onclick = closeBomSetupModal;
(document.getElementById('bomSetupModal') as any).onclick = (e: any) => { if (e.target.id === 'bomSetupModal') closeBomSetupModal(); };
(document.getElementById('errorsModal') as any).onclick = (e: any) => { if (e.target.id === 'errorsModal') { (document.getElementById('errorsModal') as any).classList.add('hidden'); syncAppUrlHash(); } };
(document.getElementById('btnExpAllPdf') as any).onclick = () => runPdfExport(state.pages);
const btnExpLDrawMpd: any = document.getElementById('btnExpLDrawMpd');
if (btnExpLDrawMpd) {
  btnExpLDrawMpd.onclick = async () => {
    if (!state.model) return;
    const mpdText = buildLDrawMpd(state.model, { embeddedDatRaw });
    const fileName = buildLDrawMpdFilename(state.model.title);
    await shareOrDownloadCustomFile(mpdText, fileName, 'Shared LDraw model.', `Exported ${fileName}`);
  };
}
const btnExpStudioIo: any = document.getElementById('btnExpStudioIo');
if (btnExpStudioIo) {
  btnExpStudioIo.onclick = async () => {
    if (!state.model) return;
    try {
      const ioBytes = await buildStudioIoArchive(state.model, { embeddedDatRaw });
      const fileName = buildStudioIoFilename(state.model.title);
      await shareOrDownloadCustomFile(ioBytes, fileName, 'Shared Studio model.', `Exported ${fileName}`);
    } catch (err: any) {
      showToast(err instanceof Error ? err.message : 'Failed to export Studio (.io) file.');
    }
  };
}
(document.getElementById('btnSharePdf') as any).onclick = async () => {
  const { blob: lastPdfBlob, name: lastPdfName } = getLastGeneratedPdf();
  if (!lastPdfBlob) return;
  try {
    const file = new File([lastPdfBlob], lastPdfName, { type: 'application/pdf' });
    await navigator.share({ files: [file] });
  } catch (_: any) {}
};
(document.getElementById('btnSysPrint') as any).onclick = () => {
  runSystemPrintAllPages();
};

async function openStepGenerationForCurrentModel(opts: { initialSelectedSteps?: Set<number> } = {}) {
  if (!state.model) { showToast('Import a model first.'); return; }
  closeMenu();
  const openToken = ++impOpenSeq;
  const titleEl: any = document.getElementById('impTitle');
  const summaryEl: any = document.getElementById('impSummary');
  if (titleEl) titleEl.textContent = 'Step Generation';
  if (summaryEl) summaryEl.textContent = state.model.title || '';
  document.getElementById('importModal')?.classList.remove('hidden');
  setImportAssistantLoading(true, 'Loading model…', 15);
  try {
    const memRel = releaseBackgroundMemoryForStepGen();
    if (memRel?.hadLiveEngine) impState.restoreLivePageOnClose = true;
    await waitForImportPaint();
    if (openToken !== impOpenSeq) return;
    const parsed = (await ensureParsedModelHydrated()) || buildSyntheticParsedFromModel(state.model);
    if (openToken !== impOpenSeq) return;
    if (!parsed) {
      setImportAssistantLoading(false);
      document.getElementById('importModal')?.classList.add('hidden');
      showToast('Import a model first.');
      return;
    }
    await openImportAssistant(parsed, true, {
      openToken,
      initialSelectedSteps: opts.initialSelectedSteps || null,
    });
  } catch (err: any) {
    console.error('[StepGeneration] Failed to open:', err);
    if (openToken === impOpenSeq) {
      setImportAssistantLoading(false);
      document.getElementById('importModal')?.classList.add('hidden');
      showToast('Could not open Step Generation. Please try again.');
    }
  }
}

const menuStepGenBtn: any = document.getElementById('menuStepGenBtn');
if (menuStepGenBtn) {
  menuStepGenBtn.onclick = () => {
    void openStepGenerationForCurrentModel();
  };
}

// Export / Import .biw Project (fully portable: embeds custom .dat geometry, decals, composite defs, theme & fonts!)
async function exportProjectFile() {
  const projectObj = buildBiwProjectPayload({ includeSessionMeta: false });
  if (!projectObj) return;
  const payload = JSON.stringify(projectObj);
  const fileName = buildProjectFileName(state.model.title);
  closeMenu();
  await shareOrDownloadCustomFile(payload, fileName, 'Shared project file.', `Exported ${fileName}`);
}
const btnExpProjectBiw: any = document.getElementById('btnExpProjectBiw');
if (btnExpProjectBiw) btnExpProjectBiw.onclick = exportProjectFile;

async function handleIncomingProjectFile(f: any) {
  if (!f) return;
  try {
    assertProjectFileName(f.name);
    closeOpenModelModal();
    showOperationLoadingOverlay('project_reading', { label: f.name });
    await yieldToBrowserPaint();
    const data: any = parseStudioProjectJson(await f.text());
    await loadProjectData(data, { fileName: f.name, isRecentRestore: false });
  } catch (err: any) {
    hideOperationLoadingOverlay();
    showToast(err?.message || `Could not read project (${PROJECT_FILE_EXT}) file.`);
  }
}

async function loadProjectData(
  data: any,
  opts: { fileName: string; projectId?: string; isRecentRestore?: boolean },
) {
  const fileName = String(opts.fileName || buildProjectFileName(data?.title || 'manual'));
  const isRecentRestore = Boolean(opts.isRecentRestore);
  try {
    if (state.model) {
      // Flush latest state of outgoing project to Recent Projects before switching
      await libStorage.flushCurrentProjectSnapshot();
    }
    const projLabel = data.title || fileName;
    const resolvedProjectId = opts.projectId
      ? String(opts.projectId)
      : resolveProjectIdForImport({
          existing: await listRecentProjects(),
          explicitProjectId: data.projectId || data._sessionMeta?.projectId,
          title: data.title,
          fileName,
        });
    showOperationLoadingOverlay('project_reading', { label: projLabel });
    await yieldToBrowserPaint();
    coverHeroCache.clear();
    const embeddedTexKeys = restoreEmbeddedModelAssets(data.embeddedAssets ?? data);
    const embeddedDecodePromise = embeddedTexKeys.length > 0
      ? textureStore.predecodeKeys(embeddedTexKeys)
      : Promise.resolve(0);
    const sessionMeta = data._sessionMeta && typeof data._sessionMeta === 'object' ? data._sessionMeta : {};
    state.model = {
      title: data.title || 'Loaded Manual',
      subtitle: '',
      chapters: data.chapters || [],
      _projectId: resolvedProjectId,
      _mode: sessionMeta.importMode || 'auto',
      _subdivisionPlan: sessionMeta.subdivisionPlan ?? null,
    };
    state.overrides = data.overrides || {};
    state.stepInserts = data.stepInserts || {};
    state.pageInserts = data.pageInserts || {};
    state.dividerAfter = data.dividerAfter || {};
    // Legacy .biw projects saved before Wordless mode keep their prior labeled appearance.
    state.wordlessMode = typeof data.wordlessMode === 'boolean' ? data.wordlessMode : false;
    state.bomShowTextFields = typeof data.bomShowTextFields === 'boolean' ? data.bomShowTextFields : !state.wordlessMode;
    applyExtraPagesConfig(state, data);
    if (state.showBrickSeparator && typeof ensureBrickSeparatorPartsLoaded === 'function') {
      void ensureBrickSeparatorPartsLoaded(true);
    }
    state.coverMeta = normalizeCoverMeta(data.coverMeta, !state.wordlessMode);
    state.completeMeta = normalizeCompleteMeta(data.completeMeta ? data.completeMeta : { showText: !state.wordlessMode });
    state.backMeta = normalizeBackMeta(data.backMeta);
    if (data.pageNumberFormat) state.pageNumberFormat = data.pageNumberFormat;
    else state.pageNumberFormat = getWordlessSurfaceDefaults(state.wordlessMode).pageNumberFormat;
    state.pageNumberPosition = normalizePageNumberPosition(data.pageNumberPosition);
    if (typeof data.detectDuplicates === 'boolean') state.detectDuplicates = data.detectDuplicates;
    if (typeof data.showProgressBar === 'boolean') state.showProgressBar = data.showProgressBar;
    if (typeof data.autoPlacementArrows === 'boolean') state.autoPlacementArrows = data.autoPlacementArrows;
    if (typeof data.arrowColor === 'string') state.arrowColor = data.arrowColor;
    if (typeof data.arrowFallbackColor === 'string') state.arrowFallbackColor = data.arrowFallbackColor;
    if (typeof data.arrowStyle === 'string') state.arrowStyle = data.arrowStyle;
    if (typeof data.arrowOutlines === 'boolean') state.arrowOutlines = data.arrowOutlines;
    if (typeof data.arrowLighting === 'boolean') state.arrowLighting = data.arrowLighting;
    if (typeof data.stepLighting === 'string') state.stepLighting = data.stepLighting;
    if (typeof data.highQualityStepRender === 'boolean') state.highQualityStepRender = data.highQualityStepRender;
    if (typeof data.highlightNew === 'boolean') state.highlightNew = data.highlightNew;
    if (typeof data.highlightColor === 'string') state.highlightColor = data.highlightColor;
    if (typeof data.highlightLineWeight === 'string') state.highlightLineWeight = data.highlightLineWeight;
    if (typeof data.starkBlackOutlines === 'boolean') state.starkBlackOutlines = data.starkBlackOutlines;
    if (typeof data.outlineLineWeight === 'string') state.outlineLineWeight = data.outlineLineWeight;
    if (typeof data.fadePrev === 'boolean') state.fadePrev = data.fadePrev;
    if (typeof data.fadeOpacity === 'number' && Number.isFinite(data.fadeOpacity)) state.fadeOpacity = data.fadeOpacity;
    if (typeof data.skipColorCamoOffsetsWhenFaded === 'boolean') state.skipColorCamoOffsetsWhenFaded = data.skipColorCamoOffsetsWhenFaded;
    if (typeof data.showRotCues === 'boolean') state.showRotCues = data.showRotCues;
    if (typeof data.showSizeGuides === 'boolean') state.showSizeGuides = data.showSizeGuides;
    if (typeof data.proportionalPli === 'boolean') state.proportionalPli = data.proportionalPli;
    if (typeof data.pliScale === 'number' && Number.isFinite(data.pliScale)) state.pliScale = sanitizePliScale(data.pliScale);
    if (typeof data.showAttachmentStarburst === 'boolean') state.showAttachmentStarburst = data.showAttachmentStarburst;
    if (typeof data.showMinifig1to1 === 'boolean') state.showMinifig1to1 = data.showMinifig1to1;
    if (Array.isArray(data.customFonts) && data.customFonts.length > 0) {
      showOperationLoadingOverlay('project_fonts', { label: projLabel });
      await yieldToBrowserPaint();
      await hydrateCustomUploadedFonts(data.customFonts);
      persistCustomUploadedFonts();
    }
    if (data.customTheme) {
      const incomingTheme = (data.customTheme.bomConfig === undefined && data.bomConfig)
        ? { ...data.customTheme, bomConfig: data.bomConfig }
        : data.customTheme;
      const normalized = normalizeCustomTheme(incomingTheme);
      if (normalized) {
        const { merged, importedIds } = mergeImportedThemes(deps.getCustomThemes(), [normalized]);
        deps.setCustomThemes(merged);
        persistCustomThemes();
        if (importedIds[0]) state.themeId = importedIds[0];
      }
    } else if (data.themeId) {
      state.themeId = resolveThemeById(data.themeId, deps.getCustomThemes()).id;
    }
    // Pre-theme projects stored step display & parts list options at the top level.
    if (!data.customTheme) adoptLegacyStyleOptions(data);
    state.minifigStyle = normalizeMinifigStepStyle(data.minifigStyle ?? data.customTheme?.minifigStyle ?? 'exploded');
    state.minifigPlacement = normalizeMinifigPlacementMode(data.minifigPlacement ?? 'section_start');
    if (data.paperFormat) state.paperFormat = data.paperFormat;
    if (typeof data.customWidth === 'number' && Number.isFinite(data.customWidth)) state.customWidth = data.customWidth;
    if (typeof data.customHeight === 'number' && Number.isFinite(data.customHeight)) state.customHeight = data.customHeight;
    if (data.customUnit === 'in' || data.customUnit === 'cm') state.customUnit = data.customUnit;
    if (typeof data.customPaperW === 'number' && Number.isFinite(data.customPaperW)) state.customPaperW = data.customPaperW;
    if (typeof data.customPaperH === 'number' && Number.isFinite(data.customPaperH)) state.customPaperH = data.customPaperH;
    if (data.orientation) state.orientation = data.orientation;
    if (data.density) state.density = data.density;
    if (data.layout) state.layout = data.layout;
    state.layoutConfig = normalizePageLayoutSpec(data.layoutConfig, data.layout);
    state.layoutGroups = normalizeLayoutGroups(data.layoutGroups);
    syncLegacyLayoutFlag();
    state.model._cameraLayoutAspect = getActivePageLayoutAspect();

    // Load cached standard LDraw parts for this project + auto-fetch any missing parts for full portability!
    const leafIds = collectLeafPartIdsFromChapters(state.model.chapters);
    showOperationLoadingOverlay('project_parts', { label: projLabel, progressPct: 48 });
    const libTexKeys = await loadPartsFromLibraryForIds(leafIds, ({ loaded, total }: { loaded: number; total: number }) => {
      const ratio = total > 0 ? loaded / total : 1;
      showOperationLoadingOverlay('project_parts', {
        label: projLabel,
        status: `Loading 3D part shapes (${loaded}/${total})…`,
        progressPct: 48 + Math.round(ratio * 14),
      });
    });
    await autoFetchMissingPartsForIds(leafIds, projLabel, { progressRange: [62, 84] });
    const pendingTexKeys = textureStore.getPendingKeys([...embeddedTexKeys, ...libTexKeys]);
    if (pendingTexKeys.length > 0) {
      await Promise.all([embeddedDecodePromise, textureStore.predecodeKeys(pendingTexKeys)]);
    } else {
      await embeddedDecodePromise;
    }
    if (!hasComputedAutoPlacementOffsets(state.model.chapters, data.autoPlacementVersion ?? data._sessionMeta?.autoPlacementVersion)) {
      assignAutoPlacementOffsets(state.model.chapters);
    }

    state.pageIdx = isRecentRestore && typeof sessionMeta.pageIdx === 'number' && Number.isFinite(sessionMeta.pageIdx)
      ? Math.max(0, Math.floor(sessionMeta.pageIdx))
      : 0;
    state.undoStack = []; state.redoStack = [];
    state.seenDiagnosticKeys = new Set<any>();
    state.pageSizeWarning = null;
    state.debugLog = createEmptyDebugReportLog();
    libStorage.setErrFilter('all');
    libStorage.setLastSourceRecord({ kind: 'project', fileName });
    void dbDelete('lastModel');
    writeStartupModelHint({
      fileName,
      kind: 'project',
      title: state.model.title,
    });
    showOperationLoadingOverlay('project_rendering', { label: projLabel });
    await yieldToBrowserPaint();
    computeModelDiagnostics();
    closeMenu(); closeOpenModelModal(); resetZoom(); renderAll();
    const loadedSteps = getAllSteps(state.model);
    recordDebugEvent(
      {
        kind: 'project_load',
        fileName,
        fileKind: 'biw',
        modelTitle: state.model.title,
        stepsAfter: `${loadedSteps.length} steps`,
        page: state.pages.length > 0 ? `Pages 1–${state.pages.length}` : undefined,
        importSettings: buildImportSettingsSnapshot({
          state,
          theme: getActiveTheme(),
          appSettings: deps.getAppSettings(),
          importMode: state.model?._mode || 'auto',
          subdivisionPlan: state.model?._subdivisionPlan || null,
        }),
        summary: `Loaded project ${isRecentRestore ? state.model.title : fileName} (${loadedSteps.length} steps, ${state.pages.length} pages)`,
      },
      { syncBaseline: true },
    );
    persistInternalBiwProject(true);
    hideOperationLoadingOverlay();
    showToast(`${isRecentRestore ? 'Opened' : 'Imported'} ${state.model.title}.`);
  } catch (err: any) {
    hideOperationLoadingOverlay();
    showToast(err?.message || `Could not read project (${PROJECT_FILE_EXT}) file.`);
  }
}

const triggerProjectLoad = () => { closeOpenModelModal(); (document.getElementById('projectLoadInput') as any).click(); };
const emptyLoadProjBtn: any = document.getElementById('emptyLoadProjBtn');
if (emptyLoadProjBtn) emptyLoadProjBtn.onclick = triggerProjectLoad;
(document.getElementById('projectLoadInput') as any).onchange = async (e: any) => {
  const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
  await handleIncomingProjectFile(f);
};

// Image Insert & Cover Image Uploads (Creator Logo, Series / Theme Logo, Background)
let pendingCoverImageSlot = 'bg';
function openCoverImagePicker(slot = 'bg') {
  pendingCoverImageSlot = slot;
  const inp: any = document.getElementById('coverImageInput');
  if (inp) inp.click();
}

(document.getElementById('insertImageInput') as any).onchange = (e: any) => {
  const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
  if (getNoteDialogDraft()) {
    handleStepNoteDialogImageFile(f);
    return;
  }
  const r = new FileReader();
  r.onload = () => {
    const active = getActiveStepObj();
    if (!active) return;
    pushUndo();
    const arr = state.stepInserts[active.step.id] || [];
    arr.push({ id: 'ins_' + Date.now().toString(36), kind: 'image', src: r.result, corner: 'bottom-right', scale: 1 });
    state.stepInserts[active.step.id] = arr;
    showToast(`Added image to Step ${active.step.num}.`);
    renderAll();
  };
  r.readAsDataURL(f);
};
(document.getElementById('coverImageInput') as any).onchange = (e: any) => {
  const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
  const slot = pendingCoverImageSlot || 'bg';
  pendingCoverImageSlot = 'bg';
  const r = new FileReader();
  r.onload = () => {
    const pg = state.pages[state.pageIdx];
    pushUndo();
    if (pg.kind === 'cover') {
      state.coverMeta = normalizeCoverMeta(state.coverMeta);
      if (slot === 'creatorLogo') state.coverMeta.creatorLogoSrc = r.result;
      else if (slot === 'themeImage') state.coverMeta.themeImageSrc = r.result;
      else state.coverMeta.bgSrc = r.result;
    } else if (pg.kind === 'complete') {
      state.completeMeta.bgSrc = r.result;
    } else if (pg.kind === 'back') {
      state.backMeta.bgSrc = r.result;
    }
    overviewThumbCache.bumpEpoch();
    renderAll();
    const pageEditModal = document.getElementById('pageEditDialogModal');
    if (pageEditModal && !pageEditModal.classList.contains('hidden')) {
      openPageEditDialog(state.pages[state.pageIdx]);
    }
  };
  r.readAsDataURL(f);
};

// Open / Import Model & Project Proofing Sheet Dialog
async function renderRecentProjects() {
  const items = await listRecentProjects();
  document.querySelectorAll('.recent-projects').forEach((host: any) => {
    host.replaceChildren();
    host.classList.toggle('hidden', items.length === 0);
    if (!items.length) return;
    const title = document.createElement('div');
    title.className = 'text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)] mb-1.5';
    title.textContent = 'Recent Projects';
    host.appendChild(title);
    const list = document.createElement('ul');
    list.className = 'flex flex-col gap-1';
    for (const it of items) {
      const li = document.createElement('li');
      li.className = 'flex items-center gap-1';
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'recent-project-open flex-1 min-w-0 h-9 px-3 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] text-left text-xs font-medium truncate cursor-pointer';
      open.textContent = it.title;
      open.title = `${it.title} · ${new Date(it.updatedAt).toLocaleString()}`;
      open.onclick = async () => {
        if (state.model?._projectId && state.model._projectId === it.id) {
          closeOpenModelModal();
          return;
        }
        const loaded = await loadRecentProject(it.id);
        if (!loaded) { showToast('That recent project is no longer available.'); void renderRecentProjects(); return; }
        closeOpenModelModal();
        await loadProjectData(loaded.project, {
          fileName: loaded.meta.fileName || buildProjectFileName(loaded.meta.title),
          projectId: it.id,
          isRecentRestore: true,
        });
        void renderRecentProjects();
      };
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'w-9 h-9 shrink-0 rounded-md flex items-center justify-center hover:bg-[var(--surface-hover)] text-[var(--muted-foreground)] cursor-pointer';
      rm.setAttribute('aria-label', `Remove ${it.title} from recent projects`);
      rm.textContent = '×';
      rm.onclick = async () => { await removeRecentProject(it.id); void renderRecentProjects(); };
      li.append(open, rm);
      list.appendChild(li);
    }
    host.appendChild(list);
  });
}
void renderRecentProjects();

function openOpenModelModal() {
  if (!state.model) return;
  closeMenu();
  if (libStorage.getSaveInternalBiwTimer()) {
    persistInternalBiwProject(true);
  }
  void renderRecentProjects();
  document.getElementById('openModelModal')?.classList.remove('hidden');
  syncAppUrlHash();
}
function closeOpenModelModal() {
  document.getElementById('openModelModal')?.classList.add('hidden');
  syncAppUrlHash();
}
const triggerImport = () => { closeMenu(); closeOpenModelModal(); (document.getElementById('fileInput') as any).click(); };
(document.getElementById('emptyImportBtn') as any).onclick = triggerImport;
(document.getElementById('menuImportBtn') as any).onclick = openOpenModelModal;
const btnCloseOpenModel: any = document.getElementById('btnCloseOpenModel');
if (btnCloseOpenModel) btnCloseOpenModel.onclick = closeOpenModelModal;
const openModelModalEl: any = document.getElementById('openModelModal');
if (openModelModalEl) {
  openModelModalEl.onclick = (e: any) => { if (e.target === openModelModalEl) closeOpenModelModal(); };
  openModelModalEl.addEventListener('dragover', (e: any) => { e.preventDefault(); });
  openModelModalEl.addEventListener('drop', async (e: any) => {
    e.preventDefault();
    closeOpenModelModal();
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    if (isProjectFileName(file.name)) {
      await handleIncomingProjectFile(file);
      return;
    }
    await handleIncomingModelFile(file);
  });
}
const openModalImportBtn: any = document.getElementById('openModalImportBtn');
if (openModalImportBtn) openModalImportBtn.onclick = triggerImport;
const openModalLoadProjBtn: any = document.getElementById('openModalLoadProjBtn');
if (openModalLoadProjBtn) openModalLoadProjBtn.onclick = triggerProjectLoad;

// Errors Modal, Bottom Error Banner & Dedicated Bricks Library Screen Wiring
(document.getElementById('menuErrorsBtn') as any).onclick = openErrorsModal;
(document.getElementById('btnCloseErrors') as any).onclick = () => { (document.getElementById('errorsModal') as any).classList.add('hidden'); syncAppUrlHash(); };
(document.getElementById('btnBannerSeeErrors') as any).onclick = openErrorsModal;
(document.getElementById('btnBannerDismiss') as any).onclick = dismissErrorBanner;
const btnSettingsBricksLibEl: any = document.getElementById('btnSettingsBricksLib');
if (btnSettingsBricksLibEl) {
  btnSettingsBricksLibEl.onclick = () => {
    closeSettingsModal();
    openBricksLibraryModal(null, { returnToSettings: true });
  };
}
const btnBackBricksLibSettingsEl: any = document.getElementById('btnBackBricksLibSettings');
if (btnBackBricksLibSettingsEl) btnBackBricksLibSettingsEl.onclick = () => closeBricksLibraryModal();
(document.getElementById('btnCloseBricksLib') as any).onclick = () => closeBricksLibraryModal();
(document.getElementById('bricksLibDoneBtn') as any).onclick = () => closeBricksLibraryModal();
(document.getElementById('bricksLibraryModal') as any).onclick = (e: any) => {
  if (e.target.id === 'bricksLibraryModal') {
    closeBricksLibraryModal();
    return;
  }
  if (libUiState.colorFilterOpen) {
    const filterPopover: any = document.getElementById('libColorFilterPopover');
    const filterWrap: any = document.getElementById('libColorFilterWrap');
    const insideFilterPopover = filterPopover && filterPopover.contains(e.target);
    const insideFilterWrap = filterWrap && filterWrap.contains(e.target);
    if (!insideFilterPopover && !insideFilterWrap) {
      setLibColorFilterOpen(false);
    }
  }
  if (libUiState.colorPickerOpen) {
    const popover: any = document.getElementById('libColorPopover');
    const pickerBtn: any = document.getElementById('libColorPickerBtn');
    const inspectorBtn: any = document.getElementById('libInspectorColorBtn');
    const insidePopover = popover && popover.contains(e.target);
    const insidePickerBtn = pickerBtn && pickerBtn.contains(e.target);
    const insideInspectorBtn = inspectorBtn && inspectorBtn.contains(e.target);
    if (!insidePopover && !insidePickerBtn && !insideInspectorBtn) {
      setLibColorPickerOpen(false);
    }
  }
};
const libColorFilterBtnEl: any = document.getElementById('libColorFilterBtn');
if (libColorFilterBtnEl) {
  libColorFilterBtnEl.onclick = (e: any) => {
    e.stopPropagation();
    setLibColorFilterOpen(!libUiState.colorFilterOpen);
  };
}
const libColorFilterClearBtnEl: any = document.getElementById('libColorFilterClearBtn');
if (libColorFilterClearBtnEl) {
  libColorFilterClearBtnEl.onclick = (e: any) => {
    e.stopPropagation();
    applyLibColorFilter(null, true);
  };
}
const libColorFilterPopoverCloseEl: any = document.getElementById('libColorFilterPopoverClose');
if (libColorFilterPopoverCloseEl) {
  libColorFilterPopoverCloseEl.onclick = () => setLibColorFilterOpen(false);
}
const libColorFilterAllBtnEl: any = document.getElementById('libColorFilterAllBtn');
if (libColorFilterAllBtnEl) {
  libColorFilterAllBtnEl.onclick = () => applyLibColorFilter(null, true);
}
const libColorFilterSearchInputEl: any = document.getElementById('libColorFilterSearchInput');
if (libColorFilterSearchInputEl) {
  libColorFilterSearchInputEl.oninput = (e: any) => {
    libUiState.colorFilterQuery = e.target.value || '';
    renderLibColorFilterControls();
    positionLibColorFilterPopover();
  };
}
const libColorPickerBtnEl: any = document.getElementById('libColorPickerBtn');
if (libColorPickerBtnEl) {
  libColorPickerBtnEl.onclick = (e: any) => {
    e.stopPropagation();
    setLibColorPickerOpen(!libUiState.colorPickerOpen, libColorPickerBtnEl);
  };
}
const libColorPopoverCloseEl: any = document.getElementById('libColorPopoverClose');
if (libColorPopoverCloseEl) {
  libColorPopoverCloseEl.onclick = () => setLibColorPickerOpen(false);
}
const libColorSearchInputEl: any = document.getElementById('libColorSearchInput');
if (libColorSearchInputEl) {
  libColorSearchInputEl.oninput = (e: any) => {
    libUiState.colorQuery = e.target.value || '';
    renderLibColorSwatches();
    positionLibColorPopover();
  };
}
const repositionLibPopovers = () => {
  positionLibColorPopover();
  positionLibColorFilterPopover();
};
window.addEventListener('resize', repositionLibPopovers, { passive: true });
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', repositionLibPopovers, { passive: true });
  window.visualViewport.addEventListener('scroll', repositionLibPopovers, { passive: true });
}
const libBrowseGridWrapForPopover: any = document.getElementById('libBrowseGridWrap');
if (libBrowseGridWrapForPopover) {
  libBrowseGridWrapForPopover.addEventListener('scroll', repositionLibPopovers, { passive: true });
}

document.querySelectorAll('.lib-tab-btn').forEach((btn: any) => {
  btn.onclick = () => {
    const nextTab = btn.getAttribute('data-lib-tab');
    if (nextTab === 'browse' || nextTab === 'manage') {
      if (nextTab !== libUiState.tab) {
        setLibColorFilterOpen(false);
        setLibColorPickerOpen(false);
      }
      libUiState.tab = nextTab;
      renderBricksLibraryModal(false);
    }
  };
});

const libSearchInputEl: any = document.getElementById('libSearchInput');
const libSearchClearBtnEl: any = document.getElementById('libSearchClearBtn');
if (libSearchInputEl) {
  libSearchInputEl.oninput = (e: any) => {
    const val = e.target.value || '';
    if (libSearchClearBtnEl) libSearchClearBtnEl.classList.toggle('hidden', val.length === 0);
    clearTimeout(libStorage.getLibSearchDebounceTimer());
    libStorage.setLibSearchDebounceTimer(setTimeout(() => {
      libUiState.query = val;
      renderLibBrowseTab(true);
    }, 90));
  };
}
if (libSearchClearBtnEl) {
  libSearchClearBtnEl.onclick = () => {
    libUiState.query = '';
    if (libSearchInputEl) {
      libSearchInputEl.value = '';
      libSearchInputEl.focus();
    }
    libSearchClearBtnEl.classList.add('hidden');
    renderLibBrowseTab(true);
  };
}

const libCategorySelectEl: any = document.getElementById('libCategorySelect');
if (libCategorySelectEl) {
  libCategorySelectEl.onchange = (e: any) => {
    libUiState.category = e.target.value || 'all';
    renderLibBrowseTab(true);
  };
}

const libIncludeHelpersEl: any = document.getElementById('libIncludeHelpersToggle');
if (libIncludeHelpersEl) {
  libIncludeHelpersEl.onchange = (e: any) => {
    libUiState.includeHelpers = Boolean(e.target.checked);
    renderLibBrowseTab(true);
  };
}

const libLoadMoreBtnEl: any = document.getElementById('libLoadMoreBtn');
if (libLoadMoreBtnEl) {
  libLoadMoreBtnEl.onclick = () => {
    appendLibBrowseBatch(LIB_PAGE_BATCH_SIZE);
  };
}

const btnCloseLibPreviewEl: any = document.getElementById('btnCloseLibPreview');
if (btnCloseLibPreviewEl) {
  btnCloseLibPreviewEl.onclick = () => {
    closeLibPartPreview();
  };
}

const libPreviewStageEl: any = document.getElementById('libPreviewStage');
if (libPreviewStageEl) {
  let orbitActive = false;
  let orbitPointerId: any = null;
  let orbitStartX = 0;
  let orbitStartY = 0;
  let orbitStartAz = 38;
  let orbitStartEl = 24;
  let orbitRaf = 0;

  const scheduleOrbitDraw = (hiRes: any) => {
    if (orbitRaf) cancelAnimationFrame(orbitRaf);
    orbitRaf = requestAnimationFrame(() => {
      orbitRaf = 0;
      const pid = libUiState.selectedId;
      if (!pid) return;
      const { items } = getLibrarySnapshot();
      const item = items.find((x: any) => x.id === pid);
      if (!item || isOnlineOnlyItem(item)) return;
      try {
        drawLibPreviewCanvas(pid, getEffectivePreviewColorForPart(pid), hiRes);
      } catch (_: any) {}
    });
  };

  libPreviewStageEl.addEventListener('pointerdown', (e: any) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const pid = libUiState.selectedId;
    if (!pid) return;
    orbitActive = true;
    orbitPointerId = e.pointerId;
    orbitStartX = e.clientX;
    orbitStartY = e.clientY;
    orbitStartAz = libUiState.previewAz;
    orbitStartEl = libUiState.previewEl;
    const hintEl: any = document.getElementById('libPreviewOrbitHint');
    if (hintEl) hintEl.classList.add('opacity-0');
    try { libPreviewStageEl.setPointerCapture(e.pointerId); } catch (_: any) {}
    e.preventDefault();
  });

  libPreviewStageEl.addEventListener('pointermove', (e: any) => {
    if (!orbitActive || e.pointerId !== orbitPointerId) return;
    const dx = e.clientX - orbitStartX;
    const dy = e.clientY - orbitStartY;
    libUiState.previewAz = ((orbitStartAz - dx * 0.7) % 360 + 360) % 360;
    libUiState.previewEl = Math.max(-85, Math.min(85, orbitStartEl + dy * 0.55));
    scheduleOrbitDraw(false);
  });

  const endOrbit = (e: any) => {
    if (!orbitActive || (orbitPointerId !== null && e.pointerId !== orbitPointerId)) return;
    orbitActive = false;
    orbitPointerId = null;
    const hintEl: any = document.getElementById('libPreviewOrbitHint');
    if (hintEl) hintEl.classList.remove('opacity-0');
    try { libPreviewStageEl.releasePointerCapture(e.pointerId); } catch (_: any) {}
    scheduleOrbitDraw(true);
  };

  libPreviewStageEl.addEventListener('pointerup', endOrbit);
  libPreviewStageEl.addEventListener('pointercancel', endOrbit);
  libPreviewStageEl.addEventListener('dblclick', () => {
    libUiState.previewAz = 38;
    libUiState.previewEl = 24;
    scheduleOrbitDraw(true);
  });
}

(document.getElementById('libSourceSelect') as any).onchange = (e: any) => {
  notFoundDatCache.clear();
  const customWrap: any = document.getElementById('libCustomUrlWrap');
  if (customWrap) customWrap.classList.toggle('hidden', e.target.value !== 'custom');
};

(document.getElementById('libCancelOpBtn') as any).onclick = () => {
  if (!libStorage.getFetchPartsInFlight()) return;
  libStorage.setFetchCancelRequested(true);
  if (libStorage.getActiveFetchAbortCtrl()) libStorage.getActiveFetchAbortCtrl().abort();
  const cancelBtn: any = document.getElementById('libCancelOpBtn');
  if (cancelBtn) {
    cancelBtn.disabled = true;
    cancelBtn.textContent = 'Canceling…';
  }
};

(document.getElementById('libFetchModelBtn') as any).onclick = async () => {
  await fetchMissingPartsOnline();
  renderBricksLibraryModal(false);
};

(document.getElementById('libFetchAllPacksBtn') as any).onclick = async () => {
  const remaining = getAllStarterPackPartIds().filter((id: any) => !userLibRaw.has(id));
  if (!remaining.length) {
    showToast('All starter pack parts are already saved in your Bricks Library!');
    return;
  }
  await fetchPartsOnline({
    mode: 'pack',
    partIds: remaining,
    label: 'all starter packs',
    maxFiles: 3500,
  });
  renderBricksLibraryModal(false);
};

const runCustomIdsFetch = async () => {
  const input: any = document.getElementById('libCustomIdsInput');
  const ids = parsePartIdListInput(input?.value || '');
  if (!ids.length) {
    showToast('Enter at least one LDraw part ID (for example: 3001, 3069b, 3626c).');
    return;
  }
  const res = await fetchPartsOnline({
    mode: 'custom_ids',
    partIds: ids,
    label: ids.length === 1 ? `part ${ids[0]}` : `${ids.length} part IDs`,
  });
  if (res.fetchedParts > 0 && input) input.value = '';
  if (ids.length === 1 && userLibRaw.has(ids[0])) {
    libUiState.selectedId = ids[0];
  }
  renderBricksLibraryModal(false);
};
(document.getElementById('libFetchCustomIdsBtn') as any).onclick = runCustomIdsFetch;
(document.getElementById('libCustomIdsInput') as any).onkeydown = (e: any) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    void runCustomIdsFetch();
  }
};

(document.getElementById('libImportLocalBtn') as any).onclick = () => (document.getElementById('libImportInput') as any).click();
(document.getElementById('libImportInput') as any).onchange = async (e: any) => {
  const files = e.target.files;
  if (files && files.length) {
    await importBricksLibraryFiles(files);
    if (mpState.parsed) refreshMissingPartsPromptAfterLibraryImport();
  }
  e.target.value = '';
};

(document.getElementById('libClearSavedBtn') as any).onclick = async () => {
  const { items, stats } = getLibrarySnapshot();
  const modelReliantSavedCount = state.model
    ? items.filter((it: any) => it.usedInModel && it.sources.includes('saved') && !it.sources.includes('embedded')).length
    : 0;
  const confirmSpec = getLibraryClearSavedConfirmDialog({
    savedFileCount: stats.savedTotalFiles,
    savedTextureCount: stats.savedTextures,
    modelReliantSavedCount,
  });
  if (!confirmSpec) return;
  if (!(await openConfirmActionDialog(confirmSpec))) return;
  userLibRaw.clear();
  userLibTitles.clear();
  movedToAliases.clear();
  notFoundDatCache.clear();
  libStorage.setFullBricksLibraryLoaded(true);
  textureStore.clearLibrary();
  invalidateLibraryRenderCaches();
  await dbClearStore(LIB_STORE);
  updateLibraryStatusUI();
  if (state.model) {
    computeModelDiagnostics();
    renderAll();
  }
  showToast('Cleared all saved files from Bricks Library.');
};

let pendingRawFile: any = null; // { kind:'io'|'ldr', fileName, data }
let mpState: any = {
  parsed: null,
  analysis: null,
  fetching: false,
  attemptedFetch: false,
  token: 0,
};
let impPreviewEngine: any = null;
let impPreviewMesh: any = null;
let impState: any = {
  parsed: null,
  prep: null,
  assessment: null,
  proposals: [],
  selectedId: 'none', // 'none' or proposal.id
  initialSelectedId: 'none',
  activeProposal: null,
  minifigStyle: 'exploded',
  minifigPlacement: 'section_start',
  explodePct: 50,
  isExploded: true,
  colorMode: 'sections', // 'sections' | 'bricks'
  az: 38,
  el: 28,
  zoom: 1.0,
  panX: 0,
  panY: 0,
  isPostImport: false,
  isWizardSubpage: false,
  skipAutoFetch: false,
  pickerOpen: false,
  pickerFocusIdx: 0,
  // Partial / Subsection Step Regeneration state
  scope: 'all' as 'all' | 'selected',
  selectedSteps: new Set<number>(),
  editedPolicy: 'stop_before_first' as EditedStepPolicy,
  stepMethod: 'auto' as StepGenMethod,
  stepPacing: 'standard' as StepGenPacing,
  initialStepMethod: 'auto' as StepGenMethod,
  initialStepPacing: 'standard' as StepGenPacing,
  subsetParsed: null,
  subsetPrep: null,
  subsetAssessment: null,
  subsetProposals: [] as any[],
  effectiveTargetPartIds: new Set<string>(),
  effectiveSpans: [] as Array<{ start: number; end: number }>,
  editAnalysis: null,
  overwrittenEditedSteps: [] as any[],
};

let impOpenSeq = 0;

function resetImpSubsetState() {
  impState.scope = 'all';
  impState.selectedSteps = new Set<number>();
  impState.editedPolicy = 'stop_before_first';
  impState.subsetParsed = null;
  impState.subsetPrep = null;
  impState.subsetAssessment = null;
  impState.subsetProposals = [];
  impState.effectiveTargetPartIds = new Set<string>();
  impState.effectiveSpans = [];
  impState.editAnalysis = null;
  impState.overwrittenEditedSteps = [];
}

function recomputeImpSubsetAnalysis(opts: { resetPolicyToDefault?: boolean } = {}) {
  if (!impState.isPostImport || !state.model || impState.scope !== 'selected') {
    impState.subsetParsed = null;
    impState.subsetPrep = null;
    impState.subsetAssessment = null;
    impState.subsetProposals = [];
    impState.effectiveTargetPartIds = new Set<string>();
    impState.effectiveSpans = [];
    impState.editAnalysis = null;
    impState.overwrittenEditedSteps = [];
    return;
  }

  const allStepEntries = getAllSteps(state.model);
  const allSteps = allStepEntries.map((x: any) => x.step);
  const analysis = analyzeSelectedStepEdits(
    allSteps,
    impState.selectedSteps,
    state.overrides,
    state.stepInserts,
  );
  impState.editAnalysis = analysis;

  const policyOpts = computeEditedStepPolicyOptions(analysis);
  const validPolicyIds = new Set(policyOpts.map((o) => o.id));
  if (opts.resetPolicyToDefault || (policyOpts.length > 0 && !validPolicyIds.has(impState.editedPolicy))) {
    impState.editedPolicy = analysis.defaultPolicy;
  } else if (policyOpts.length === 0) {
    impState.editedPolicy = 'overwrite';
  }

  const resolved = resolveEffectiveRegenerationSpans(
    allSteps,
    impState.selectedSteps,
    impState.editedPolicy,
    state.overrides,
    state.stepInserts,
  );
  impState.effectiveSpans = resolved.effectiveSpans;
  impState.overwrittenEditedSteps = resolved.overwrittenEditedSteps;

  const targetParts: any[] = [];
  const targetPartIds = new Set<string>();
  const parsedPartById = new Map<string, any>();
  for (const p of impState.parsed?.parts || []) {
    if (p?.id) parsedPartById.set(p.id, p);
  }
  for (const sp of resolved.effectiveSpans) {
    for (let a = sp.start; a <= sp.end; a++) {
      const step = allSteps[a - 1];
      if (!step) continue;
      for (const p of step.parts || []) {
        if (!p?.id || targetPartIds.has(p.id)) continue;
        targetPartIds.add(p.id);
        const orig = parsedPartById.get(p.id);
        targetParts.push({
          ...p,
          origStep: orig?.origStep ?? p.origStep ?? a,
          sub: orig?.sub ?? p.sub ?? '',
        });
      }
    }
  }
  impState.effectiveTargetPartIds = targetPartIds;

  if (targetParts.length === 0) {
    impState.subsetParsed = { title: impState.parsed?.title || 'Selection', parts: [], hasSteps: false };
    impState.subsetPrep = null;
    impState.subsetAssessment = null;
    impState.subsetProposals = [];
    impState.selectedId = 'none';
    impState.activeProposal = null;
    return;
  }

  const subsetParsed = {
    title: impState.parsed?.title || 'Selection',
    parts: targetParts,
    hasSteps: Boolean(impState.parsed?.hasSteps),
  };
  impState.subsetParsed = subsetParsed;
  try {
    const subPrep = prepareSubdivisionData(subsetParsed);
    const subAnalyzed = analyzeModelSubdivisions(subPrep.inputs, subPrep.adjacency);
    impState.subsetPrep = subPrep;
    impState.subsetAssessment = subAnalyzed.assessment;
    impState.subsetProposals = subAnalyzed.proposals || [];
  } catch (_: any) {
    impState.subsetPrep = null;
    impState.subsetAssessment = null;
    impState.subsetProposals = [];
  }

  if (impState.selectedId !== 'none' && impState.selectedId !== 'keep') {
    const matched = impState.subsetProposals.find((p: any) => p.id === impState.selectedId);
    if (matched) {
      impState.activeProposal = JSON.parse(JSON.stringify(matched));
    } else {
      impState.selectedId = 'none';
      impState.activeProposal = null;
    }
  } else {
    impState.activeProposal = null;
  }
}

function openOverviewStepGenPicker() {
  if (!state.model) return;
  const importModal: any = document.getElementById('importModal');
  if (importModal) importModal.classList.add('hidden');

  overviewRangeState.pickerMode = 'step_gen';
  overviewRangeState.active = true;
  clearStepRangeSelection(overviewRangeState.selection);
  let lastSeed: number | null = null;
  for (const n of impState.selectedSteps) {
    overviewRangeState.selection.selectedSteps.add(n);
    lastSeed = n;
  }
  overviewRangeState.selection.anchorStep = lastSeed;
  overviewRangeState.selection.anchorAction = 'select';

  overviewRangeState.onPickerConfirm = (chosen: Set<number>) => {
    impState.selectedSteps = new Set<number>(chosen);
    impState.scope = 'selected';
    recomputeImpSubsetAnalysis({ resetPolicyToDefault: true });
    if (importModal) importModal.classList.remove('hidden');
    renderImportAssistantUI();
    rebuildAndDrawImportPreview();
  };
  overviewRangeState.onPickerCancel = () => {
    if (impState.selectedSteps.size === 0) {
      impState.scope = 'all';
      recomputeImpSubsetAnalysis();
    }
    if (importModal) importModal.classList.remove('hidden');
    renderImportAssistantUI();
    rebuildAndDrawImportPreview();
  };

  openOverviewModal();
}

function setImportAssistantLoading(visible: any, label = 'Analyzing model…', pct = 20) {
  const overlay: any = document.getElementById('impLoadingOverlay');
  const labelEl: any = document.getElementById('impLoadingLabel');
  const barEl: any = document.getElementById('impLoadingBarFill');
  const autoBtn: any = document.getElementById('impBtnAuto');
  if (labelEl && label) labelEl.textContent = label;
  if (barEl) barEl.style.width = `${Math.max(5, Math.min(100, Math.round(pct)))}%`;
  if (overlay) overlay.classList.toggle('hidden', !visible);
  if (autoBtn) autoBtn.disabled = Boolean(visible);
}

function waitForImportPaint() {
  return new Promise<any>((resolve: any) => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
  });
}

function closeImportAssistant(keepPendingRaw: any = false, opts: { commitWizard?: boolean } = {}) {
  impOpenSeq++;
  setImportAssistantLoading(false);
  if (impExplodeAnimRaf) {
    cancelAnimationFrame(impExplodeAnimRaf);
    impExplodeAnimRaf = 0;
  }
  const wasWizardSubpage = Boolean(impState.isWizardSubpage && importWizardState.active && importWizardState.subpage === 'slicing');
  if (wasWizardSubpage && opts?.commitWizard === true) {
    importWizardState.importMode = impState.stepMethod === 'keep' ? 'keep' : 'auto';
    importWizardState.stepGenMethod = impState.stepMethod;
    importWizardState.stepGenPacing = impState.stepPacing;
    importWizardState.selectedId = impState.selectedId;
    importWizardState.activeProposal = impState.stepMethod === 'keep'
      ? null
      : impState.activeProposal
        ? JSON.parse(JSON.stringify(impState.activeProposal))
        : null;
    state.minifigStyle = normalizeMinifigStepStyle(impState.minifigStyle);
    state.minifigPlacement = normalizeMinifigPlacementMode(impState.minifigPlacement);
  }
  impState.isWizardSubpage = false;
  impState.pickerOpen = false;
  impPreviewMesh = null;
  if (impPreviewEngine) {
    impPreviewEngine.uploadedMesh = null;
    try { impPreviewEngine.dispose(); } catch (_: any) {}
    impPreviewEngine = null;
    replaceImportPreviewCanvas();
  }
  (document.getElementById('importModal') as any).classList.add('hidden');
  if (wasWizardSubpage && !keepPendingRaw) {
    returnToImportWizard();
    return;
  }
  const shouldRestoreLivePage = Boolean(impState.restoreLivePageOnClose && !keepPendingRaw);
  impState.restoreLivePageOnClose = false;
  state.pendingImport = null;
  if (!keepPendingRaw) pendingRawFile = null;
  impState.parsed = null;
  impState.prep = null;
  impState.assessment = null;
  impState.proposals = [];
  impState.activeProposal = null;
  impState.skipAutoFetch = false;
  resetImpSubsetState();
  if (shouldRestoreLivePage && state.model && state.pages.length > 0) {
    requestAnimationFrame(() => {
      const modal: any = document.getElementById('importModal');
      if (modal && modal.classList.contains('hidden') && state.model && state.pages.length > 0) {
        renderAll();
      }
    });
  }
}

function getPreviewPartMaps() {
  const isSubset = impState.isPostImport && impState.scope === 'selected' && impState.subsetParsed;
  const parts = isSubset ? (impState.subsetParsed.parts || []) : (impState.parsed?.parts || []);
  const prevParts = isSubset
    ? (impState.parsed?.parts || []).filter((p: any) => p?.id && !impState.effectiveTargetPartIds.has(p.id))
    : [];
  const activeAssessment = isSubset ? impState.subsetAssessment : impState.assessment;
  const activePrep = isSubset ? impState.subsetPrep : impState.prep;
  const prop = impState.activeProposal;
  const partOffsets: any = {};
  const partColorOverrides: Record<string, any> | null = impState.colorMode === 'sections' ? {} : null;
  const singleColor = SECTION_PREVIEW_PALETTE[0] || '#2563eb';
  const renderedGroups: Array<{
    id: string;
    indices: number[];
    color: string;
    offset: [number, number, number];
    isCap?: boolean;
    isJoin?: boolean;
  }> = [];
  const coveredIndices = new Set<any>();
  let explodeDist = 0;

  if (prop && prop.sections?.length) {
    const spanRef = Math.max(160, activeAssessment?.longestSpanLdu || 320);
    explodeDist = Math.min(340, Math.max(88, spanRef * 0.44)) * (impState.explodePct / 100);

    prop.sections.forEach((sec: any, sIdx: number) => {
      const groups = sec.repeatPartIndexGroups && sec.repeatPartIndexGroups.length > 1
        ? sec.repeatPartIndexGroups
        : [sec.partIndices];

      groups.forEach((grp: any, gIdx: any) => {
        const sign = groups.length === 2 && gIdx === 1 ? -1 : 1;
        const ox = (sec.explodeOffset?.[0] || 0) * explodeDist * sign;
        const oy = (sec.explodeOffset?.[1] || 0) * explodeDist;
        const oz = (sec.explodeOffset?.[2] || 0) * explodeDist * sign;
        const colHex = groups.length === 2 && gIdx === 1 ? '#38bdf8' : sec.previewColor;

        renderedGroups.push({
          id: `${sec.id || `sec_${sIdx}`}_${gIdx}`,
          indices: grp,
          color: colHex,
          offset: [ox, oy, oz],
          isCap: Boolean(sec.isDetachableCap),
          isJoin: sec.role === 'join',
        });

        for (const pi of grp) {
          coveredIndices.add(pi);
          const p = parts[pi];
          if (!p) continue;
          if (explodeDist > 1) partOffsets[p.id] = { x: ox, y: oy, z: oz, arrow: false };
          if (partColorOverrides) partColorOverrides[p.id] = colHex;
        }
      });
    });
  } else if (partColorOverrides) {
    // Single Continuous Build: tint the entire model in one unified section color
    for (const p of parts) {
      if (p) partColorOverrides[p.id] = singleColor;
    }
  }

  // Position and color each minifigure assembly according to where it is built:
  // - Exploded offsets keep seated drivers & passengers riding inside their host car/section.
  // - Section colors tint minifigs in their own color when built At Beginning, or match their
  //   host section when built per Bag / Section or Before Placing.
  const boxes = activePrep?.boxes;
  const minifigGroups = activePrep?.minifigGroups || [];
  if (boxes && minifigGroups.length > 0) {
    const mfAssignments = resolveMinifigPreviewAssignments(
      minifigGroups,
      renderedGroups,
      boxes,
      impState.minifigPlacement,
      {
        singleBuildColor: singleColor,
        standaloneMinifigColor: MINIFIG_PREVIEW_COLOR,
      },
    );
    for (const a of mfAssignments) {
      const mg = minifigGroups[a.groupIndex];
      if (!mg) continue;
      for (const idx of mg.indices) {
        if (coveredIndices.has(idx)) continue;
        const p = parts[idx];
        if (!p) continue;
        if (explodeDist > 1 && renderedGroups.length > 0) {
          partOffsets[p.id] = { x: a.offset[0], y: a.offset[1], z: a.offset[2], arrow: false };
        }
        if (partColorOverrides) {
          partColorOverrides[p.id] = a.color;
        }
      }
    }
  }
  return { prevParts, parts, partOffsets, partColorOverrides };
}

function replaceImportPreviewCanvas() {
  const oldCanvas: any = document.getElementById('impPreviewCanvas');
  if (!oldCanvas || !oldCanvas.parentNode) return oldCanvas;
  const fresh: any = document.createElement('canvas');
  fresh.id = oldCanvas.id;
  fresh.className = oldCanvas.className;
  oldCanvas.parentNode.replaceChild(fresh, oldCanvas);
  bindImportPreviewCanvasEvents(fresh);
  return fresh;
}

function rebuildAndDrawImportPreview() {
  let canvas: any = document.getElementById('impPreviewCanvas');
  if (!canvas || !impState.parsed) return;
  try {
    // Release prior mesh buffers (including WebGL engine reference) before building new buffers to avoid peak RAM spikes on mobile Safari
    impPreviewMesh = null;
    if (impPreviewEngine) impPreviewEngine.uploadedMesh = null;
    if ((isCompactMemoryViewport || deviceGpuBudget.constrained) && deps.getStudioPhotoEngine()) {
      try { deps.getStudioPhotoEngine().dispose(); } catch (_: any) {}
      deps.setStudioPhotoEngine(null);
    }
    if (impPreviewEngine && (!impPreviewEngine.gl || (typeof impPreviewEngine.gl.isContextLost === 'function' && impPreviewEngine.gl.isContextLost()))) {
      try { impPreviewEngine.dispose(); } catch (_: any) {}
      impPreviewEngine = null;
      canvas = replaceImportPreviewCanvas() || canvas;
    }
    const previewDimCap = deviceGpuBudget.constrained
      ? Math.min(deviceGpuBudget.maxWebGlDim, 768)
      : isCompactMemoryViewport
        ? Math.min(deviceGpuBudget.maxWebGlDim, 1024)
        : deviceGpuBudget.maxWebGlDim;
    if (!impPreviewEngine) {
      impPreviewEngine = new WebGLBrickEngine(canvas, previewDimCap);
      if (!impPreviewEngine.gl || (typeof impPreviewEngine.gl.isContextLost === 'function' && impPreviewEngine.gl.isContextLost())) {
        canvas = replaceImportPreviewCanvas() || canvas;
        impPreviewEngine = new WebGLBrickEngine(canvas, previewDimCap);
      }
    }
    if (!impPreviewEngine.gl || (typeof impPreviewEngine.gl.isContextLost === 'function' && impPreviewEngine.gl.isContextLost())) return;

    const { prevParts, parts, partOffsets, partColorOverrides } = getPreviewPartMaps();
    const hasFadedContext = Array.isArray(prevParts) && prevParts.length > 0;
    const totalPreviewParts = (prevParts?.length || 0) + (parts?.length || 0);
    const skipPreviewEdges = (isCompactMemoryViewport || Boolean(deviceGpuBudget.constrained))
      ? totalPreviewParts > 350
      : totalPreviewParts > 900;
    impPreviewMesh = buildMeshBuffers(prevParts || [], parts, {
      highlightNew: false,
      fadePrev: hasFadedContext,
      fadeOpacity: hasFadedContext ? 0.22 : 1.0,
      showArrows: false,
      accent: '#1a73e8',
      partOffsets,
      partColorOverrides,
      skipCondLines: true,
      skipEdges: skipPreviewEdges,
    });
    drawImportPreviewFrame();
    if (impPreviewEngine && impPreviewMesh) {
      impPreviewEngine.releaseUploadedCpuArrays(impPreviewMesh);
    }
  } catch (err: any) {
    console.warn('[StepGeneration] 3D preview fallback:', err);
    impPreviewMesh = null;
  }
}

function drawImportPreviewFrame() {
  const canvas: any = document.getElementById('impPreviewCanvas');
  if (!canvas || !impPreviewEngine || !impPreviewMesh) return;
  if (
    !impPreviewEngine.gl
    || (typeof impPreviewEngine.gl.isContextLost === 'function' && impPreviewEngine.gl.isContextLost())
    || (impPreviewMesh.cpuArraysReleased && impPreviewEngine.uploadedMesh !== impPreviewMesh)
  ) {
    rebuildAndDrawImportPreview();
    return;
  }
  try {
    const host = canvas.parentElement || canvas;
    const cssW = host.clientWidth || 360;
    const cssH = host.clientHeight || 240;
    const dpr = deviceGpuBudget.constrained
      ? Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.25)
      : isCompactMemoryViewport
        ? Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.5)
        : Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2.5);
    const maxDim = deviceGpuBudget.constrained
      ? Math.min(deviceGpuBudget.maxWebGlDim || 2048, 768)
      : isCompactMemoryViewport
        ? Math.min(deviceGpuBudget.maxWebGlDim || 2048, 1024)
        : (deviceGpuBudget.maxWebGlDim || 2048);
    const minW = isCompactMemoryViewport ? 320 : 540;
    const minH = isCompactMemoryViewport ? 220 : 380;
    const w = Math.min(maxDim, Math.max(minW, Math.round(cssW * dpr)));
    const h = Math.min(maxDim, Math.max(minH, Math.round(cssH * dpr)));
    impPreviewEngine.draw(impPreviewMesh, w, h, impState.az, impState.el, impState.zoom || 1.0, 0, {
      heroShading: true,
      keepUpright: true,
      lineAlpha: 0.48,
      panX: impState.panX || 0,
      panY: impState.panY || 0,
    });
  } catch (err: any) {
    console.warn('[StepGeneration] 3D preview frame skipped:', err);
  }
}

// Orbit, zoom (wheel/pinch), and pan pointer gestures for the 3D Import Preview canvas
const IMP_EXPLODED_PCT = 50;
const IMP_MIN_ZOOM = 0.45;
const IMP_MAX_ZOOM = 5.0;
const IMP_MAX_PAN = 2.5;
let impExplodeAnimRaf = 0;

function syncImportPreviewControlsUI() {
  const wrap: any = document.getElementById('impPreviewControls');
  const expBtn: any = document.getElementById('impExplodeToggleBtn');
  const colBtn: any = document.getElementById('impColorModeToggleBtn');
  const hasProposal = Boolean(impState.activeProposal);
  const show = Boolean(impState.parsed);
  if (wrap) {
    wrap.classList.toggle('opacity-0', !show);
    wrap.classList.toggle('pointer-events-none', !show);
    wrap.classList.toggle('scale-95', !show);
    wrap.classList.toggle('opacity-100', show);
    wrap.classList.toggle('scale-100', show);
  }
  if (expBtn) {
    const isExp = Boolean(impState.isExploded);
    expBtn.className = `glass-pill w-9 h-9 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition ${isExp ? '!bg-[var(--primary)] !text-white !border-transparent' : ''} ${hasProposal ? '' : 'hidden'}`;
    expBtn.title = isExp ? 'Collapse sections' : 'Explode sections';
    expBtn.setAttribute('aria-pressed', isExp ? 'true' : 'false');
    expBtn.innerHTML = isExp
      ? `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" x2="21" y1="10" y2="3"/><line x1="3" x2="10" y1="21" y2="14"/></svg>`
      : `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>`;
  }
  if (colBtn) {
    const isSec = impState.colorMode === 'sections';
    colBtn.className = `glass-pill w-9 h-9 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition ${isSec ? '!bg-[var(--primary)] !text-white !border-transparent' : ''}`;
    colBtn.title = isSec ? 'Section Colors (tap for Part Colors)' : 'Part Colors (tap for Section Colors)';
    colBtn.setAttribute('aria-pressed', isSec ? 'true' : 'false');
  }
}

function animateImportExplode(nextExploded: any) {
  if (impExplodeAnimRaf) {
    cancelAnimationFrame(impExplodeAnimRaf);
    impExplodeAnimRaf = 0;
  }
  impState.isExploded = Boolean(nextExploded);
  syncImportPreviewControlsUI();
  const startPct = Number(impState.explodePct) || 0;
  const targetPct = impState.isExploded ? IMP_EXPLODED_PCT : 0;
  const skipPerFrameMeshRebuild = isCompactMemoryViewport || Boolean(deviceGpuBudget.constrained) || (impState.parsed?.parts?.length || 0) >= 250;
  if (skipPerFrameMeshRebuild || Math.abs(targetPct - startPct) < 0.5) {
    impState.explodePct = targetPct;
    rebuildAndDrawImportPreview();
    return;
  }
  const durationMs = 340;
  const startTime = performance.now();
  const stepFrame = (now: any) => {
    const t = Math.min(1, (now - startTime) / durationMs);
    const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    impState.explodePct = startPct + (targetPct - startPct) * eased;
    rebuildAndDrawImportPreview();
    if (t < 1) {
      impExplodeAnimRaf = requestAnimationFrame(stepFrame);
    } else {
      impState.explodePct = targetPct;
      impExplodeAnimRaf = 0;
    }
  };
  impExplodeAnimRaf = requestAnimationFrame(stepFrame);
}

let impPreviewResizeObserver: any = null;

function bindImportPreviewCanvasEvents(canvas: any) {
  if (!canvas) return;
  const pointers = new Map<any, any>();
  let lastPinchDist = 0;
  let lastMid: any = null;
  let movedDist = 0;
  let lastTapTime = 0;

  const applyPanDelta = (dx: any, dy: any) => {
    const host = canvas.parentElement || canvas;
    const cssW = Math.max(100, host.clientWidth || 360);
    const cssH = Math.max(100, host.clientHeight || 240);
    const zoom = Math.max(IMP_MIN_ZOOM, impState.zoom || 1.0);
    impState.panX = Math.max(-IMP_MAX_PAN, Math.min(IMP_MAX_PAN, impState.panX + (dx / cssW) * (2.0 / zoom)));
    impState.panY = Math.max(-IMP_MAX_PAN, Math.min(IMP_MAX_PAN, impState.panY + (dy / cssH) * (2.0 / zoom)));
  };

  canvas.addEventListener('pointerdown', (e: any) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, btn: e.button, shift: e.shiftKey });
    try { canvas.setPointerCapture(e.pointerId); } catch (_: any) {}
    if (pointers.size === 1) {
      movedDist = 0;
    } else if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      lastMid = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
      movedDist = 999;
    }
  });

  canvas.addEventListener('pointermove', (e: any) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    if (pointers.size === 1) {
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev.x = e.clientX; prev.y = e.clientY;
      movedDist += Math.hypot(dx, dy);
      if (e.shiftKey || prev.btn === 2 || prev.btn === 1 || (e.buttons & 2) || (e.buttons & 4)) {
        applyPanDelta(dx, dy);
      } else {
        impState.az = (impState.az - dx * 0.55 + 360) % 360;
        impState.el = Math.max(-75, Math.min(80, impState.el + dy * 0.45));
      }
      drawImportPreviewFrame();
    } else if (pointers.size === 2) {
      prev.x = e.clientX; prev.y = e.clientY;
      const pts = Array.from(pointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const mid = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
      if (lastPinchDist > 5) {
        impState.zoom = Math.max(IMP_MIN_ZOOM, Math.min(IMP_MAX_ZOOM, (impState.zoom || 1.0) * (dist / lastPinchDist)));
      }
      if (lastMid) {
        applyPanDelta(mid.x - lastMid.x, mid.y - lastMid.y);
      }
      lastPinchDist = dist;
      lastMid = mid;
      movedDist = 999;
      drawImportPreviewFrame();
    }
  });

  const endPtr = (e: any) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) {
      lastPinchDist = 0;
      lastMid = null;
    }
  };

  canvas.addEventListener('pointerup', (e: any) => {
    const now = Date.now();
    if (pointers.size === 1 && movedDist < 6) {
      if (now - lastTapTime < 280) {
        impState.az = 38;
        impState.el = 28;
        impState.zoom = 1.0;
        impState.panX = 0;
        impState.panY = 0;
        lastTapTime = 0;
        drawImportPreviewFrame();
      } else {
        lastTapTime = now;
      }
    }
    endPtr(e);
  });
  canvas.addEventListener('pointercancel', endPtr);
  canvas.addEventListener('contextmenu', (e: any) => e.preventDefault());
  canvas.addEventListener('wheel', (e: any) => {
    e.preventDefault();
    const step = Math.max(0.75, Math.min(1.35, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018))));
    impState.zoom = Math.max(IMP_MIN_ZOOM, Math.min(IMP_MAX_ZOOM, (impState.zoom || 1.0) * step));
    drawImportPreviewFrame();
  }, { passive: false });
}

(function bindImportPreviewOrbit() {
  const canvas: any = document.getElementById('impPreviewCanvas');
  if (!canvas) return;
  bindImportPreviewCanvasEvents(canvas);

  if (!impPreviewResizeObserver && typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
    impPreviewResizeObserver = new ResizeObserver(() => {
      const modal: any = document.getElementById('importModal');
      if (modal && !modal.classList.contains('hidden')) drawImportPreviewFrame();
    });
    impPreviewResizeObserver.observe(canvas.parentElement);
  }
})();

const SINGLE_BUILD_DESCRIPTION = 'Generates clean, buildable steps in one continuous chapter without splitting the model into sections.';

function formatPartCount(n: any) {
  const v = Number(n) || 0;
  return `${v.toLocaleString()} part${v === 1 ? '' : 's'}`;
}

function getImportPickerOptions() {
  const isSubset = impState.isPostImport && impState.scope === 'selected';
  const activeProposals = isSubset ? (impState.subsetProposals || []) : (impState.proposals || []);
  const activeAssessment = isSubset ? impState.subsetAssessment : impState.assessment;
  const activePrep = isSubset ? impState.subsetPrep : impState.prep;
  const totalPartsCount = isSubset
    ? (impState.subsetParsed?.parts?.length || 0)
    : (impState.parsed?.parts?.length || 0);
  const shouldPrompt = Boolean(activeAssessment?.shouldPrompt);
  const minifigGroups = activePrep?.minifigGroups || [];
  const mfPartIndices = minifigGroups.flatMap((mg: any) => mg?.indices || []);
  const isBeginningMf = minifigGroups.length > 0 && normalizeMinifigPlacementMode(impState.minifigPlacement) === 'beginning';
  const minifigChip = isBeginningMf
    ? {
        id: 'sec_minifigs',
        name: minifigGroups.length === 1 ? 'Minifigure' : 'Minifigures',
        partIndices: mfPartIndices,
        previewColor: MINIFIG_PREVIEW_COLOR,
      }
    : null;

  const opts = activeProposals.map((prop: any, idx: any) => {
    const baseSecs = (prop.sections || []).filter((s: any) => s.role !== 'join');
    const secs = minifigChip ? [minifigChip, ...baseSecs] : baseSecs;
    const sectionParts = (prop.sections || []).reduce((acc: any, s: any) => {
      const groups = s.repeatPartIndexGroups && s.repeatPartIndexGroups.length > 1 ? s.repeatPartIndexGroups : [s.partIndices || []];
      return acc + groups.reduce((a: any, g: any) => a + g.length, 0);
    }, 0);
    return {
      id: prop.id,
      title: prop.title,
      description: prop.rationale,
      isRec: idx === 0 && shouldPrompt,
      sections: secs,
      totalParts: sectionParts + (mfPartIndices.length > 0 ? mfPartIndices.length : 0),
    };
  });
  const nonMinifigCount = Math.max(0, totalPartsCount - mfPartIndices.length);
  const singleSections =
    minifigChip && nonMinifigCount > 0
      ? [
          minifigChip,
          {
            id: 'sec_main_build',
            name: 'Main Model',
            partIndices: new Array(nonMinifigCount),
            previewColor: SECTION_PREVIEW_PALETTE[0] || '#2563eb',
          },
        ]
      : [];
  opts.push({
    id: 'none',
    title: 'Single Continuous Build',
    description: SINGLE_BUILD_DESCRIPTION,
    isRec: !shouldPrompt,
    sections: singleSections,
    totalParts: totalPartsCount,
  });
  return opts;
}

function renderSectionChips(sections: any) {
  if (!sections || sections.length === 0) return '';
  return `<div class="flex flex-wrap gap-1.5 pt-1.5">${sections.map((s: any) => {
    const repeat = s.repeatPartIndexGroups && s.repeatPartIndexGroups.length > 1 ? s.repeatPartIndexGroups.length : 1;
    const count = s.partIndices?.length || 0;
    return `<span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-black/10 bg-[var(--card)] text-[var(--foreground)] text-[11px] font-semibold"><span class="w-2 h-2 rounded-full shrink-0" style="background:${escHtml(s.previewColor || 'var(--primary)')}" aria-hidden="true"></span>${escHtml(s.name)}<span class="font-normal text-[var(--muted-foreground)]">${repeat > 1 ? `×${repeat} · ` : ''}${formatPartCount(count)}${repeat > 1 ? ' each' : ''}</span></span>`;
  }).join('')}</div>`;
}

const RECOMMENDED_BADGE_HTML = '<span class="px-1.5 py-0.5 rounded bg-[var(--primary)] text-[var(--primary-foreground)] text-[10px] font-bold uppercase tracking-wider">Recommended</span>';
const RECOMMENDED_BADGE_SELECTED_HTML = '<span class="px-1.5 py-0.5 rounded bg-white/20 text-[var(--primary-foreground)] text-[10px] font-bold uppercase tracking-wider">Recommended</span>';

function selectImportProposal(pid: any) {
  impState.selectedId = pid;
  if (pid === 'none' || pid === 'keep') {
    impState.activeProposal = null;
  } else {
    const pool = impState.isPostImport && impState.scope === 'selected'
      ? (impState.subsetProposals || [])
      : (impState.proposals || []);
    const found = pool.find((p: any) => p.id === pid);
    impState.activeProposal = found ? JSON.parse(JSON.stringify(found)) : null;
  }
  renderImportAssistantUI();
  rebuildAndDrawImportPreview();
}

function renderImportProposalPicker() {
  const pickerEl: any = document.getElementById('impProposalPicker');
  if (!pickerEl) return;
  const opts = getImportPickerOptions();
  const selectedIdx = Math.max(0, opts.findIndex((o: any) => o.id === (impState.selectedId || 'none')));
  const check = `<svg class="w-4 h-4 shrink-0 mt-0.5 text-[var(--primary-foreground)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;

  pickerEl.innerHTML = `
    <div id="impProposalList" role="radiogroup" aria-labelledby="impProposalLabel" class="space-y-2">
      ${opts.map((o: any, i: any) => {
        const isSel = i === selectedIdx;
        const secCount = o.sections.length;
        const meta = o.id === 'none'
          ? `1 chapter · ${formatPartCount(o.totalParts)}`
          : `${secCount} section${secCount === 1 ? '' : 's'} · ${formatPartCount(o.totalParts)}`;
        return `
        <button id="impProposalOpt_${i}" type="button" role="radio" aria-checked="${isSel ? 'true' : 'false'}" data-opt-id="${escHtml(o.id)}"
          class="w-full text-left p-3 rounded-lg border transition-colors cursor-pointer flex items-start gap-2.5 ${
            isSel
              ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
              : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--foreground)]'
          }">
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-[13px] font-bold ${isSel ? 'text-[var(--primary-foreground)]' : 'text-[var(--foreground)]'}">${escHtml(o.title)}</span>
              ${o.isRec ? (isSel ? RECOMMENDED_BADGE_SELECTED_HTML : RECOMMENDED_BADGE_HTML) : ''}
            </div>
            <p class="text-xs leading-snug ${isSel ? 'text-[var(--primary-foreground)]/90' : 'text-[var(--muted-foreground)]'}">${escHtml(o.description)}</p>
            ${isSel && o.sections.length > 0 ? renderSectionChips(o.sections) : `<p class="text-[11px] font-medium ${isSel ? 'text-[var(--primary-foreground)]/80' : 'text-[var(--muted-foreground)]'}">${meta}</p>`}
          </div>
          ${isSel ? check : '<span class="w-4 shrink-0" aria-hidden="true"></span>'}
        </button>`;
      }).join('')}
    </div>`;

  pickerEl.querySelectorAll('[role="radio"]').forEach((btn: any) => {
    btn.addEventListener('click', () => selectImportProposal(btn.getAttribute('data-opt-id')));
  });
}

const STEP_METHOD_OPTIONS: Array<{ id: StepGenMethod; title: string; description: string }> = [
  {
    id: 'auto',
    title: 'Auto',
    description: 'Balances structural stability, local grouping, and camera visibility for natural build steps.',
  },
  {
    id: 'layer_by_layer',
    title: 'Layer-by-Layer',
    description: 'Builds strictly from bottom to top in horizontal passes across each layer.',
  },
  {
    id: 'keep',
    title: 'File Steps',
    description: 'Preserves the exact STEP markers saved in your file without regenerating.',
  },
];

const STEP_PACING_OPTIONS: Array<{ id: StepGenPacing; title: string; description: string }> = [
  {
    id: 'detailed',
    title: 'Detailed',
    description: 'Fewer parts per step for an easier, more gradual build.',
  },
  {
    id: 'standard',
    title: 'Standard',
    description: 'Balanced parts per step matching classic instruction pacing.',
  },
  {
    id: 'compact',
    title: 'Compact',
    description: 'More parts per step for a denser, faster build.',
  },
];

function renderImportStepGenControlsUI() {
  const hasFileSteps = Boolean(impState.parsed?.hasSteps);
  const methodGroup: any = document.getElementById('impMethodGroup');
  const pacingGroup: any = document.getElementById('impPacingGroup');
  const pacingWrap: any = document.getElementById('impStepPacingWrap');
  const sectionOrgWrap: any = document.getElementById('impSectionOrgWrap');
  const check = `<svg class="w-4 h-4 shrink-0 mt-0.5 text-[var(--primary-foreground)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;

  if (!hasFileSteps && impState.stepMethod === 'keep') {
    impState.stepMethod = 'auto';
  }

  if (methodGroup) {
    const visibleMethods = STEP_METHOD_OPTIONS.filter((o) => o.id !== 'keep' || hasFileSteps);
    methodGroup.innerHTML = visibleMethods.map((o) => {
      const isSel = o.id === impState.stepMethod;
      const idAttr = o.id === 'keep' ? ' id="impMethodKeepBtn"' : '';
      return `
        <button${idAttr} type="button" role="radio" aria-checked="${isSel ? 'true' : 'false'}" data-step-method="${escHtml(o.id)}"
          class="imp-method-btn w-full text-left p-3 rounded-lg border transition-colors cursor-pointer flex items-start gap-2.5 ${
            isSel
              ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
              : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--foreground)]'
          }">
          <div class="min-w-0 flex-1 space-y-0.5">
            <div class="text-[13px] font-bold ${isSel ? 'text-[var(--primary-foreground)]' : 'text-[var(--foreground)]'}">${escHtml(o.title)}</div>
            <p class="text-xs leading-snug ${isSel ? 'text-[var(--primary-foreground)]/90' : 'text-[var(--muted-foreground)]'}">${escHtml(o.description)}</p>
          </div>
          ${isSel ? check : '<span class="w-4 shrink-0" aria-hidden="true"></span>'}
        </button>`;
    }).join('');

    methodGroup.querySelectorAll('.imp-method-btn').forEach((btn: any) => {
      btn.addEventListener('click', () => {
        const nextMethod = normalizeStepGenMethod(btn.getAttribute('data-step-method'));
        if (nextMethod === 'keep' && !impState.parsed?.hasSteps) return;
        if (nextMethod === impState.stepMethod) return;
        impState.stepMethod = nextMethod;
        if (nextMethod === 'keep') {
          impState.activeProposal = null;
        } else if (impState.selectedId && impState.selectedId !== 'none' && impState.selectedId !== 'keep') {
          const pool = impState.isPostImport && impState.scope === 'selected'
            ? (impState.subsetProposals || [])
            : (impState.proposals || []);
          const found = pool.find((p: any) => p.id === impState.selectedId);
          impState.activeProposal = found ? JSON.parse(JSON.stringify(found)) : null;
        }
        renderImportAssistantUI();
        rebuildAndDrawImportPreview();
      });
    });
  }

  const isKeep = impState.stepMethod === 'keep';
  if (pacingWrap) pacingWrap.classList.toggle('hidden', isKeep);
  if (pacingGroup) {
    pacingGroup.innerHTML = STEP_PACING_OPTIONS.map((o) => {
      const isSel = o.id === impState.stepPacing;
      return `
        <button type="button" role="radio" aria-checked="${isSel ? 'true' : 'false'}" data-step-pacing="${escHtml(o.id)}"
          class="imp-pacing-btn w-full text-left p-3 rounded-lg border transition-colors cursor-pointer flex items-start gap-2.5 ${
            isSel
              ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
              : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--foreground)]'
          }">
          <div class="min-w-0 flex-1 space-y-0.5">
            <div class="text-[13px] font-bold ${isSel ? 'text-[var(--primary-foreground)]' : 'text-[var(--foreground)]'}">${escHtml(o.title)}</div>
            <p class="text-xs leading-snug ${isSel ? 'text-[var(--primary-foreground)]/90' : 'text-[var(--muted-foreground)]'}">${escHtml(o.description)}</p>
          </div>
          ${isSel ? check : '<span class="w-4 shrink-0" aria-hidden="true"></span>'}
        </button>`;
    }).join('');

    pacingGroup.querySelectorAll('.imp-pacing-btn').forEach((btn: any) => {
      btn.addEventListener('click', () => {
        const nextPacing = normalizeStepGenPacing(btn.getAttribute('data-step-pacing'));
        if (nextPacing === impState.stepPacing) return;
        impState.stepPacing = nextPacing;
        renderImportAssistantUI();
      });
    });
  }

  const isSelectedScope = Boolean(impState.isPostImport && !impState.isWizardSubpage && impState.scope === 'selected');
  const activeProposals = isSelectedScope ? (impState.subsetProposals || []) : (impState.proposals || []);
  const hideSectionOrg = isKeep || (isSelectedScope && activeProposals.length === 0);
  if (sectionOrgWrap) sectionOrgWrap.classList.toggle('hidden', hideSectionOrg);
}

function renderImportScopeUI() {
  const scopeSection: any = document.getElementById('impScopeSection');
  const rangeWrap: any = document.getElementById('impSelectedRangeWrap');
  const rangeSummaryEl: any = document.getElementById('impSelectedRangeSummary');
  const policyWrap: any = document.getElementById('impEditedPolicyWrap');
  const policyLabelEl: any = document.getElementById('impEditedPolicyLabel');
  const policyBtnsEl: any = document.getElementById('impEditedPolicyBtns');
  const mfSection: any = document.getElementById('impMinifigStepsSection');

  const canUseScope = Boolean(
    impState.isPostImport
      && !impState.isWizardSubpage
      && state.model
      && getAllSteps(state.model).length > 1,
  );
  if (scopeSection) scopeSection.classList.toggle('hidden', !canUseScope);
  if (mfSection) mfSection.classList.toggle('hidden', canUseScope && impState.scope === 'selected');
  if (!canUseScope) return;

  const isSelected = impState.scope === 'selected';
  document.querySelectorAll('.imp-scope-btn').forEach((btn: any) => {
    const val = btn.getAttribute('data-imp-scope');
    const active = val === impState.scope;
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.className = `imp-scope-btn py-1.5 px-2.5 rounded-md border font-semibold text-xs transition-colors cursor-pointer ${
      active
        ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
        : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--foreground)]'
    }`;
  });

  if (rangeWrap) rangeWrap.classList.toggle('hidden', !isSelected);
  if (!isSelected) return;

  const spans = impState.effectiveSpans || [];
  const targetPartCount = impState.subsetParsed?.parts?.length || 0;
  if (rangeSummaryEl) {
    if (spans.length > 0) {
      const spanText = formatStepRangeSpans(spans);
      rangeSummaryEl.textContent = `${spanText} · ${formatPartCount(targetPartCount)}`;
      rangeSummaryEl.title = rangeSummaryEl.textContent;
    } else {
      rangeSummaryEl.textContent = 'No steps selected';
      rangeSummaryEl.title = '';
    }
  }

  const analysis = impState.editAnalysis;
  const policyOpts = analysis ? computeEditedStepPolicyOptions(analysis) : [];
  if (policyWrap) policyWrap.classList.toggle('hidden', policyOpts.length === 0);
  if (policyOpts.length > 0 && policyLabelEl && policyBtnsEl) {
    const editedCount = analysis.editedStepsInSelection.length;
    const editedNums = analysis.editedStepsInSelection.slice(0, 3).map((e: any) => `#${e.absNum}`).join(', ');
    policyLabelEl.textContent = editedCount === 1
      ? `Edited step in selection (Step ${editedNums})`
      : `${editedCount} edited steps in selection (${editedNums}${editedCount > 3 ? '…' : ''})`;
    policyBtnsEl.innerHTML = policyOpts.map((opt) => {
      const active = opt.id === impState.editedPolicy;
      return `<button type="button" data-edited-policy="${escHtml(opt.id)}" title="${escHtml(opt.description)}" aria-pressed="${active ? 'true' : 'false'}" class="imp-edited-policy-btn flex-1 min-w-[96px] py-1.5 px-2 rounded-md border font-semibold text-xs transition-colors cursor-pointer ${
        active
          ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
          : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)] text-[var(--foreground)]'
      }">${escHtml(opt.label)}</button>`;
    }).join('');

    policyBtnsEl.querySelectorAll('.imp-edited-policy-btn').forEach((btn: any) => {
      btn.addEventListener('click', () => {
        const nextPolicy = btn.getAttribute('data-edited-policy') as EditedStepPolicy;
        if (!nextPolicy || nextPolicy === impState.editedPolicy) return;
        impState.editedPolicy = nextPolicy;
        recomputeImpSubsetAnalysis();
        renderImportAssistantUI();
        rebuildAndDrawImportPreview();
      });
    });
  }
}

function renderImportAssistantUI() {
  const autoBtn: any = document.getElementById('impBtnAuto');
  const cancelBtn: any = document.getElementById('impBtnCancel');
  const wizDoneBtn: any = document.getElementById('impBtnWizardDone');

  const isWizardSub = Boolean(impState.isWizardSubpage);
  const stepGenVis = getWizardSubpageVisibility(isWizardSub);

  if (cancelBtn) cancelBtn.classList.remove('hidden');
  if (autoBtn) autoBtn.classList.toggle('hidden', isWizardSub);
  if (wizDoneBtn) wizDoneBtn.classList.toggle('hidden', !isWizardSub);
  document.getElementById('btnBackStepGenWizard')?.classList.toggle('hidden', !stepGenVis.showWizardBackButton);

  syncImportPreviewControlsUI();
  renderImportScopeUI();
  renderImportStepGenControlsUI();
  renderImportProposalPicker();
  syncMinifigStyleButtonsUI(impState.minifigStyle);
  syncMinifigPlacementButtonsUI(impState.minifigPlacement);

  const isSelectedScope = Boolean(impState.isPostImport && !isWizardSub && impState.scope === 'selected');
  const isKeepSelected = impState.stepMethod === 'keep';
  const mfStyleChanged = normalizeMinifigStepStyle(impState.minifigStyle) !== normalizeMinifigStepStyle(state.minifigStyle);
  const mfPlacementChanged = normalizeMinifigPlacementMode(impState.minifigPlacement) !== normalizeMinifigPlacementMode(state.minifigPlacement);
  const isMinifigOnlyChange = Boolean(
    impState.isPostImport
      && !isWizardSub
      && !isSelectedScope
      && impState.selectedId === impState.initialSelectedId
      && impState.stepMethod === impState.initialStepMethod
      && impState.stepPacing === impState.initialStepPacing
      && (mfStyleChanged || mfPlacementChanged),
  );

  if (isSelectedScope) {
    applyDestructiveNoticeToEl(
      'impActionNotice',
      getPartialRegenDestructiveNotice({
        overwrittenEditedSteps: impState.overwrittenEditedSteps || [],
        isKeepStepsAction: isKeepSelected,
      }),
    );
  } else {
    const editsSummary = getCurrentManualEditsSummary();
    applyDestructiveNoticeToEl(
      'impActionNotice',
      stepGenVis.showStepGenDestructiveNotice && !isMinifigOnlyChange
        ? getStepGenerationDestructiveNotice({
            isPostImport: impState.isPostImport,
            editsSummary,
            wordlessResetNotice: null,
            isKeepStepsAction: isKeepSelected,
          })
        : null,
    );
  }

  if (isWizardSub || !autoBtn) return;

  if (isSelectedScope) {
    const hasSpans = Array.isArray(impState.effectiveSpans) && impState.effectiveSpans.length > 0;
    autoBtn.disabled = !hasSpans;
    autoBtn.textContent = isKeepSelected ? 'Apply File Steps to Selection' : 'Regenerate Selected Steps';
    return;
  }

  autoBtn.disabled = false;

  if (isMinifigOnlyChange) {
    autoBtn.textContent = 'Apply Minifigure Steps';
    return;
  }

  if (isKeepSelected) {
    autoBtn.textContent = impState.isPostImport ? 'Apply Existing File Steps' : 'Keep Existing File Steps';
    return;
  }

  const active = impState.activeProposal;
  if (!active) {
    autoBtn.textContent = impState.isPostImport ? 'Regenerate' : 'Generate Manual';
    return;
  }

  autoBtn.textContent = impState.isPostImport
    ? 'Regenerate'
    : `Generate Manual (${active.title})`;
}

async function openImportAssistant(parsed: any, isPostImport: any = false, opts: any = {}) {
  if (impExplodeAnimRaf) {
    cancelAnimationFrame(impExplodeAnimRaf);
    impExplodeAnimRaf = 0;
  }
  const openToken = opts?.openToken ?? ++impOpenSeq;
  const isWizardSubpage = Boolean(opts && opts.isWizardSubpage);

  const modalEl: any = document.getElementById('importModal');
  const titleEl: any = document.getElementById('impTitle');
  const summaryEl: any = document.getElementById('impSummary');
  if (titleEl) {
    titleEl.textContent = isWizardSubpage ? 'Step Generation — Slicing' : 'Step Generation';
  }
  if (summaryEl && parsed?.title) {
    summaryEl.textContent = `${parsed.title} · ${formatPartCount(parsed.parts?.length || 0)}`;
  }
  modalEl?.classList.remove('hidden');

  try {
    const memRel = releaseBackgroundMemoryForStepGen();
    if (memRel?.hadLiveEngine) impState.restoreLivePageOnClose = true;
    const cached = parsed?._cachedSubdivisionAnalysis || null;
    const hasProvidedPrep = Boolean(opts?.prep);
    const hasProvidedAnalysis = Boolean(opts?.assessment && opts?.proposals);
    const needsCompute = (!hasProvidedPrep && !cached?.prep) || (!hasProvidedAnalysis && !cached?.analyzed);

    let prep = opts?.prep || cached?.prep || null;
    if (!prep) {
      setImportAssistantLoading(true, 'Analyzing part connections…', 38);
      await waitForImportPaint();
      if (openToken !== impOpenSeq) return;
      prep = prepareSubdivisionData(parsed);
    }

    let analyzed = hasProvidedAnalysis
      ? { assessment: opts.assessment, proposals: opts.proposals }
      : (cached?.analyzed || null);
    if (!analyzed) {
      setImportAssistantLoading(true, 'Finding detachable sub-assemblies…', 70);
      await waitForImportPaint();
      if (openToken !== impOpenSeq) return;
      analyzed = analyzeModelSubdivisions(prep.inputs, prep.adjacency);
    }

    if (parsed && !parsed._cachedSubdivisionAnalysis) {
      parsed._cachedSubdivisionAnalysis = { prep, analyzed };
    }

    const { assessment, proposals } = analyzed;
    if (openToken !== impOpenSeq) return;

    state.pendingImport = parsed;
    impState.parsed = parsed;
    impState.prep = prep;
    impState.assessment = assessment;
    impState.proposals = proposals;
    impState.isPostImport = isPostImport;
    impState.isWizardSubpage = isWizardSubpage;
    impState.pickerOpen = false;
    impState.colorMode = 'sections';
    impState.az = 38;
    impState.el = 28;
    impState.zoom = 1.0;
    impState.panX = 0;
    impState.panY = 0;

    if (isWizardSubpage) {
      impState.selectedId = importWizardState.importMode === 'keep'
        ? 'keep'
        : (importWizardState.selectedId || 'none');
      impState.activeProposal = importWizardState.importMode === 'keep'
        ? null
        : importWizardState.activeProposal
          ? JSON.parse(JSON.stringify(importWizardState.activeProposal))
          : null;
    } else {
      // When reopened from Step Generation menu, match the currently active plan if any; otherwise pick recommended
      const currentPlan = isPostImport ? state.model?._subdivisionPlan : null;
      const matchedExisting = currentPlan
        ? proposals.find((p: any) => p.id === currentPlan.id || p.strategy === currentPlan.strategy)
        : null;

      const defaultProp = pickDefaultSubdivisionProposal(assessment, proposals);
      if (matchedExisting) {
        impState.selectedId = matchedExisting.id;
        impState.activeProposal = JSON.parse(JSON.stringify(matchedExisting));
      } else if (isPostImport && !currentPlan) {
        impState.selectedId = 'none';
        impState.activeProposal = null;
      } else if (defaultProp) {
        impState.selectedId = defaultProp.id;
        impState.activeProposal = JSON.parse(JSON.stringify(defaultProp));
      } else {
        impState.selectedId = 'none';
        impState.activeProposal = null;
      }
    }

    impState.initialSelectedId = impState.selectedId;
    if (isWizardSubpage) {
      impState.stepMethod = normalizeStepGenMethod(
        importWizardState.stepGenMethod || (importWizardState.importMode === 'keep' ? 'keep' : 'auto'),
      );
      impState.stepPacing = normalizeStepGenPacing(importWizardState.stepGenPacing);
    } else if (isPostImport) {
      impState.stepMethod = normalizeStepGenMethod(
        state.model?._stepGenOpts?.method || (state.model?._mode === 'keep' ? 'keep' : 'auto'),
      );
      impState.stepPacing = normalizeStepGenPacing(state.model?._stepGenOpts?.pacing);
    } else {
      impState.stepMethod = 'auto';
      impState.stepPacing = 'standard';
    }
    if (!parsed?.hasSteps && impState.stepMethod === 'keep') {
      impState.stepMethod = 'auto';
    }
    impState.initialStepMethod = impState.stepMethod;
    impState.initialStepPacing = impState.stepPacing;
    impState.minifigStyle = normalizeMinifigStepStyle(state.minifigStyle);
    impState.minifigPlacement = normalizeMinifigPlacementMode(state.minifigPlacement);
    resetImpSubsetState();
    if (isPostImport && !isWizardSubpage && opts?.initialSelectedSteps && opts.initialSelectedSteps.size > 0) {
      impState.scope = 'selected';
      impState.selectedSteps = new Set<number>(opts.initialSelectedSteps);
      impState.selectedId = 'none';
      impState.activeProposal = null;
      recomputeImpSubsetAnalysis({ resetPolicyToDefault: true });
    }
    impState.isExploded = Boolean(impState.activeProposal);
    impState.explodePct = impState.isExploded ? IMP_EXPLODED_PCT : 0;

    const reasonStr = assessment.reasons.length > 0
      ? `${parsed.title} · ${assessment.reasons.join(' · ')}.`
      : `${parsed.title} · ${formatPartCount(parsed.parts.length)}${parsed.submodelCount ? ` across ${parsed.submodelCount} submodels` : ''}.`;
    if (summaryEl) summaryEl.textContent = reasonStr;

    renderImportAssistantUI();

    if (needsCompute || (parsed.parts?.length || 0) >= 120) {
      setImportAssistantLoading(true, 'Rendering 3D preview…', 92);
      await waitForImportPaint();
      if (openToken !== impOpenSeq) return;
      rebuildAndDrawImportPreview();
      setImportAssistantLoading(false);
    } else {
      setImportAssistantLoading(false);
      requestAnimationFrame(() => {
        if (openToken === impOpenSeq) rebuildAndDrawImportPreview();
      });
    }
  } catch (err: any) {
    console.error('[StepGeneration] Error while loading Step Generation:', err);
    if (openToken === impOpenSeq) {
      setImportAssistantLoading(false);
      showToast('Could not finish loading Step Generation.');
    }
  } finally {
    if (openToken === impOpenSeq) {
      setImportAssistantLoading(false);
    }
  }
}

// ============================================================================
// IMPORT WIZARD (Read-Only Project-Level Defaults Summary -> Editable Subpages)
// ============================================================================
function capturePreWizardStateSnapshot() {
  return {
    themeId: state.themeId,
    customThemes: JSON.parse(JSON.stringify(deps.getCustomThemes() || [])),
    themeRecents: [...(deps.getThemeRecents() || [])],
    wordlessMode: state.wordlessMode,
    bomShowTextFields: state.bomShowTextFields,
    pageNumberFormat: state.pageNumberFormat,
    pageNumberPosition: normalizePageNumberPosition(state.pageNumberPosition),
    paperFormat: state.paperFormat,
    orientation: state.orientation,
    customWidth: state.customWidth,
    customHeight: state.customHeight,
    customUnit: state.customUnit,
    density: state.density,
    layoutConfig: JSON.parse(JSON.stringify(state.layoutConfig || {})),
    ...pickExtraPagesConfig(state),
    detectDuplicates: state.detectDuplicates,
    minifigStyle: normalizeMinifigStepStyle(state.minifigStyle),
    minifigPlacement: normalizeMinifigPlacementMode(state.minifigPlacement),
    coverMeta: JSON.parse(JSON.stringify(state.coverMeta || {})),
    completeMeta: JSON.parse(JSON.stringify(state.completeMeta || {})),
  };
}

function restorePreWizardStateSnapshot(snap: any) {
  if (!snap) return;
  if (Array.isArray(snap.customThemes)) {
    deps.setCustomThemes(snap.customThemes);
    persistCustomThemes();
  }
  if (Array.isArray(snap.themeRecents)) {
    deps.setThemeRecents(snap.themeRecents);
    saveThemeRecentsToStorage(snap.themeRecents);
  }
  state.themeId = snap.themeId;
  applyActiveThemeStyleToState();
  state.wordlessMode = snap.wordlessMode;
  state.bomShowTextFields = snap.bomShowTextFields;
  state.pageNumberFormat = snap.pageNumberFormat;
  state.pageNumberPosition = normalizePageNumberPosition(snap.pageNumberPosition);
  state.paperFormat = snap.paperFormat;
  state.orientation = snap.orientation;
  state.customWidth = snap.customWidth;
  state.customHeight = snap.customHeight;
  state.customUnit = snap.customUnit;
  state.density = snap.density;
  state.layoutConfig = snap.layoutConfig;
  applyExtraPagesConfig(state, snap);
  state.detectDuplicates = snap.detectDuplicates;
  if (snap.minifigStyle) state.minifigStyle = normalizeMinifigStepStyle(snap.minifigStyle);
  if (snap.minifigPlacement) state.minifigPlacement = normalizeMinifigPlacementMode(snap.minifigPlacement);
  state.coverMeta = snap.coverMeta;
  state.completeMeta = snap.completeMeta;
}

function clearImportWizardState() {
  importWizardState.active = false;
  importWizardState.subpage = null;
  importWizardState.parsed = null;
  importWizardState.prep = null;
  importWizardState.assessment = null;
  importWizardState.proposals = [];
  importWizardState.importMode = 'auto';
  importWizardState.stepGenMethod = 'auto';
  importWizardState.stepGenPacing = 'standard';
  importWizardState.selectedId = 'none';
  importWizardState.activeProposal = null;
  importWizardState.skipAutoFetch = false;
  importWizardState.snapshot = null;
  importWizardState.subpageSnapshot = null;
  styleModalSnapshot = null;
  document.getElementById('importWizardModal')?.classList.add('hidden');
}

function cancelImportWizard() {
  const snap = importWizardState.snapshot;
  if (importWizardState.subpage === 'style' && stylePopEl) {
    stylePopEl.classList.remove('style-popover-wizard-mode', 'style-popover-modal-mode');
    stylePopEl.classList.add('hidden');
  }
  document.getElementById('pageSetupModal')?.classList.add('hidden');
  document.getElementById('importModal')?.classList.add('hidden');
  clearImportWizardState();
  state.pendingImport = null;
  pendingRawFile = null;
  restorePreWizardStateSnapshot(snap);
  if (state.model) renderAll();
  else syncMenuControls();
}

function pickDefaultSubdivisionProposal(assessment: any, proposals: any) {
  if (!Array.isArray(proposals) || proposals.length === 0) return null;
  const detachable = proposals.find(
    (p: any) => p && p.strategy === 'structural_modules' && p.title === 'Detachable Sub-Assemblies',
  );
  if (detachable) return detachable;
  return assessment?.shouldPrompt ? proposals[0] : null;
}

function getImportWizardItemIconSvg(itemId: any) {
  switch (itemId) {
    case 'slicing':
      return '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="10" x2="21" y1="6" y2="6"/><line x1="10" x2="21" y1="12" y2="12"/><line x1="10" x2="21" y1="18" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg>';
    case 'wordless':
      return '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.5A8.5 8.5 0 0 0 6.2 5.4L4 7.6"/><polyline points="4 3.5 4 7.6 8.1 7.6"/><path d="M3.5 12.5A8.5 8.5 0 0 0 17.8 18.6L20 16.4"/><polyline points="20 20.5 20 16.4 15.9 16.4"/></svg>';
    case 'rendering':
      return '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 7.5 12 12l9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>';
    case 'format':
      return '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" x2="16" y1="8" y2="8"/><line x1="8" x2="16" y1="12" y2="12"/><line x1="8" x2="12" y1="16" y2="16"/></svg>';
    default:
      return '';
  }
}

function renderImportWizardUI() {
  const listEl: any = document.getElementById('impWizItemsList');
  if (!listEl || !importWizardState.parsed) return;

  const theme = getActiveTheme();
  const activeFmt = PAPER_FORMATS[state.paperFormat] || PAPER_FORMATS.a4;
  const layoutSummary = describePageLayoutSpec(normalizePageLayoutSpec(state.layoutConfig));

  const items = buildImportWizardSummaryItems({
    importMode: importWizardState.importMode,
    activeProposal: importWizardState.activeProposal,
    detectDuplicates: Boolean(state.detectDuplicates),
    hasFileSteps: Boolean(importWizardState.parsed.hasSteps),
    themeName: theme.name,
    themeBuiltIn: Boolean(theme.builtIn || BUILT_IN_THEME_IDS.has(theme.id)),
    themeBgColor: theme.bgColor || '#d8ecfd',
    themeBgColorEnd: theme.bgColorEnd,
    themeBgType: theme.bgType === 'gradient' ? 'gradient' : 'solid',
    themeAccent: theme.accent || '#1a73e8',
    themeText: theme.text || '#172536',
    stepLighting: state.stepLighting,
    highQualityStepRender: Boolean(state.highQualityStepRender),
    starkBlackOutlines: Boolean(state.starkBlackOutlines),
    outlineLineWeight: state.outlineLineWeight,
    autoPlacementArrows: state.autoPlacementArrows !== false,
    highlightNew: Boolean(state.highlightNew),
    highlightLineWeight: state.highlightLineWeight,
    fadeOpacity: Number(state.fadeOpacity ?? 1.0),
    wordlessMode: Boolean(state.wordlessMode),
    paperFormat: state.paperFormat,
    paperFormatLabel: activeFmt.shortName || activeFmt.name,
    supportsOrientation: Boolean(activeFmt.supportsOrientation),
    orientation: state.orientation === 'portrait' ? 'portrait' : 'landscape',
    customWidth: state.customWidth,
    customHeight: state.customHeight,
    customUnit: state.customUnit === 'cm' ? 'cm' : 'in',
    layoutSummary,
    density: state.density || 'balanced',
    pageNumberPosition: normalizePageNumberPosition(state.pageNumberPosition),
  });

  listEl.innerHTML = items.map((item: any) => {
    const leading = item.swatch
      ? `<span class="w-9 h-9 rounded-lg border border-black/15 shrink-0 flex flex-col items-center justify-between p-1" style="background:${
          item.swatch.bgType === 'gradient' && item.swatch.bgColorEnd
            ? `linear-gradient(135deg, ${escHtml(item.swatch.bgColor)}, ${escHtml(item.swatch.bgColorEnd)})`
            : escHtml(item.swatch.bgColor)
        }" aria-hidden="true"><span class="text-[10px] font-black leading-none" style="color:${escHtml(item.swatch.text)}">1</span><span class="w-2.5 h-2.5 rounded-full border border-white/70" style="background:${escHtml(item.swatch.accent)}"></span></span>`
      : `<span class="w-9 h-9 rounded-lg bg-[var(--primary-soft)] text-[var(--primary-ink)] border border-[var(--primary-border)] shrink-0 flex items-center justify-center" aria-hidden="true">${getImportWizardItemIconSvg(item.id)}</span>`;

    return `
      <button type="button" data-wiz-subpage="${escHtml(item.targetSubpage)}" data-wiz-section="${escHtml(item.targetSection)}"
        class="w-full text-left p-3.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer flex items-center gap-3">
        ${leading}
        <span class="min-w-0 flex-1">
          <span class="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">${escHtml(item.label)}</span>
          <span class="block text-sm font-bold text-[var(--foreground)] truncate mt-0.5">${escHtml(item.value)}</span>
          ${item.detail ? `<span class="block text-[11px] text-[var(--muted-foreground)] truncate mt-0.5">${escHtml(item.detail)}</span>` : ''}
        </span>
        <span class="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--primary-ink)]">
          <span>${escHtml(item.targetPageLabel)}</span>
          <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
        </span>
      </button>`;
  }).join('');

  listEl.querySelectorAll('button[data-wiz-subpage]').forEach((btn: any) => {
    btn.addEventListener('click', () => {
      const subpage = btn.getAttribute('data-wiz-subpage');
      const section = btn.getAttribute('data-wiz-section');
      if (subpage === 'slicing') openSlicingFromImportWizard();
      else if (subpage === 'style') openStyleFromImportWizard(section);
      else if (subpage === 'pageSetup') openPageSetupFromImportWizard(section);
    });
  });
}

function returnToImportWizard() {
  if (!importWizardState.active) return;
  if (importWizardState.subpageSnapshot) {
    const snap = importWizardState.subpageSnapshot;
    importWizardState.subpageSnapshot = null;
    restorePreWizardStateSnapshot(snap);
  }
  importWizardState.subpage = null;
  syncMenuControls();
  renderImportWizardUI();
  document.getElementById('importWizardModal')?.classList.remove('hidden');
}

function openSlicingFromImportWizard() {
  if (!importWizardState.active || !importWizardState.parsed) return;
  importWizardState.subpage = 'slicing';
  document.getElementById('importWizardModal')?.classList.add('hidden');
  openImportAssistant(importWizardState.parsed, false, {
    isWizardSubpage: true,
    prep: importWizardState.prep,
    assessment: importWizardState.assessment,
    proposals: importWizardState.proposals,
  });
}

function openStyleFromImportWizard(section = 'theme') {
  if (!importWizardState.active) return;
  importWizardState.subpage = 'style';
  document.getElementById('importWizardModal')?.classList.add('hidden');
  if (section === 'rendering') {
    openThemeEditor({ origin: 'wizard-direct', section: 'rendering' });
  } else {
    setStylePopoverOpen(true, { view: 'selector' });
    requestAnimationFrame(() => {
      const scrollEl: any = document.getElementById('styleSelectorScroll');
      if (scrollEl) scrollEl.scrollTop = 0;
    });
  }
}

function openPageSetupFromImportWizard(section = 'format') {
  if (!importWizardState.active) return;
  importWizardState.subpage = 'pageSetup';
  importWizardState.subpageSnapshot = capturePreWizardStateSnapshot();
  document.getElementById('importWizardModal')?.classList.add('hidden');
  openPageSetupModal();
  requestAnimationFrame(() => {
    const scrollEl: any = document.getElementById('pageSetupScroll');
    if (!scrollEl) return;
    if (section === 'wordless') {
      const target: any = document.getElementById('pageSetupWordlessSection');
      if (target) target.scrollIntoView({ block: 'center', behavior: 'smooth' });
    } else {
      scrollEl.scrollTop = 0;
    }
  });
}

function captureCurrentProjectAsImportDefaults() {
  const lc = normalizePageLayoutSpec(state.layoutConfig);
  return {
    themeId: state.themeId,
    paperFormat: state.paperFormat,
    orientation: state.orientation === 'portrait' ? 'portrait' : 'landscape',
    density: state.density || 'balanced',
    cols: lc.cols,
    rows: lc.rows,
    wordlessMode: Boolean(state.wordlessMode),
    pageNumberPosition: normalizePageNumberPosition(state.pageNumberPosition),
    showCover: Boolean(state.showCover),
    showBuildComplete: Boolean(state.showBuildComplete),
    showPartsList: Boolean(state.showPartsList),
    showBackCover: Boolean(state.showBackCover),
  };
}

function applyResolvedImportDefaults(lastUsedSnapshot: any) {
  const availableThemeIds = getAllThemes(deps.getCustomThemes()).map((t: any) => t.id);
  const resolved = resolveImportStartDefaults({
    settings: deps.getAppSettings(),
    lastUsed: lastUsedSnapshot,
    availableThemeIds,
  });
  state.themeId = resolved.themeId;
  applyActiveThemeStyleToState();
  state.paperFormat = resolved.paperFormat;
  state.orientation = resolved.orientation;
  state.density = resolved.density;
  state.customUnit = deps.getAppSettings().measurementUnit;
  state.layoutConfig = normalizePageLayoutSpec({
    ...createDefaultPageLayoutSpec(),
    cols: resolved.cols,
    rows: resolved.rows,
  });
  state.detectDuplicates = getFreshImportWizardDefaults().detectDuplicates;
  state.showCover = resolved.showCover;
  state.showBuildComplete = resolved.showBuildComplete;
  state.showPartsList = resolved.showPartsList;
  state.showBackCover = resolved.showBackCover;
  const wlDefs = getWordlessSurfaceDefaults(resolved.wordlessMode);
  state.wordlessMode = resolved.wordlessMode;
  state.bomShowTextFields = wlDefs.bomShowTextFields;
  state.pageNumberFormat = wlDefs.pageNumberFormat;
  state.pageNumberPosition = normalizePageNumberPosition(resolved.pageNumberPosition);
  return resolved;
}

function openImportWizard(parsed: any, opts: any = {}) {
  closeMenu();
  const skipAutoFetch = Boolean(opts && opts.skipAutoFetch);
  const cached = parsed?._cachedSubdivisionAnalysis || null;
  const prep = opts?.prep || cached?.prep || prepareSubdivisionData(parsed);
  const analyzed = opts?.assessment && opts?.proposals
    ? { assessment: opts.assessment, proposals: opts.proposals }
    : (cached?.analyzed || analyzeModelSubdivisions(prep.inputs, prep.adjacency));
  if (parsed && !parsed._cachedSubdivisionAnalysis) {
    parsed._cachedSubdivisionAnalysis = { prep, analyzed };
  }
  const { assessment, proposals } = analyzed;

  const lastUsedSnapshot = captureCurrentProjectAsImportDefaults();
  importWizardState.snapshot = capturePreWizardStateSnapshot();
  importWizardState.active = true;
  importWizardState.subpage = null;
  importWizardState.parsed = parsed;
  importWizardState.prep = prep;
  importWizardState.assessment = assessment;
  importWizardState.proposals = proposals;
  importWizardState.skipAutoFetch = skipAutoFetch;
  importWizardState.importMode = 'auto';
  importWizardState.stepGenMethod = 'auto';
  importWizardState.stepGenPacing = 'standard';
  importWizardState.subpageSnapshot = null;

  const defaultProp = pickDefaultSubdivisionProposal(assessment, proposals);
  if (defaultProp) {
    importWizardState.selectedId = defaultProp.id;
    importWizardState.activeProposal = JSON.parse(JSON.stringify(defaultProp));
  } else {
    importWizardState.selectedId = 'none';
    importWizardState.activeProposal = null;
  }

  // Apply resolved project-level defaults (Built-in, Custom Defaults, or Remember Last Used).
  // Prior session state is snapshotted above and restored if the user cancels the Import Wizard.
  applyResolvedImportDefaults(lastUsedSnapshot);
  state.pendingImport = parsed;

  (document.getElementById('impWizTitle') as any).textContent = `Import ${parsed.title}`;
  const wizardReasons = assessment.reasons.filter((r: any) => !/^\d[\d,]*\s+parts$/i.test(r));
  const reasonStr = wizardReasons.length > 0
    ? `${formatPartCount(parsed.parts.length)} · ${wizardReasons.join(' · ')}.`
    : `${formatPartCount(parsed.parts.length)}${parsed.submodelCount ? ` across ${parsed.submodelCount} submodels` : ''}.`;
  (document.getElementById('impWizSummary') as any).textContent = reasonStr;

  syncMenuControls();
  renderImportWizardUI();
  (document.getElementById('importWizardModal') as any).classList.remove('hidden');
  const wizScroll: any = document.getElementById('impWizScroll');
  if (wizScroll) wizScroll.scrollTop = 0;
}

// Wire Import Wizard buttons
const impWizBtnGenerateEl: any = document.getElementById('impWizBtnGenerate');
if (impWizBtnGenerateEl) {
  impWizBtnGenerateEl.onclick = () => {
    if (!importWizardState.active || !importWizardState.parsed) return;
    const parsed = importWizardState.parsed;
    const mode = importWizardState.importMode;
    const plan = mode === 'keep' ? null : importWizardState.activeProposal;
    const stepGenOpts = {
      method: normalizeStepGenMethod(importWizardState.stepGenMethod || (mode === 'keep' ? 'keep' : 'auto')),
      pacing: normalizeStepGenPacing(importWizardState.stepGenPacing),
    };
    const skipAutoFetch = importWizardState.skipAutoFetch;
    const wordlessMode = Boolean(state.wordlessMode);
    clearImportWizardState();
    finishImport(parsed, mode, plan, false, {
      skipAutoFetch,
      wordlessMode,
      preservePageNumberFormat: true,
      stepGenOpts,
    });
  };
}
const impWizBtnCancelEl: any = document.getElementById('impWizBtnCancel');
if (impWizBtnCancelEl) impWizBtnCancelEl.onclick = () => cancelImportWizard();
const impWizBtnCloseXEl: any = document.getElementById('impWizBtnCloseX');
if (impWizBtnCloseXEl) impWizBtnCloseXEl.onclick = () => cancelImportWizard();
const importWizardModalEl: any = document.getElementById('importWizardModal');
if (importWizardModalEl) {
  importWizardModalEl.onclick = (e: any) => {
    if (e.target.id === 'importWizardModal') cancelImportWizard();
  };
}

// Wire Import Preview overlay controls
const impExplodeToggleBtn: any = document.getElementById('impExplodeToggleBtn');
if (impExplodeToggleBtn) {
  impExplodeToggleBtn.onclick = (e: any) => {
    e.stopPropagation();
    if (!impState.activeProposal) return;
    animateImportExplode(!impState.isExploded);
  };
}
const impColorModeToggleBtn: any = document.getElementById('impColorModeToggleBtn');
if (impColorModeToggleBtn) {
  impColorModeToggleBtn.onclick = (e: any) => {
    e.stopPropagation();
    impState.colorMode = impState.colorMode === 'sections' ? 'bricks' : 'sections';
    syncImportPreviewControlsUI();
    rebuildAndDrawImportPreview();
  };
}

async function finishImport(parsed: any, mode: any, subdivisionPlan: any = null, isPostImport: any = false, importOpts: any = {}) {
  const sourceRecBefore = pendingRawFile || libStorage.getLastSourceRecord() || null;
  const sourceFileName = sourceRecBefore?.fileName || parsed?.fileName || '';
  const sourceFileKind = sourceRecBefore?.kind || '';
  const prevStepCount = isPostImport && state.model ? getAllSteps(state.model).length : 0;
  const prevPageCount = isPostImport && Array.isArray(state.pages) ? state.pages.length : 0;
  if (isPostImport) {
    flushDebugModificationCheck();
  }
  const opLabel = parsed?.title || pendingRawFile?.fileName || libStorage.getLastSourceRecord()?.fileName || '';
  if (!isPostImport) closeImportAssistant(true);
  showOperationLoadingOverlay('generate_building', { label: opLabel, isUpdate: isPostImport });
  try {
    await yieldToBrowserPaint();
    const nextModel = buildManualFromParsed(parsed, mode, subdivisionPlan, null, importOpts?.stepGenOpts || null);
    let pageBreakResolution = 'keep';
    let removedPageBreakCount = 0;

    if (isPostImport && state.model) {
      const pbAnalysis = analyzePageBreakChangesOnRegeneration(
        state.model.chapters,
        nextModel.chapters,
        state.overrides,
      );
      if (pbAnalysis.hasChangedPredecessors) {
        const pbDialog = getStepRegenerationPageBreakDialog(pbAnalysis);
        if (pbDialog) {
          hideOperationLoadingOverlay();
          const choice = await openChoiceActionDialog(pbDialog);
          if (choice === 'cancel') return;
          pageBreakResolution = choice === 'confirm' ? 'remove' : 'keep';
          showOperationLoadingOverlay('generate_diagnostics', { label: nextModel?.title || opLabel, isUpdate: true });
        }
      }
      closeImportAssistant(true);
    }

    const prevChapters = state.model?.chapters || null;
    const prevProjectId = isPostImport ? state.model?._projectId : null;
    const prevCustomTitle = isPostImport ? state.model?.title : null;
    if (isPostImport) pushUndo();
    const skipAutoFetch = Boolean(
      (importOpts && importOpts.skipAutoFetch) || deps.getAppSettings().missingPartsPolicy === 'never',
    );
    const hasExplicitWordless = typeof importOpts?.wordlessMode === 'boolean';
    const targetWordless = hasExplicitWordless
      ? importOpts.wordlessMode
      : (isPostImport ? Boolean(state.wordlessMode) : DEFAULT_WORDLESS_MODE);
    const preservePageNumberFormat = Boolean(importOpts && importOpts.preservePageNumberFormat);
    if (!isPostImport) pliThumbCache.clear();
    submodelThumbCache.clear();
    coverHeroCache.clear();
    clearMinifigDiagramCaches();
    overviewThumbCache.bumpEpoch();
    if (isPostImport) {
      if (prevProjectId) nextModel._projectId = prevProjectId;
      if (prevCustomTitle) nextModel.title = prevCustomTitle;
    } else {
      nextModel._projectId = resolveProjectIdForImport({
        existing: await listRecentProjects(),
        title: nextModel.title,
        fileName: pendingRawFile?.fileName || sourceFileName,
      });
    }
    state.model = nextModel;
    if (!isPostImport) {
      const wlDefs = getWordlessSurfaceDefaults(targetWordless);
      state.wordlessMode = targetWordless;
      state.bomShowTextFields = wlDefs.bomShowTextFields;
      state.pageNumberFormat = preservePageNumberFormat
        ? resolvePageNumberFormatForMode(state.pageNumberFormat, targetWordless)
        : wlDefs.pageNumberFormat;
      state.overrides = {}; state.stepInserts = {}; state.pageInserts = {}; state.dividerAfter = {};
      state.layoutGroups = [];
      const defaultCoverSubtitle = (deps.getAppSettings().defaultCoverSubtitle || '').trim();
      state.coverMeta = createDefaultCoverMeta({
        showText: wlDefs.coverShowText || defaultCoverSubtitle.length > 0,
        creatorLogoSrc: deps.getAppSettings().defaultCreatorLogoSrc,
        subtitle: defaultCoverSubtitle,
      });
      state.completeMeta = { ...createDefaultCompleteMeta(), showText: wlDefs.completeShowText };
      state.backMeta = createDefaultBackMeta();
      state.undoStack = []; state.redoStack = [];
      state.seenDiagnosticKeys = new Set<any>();
    } else {
      if (pageBreakResolution === 'remove') {
        const cleared = clearAllStepPageBreaks(state.overrides);
        state.overrides = cleared.overrides;
        removedPageBreakCount = cleared.clearedCount;
      } else {
        state.overrides = remapPageBreaksAfterRegeneration(
          prevChapters,
          nextModel.chapters,
          state.overrides,
        );
      }
      if (hasExplicitWordless && targetWordless !== Boolean(state.wordlessMode)) {
        applyWordlessMode(targetWordless, { pushHistory: false, render: false });
      }
    }
    state.pageIdx = 0; state.mode = 'pan'; state.selectedPartIds.clear();
    libStorage.setErrFilter('all');
    if (!isPostImport && pendingRawFile) {
      libStorage.setLastSourceRecord({ ...pendingRawFile, importMode: mode, subdivisionPlan: subdivisionPlan || null });
      dbPut('lastModel', libStorage.getLastSourceRecord());
      if (libStorage.getLastSourceRecord().kind === 'io' || libStorage.getLastSourceRecord().kind === 'ldr') {
        writeStartupModelHint({
          fileName: libStorage.getLastSourceRecord().fileName || '',
          kind: libStorage.getLastSourceRecord().kind,
          title: parsed?.title || state.model?.title,
        });
      }
      pendingRawFile = null;
    } else if (isPostImport && libStorage.getLastSourceRecord() && (libStorage.getLastSourceRecord().kind === 'io' || libStorage.getLastSourceRecord().kind === 'ldr')) {
      libStorage.setLastSourceRecord({ ...libStorage.getLastSourceRecord(), importMode: mode, subdivisionPlan: subdivisionPlan || null });
      dbPut('lastModel', libStorage.getLastSourceRecord());
      writeStartupModelHint({
        fileName: libStorage.getLastSourceRecord().fileName || '',
        kind: libStorage.getLastSourceRecord().kind,
        title: parsed?.title || state.model?.title,
      });
    }
    state.pageSizeWarning = null;
    showOperationLoadingOverlay('generate_diagnostics', { label: state.model?.title || opLabel, isUpdate: isPostImport });
    await yieldToBrowserPaint();
    computeModelDiagnostics();
    showOperationLoadingOverlay('generate_rendering', { label: state.model?.title || opLabel, isUpdate: isPostImport });
    await yieldToBrowserPaint();
    resetZoom(); renderAll();
    const steps = getAllSteps(state.model);
    const stepMethod = normalizeStepGenMethod(importOpts?.stepGenOpts?.method || (mode === 'keep' ? 'keep' : 'auto'));
    const stepPacing = normalizeStepGenPacing(importOpts?.stepGenOpts?.pacing);
    const subDesc = subdivisionPlan && subdivisionPlan.strategy && subdivisionPlan.strategy !== 'none'
      ? `${subdivisionPlan.title || subdivisionPlan.strategy}${Array.isArray(subdivisionPlan.sections) ? ` (${subdivisionPlan.sections.length} sections)` : ''}`
      : 'None';
    const subSummary = subdivisionPlan && subdivisionPlan.strategy !== 'none'
      ? ` · ${subdivisionPlan.title}`
      : '';
    const pbSummary = removedPageBreakCount > 0
      ? ` · removed ${removedPageBreakCount} page break${removedPageBreakCount === 1 ? '' : 's'}`
      : '';
    if (!isPostImport) {
      state.debugLog = createEmptyDebugReportLog();
      recordDebugEvent(
        {
          kind: 'import',
          fileName: sourceFileName || undefined,
          fileKind: sourceFileKind || undefined,
          modelTitle: state.model?.title || parsed?.title || undefined,
          generationKind: 'Initial Import',
          method: stepMethod,
          pacing: stepPacing,
          subdivision: subDesc,
          stepsAfter: `${steps.length} steps`,
          page: state.pages.length > 0 ? `Pages 1–${state.pages.length}` : undefined,
          importSettings: buildImportSettingsSnapshot({
            state,
            theme: getActiveTheme(),
            appSettings: deps.getAppSettings(),
            importMode: mode,
            stepMethod,
            stepPacing,
            subdivisionPlan,
          }),
          summary: `Imported ${sourceFileName || parsed.title} (${formatPartCount(parsed.parts.length)}, ${steps.length} steps, ${state.pages.length} pages${subSummary})`,
        },
        { syncBaseline: true },
      );
    } else {
      const regenDetails: string[] = [
        `Minifigures: style=${state.minifigStyle}, placement=${state.minifigPlacement}`,
      ];
      if (removedPageBreakCount > 0) {
        regenDetails.push(`Removed ${removedPageBreakCount} page break${removedPageBreakCount === 1 ? '' : 's'}`);
      }
      recordDebugEvent(
        {
          kind: 'step_generation',
          fileName: sourceFileName || undefined,
          fileKind: sourceFileKind || undefined,
          modelTitle: state.model?.title || parsed?.title || undefined,
          generationKind: 'Full Step Regeneration',
          method: stepMethod,
          pacing: stepPacing,
          subdivision: subDesc,
          stepsBefore: `${prevStepCount} steps`,
          stepsAfter: `${steps.length} steps`,
          page: `Pages 1–${prevPageCount} → Pages 1–${state.pages.length}`,
          details: regenDetails,
          summary: `Regenerated entire manual (${prevStepCount} → ${steps.length} steps, ${prevPageCount} → ${state.pages.length} pages${subSummary}${pbSummary})`,
        },
        { syncBaseline: true },
      );
    }
    persistInternalBiwProject(true);
    showToast(`${isPostImport ? 'Updated' : 'Imported'} ${parsed.title} (${formatPartCount(parsed.parts.length)}, ${steps.length} steps${subSummary}${pbSummary}).`);
    if (!isPostImport && state.diagnostics.length > 0) showImportErrorBanner();
    if (!isPostImport && !skipAutoFetch && libStorage.getLastSourceRecord()?.kind === 'ldr') {
      void fetchMissingPartsOnline({ silent: true });
    }
  } finally {
    hideOperationLoadingOverlay();
  }
}

async function applyPartialStepRegeneration() {
  if (!state.model || !impState.parsed) return;
  const effectiveSpans = impState.effectiveSpans || [];
  if (effectiveSpans.length === 0) {
    showToast('Select at least one step to regenerate.');
    return;
  }
  flushDebugModificationCheck();
  const isKeep = impState.stepMethod === 'keep';
  const mode: 'auto' | 'keep' = isKeep ? 'keep' : 'auto';
  const subdivisionPlan = isKeep ? null : impState.activeProposal;
  const stepGenOpts = { method: impState.stepMethod, pacing: impState.stepPacing };
  const conflictPolicy = impState.editedPolicy || undefined;
  const parsed = impState.parsed;
  const opLabel = state.model.title || parsed?.title || '';

  const prevAllSteps = getAllSteps(state.model);
  const prevStepIdsSet = new Set<string>(prevAllSteps.map((s: any) => s.step?.id).filter(Boolean));
  const prevTotalSteps = prevAllSteps.length;
  const prevTotalPages = Array.isArray(state.pages) ? state.pages.length : 0;
  const selectedAbsNums: number[] = [];
  const selectedStepIds: string[] = [];
  for (const sp of effectiveSpans) {
    for (let n = sp.start; n <= sp.end; n++) {
      selectedAbsNums.push(n);
    }
  }
  const selectedAbsSet = new Set(selectedAbsNums);
  for (const item of prevAllSteps) {
    const absN = item.step?.absNum ?? item.step?.num;
    if (selectedAbsSet.has(absN) && item.step?.id) {
      selectedStepIds.push(item.step.id);
    }
  }
  const pagesBefore = collectPagesForStepIds(state.pages, selectedStepIds);

  closeImportAssistant(true);
  showOperationLoadingOverlay('generate_building', { label: opLabel, isUpdate: true });
  try {
    await yieldToBrowserPaint();
    const res = regenerateModelStepsSubset({
      model: state.model,
      parsed,
      effectiveSpans,
      mode,
      subdivisionPlan,
      overrides: state.overrides,
      stepGenOpts,
    });
    if (!res || !Array.isArray(res.chapters) || res.chapters.length === 0) {
      showToast('Could not regenerate the selected steps.');
      return;
    }

    pushUndo();
    state.model.chapters = res.chapters;

    // Clean up overrides & inserts belonging to replaced steps; preserve everything else
    for (const oldId of res.removedStepIds || []) {
      delete state.overrides[oldId];
      delete state.stepInserts[oldId];
      delete state.dividerAfter[oldId];
    }
    for (const bagStepId of res.bagBreakStepIds || []) {
      state.overrides[bagStepId] = { ...(state.overrides[bagStepId] || {}), bagBreak: true };
    }
    if (Array.isArray(state.layoutGroups) && state.layoutGroups.length > 0 && res.spanChanges?.length > 0) {
      state.layoutGroups = remapLayoutGroupsAfterPartialRegen(state.layoutGroups, res.spanChanges);
    }

    state.selectedPartIds.clear();
    state.selectionKind = 'none';
    state.mode = 'pan';
    if (res.firstNewStepId) {
      state.selectedStepId = res.firstNewStepId;
    }

    overviewThumbCache.bumpEpoch();
    computeModelDiagnostics();
    renderAll();

    // Navigate to the page containing the first newly regenerated step
    if (res.firstNewStepId && Array.isArray(state.pages)) {
      const targetPageIdx = state.pages.findIndex((pg: any) =>
        pg.kind === 'step' && (pg.slots || []).some((sl: any) => sl.step?.id === res.firstNewStepId),
      );
      if (targetPageIdx >= 0 && targetPageIdx !== state.pageIdx) {
        state.pageIdx = targetPageIdx;
        renderAll();
      }
    }

    const nextAllSteps = getAllSteps(state.model);
    const nextTotalSteps = nextAllSteps.length;
    const nextTotalPages = Array.isArray(state.pages) ? state.pages.length : 0;
    const newStepIds = nextAllSteps
      .map((s: any) => s.step?.id)
      .filter((id: any): id is string => Boolean(id) && !prevStepIdsSet.has(id));
    const pagesAfter = collectPagesForStepIds(state.pages, newStepIds);
    const subDesc = subdivisionPlan && subdivisionPlan.strategy && subdivisionPlan.strategy !== 'none'
      ? `${subdivisionPlan.title || subdivisionPlan.strategy}${Array.isArray(subdivisionPlan.sections) ? ` (${subdivisionPlan.sections.length} sections)` : ''}`
      : 'None';
    const methodSuffix = isKeep
      ? ' · File Steps'
      : subdivisionPlan && subdivisionPlan.strategy !== 'none'
        ? ` · ${subdivisionPlan.title}`
        : '';
    const pbStr = formatPageNumbers(pagesBefore);
    const paStr = formatPageNumbers(pagesAfter);
    const pageSummary = pbStr && paStr
      ? `${pbStr} → ${paStr} (Total: ${prevTotalPages} → ${nextTotalPages} pages)`
      : `Total: ${prevTotalPages} → ${nextTotalPages} pages`;

    recordDebugEvent(
      {
        kind: 'partial_step_regeneration',
        generationKind: 'Partial Step Regeneration',
        method: stepGenOpts.method,
        pacing: stepGenOpts.pacing,
        subdivision: subDesc,
        conflictPolicy,
        stepsBefore: `${formatStepNumbers(selectedAbsNums)} (${res.regeneratedStepCount} step${res.regeneratedStepCount === 1 ? '' : 's'})`,
        stepsAfter: `${res.newStepCount} step${res.newStepCount === 1 ? '' : 's'} (Total: ${prevTotalSteps} → ${nextTotalSteps} steps)`,
        pagesBefore: pagesBefore.length > 0 ? pagesBefore : undefined,
        pagesAfter: pagesAfter.length > 0 ? pagesAfter : undefined,
        page: pageSummary,
        summary: `Regenerated ${res.regeneratedStepCount} step${res.regeneratedStepCount === 1 ? '' : 's'} into ${res.newStepCount} step${res.newStepCount === 1 ? '' : 's'} (${stepGenOpts.method}, ${stepGenOpts.pacing} pacing${methodSuffix})`,
      },
      { syncBaseline: true },
    );

    persistInternalBiwProject(true);
    showToast(`Regenerated ${res.regeneratedStepCount} step${res.regeneratedStepCount === 1 ? '' : 's'} into ${res.newStepCount} step${res.newStepCount === 1 ? '' : 's'}${methodSuffix}.`);
  } finally {
    hideOperationLoadingOverlay();
  }
}

const impScopeAllBtn: any = document.getElementById('impScopeAllBtn');
if (impScopeAllBtn) {
  impScopeAllBtn.onclick = () => {
    if (impState.scope === 'all') return;
    impState.scope = 'all';
    impState.selectedId = impState.initialSelectedId || 'none';
    if (impState.selectedId !== 'none' && impState.selectedId !== 'keep') {
      const found = (impState.proposals || []).find((p: any) => p.id === impState.selectedId);
      impState.activeProposal = found ? JSON.parse(JSON.stringify(found)) : null;
    } else {
      impState.activeProposal = null;
    }
    recomputeImpSubsetAnalysis();
    renderImportAssistantUI();
    rebuildAndDrawImportPreview();
  };
}
const impScopeSelectedBtn: any = document.getElementById('impScopeSelectedBtn');
if (impScopeSelectedBtn) {
  impScopeSelectedBtn.onclick = () => {
    if (!impState.isPostImport || !state.model) return;
    if (impState.selectedSteps.size === 0) {
      openOverviewStepGenPicker();
      return;
    }
    if (impState.scope === 'selected') return;
    impState.scope = 'selected';
    impState.selectedId = 'none';
    impState.activeProposal = null;
    recomputeImpSubsetAnalysis();
    renderImportAssistantUI();
    rebuildAndDrawImportPreview();
  };
}
const impChooseStepsBtn: any = document.getElementById('impChooseStepsBtn');
if (impChooseStepsBtn) {
  impChooseStepsBtn.onclick = () => {
    openOverviewStepGenPicker();
  };
}

(document.getElementById('impBtnAuto') as any).onclick = () => {
  if (!impState.parsed) return;
  if (impState.isPostImport && !impState.isWizardSubpage && impState.scope === 'selected') {
    void applyPartialStepRegeneration();
    return;
  }
  const nextMfStyle = normalizeMinifigStepStyle(impState.minifigStyle);
  const nextMfPlacement = normalizeMinifigPlacementMode(impState.minifigPlacement);
  const mfStyleChanged = nextMfStyle !== normalizeMinifigStepStyle(state.minifigStyle);
  const mfPlacementChanged = nextMfPlacement !== normalizeMinifigPlacementMode(state.minifigPlacement);
  const isMinifigOnlyChange = Boolean(
    impState.isPostImport
      && impState.selectedId === impState.initialSelectedId
      && impState.stepMethod === impState.initialStepMethod
      && impState.stepPacing === impState.initialStepPacing
      && (mfStyleChanged || mfPlacementChanged),
  );
  if (isMinifigOnlyChange) {
    closeImportAssistant(false);
    if (mfStyleChanged) state.minifigStyle = nextMfStyle;
    if (mfPlacementChanged) {
      applyMinifigPlacementChange(nextMfPlacement);
    } else {
      applyMinifigStyleChange(nextMfStyle);
    }
    return;
  }
  state.minifigStyle = nextMfStyle;
  state.minifigPlacement = nextMfPlacement;
  const isKeep = impState.stepMethod === 'keep';
  void finishImport(impState.parsed, isKeep ? 'keep' : 'auto', isKeep ? null : impState.activeProposal, impState.isPostImport, {
    skipAutoFetch: impState.skipAutoFetch,
    stepGenOpts: { method: impState.stepMethod, pacing: impState.stepPacing },
  });
};
const btnBackStepGenWizardEl: any = document.getElementById('btnBackStepGenWizard');
if (btnBackStepGenWizardEl) btnBackStepGenWizardEl.onclick = () => closeImportAssistant(false);
const impBtnWizardDoneEl: any = document.getElementById('impBtnWizardDone');
if (impBtnWizardDoneEl) impBtnWizardDoneEl.onclick = () => closeImportAssistant(false, { commitWizard: true });
(document.getElementById('impBtnCancel') as any).onclick = () => closeImportAssistant(false);
(document.getElementById('impBtnCloseX') as any).onclick = () => closeImportAssistant(false);
(document.getElementById('importModal') as any).onclick = (e: any) => {
  if (e.target.id === 'importModal') closeImportAssistant(false);
};

function analyzePendingImportMissingParts(parsed: any) {
  return analyzeMissingParts(parsed?.parts || [], {
    lookupExactRawDat: (k: any) => lookupExactRawDat(k),
    hasKnownShape: (k: any) => hasKnownShape(k),
    getPartIdFallbacks: (k: any) => getPartIdFallbacks(k),
    hasTexture: (tn: any) => Boolean(textureStore.lookupByName(tn)),
  });
}

async function proceedAfterMissingPartsCheck(parsed: any, opts: any = {}) {
  const skipAutoFetch = Boolean(opts && opts.skipAutoFetch);
  const prep = prepareSubdivisionData(parsed);
  const { assessment, proposals } = analyzeModelSubdivisions(prep.inputs, prep.adjacency);
  const openWiz = shouldOpenImportWizard({
    mode: deps.getAppSettings().importWizardMode,
    hasSteps: Boolean(parsed.hasSteps),
    submodelCount: Number(parsed.submodelCount) || 0,
    shouldPromptSubdivision: Boolean(assessment.shouldPrompt),
  });
  if (openWiz) {
    hideOperationLoadingOverlay();
    openImportWizard(parsed, { skipAutoFetch, prep, assessment, proposals });
    return;
  }
  const lastUsedSnapshot = captureCurrentProjectAsImportDefaults();
  const resolved = applyResolvedImportDefaults(lastUsedSnapshot);
  const defaultProp = pickDefaultSubdivisionProposal(assessment, proposals);
  const defaultPlan = defaultProp ? JSON.parse(JSON.stringify(defaultProp)) : null;
  await finishImport(parsed, 'auto', defaultPlan, false, {
    skipAutoFetch,
    wordlessMode: resolved.wordlessMode,
  });
}

function closeMissingPartsPrompt(keepPendingRaw: any = false) {
  mpState.token++;
  mpState.parsed = null;
  mpState.analysis = null;
  mpState.fetching = false;
  mpState.attemptedFetch = false;
  if (!keepPendingRaw) pendingRawFile = null;
  (document.getElementById('missingPartsModal') as any).classList.add('hidden');
  (document.getElementById('mpProgressWrap') as any).classList.add('hidden');
  (document.getElementById('mpStatusBox') as any).classList.add('hidden');
}

function renderMissingPartsPromptUI(statusMsg: any = null, statusTone = 'info') {
  const parsed = mpState.parsed;
  const analysis = mpState.analysis;
  if (!parsed || !analysis) return;

  const titleEl: any = document.getElementById('mpTitle');
  const badgeEl: any = document.getElementById('mpCountBadge');
  const summaryEl: any = document.getElementById('mpSummary');
  const listEl: any = document.getElementById('mpList');
  const statusEl: any = document.getElementById('mpStatusBox');
  const fetchBtn: any = document.getElementById('mpBtnFetch');
  const fetchLabel: any = document.getElementById('mpBtnFetchLabel');
  const skipBtn: any = document.getElementById('mpBtnSkip');
  const importBtn: any = document.getElementById('mpBtnImportLib');
  const closeX: any = document.getElementById('mpBtnCloseX');

  const shapeN = analysis.missingShapes.length;
  const printN = analysis.missingPrinted.length;
  const texN = analysis.missingTextures.length;

  titleEl.textContent = shapeN > 0 ? 'Missing Parts Found' : 'Missing Printed Parts Found';
  badgeEl.textContent = `${analysis.totalMissingUnique} Missing`;

  const clauses: any[] = [];
  if (shapeN > 0) clauses.push(`${shapeN} 3D part shape${shapeN === 1 ? '' : 's'}`);
  if (printN > 0) clauses.push(`${printN} printed part${printN === 1 ? '' : 's'}`);
  if (texN > 0) clauses.push(`${texN} decal texture${texN === 1 ? '' : 's'}`);
  summaryEl.textContent = `"${parsed.title}" references ${clauses.join(' and ')} not yet in your Bricks Library.`;

  const rows: any[] = [];
  for (const item of analysis.missingShapes) {
    const tag = item.fetchable
      ? '<span class="text-xs font-bold px-1.5 py-0.5 rounded-md bg-[var(--warning-soft)] text-[var(--warning)] shrink-0">Shape</span>'
      : '<span class="text-xs font-bold px-1.5 py-0.5 rounded-md bg-rose-500/15 text-rose-700 dark:text-rose-300 shrink-0">Custom ID</span>';
    rows.push({
      name: getHumanPartName(item.partId),
      code: `${item.partId}.dat`,
      count: item.count,
      tag,
    });
  }
  for (const item of analysis.missingPrinted) {
    rows.push({
      name: getHumanPartName(item.partId),
      code: `${item.partId}.dat`,
      count: item.count,
      tag: '<span class="text-xs font-bold px-1.5 py-0.5 rounded-md bg-[var(--primary-soft)] text-[var(--primary-ink)] shrink-0">Printed</span>',
    });
  }
  for (const tn of analysis.missingTextures) {
    rows.push({
      name: 'Decal Texture',
      code: tn,
      count: null,
      tag: '<span class="text-xs font-bold px-1.5 py-0.5 rounded-md bg-[var(--primary-soft)] text-[var(--primary-ink)] shrink-0">Decal PNG</span>',
    });
  }

  const MAX_VISIBLE = 24;
  const visibleRows = rows.slice(0, MAX_VISIBLE);
  const extraCount = rows.length - visibleRows.length;
  listEl.innerHTML = visibleRows.map((r: any) => `
    <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-[var(--card)] border border-[var(--border)]">
      <div class="min-w-0">
        <div class="text-xs font-semibold truncate">${escHtml(r.name)}${r.count ? ` <span class="text-[var(--muted-foreground)] font-normal">(${r.count}×)</span>` : ''}</div>
        <div class="text-xs font-mono text-[var(--muted-foreground)] truncate">${escHtml(r.code)}</div>
      </div>
      ${r.tag}
    </div>
  `).join('') + (extraCount > 0
    ? `<div class="text-center text-xs font-semibold text-[var(--muted-foreground)] py-1.5">+${extraCount} more missing part${extraCount === 1 ? '' : 's'}…</div>`
    : '');

  let effectiveStatus = statusMsg;
  let effectiveTone = statusTone;
  if (!effectiveStatus && analysis.fetchableCount === 0 && analysis.customOnlyCount > 0) {
    effectiveStatus = 'These look like BrickLink Studio custom part IDs that are not hosted on public LDraw mirrors. Open the original .io file or import local .dat/.zip parts, or continue to step generation.';
    effectiveTone = 'warn';
  }

  if (effectiveStatus) {
    statusEl.className = effectiveTone === 'warn'
      ? 'p-3.5 rounded-lg border border-[var(--warning)]/35 bg-[var(--warning-soft)] text-[var(--warning)] text-xs leading-relaxed'
      : 'p-3.5 rounded-lg border border-[var(--success)]/35 bg-[var(--success-soft)] text-[var(--success)] text-xs leading-relaxed';
    statusEl.textContent = effectiveStatus;
    statusEl.classList.remove('hidden');
  } else {
    statusEl.classList.add('hidden');
  }

  const isContinueMode = mpState.attemptedFetch || analysis.fetchableCount === 0;
  fetchBtn.disabled = mpState.fetching;
  skipBtn.disabled = mpState.fetching;
  importBtn.disabled = mpState.fetching;
  closeX.disabled = mpState.fetching;
  fetchBtn.classList.toggle('opacity-70', mpState.fetching);

  if (mpState.fetching) {
    fetchLabel.textContent = 'Fetching Parts…';
    skipBtn.classList.remove('hidden');
  } else if (isContinueMode) {
    fetchLabel.textContent = 'Continue to Import Wizard';
    skipBtn.classList.add('hidden');
  } else {
    fetchLabel.textContent = 'Fetch Missing Parts Online';
    skipBtn.classList.remove('hidden');
  }
}

function openMissingPartsPrompt(parsed: any, analysis: any) {
  mpState.token++;
  mpState.parsed = parsed;
  mpState.analysis = analysis;
  mpState.fetching = false;
  mpState.attemptedFetch = false;
  (document.getElementById('mpProgressWrap') as any).classList.add('hidden');
  (document.getElementById('mpProgressBar') as any).style.width = '0%';
  (document.getElementById('mpProgressPct') as any).textContent = '0%';
  renderMissingPartsPromptUI();
  (document.getElementById('missingPartsModal') as any).classList.remove('hidden');
}

function refreshMissingPartsPromptAfterLibraryImport() {
  if (!mpState.parsed || mpState.fetching) return;
  const parsed = mpState.parsed;
  const after = analyzePendingImportMissingParts(parsed);
  if (!after.shouldPrompt) {
    closeMissingPartsPrompt(true);
    showToast('All missing parts loaded — opening step wizard.');
    proceedAfterMissingPartsCheck(parsed, { skipAutoFetch: true });
    return;
  }
  mpState.analysis = after;
  if (after.fetchableCount > 0) mpState.attemptedFetch = false;
  renderMissingPartsPromptUI(`Library updated. ${after.totalMissingUnique} missing item${after.totalMissingUnique === 1 ? '' : 's'} remaining.`, 'info');
}

(document.getElementById('mpBtnFetch') as any).onclick = async () => {
  if (!mpState.parsed || mpState.fetching) return;
  const parsed = mpState.parsed;
  const analysis = mpState.analysis;

  // After a partial/blocked fetch or when only Studio-custom IDs remain, primary CTA advances to the wizard
  if (mpState.attemptedFetch || !analysis || analysis.fetchableCount === 0) {
    closeMissingPartsPrompt(true);
    proceedAfterMissingPartsCheck(parsed, { skipAutoFetch: true });
    return;
  }

  const token = mpState.token;
  mpState.fetching = true;
  const progWrap: any = document.getElementById('mpProgressWrap');
  const progLabel: any = document.getElementById('mpProgressLabel');
  const progPct: any = document.getElementById('mpProgressPct');
  const progBar: any = document.getElementById('mpProgressBar');
  progWrap.classList.remove('hidden');
  progLabel.textContent = 'Checking public LDraw library…';
  progPct.textContent = '0%';
  progBar.style.width = '0%';
  renderMissingPartsPromptUI();

  const res = await fetchMissingPartsOnline({
    parsed,
    silent: true,
    onProgress: (ev: any) => {
      if (mpState.token !== token) return;
      const pct = Math.max(0, Math.min(100, ev.pct || 0));
      progPct.textContent = `${pct}%`;
      progBar.style.width = `${pct}%`;
      if (ev.phase === 'textures') {
        progLabel.textContent = `Fetching decal textures (${ev.processed}/${ev.total})…`;
      } else if (ev.phase === 'parts') {
        progLabel.textContent = `Fetched ${ev.fetched} part${ev.fetched === 1 ? '' : 's'} (${ev.processed}/${ev.total})…`;
      } else if (ev.phase === 'done') {
        progLabel.textContent = 'Preparing 3D previews…';
      }
    },
  });

  if (mpState.token !== token) return;
  mpState.fetching = false;
  progWrap.classList.add('hidden');

  const after = analyzePendingImportMissingParts(parsed);
  if (!res.networkBlocked && (!after.shouldPrompt || after.fetchableCount === 0)) {
    const fetchedMsg = res.fetched > 0 || res.fetchedTex > 0
      ? `Fetched ${res.fetched} part shape${res.fetched === 1 ? '' : 's'}${res.fetchedTex > 0 ? ` and ${res.fetchedTex} decal${res.fetchedTex === 1 ? '' : 's'}` : ''}.`
      : 'Part shapes ready.';
    if (!after.shouldPrompt) {
      closeMissingPartsPrompt(true);
      showToast(fetchedMsg);
      proceedAfterMissingPartsCheck(parsed, { skipAutoFetch: true });
      return;
    }
    // Only Studio-custom parts remain: inform user briefly and switch primary CTA to Continue
    mpState.analysis = after;
    mpState.attemptedFetch = true;
    renderMissingPartsPromptUI(
      `${fetchedMsg} ${after.customOnlyCount} BrickLink Studio custom ID${after.customOnlyCount === 1 ? '' : 's'} could not be fetched from public LDraw mirrors — import local .dat/.zip or continue now.`,
      'info',
    );
    return;
  }

  mpState.analysis = after;
  mpState.attemptedFetch = true;
  if (res.networkBlocked) {
    renderMissingPartsPromptUI(
      'Online fetch appears offline or blocked in this environment. You can import LDraw complete.zip / .dat files locally or continue to the step wizard.',
      'warn',
    );
  } else if (res.fetched > 0 || res.fetchedTex > 0) {
    renderMissingPartsPromptUI(
      `Fetched ${res.fetched} part shape${res.fetched === 1 ? '' : 's'}${res.fetchedTex > 0 ? ` and ${res.fetchedTex} decal${res.fetchedTex === 1 ? '' : 's'}` : ''}. ${after.totalMissingUnique} item${after.totalMissingUnique === 1 ? '' : 's'} could not be found on public LDraw mirrors — continue when ready.`,
      'info',
    );
  } else {
    renderMissingPartsPromptUI(
      'No matching parts were found on public LDraw mirrors (they may be custom or unofficial IDs). Import local .dat/.zip files, open the original .io file, or continue to the step wizard.',
      'warn',
    );
  }
};

(document.getElementById('mpBtnSkip') as any).onclick = () => {
  if (!mpState.parsed || mpState.fetching) return;
  const parsed = mpState.parsed;
  closeMissingPartsPrompt(true);
  proceedAfterMissingPartsCheck(parsed, { skipAutoFetch: true });
};
(document.getElementById('mpBtnImportLib') as any).onclick = () => {
  if (mpState.fetching) return;
  (document.getElementById('libImportInput') as any).click();
};
(document.getElementById('mpBtnCloseX') as any).onclick = () => {
  if (!mpState.fetching) closeMissingPartsPrompt(false);
};
(document.getElementById('missingPartsModal') as any).onclick = (e: any) => {
  if (e.target.id === 'missingPartsModal' && !mpState.fetching) closeMissingPartsPrompt(false);
};

async function handleIncomingModelFile(file: any) {
  if (!file) return;
  const lower = file.name.toLowerCase();
  if (!lower.endsWith('.io') && !lower.endsWith('.ldr') && !lower.endsWith('.mpd')) {
    showToast('Please select a BrickLink Studio (.io) or LDraw (.ldr / .mpd) file.'); return;
  }
  closeOpenModelModal();
  if (state.model) {
    await libStorage.flushCurrentProjectSnapshot();
  }
  showOperationLoadingOverlay('import_reading', { label: file.name });
  try {
    await yieldToBrowserPaint();
    let parsed: any;
    if (lower.endsWith('.io')) {
      const ab = await file.arrayBuffer();
      pendingRawFile = { kind: 'io', fileName: file.name, data: ab };
      showOperationLoadingOverlay('import_extracting', { label: file.name });
      await yieldToBrowserPaint();
      const { m1Text, m2Text } = await extractIoArchive(ab);
      showOperationLoadingOverlay('import_parsing', { label: file.name });
      await yieldToBrowserPaint();
      parsed = parseImportedModel(m1Text, m2Text, file.name);
      const pendingEmbeddedIo = textureStore.getPendingEmbeddedKeys();
      if (pendingEmbeddedIo.length > 0) {
        showOperationLoadingOverlay('import_textures', { label: parsed?.title || file.name });
        await textureStore.predecodeKeys(pendingEmbeddedIo);
      }
    } else {
      embeddedDatRaw.clear(); embeddedDatTitles.clear(); embeddedDatCompiled.clear(); compositePartDefs.clear(); pliThumbCache.clear(); submodelThumbCache.clear(); clearMinifigDiagramCaches(); overviewThumbCache.bumpEpoch();
      textureStore.clearEmbedded();
      const txt = await file.text();
      pendingRawFile = { kind: 'ldr', fileName: file.name, data: txt };
      showOperationLoadingOverlay('import_parsing', { label: file.name });
      await yieldToBrowserPaint();
      parsed = parseImportedModel(txt, '', file.name);
      const pendingEmbeddedLdr = textureStore.getPendingEmbeddedKeys();
      if (pendingEmbeddedLdr.length > 0) {
        showOperationLoadingOverlay('import_textures', { label: parsed?.title || file.name });
        await textureStore.predecodeKeys(pendingEmbeddedLdr);
      }
    }
    showOperationLoadingOverlay('import_analyzing', { label: parsed?.title || file.name });
    await yieldToBrowserPaint();
    const missingAnalysis = analyzePendingImportMissingParts(parsed);
    if (missingAnalysis.shouldPrompt) {
      if (deps.getAppSettings().missingPartsPolicy === 'never') {
        await proceedAfterMissingPartsCheck(parsed, { skipAutoFetch: true });
      } else if (deps.getAppSettings().missingPartsPolicy === 'auto') {
        if (missingAnalysis.fetchableCount > 0) {
          hideOperationLoadingOverlay();
          openMissingPartsPrompt(parsed, missingAnalysis);
          (document.getElementById('mpBtnFetch') as any)?.click();
        } else {
          await proceedAfterMissingPartsCheck(parsed, { skipAutoFetch: true });
        }
      } else {
        hideOperationLoadingOverlay();
        openMissingPartsPrompt(parsed, missingAnalysis);
      }
    } else {
      await proceedAfterMissingPartsCheck(parsed, {
        skipAutoFetch: deps.getAppSettings().missingPartsPolicy === 'never',
      });
    }
  } catch (err: any) {
    hideOperationLoadingOverlay();
    showToast(err?.message || 'Could not import this file.');
  }
}

(document.getElementById('fileInput') as any).onchange = async (e: any) => {
  const file = e.target.files?.[0]; e.target.value = '';
  await handleIncomingModelFile(file);
};

// ============================================================================
// APP SETTINGS MODAL
// ============================================================================
function persistAndSyncAppSettings(next: any) {
  const prevLang = deps.getAppSettings().language;
  deps.setAppSettings(normalizeAppSettings(next));
  const cur = deps.getAppSettings();
  applyAppAppearance(cur.appearance);
  saveAppSettings(cur);
  syncMenuControls();
  renderSettingsModalUI();
  syncDebugCaptureButtonUI();
  if (cur.language !== prevLang) {
    void applyAppLanguage(cur.language).then(() => {
      syncMenuControls();
      renderSettingsModalUI();
      syncDebugCaptureButtonUI();
      if (state.model) renderAll();
    });
  }
}

function renderSettingsModalUI() {
  const modal: any = document.getElementById('settingsModal');
  if (!modal) return;

  const stylePillBtn = (btn: any, active: any) => {
    btn.className = `${btn.className.split(' ')[0]} py-2 px-2 rounded-lg border font-semibold text-xs transition cursor-pointer ${
      active
        ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
        : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'
    }`;
  };

  document.querySelectorAll('.settings-defaults-mode-btn').forEach((b: any) => {
    const act = b.getAttribute('data-settings-defaults-mode') === deps.getAppSettings().defaultsMode;
    stylePillBtn(b, act);
  });

  const customWrap: any = document.getElementById('settingsCustomDefaultsWrap');
  if (customWrap) customWrap.classList.toggle('hidden', deps.getAppSettings().defaultsMode !== 'custom');

  const copyBtn: any = document.getElementById('btnSettingsCopyFromProject');
  if (copyBtn) copyBtn.classList.toggle('hidden', !state.model);

  const cd = deps.getAppSettings().customDefaults;

  const defThemeStrip: any = document.getElementById('settingsDefThemeStrip');
  if (defThemeStrip) {
    renderThemeSelector(defThemeStrip, {
      selectedThemeId: cd.themeId || 'blue',
      layout: 'strip',
      source: 'settings',
      frozenOrderIds: frozenSettingsThemeOrderIds,
      onSelect: (id: any) => {
        if (id === deps.getAppSettings().customDefaults.themeId) return;
        patchCustomDefaults({ themeId: id });
      },
      onReselect: (id: any) => {
        closeSettingsModal();
        openThemeEditor({ origin: 'settings', themeId: id });
      },
    });
  }

  const defaultPaperFormat = detectDefaultPaperFormat();
  const fmtSel: any = document.getElementById('settingsDefPaperFormat');
  if (fmtSel) fmtSel.value = cd.paperFormat || defaultPaperFormat;
  const fmtInfo = PAPER_FORMATS[cd.paperFormat] || PAPER_FORMATS[defaultPaperFormat];
  document.getElementById('settingsDefOrientWrap')?.classList.toggle('hidden', !fmtInfo.supportsOrientation);

  document.querySelectorAll('.settings-orient-btn').forEach((b: any) => {
    const act = b.getAttribute('data-settings-orient') === cd.orientation;
    b.className = `settings-orient-btn py-2.5 px-3 rounded-lg border font-semibold flex items-center justify-center gap-2.5 transition cursor-pointer ${
      act
        ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
        : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'
    }`;
  });

  const colsSel: any = document.getElementById('settingsDefCols');
  if (colsSel) colsSel.value = String(cd.cols ?? 'auto');
  const rowsSel: any = document.getElementById('settingsDefRows');
  if (rowsSel) rowsSel.value = String(cd.rows ?? 'auto');

  document.querySelectorAll('.settings-density-btn').forEach((b: any) => {
    const act = b.getAttribute('data-settings-density') === cd.density;
    b.className = `settings-density-btn py-2.5 px-2 rounded-lg border font-semibold flex flex-col items-center gap-1.5 transition cursor-pointer ${
      act
        ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
        : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'
    }`;
  });

  const cdPgPos = normalizePageNumberPosition(cd.pageNumberPosition);
  document.querySelectorAll('.settings-pgnum-pos-btn').forEach((b: any) => {
    const act = b.getAttribute('data-settings-pgnum-pos') === cdPgPos;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
    b.className = `settings-pgnum-pos-btn py-2.5 px-2.5 rounded-lg border font-semibold flex flex-col items-center gap-1.5 transition cursor-pointer ${
      act
        ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
        : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]'
    }`;
  });

  const setChk = (id: any, val: any) => { const el: any = document.getElementById(id); if (el) el.checked = Boolean(val); };
  setChk('settingsDefWordless', cd.wordlessMode);
  setChk('settingsDefShowCover', cd.showCover);
  setChk('settingsDefShowComplete', cd.showBuildComplete);
  setChk('settingsDefShowPartsList', cd.showPartsList);
  setChk('settingsDefShowBackCover', cd.showBackCover);

  document.querySelectorAll('.settings-wizard-mode-btn').forEach((b: any) => {
    const act = b.getAttribute('data-settings-wizard-mode') === deps.getAppSettings().importWizardMode;
    stylePillBtn(b, act);
  });

  const hasLogo = Boolean(deps.getAppSettings().defaultCreatorLogoSrc);
  const logoWrap: any = document.getElementById('settingsLogoPreviewWrap');
  const logoImg: any = document.getElementById('settingsLogoPreviewImg');
  const logoStatus: any = document.getElementById('settingsLogoStatus');
  const logoClearBtn: any = document.getElementById('btnSettingsClearLogo');
  if (logoWrap) logoWrap.classList.toggle('hidden', !hasLogo);
  if (logoImg && hasLogo) logoImg.src = deps.getAppSettings().defaultCreatorLogoSrc;
  if (logoStatus) logoStatus.textContent = hasLogo ? t('Saved for all new manuals') : t('None set');
  if (logoClearBtn) logoClearBtn.classList.toggle('hidden', !hasLogo);

  const subInput: any = document.getElementById('settingsDefCoverSubtitle');
  if (subInput && document.activeElement !== subInput) {
    subInput.value = deps.getAppSettings().defaultCoverSubtitle || '';
  }

  const langSelect: any = document.getElementById('settingsLanguage');
  if (langSelect) {
    langSelect.value = deps.getAppSettings().language;
  }

  document.querySelectorAll('.settings-appearance-btn').forEach((b: any) => {
    const act = b.getAttribute('data-settings-appearance') === deps.getAppSettings().appearance;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
    stylePillBtn(b, act);
  });

  document.querySelectorAll('.settings-unit-btn').forEach((b: any) => {
    const act = b.getAttribute('data-settings-unit') === deps.getAppSettings().measurementUnit;
    stylePillBtn(b, act);
  });

  document.querySelectorAll('.settings-menu-startup-btn').forEach((b: any) => {
    const act = b.getAttribute('data-settings-menu-startup') === deps.getAppSettings().desktopSideMenuStartup;
    stylePillBtn(b, act);
  });

  const curTwoFingerMod = deps.getAppSettings().desktopTwoFingerDragModifier || 'shift';
  document.querySelectorAll('.settings-two-finger-mod-btn').forEach((b: any) => {
    const mod = b.getAttribute('data-settings-two-finger-mod');
    const act = mod === curTwoFingerMod;
    b.textContent = formatDesktopGestureModifierLabel(mod, isMacShortcutsPlatform);
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
    stylePillBtn(b, act);
  });

  const curPinchMod = deps.getAppSettings().desktopPinchDragModifier || 'alt';
  document.querySelectorAll('.settings-pinch-mod-btn').forEach((b: any) => {
    const mod = b.getAttribute('data-settings-pinch-mod');
    const act = mod === curPinchMod;
    b.textContent = formatDesktopGestureModifierLabel(mod, isMacShortcutsPlatform);
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
    stylePillBtn(b, act);
  });

  document.querySelectorAll('.settings-missing-parts-btn').forEach((b: any) => {
    const act = b.getAttribute('data-settings-missing-parts') === deps.getAppSettings().missingPartsPolicy;
    stylePillBtn(b, act);
  });

  const curDebugCaptureMode = deps.getAppSettings().debugCaptureMode || 'off';
  document.querySelectorAll('.settings-debug-capture-btn').forEach((b: any) => {
    const act = b.getAttribute('data-settings-debug-capture') === curDebugCaptureMode;
    b.setAttribute('aria-pressed', act ? 'true' : 'false');
    stylePillBtn(b, act);
  });
}

function openSettingsModal() {
  closeMenu();
  frozenSettingsThemeOrderIds = snapshotThemeOrderIds(deps.getAppSettings().customDefaults.themeId || 'blue');
  renderSettingsModalUI();
  document.getElementById('settingsModal')?.classList.remove('hidden');
  const scrollEl: any = document.getElementById('settingsScrollBody');
  if (scrollEl) scrollEl.scrollTop = 0;
  const defStrip: any = document.getElementById('settingsDefThemeStrip');
  if (defStrip) defStrip.scrollLeft = 0;
  syncAppUrlHash();
}

function closeSettingsModal() {
  frozenSettingsThemeOrderIds = null;
  document.getElementById('settingsModal')?.classList.add('hidden');
  syncAppUrlHash();
}

const menuSettingsBtnEl: any = document.getElementById('menuSettingsBtn');
if (menuSettingsBtnEl) menuSettingsBtnEl.onclick = openSettingsModal;
const btnCloseSettingsEl: any = document.getElementById('btnCloseSettings');
if (btnCloseSettingsEl) btnCloseSettingsEl.onclick = closeSettingsModal;
const settingsDoneBtnEl: any = document.getElementById('settingsDoneBtn');
if (settingsDoneBtnEl) settingsDoneBtnEl.onclick = closeSettingsModal;
const settingsModalEl: any = document.getElementById('settingsModal');
if (settingsModalEl) {
  settingsModalEl.onclick = (e: any) => {
    if (e.target.id === 'settingsModal') closeSettingsModal();
  };
}

document.querySelectorAll('.settings-defaults-mode-btn').forEach((b: any) => {
  b.onclick = () => {
    const mode = b.getAttribute('data-settings-defaults-mode');
    persistAndSyncAppSettings({ ...deps.getAppSettings(), defaultsMode: mode });
  };
});

const btnSettingsCopyFromProjectEl: any = document.getElementById('btnSettingsCopyFromProject');
if (btnSettingsCopyFromProjectEl) {
  btnSettingsCopyFromProjectEl.onclick = () => {
    if (!state.model) return;
    const snap = captureCurrentProjectAsImportDefaults();
    persistAndSyncAppSettings({
      ...deps.getAppSettings(),
      defaultsMode: 'custom',
      customDefaults: { ...deps.getAppSettings().customDefaults, ...snap },
    });
    showToast('Copied current project settings to Custom Defaults.');
  };
}

const patchCustomDefaults = (patch: any) => {
  persistAndSyncAppSettings({
    ...deps.getAppSettings(),
    customDefaults: { ...deps.getAppSettings().customDefaults, ...patch },
  });
};

const btnSettingsEditDefThemeEl: any = document.getElementById('btnSettingsEditDefTheme');
if (btnSettingsEditDefThemeEl) {
  btnSettingsEditDefThemeEl.onclick = () => {
    closeSettingsModal();
    openThemeEditor({ origin: 'settings', themeId: deps.getAppSettings().customDefaults.themeId || 'blue' });
  };
}
const settingsDefPaperFormatEl: any = document.getElementById('settingsDefPaperFormat');
if (settingsDefPaperFormatEl) settingsDefPaperFormatEl.onchange = (e: any) => patchCustomDefaults({ paperFormat: e.target.value });
document.querySelectorAll('.settings-orient-btn').forEach((b: any) => {
  b.onclick = () => patchCustomDefaults({ orientation: b.getAttribute('data-settings-orient') });
});
const settingsDefColsEl: any = document.getElementById('settingsDefCols');
if (settingsDefColsEl) {
  settingsDefColsEl.onchange = (e: any) => patchCustomDefaults({ cols: e.target.value === 'auto' ? 'auto' : Number(e.target.value) });
}
const settingsDefRowsEl: any = document.getElementById('settingsDefRows');
if (settingsDefRowsEl) {
  settingsDefRowsEl.onchange = (e: any) => patchCustomDefaults({ rows: e.target.value === 'auto' ? 'auto' : Number(e.target.value) });
}
document.querySelectorAll('.settings-density-btn').forEach((b: any) => {
  b.onclick = () => patchCustomDefaults({ density: b.getAttribute('data-settings-density') });
});
document.querySelectorAll('.settings-pgnum-pos-btn').forEach((b: any) => {
  b.onclick = () => patchCustomDefaults({
    pageNumberPosition: normalizePageNumberPosition(b.getAttribute('data-settings-pgnum-pos')),
  });
});
for (const [id, key] of [
  ['settingsDefWordless', 'wordlessMode'],
  ['settingsDefShowCover', 'showCover'],
  ['settingsDefShowComplete', 'showBuildComplete'],
  ['settingsDefShowPartsList', 'showPartsList'],
  ['settingsDefShowBackCover', 'showBackCover'],
]) {
  const el: any = document.getElementById(id);
  if (el) el.onchange = (e: any) => patchCustomDefaults({ [key]: e.target.checked });
}

document.querySelectorAll('.settings-wizard-mode-btn').forEach((b: any) => {
  b.onclick = () => {
    persistAndSyncAppSettings({ ...deps.getAppSettings(), importWizardMode: b.getAttribute('data-settings-wizard-mode') });
  };
});

const btnSettingsUploadLogoEl: any = document.getElementById('btnSettingsUploadLogo');
const settingsLogoInputEl: any = document.getElementById('settingsLogoInput');
if (btnSettingsUploadLogoEl && settingsLogoInputEl) {
  btnSettingsUploadLogoEl.onclick = () => settingsLogoInputEl.click();
  settingsLogoInputEl.onchange = (e: any) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Please choose an image under 2 MB for the default creator logo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:image/')) {
        persistAndSyncAppSettings({ ...deps.getAppSettings(), defaultCreatorLogoSrc: reader.result });
        showToast('Saved default creator logo for new manuals.');
      }
    };
    reader.readAsDataURL(file);
  };
}
const btnSettingsClearLogoEl: any = document.getElementById('btnSettingsClearLogo');
if (btnSettingsClearLogoEl) {
  btnSettingsClearLogoEl.onclick = () => {
    persistAndSyncAppSettings({ ...deps.getAppSettings(), defaultCreatorLogoSrc: null });
    showToast('Cleared default creator logo.');
  };
}

const settingsDefCoverSubtitleEl: any = document.getElementById('settingsDefCoverSubtitle');
if (settingsDefCoverSubtitleEl) {
  settingsDefCoverSubtitleEl.oninput = (e: any) => {
    deps.setAppSettings(normalizeAppSettings({ ...deps.getAppSettings(), defaultCoverSubtitle: e.target.value }));
    saveAppSettings(deps.getAppSettings());
  };
}

const settingsLanguageEl: any = document.getElementById('settingsLanguage');
if (settingsLanguageEl) {
  settingsLanguageEl.onchange = (e: any) => {
    const nextLang = e.target?.value;
    if (!isSupportedLanguage(nextLang)) return;
    persistAndSyncAppSettings({ ...deps.getAppSettings(), language: nextLang });
  };
}

document.querySelectorAll('.settings-appearance-btn').forEach((b: any) => {
  b.onclick = () => {
    const mode = b.getAttribute('data-settings-appearance');
    const nextMode = mode === 'light' || mode === 'dark' ? mode : 'system';
    persistAndSyncAppSettings({ ...deps.getAppSettings(), appearance: nextMode });
  };
});

document.querySelectorAll('.settings-unit-btn').forEach((b: any) => {
  b.onclick = () => {
    const nextUnit = b.getAttribute('data-settings-unit') === 'cm' ? 'cm' : 'in';
    const prevUnit = state.customUnit;
    state.customUnit = nextUnit;
    if (prevUnit !== nextUnit) {
      if (nextUnit === 'cm') {
        state.customWidth = Number((state.customWidth * 2.54).toFixed(2));
        state.customHeight = Number((state.customHeight * 2.54).toFixed(2));
      } else {
        state.customWidth = Number((state.customWidth / 2.54).toFixed(2));
        state.customHeight = Number((state.customHeight / 2.54).toFixed(2));
      }
    }
    persistAndSyncAppSettings({ ...deps.getAppSettings(), measurementUnit: nextUnit });
    if (state.model) renderAll();
  };
});

document.querySelectorAll('.settings-menu-startup-btn').forEach((b: any) => {
  b.onclick = () => {
    const startup = b.getAttribute('data-settings-menu-startup');
    persistAndSyncAppSettings({
      ...deps.getAppSettings(),
      desktopSideMenuStartup: startup,
      lastDesktopSideMenuExpanded: deps.getSideMenuState().desktopExpanded,
    });
  };
});

document.querySelectorAll('.settings-two-finger-mod-btn').forEach((b: any) => {
  b.onclick = () => {
    const mod = b.getAttribute('data-settings-two-finger-mod');
    persistAndSyncAppSettings(updateDesktopGestureModifier(deps.getAppSettings(), 'twoFingerDrag', mod));
  };
});

document.querySelectorAll('.settings-pinch-mod-btn').forEach((b: any) => {
  b.onclick = () => {
    const mod = b.getAttribute('data-settings-pinch-mod');
    persistAndSyncAppSettings(updateDesktopGestureModifier(deps.getAppSettings(), 'pinchDrag', mod));
  };
});

document.querySelectorAll('.settings-missing-parts-btn').forEach((b: any) => {
  b.onclick = () => {
    persistAndSyncAppSettings({
      ...deps.getAppSettings(),
      missingPartsPolicy: b.getAttribute('data-settings-missing-parts'),
    });
  };
});

document.querySelectorAll('.settings-debug-capture-btn').forEach((b: any) => {
  b.onclick = () => {
    persistAndSyncAppSettings({
      ...deps.getAppSettings(),
      debugCaptureMode: b.getAttribute('data-settings-debug-capture'),
    });
  };
});

const btnSettingsResetEl: any = document.getElementById('btnSettingsReset');
if (btnSettingsResetEl) {
  btnSettingsResetEl.onclick = async () => {
    const ok = await openConfirmActionDialog({
      title: t('Reset App Settings?'),
      message: t('This resets your new-manual defaults, creator logo, language, units, side menu preference, and missing-parts policy back to built-in defaults.'),
      detail: t('Your saved Bricks Library shapes, custom themes, and keyboard shortcuts will not be affected.'),
      confirmLabel: t('Reset Settings'),
      cancelLabel: t('Cancel'),
    });
    if (!ok) return;
    const reset = createDefaultAppSettings();
    state.customUnit = reset.measurementUnit;
    persistAndSyncAppSettings(reset);
    if (state.model) renderAll();
    showToast(t('App settings reset to defaults.'));
  };
}

let debugReportReturnToSettings = false;
let debugCaptureInFlight = false;

async function writeTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return Boolean(ok);
  } catch (_: any) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return Boolean(ok);
    } catch (__: any) {
      return false;
    }
  }
}

async function copyDebugReportToClipboard() {
  const payload = buildDebugReportPayload();
  const ok = await writeTextToClipboard(payload.text);
  showToast(ok ? t('Debug report copied to clipboard.') : t('Could not copy debug report to clipboard.'));
}

function writePngBlobPromiseToClipboard(blobPromise: Promise<Blob | null>): Promise<boolean> {
  try {
    if (
      typeof navigator === 'undefined' ||
      !navigator.clipboard ||
      typeof navigator.clipboard.write !== 'function' ||
      typeof ClipboardItem !== 'function'
    ) {
      return Promise.resolve(false);
    }
    const nonNullBlobPromise = blobPromise.then((blob) => {
      if (!blob || blob.size <= 0) throw new Error('empty-screenshot');
      return blob;
    });
    nonNullBlobPromise.catch(() => {});
    const item = new ClipboardItem({ 'image/png': nonNullBlobPromise });
    return navigator.clipboard.write([item]).then(() => true, () => false);
  } catch (_: any) {
    return Promise.resolve(false);
  }
}

function syncDebugCaptureButtonUI() {
  const btn: any = document.getElementById('btnDebugCapture');
  if (!btn) return;
  const mode = deps.getAppSettings().debugCaptureMode || 'off';
  const enabled = mode === 'copy' || mode === 'github';
  btn.classList.toggle('hidden', !enabled);
  btn.dataset.mode = mode;
  const label = mode === 'github'
    ? t('Copy Screenshot & Report Bug on GitHub')
    : t('Capture Screenshot & Copy Debug Report');
  btn.title = label;
  btn.setAttribute('aria-label', label);
}

async function runQuickDebugCapture() {
  if (debugCaptureInFlight) return;
  const mode = deps.getAppSettings().debugCaptureMode || 'off';
  if (mode === 'off') return;
  debugCaptureInFlight = true;
  const btn: any = document.getElementById('btnDebugCapture');
  if (btn) {
    btn.setAttribute('aria-busy', 'true');
    btn.disabled = true;
  }
  try {
    const payload = buildDebugReportPayload();
    const renderActivePageFallback = async () => {
      const activePage = state.model && Array.isArray(state.pages) ? state.pages[state.pageIdx] : null;
      if (!activePage) return null;
      const [pageWpt, pageHpt] = getPdfPaperPts();
      const pgDims = computePdfPagePixelDimensions(pageWpt, pageHpt, activePage.kind);
      const rendered = await renderPageToJpegBytes(activePage, pgDims.width, pgDims.height, pageWpt, pageHpt, 'png');
      return rendered?.bytes?.length ? new Blob([rendered.bytes], { type: 'image/png' }) : null;
    };

    if (mode === 'github') {
      // Copy PNG screenshot to clipboard synchronously via ClipboardItem(Promise<Blob>)
      // with NO file download (avoiding iOS PWA's "Open in Preview" sheet), then open
      // the pre-filled GitHub Bug Report within the user-activation window so the user
      // can paste the screenshot straight into GitHub.
      const capturePromise = captureDebugScreenshotBlob({ renderActivePageFallback });
      const imageCopiedPromise = writePngBlobPromiseToClipboard(capturePromise.then((c) => c.blob));
      const imageCopied = await Promise.race<boolean>([
        imageCopiedPromise,
        new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 2500)),
      ]);
      window.open(payload.githubIssue.url, '_blank', 'noopener,noreferrer');
      if (imageCopied) {
        showToast(t('Screenshot copied to clipboard — paste it into the GitHub Bug Report.'));
      } else if (payload.githubIssue.truncated) {
        void writeTextToClipboard(payload.text);
        showToast(t('Opened GitHub Bug Report (full report copied to clipboard).'));
      } else {
        showToast(t('Opened GitHub Bug Report.'));
      }
      return;
    }

    // Kick off clipboard copy immediately inside the user click gesture so
    // Safari/iOS and Chrome never reject clipboard access after async capture.
    const copyPromise = writeTextToClipboard(payload.text);

    const capture = await captureDebugScreenshotBlob({ renderActivePageFallback });

    const savedScreenshot = Boolean(capture.blob && capture.blob.size > 0);
    if (savedScreenshot && capture.blob) {
      downloadBlobAsFile(capture.blob, payload.fileNameScreenshot);
    }

    const copied = await copyPromise;

    if (savedScreenshot && copied) {
      showToast(t('Screenshot saved and debug report copied to clipboard.'));
    } else if (savedScreenshot) {
      showToast(t('Screenshot saved (could not copy debug report).'));
    } else if (copied) {
      showToast(t('Debug report copied to clipboard.'));
    } else {
      showToast(t('Could not capture screenshot or copy debug report.'));
    }
  } finally {
    debugCaptureInFlight = false;
    if (btn) {
      btn.removeAttribute('aria-busy');
      btn.disabled = false;
    }
  }
}

const btnDebugCaptureEl: any = document.getElementById('btnDebugCapture');
if (btnDebugCaptureEl) {
  // Keep open popovers, menus, and tooltips visible when clicking the bug capture button.
  btnDebugCaptureEl.addEventListener('pointerdown', (e: any) => {
    e.stopPropagation();
  });
  btnDebugCaptureEl.onclick = (e: any) => {
    e.stopPropagation();
    void runQuickDebugCapture();
  };
}
syncDebugCaptureButtonUI();

function downloadDebugReportFile(format: 'txt' | 'json') {
  const payload = buildDebugReportPayload();
  const content = format === 'json' ? payload.json : payload.text;
  const fileName = format === 'json' ? payload.fileNameJson : payload.fileNameTxt;
  const mime = format === 'json' ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8';
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`Downloaded ${fileName}.`);
}

function openGitHubBugReport() {
  const payload = buildDebugReportPayload();
  const { url, truncated } = payload.githubIssue;
  if (truncated) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        void navigator.clipboard.writeText(payload.text);
      }
    } catch (_: any) {}
    showToast(t('Opened GitHub Bug Report (full report copied to clipboard).'));
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

function openDebugReportModal({ fromSettings = false }: any = {}) {
  debugReportReturnToSettings = Boolean(fromSettings);
  if (fromSettings) {
    closeSettingsModal();
  } else {
    closeMenu();
  }
  const modal: any = document.getElementById('debugReportModal');
  if (!modal) return;
  const backBtn: any = document.getElementById('btnBackDebugReportSettings');
  if (backBtn) backBtn.classList.toggle('hidden', !debugReportReturnToSettings);
  const outputEl: any = document.getElementById('debugReportOutput');
  if (outputEl) {
    outputEl.textContent = buildDebugReportPayload().text;
  }
  modal.classList.remove('hidden');
  const scrollEl: any = document.getElementById('debugReportScrollBody');
  if (scrollEl) scrollEl.scrollTop = 0;
}

function closeDebugReportModal({ skipReturnToSettings = false }: any = {}) {
  const modal: any = document.getElementById('debugReportModal');
  if (modal) modal.classList.add('hidden');
  const shouldReturn = debugReportReturnToSettings && !skipReturnToSettings;
  debugReportReturnToSettings = false;
  if (shouldReturn) {
    openSettingsModal();
  }
}

const btnSettingsDebugReportEl: any = document.getElementById('btnSettingsDebugReport');
if (btnSettingsDebugReportEl) {
  btnSettingsDebugReportEl.onclick = () => openDebugReportModal({ fromSettings: true });
}
const btnSettingsCopyDebugReportEl: any = document.getElementById('btnSettingsCopyDebugReport');
if (btnSettingsCopyDebugReportEl) {
  btnSettingsCopyDebugReportEl.onclick = () => { void copyDebugReportToClipboard(); };
}
const btnSettingsDownloadDebugReportEl: any = document.getElementById('btnSettingsDownloadDebugReport');
if (btnSettingsDownloadDebugReportEl) {
  btnSettingsDownloadDebugReportEl.onclick = () => downloadDebugReportFile('txt');
}
const btnSettingsReportBugGitHubEl: any = document.getElementById('btnSettingsReportBugGitHub');
if (btnSettingsReportBugGitHubEl) {
  btnSettingsReportBugGitHubEl.onclick = () => openGitHubBugReport();
}
const menuProvideFeedbackLinkEl: any = document.getElementById('menuProvideFeedbackLink');
if (menuProvideFeedbackLinkEl) {
  const refreshFeedbackHref = () => {
    try {
      const payload = buildDebugReportPayload();
      if (payload?.githubFeedbackChooser?.url) {
        menuProvideFeedbackLinkEl.href = payload.githubFeedbackChooser.url;
      }
    } catch (_: any) {}
  };
  menuProvideFeedbackLinkEl.addEventListener('pointerdown', refreshFeedbackHref);
  menuProvideFeedbackLinkEl.addEventListener('focus', refreshFeedbackHref);
  menuProvideFeedbackLinkEl.addEventListener('click', refreshFeedbackHref);
  refreshFeedbackHref();
}
const btnBackDebugReportSettingsEl: any = document.getElementById('btnBackDebugReportSettings');
if (btnBackDebugReportSettingsEl) {
  btnBackDebugReportSettingsEl.onclick = () => closeDebugReportModal();
}
const btnCloseDebugReportEl: any = document.getElementById('btnCloseDebugReport');
if (btnCloseDebugReportEl) {
  btnCloseDebugReportEl.onclick = () => closeDebugReportModal();
}
const debugReportModalEl: any = document.getElementById('debugReportModal');
if (debugReportModalEl) {
  debugReportModalEl.onclick = (e: any) => {
    if (e.target.id === 'debugReportModal') closeDebugReportModal();
  };
}
const btnDebugReportCopyEl: any = document.getElementById('btnDebugReportCopy');
if (btnDebugReportCopyEl) {
  btnDebugReportCopyEl.onclick = () => { void copyDebugReportToClipboard(); };
}
const btnDebugReportGitHubEl: any = document.getElementById('btnDebugReportGitHub');
if (btnDebugReportGitHubEl) {
  btnDebugReportGitHubEl.onclick = () => openGitHubBugReport();
}
const btnDebugReportDownloadTxtEl: any = document.getElementById('btnDebugReportDownloadTxt');
if (btnDebugReportDownloadTxtEl) {
  btnDebugReportDownloadTxtEl.onclick = () => downloadDebugReportFile('txt');
}
const btnDebugReportDownloadJsonEl: any = document.getElementById('btnDebugReportDownloadJson');
if (btnDebugReportDownloadJsonEl) {
  btnDebugReportDownloadJsonEl.onclick = () => downloadDebugReportFile('json');
}

async function closeCurrentModel() {
  if (!state.model) {
    closeMenu();
    return;
  }
  const closeConfirm = getCloseModelConfirmDialog({
    modelTitle: state.model.title,
    editsSummary: getCurrentManualEditsSummary(),
    undoHistoryCount: state.undoStack.length,
  });
  if (!(await openConfirmActionDialog(closeConfirm))) return;
  const closedTitle = state.model.title || 'model';
  closeMenu();
  closeSettingsModal();
  closeBomSetupModal();
  closeApplyAngleModal();
  closeBricksLibraryModal({ skipReturnToSettings: true });
  closeShortcutsModal({ skipReturnToSettings: true });
  stopOverviewThumbQueue();
  clearImportWizardState();
  setStylePopoverOpen(false);
  closeExportModal({ syncHash: false });
  cleanupPrintAllPages();
  closeInteractiveHtmlPreview();

  for (const modalId of [
    'openModelModal',
    'exportModal',
    'pageSetupModal',
    'errorsModal',
    'overviewModal',
    'importWizardModal',
    'importModal',
    'missingPartsModal',
    'errorBanner',
  ]) {
    const el: any = document.getElementById(modalId);
    if (el) el.classList.add('hidden');
  }

  if (deps.getActiveLiveEngine()) {
    deps.getActiveLiveEngine().dispose();
    deps.setActiveLiveEngine(null);
  }
  currentSlotRenderInfo.clear();

  clearTimeout(libStorage.getSavePrefsTimer()); libStorage.setSavePrefsTimer(null);
  libStorage.setLastSourceRecord(null);
  pendingRawFile = null;

  embeddedDatRaw.clear();
  embeddedDatTitles.clear();
  embeddedDatCompiled.clear();
  compositePartDefs.clear();
  pliThumbCache.clear();
  submodelThumbCache.clear();
  clearMinifigDiagramCaches();
  overviewThumbCache.bumpEpoch();
  textureStore.clearEmbedded();

  state.model = null;
  state.pages = [];
  state.pageIdx = 0;
  state.pageSizeWarning = null;
  state.mode = 'pan';
  state.stepSubTab = 'camera';
  state.selectedStepId = null;
  state.selectedPartIds.clear();
  state.selectedArrangeEl = null;
  state.overrides = {};
  state.stepInserts = {};
  state.pageInserts = {};
  state.dividerAfter = {};
  state.layoutGroups = [];
  state.layout = 'auto';
  const wlDefs = getWordlessSurfaceDefaults(DEFAULT_WORDLESS_MODE);
  state.layoutConfig = createDefaultPageLayoutSpec();
  state.wordlessMode = DEFAULT_WORDLESS_MODE;
  state.bomShowTextFields = wlDefs.bomShowTextFields;
  state.pageNumberFormat = wlDefs.pageNumberFormat;
  state.pageNumberPosition = DEFAULT_PAGE_NUMBER_POSITION;
  state.coverMeta = createDefaultCoverMeta({ showText: wlDefs.coverShowText });
  state.completeMeta = { ...createDefaultCompleteMeta(), showText: wlDefs.completeShowText };
  state.backMeta = createDefaultBackMeta();
  state.pendingImport = null;
  state.undoStack = [];
  state.redoStack = [];
  state.debugLog = createEmptyDebugReportLog();
  syncDebugDiffBaseline();
  state.diagnostics = [];
  state.seenDiagnosticKeys = new Set<any>();

  const frame: any = document.getElementById('pageFrame');
  if (frame) frame.innerHTML = '';

  clearTimeout(libStorage.getSaveInternalBiwTimer()); libStorage.setSaveInternalBiwTimer(null);
  resetZoom();
  renderAll();
  writeStartupModelHint(null);
  try {
    await Promise.all([dbDelete('lastModel'), dbDelete('lastProject'), dbDelete('lastManualSnapshot')]);
  } catch (_: any) {}
  void renderRecentProjects();
  showToast(`Closed ${closedTitle}.`);
}

// Top-rail Export, Close Model, and Dropzone handlers
const menuCloseModelBtnEl: any = document.getElementById('menuCloseModelBtn');
if (menuCloseModelBtnEl) menuCloseModelBtnEl.onclick = closeCurrentModel;
if (btnHeaderExportEl) btnHeaderExportEl.onclick = toggleExportModal;

const menuModelNameInputEl: any = document.getElementById('menuModelName');
if (menuModelNameInputEl) {
  const commitModelName = () => {
    if (!state.model) return;
    const next = String(menuModelNameInputEl.value || '').trim();
    if (!next) { menuModelNameInputEl.value = state.model.title; return; }
    if (next === state.model.title) return;
    pushUndo();
    state.model.title = next;
    const rec = libStorage.getLastSourceRecord();
    if (rec) {
      writeStartupModelHint({
        fileName: rec.fileName || '',
        kind: rec.kind || 'project',
        title: next,
      });
    }
    renderAll();
    persistInternalBiwProject(true);
  };
  menuModelNameInputEl.addEventListener('change', commitModelName);
  menuModelNameInputEl.addEventListener('keydown', (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Enter') menuModelNameInputEl.blur();
    else if (e.key === 'Escape') { menuModelNameInputEl.value = state.model?.title || ''; menuModelNameInputEl.blur(); }
  });
}

const emptyStateEl: any = document.getElementById('emptyState');
const emptyDropZoneEl: any = document.getElementById('emptyDropZone');
if (emptyStateEl) {
  const setDropActive = (on: any) => {
    if (!emptyDropZoneEl) return;
    emptyDropZoneEl.classList.toggle('border-[var(--primary)]', on);
    emptyDropZoneEl.classList.toggle('bg-[var(--primary-soft)]', on);
  };
  emptyStateEl.addEventListener('dragover', (e: any) => {
    e.preventDefault();
    setDropActive(true);
  });
  emptyStateEl.addEventListener('dragleave', (e: any) => {
    if (!emptyStateEl.contains(e.relatedTarget)) setDropActive(false);
  });
  emptyStateEl.addEventListener('drop', async (e: any) => {
    e.preventDefault();
    setDropActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    if (isProjectFileName(file.name)) {
      await handleIncomingProjectFile(file);
    } else {
      await handleIncomingModelFile(file);
    }
  });
}

// iOS/iPadOS Files app greys out unregistered custom extensions when `accept`
// is set; strip `accept` on Apple touch devices while JS strictly enforces
// `.biw` and `.biwtheme` extensions on every platform.
const isAppleTouchDevice = isIosDevice();
if (isAppleTouchDevice) {
  document.getElementById('projectLoadInput')?.removeAttribute('accept');
  document.getElementById('themeImportInput')?.removeAttribute('accept');
}

window.addEventListener('resize', () => {
  const layout = syncSideMenuLayout({ animate: false });
  syncContextMenuLayout();
  if (layout.isExpanded) syncMenuControls();
  if (state.model) renderAll();
  if (impState.parsed && !(document.getElementById('importModal') as any).classList.contains('hidden')) {
    drawImportPreviewFrame();
  }
  if (isBomSetupModalOpen()) {
    renderBomSetupPreview(normalizeBomConfig(state.bomConfig));
  }
  updateStylePopoverTail();
  updateExportPopoverTail();
  updateMenuPopoverTail();
  updateContextOverflowPopoverTail();
});

window.addEventListener('pagehide', () => {
  if (deps.getActiveLiveEngine()) {
    try { deps.getActiveLiveEngine().dispose(); } catch (_: any) {}
    deps.setActiveLiveEngine(null);
  }
  if (impPreviewEngine) {
    try { impPreviewEngine.dispose(); } catch (_: any) {}
    impPreviewEngine = null;
  }
  try { snapshotEngine?.dispose(); } catch (_: any) {}
  try {
    if (deps.getStudioPhotoEngine()) {
      deps.getStudioPhotoEngine().releaseTransientBuffers?.();
    }
  } catch (_: any) {}
  const snapCv = snapshotEngine?.canvas || snapshotCanvas;
  if (snapCv) {
    snapCv.width = 1;
    snapCv.height = 1;
  }
});

const pwaController = initPwaSupport({
  installButton: document.getElementById('menuInstallAppBtn') as HTMLButtonElement | null,
  onProjectFile: async (file) => {
    closeMenu();
    await handleIncomingProjectFile(file);
  },
  onThemeFile: async (file) => {
    closeMenu();
    await handleIncomingThemeFile(file);
  },
  onModelFile: async (file) => {
    closeMenu();
    await handleIncomingModelFile(file);
  },
  onToast: (msg) => showToast(msg),
});

function start() {
  // Initialize responsive side menu immediately (expanded by default on desktop)
  syncSideMenuLayout({ animate: false });
  syncMenuControls();

  // Show startup loading screen synchronously if a previously open model is queued to restore
  const initialStartupHint = readStartupModelHint();
  if (initialStartupHint) {
    showStartupLoadingScreen('restoring', initialStartupHint);
  }

  // Automatically reload last opened model & session on start, then drain any OS-launched PWA files.
  Promise.resolve(restoreLastSessionOnStart())
    .catch(() => {
      libStorage.hideStartupLoadingScreen();
    })
    .finally(() => {
      void pwaController.markReady();
    });
}

  // Swipe-down-to-dismiss for mobile bottom sheet dialogs
  function enableBottomSheetSwipeDismiss(modalId: string, onDismiss: () => void) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    const sheet = (modal.querySelector('.studio-sheet') || modal.firstElementChild) as HTMLElement | null;
    if (!sheet) return;

    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let currentDy = 0;
    let tracking = false;
    let dragging = false;

    const hasScrolledAncestor = (target: EventTarget | null): boolean => {
      let el = target instanceof HTMLElement ? target : null;
      while (el && el !== sheet) {
        if (el.scrollHeight > el.clientHeight + 2 && el.scrollTop > 1) return true;
        el = el.parentElement;
      }
      return sheet.scrollTop > 1;
    };

    sheet.addEventListener('touchstart', (e: TouchEvent) => {
      if (window.innerWidth >= 640 || e.touches.length !== 1) return;
      const t = e.target as HTMLElement | null;
      if (t && t.closest('canvas, input, select, textarea, [data-swipe-ignore="true"]')) return;
      if (hasScrolledAncestor(t)) return;
      const pt = e.touches[0];
      startX = pt.clientX;
      startY = pt.clientY;
      startTime = performance.now();
      currentDy = 0;
      tracking = true;
      dragging = false;
    }, { passive: true });

    sheet.addEventListener('touchmove', (e: TouchEvent) => {
      if (!tracking || e.touches.length !== 1) return;
      const pt = e.touches[0];
      const dx = pt.clientX - startX;
      const dy = pt.clientY - startY;
      if (!dragging) {
        if (dy < -8 || Math.abs(dx) > Math.abs(dy) * 1.1) {
          tracking = false;
          return;
        }
        if (dy > 12 && Math.abs(dy) > Math.abs(dx) * 1.35) {
          if (hasScrolledAncestor(e.target)) {
            tracking = false;
            return;
          }
          dragging = true;
          sheet.style.transition = 'none';
        } else {
          return;
        }
      }
      e.preventDefault();
      currentDy = Math.max(0, dy);
      sheet.style.transform = `translateY(${currentDy}px)`;
    }, { passive: false });

    const finishSwipe = (cancelled: boolean) => {
      if (!tracking) return;
      tracking = false;
      if (!dragging) return;
      dragging = false;
      const elapsed = Math.max(1, performance.now() - startTime);
      const velocity = currentDy / elapsed;
      if (!cancelled && (currentDy >= 90 || (currentDy >= 40 && velocity > 0.55))) {
        sheet.style.transition = 'transform 160ms ease-out';
        sheet.style.transform = 'translateY(100%)';
        window.setTimeout(() => {
          sheet.style.transition = '';
          sheet.style.transform = '';
          onDismiss();
        }, 150);
      } else {
        sheet.style.transition = 'transform 180ms ease-out';
        sheet.style.transform = '';
        window.setTimeout(() => {
          sheet.style.transition = '';
        }, 185);
      }
    };

    sheet.addEventListener('touchend', () => finishSwipe(false), { passive: true });
    sheet.addEventListener('touchcancel', () => finishSwipe(true), { passive: true });
  }

  enableBottomSheetSwipeDismiss('pageSetupModal', closePageSetupModal);
  enableBottomSheetSwipeDismiss('bomSetupModal', closeBomSetupModal);
  enableBottomSheetSwipeDismiss('importModal', () => closeImportAssistant(false));
  enableBottomSheetSwipeDismiss('importWizardModal', cancelImportWizard);
  enableBottomSheetSwipeDismiss('shortcutsModal', closeShortcutsModal);
  enableBottomSheetSwipeDismiss('settingsModal', closeSettingsModal);
  enableBottomSheetSwipeDismiss('debugReportModal', closeDebugReportModal);
  enableBottomSheetSwipeDismiss('errorsModal', () => document.getElementById('errorsModal')?.classList.add('hidden'));
  enableBottomSheetSwipeDismiss('libModal', () => document.getElementById('libModal')?.classList.add('hidden'));
  enableBottomSheetSwipeDismiss('openModelModal', closeOpenModelModal);
  enableBottomSheetSwipeDismiss('overviewModal', closeOverviewModal);
  enableBottomSheetSwipeDismiss('applyCameraModal', closeApplyAngleModal);
  enableBottomSheetSwipeDismiss('missingPartsModal', () => { if (!mpState.fetching) closeMissingPartsPrompt(false); });
  enableBottomSheetSwipeDismiss('navHelpModal', closeNavHelpModal);
  enableBottomSheetSwipeDismiss('stepNoteDialogModal', closeStepNoteDialog);
  enableBottomSheetSwipeDismiss('pageEditDialogModal', closePageEditDialog);

  return {
    start,
    syncSideMenuLayout,
    closeMenu,
    syncStylePanelChrome,
    setStylePopoverOpen,
    syncStylePanel,
    openOverviewModal,
    switchStudioMode,
    syncKeyboardShortcutsMenuSummary,
    openShortcutsModal,
    closeShortcutsModal,
    closeInteractiveHtmlPreview,
    runInteractiveHtmlPreview,
    openExportModal,
    openCoverImagePicker,
    openOpenModelModal,
    closeOpenModelModal,
    renderRecentProjects,
    mpState,
    formatPartCount,
    returnToImportWizard,
    renderSettingsModalUI,
    openSettingsModal,
    closeSettingsModal,
    closeDebugReportModal,
    patchCustomDefaults,
  };
}
