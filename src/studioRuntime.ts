// Brick Instruction Works — Interactive WebGL Manual Studio Runtime
// Compiled & bundled locally by Vite for GitHub Pages and Neocities deployment.

import { FIREWORK_BURSTS, buildFireworksSvg } from './engine/fireworksSvg';
import { loadAppSettings, resolveInitialDesktopSideMenuExpanded } from './engine/appSettings';
import {
  appendDebugReportEntry,
  buildDebugReportFilename,
  buildDebugScreenshotFilename,
  buildGitHubBugReportUrl,
  buildGitHubFeedbackChooserUrl,
  captureDebugStateSnapshot,
  createEmptyDebugReportLog,
  describePageObject,
  diffDebugStateSnapshots,
  formatDebugReportJson,
  formatDebugReportText,
  parseDebugEnvironmentInfo,
  type DebugStateSnapshot,
} from './engine/debugReport';
import {
  detectDefaultPaperFormat,
  getGuideUrlForLanguage,
  setAppLanguage,
  startDomTranslationObserver,
  type AppLanguageCode,
} from './i18n/index';
import { compileDatEntry as compileLDrawDatEntry } from './engine/datCompiler';
import { textureStore } from './engine/textureStore';
import { getMenuIconErrorBadgeCount } from './engine/diagnosticsBadge';
import { computeSideMenuLayout, computeWorkspaceViewportSize, createInitialSideMenuState } from './engine/sideMenuState';
import { computeContextMenuLayout, createInitialContextMenuState, hasContextOverflowMenuOptions } from './engine/contextMenuState';
import { canInsertDividerAfterPage } from './engine/menuVisibility';
import { countStepPageBreaks } from './engine/pageBreaks';
import { MINIFIG_BUILD_CAMERA, classifyMinifigGroupKind, computeMinifigOneToOneLayout, normalizeCompositeThumbPart } from './engine/minifigPose';
import { STEP_CAMERA_FRAMING_MARGIN, computeProjectedBoxesExtents, computeStepCameraFraming, computeStepOrthoFrustum, resolveEffectiveStudioStepCue, resolveStudioStepCamera } from './engine/stepCamera';
import { DEFAULT_ARROW_COLOR, filterAutoPartOffsets } from './engine/placementArrows';
import { classifyPartLengthBadge } from './engine/lengthBadges';
import { computeAbsoluteStepProgressFraction, computeBuildRoadmapPages, resolvePageProgressBar } from './engine/buildRoadmap';
import { computeManualBags, countStepBagBreaks } from './engine/bags';
import { detectMirroredSubassemblyPairs, detectVerticalStackColumn, resolveUndersideTechnicPlateCallout } from './engine/calloutCraft';
import {
  buildMinifigExplodedPlan,
  buildMinifigSequentialPlan,
  normalizeMinifigStepStyle,
  paginateMinifigSequentialStages,
} from './engine/minifigSteps';
import { isStandaloneMinifigBuildStep, normalizeMinifigPlacementMode } from './engine/minifigPlacement';
import { CM_PER_INCH, LDU_PER_STUD, SMART_AUTO_MIN_STUD_SIZE_CM, STEP_CAMERA_RADIUS_MARGIN, analyzePageSizeFit, buildSmartAutoPageContext, computeBoundingSphereFromBoxLists, computeStepPliOverlaySpec, createDefaultPageLayoutSpec, evaluateStepInSlot, findLayoutGroupForStep, getSpecStepsPerPageCap, DEFAULT_PAGE_NUMBER_POSITION, normalizeLayoutGroups, normalizePageLayoutSpec, normalizePageNumberPosition, packSmartAutoPage } from './engine/pageLayout';
import { applyExtraPagesConfig, createDefaultExtraPagesConfig, hasAnyExtraPagesFlag, pickExtraPagesConfig } from './engine/extraPages';
import { BRICK_SEPARATOR_PART_IDS } from './engine/brickSeparatorGuide';
import { BUILTIN_BRICK_SEPARATOR_DAT } from './data/brickSeparatorLdrawData';
import { computeOverviewStepSignatures, computeStepPreviewPartSignature, createOverviewThumbCache } from './engine/overviewPreviews';
import { comparePartIdsNatural, computeBomTablePlan, createDefaultBomConfig, formatDisplayPartId, normalizeBomConfig, projectPartDimensionsLdu, resolveBomGridPlan } from './engine/partsList';
import { CAMERA_ANGLE_PRESETS, PAPER_FORMAT_SPECS } from './engine/stepToolbar';
import { detectMacPlatform, loadShortcutOverridesFromStorage } from './engine/keyboardShortcuts';
import { clampRenderDimensions, resolveDeviceGpuBudget } from './engine/stepRenderResolution';
import { buildMinifigOneToOneCacheKey, computeSubrenderSupersampleFactor } from './engine/pageRenderCache';
import { BUILT_IN_THEME_IDS, THEME_STYLE_OPTION_KEYS, createThemeDraftFromBase, getAllThemes, getThemeStyleOptions, loadThemeRecentsFromStorage, makeUniqueThemeName, loadCustomThemesFromStorage, normalizeCustomTheme, normalizeThemeStyleOptions, resolveThemeById, saveCustomThemesToStorage, saveThemeRecentsToStorage, isDarkHexColor, resolveInlineCalloutBoxStyle, sanitizeLineWeight, sanitizePlacementArrowStyle, sanitizeProgressBarSpan, sanitizeStepLightingMode, themeStyleOptionsEqual, toHexColor, touchThemeRecent } from './themes/customThemes';
import { createInitialThemeEditorSession, type ThemeEditorSession } from './themes/themeEditorState';
import { CUSTOM_FILE_MIME_TYPE } from './storage/fileFormats';
import { clampCoverZoom, createDefaultBackMeta, createDefaultCompleteMeta, createDefaultCoverMeta, normalizeBackMeta, normalizeCompleteMeta, normalizeCoverMeta } from './cover/coverLayout';
import { StudioPhotoRenderer } from './cover/studioPhotoRenderer';
import { computePageTypography } from './engine/pageTypography';
import { assignAbsoluteStepNumbers, getAbsStepNum, migrateLegacyLayoutGroups } from './engine/stepNumbering';
import { DEFAULT_WORDLESS_MODE, formatManualPageNumber, getWordlessSurfaceDefaults, resolveEffectiveBomConfig, resolvePageNumberFormatForMode } from './engine/wordlessMode';
import { KNOWN_EXTRA_PART_NAMES, PARTS_CATALOG, getPartIdFallbacks, isBrickLinkTorsoAssemblyId, normId, resolveColorInfo } from './runtime/catalog';
import { R_ID, projectWorldToNdc, xformNorm, xformPt } from './runtime/math3d';
import { WebGLBrickEngine } from './runtime/webglEngine';
import { buildMeshBuffers as buildMeshBuffersCore } from './runtime/meshBuilder';
import { createModelParser } from './runtime/modelParser';
import { createPdfExporter } from './runtime/pdfExporter';
import { createCanvasInteractions } from './runtime/canvasInteractions';
import { initStageGestures } from './runtime/stageGestures';
import { createContextCards } from './runtime/contextCards';
import { createMenuAndOverview } from './runtime/menuAndOverview';
import { createStageZoomPan } from './runtime/stageZoomPan';
import { createPageRenderer } from './runtime/pageRenderer';
import { createLibraryAndStorage } from './runtime/libraryAndStorage';
import { createEventWiring } from './runtime/eventWiring';
import { drawMinifigCelebrationStarburst, drawMinifigRoundedRect, drawProjectedMinifigArrows, drawVectorArrow2D, projectWorldToCanvasPt } from './runtime/canvasDrawHelpers';
import { canEvictRenderEntry, captureOffscreenCanvas, createCanvasRenderResult, createManagedRenderCache, getRenderEntryPixels, isRenderEntryUsable, releaseRenderEntryCanvas } from './runtime/renderCache';
import { computePliThumbCanvasSpec, estimateBoxProjectedExtents, PLI_THUMB_AZ, PLI_THUMB_EL, PLI_THUMB_MARGIN_FACTOR, resolvePartThumbCamera } from './engine/pliProportional';
import { applyRigidTransformToPart, computeCoaxial1to1Transform, computePart1to1Transform } from './engine/oneToOneRender';
import { initA11yManager } from './runtime/a11yManager';

let initialized = false;

export function initBrickInstructionCreator(): void {
  if (initialized) return;
  initialized = true;
  initA11yManager();

// =========================================================================
// 1. COLORS, THEMES, PAPER FORMATS & PART CATALOG
// =========================================================================
let customThemes = loadCustomThemesFromStorage();

function getActiveTheme() {
  return resolveThemeById(state.themeId, customThemes);
}

function persistCustomThemes() {
  clearTimeout(persistThemesTimer);
  saveCustomThemesToStorage(customThemes);
  if (typeof dbPut === 'function') {
    dbPut('customThemes', customThemes);
  }
}

// Theme recents: the Style dialog strip shows the current theme first, then by last use.
let themeRecents = loadThemeRecentsFromStorage();
let persistThemesTimer: any = null;
let themeRenderRaf = 0;

function schedulePersistCustomThemes() {
  clearTimeout(persistThemesTimer);
  persistThemesTimer = setTimeout(persistCustomThemes, 300);
}

function scheduleThemeRender() {
  if (themeRenderRaf) return;
  themeRenderRaf = requestAnimationFrame(() => { themeRenderRaf = 0; renderAll(); });
}

/** Mirrors the active theme's step-display style options into `state`. */
function applyActiveThemeStyleToState() {
  const opts = getThemeStyleOptions(getActiveTheme());
  for (const k of THEME_STYLE_OPTION_KEYS) state[k] = opts[k];
}

function noteThemeUsed() {
  if (themeRecents[0] === state.themeId) return;
  themeRecents = touchThemeRecent(themeRecents, state.themeId);
  saveThemeRecentsToStorage(themeRecents);
}

function selectTheme(id: any) {
  // Commit/abandon an in-progress rename before switching themes.
  const nameEl: any = document.getElementById('themeNameInput');
  if (nameEl && document.activeElement === nameEl) nameEl.blur();
  const prevStark = Boolean(state.starkBlackOutlines);
  const prevLighting = sanitizeStepLightingMode(state.stepLighting, state.highQualityStepRender ? 'studio' : 'none');
  const prevOutW = state.outlineLineWeight;
  const prevHlW = state.highlightLineWeight;
  const prevArrowSig = `${state.autoPlacementArrows !== false}|${state.arrowColor}|${state.arrowFallbackColor}|${state.arrowStyle}|${Boolean(state.arrowOutlines)}|${Boolean(state.arrowLighting)}|${shouldSkipColorCamoOffsets(state)}`;
  state.themeId = resolveThemeById(id, customThemes).id;
  applyActiveThemeStyleToState();
  const nextLighting = sanitizeStepLightingMode(state.stepLighting, state.highQualityStepRender ? 'studio' : 'none');
  const nextArrowSig = `${state.autoPlacementArrows !== false}|${state.arrowColor}|${state.arrowFallbackColor}|${state.arrowStyle}|${Boolean(state.arrowOutlines)}|${Boolean(state.arrowLighting)}|${shouldSkipColorCamoOffsets(state)}`;
  if (!importWizardState.active) {
    if (prevStark !== Boolean(state.starkBlackOutlines) || prevOutW !== state.outlineLineWeight || prevLighting !== nextLighting) {
      pliThumbCache.clear();
      submodelThumbCache.clear();
      clearMinifigDiagramCaches();
      libThumbCache.clear();
      libStorage.setLibPreviewMeshCache({ key: '', mesh: null });
    } else if (prevArrowSig !== nextArrowSig) {
      clearMinifigDiagramCaches();
    }
    if (prevStark !== Boolean(state.starkBlackOutlines) || prevLighting !== nextLighting || prevOutW !== state.outlineLineWeight || prevHlW !== state.highlightLineWeight || prevArrowSig !== nextArrowSig) {
      overviewThumbCache.bumpEpoch();
    }
  }
  renderAll();
  if (!importWizardState.active && isBricksLibraryModalOpen()) renderBricksLibraryModal(false);
}

let themeEditorSession: ThemeEditorSession = createInitialThemeEditorSession();

function isEditingSettingsTheme(): boolean {
  return (
    themeEditorSession.view === 'editor' &&
    themeEditorSession.origin === 'settings' &&
    Boolean(themeEditorSession.targetThemeId)
  );
}

function getEditedTheme() {
  if (isEditingSettingsTheme() && themeEditorSession.targetThemeId) {
    return resolveThemeById(themeEditorSession.targetThemeId, customThemes);
  }
  return getActiveTheme();
}

/** Creates (and optionally selects in the current project) a new custom theme copied from `base`. */
function forkThemeIntoCustom(base: any, overrides: any = {}, { selectInProject = true }: any = {}) {
  const desired = base.builtIn ? `${base.name} Custom` : `${base.name} Copy`;
  const draft = createThemeDraftFromBase(base, makeUniqueThemeName(desired, getAllThemes(customThemes).map((t: any) => t.name)));
  const normalized = normalizeCustomTheme({ ...draft, ...overrides, id: draft.id }, draft) || draft;
  customThemes.push(normalized);
  persistCustomThemes();
  if (selectInProject) {
    state.themeId = normalized.id;
    applyActiveThemeStyleToState();
  }
  return normalized;
}

/**
 * Applies a partial change to the active project theme. Built-in themes are never
 * modified: the first edit forks them into a new custom theme automatically.
 */
function patchActiveTheme(patch: any, { render = true }: any = {}) {
  const theme = getActiveTheme();
  if (theme.builtIn || BUILT_IN_THEME_IDS.has(theme.id)) {
    const forked = forkThemeIntoCustom(theme, patch);
    showToast(`Created "${forked.name}" — built-in themes stay unchanged.`);
  } else {
    const idx = customThemes.findIndex((t: any) => t.id === theme.id);
    const normalized = normalizeCustomTheme({ ...theme, ...patch, id: theme.id, updatedAt: new Date().toISOString() }, theme);
    if (!normalized) return;
    const next = { ...normalized, createdAt: theme.createdAt || normalized.createdAt };
    if (idx >= 0) customThemes[idx] = next; else customThemes.push(next);
    schedulePersistCustomThemes();
    applyActiveThemeStyleToState();
  }
  if (render) scheduleThemeRender();
}

/**
 * Applies a partial change to whichever theme is currently open in the shared
 * Theme Editor (either the active project theme or the App Settings default theme).
 */
function patchEditedTheme(patch: any, { render = true }: any = {}) {
  if (!isEditingSettingsTheme()) {
    patchActiveTheme(patch, { render });
    return;
  }
  const theme = getEditedTheme();
  if (theme.builtIn || BUILT_IN_THEME_IDS.has(theme.id)) {
    const forked = forkThemeIntoCustom(theme, patch, { selectInProject: false });
    themeEditorSession.targetThemeId = forked.id;
    patchCustomDefaults({ themeId: forked.id });
    showToast(`Created "${forked.name}" — built-in themes stay unchanged.`);
  } else {
    const idx = customThemes.findIndex((t: any) => t.id === theme.id);
    const normalized = normalizeCustomTheme({ ...theme, ...patch, id: theme.id, updatedAt: new Date().toISOString() }, theme);
    if (!normalized) return;
    const next = { ...normalized, createdAt: theme.createdAt || normalized.createdAt };
    if (idx >= 0) customThemes[idx] = next; else customThemes.push(next);
    schedulePersistCustomThemes();
    if (state.themeId === theme.id) {
      applyActiveThemeStyleToState();
      if (render) scheduleThemeRender();
    }
  }
  syncStylePanelChrome();
  syncStylePanel();
  renderSettingsModalUI();
}

/**
 * Updates the active theme's Parts List (`bomConfig`) settings. Built-in themes
 * are automatically forked into a custom theme on the first edit.
 */
function patchBomConfig(partial: any, { immediate = false }: any = {}) {
  const cur = normalizeBomConfig(getActiveTheme().bomConfig);
  const next = normalizeBomConfig({ ...cur, ...partial }, cur);
  patchActiveTheme({ bomConfig: next }, { render: !immediate });
  if (immediate) renderAll();
}

/**
 * Migrates pre-theme style options (old session prefs / .biw projects) into the
 * active theme. Built-in themes are forked; custom themes are updated in place.
 */
function adoptLegacyStyleOptions(raw: any) {
  if (!raw || typeof raw !== 'object') return;
  if (!THEME_STYLE_OPTION_KEYS.some((k: any) => raw[k] !== undefined)) return;
  const theme = getActiveTheme();
  const current = getThemeStyleOptions(theme);
  const legacy = normalizeThemeStyleOptions(raw, current);
  if (themeStyleOptionsEqual(current, legacy)) return;
  patchActiveTheme(legacy, { render: false });
}

async function shareOrDownloadCustomFile(textContent: any, fileName: any, sharedMsg: any, savedMsg: any) {
  const blob = new Blob([textContent], { type: CUSTOM_FILE_MIME_TYPE });
  const file = new File([blob], fileName, { type: CUSTOM_FILE_MIME_TYPE });
  if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      showToast(sharedMsg);
      return;
    } catch (_: any) {
      // Fall back to direct file download if Share Sheet is canceled/unavailable
    }
  }
  const url = URL.createObjectURL(blob);
  const a: any = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast(savedMsg);
}

const PAPER_FORMATS = PAPER_FORMAT_SPECS;

const CORNERS = CAMERA_ANGLE_PRESETS;

// Embedded .dat definitions extracted from Studio .io model2.ldr + User-imported LDraw Library
const embeddedDatRaw = new Map<any, any>();
const embeddedDatTitles = new Map<any, any>();
const userLibRaw = new Map<any, any>();
const userLibTitles = new Map<any, any>();
const embeddedDatCompiled = new Map<any, any>();
const movedToAliases = new Map<any, any>(); // LDraw ~Moved to <target> redirect chains for clean human names
const notFoundDatCache = new Set<any>(); // Session cache of confirmed 404 part IDs to avoid repeat probes
const compositePartDefs = new Map<any, any>(); // Fused assemblies (e.g., Minifig Torso+Arms+Hands, Hips+Legs)

// Bundled Online Parts Catalog (official + unofficial/Studio IDs & titles), loaded lazily on first
// Bricks Library open. Declared here (above getHumanPartName) to avoid TDZ issues during startup.
let onlinePartsCatalog: any = null;
let onlinePartsCatalogPromise: any = null;
let partColorsCatalog: any = null;
let partColorsCatalogPromise: any = null;

function getHumanPartName(pid: any) {
  let k = normId(pid);
  // Follow LDraw `~Moved to <target>` redirect chains (up to 4 hops) for clean official titles
  for (let hop = 0; hop < 4 && movedToAliases.has(k); hop++) {
    const next = movedToAliases.get(k);
    if (!next || next === k) break;
    k = next;
  }
  const isMeaningfulTitle = (t: any, id: any) => Boolean(t && !/^~?Moved\s+to\s+/i.test(t) && normId(t) !== normId(id));
  const directTitle = embeddedDatTitles.get(k) || userLibTitles.get(k);
  if (isMeaningfulTitle(directTitle, k)) return directTitle;
  const directCatalog = onlinePartsCatalog?.entries.get(k);
  if (directCatalog && isMeaningfulTitle(directCatalog.name, k) && !/^(?:Part |Printed Part$|Printed BrickLink Studio Part$|BrickLink )/.test(directCatalog.name)) {
    return directCatalog.name;
  }

  const isPrinted = /(?:pb|ps|pat|pr)\d+/i.test(k) || /^\d{3,}[a-z]?p[0-9a-z]{2,}/i.test(k);
  const lookupName = (id: any) => {
    let cur = id;
    for (let hop = 0; hop < 4 && movedToAliases.has(cur); hop++) {
      const next = movedToAliases.get(cur);
      if (!next || next === cur) break;
      cur = next;
    }
    const t = embeddedDatTitles.get(cur) || userLibTitles.get(cur);
    if (isMeaningfulTitle(t, cur)) return t;
    if (KNOWN_EXTRA_PART_NAMES[cur]) return KNOWN_EXTRA_PART_NAMES[cur];
    if (PARTS_CATALOG[cur]?.name) return PARTS_CATALOG[cur].name;
    const cat = onlinePartsCatalog?.entries.get(cur);
    if (cat && isMeaningfulTitle(cat.name, cur) && !/^(?:Part |Printed Part$|Printed BrickLink Studio Part$|BrickLink )/.test(cat.name)) return cat.name;
    return null;
  };

  let baseName = lookupName(k);
  if (!baseName) {
    for (const fb of getPartIdFallbacks(k)) {
      baseName = lookupName(fb);
      if (baseName) break;
    }
  }
  if (!baseName) {
    const noBl = k.replace(/^bl_/, '').replace(/-bl$/, '');
    baseName = lookupName(noBl) || lookupName(noBl.replace(/[a-z].*$/, ''));
  }
  if (!baseName) {
    if (/^bb\d+/i.test(k)) return 'BrickLink Custom Assembly';
    if (/^bl_/i.test(k)) return isPrinted ? 'Printed BrickLink Studio Part' : 'BrickLink Studio Custom Part';
    if (isPrinted) return 'Printed Part';
    return `Part ${k.toUpperCase()}`;
  }
  if (isPrinted && !/^printed\b/i.test(baseName)) return `Printed ${baseName}`;
  return baseName;
}

function hasKnownShape(pid: any) {
  const k = normId(pid);
  if (compositePartDefs.has(k)) return true;
  if (compileEmbeddedDat(k)) return true;
  if (PARTS_CATALOG[k]) return true;
  for (const fb of getPartIdFallbacks(k)) {
    if (PARTS_CATALOG[fb]) return true;
  }
  const base = k.replace(/[a-z].*$/, '');
  return Boolean(PARTS_CATALOG[base]);
}

function resolvePart(pid: any) {
  const k = normId(pid);
  if (compositePartDefs.has(k)) {
    const comp = compositePartDefs.get(k);
    return { name: comp.name, sx: 1.8, sz: 1, h: 28, studs: false };
  }
  const friendly = getHumanPartName(k);
  if (PARTS_CATALOG[k]) return { ...PARTS_CATALOG[k], name: friendly };
  for (const fb of getPartIdFallbacks(k)) {
    if (PARTS_CATALOG[fb]) return { ...PARTS_CATALOG[fb], name: friendly };
  }
  const base = k.replace(/[a-z].*$/, '');
  if (PARTS_CATALOG[base]) return { ...PARTS_CATALOG[base], name: friendly };
  return { name: friendly, sx: 1, sz: 1, h: 20, studs: false, shape: 'missing_error' };
}

// Detect 1:1 Actual-Size Guide length (in studs / L) and official badge shape (circle vs square) for uniform straight axles, bars, liftarms, beams
function getActualSizeGuide(pid: any) {
  const k = normId(pid);
  const cat = PARTS_CATALOG[k] || PARTS_CATALOG[k.replace(/[a-z].*$/, '')];
  const title = embeddedDatTitles.get(k) || userLibTitles.get(k) || cat?.name || '';
  const compiled = compileEmbeddedDat(k);
  const b = compiled?.bounds;
  const localSizeLdu: [number, number, number] | null = b
    ? [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]]
    : null;
  const classified = classifyPartLengthBadge(title, k, localSizeLdu);
  if (classified) return classified;
  if (cat?.lengthL && cat.lengthL >= 2) {
    const kind = /axle/i.test(cat.name) ? 'axle' : /beam|liftarm/i.test(cat.name) ? 'liftarm' : 'bar';
    const label = Math.abs(cat.lengthL - Math.round(cat.lengthL)) < 0.01 ? String(Math.round(cat.lengthL)) : String(cat.lengthL);
    return { lengthL: cat.lengthL, label, shape: kind === 'liftarm' ? 'square' : 'circle', kind, mm: cat.lengthL * 8.0 };
  }
  return null;
}

// =========================================================================
// 2. MATH & LOW-MEMORY HIGH-SPEED WEBGL 3D ENGINE (iOS Safari Safe!)
// =========================================================================
// Virtual LDraw definitions for Minifig Torso (973) & Torso Assembly (973c01) so un-expanded
// BrickLink Studio torso assemblies (e.g., bl_973pb*c01) immediately reuse real embedded LDraw
// arms (3818/3819), hands (3820), and torso subparts (s/973s01) already present in the model!
const VIRTUAL_973_WITH_SUBPART = [
  '1 16 0 0 0 1 0 0 0 1 0 0 0 1 s/973s01.dat',
  '4 16 -19 32 -10 19 32 -10 19 29 -10 -19 29 -10',
  '4 16 14.345 2 -10 -14.345 2 -10 -19 29 -10 19 29 -10',
  '4 16 12 0 -10 -12 0 -10 -14.345 2 -10 14.345 2 -10',
  '4 16 -19 29 10 19 29 10 19 32 10 -19 32 10',
  '4 16 19 29 10 -19 29 10 -14.345 2 10 14.345 2 10',
  '4 16 14.345 2 10 -14.345 2 10 -12 0 10 12 0 10',
];

const VIRTUAL_973_SOLID = [
  // Front & back tapered torso faces (exact LDraw 973.dat coordinates)
  '4 16 -19 32 -10 19 32 -10 19 29 -10 -19 29 -10',
  '4 16 14.345 2 -10 -14.345 2 -10 -19 29 -10 19 29 -10',
  '4 16 12 0 -10 -12 0 -10 -14.345 2 -10 14.345 2 -10',
  '4 16 -19 29 10 19 29 10 19 32 10 -19 32 10',
  '4 16 19 29 10 -19 29 10 -14.345 2 10 14.345 2 10',
  '4 16 14.345 2 10 -14.345 2 10 -12 0 10 12 0 10',
  // Left & right sides (waist band, sloped torso walls, shoulder bevels)
  '4 16 -19 32 -10 -19 29 -10 -19 29 10 -19 32 10',
  '4 16 -19 29 -10 -14.345 2 -10 -14.345 2 10 -19 29 10',
  '4 16 -14.345 2 -10 -12 0 -10 -12 0 10 -14.345 2 10',
  '4 16 19 32 10 19 29 10 19 29 -10 19 32 -10',
  '4 16 19 29 10 14.345 2 10 14.345 2 -10 19 29 -10',
  '4 16 14.345 2 10 12 0 10 12 0 -10 14.345 2 -10',
  // Shoulder top & waist bottom caps
  '4 16 -12 0 -10 12 0 -10 12 0 10 -12 0 10',
  '4 16 -19 32 10 19 32 10 19 32 -10 -19 32 -10',
  // Neck post (r=6, y=0..-12)
  '1 16 0 0 0 6 0 0 0 -12 0 0 0 6 4-4cyli.dat',
  '1 16 0 -12 0 6 0 0 0 1 0 0 0 6 4-4disc.dat',
  '1 16 0 0 0 6 0 0 0 1 0 0 0 6 4-4edge.dat',
  '1 16 0 -12 0 6 0 0 0 1 0 0 0 6 4-4edge.dat',
  // Clean outer silhouette edges
  '2 24 -19 32 -10 19 32 -10', '2 24 -19 32 10 19 32 10',
  '2 24 -19 32 -10 -19 29 -10', '2 24 19 32 -10 19 29 -10',
  '2 24 -19 32 10 -19 29 10', '2 24 19 32 10 19 29 10',
  '2 24 -19 29 -10 -14.345 2 -10', '2 24 19 29 -10 14.345 2 -10',
  '2 24 -19 29 10 -14.345 2 10', '2 24 19 29 10 14.345 2 10',
  '2 24 -14.345 2 -10 -12 0 -10', '2 24 14.345 2 -10 12 0 -10',
  '2 24 -14.345 2 10 -12 0 10', '2 24 14.345 2 10 12 0 10',
  '2 24 -12 0 -10 12 0 -10', '2 24 -12 0 10 12 0 10',
  '2 24 -19 32 -10 -19 32 10', '2 24 19 32 -10 19 32 10',
  '2 24 -12 0 -10 -12 0 10', '2 24 12 0 -10 12 0 10',
];

const VIRTUAL_973C01_LINES = [
  '1 16 0 0 0 1 0 0 0 1 0 0 0 1 973.dat',
  '1 16 -15.552 9 0 0.985 -0.17 0 0.17 0.985 0 0 0 1 3818.dat',
  '1 16 15.552 9 0 0.985 0.17 0 -0.17 0.985 0 0 0 1 3819.dat',
  '1 14 -23.6904 26.774 -9.8982 0.985 -0.1202 0.1202 0.17 0.6964 -0.6964 0 0.707 0.707 3820.dat',
  '1 14 23.6904 26.774 -9.8982 0.985 0.1202 -0.1202 -0.17 0.6964 -0.6964 0 0.707 0.707 3820.dat',
];

const builtinDatRaw = new Map<string, string[]>(
  Object.entries(BUILTIN_BRICK_SEPARATOR_DAT).map(([k, txt]) => [k, txt.split('\n')]),
);

function hasRawDatKey(k: any) {
  return embeddedDatRaw.has(k) || userLibRaw.has(k) || builtinDatRaw.has(k);
}

function lookupVirtualMinifigDat(targetKey: any, offset: any) {
  if (targetKey === '973c01') {
    if ((hasRawDatKey('3818') || hasRawDatKey('3819')) && hasRawDatKey('3820')) {
      return { key: '973c01', lines: VIRTUAL_973C01_LINES, offset, virtual: true };
    }
    return null;
  }
  if (targetKey === '973') {
    if (hasRawDatKey('s/973s01') || hasRawDatKey('973s01')) {
      return { key: '973', lines: VIRTUAL_973_WITH_SUBPART, offset, virtual: true };
    }
    return { key: '973', lines: VIRTUAL_973_SOLID, offset, virtual: true };
  }
  if (targetKey === '3819' && hasRawDatKey('3818')) {
    return { key: '3819', lines: ['1 16 0 0 0 -1 0 0 0 1 0 0 0 1 3818.dat'], offset, virtual: true };
  }
  if (targetKey === '3818' && hasRawDatKey('3819')) {
    return { key: '3818', lines: ['1 16 0 0 0 -1 0 0 0 1 0 0 0 1 3819.dat'], offset, virtual: true };
  }
  return null;
}

let texReadyRerenderTimer: any = null;
function scheduleTextureReadyRerender() {
  if (texReadyRerenderTimer) return;
  texReadyRerenderTimer = setTimeout(() => {
    texReadyRerenderTimer = null;
    pliThumbCache.clear();
    submodelThumbCache.clear();
    clearMinifigDiagramCaches();
    coverHeroCache.clear();
    overviewThumbCache.bumpEpoch();
    if (state.model) {
      renderAll();
      if (isOverviewModalOpen()) renderOverviewModal();
    }
  }, 60);
}

// Exact raw .dat lookup (WITHOUT falling back to unprinted base molds like 3626c)
// Used by fetchMissingPartsOnline so printed heads/torsos in .ldr files are fetched even when blank 3626c is cached.
function lookupExactRawDat(ref: any) {
  const k = normId(ref);
  const stripped = k.replace(/^(48|8|s)\//, '');
  const base = k.split('/').pop();
  const blPrefixed = !k.includes('/') && !k.startsWith('bl_') ? `bl_${k}` : null;
  const blSuffixed = !k.includes('/') && !k.endsWith('-bl') ? `${k}-bl` : null;
  const noBlPrefix = k.startsWith('bl_') ? k.slice(3) : null;
  for (const store of [embeddedDatRaw, userLibRaw, builtinDatRaw]) {
    if (store.has(k)) return { key: k, lines: store.get(k), offset: null };
    if (blPrefixed && store.has(blPrefixed)) return { key: blPrefixed, lines: store.get(blPrefixed), offset: null };
    if (blSuffixed && store.has(blSuffixed)) return { key: blSuffixed, lines: store.get(blSuffixed), offset: null };
    if (noBlPrefix && store.has(noBlPrefix)) return { key: noBlPrefix, lines: store.get(noBlPrefix), offset: null };
    if (store.has(stripped)) return { key: stripped, lines: store.get(stripped), offset: null };
    if (store.has(base)) return { key: base, lines: store.get(base), offset: null };
  }
  return null;
}

// Fast recursive LDraw .dat compiler (checks embedded .io model2.ldr first, then user-imported LDraw Library!)
function lookupEmbeddedDat(ref: any, allowVirtual: any = true) {
  const exact = lookupExactRawDat(ref);
  if (exact) return exact;
  const k = normId(ref);
  const fbs = getPartIdFallbacks(k);
  const offset = isBrickLinkTorsoAssemblyId(k) ? [-20, -32, 10] : null;
  if (fbs.length > 0) {
    for (const fb of fbs) {
      for (const store of [embeddedDatRaw, userLibRaw]) {
        if (store.has(fb)) return { key: fb, lines: store.get(fb), offset };
      }
    }
  }
  if (allowVirtual) {
    const directVirt = lookupVirtualMinifigDat(k, null);
    if (directVirt) return directVirt;
    for (const fb of fbs) {
      const fbVirt = lookupVirtualMinifigDat(fb, offset);
      if (fbVirt) return fbVirt;
    }
  }
  return null;
}

function compileDatEntry(found: any) {
  const res = compileLDrawDatEntry(found, lookupEmbeddedDat as any, {
    lookupTexture: (texName: any) => textureStore.lookupByName(texName),
    skipCavityAo: true,
  });
  if (res?.texBatches?.length) {
    for (const tb of res.texBatches) {
      if (tb.base64Png && !textureStore.getRecord(tb.texKey)) {
        textureStore.registerBase64Texture(tb.base64Png, { source: 'embedded' });
      }
      if (!textureStore.getDecodedImage(tb.texKey)) {
        textureStore.decodeTexture(tb.texKey, scheduleTextureReadyRerender);
      }
    }
  }
  return res;
}

function compileEmbeddedDat(partId: any) {
  const k = normId(partId);
  if (embeddedDatCompiled.has(k)) return embeddedDatCompiled.get(k);
  const found = lookupEmbeddedDat(k);
  let res = found ? compileDatEntry(found) : null;
  // If a direct embedded stub produced 0 triangles (missing subparts), try canonical base fallbacks too
  if (!res) {
    const offset = isBrickLinkTorsoAssemblyId(k) ? [-20, -32, 10] : null;
    for (const fb of getPartIdFallbacks(k)) {
      if (found && found.key === fb) continue;
      const fbFound = lookupEmbeddedDat(fb);
      if (fbFound) {
        res = compileDatEntry(offset ? { ...fbFound, offset } : fbFound);
        if (res) break;
      }
    }
  }
  embeddedDatCompiled.set(k, res);
  return res;
}

function buildMeshBuffers(prevParts: any, newParts: any, opts: any) {
  return buildMeshBuffersCore(prevParts, newParts, opts, { compileEmbeddedDat, resolvePart, computeWorldBox });
}

const deviceGpuBudget = resolveDeviceGpuBudget();
const snapshotCanvas: any = document.createElement('canvas');
const snapshotEngine = new WebGLBrickEngine(snapshotCanvas, deviceGpuBudget.maxWebGlDim);
let studioPhotoEngine: any = null;
let activeLiveEngine: any = null;
const pliThumbCache = new Map<any, any>();
const overviewThumbCache = createOverviewThumbCache();

const isCompactMemoryViewport = Boolean(deviceGpuBudget.constrained)
  || (typeof window !== 'undefined'
    && (window.innerWidth < 768 || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0 && window.innerWidth < 1024)));

const coverHeroMeshCache = new Map<any, any>();
const coverHeroRenderCache = createManagedRenderCache({
  maxEntries: isCompactMemoryViewport ? 4 : 8,
  maxTotalPixels: isCompactMemoryViewport ? 18_000_000 : 38_000_000,
  getPixels: getRenderEntryPixels,
  canEvict: canEvictRenderEntry,
  onEvict: releaseRenderEntryCanvas,
});
const coverHeroCache = {
  has: (k: any) => coverHeroRenderCache.has(k),
  get: (k: any) => coverHeroRenderCache.get(k),
  set: (k: any, v: any) => coverHeroRenderCache.set(k, v),
  clear: () => {
    coverHeroRenderCache.clear();
    coverHeroMeshCache.clear();
  },
};

const pageRenderCache = createManagedRenderCache({
  maxEntries: isCompactMemoryViewport ? 18 : 36,
  maxTotalPixels: isCompactMemoryViewport ? 22_000_000 : 54_000_000,
  getPixels: getRenderEntryPixels,
  canEvict: canEvictRenderEntry,
  onEvict: releaseRenderEntryCanvas,
});

const minifigDiagramCache = createManagedRenderCache({
  maxEntries: isCompactMemoryViewport ? 16 : 36,
  maxTotalPixels: isCompactMemoryViewport ? 20_000_000 : 48_000_000,
  getPixels: getRenderEntryPixels,
  canEvict: canEvictRenderEntry,
  onEvict: releaseRenderEntryCanvas,
});

const minifigOneToOneCache = createManagedRenderCache({
  maxEntries: 16,
  maxTotalPixels: 8_000_000,
  getPixels: getRenderEntryPixels,
  canEvict: canEvictRenderEntry,
  onEvict: releaseRenderEntryCanvas,
});

const oneToOneRowCache = createManagedRenderCache({
  maxEntries: 64,
  maxTotalPixels: 4_000_000,
  getPixels: getRenderEntryPixels,
  canEvict: canEvictRenderEntry,
  onEvict: releaseRenderEntryCanvas,
});

const minifigSeqPlanCache = new Map<any, any>();
const minifigExplodedPlanCache = new Map<any, any>();
let stepPartSignaturesCache: any = null;

function getStepPartSignaturesForModel() {
  if (!state.model) return null;
  if (!stepPartSignaturesCache) {
    stepPartSignaturesCache = computeOverviewStepSignatures(state.model.chapters);
  }
  return stepPartSignaturesCache;
}

function invalidateStepPartSignaturesCache() {
  stepPartSignaturesCache = null;
}

let prewarmGen = 0;
let prewarmHandle = 0;
let prewarmIsIdle = false;
let prewarmRafId = 0;
let lastPageNavDirection = 1;

function cancelAdjacentPagePrewarm() {
  prewarmGen += 1;
  if (prewarmRafId && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(prewarmRafId);
    prewarmRafId = 0;
  }
  if (prewarmHandle) {
    if (prewarmIsIdle && typeof cancelIdleCallback === 'function') {
      cancelIdleCallback(prewarmHandle);
    } else {
      clearTimeout(prewarmHandle);
    }
    prewarmHandle = 0;
    prewarmIsIdle = false;
  }
}

function clearMinifigDiagramCaches() {
  cancelAdjacentPagePrewarm();
  minifigDiagramCache.bumpEpoch();
  minifigOneToOneCache.bumpEpoch();
  oneToOneRowCache.bumpEpoch();
  pageRenderCache.bumpEpoch();
  minifigSeqPlanCache.clear();
  minifigExplodedPlanCache.clear();
  stepPartSignaturesCache = null;
}

function releaseBackgroundMemoryForStepGen(): { hadLiveEngine: boolean } {
  cancelAdjacentPagePrewarm();
  const hadLiveEngine = Boolean(activeLiveEngine);
  if (activeLiveEngine) {
    try { activeLiveEngine.dispose(); } catch (_: any) {}
    activeLiveEngine = null;
  }
  if (studioPhotoEngine) {
    try { studioPhotoEngine.dispose(); } catch (_: any) {}
    studioPhotoEngine = null;
  }
  coverHeroMeshCache.clear();
  if (isCompactMemoryViewport || deviceGpuBudget.constrained) {
    try { snapshotEngine?.dispose?.(); } catch (_: any) {}
    coverHeroCache.clear();
    pageRenderCache.clear();
    minifigDiagramCache.clear();
    minifigOneToOneCache.clear();
    oneToOneRowCache.clear();
    overviewThumbCache.bumpEpoch();
    pliThumbCache.clear();
    minifigSeqPlanCache.clear();
    minifigExplodedPlanCache.clear();
  }
  return { hadLiveEngine };
}

function getStudioPhotoEngine() {
  if (studioPhotoEngine && !studioPhotoEngine.isAvailable()) {
    try { studioPhotoEngine.dispose(); } catch (_: any) {}
    studioPhotoEngine = null;
  }
  if (!studioPhotoEngine) {
    try {
      studioPhotoEngine = new StudioPhotoRenderer(undefined, {
        maxDimCap: deviceGpuBudget.maxWebGlDim,
        keyShadowDim: deviceGpuBudget.studioKeyShadowDim,
        auxShadowDim: deviceGpuBudget.studioAuxShadowDim,
      });
    } catch (_: any) {
      studioPhotoEngine = null;
    }
  }
  return studioPhotoEngine;
}

const pliThumbMetricsCache = new Map<string, { projW: number; projH: number }>();

function getPliThumbInfo(part: any): { url: string; projW: number; projH: number } {
  const sb = Boolean(state.starkBlackOutlines);
  const outW = sb ? sanitizeLineWeight(state.outlineLineWeight, 'medium') : 'light';
  const unlit = state.stepLighting === 'none';
  const key = `${part.p}:${part.c}${sb ? `:sb_${outW}` : ''}${unlit ? ':unlit' : ''}`;
  if (pliThumbCache.has(key) && pliThumbMetricsCache.has(key)) {
    const m = pliThumbMetricsCache.get(key)!;
    return { url: pliThumbCache.get(key), projW: m.projW, projH: m.projH };
  }
  const def = resolvePart(part.p);
  const thumbCam = resolvePartThumbCamera({ id: part.p, name: def?.name, shape: def?.shape }, PLI_THUMB_AZ, PLI_THUMB_EL);
  const samplePart = normalizeCompositeThumbPart(part, (pid: any) => resolvePart(pid).name, computeWorldBox as any);
  const mesh = buildMeshBuffers([], [samplePart], { highlightNew:false, fadePrev:false, showArrows:false, accent:'#1a73e8', starkBlackOutlines: sb });
  const tightArrays: Float32Array[] = [];
  if (mesh.triPos && mesh.triPos.length >= 9) tightArrays.push(mesh.triPos);
  if (mesh.texDraws && mesh.texDraws.length > 0) {
    for (const td of mesh.texDraws) {
      if (td.triPos && td.triPos.length >= 9) tightArrays.push(td.triPos);
    }
  }
  const spec = tightArrays.length > 0
    ? computePliThumbCanvasSpec(tightArrays, mesh.center, 420, 48, thumbCam.az, thumbCam.el, PLI_THUMB_MARGIN_FACTOR)
    : null;
  let projW: number;
  let projH: number;
  let mvp: Float32Array | null;
  if (spec) {
    mvp = snapshotEngine.draw(mesh, spec.canvasW, spec.canvasH, thumbCam.az, thumbCam.el, 1.0, 0, {
      tightFit: true,
      ...(sb ? { outlineLineWeight: outW } : {}),
      unlit,
    });
    projW = spec.frustumW;
    projH = spec.frustumH;
  } else {
    const est = estimateBoxProjectedExtents(def.sx || 1, def.h || 24, def.sz || 1, thumbCam.az, thumbCam.el, PLI_THUMB_MARGIN_FACTOR);
    mvp = snapshotEngine.draw(mesh, 420, 420, thumbCam.az, thumbCam.el, 1.08, 0, { ...(sb ? { outlineLineWeight: outW } : {}), unlit });
    projW = est.projW;
    projH = est.projH;
  }
  const url = mvp ? snapshotEngine.canvas.toDataURL('image/png') : '';
  if (mvp && url) {
    if (pliThumbCache.size > 360) {
      pliThumbCache.clear();
      pliThumbMetricsCache.clear();
    }
    pliThumbCache.set(key, url);
    pliThumbMetricsCache.set(key, { projW, projH });
  }
  return { url, projW, projH };
}

function getPliThumb(part: any) {
  return getPliThumbInfo(part).url;
}

function getBomPartThumb(part: any, colSpan = 1, rowSpan = 1) {
  const cs = Math.max(1, Math.round(colSpan || 1));
  const rs = Math.max(1, Math.round(rowSpan || 1));
  if (cs === 1 && rs === 1) return getPliThumb(part);
  const sb = Boolean(state.starkBlackOutlines);
  const outW = sb ? sanitizeLineWeight(state.outlineLineWeight, 'medium') : 'light';
  const unlit = state.stepLighting === 'none';
  const key = `${part.p}:${part.c}:bom_${cs}x${rs}${sb ? `:sb_${outW}` : ''}${unlit ? ':unlit' : ''}`;
  if (pliThumbCache.has(key)) return pliThumbCache.get(key);
  const maxSpan = Math.max(cs, rs);
  const basePx = Math.min(560, Math.round(280 * Math.min(2.0, 0.85 + maxSpan * 0.45)));
  const rw = Math.max(200, Math.round((basePx * cs) / maxSpan));
  const rh = Math.max(200, Math.round((basePx * rs) / maxSpan));
  const def = resolvePart(part.p);
  const thumbCam = resolvePartThumbCamera({ id: part.p, name: def?.name, shape: def?.shape }, PLI_THUMB_AZ, PLI_THUMB_EL);
  const samplePart = normalizeCompositeThumbPart(part, (pid: any) => resolvePart(pid).name, computeWorldBox as any);
  const mesh = buildMeshBuffers([], [samplePart], { highlightNew:false, fadePrev:false, showArrows:false, accent:'#1a73e8', starkBlackOutlines: sb });
  const mvp = snapshotEngine.draw(mesh, rw, rh, thumbCam.az, thumbCam.el, 1.04, 0, { tightFit: true, outlineLineWeight: outW, unlit });
  const url = mvp ? snapshotEngine.canvas.toDataURL('image/png') : '';
  if (mvp && url) {
    if (pliThumbCache.size > 360) pliThumbCache.clear();
    pliThumbCache.set(key, url);
  }
  return url;
}

function renderStepWithStudioPhoto(mesh: any, az: any, el: any, w: any, h: any, zoom: any, opts: any) {
  const photo = getStudioPhotoEngine();
  if (!photo || !photo.isAvailable()) return null;
  const maxDim = Math.max(1024, Math.min(deviceGpuBudget.maxWebGlDim, photo.getMaxDimension() || 4096));
  const clamped = clampRenderDimensions(w, h, maxDim, Math.min(maxDim * maxDim, deviceGpuBudget.screenMaxPixels), 320);
  const renderedCanvas = photo.renderToCanvas(mesh, {
    projection: 'ortho',
    azDeg: az,
    elDeg: el,
    width: clamped.width,
    height: clamped.height,
    zoom: zoom || 1.0,
    fixedHalfH: opts?.fixedHalfH || 0,
    fixedCenter: opts?.fixedCenter,
    panX: opts?.panX || 0,
    panY: opts?.panY || 0,
    showFloor: false,
    lineAlpha: typeof opts?.lineAlpha === 'number' ? opts.lineAlpha : 1.0,
    boldLines: Boolean(opts?.starkBlackOutlines || opts?.boldLines),
    outlineLineWeight: opts?.outlineLineWeight ?? (opts?.starkBlackOutlines ? 'medium' : 'light'),
    highlightLineWeight: opts?.highlightLineWeight ?? 'medium',
    arrowStyle: sanitizePlacementArrowStyle(opts?.arrowStyle, 'flat'),
    arrowOutlines: Boolean(opts?.arrowOutlines),
    arrowLighting: Boolean(opts?.arrowLighting),
    darkBackground: Boolean(opts?.darkBackground),
    getTextureImage: (texKey: any) => textureStore.getDecodedImage(texKey),
  });
  if (!renderedCanvas) return null;
  const captured = captureOffscreenCanvas(renderedCanvas);
  return createCanvasRenderResult(captured, {
    mesh,
    mvp: photo.getLastMvp(),
    w: captured.width,
    h: captured.height,
  });
}

function withOverrideCameraPan(opts: any) {
  const ovPanX = typeof opts?.ov?.camPanX === 'number' && Number.isFinite(opts.ov.camPanX) ? opts.ov.camPanX : 0;
  const ovPanY = typeof opts?.ov?.camPanY === 'number' && Number.isFinite(opts.ov.camPanY) ? opts.ov.camPanY : 0;
  if (Math.abs(ovPanX) <= 0.0005 && Math.abs(ovPanY) <= 0.0005) return opts;
  const basePanX = typeof opts?.panX === 'number' && Number.isFinite(opts.panX) ? opts.panX : 0;
  const basePanY = typeof opts?.panY === 'number' && Number.isFinite(opts.panY) ? opts.panY : 0;
  return { ...(opts || {}), panX: basePanX + ovPanX, panY: basePanY + ovPanY };
}

function renderSnapshot(prev: any, next: any, az: any, el: any, w: any, h: any, zoom: any, opts: any) {
  const resolvedOpts = withOverrideCameraPan(opts);
  const lightingMode = resolvedOpts?.stepLighting ?? (resolvedOpts?.highQualityStepRender ? 'studio' : 'standard');
  const useStudio = lightingMode === 'studio' && Boolean(getStudioPhotoEngine()?.isAvailable());
  const meshOpts = useStudio
    ? { ...resolvedOpts, cameraAz: az, cameraEl: el, heroQuality: true, includeHeroEdges: true }
    : { ...resolvedOpts, cameraAz: az, cameraEl: el };
  const mesh = buildMeshBuffers(prev, next, meshOpts);
  if (useStudio) {
    const hq = renderStepWithStudioPhoto(mesh, az, el, w, h, zoom, resolvedOpts);
    if (hq) return hq;
  }
  const drawOpts = lightingMode === 'none' ? { ...(resolvedOpts || {}), unlit: true } : resolvedOpts;
  const mvp = snapshotEngine.draw(mesh, w, h, az, el, zoom, resolvedOpts?.fixedHalfH || 0, drawOpts);
  const captured = captureOffscreenCanvas(snapshotEngine.canvas);
  return createCanvasRenderResult(captured, {
    mesh,
    mvp,
    w: captured.width || w,
    h: captured.height || h,
  });
}

function renderMeshSnapshot(mesh: any, az: any, el: any, w: any, h: any, zoom: any, opts: any) {
  const resolvedOpts = withOverrideCameraPan(opts);
  const lightingMode = resolvedOpts?.stepLighting ?? (resolvedOpts?.highQualityStepRender ? 'studio' : 'standard');
  if (lightingMode === 'studio') {
    const hq = renderStepWithStudioPhoto(mesh, az, el, w, h, zoom, resolvedOpts);
    if (hq) return hq;
  }
  const drawOpts = lightingMode === 'none' ? { ...(resolvedOpts || {}), unlit: true } : resolvedOpts;
  const mvp = snapshotEngine.draw(mesh, w, h, az, el, zoom, resolvedOpts?.fixedHalfH || 0, drawOpts);
  const captured = captureOffscreenCanvas(snapshotEngine.canvas);
  return createCanvasRenderResult(captured, {
    mesh,
    mvp,
    w: captured.width || w,
    h: captured.height || h,
  });
}

function drawSupersampledMeshToCtx(ctx: any, mesh: any, dstX: any, dstY: any, dstW: any, dstH: any, az: any, el: any, zoom = 1.0, fixedHalfH = 0, drawOpts: any = null, factor = 1.65) {
  const effFactor = computeSubrenderSupersampleFactor(dstW, dstH, factor);
  const ss = clampRenderDimensions(
    Math.round(dstW * effFactor),
    Math.round(dstH * effFactor),
    Math.min(snapshotEngine.maxDim || 3200, 3200),
    7_200_000,
    Math.max(48, Math.round(Math.min(dstW, dstH))),
  );
  const mvp = snapshotEngine.draw(mesh, ss.width, ss.height, az, el, zoom, fixedHalfH, drawOpts);
  if (mvp && snapshotEngine.canvas.width > 0 && snapshotEngine.canvas.height > 0) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(snapshotEngine.canvas, 0, 0, snapshotEngine.canvas.width, snapshotEngine.canvas.height, dstX, dstY, dstW, dstH);
  }
  return mvp;
}

function getCoverHeroGpuMaxDim() {
  const photo = getStudioPhotoEngine();
  if (photo && photo.isAvailable()) return photo.getMaxDimension();
  return snapshotEngine?.maxDim || 4096;
}

function computeCoverPartsSig(parts: any) {
  let h = 2166136261;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    const s = `${p.p}:${p.c}:${Math.round((p.x || 0) * 2)},${Math.round((p.y || 0) * 2)},${Math.round((p.z || 0) * 2)}`;
    for (let j = 0; j < s.length; j++) {
      h ^= s.charCodeAt(j);
      h = Math.imul(h, 16777619);
    }
  }
  return `${parts.length}_${(h >>> 0).toString(36)}`;
}

function getCoverHeroMesh(parts: any, theme: any) {
  const partsSig = computeCoverPartsSig(parts);
  const meshCacheKey = `__hero_mesh_${partsSig}`;
  let mesh = coverHeroMeshCache.get(meshCacheKey);
  if (!mesh) {
    mesh = buildMeshBuffers([], parts, {
      highlightNew: false,
      fadePrev: false,
      showArrows: false,
      heroQuality: true,
      accent: theme?.accent || '#1a73e8',
    });
    coverHeroMeshCache.set(meshCacheKey, mesh);
  }
  return { mesh, meshCacheKey, partsSig };
}

function renderCoverHeroSnapshot(parts: any, az: any, el: any, zoom: any, targetW: any, targetH: any, theme: any) {
  const safeZoom = clampCoverZoom(zoom ?? 1.0);
  const photo = getStudioPhotoEngine();
  const maxDim = Math.max(1024, Math.min(4096, (photo && photo.isAvailable() ? photo.getMaxDimension() : snapshotEngine?.maxDim) || 4096));
  const rw = Math.max(480, Math.min(maxDim, Math.round(targetW)));
  const rh = Math.max(320, Math.min(maxDim, Math.round(targetH)));
  const darkTheme = isDarkHexColor(toHexColor(theme?.bgColor || '#ffffff', '#ffffff'));
  const partsSig = computeCoverPartsSig(parts);
  const cacheKey = `${partsSig}|${Math.round(az * 10)}|${Math.round(el * 10)}|${safeZoom}|${rw}x${rh}|${darkTheme ? 'd' : 'l'}`;
  const cached = coverHeroCache.get(cacheKey);
  if (isRenderEntryUsable(cached)) return cached;

  // Reuse hero beveled mesh across angle/zoom/theme edits for instant responsiveness
  const { mesh } = getCoverHeroMesh(parts, theme);

  // Primary path: Photorealistic multi-pass WebGL Studio Renderer (triple softbox shadow maps,
  // linear-space GGX ABS plastic PBR, Fresnel softbox reflections, 3D shadow-catcher floor, SSAO)
  if (photo && photo.isAvailable()) {
    const renderedCanvas = photo.renderToCanvas(mesh, {
      azDeg: az,
      elDeg: el,
      width: rw,
      height: rh,
      zoom: safeZoom,
      darkBackground: darkTheme,
      getTextureImage: (texKey: any) => textureStore.getDecodedImage(texKey),
    });
    if (renderedCanvas) {
      const captured = captureOffscreenCanvas(renderedCanvas);
      const out = createCanvasRenderResult(captured, { mesh, mvp: null, w: captured.width, h: captured.height });
      coverHeroCache.set(cacheKey, out);
      return out;
    }
  }

  // Fallback path if FBO shadow maps are unavailable on the current device
  const mvp = snapshotEngine.draw(mesh, rw, rh, az, el, safeZoom, 0, {
    tightFit: true,
    heroShading: true,
    lineAlpha: 0.32,
  });

  const comp: any = document.createElement('canvas');
  comp.width = rw;
  comp.height = rh;
  const cctx: any = comp.getContext('2d');
  if (cctx && mvp && mesh.triPos.length >= 9) {
    const minY = mesh.bounds.minY;
    const baseTol = minY + Math.max(10, (mesh.bounds.maxY - minY) * 0.09);
    let allMinX = Infinity, allMaxX = -Infinity, allMinY = Infinity, allMaxY = -Infinity;
    let baseMinX = Infinity, baseMaxX = -Infinity, baseMinY = Infinity, baseMaxY = -Infinity;
    const stride = Math.max(3, Math.floor(mesh.triPos.length / 9000) * 3);
    for (let i = 0; i < mesh.triPos.length; i += stride) {
      const vx = mesh.triPos[i], vy = mesh.triPos[i + 1], vz = mesh.triPos[i + 2];
      const ndc = projectWorldToNdc([vx, minY, vz], mvp);
      const sx = (ndc[0] * 0.5 + 0.5) * rw;
      const sy = (0.5 - ndc[1] * 0.5) * rh;
      if (sx < allMinX) allMinX = sx;
      if (sx > allMaxX) allMaxX = sx;
      if (sy < allMinY) allMinY = sy;
      if (sy > allMaxY) allMaxY = sy;
      if (vy <= baseTol) {
        if (sx < baseMinX) baseMinX = sx;
        if (sx > baseMaxX) baseMaxX = sx;
        if (sy < baseMinY) baseMinY = sy;
        if (sy > baseMaxY) baseMaxY = sy;
      }
    }

    const drawSoftEllipse = (cx: any, cy: any, rx: any, ry: any, innerAlpha: any, midAlpha: any) => {
      if (!Number.isFinite(cx) || rx <= 2 || ry <= 2) return;
      cctx.save();
      cctx.translate(cx, cy);
      cctx.scale(rx, ry);
      const g = cctx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
      const rgb = darkTheme ? '0,0,0' : '15,23,42';
      g.addColorStop(0, `rgba(${rgb},${innerAlpha})`);
      g.addColorStop(0.55, `rgba(${rgb},${midAlpha})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      cctx.fillStyle = g;
      cctx.beginPath();
      cctx.arc(0, 0, 1, 0, Math.PI * 2);
      cctx.fill();
      cctx.restore();
    };

    if (Number.isFinite(allMinX)) {
      const ambCx = (allMinX + allMaxX) * 0.5;
      const ambCy = (allMinY + allMaxY) * 0.5 + rh * 0.012;
      const ambRx = Math.max(rw * 0.08, (allMaxX - allMinX) * 0.56);
      const ambRy = Math.max(rh * 0.025, Math.min(rh * 0.14, (allMaxY - allMinY) * 0.54 + rh * 0.024));
      drawSoftEllipse(ambCx, ambCy, ambRx, ambRy, darkTheme ? 0.36 : 0.13, darkTheme ? 0.16 : 0.06);
    }
    if (Number.isFinite(baseMinX)) {
      const conCx = (baseMinX + baseMaxX) * 0.5;
      const conCy = (baseMinY + baseMaxY) * 0.5 + rh * 0.006;
      const conRx = Math.max(rw * 0.05, (baseMaxX - baseMinX) * 0.52);
      const conRy = Math.max(rh * 0.014, Math.min(rh * 0.08, (baseMaxY - baseMinY) * 0.48 + rh * 0.012));
      drawSoftEllipse(conCx, conCy, conRx, conRy, darkTheme ? 0.48 : 0.22, darkTheme ? 0.22 : 0.09);
    }

    cctx.imageSmoothingEnabled = true;
    cctx.imageSmoothingQuality = 'high';
    if (mvp && snapshotEngine.canvas.width > 0 && snapshotEngine.canvas.height > 0) {
      cctx.drawImage(snapshotEngine.canvas, 0, 0, rw, rh);
    }
  }

  const out = createCanvasRenderResult(comp, { mesh, mvp, w: rw, h: rh });
  if (mvp) coverHeroCache.set(cacheKey, out);
  return out;
}

function renderMinifigOneToOne(parts: any, pagePxH: any, pageHIn: any, maxPxW: any, maxPxH: any, accent = '#1a73e8') {
  const sb = Boolean(state.starkBlackOutlines);
  const outW = sb ? sanitizeLineWeight(state.outlineLineWeight, 'medium') : 'light';
  const unlit = state.stepLighting === 'none';
  const partsSignature = computeStepPreviewPartSignature(parts);
  const cacheKey = buildMinifigOneToOneCacheKey({
    epoch: minifigOneToOneCache.getEpoch(),
    partsSignature,
    pagePxH,
    pageHIn,
    maxPxW,
    maxPxH,
    accent,
    starkBlackOutlines: sb,
    outlineLineWeight: outW,
    unlit,
  });
  const cached = minifigOneToOneCache.get(cacheKey);
  if (isRenderEntryUsable(cached)) return cached;

  const mesh = buildMeshBuffers([], parts, { highlightNew: false, fadePrev: false, showArrows: false, accent, starkBlackOutlines: sb });
  const widthLdu = Math.max(16, mesh.bounds.maxX - mesh.bounds.minX);
  const heightLdu = Math.max(24, mesh.bounds.maxY - mesh.bounds.minY);
  const layout = computeMinifigOneToOneLayout({ widthLdu, heightLdu }, pagePxH, pageHIn, maxPxW, maxPxH);
  const aspect = layout.worldSpanW / Math.max(1, layout.worldSpanH);
  const rh = Math.max(240, Math.min(960, Math.round(layout.displayPxH * 3.0)));
  const rw = Math.max(140, Math.round(rh * aspect));
  const mvp = snapshotEngine.draw(mesh, rw, rh, 0, 0, 1.0, layout.fixedHalfH, {
    ...(sb ? { starkBlackOutlines: true, outlineLineWeight: outW } : {}),
    unlit,
  });
  const captured = captureOffscreenCanvas(snapshotEngine.canvas);
  const out = createCanvasRenderResult(captured, { ...layout, w: captured.width, h: captured.height });
  if (mvp) minifigOneToOneCache.set(cacheKey, out);
  return out;
}

/**
 * Renders true-scale 1:1 orthographic 3D images (via `snapshotEngine`) for every
 * row in a step's `1:1` Ruler Card — both single straight parts (axles, bars,
 * standard liftarms, Technic bricks) and coaxial 2-part assemblies (e.g. an axle
 * with a liftarm/gear/bush/collar positioned along it).
 */
function attach1to1Ruler3dImages(rows: any[], stepParts: any[], prevParts: any[], pxPerMm = 3.78) {
  if (!Array.isArray(rows) || rows.length === 0) return rows;
  const sb = Boolean(state.starkBlackOutlines);
  const outW = sb ? sanitizeLineWeight(state.outlineLineWeight, 'medium') : 'light';
  const unlit = state.stepLighting === 'none';
  const safePxPerMm = Number.isFinite(pxPerMm) && pxPerMm > 0 ? pxPerMm : 3.78;
  const resBucket = Math.round(Math.max(3.5, Math.min(14, safePxPerMm)) * 2) / 2;
  const epoch = oneToOneRowCache.getEpoch();
  const allParts = [...(stepParts || []), ...(prevParts || [])];
  const padLdu = 2.5; // 1.0 mm clear margin so outlines never clip at canvas edge

  const renderMesh1to1 = (cacheKey: string, partsToRender: any[]) => {
    const cached: any = oneToOneRowCache.get(cacheKey);
    if (isRenderEntryUsable(cached) && typeof cached.dataUrl === 'string' && cached.dataUrl && Number(cached.widthMm) > 0 && Number(cached.heightMm) > 0) {
      return {
        dataUrl: cached.dataUrl as string,
        canvas: cached.canvas as HTMLCanvasElement,
        widthMm: Number(cached.widthMm),
        heightMm: Number(cached.heightMm),
      };
    }
    const mesh = buildMeshBuffers([], partsToRender, {
      highlightNew: false,
      fadePrev: false,
      showArrows: false,
      starkBlackOutlines: sb,
    });
    const spanX = Math.max(4, mesh.bounds.maxX - mesh.bounds.minX);
    const spanY = Math.max(4, mesh.bounds.maxY - mesh.bounds.minY);
    const worldW = spanX + padLdu * 2;
    const worldH = spanY + padLdu * 2;
    const widthMm = worldW * 0.4;
    const heightMm = worldH * 0.4;
    const supersample = 3.0;
    let rw = Math.max(36, Math.round(widthMm * resBucket * supersample));
    let rh = Math.max(24, Math.round(heightMm * resBucket * supersample));
    const maxDim = 640;
    if (rw > maxDim || rh > maxDim) {
      const s = maxDim / Math.max(rw, rh);
      rw = Math.max(24, Math.round(rw * s));
      rh = Math.max(16, Math.round(rh * s));
    }
    const mvp = snapshotEngine.draw(mesh, rw, rh, 0, 0, 1.0, worldH / 2, {
      ...(sb ? { starkBlackOutlines: true, outlineLineWeight: outW } : {}),
      unlit,
    });
    if (!mvp) return null;
    const captured = captureOffscreenCanvas(snapshotEngine.canvas);
    if (!captured || captured.width <= 0 || captured.height <= 0) return null;
    let dataUrl = '';
    try {
      dataUrl = captured.toDataURL('image/png');
    } catch (_: any) {
      return null;
    }
    if (!dataUrl) return null;
    const entry = createCanvasRenderResult(captured, {
      dataUrl,
      widthMm,
      heightMm,
      w: captured.width,
      h: captured.height,
    });
    oneToOneRowCache.set(cacheKey, entry);
    return { dataUrl, canvas: captured, widthMm, heightMm };
  };

  for (const row of rows) {
    try {
      if (row.kind === 'part' && row.partId) {
        const pid = normId(row.partId);
        const compiled = compileEmbeddedDat(pid);
        const b = compiled?.bounds;
        const localSizeLdu: [number, number, number] | null = b
          ? [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]]
          : null;
        const rot = computePart1to1Transform(localSizeLdu, row.badge.kind);
        const colorId = typeof row.colorId === 'number' ? row.colorId : 71;
        const cacheKey = `1to1p|${epoch}|${pid}|${colorId}|${row.badge.kind}|${sb ? outW : 'std'}|${unlit ? 1 : 0}|${resBucket}`;
        const img = renderMesh1to1(cacheKey, [
          { id: '1to1_part', p: row.partId, c: colorId, x: 0, y: 0, z: 0, m: rot },
        ]);
        if (img) row.render3d = img;
      } else if (row.kind === 'coaxial' && row.callout) {
        const axlePart = allParts.find((p: any) => p.id === row.callout.axlePartId);
        const collarPart = allParts.find((p: any) => p.id === row.callout.collarPartId);
        if (axlePart && collarPart) {
          const axleBox = computeWorldBox(axlePart);
          const collarBox = computeWorldBox(collarPart);
          const axleCompiled = compileEmbeddedDat(normId(axlePart.p));
          const ab = axleCompiled?.bounds;
          const axleLocalSizeLdu: [number, number, number] | null = ab
            ? [ab.max[0] - ab.min[0], ab.max[1] - ab.min[1], ab.max[2] - ab.min[2]]
            : null;
          const xf = computeCoaxial1to1Transform(
            { ...axlePart, box: axleBox },
            { ...collarPart, box: collarBox },
            axleLocalSizeLdu,
          );
          const tAxle = applyRigidTransformToPart(axlePart, xf);
          const tCollar = applyRigidTransformToPart(collarPart, xf);
          const relSig = `${Math.round((tCollar.x - tAxle.x) * 2)}_${Math.round((tCollar.y - tAxle.y) * 2)}_${Math.round((tCollar.z - tAxle.z) * 2)}_${tCollar.m.map((v: number) => Math.round(v * 100)).join(',')}`;
          const cacheKey = `1to1c|${epoch}|${normId(axlePart.p)}:${axlePart.c}|${normId(collarPart.p)}:${collarPart.c}|${relSig}|${sb ? outW : 'std'}|${unlit ? 1 : 0}|${resBucket}`;
          const img = renderMesh1to1(cacheKey, [tAxle, tCollar]);
          if (img) row.render3d = img;
        }
      }
    } catch (_: any) {
      // Leave row.render3d unset to allow graceful fallback if WebGL is unavailable
    }
  }
  return rows;
}

function getMinifigExplodedPlanForStep(step: any) {
  const key = `${step.id}|${(step.parts || []).map((p: any) => `${p.id}:${p.p}:${p.c}`).join(',')}`;
  if (minifigExplodedPlanCache.has(key)) return minifigExplodedPlanCache.get(key);
  const plan = buildMinifigExplodedPlan(step.parts || [], (pid: any) => resolvePart(pid).name, computeWorldBox as any);
  if (minifigExplodedPlanCache.size > 48) minifigExplodedPlanCache.clear();
  minifigExplodedPlanCache.set(key, plan);
  return plan;
}

function getMinifigSequentialPlanForStep(step: any) {
  const key = `${step.id}|${(step.parts || []).map((p: any) => `${p.id}:${p.p}:${p.c}`).join(',')}`;
  if (minifigSeqPlanCache.has(key)) return minifigSeqPlanCache.get(key);
  const plan = buildMinifigSequentialPlan(step.parts || [], (pid: any) => resolvePart(pid).name, computeWorldBox as any);
  if (minifigSeqPlanCache.size > 48) minifigSeqPlanCache.clear();
  minifigSeqPlanCache.set(key, plan);
  return plan;
}

/**
 * Option 1 (Official LEGO IMG_0316): Exploded Stack Callout
 * Left white vertical box with exploded body layers + red downward arrows,
 * black horizontal arrow -> completed standing minifigure + optional handheld accessory callout(s).
 */
function renderMinifigExplodedDiagram(step: any, cam: any, w: any, h: any, theme: any, zoom = 1.0) {
  const rw = Math.max(320, Math.round(w));
  const rh = Math.max(240, Math.round(h));
  const bgHex = toHexColor(theme?.bgColor || '#ffffff', '#ffffff');
  const darkBg = isDarkHexColor(bgHex);
  const calloutStyle = resolveInlineCalloutBoxStyle(theme);
  const sb = Boolean(state.starkBlackOutlines);
  const outW = sb ? sanitizeLineWeight(state.outlineLineWeight, 'medium') : 'light';
  const unlit = state.stepLighting === 'none';
  const mfDrawOpts = sb ? { tightFit: true, starkBlackOutlines: true, outlineLineWeight: outW, unlit } : { tightFit: true, unlit };
  const cacheKey = `exp|${minifigDiagramCache.getEpoch()}|${step.id}|${(step.parts || []).length}|${Math.round(cam.az)}|${Math.round(cam.el)}|${Math.round(zoom * 100)}|${rw}x${rh}|${bgHex}|${calloutStyle.bg}|${calloutStyle.border}|${sb ? outW : 'n'}${unlit ? '|u' : ''}`;
  const cachedExp = minifigDiagramCache.get(cacheKey);
  if (isRenderEntryUsable(cachedExp)) return cachedExp;

  const plan = getMinifigExplodedPlanForStep(step);
  const comp: any = document.createElement('canvas');
  comp.width = rw;
  comp.height = rh;
  const ctx: any = comp.getContext('2d');
  if (!ctx) return { canvas: null, url: '', w: rw, h: rh, plan };

  const hasAcc = plan.accessoryCallouts.length > 0;
  const padX = Math.round(rw * 0.05);
  const padY = Math.round(rh * 0.06);

  // 1. Left vertical exploded callout box styled with active theme's callout box tokens
  const boxH = Math.round(rh - padY * 2);
  const boxW = Math.round(Math.min(rw * 0.34, Math.max(rw * 0.22, boxH * 0.42)));
  const boxX = Math.round(padX + Math.max(0, (rw * 0.4 - boxW) * 0.42));
  const boxY = padY;
  const boxRadius = Math.max(6, Math.min(14, Math.round(Math.min(boxW, boxH) * 0.08)));

  ctx.save();
  ctx.shadowColor = calloutStyle.shadowColor;
  ctx.shadowBlur = Math.max(4, rh * 0.014);
  ctx.shadowOffsetY = Math.max(1, rh * 0.004);
  drawMinifigRoundedRect(ctx, boxX, boxY, boxW, boxH, boxRadius);
  ctx.fillStyle = calloutStyle.bg;
  ctx.fill();
  ctx.restore();

  drawMinifigRoundedRect(ctx, boxX + 0.5, boxY + 0.5, boxW - 1, boxH - 1, boxRadius);
  ctx.strokeStyle = calloutStyle.border;
  ctx.lineWidth = Math.max(1.5, Math.min(2.4, rh * 0.004));
  ctx.stroke();

  // Render exploded body stack inside the themed callout box
  const innerPadX = Math.round(boxW * 0.08);
  const innerPadY = Math.round(boxH * 0.045);
  const stackW = Math.max(48, boxW - innerPadX * 2);
  const stackH = Math.max(80, boxH - innerPadY * 2);
  const stackMesh = buildMeshBuffers([], plan.stackParts, {
    highlightNew: false,
    fadePrev: false,
    showArrows: false,
    accent: theme?.accent || '#1a73e8',
    partOffsets: plan.stackOffsets,
    starkBlackOutlines: sb,
  });
  const stackMvp = drawSupersampledMeshToCtx(
    ctx,
    stackMesh,
    boxX + innerPadX,
    boxY + innerPadY,
    stackW,
    stackH,
    cam.az,
    cam.el,
    Math.max(0.82, Math.min(1.18, zoom)),
    0,
    mfDrawOpts,
    1.5,
  );

  // Crisp crimson-red vertical downward arrows between exploded body layers
  const redLineW = Math.max(1.8, Math.min(3.2, rh * 0.0048));
  drawProjectedMinifigArrows(
    ctx,
    plan.stackArrows,
    stackMvp,
    boxX + innerPadX,
    boxY + innerPadY,
    stackW,
    stackH,
    calloutStyle.arrowPalette,
    redLineW,
    calloutStyle.arrowHalo,
  );

  // 2. Right region: Completed standing minifigure (with headroom above if accessories exist)
  const connGap = Math.round(Math.max(42, rw * 0.11));
  const figAreaX = boxX + boxW + connGap;
  const figAreaW = Math.max(96, rw - figAreaX - padX);
  const figTopOffset = hasAcc ? Math.round(rh * 0.28) : Math.round(rh * 0.16);
  const figAreaH = Math.max(110, rh - figTopOffset - padY);
  const figAreaY = figTopOffset;

  const figMesh = buildMeshBuffers([], plan.assembledParts, {
    highlightNew: false,
    fadePrev: false,
    showArrows: false,
    accent: theme?.accent || '#1a73e8',
    starkBlackOutlines: sb,
  });
  const figMvp = drawSupersampledMeshToCtx(
    ctx,
    figMesh,
    figAreaX,
    figAreaY,
    figAreaW,
    figAreaH,
    cam.az,
    cam.el,
    Math.max(0.75, Math.min(1.25, zoom)),
    0,
    mfDrawOpts,
    1.5,
  );

  // 3. Horizontal connector arrow from lower-right edge of callout box to the standing figure's legs
  const bodyBox = plan.decomposed.bodyBox;
  const legsTargetY = bodyBox.min[1] + (bodyBox.max[1] - bodyBox.min[1]) * 0.18;
  const figLeftLegPt = figMvp
    ? projectWorldToCanvasPt([bodyBox.min[0] - 3, legsTargetY, bodyBox.center[2]], figMvp, figAreaX, figAreaY, figAreaW, figAreaH)
    : [figAreaX + figAreaW * 0.3, boxY + boxH * 0.84];
  const arrowY = Math.max(boxY + boxH * 0.62, Math.min(boxY + boxH * 0.91, figLeftLegPt[1]));
  const arrowEndX = Math.max(boxX + boxW + 26, Math.min(figAreaX + figAreaW * 0.42, figLeftLegPt[0] - 8));
  drawVectorArrow2D(ctx, boxX + boxW + 1, arrowY, arrowEndX, arrowY, {
    color: darkBg ? '#f8fafc' : '#1f2937',
    lineWidth: Math.max(2.0, rh * 0.0046),
    headLen: Math.max(9, rh * 0.022),
    headHalfW: Math.max(4.5, rh * 0.0105),
    haloColor: darkBg ? 'rgba(15,23,42,0.75)' : 'rgba(255,255,255,0.65)',
    haloWidth: 2.4,
  });

  // 4. Optional handheld accessory callout box(es) above the minifigure's hand(s)
  if (hasAcc && figMvp) {
    const shownAcc = plan.accessoryCallouts.slice(0, 2);
    const placedBoxes: any[] = [];
    for (let ai = 0; ai < shownAcc.length; ai++) {
      const acc = shownAcc[ai];
      const accCenterPt = projectWorldToCanvasPt(acc.box.center, figMvp, figAreaX, figAreaY, figAreaW, figAreaH);
      const accTopPt = projectWorldToCanvasPt(
        [acc.box.center[0], acc.box.max[1], acc.box.center[2]],
        figMvp,
        figAreaX,
        figAreaY,
        figAreaW,
        figAreaH,
      );

      const accBoxW = Math.round(Math.max(58, Math.min(rw * 0.16, rh * (acc.isMultiPart ? 0.18 : 0.21))));
      const accBoxH = Math.round(Math.max(46, Math.min(rh * (acc.isMultiPart ? 0.27 : 0.18), accTopPt[1] - padY - 26)));

      // Position cleanly above the accessory's X coordinate, avoiding the vertical stack box and other accessory boxes
      let ax = Math.round(accCenterPt[0] - accBoxW / 2);
      const minAx = boxX + boxW + 16;
      const maxAx = rw - padX - accBoxW;
      ax = Math.max(minAx, Math.min(maxAx, ax));
      for (const prevB of placedBoxes) {
        if (Math.abs(ax - prevB.x) < accBoxW + 10) {
          ax = Math.min(maxAx, prevB.x + prevB.w + 10);
        }
      }
      const ay = Math.round(Math.max(padY, Math.min(accTopPt[1] - accBoxH - 26, figAreaY - accBoxH * 0.35)));
      placedBoxes.push({ x: ax, y: ay, w: accBoxW, h: accBoxH });

      const accRadius = Math.max(5, Math.min(12, Math.round(Math.min(accBoxW, accBoxH) * 0.14)));
      ctx.save();
      ctx.shadowColor = calloutStyle.shadowColor;
      ctx.shadowBlur = Math.max(3, rh * 0.01);
      drawMinifigRoundedRect(ctx, ax, ay, accBoxW, accBoxH, accRadius);
      ctx.fillStyle = calloutStyle.bg;
      ctx.fill();
      ctx.restore();
      drawMinifigRoundedRect(ctx, ax + 0.5, ay + 0.5, accBoxW - 1, accBoxH - 1, accRadius);
      ctx.strokeStyle = calloutStyle.border;
      ctx.lineWidth = Math.max(1.5, rh * 0.0036);
      ctx.stroke();

      const aPad = Math.max(5, Math.round(Math.min(accBoxW, accBoxH) * 0.12));
      const aInnerW = Math.max(28, accBoxW - aPad * 2);
      const aInnerH = Math.max(28, accBoxH - aPad * 2);
      // Front-facing preview (primary part un-rotated to face the camera) so the piece is
      // recognizable; the assembled figure on the right keeps its exact posed rotation.
      const accDisplay = acc.display || acc;
      const accMesh = buildMeshBuffers([], accDisplay.parts, {
        highlightNew: false,
        fadePrev: false,
        showArrows: false,
        accent: theme?.accent || '#1a73e8',
        partOffsets: acc.isMultiPart ? accDisplay.subassemblyOffsets : {},
        starkBlackOutlines: sb,
      });
      const accMvp = drawSupersampledMeshToCtx(
        ctx,
        accMesh,
        ax + aPad,
        ay + aPad,
        aInnerW,
        aInnerH,
        cam.az,
        cam.el,
        1.0,
        0,
        mfDrawOpts,
        2.0,
      );

      if (acc.isMultiPart && accDisplay.subassemblyArrows.length > 0) {
        drawProjectedMinifigArrows(
          ctx,
          accDisplay.subassemblyArrows.map((a: any) => ({ ...a, color: 'red' })),
          accMvp,
          ax + aPad,
          ay + aPad,
          aInnerW,
          aInnerH,
          calloutStyle.arrowPalette,
          Math.max(1.5, rh * 0.0036),
          calloutStyle.arrowHalo,
        );
      }

      // Crisp haloed downward pointer arrow straight to the accessory in the minifigure's hand
      const ptrStartX = Math.max(ax + 8, Math.min(ax + accBoxW - 8, accCenterPt[0]));
      const ptrStartY = ay + accBoxH + 1;
      const ptrEndX = accCenterPt[0];
      const ptrEndY = Math.max(ptrStartY + 14, accTopPt[1] - 3);
      drawVectorArrow2D(ctx, ptrStartX, ptrStartY, ptrEndX, ptrEndY, {
        color: darkBg ? '#f8fafc' : '#1f2937',
        lineWidth: Math.max(1.8, rh * 0.0038),
        headLen: Math.max(8, rh * 0.019),
        headHalfW: Math.max(4, rh * 0.009),
        haloColor: darkBg ? 'rgba(15,23,42,0.82)' : 'rgba(255,255,255,0.92)',
        haloWidth: 2.8,
      });
    }
  }

  const out = createCanvasRenderResult(comp, { w: rw, h: rh, plan });
  if (stackMvp || figMvp) minifigDiagramCache.set(cacheKey, out);
  return out;
}

/**
 * Option 2 (Official LEGO IMG_0315): Sequential Step-by-Step Minifigure Assembly
 * Renders one numbered sub-step (1, 2, 3...) at a shared foot baseline & physical scale,
 * with cyan-blue assembly arrows, warm peach multi-part accessory subassembly pill,
 * and final radial starburst + outline stars celebration!
 */
function renderMinifigSequentialStage(step: any, stage: any, plan: any, cam: any, w: any, h: any, theme: any, zoom = 1.0) {
  const rw = Math.max(200, Math.round(w));
  const rh = Math.max(240, Math.round(h));
  const bgHex = toHexColor(theme?.bgColor || '#ffffff', '#ffffff');
  const darkBg = isDarkHexColor(bgHex);
  const calloutStyle = resolveInlineCalloutBoxStyle(theme);
  const textColor = theme?.text || (darkBg ? '#f8fafc' : '#1f2937');
  const sb = Boolean(state.starkBlackOutlines);
  const outW = sb ? sanitizeLineWeight(state.outlineLineWeight, 'medium') : 'light';
  const unlit = state.stepLighting === 'none';
  const cacheKey = `seq|${minifigDiagramCache.getEpoch()}|${step.id}|s${stage.stepNumber}|${(step.parts || []).length}|${Math.round(cam.az)}|${Math.round(cam.el)}|${Math.round(zoom * 100)}|${rw}x${rh}|${bgHex}|${calloutStyle.bg}|${calloutStyle.border}|${textColor}|${sb ? outW : 'n'}${unlit ? '|u' : ''}`;
  const cachedSeq = minifigDiagramCache.get(cacheKey);
  if (isRenderEntryUsable(cachedSeq)) return cachedSeq;

  const comp: any = document.createElement('canvas');
  comp.width = rw;
  comp.height = rh;
  const ctx: any = comp.getContext('2d');
  if (!ctx) return { canvas: null, url: '', w: rw, h: rh };

  const numColW = Math.round(rw * 0.14);
  const rightPad = Math.round(rw * 0.04);
  const topPad = Math.round(rh * 0.04);
  const botPad = Math.round(rh * 0.05);
  const figX = numColW;
  const figY = topPad;
  const figW = Math.max(96, rw - numColW - rightPad);
  const figH = Math.max(120, rh - topPad - botPad);

  const stageMesh = buildMeshBuffers(stage.baseParts, stage.addedParts, {
    highlightNew: false,
    fadePrev: false,
    showArrows: false,
    arrowColor: state.arrowColor,
    arrowFallbackColor: state.arrowFallbackColor,
    accent: theme?.accent || '#1a73e8',
    partOffsets: stage.partOffsets || {},
    starkBlackOutlines: sb,
  });
  const stageFactor = computeSubrenderSupersampleFactor(figW, figH, 1.5);
  const stageSs = clampRenderDimensions(
    Math.round(figW * stageFactor),
    Math.round(figH * stageFactor),
    Math.min(snapshotEngine.maxDim || 2048, 2200),
    3_600_000,
    Math.max(96, Math.min(figW, figH)),
  );
  const arrowDrawOpts = {
    arrowStyle: state.arrowStyle,
    arrowOutlines: state.arrowOutlines,
    arrowLighting: state.arrowLighting,
  };
  const stageMvp = snapshotEngine.draw(
    stageMesh,
    stageSs.width,
    stageSs.height,
    cam.az,
    cam.el,
    Math.max(0.65, Math.min(1.6, zoom)),
    plan.sharedHalfH,
    sb ? { fixedCenter: plan.sharedCenter, starkBlackOutlines: true, outlineLineWeight: outW, unlit, ...arrowDrawOpts } : { fixedCenter: plan.sharedCenter, unlit, ...arrowDrawOpts },
  );

  // 1. Celebratory starburst behind completed minifigure on the final sub-step (IMG_0315 Step 6!)
  if (stage.isCelebration && stageMvp) {
    const bodyBox = plan.decomposed.bodyBox;
    const centerPt = projectWorldToCanvasPt(bodyBox.center, stageMvp, figX, figY, figW, figH);
    const topPt = projectWorldToCanvasPt([bodyBox.center[0], bodyBox.max[1], bodyBox.center[2]], stageMvp, figX, figY, figW, figH);
    const botPt = projectWorldToCanvasPt([bodyBox.center[0], bodyBox.min[1], bodyBox.center[2]], stageMvp, figX, figY, figW, figH);
    const figVisualH = Math.max(80, Math.abs(botPt[1] - topPt[1]));
    drawMinifigCelebrationStarburst(ctx, centerPt[0], centerPt[1], figVisualH * 0.78, theme);
  }

  // 2. Composite crisp supersampled WebGL minifigure stage
  if (stageMvp && snapshotEngine.canvas.width > 0 && snapshotEngine.canvas.height > 0) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(snapshotEngine.canvas, 0, 0, snapshotEngine.canvas.width, snapshotEngine.canvas.height, figX, figY, figW, figH);
  }

  // 3. Crisp official LEGO cyan-blue assembly arrows
  const blueColor = darkBg ? '#38bdf8' : '#0088ce';
  const blueLineW = Math.max(2.0, Math.min(3.4, rh * 0.0056));
  drawProjectedMinifigArrows(
    ctx,
    stage.arrows,
    stageMvp,
    figX,
    figY,
    figW,
    figH,
    { blue: blueColor, red: '#d92626', dark: darkBg ? '#f8fafc' : '#1f2937' },
    blueLineW,
    darkBg ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.68)',
  );

  // 4. Multi-part accessory subassembly callout box styled with active theme's callout box tokens
  if (stage.accessoryPill && stageMvp) {
    const acc = stage.accessoryPill;
    const accTopPt = projectWorldToCanvasPt(
      [acc.box.center[0], acc.box.max[1], acc.box.center[2]],
      stageMvp,
      figX,
      figY,
      figW,
      figH,
    );
    // Pill shows the front-facing preview; the figure keeps the posed accessory
    const accDisplay = acc.display || acc;
    const accSpanX = accDisplay.box.max[0] - accDisplay.box.min[0];
    const accSpanY = accDisplay.box.max[1] - accDisplay.box.min[1];
    const isTallAcc = accSpanY >= accSpanX * 0.8;

    const pillW = Math.round(
      isTallAcc
        ? Math.max(46, Math.min(rw * 0.25, rh * 0.145))
        : Math.max(72, Math.min(rw * 0.42, rh * 0.26)),
    );
    const maxAvailH = Math.max(72, accTopPt[1] - topPad - 28);
    const pillH = Math.round(
      isTallAcc
        ? Math.max(76, Math.min(maxAvailH, rh * 0.36))
        : Math.max(52, Math.min(maxAvailH, rh * 0.22)),
    );
    const pillX = Math.round(Math.max(numColW + 4, Math.min(rw - rightPad - pillW, accTopPt[0] - pillW / 2)));
    const pillY = Math.round(Math.max(topPad + 2, accTopPt[1] - pillH - 28));
    const pillRadius = Math.min(14, pillW * 0.28);

    ctx.save();
    ctx.shadowColor = calloutStyle.shadowColor;
    ctx.shadowBlur = Math.max(3, rh * 0.01);
    drawMinifigRoundedRect(ctx, pillX, pillY, pillW, pillH, pillRadius);
    ctx.fillStyle = calloutStyle.bg;
    ctx.fill();
    ctx.restore();

    drawMinifigRoundedRect(ctx, pillX + 0.5, pillY + 0.5, pillW - 1, pillH - 1, pillRadius);
    ctx.strokeStyle = calloutStyle.border;
    ctx.lineWidth = Math.max(1.5, rh * 0.004);
    ctx.stroke();

    const pPadX = Math.max(5, Math.round(pillW * 0.14));
    const pPadY = Math.max(6, Math.round(pillH * 0.08));
    const pInnerW = Math.max(24, pillW - pPadX * 2);
    const pInnerH = Math.max(36, pillH - pPadY * 2);
    const pillMesh = buildMeshBuffers([], accDisplay.parts, {
      highlightNew: false,
      fadePrev: false,
      showArrows: false,
      accent: theme?.accent || '#1a73e8',
      partOffsets: accDisplay.subassemblyOffsets || {},
      starkBlackOutlines: sb,
    });
    const pillMvp = drawSupersampledMeshToCtx(
      ctx,
      pillMesh,
      pillX + pPadX,
      pillY + pPadY,
      pInnerW,
      pInnerH,
      cam.az,
      cam.el,
      1.0,
      0,
      sb ? { tightFit: true, starkBlackOutlines: true, outlineLineWeight: outW, unlit } : { tightFit: true, unlit },
      2.0,
    );

    // Blue downward arrow inside the callout box (blade -> hilt)
    drawProjectedMinifigArrows(
      ctx,
      accDisplay.subassemblyArrows,
      pillMvp,
      pillX + pPadX,
      pillY + pPadY,
      pInnerW,
      pInnerH,
      calloutStyle.arrowPalette,
      Math.max(1.8, rh * 0.0044),
      calloutStyle.arrowHalo,
    );

    // Crisp black downward arrow from peach pill straight down to the accessory in the minifigure's hand
    const ptrX = Math.max(pillX + 10, Math.min(pillX + pillW - 10, accTopPt[0]));
    const ptrY0 = pillY + pillH + 1;
    const ptrY1 = Math.max(ptrY0 + 14, accTopPt[1] - 4);
    drawVectorArrow2D(ctx, ptrX, ptrY0, accTopPt[0], ptrY1, {
      color: darkBg ? '#f8fafc' : '#1f2937',
      lineWidth: Math.max(1.9, rh * 0.0044),
      headLen: Math.max(9, rh * 0.022),
      headHalfW: Math.max(4.4, rh * 0.01),
      haloColor: darkBg ? 'rgba(15,23,42,0.7)' : 'rgba(255,255,255,0.6)',
      haloWidth: 2.0,
    });
  }

  // 5. Crisp official LEGO sequential step number (1, 2, 3...) positioned to the left of the minifigure
  const bodyBox = plan.decomposed.bodyBox;
  const torsoLevelPt = stageMvp
    ? projectWorldToCanvasPt([bodyBox.min[0], bodyBox.min[1] + (bodyBox.max[1] - bodyBox.min[1]) * 0.56, bodyBox.center[2]], stageMvp, figX, figY, figW, figH)
    : [figX, figY + figH * 0.65];
  const fontSize = Math.round(Math.max(18, Math.min(34, rh * 0.072, rw * 0.11)));
  ctx.save();
  ctx.fillStyle = textColor;
  ctx.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const numX = Math.max(4, Math.round(rw * 0.035));
  const numY = Math.max(fontSize, Math.min(rh - fontSize, Math.round(torsoLevelPt[1])));
  ctx.fillText(String(stage.stepNumber), numX, numY);
  ctx.restore();

  const out = createCanvasRenderResult(comp, { w: rw, h: rh });
  minifigDiagramCache.set(cacheKey, out);
  return out;
}

// =========================================================================
// 3. STUDIO .io PARSER WITH PRE-ASSEMBLED MINIFIGURE FUSION + ZERO-FLOATING STEP GENERATOR
// =========================================================================
const {
  cleanSubName,
  readZipEntryBytes,
  readZipEntryText,
  bytesToBase64,
  extractIoArchive,
  parseImportedModel, computeWorldBox,
  computeWorldSubBoxes,
  prepareSubdivisionData,
  getActivePageLayoutAspect,
  optimizeManualStepCameras,
  assignAutoPlacementOffsets,
  buildManualFromParsed,
  buildSyntheticParsedFromModel,
  regenerateModelStepsSubset,
} = createModelParser({
  clearMinifigDiagramCaches,
  compileEmbeddedDat,
  compositePartDefs,
  computePageFrameDimensions: () => computePageFrameDimensions(),
  embeddedDatCompiled,
  embeddedDatRaw,
  embeddedDatTitles,
  movedToAliases,
  overviewThumbCache,
  pliThumbCache,
  resolvePart,
  get state() { return state; },
  get submodelThumbCache() { return submodelThumbCache; },
  userLibRaw,
});

// =========================================================================
// 4. APPLICATION STATE, UNDO/REDO STACK & PAGINATION
// =========================================================================
function applyAppAppearance(mode: 'system' | 'light' | 'dark') {
  const root = document.documentElement;
  if (!root) return;
  if (mode === 'light' || mode === 'dark') {
    root.setAttribute('data-appearance', mode);
  } else {
    root.removeAttribute('data-appearance');
  }
}

function applyAppLanguage(lang: AppLanguageCode): Promise<AppLanguageCode> {
  const guideBase = getGuideUrlForLanguage(lang);
  const guideLink = document.getElementById('menuUserGuideLink') as HTMLAnchorElement | null;
  if (guideLink) {
    guideLink.href = guideBase;
  }
  const navHelpGuideLink = document.getElementById('navHelpFullGuideLink') as HTMLAnchorElement | null;
  if (navHelpGuideLink) {
    navHelpGuideLink.href = `${guideBase}getting-started/navigating-pages.html`;
  }
  return setAppLanguage(lang);
}

let appSettings = loadAppSettings();
applyAppAppearance(appSettings.appearance);
startDomTranslationObserver();
void applyAppLanguage(appSettings.language);
const initialWordlessDefaults = getWordlessSurfaceDefaults(DEFAULT_WORDLESS_MODE);
const state: any = {
  model: null,
  themeId: 'blue',
  paperFormat: detectDefaultPaperFormat(),   // screen | letter | a4 | square | custom
  orientation: 'landscape',// landscape | portrait
  customWidth: 10,         // stored in customUnit
  customHeight: 8,
  customUnit: appSettings.measurementUnit, // 'in' | 'cm'
  density: 'balanced',     // compact | balanced | spacious
  layout: 'auto',          // legacy mirror ('auto' | '1-up' | '2-up' | '4-up' | 'custom')
  layoutConfig: createDefaultPageLayoutSpec(),
  layoutGroups: [],        // editable StepLayoutGroup[] for per-range layouts & styles
  detectDuplicates: true,  // auto-detect explicit + geometric duplicate submodels
  autoPlacementArrows: true,
  skipColorCamoOffsetsWhenFaded: true,
  arrowColor: DEFAULT_ARROW_COLOR,
  arrowFallbackColor: '#16a34a',
  arrowStyle: 'flat',
  arrowOutlines: false,
  arrowLighting: false,
  highlightNew: false,
  highlightColor: '#ff2d55',
  highlightLineWeight: 'medium',
  fadePrev: false,
  fadeOpacity: 1.0,
  stepLighting: 'none',
  highQualityStepRender: false,
  starkBlackOutlines: true,
  outlineLineWeight: 'medium',
  showRotCues: true,
  showSizeGuides: true,
  proportionalPli: true,
  pliScale: 1.0,
  showAttachmentStarburst: false,
  minifigStyle: 'exploded', // 'exploded' (IMG_0316) | 'sequential' (IMG_0315) | 'classic'
  minifigPlacement: 'section_start', // 'beginning' | 'section_start' | 'before_placement'
  showMinifig1to1: false,
  stepBorderStyle: 'lines', // 'lines' (LEGO-style dividers) | 'boxes' | 'none'
  showStepBorders: false,
  showPageTitle: true,
  showProgressBar: true,
  progressBarSpan: 'page', // 'page' | 'spread' (continuous across facing even/odd pages for printing)
  stepNumWeight: 800,
  wordlessMode: DEFAULT_WORDLESS_MODE, // LEGO-style icon/number-only instructions (no translation needed)
  bomShowTextFields: initialWordlessDefaults.bomShowTextFields,
  pageNumberFormat: initialWordlessDefaults.pageNumberFormat, // 'number' | 'page_n' | 'n_of_total' | 'none'
  pageNumberPosition: DEFAULT_PAGE_NUMBER_POSITION, // 'right' | 'outside'
  ...createDefaultExtraPagesConfig(),
  overrides: {},           // keyed by stepId: { pin, side, corner, az, el, modelScale, pliPos:{x,y}, calloutPos:{x,y}, calloutDir, calloutAsPages, minifigStyle, partOffsets:{ [partId]: {x,y,z,tilt,arrow} } }
  stepInserts: {},         // keyed by stepId: [ { id, kind:'text'|'image', text, src, corner, x, y, scale } ]
  pageInserts: {},         // legacy page-keyed inserts (auto-migrated to stepInserts on load)
  dividerAfter: {},        // keyed by pageId: { title, note }
  coverMeta: createDefaultCoverMeta({ showText: initialWordlessDefaults.coverShowText }),
  completeMeta: { ...createDefaultCompleteMeta(), showText: initialWordlessDefaults.completeShowText },
  backMeta:  createDefaultBackMeta(),
  bomConfig: createDefaultBomConfig(),
  pages: [],
  pageIdx: 0,
  manualBags: { bags: [], bagStartByStepId: new Map(), bagByStepId: new Map(), hasExplicitMarkers: false },
  pageSizeWarning: null,   // PageSizeWarningSummary from analyzePageSizeFit()
  lastStepMetrics: [],     // SmartAutoStepMetric[] from latest rebuildPages() pass
  stepFramingMeta: new Map<any, any>(), // stepId -> { readableTarget, pliObstacle, canOverlayPli }
  mode: 'pan',             // pan | parts | camera | step | page
  stepSubTab: 'camera',    // camera | layout | notes
  selectionKind: 'none',   // none | step | parts | partsBox | note | hero
  cameraSnapEnabled: true, // snap 3D orbit to Top, Bottom, and 90° isometric corners
  selectedInsertId: null,  // selected step insert (note/image) id when selectionKind === 'note'
  contextMenuOpen: false,  // whether top-right ⋯ overflow dropdown is open
  cameraMobileExpanded: false,
  selectedStepId: null,
  selectedPartIds: new Set<any>(),
  selectedArrangeEl: null, // legacy / optional dragged element state
  zoom: 1,
  panX: 0,
  panY: 0,
  pendingImport: null,
  undoStack: [],
  redoStack: [],
  debugLog: createEmptyDebugReportLog(),
};

function shouldSkipColorCamoOffsets(opts = state) {
  return Boolean(
    opts?.fadePrev &&
    Number(opts?.fadeOpacity ?? 1) < 0.99 &&
    opts?.skipColorCamoOffsetsWhenFaded !== false,
  );
}

function getBaseDefaultPartOffsets(step: any) {
  const rawAuto = state.autoPlacementArrows !== false ? (step?.autoPartOffsets || null) : null;
  const auto = filterAutoPartOffsets(rawAuto, shouldSkipColorCamoOffsets(state));
  const def = step?.defaultPartOffsets || null;
  const hasAuto = Boolean(auto && Object.keys(auto).length > 0);
  const hasDef = Boolean(def && Object.keys(def).length > 0);
  if (!hasAuto && !hasDef && state.autoPlacementArrows !== false && step && !step.isStandaloneFigure && !step.isMinifigPoseStep && !step.attachedSubmodel && !step.subassembly && Array.isArray(step.parts) && step.parts.length >= 2 && step.parts.length <= 4) {
    const stackPlan = detectVerticalStackColumn(step.parts.map((p: any) => ({ id: p.id, box: computeWorldBox(p) })));
    if (stackPlan && stackPlan.orderedPartIds.length >= 2) {
      const out: any = {};
      for (let i = 1; i < stackPlan.orderedPartIds.length; i++) {
        out[stackPlan.orderedPartIds[i]] = {
          x: 0,
          y: i * stackPlan.layerGapLdu,
          z: 0,
          tilt: 0,
          arrow: i === stackPlan.orderedPartIds.length - 1,
        };
      }
      return out;
    }
  }
  if (!hasAuto && !hasDef) return null;
  if (!hasAuto) return def;
  if (!hasDef) return auto;
  return { ...auto, ...def };
}

function getEffectivePartOffsets(step: any, ov: any) {
  const base = getBaseDefaultPartOffsets(step);
  const manual = ov?.partOffsets || null;
  if (!base && !manual) return {};
  if (!base) return manual;
  if (!manual) return base;
  return { ...base, ...manual };
}

// Customizable keyboard shortcuts state (persisted in localStorage)
const isMacShortcutsPlatform = detectMacPlatform();
let shortcutOverrides = loadShortcutOverridesFromStorage();
const shortcutUiState = {
  query: '',
  recordingActionId: null,
  pendingConflict: null,
  validationMsg: null,
};

let sideMenuState = {
  ...createInitialSideMenuState(),
  desktopExpanded: resolveInitialDesktopSideMenuExpanded(appSettings),
};
function getSideMenuLayout() {
  const diags = Array.isArray(state.diagnostics) ? state.diagnostics : [];
  const seen = state.seenDiagnosticKeys instanceof Set ? state.seenDiagnosticKeys : new Set<any>();
  const badgeCount = getMenuIconErrorBadgeCount(diags, seen);
  return computeSideMenuLayout({
    state: sideMenuState,
    viewportWidth: window.innerWidth,
    hasModel: Boolean(state.model),
    errorBadgeCount: badgeCount,
  });
}
let contextMenuState = createInitialContextMenuState();
function getContextMenuHasOptions(pageOverride: any = null) {
  if (!state.model) return false;
  const targetPage = pageOverride || (Array.isArray(state.pages) ? state.pages[state.pageIdx] : null);
  if (!targetPage) return false;
  if (targetPage.kind !== 'steps') {
    return hasContextOverflowMenuOptions({ page: targetPage });
  }
  return hasContextOverflowMenuOptions({
    page: targetPage,
    selectionKind: state.selectionKind,
    canInsertDivider: canInsertDividerAfterPage(targetPage, state.dividerAfter),
    hasDividerAfter: Boolean(targetPage.id && state.dividerAfter[targetPage.id]),
    breakCount: countStepPageBreaks(state.model?.chapters, state.overrides),
    bagBreakCount: countStepBagBreaks(state.model?.chapters, state.overrides),
  });
}
function getContextMenuLayout(pageOverride: any = null) {
  return computeContextMenuLayout({
    state: contextMenuState,
    viewportWidth: window.innerWidth,
    hasModel: Boolean(state.model),
    hasOptions: getContextMenuHasOptions(pageOverride),
  });
}
function getWorkspaceViewportSize() {
  const symInset = Math.max(
    getSideMenuLayout().workspaceLeftInsetPx,
    getContextMenuLayout().workspaceRightInsetPx,
  );
  return computeWorkspaceViewportSize(window.innerWidth, window.innerHeight, {
    workspaceLeftInsetPx: symInset,
    workspaceRightInsetPx: symInset,
  });
}

// Keep hit-test projection metadata for active rendered step slots
let currentSlotRenderInfo = new Map<any, any>();

function getEffectiveBomConfig() {
  return resolveEffectiveBomConfig(normalizeBomConfig(state.bomConfig), Boolean(state.bomShowTextFields));
}

const importWizardState = {
  active: false,
  subpage: null, // null | 'slicing' | 'style' | 'pageSetup'
  parsed: null,
  prep: null,
  assessment: null,
  proposals: [],
  importMode: 'auto', // 'auto' | 'keep'
  stepGenMethod: 'auto',
  stepGenPacing: 'standard',
  selectedId: 'none',
  activeProposal: null,
  skipAutoFetch: false,
  snapshot: null,
  subpageSnapshot: null,
};

function applyWordlessMode(enabled: any, { pushHistory = true, render = true }: any = {}) {
  const next = Boolean(enabled);
  if (pushHistory && state.model && !importWizardState.active) pushUndo();
  const defs = getWordlessSurfaceDefaults(next);
  state.wordlessMode = next;
  state.coverMeta = { ...normalizeCoverMeta(state.coverMeta, defs.coverShowText), showText: defs.coverShowText };
  state.completeMeta = { ...state.completeMeta, showText: defs.completeShowText };
  state.bomShowTextFields = defs.bomShowTextFields;
  state.pageNumberFormat = resolvePageNumberFormatForMode(state.pageNumberFormat, next);
  overviewThumbCache.bumpEpoch();
  if (render) {
    if (importWizardState.active) {
      syncMenuControls();
    } else {
      renderAll();
    }
  }
}

function captureHistorySnap() {
  return JSON.stringify({
    chapters: state.model.chapters,
    overrides: state.overrides,
    stepInserts: state.stepInserts,
    pageInserts: state.pageInserts,
    dividerAfter: state.dividerAfter,
    coverMeta: state.coverMeta,
    completeMeta: state.completeMeta,
    backMeta: state.backMeta,
    wordlessMode: state.wordlessMode,
    bomShowTextFields: state.bomShowTextFields,
    pageNumberFormat: state.pageNumberFormat,
    pageNumberPosition: state.pageNumberPosition,
    ...pickExtraPagesConfig(state),
    layoutConfig: state.layoutConfig,
    layoutGroups: state.layoutGroups,
    minifigPlacement: state.minifigPlacement,
  });
}

function pushUndo() {
  if (!state.model || importWizardState.active) return;
  const snap = captureHistorySnap();
  state.undoStack.push(snap);
  if (state.undoStack.length > 35) state.undoStack.shift();
  state.redoStack = [];
}

function applyHistorySnap(json: any) {
  const s = JSON.parse(json);
  state.model.chapters = s.chapters;
  state.overrides = s.overrides;
  state.stepInserts = s.stepInserts || {};
  state.pageInserts = s.pageInserts || {};
  state.dividerAfter = s.dividerAfter;
  if (s.minifigPlacement !== undefined) state.minifigPlacement = normalizeMinifigPlacementMode(s.minifigPlacement);
  if (typeof s.wordlessMode === 'boolean') state.wordlessMode = s.wordlessMode;
  if (typeof s.bomShowTextFields === 'boolean') state.bomShowTextFields = s.bomShowTextFields;
  if (s.pageNumberFormat) state.pageNumberFormat = s.pageNumberFormat;
  if (s.pageNumberPosition !== undefined) state.pageNumberPosition = normalizePageNumberPosition(s.pageNumberPosition);
  if (hasAnyExtraPagesFlag(s)) {
    applyExtraPagesConfig(state, s);
  }
  state.coverMeta = normalizeCoverMeta(s.coverMeta, !state.wordlessMode);
  if (s.completeMeta) state.completeMeta = normalizeCompleteMeta(s.completeMeta);
  state.backMeta = normalizeBackMeta(s.backMeta);
  if (s.layoutConfig) state.layoutConfig = normalizePageLayoutSpec(s.layoutConfig);
  if (Array.isArray(s.layoutGroups)) state.layoutGroups = normalizeLayoutGroups(s.layoutGroups);
  state.selectedPartIds.clear();
  overviewThumbCache.bumpEpoch();
  renderAll();
  const ovModal: any = document.getElementById('overviewModal');
  if (ovModal && !ovModal.classList.contains('hidden')) {
    renderOverviewModal();
  }
}

let lastDebugDiffSnap: DebugStateSnapshot | null = null;
let debugDiffTimer: any = null;

function syncDebugDiffBaseline() {
  clearTimeout(debugDiffTimer);
  debugDiffTimer = null;
  if (!state.model) {
    lastDebugDiffSnap = null;
    return;
  }
  const theme = getActiveTheme();
  lastDebugDiffSnap = captureDebugStateSnapshot({ state, themeName: theme?.name });
}

function flushDebugModificationCheck() {
  clearTimeout(debugDiffTimer);
  debugDiffTimer = null;
  if (!state.model || importWizardState.active) return;
  const theme = getActiveTheme();
  const nextSnap = captureDebugStateSnapshot({ state, themeName: theme?.name });
  if (!lastDebugDiffSnap) {
    lastDebugDiffSnap = nextSnap;
    return;
  }
  const diffs = diffDebugStateSnapshots(lastDebugDiffSnap, nextSnap);
  lastDebugDiffSnap = nextSnap;
  if (diffs.length > 0) {
    for (const d of diffs) {
      state.debugLog = appendDebugReportEntry(state.debugLog, d);
    }
    if (typeof persistInternalBiwProject === 'function') {
      persistInternalBiwProject(false);
    }
  }
}

function scheduleDebugModificationCheck() {
  if (!state.model || importWizardState.active) return;
  clearTimeout(debugDiffTimer);
  debugDiffTimer = setTimeout(() => {
    debugDiffTimer = null;
    flushDebugModificationCheck();
  }, 400);
}

function recordDebugEvent(entryInput: any, opts: { syncBaseline?: boolean; flushPending?: boolean } = {}) {
  if (opts.flushPending) {
    flushDebugModificationCheck();
  }
  state.debugLog = appendDebugReportEntry(state.debugLog, entryInput);
  if (opts.syncBaseline) {
    syncDebugDiffBaseline();
  }
}

let cachedHighEntropyUaData: any = null;
try {
  const navAny: any = typeof navigator !== 'undefined' ? navigator : null;
  if (navAny?.userAgentData && typeof navAny.userAgentData.getHighEntropyValues === 'function') {
    navAny.userAgentData
      .getHighEntropyValues(['model', 'platformVersion', 'fullVersionList'])
      .then((vals: any) => {
        if (vals && typeof vals === 'object') cachedHighEntropyUaData = vals;
      })
      .catch(() => {});
  }
} catch (_: any) {}

function collectCurrentDebugEnvironment() {
  const navAny: any = typeof navigator !== 'undefined' ? navigator : null;
  const winAny: any = typeof window !== 'undefined' ? window : null;
  const baseUad = navAny?.userAgentData || null;
  const mergedUad = (baseUad || cachedHighEntropyUaData)
    ? {
        brands: baseUad?.brands,
        mobile: baseUad?.mobile,
        platform: cachedHighEntropyUaData?.platform || baseUad?.platform,
        platformVersion: cachedHighEntropyUaData?.platformVersion,
        model: cachedHighEntropyUaData?.model,
        fullVersionList: cachedHighEntropyUaData?.fullVersionList,
      }
    : null;
  const isStandalone = Boolean(
    navAny?.standalone === true ||
    winAny?.matchMedia?.('(display-mode: standalone)')?.matches,
  );
  return parseDebugEnvironmentInfo({
    userAgent: navAny?.userAgent || '',
    platform: navAny?.platform || '',
    maxTouchPoints: typeof navAny?.maxTouchPoints === 'number' ? navAny.maxTouchPoints : 0,
    userAgentData: mergedUad,
    innerWidth: winAny?.innerWidth,
    innerHeight: winAny?.innerHeight,
    screenWidth: winAny?.screen?.width,
    screenHeight: winAny?.screen?.height,
    devicePixelRatio: winAny?.devicePixelRatio,
    orientationType: winAny?.screen?.orientation?.type,
    orientationAngle: winAny?.screen?.orientation?.angle,
    standalone: isStandalone,
  });
}

function buildDebugReportPayload() {
  flushDebugModificationCheck();
  const now = new Date();
  const rec = typeof libStorage?.getLastSourceRecord === 'function' ? libStorage.getLastSourceRecord() : null;
  const steps = state.model ? getAllSteps(state.model) : [];
  const parts = state.model ? getAllParts(state.model) : [];
  const activePage = Array.isArray(state.pages) ? state.pages[state.pageIdx] : null;
  const environment = collectCurrentDebugEnvironment();
  const context = {
    appVersion: '0.1.0',
    modelTitle: state.model?.title || undefined,
    fileName: rec?.fileName || undefined,
    fileKind: rec?.kind || undefined,
    totalSteps: state.model ? steps.length : undefined,
    totalPages: state.model && Array.isArray(state.pages) ? state.pages.length : undefined,
    totalParts: state.model ? parts.length : undefined,
    activePageLabel: activePage ? describePageObject(activePage) : undefined,
    viewport: environment.viewport,
    environment,
    now,
  };
  return {
    text: formatDebugReportText(state.debugLog, context),
    json: formatDebugReportJson(state.debugLog, context),
    fileNameTxt: buildDebugReportFilename(state.model?.title, 'txt', now),
    fileNameJson: buildDebugReportFilename(state.model?.title, 'json', now),
    fileNameScreenshot: buildDebugScreenshotFilename(state.model?.title, now),
    githubIssue: buildGitHubBugReportUrl(state.debugLog, context),
    githubFeedbackChooser: buildGitHubFeedbackChooserUrl(state.debugLog, context),
  };
}

let toastTimer: any = null;
function showToast(msg: any) {
  const el: any = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3600);
}

function getAllSteps(model: any) { return model ? model.chapters.flatMap((ch: any) => ch.steps.map((step: any) => ({ ch, step }))) : []; }
function resolveStepPageProgressBar(page: any, totalStepsOverride: any = null) {
  const span = sanitizeProgressBarSpan(state.progressBarSpan, 'page');
  const pages = Array.isArray(state.pages) ? state.pages : [];
  if (pages.length > 0 && page && Number.isFinite(page.num)) {
    const descriptors = pages.map((p: any) => {
      const slots = Array.isArray(p?.slots) ? p.slots : [];
      const lastSlot = slots.length > 0 ? slots[slots.length - 1] : null;
      const lastStep = lastSlot?.step || null;
      return {
        pageNum: p.num,
        isStepPage: p.kind === 'steps',
        lastAbsStepNum: lastStep ? getAbsStepNum(lastStep) : 0,
      };
    });
    const resolved = resolvePageProgressBar(descriptors, page.num, span);
    if (resolved) return resolved;
  }
  const lastSlot = Array.isArray(page?.slots) && page.slots.length > 0
    ? page.slots[page.slots.length - 1]
    : null;
  const lastStep = lastSlot?.step || null;
  const totalAbsSteps = typeof totalStepsOverride === 'number'
    ? totalStepsOverride
    : getAllSteps(state.model).length;
  const absStepNum = lastStep ? getAbsStepNum(lastStep) : 0;
  const fraction = absStepNum > 0 && totalAbsSteps > 0
    ? computeAbsoluteStepProgressFraction(absStepNum, totalAbsSteps)
    : (pages.length > 1 ? Math.max(0, Math.min(1, (page.num - 1) / (pages.length - 1))) : 0);
  return { fraction, segment: 'full' };
}
function getMainSteps(model: any) { return model ? model.chapters.filter((ch: any) => ch.kind !== 'submodel').flatMap((ch: any) => ch.steps.map((step: any) => ({ ch, step }))) : []; }
function getAllParts(model: any) {
  const mainSteps = getMainSteps(model);
  const effectiveSteps = mainSteps.length > 0
    ? mainSteps
    : (model?.chapters || []).flatMap((ch: any) => (ch.steps || []).map((step: any) => ({ ch, step })));
  const posedById = new Map<any, any>();
  for (const { step } of effectiveSteps) {
    if (step.isHingePoseStep && Array.isArray(step.hingePose?.posedParts)) {
      for (const pp of step.hingePose.posedParts) {
        posedById.set(pp.id, pp);
      }
    }
  }
  const list = effectiveSteps
    .filter(({ step }: any) => !step.isMinifigPoseStep && !step.isHingePoseStep && !(step.isMinifigBuildStep && step.placedInMain))
    .flatMap((x: any) => x.step.parts || []);
  if (posedById.size === 0) return list;
  return list.map((p: any) => posedById.get(p.id) || p);
}
function getEffectiveMinifigStyle(step: any) {
  const ovStyle = step ? state.overrides[step.id]?.minifigStyle : null;
  return normalizeMinifigStepStyle(ovStyle || state.minifigStyle);
}
function renumberContinuousSteps(model: any) {
  // `num` = printed step number (restarts per submodel / non-classic minifig chapter).
  // `absNum` = absolute step number, unique across the whole manual; used for all ranges.
  let mainNum = 0;
  const subModuleCounter = new Map<any, any>();
  const lastSubModuleChapter = new Map<any, any>();
  for (const ch of model.chapters) {
    if (ch.kind === 'submodel') {
      lastSubModuleChapter.set(ch.sectionId || ch.id, ch.id);
    }
  }
  for (const ch of model.chapters) {
    if (ch.kind === 'submodel') {
      const rep = ch.repeatCount ?? (ch.isSectionModule ? 1 : 2);
      const secKey = ch.sectionId || ch.id;
      let secNum = subModuleCounter.get(secKey) || 0;
      const isLastChunk = lastSubModuleChapter.get(secKey) === ch.id;
      ch.steps.forEach((s: any, idx: any) => {
        s.num = ++secNum;
        s.isMainNumbered = false;
        s.isSubmodelStep = true;
        s.isSubmodelFinal = isLastChunk && idx === ch.steps.length - 1 && rep > 1;
        s.submodelRepeat = rep;
      });
      subModuleCounter.set(secKey, secNum);
    } else if (ch.kind === 'minifigure' && normalizeMinifigStepStyle(state.minifigStyle) !== 'classic') {
      ch.steps.forEach((s: any, idx: any) => { s.num = idx + 1; s.isMainNumbered = false; });
    } else {
      const isNonClassicMf = normalizeMinifigStepStyle(state.minifigStyle) !== 'classic';
      let mfLocalNum = 0;
      for (const s of ch.steps) {
        if (isNonClassicMf && isStandaloneMinifigBuildStep(s, ch.kind)) {
          s.num = ++mfLocalNum;
          s.isMainNumbered = false;
        } else {
          mfLocalNum = 0;
          s.num = ++mainNum;
          s.isMainNumbered = true;
        }
      }
    }
  }
  assignAbsoluteStepNumbers(model.chapters);
  if (state.layoutGroups?.some((g: any) => g.stepBasis !== 'absolute')) {
    const refs = getAllSteps(model).map(({ step }: any) => ({ num: step.num, absNum: step.absNum, isMain: Boolean(step.isMainNumbered) }));
    state.layoutGroups = migrateLegacyLayoutGroups(state.layoutGroups, refs);
  }
}
function getRenderNewPartsForStep(step: any) {
  if (step?.isHingePoseStep && Array.isArray(step.hingePose?.posedParts)) {
    return step.hingePose.posedParts;
  }
  return step?.parts || [];
}
function getPoseOverlayOptsForStep(step: any) {
  if (step?.isMinifigPoseStep && step.minifigPrep) {
    return {
      minifigIndicators: step.minifigPrep.indicators || [],
      ghostParts: step.minifigPrep.ghostParts || [],
      highlightOnlyPartIds: new Set<any>(step.minifigPrep.rotatedPartIds || []),
    };
  }
  if (step?.isHingePoseStep && step.hingePose) {
    return {
      minifigIndicators: step.hingePose.indicators || [],
    };
  }
  return null;
}
function getPreviousPartsForStep(model: any, ch: any, step: any) {
  const prev: any[] = [];
  if (step.isStandaloneFigure || step.isMinifigPoseStep) return prev;
  const sec = ch.sectionId || ch.id;
  for (const c of model.chapters) {
    if (ch.kind === 'submodel') {
      if (c.kind !== 'submodel' || (c.sectionId || c.id) !== sec) continue;
    } else {
      if (c.kind === 'submodel') continue;
      if ((c.sectionId || c.id) !== sec) continue;
    }
    for (const s of c.steps) {
      if (s.id === step.id) {
        if (step.isHingePoseStep && Array.isArray(step.hingePose?.partIds) && step.hingePose.partIds.length > 0) {
          const posedIdSet = new Set<any>(step.hingePose.partIds);
          return prev.filter((p: any) => !posedIdSet.has(p.id));
        }
        return prev;
      }
      if (s.isMinifigPoseStep || s.isStandaloneFigure) continue;
      if (s.isHingePoseStep && Array.isArray(s.hingePose?.posedParts)) {
        const posedById = new Map<any, any>(s.hingePose.posedParts.map((p: any) => [p.id, p]));
        for (let i = 0; i < prev.length; i++) {
          const repl = posedById.get(prev[i].id);
          if (repl) prev[i] = repl;
        }
        continue;
      }
      prev.push(...s.parts);
    }
    if (c.id === ch.id) break;
  }
  return prev;
}
const mirrorSubassemblyCache = new WeakMap();
function getMirroredSubassemblyMap(model: any) {
  if (!model || !Array.isArray(model.chapters)) return new Map<any, any>();
  if (mirrorSubassemblyCache.has(model)) return mirrorSubassemblyCache.get(model);
  const candidates: any[] = [];
  const nameById = new Map<any, any>();
  for (const ch of model.chapters) {
    if (ch.kind === 'submodel' && !ch.isSectionContinuation && Array.isArray(ch.canonicalParts) && ch.canonicalParts.length >= 2) {
      nameById.set(ch.id, ch.name || 'Submodel');
      candidates.push({
        id: ch.id,
        parts: ch.canonicalParts.map((p: any) => {
          const b = computeWorldBox(p);
          return { partId: p.p, colorId: p.c, pos: b.center };
        }),
      });
    }
  }
  const map = new Map<any, any>();
  if (candidates.length >= 2) {
    for (const pair of detectMirroredSubassemblyPairs(candidates)) {
      map.set(pair.leftId, { partnerId: pair.rightId, partnerName: nameById.get(pair.rightId) || 'Mirror', axis: pair.mirrorAxis, role: 'L' });
      map.set(pair.rightId, { partnerId: pair.leftId, partnerName: nameById.get(pair.leftId) || 'Mirror', axis: pair.mirrorAxis, role: 'R' });
    }
  }
  mirrorSubassemblyCache.set(model, map);
  return map;
}
const submodelThumbCache = new Map<any, any>();
function getSubmodelThumb(subObj: any, w = 220, h = 150) {
  if (!subObj || !subObj.canonicalParts?.length) return '';
  if (submodelThumbCache.size > 120) submodelThumbCache.clear();
  const unlit = state.stepLighting === 'none';
  const k = `${subObj.id || subObj.name}_${w}x${h}${unlit ? '_u' : ''}`;
  if (submodelThumbCache.has(k)) return submodelThumbCache.get(k);
  const snap = renderSnapshot([], subObj.canonicalParts, 38, 28, w, h, 1.0, { highlightNew:false, fadePrev:false, showArrows:false, accent:'#1a73e8', unlit });
  const url = snap.mvp ? snap.url : '';
  if (snap.mvp && url) submodelThumbCache.set(k, url);
  if (snap.canvas && !snap.canvas.isConnected) { snap.canvas.width = 0; snap.canvas.height = 0; }
  return url;
}
function getMinifigThumb(partsList: any, cacheKey: any, az = MINIFIG_BUILD_CAMERA.az, el = MINIFIG_BUILD_CAMERA.el, w = 140, h = 140) {
  if (!partsList?.length) return '';
  if (submodelThumbCache.size > 140) submodelThumbCache.clear();
  const unlit = state.stepLighting === 'none';
  const k = `mf_${cacheKey}_${az}_${el}_${w}x${h}${unlit ? '_u' : ''}`;
  if (submodelThumbCache.has(k)) return submodelThumbCache.get(k);
  const snap = renderSnapshot([], partsList, az, el, w, h, 1.04, { highlightNew:false, fadePrev:false, showArrows:false, accent:'#1a73e8', unlit });
  const url = snap.mvp ? snap.url : '';
  if (snap.mvp && url) submodelThumbCache.set(k, url);
  if (snap.canvas && !snap.canvas.isConnected) { snap.canvas.width = 0; snap.canvas.height = 0; }
  return url;
}

function formatPageNumber(num: any, total: any) {
  return formatManualPageNumber(num, total, state.pageNumberFormat, Boolean(state.wordlessMode));
}

function getBomUsableAreaInches() {
  const dims = computePageFrameDimensions();
  const cfg = getEffectiveBomConfig();
  const typo = computePageTypography({
    widthIn: dims.widthIn,
    heightIn: dims.heightIn,
    pxPerInch: dims.pxPerInch,
    density: state.density,
    bomDensity: cfg.density,
  });
  const bomHeaderH = state.wordlessMode ? 0 : typo.bom.headerH;
  const contentWidthIn = Math.max(1.5, (dims.width - typo.pad * 2) / dims.pxPerInch);
  const contentHeightIn = Math.max(1.5, (dims.height - typo.pad * 2 - typo.footerH - bomHeaderH) / dims.pxPerInch);
  return { dims, typo, contentWidthIn, contentHeightIn };
}

function getPartLocalDimsLdu(part: any) {
  if (part.children && part.children.length > 0) {
    const sample = normalizeCompositeThumbPart(part, (pid: any) => resolvePart(pid).name, computeWorldBox as any);
    const box = computeWorldBox(sample);
    return [
      Math.max(4, box.max[0] - box.min[0]),
      Math.max(4, box.max[1] - box.min[1]),
      Math.max(4, box.max[2] - box.min[2]),
    ];
  }
  const compiled = compileEmbeddedDat(part.p);
  if (compiled && compiled.min && compiled.max) {
    return [
      Math.max(4, compiled.max[0] - compiled.min[0]),
      Math.max(4, compiled.max[1] - compiled.min[1]),
      Math.max(4, compiled.max[2] - compiled.min[2]),
    ];
  }
  const def = resolvePart(part.p);
  return [
    Math.max(4, (def.sx || 1) * 20),
    Math.max(4, def.h || 24),
    Math.max(4, (def.sz || 1) * 20),
  ];
}

function computePartWorldStuds(part: any): Array<[number, number, number, number, number, number]> {
  const out: Array<[number, number, number, number, number, number]> = [];
  const addLeaf = (leaf: any) => {
    if (!leaf) return;
    const m = leaf.m || R_ID;
    const ox = leaf.x || 0;
    const oy = leaf.y || 0;
    const oz = leaf.z || 0;
    const compiled = compileEmbeddedDat(leaf.p);
    if (compiled) {
      if (compiled.studs && compiled.studs.length > 0 && compiled.studs.length <= 512) {
        for (let i = 0; i < compiled.studs.length; i++) {
          const st = compiled.studs[i];
          const wb = xformPt([st[0], st[1], st[2]], m, ox, oy, oz, 0);
          const wn = xformNorm([st[3], st[4], st[5]], m, 0);
          out.push([wb[0], wb[1], wb[2], wn[0], wn[1], wn[2]]);
        }
      }
      return;
    }
    const def = resolvePart(leaf.p);
    if (def && def.studs) {
      const wn = xformNorm([0, 1, 0], m, 0);
      if (def.studLayout === 'center') {
        const wb = xformPt([0, 0, 0], m, ox, oy, oz, 0);
        out.push([wb[0], wb[1], wb[2], wn[0], wn[1], wn[2]]);
        return;
      }
      const cols = Math.min(16, Math.max(1, Math.round(def.topStudsX || def.sx || 1)));
      const rows = Math.min(16, Math.max(1, Math.round(def.sz || 1)));
      for (let ix = 0; ix < cols; ix++) {
        const lx = (ix - (cols - 1) / 2) * 20;
        for (let iz = 0; iz < rows; iz++) {
          const lz = (iz - (rows - 1) / 2) * 20;
          const wb = xformPt([lx, 0, lz], m, ox, oy, oz, 0);
          out.push([wb[0], wb[1], wb[2], wn[0], wn[1], wn[2]]);
        }
      }
    }
  };
  if (Array.isArray(part?.children) && part.children.length > 0) {
    for (const ch of part.children) addLeaf(ch);
  } else {
    addLeaf(part);
  }
  return out;
}

function getDisplayPartIdForPart(part: any) {
  const raw = String(part?.p || '');
  if (compositePartDefs.has(normId(raw)) && Array.isArray(part?.children) && part.children.length > 0) {
    return formatDisplayPartId(part.children[0].p || raw);
  }
  return formatDisplayPartId(raw);
}

function classifyBomCategory(part: any) {
  const name = (resolvePart(part.p).name || '').toLowerCase();
  if (classifyMinifigGroupKind(part, (pid: any) => resolvePart(pid).name) !== null) return [7, 'Minifigures'];
  if (/wheel|tire|tyre|rim|bogie|track/.test(name)) return [6, 'Wheels & Tires'];
  if (/window|door|glass|panel|windscreen|fence|lattice|frame/.test(name)) return [5, 'Windows & Panels'];
  if (/technic|axle|pin|beam|liftarm|gear|bush|connector|cross/.test(name)) return [4, 'Technic'];
  if (/slope|wedge|curved|cheese|roof|wing|cone|dish/.test(name)) return [3, 'Slopes & Wedges'];
  if (/tile/.test(name)) return [2, 'Tiles'];
  if (/plate|baseplate|jumper|bracket|hinge|turntable|clip|bar/.test(name)) return [1, 'Plates'];
  if (/brick|arch|cylinder|round|pillar|column/.test(name)) return [0, 'Bricks'];
  return [8, 'Other'];
}

function getColorSortKey(colorId: any) {
  const col = resolveColorInfo(colorId) || { name: `Color ${colorId}`, hex: '#9ea3a8' };
  const cname = (col.name || '').toLowerCase();
  const isSpecial = /trans|chrome|pearl|metal|glow|glitter/.test(cname);
  const hex = (col.hex || '#9ea3a8').replace('#', '');
  const r = parseInt(hex.slice(0, 2), 16) / 255 || 0;
  const g = parseInt(hex.slice(2, 4), 16) / 255 || 0;
  const b = parseInt(hex.slice(4, 6), 16) / 255 || 0;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const lum = (max + min) / 2;
  const d = max - min;
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * lum - 1));
  let hue = 0;
  if (d > 0) {
    if (max === r) hue = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) hue = ((b - r) / d + 2) * 60;
    else hue = ((r - g) / d + 4) * 60;
  }
  // Group 0: Neutrals (white -> gray -> black), Group 1: Solid colors by hue, Group 2: Trans/Metallic
  const grp = isSpecial ? 2 : (sat < 0.14 ? 0 : 1);
  const ord = grp === 0 ? (1 - lum) : (hue / 360);
  return grp * 1000 + ord * 100 + (1 - lum) * 10;
}

function getSortedBomEntries(allParts: any) {
  const cfg = normalizeBomConfig(state.bomConfig);
  const map = new Map<any, any>();
  for (const p of allParts) {
    const k = `${p.p}:${p.c}`;
    if (!map.has(k)) {
      const meta = resolvePart(p.p);
      const [catIdx, catName] = classifyBomCategory(p);
      const colInfo = resolveColorInfo(p.c) || { name: `Color ${p.c}`, hex: '#9ea3a8' };
      const [dx, dy, dz] = getPartLocalDimsLdu(p);
      const proj = projectPartDimensionsLdu(dx, dy, dz);
      const partIdDisplay = getDisplayPartIdForPart(p);
      map.set(k, {
        part: p,
        qty: 0,
        meta,
        partIdDisplay,
        colorName: colInfo.name || `Color ${p.c}`,
        colorHex: colInfo.hex || '#9ea3a8',
        catIdx,
        catName,
        colorKey: getColorSortKey(p.c),
        dx: proj.dx,
        dy: proj.dy,
        dz: proj.dz,
        projW: proj.projW,
        projH: proj.projH,
        sizeScore: proj.sizeScore,
      });
    }
    map.get(k).qty++;
  }
  const cmpTrait = (a: any, b: any, trait: any) => {
    if (trait === 'color') return (a.colorKey - b.colorKey) || (a.part.c - b.part.c);
    if (trait === 'category') return (a.catIdx - b.catIdx) || a.meta.name.localeCompare(b.meta.name);
    if (trait === 'qty') return b.qty - a.qty;
    if (trait === 'size') return b.sizeScore - a.sizeScore;
    if (trait === 'name') return a.meta.name.localeCompare(b.meta.name);
    if (trait === 'partId') return comparePartIdsNatural(a.partIdDisplay, b.partIdDisplay);
    return 0;
  };
  const primary = cfg.sortPrimary || 'color';
  const secondary = cfg.sortSecondary || 'category';
  return Array.from(map.values()).sort((a: any, b: any) =>
    cmpTrait(a, b, primary)
    || cmpTrait(a, b, secondary)
    || (b.qty - a.qty)
    || comparePartIdsNatural(a.partIdDisplay, b.partIdDisplay)
    || a.meta.name.localeCompare(b.meta.name)
  );
}

function drawFireworksCanvas(ctx: any, pxW: any, pxH: any) {
  const unit = Math.min(pxW, pxH) / 100;
  ctx.save();
  for (const b of FIREWORK_BURSTS) {
    const cx = (b.cx / 100) * pxW;
    const cy = (b.cy / 100) * pxH;
    const rad = b.r * unit;
    for (let i = 0; i < b.rays; i++) {
      const a = (i / b.rays) * Math.PI * 2;
      const isLong = i % 2 === 0;
      const r0 = rad * 0.28;
      const r1 = rad * (isLong ? 1.0 : 0.68);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.strokeStyle = isLong ? b.color : b.sub;
      ctx.lineWidth = Math.max(1.5, (isLong ? 0.65 : 0.45) * unit);
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.88;
      ctx.stroke();
      if (isLong) {
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * (r1 + 1.35 * unit), cy + Math.sin(a) * (r1 + 1.35 * unit), Math.max(1.5, 0.52 * unit), 0, Math.PI * 2);
        ctx.fillStyle = b.sub;
        ctx.globalAlpha = 0.9;
        ctx.fill();
      }
    }
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2, 0.9 * unit), 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.globalAlpha = 0.85;
    ctx.fill();
  }
  ctx.restore();
}

function resolveStepInlineCallout(step: any, cam: any, ov: any, isOfficialMfStyle = false) {
  if (!step || isOfficialMfStyle || ov?.calloutAsPages) return null;
  if (step.subassembly && Array.isArray(step.subassembly.buildParts) && step.subassembly.buildParts.length > 0) {
    return step.subassembly;
  }
  if (step.attachedSubmodel || step.attachedMinifig || step.minifigPrep || step.isHingePoseStep || step.isMinifigPoseStep) {
    return null;
  }
  const stepParts = Array.isArray(step.parts) ? step.parts : [];
  if (stepParts.length === 0) return null;
  const resolvedInputs = stepParts.map((p: any) => {
    const def = resolvePart(p.p);
    return {
      id: p.id,
      p: p.p,
      c: p.c,
      m: p.m,
      name: def?.name,
      shape: def?.shape,
    };
  });
  return resolveUndersideTechnicPlateCallout(resolvedInputs, cam, {
    hasExistingCallout: Boolean(step.subassembly),
    defaultDirection: ov?.calloutDir === 'vertical' ? 'vertical' : 'horizontal',
  });
}

function rebuildPages() {
  invalidateStepPartSignaturesCache();
  if (!state.model) {
    state.pages = [];
    state.pageSizeWarning = null;
    state.lastStepMetrics = [];
    state.stepFramingMeta.clear();
    syncLayoutDiagnostic();
    return;
  }
  renumberContinuousSteps(state.model);
  state.stepFramingMeta.clear();
  const pages: any[] = [];
  let pNum = 0;
  const dims = computePageFrameDimensions();
  const isLandPage = dims.isLandscape;
  const autoCtxNoIntro = buildSmartAutoPageContext({
    pageWidthIn: dims.widthIn,
    pageHeightIn: dims.heightIn,
    density: state.density,
    hasSubmodelIntro: false,
    pliScale: state.pliScale,
  });
  const autoCtxWithIntro = buildSmartAutoPageContext({
    pageWidthIn: dims.widthIn,
    pageHeightIn: dims.heightIn,
    density: state.density,
    hasSubmodelIntro: true,
    pliScale: state.pliScale,
  });
  const pageLayoutAspect = autoCtxNoIntro.gridWidthIn / Math.max(0.5, autoCtxNoIntro.gridHeightIn);
  if (
    typeof state.model._cameraLayoutAspect !== 'number' ||
    Math.abs(pageLayoutAspect - state.model._cameraLayoutAspect) > 0.15
  ) {
    optimizeManualStepCameras(state.model.chapters, pageLayoutAspect);
    state.model._cameraLayoutAspect = pageLayoutAspect;
  }

  const partBoxCache = new Map<any, any>();
  const getCachedPartBox = (part: any) => {
    let b = partBoxCache.get(part);
    if (!b) {
      b = computeWorldBox(part);
      partBoxCache.set(part, b);
    }
    return b;
  };
  const sectionPrevBoxes = new Map<any, any>();
  const allStepChecks: any[] = [];

  const manualBags = computeManualBags(state.model.chapters, state.overrides, getCachedPartBox);
  state.manualBags = manualBags;

  if (state.showCover) pages.push({ id:'cover', kind:'cover', num:++pNum, label:'Cover' });
  if (state.showBrickSeparator) pages.push({ id:'brick_separator', kind:'brick_separator', num:++pNum, label:'Brick Separator Guide' });
  if (state.showBuildRoadmap && manualBags.bags.length > 0) {
    const bagStages = manualBags.bags.map((bag) => ({
      stageNumber: bag.bagNumber,
      bagNumber: bag.bagNumber,
      title: bag.title,
      partCount: bag.partCount,
      stepStart: bag.stepStart,
      stepEnd: bag.stepEnd,
      mode: bag.mode,
      prevParts: bag.prevParts,
      newParts: bag.newParts,
      resultParts: bag.resultParts,
      cumulativeParts: bag.resultParts,
    }));
    const rmPages = computeBuildRoadmapPages(bagStages, 6);
    for (const rp of rmPages) {
      pages.push({
        id: `roadmap_${rp.pageIndex}`,
        kind: 'roadmap',
        num: ++pNum,
        label: rmPages.length > 1 ? `Build Roadmap (${rp.pageIndex + 1}/${rmPages.length})` : 'Build Roadmap',
        roadmapPage: rp,
        totalBags: manualBags.bags.length,
      });
    }
  }

  for (const ch of state.model.chapters) {
    let i = 0;
    let isFirstChPage = true;
    const isSubCh = ch.kind === 'submodel';
    const subRepeat = ch.repeatCount ?? (ch.isSectionModule ? 1 : 2);

    // Precompute exact physical framing & slot-chrome metrics for every step in this chapter
    // in a single O(parts) pass matching getPreviousPartsForStep + computeStepCameraFraming.
    const secKey = isSubCh
      ? `submodel:${ch.sectionId || ch.id}`
      : `main:${ch.sectionId || ch.id}`;
    let chPrevBoxes = sectionPrevBoxes.get(secKey);
    if (!chPrevBoxes) {
      chPrevBoxes = [];
      sectionPrevBoxes.set(secKey, chPrevBoxes);
    }

    const stepMetrics = ch.steps.map((step: any) => {
      const ov = state.overrides[step.id] || {};
      const effectivePartOffsets = getEffectivePartOffsets(step, ov);
      const stepParts = getRenderNewPartsForStep(step);
      const canonicalNewBoxes = stepParts.map(getCachedPartBox);
      const stepBoxesForProj: any[] = [];
      const liftedNewBoxes: any[] = [];
      const shiftedNewBoxes = canonicalNewBoxes.map((b: any, idx: any) => {
        const p = stepParts[idx];
        const off = p && effectivePartOffsets[p.id];
        const dx = Number(off?.x) || 0;
        const dy = Number(off?.y) || 0;
        const dz = Number(off?.z) || 0;
        if (Math.hypot(dx, dy, dz) < 6) {
          stepBoxesForProj.push(b);
          return b;
        }
        const shifted = {
          min: [b.min[0] + dx, b.min[1] + dy, b.min[2] + dz],
          max: [b.max[0] + dx, b.max[1] + dy, b.max[2] + dz],
          center: [b.center[0] + dx, b.center[1] + dy, b.center[2] + dz],
        };
        stepBoxesForProj.push(shifted, b);
        liftedNewBoxes.push(shifted);
        return shifted;
      });

      const hasPrev = !(step.isStandaloneFigure || step.isMinifigPoseStep) && chPrevBoxes.length > 0;
      const fullSphere = computeBoundingSphereFromBoxLists(
        hasPrev ? chPrevBoxes : [],
        stepBoxesForProj,
        20,
      );
      const newSphere = computeBoundingSphereFromBoxLists(shiftedNewBoxes, [], 18);

      const isMfBuild = Boolean((step.isStandaloneFigure || ch.kind === 'minifigure') && !step.isMinifigPoseStep);
      const mfStyle = isMfBuild ? getEffectiveMinifigStyle(step) : 'classic';
      const isOfficialMfStyle = Boolean(isMfBuild && (mfStyle === 'exploded' || mfStyle === 'sequential'));
      const stepCam = getStepCamera(step);
      const modelScale = ov.modelScale || 1.0;

      let pliUniqueCount = 0;
      if (!isOfficialMfStyle && !step.isHingePoseStep) {
        if (step.attachedSubmodel) {
          const compSkus = new Set<any>();
          if (Array.isArray(step.attachedSubmodel.companionParts)) {
            for (const p of step.attachedSubmodel.companionParts) {
              compSkus.add(`${p.p}:${p.c}`);
              if (compSkus.size >= 6) break;
            }
          }
          pliUniqueCount = 1 + compSkus.size;
        } else if (step.attachedMinifig || step.minifigPrep) {
          pliUniqueCount = 1;
        } else {
          const skuSet = new Set<any>();
          for (const p of step.parts || []) {
            skuSet.add(`${p.p}:${p.c}`);
            if (skuSet.size >= 7) break;
          }
          pliUniqueCount = skuSet.size;
        }
      }

      const effInlineCallout = resolveStepInlineCallout(step, stepCam, ov, isOfficialMfStyle);
      const chromeInfo: any = {
        pliUniqueCount,
        hasInlineCallout: Boolean(effInlineCallout),
        calloutDir: ov.calloutDir === 'vertical' ? 'vertical' : 'horizontal',
        hasMinifig1to1: Boolean(state.showMinifig1to1 && isMfBuild),
        hasPoseLegend: Boolean(step.isMinifigPoseStep && step.minifigPrep?.indicators?.length > 0),
        isOfficialMinifigStyle: isOfficialMfStyle,
        hasHeaderBadges: Boolean(step.stepHint || step.minifigPrep),
      };

      const fullExt = !isOfficialMfStyle
        ? computeProjectedBoxesExtents(
            hasPrev ? chPrevBoxes : [],
            stepBoxesForProj,
            fullSphere.center,
            stepCam.az,
            stepCam.el,
          )
        : null;
      const newExt = !isOfficialMfStyle
        ? computeProjectedBoxesExtents(shiftedNewBoxes, [], newSphere.center, stepCam.az, stepCam.el)
        : null;
      const fullHalfW = Math.min(fullSphere.radius, fullExt?.halfW ?? fullSphere.radius);
      const fullHalfH = Math.min(fullSphere.radius, fullExt?.halfH ?? fullSphere.radius);
      const newHalfW = Math.min(newSphere.radius, newExt?.halfW ?? newSphere.radius);
      const newHalfH = Math.min(newSphere.radius, newExt?.halfH ?? newSphere.radius);

      const buildReadableTarget = (areaW: any, areaH: any) => {
        if (state.paperFormat === 'screen' || isOfficialMfStyle) return null;
        const safeW = Math.max(0.5, areaW);
        const safeH = Math.max(0.5, areaH);
        const safeZoom = Math.max(0.4, modelScale);
        const targetStudCm = SMART_AUTO_MIN_STUD_SIZE_CM * 1.03;
        return {
          maxHalfW: (safeW * LDU_PER_STUD * CM_PER_INCH * safeZoom) / (2 * STEP_CAMERA_RADIUS_MARGIN * targetStudCm),
          maxHalfH: (safeH * LDU_PER_STUD * CM_PER_INCH * safeZoom) / (2 * STEP_CAMERA_RADIUS_MARGIN * targetStudCm),
          fullHalfW,
          fullHalfH,
          newHalfW,
          newHalfH,
        };
      };

      // Check whether the compact top-left step-number + PLI pill can cleanly float over a 1-up slot
      let canOverlayPli = false;
      let finalPliObstacle: any = null;
      let finalReadableTarget: any = null;
      let framing: any = null;

      const pliSpec = computeStepPliOverlaySpec(
        chromeInfo,
        autoCtxNoIntro.gridWidthIn,
        autoCtxNoIntro.gridHeightIn,
        autoCtxNoIntro,
        1,
      );
      if (pliSpec.eligible && !isOfficialMfStyle && fullExt) {
        const candObstacle = { widthFrac: pliSpec.widthFrac, heightFrac: pliSpec.heightFrac };
        const candReadable = buildReadableTarget(pliSpec.fullInnerWidthIn, pliSpec.fullInnerHeightIn);
        const candFraming = hasPrev
          ? computeStepCameraFraming({
              focusMode: ov.focusMode || 'auto',
              hasPrevParts: true,
              fullCenter: fullSphere.center,
              fullRadius: fullSphere.radius,
              newCenter: newSphere.center,
              newRadius: newSphere.radius,
              readableTarget: candReadable,
            })
          : { center: fullSphere.center, radius: fullSphere.radius, isZoomedIn: false };
        const candViewR = (isMfBuild && mfStyle === 'exploded')
          ? Math.max(candFraming.radius, 95)
          : candFraming.radius;
        const frustumCheck = computeStepOrthoFrustum(
          fullSphere.bounds,
          fullSphere.radius,
          candViewR,
          stepCam.az,
          stepCam.el,
          pliSpec.fullInnerWidthIn / Math.max(0.5, pliSpec.fullInnerHeightIn),
          modelScale,
          STEP_CAMERA_FRAMING_MARGIN,
          {
            partBoxes: hasPrev ? chPrevBoxes : [],
            secondPartBoxes: canonicalNewBoxes,
            liftedPartBoxes: liftedNewBoxes,
            newPartBoxes: shiftedNewBoxes,
            origin: candFraming.center,
            isZoomedIn: candFraming.isZoomedIn,
            targetHalfW: candFraming.targetHalfW,
            targetHalfH: candFraming.targetHalfH,
            pliObstacle: candObstacle,
          },
        );
        if (frustumCheck.pliCleared) {
          canOverlayPli = true;
          finalPliObstacle = candObstacle;
          finalReadableTarget = candReadable;
          framing = candFraming;
        }
      }

      if (!framing) {
        const stackedEval = evaluateStepInSlot(
          {
            stepId: step.id,
            stepNum: step.num,
            viewRadiusLdu: fullSphere.radius,
            modelScale,
            ...chromeInfo,
            canOverlayPli: false,
          },
          autoCtxNoIntro.gridWidthIn,
          autoCtxNoIntro.gridHeightIn,
          autoCtxNoIntro,
          1,
        );
        finalReadableTarget = buildReadableTarget(
          stackedEval.modelAreaWidthIn,
          stackedEval.modelAreaHeightIn,
        );
        framing = hasPrev
          ? computeStepCameraFraming({
              focusMode: ov.focusMode || 'auto',
              hasPrevParts: true,
              fullCenter: fullSphere.center,
              fullRadius: fullSphere.radius,
              newCenter: newSphere.center,
              newRadius: newSphere.radius,
              readableTarget: finalReadableTarget,
            })
          : { center: fullSphere.center, radius: fullSphere.radius, isZoomedIn: false };
      }

      const viewRadiusLdu = (isMfBuild && mfStyle === 'exploded')
        ? Math.max(framing.radius, 95)
        : framing.radius;
      const projHalfWLdu = !isOfficialMfStyle
        ? (typeof framing.targetHalfW === 'number'
            ? Math.min(fullHalfW, framing.targetHalfW)
            : Math.min(fullHalfW, viewRadiusLdu))
        : undefined;
      const projHalfHLdu = !isOfficialMfStyle
        ? (typeof framing.targetHalfH === 'number'
            ? Math.min(fullHalfH, framing.targetHalfH)
            : Math.min(fullHalfH, viewRadiusLdu))
        : undefined;

      state.stepFramingMeta.set(step.id, {
        readableTarget: finalReadableTarget,
        pliObstacle: finalPliObstacle,
        canOverlayPli,
      });

      if (isSubCh || (!step.isMinifigPoseStep && !step.isStandaloneFigure)) {
        for (let bi = 0; bi < canonicalNewBoxes.length; bi++) {
          chPrevBoxes.push(canonicalNewBoxes[bi]);
        }
      }

      return {
        stepId: step.id,
        stepNum: step.num,
        absStepNum: getAbsStepNum(step),
        viewRadiusLdu,
        projHalfWLdu,
        projHalfHLdu,
        modelScale,
        ...chromeInfo,
        canOverlayPli,
        isMinifigPoseStep: Boolean(step.isMinifigPoseStep),
        hasAttachedMinifig: Boolean(step.attachedMinifig),
      };
    });

    // Emit an official-style Bag / Stage opener divider page before each numbered bag chapter
    if (ch.kind === 'bag' && ch.steps.length > 0) {
      const bagNumberedSteps = ch.steps.filter((s: any) => s.isMainNumbered !== false);
      const firstBagStep = bagNumberedSteps[0] || ch.steps[0];
      const lastBagStep = bagNumberedSteps[bagNumberedSteps.length - 1] || ch.steps[ch.steps.length - 1];
      pages.push({
        id: `secdiv_${ch.id}`,
        kind: 'section_divider',
        num: ++pNum,
        label: ch.name,
        chapterName: ch.name,
        bagNumber: ch.bagNumber || 1,
        pieceCount: ch.pieceCount || ch.steps.reduce((acc: any, s: any) => acc + s.parts.length, 0),
        stepCount: ch.steps.length,
        firstStepNum: firstBagStep.num,
        lastStepNum: lastBagStep.num,
        previewParts: ch.bagPreviewParts || ch.steps.flatMap((s: any) => s.parts),
      });
    }

    while (i < ch.steps.length) {
      const first = ch.steps[i];
      const firstOv = state.overrides[first.id] || {};
      const isFirstMfBuild = Boolean((first.isStandaloneFigure || ch.kind === 'minifigure') && !first.isMinifigPoseStep);
      const firstMfStyle = isFirstMfBuild ? getEffectiveMinifigStyle(first) : 'classic';

      // Sequential Step-by-Step Minifigure Assembly (IMG_0315): 1 horizontal row per page (e.g. 1-3 then 4-6)
      if (isFirstMfBuild && firstMfStyle === 'sequential') {
        const seqPlan = getMinifigSequentialPlanForStep(first);
        const slices = paginateMinifigSequentialStages(seqPlan.stages.length, isLandPage);
        const mfTitle = first.minifigName || (ch.steps.length > 1 ? `Minifigure ${i + 1}` : 'Minifigure');
        for (const sl of slices) {
          const pgId = sl.pageIdx === 0 ? `pg_${first.id}` : `pg_${first.id}_seq${sl.pageIdx + 1}`;
          const stepLabel = sl.end - sl.start === 1 ? `Step ${sl.start + 1}` : `Steps ${sl.start + 1}–${sl.end}`;
          const pageNum = ++pNum;
          pages.push({
            id: pgId,
            kind: 'steps',
            num: pageNum,
            label: `${mfTitle} · ${stepLabel}`,
            chapterName: mfTitle,
            isSubmodelPage: false,
            submodelIntro: null,
            pinned: sl.pageIdx === slices.length - 1 ? Boolean(firstOv.pin) : false,
            autoGrid: null,
            slots: [{ ch, step: first, minifigSeqSlice: sl }],
          });
          if (sl.pageIdx === 0) {
            allStepChecks.push({
              metric: stepMetrics[i],
              pageId: pgId,
              pageNum,
              hasSubmodelIntro: false,
            });
          }
          if (state.dividerAfter[pgId]) {
            pages.push({ id: 'div_' + pgId, kind: 'divider', num: ++pNum, label: 'Divider Page', sourcePgId: pgId });
          }
        }
        i++;
        isFirstChPage = false;
        continue;
      }

      // Submodel converted to Full Pages gets its own dedicated page before attachment!
      if (first.subassembly && firstOv.calloutAsPages) {
        pages.push({
          id: 'subpg_' + first.id, kind: 'submodel_page', num: ++pNum,
          label: `${first.subassembly.name} (${first.subassembly.repeatCount}×)`,
          chapterName: ch.name, step: first, ch,
        });
      }
      const firstGroup = findLayoutGroupForStep(state.layoutGroups, getAbsStepNum(first));
      const pageLayoutSpec = firstGroup ? firstGroup.layout : state.layoutConfig;
      const explicitCap = getSpecStepsPerPageCap(pageLayoutSpec);
      const hasSubmodelIntro = Boolean(isSubCh && isFirstChPage && !ch.isSectionContinuation);
      const pageAutoCtx = hasSubmodelIntro ? autoCtxWithIntro : autoCtxNoIntro;

      const slots: any[] = [];
      const pageMetrics: any[] = [];
      let autoGrid: any = null;

      if (explicitCap === null) {
        // Smart Auto Grid: pack as many steps as fit while keeping >= 1"×1" (+ margins)
        // AND 1 stud >= 0.5 cm — no artificial 1–2 step cap!
        const eligibleIndices: any[] = [];
        for (let j = i; j < ch.steps.length; j++) {
          const s = ch.steps[j];
          if (j > i) {
            const sGroup = findLayoutGroupForStep(state.layoutGroups, getAbsStepNum(s));
            if ((sGroup?.id || null) !== (firstGroup?.id || null)) break;
            const isSMfBuild = Boolean((s.isStandaloneFigure || ch.kind === 'minifigure') && !s.isMinifigPoseStep);
            if (isSMfBuild && getEffectiveMinifigStyle(s) === 'sequential') break;
            const sOv = state.overrides[s.id] || {};
            if (manualBags.bagStartByStepId.has(s.id)) break;
            if (s.subassembly && sOv.calloutAsPages) break;
          }
          eligibleIndices.push(j);
          if (state.overrides[s.id]?.pin) break;
        }
        const eligibleMetrics = eligibleIndices.map((idx: any) => stepMetrics[idx]);
        const packed = packSmartAutoPage(eligibleMetrics, pageAutoCtx, pageLayoutSpec);
        const takeCount = Math.max(1, Math.min(eligibleIndices.length, packed.count));
        for (let k = 0; k < takeCount; k++) {
          const idx = eligibleIndices[k];
          slots.push({ ch, step: ch.steps[idx] });
          pageMetrics.push(stepMetrics[idx]);
        }
        i += takeCount;
        autoGrid = packed.grid;
      } else {
        for (let k = 0; k < explicitCap && i < ch.steps.length; k++) {
          const s = ch.steps[i];
          const sGroup = findLayoutGroupForStep(state.layoutGroups, getAbsStepNum(s));
          if (k > 0 && (sGroup?.id || null) !== (firstGroup?.id || null)) break;
          const isSMfBuild = Boolean((s.isStandaloneFigure || ch.kind === 'minifigure') && !s.isMinifigPoseStep);
          if (k > 0 && isSMfBuild && getEffectiveMinifigStyle(s) === 'sequential') break;
          const sOv = state.overrides[s.id] || {};
          if (k > 0 && manualBags.bagStartByStepId.has(s.id)) break;
          if (k > 0 && s.subassembly && sOv.calloutAsPages) break;
          slots.push({ ch, step: s });
          pageMetrics.push(stepMetrics[i]);
          i++;
          if (sOv.pin) break;
        }
      }

      const allExplodedMf = slots.every((sl: any) =>
        Boolean((sl.step.isStandaloneFigure || sl.ch.kind === 'minifigure') && !sl.step.isMinifigPoseStep) &&
        getEffectiveMinifigStyle(sl.step) === 'exploded',
      );
      const numberedSlots = slots.filter((sl: any) => !(
        Boolean((sl.step.isStandaloneFigure || sl.ch.kind === 'minifigure') && !sl.step.isMinifigPoseStep) &&
        getEffectiveMinifigStyle(sl.step) !== 'classic'
      ));
      const rangeSlots = numberedSlots.length > 0 ? numberedSlots : slots;
      const stepRange = rangeSlots.length === 1
        ? `Step ${rangeSlots[0].step.num}`
        : `Steps ${rangeSlots[0].step.num}–${rangeSlots[rangeSlots.length - 1].step.num}`;
      const label = allExplodedMf
        ? (slots.length === 1 ? (slots[0].step.minifigName || 'Minifigure') : `Minifigures ${slots[0].step.num}–${slots[slots.length - 1].step.num}`)
        : isSubCh
          ? (subRepeat > 1 ? `${ch.name} ×${subRepeat} · ${stepRange}` : `${ch.name} · ${stepRange}`)
          : (ch.kind === 'bag' ? `${ch.name} · ${stepRange}` : stepRange);
      const pgId = 'pg_' + slots[0].step.id;
      const pageNum = ++pNum;
      pages.push({
        id: pgId,
        kind: 'steps',
        num: pageNum,
        label,
        chapterName: isSubCh && subRepeat > 1 ? `${ch.name} (×${subRepeat})` : ch.name,
        isSubmodelPage: isSubCh,
        submodelIntro: hasSubmodelIntro ? {
          id: ch.id,
          name: ch.name,
          repeatCount: subRepeat,
          isSectionModule: Boolean(ch.isSectionModule),
          pieceCount: ch.pieceCount || (ch.canonicalParts ? ch.canonicalParts.length : 0),
          canonicalParts: ch.canonicalParts || [],
        } : null,
        pinned: Boolean(state.overrides[slots[slots.length - 1].step.id]?.pin),
        layoutSpec: pageLayoutSpec,
        layoutGroup: firstGroup || null,
        autoGrid,
        slots,
      });
      for (const m of pageMetrics) {
        allStepChecks.push({ metric: m, pageId: pgId, pageNum, hasSubmodelIntro });
      }
      isFirstChPage = false;
      if (state.dividerAfter[pgId]) {
        pages.push({ id: 'div_' + pgId, kind: 'divider', num: ++pNum, label: 'Divider Page', sourcePgId: pgId });
      }
    }
  }
  state.lastStepMetrics = allStepChecks.map((c: any) => c.metric);
  state.pageSizeWarning = analyzePageSizeFit({
    stepChecks: allStepChecks,
    currentFormatId: state.paperFormat,
    currentOrientation: state.orientation,
    currentPageWidthIn: dims.widthIn,
    currentPageHeightIn: dims.heightIn,
    density: state.density,
  });
  syncLayoutDiagnostic();

  // 0. Optional Play Features demonstration spread BEFORE Build Complete
  if (state.showPlayFeatures) {
    pages.push({ id:'play_features', kind:'play_features', num:++pNum, label:'Play Features' });
  }

  // 1. Build Complete celebration page BEFORE Parts List
  if (state.showBuildComplete) {
    pages.push({ id:'complete', kind:'complete', num:++pNum, label:'Build Complete' });
  }

  // 2. Multi-page spillover Parts List (zero cut-off!) — Grid or Table format
  if (state.showPartsList) {
    const allParts = getAllParts(state.model);
    const bomEntries = getSortedBomEntries(allParts);
    const bomCfg = getEffectiveBomConfig();
    const { contentWidthIn, contentHeightIn } = getBomUsableAreaInches();

    if (bomCfg.format === 'table') {
      const tablePlan = computeBomTablePlan({
        items: bomEntries,
        config: bomCfg,
        contentHeightIn,
      });
      const bomPageCount = Math.max(1, tablePlan.pageCount);
      for (let bi = 0; bi < bomPageCount; bi++) {
        const slice = tablePlan.pages[bi] || [];
        pages.push({
          id: `bom_${bi}`,
          kind: 'bom',
          num: ++pNum,
          label: bomPageCount > 1 ? `Parts List (${bi + 1}/${bomPageCount})` : 'Parts List',
          bomFormat: 'table',
          bomPageIdx: bi,
          bomPageCount,
          bomTotalUnique: bomEntries.length,
          bomTotalPieces: allParts.length,
          bomTableRowsPerPage: tablePlan.rowsPerPage,
          bomEntries: slice,
        });
      }
    } else {
      const gridPlan = resolveBomGridPlan({
        items: bomEntries,
        config: bomCfg,
        contentWidthIn,
        contentHeightIn,
      });
      const bomPageCount = Math.max(1, gridPlan.pageCount);
      for (let bi = 0; bi < bomPageCount; bi++) {
        const pageCells = gridPlan.pages[bi] || [];
        pages.push({
          id: `bom_${bi}`,
          kind: 'bom',
          num: ++pNum,
          label: bomPageCount > 1 ? `Parts List (${bi + 1}/${bomPageCount})` : 'Parts List',
          bomFormat: 'grid',
          bomPageIdx: bi,
          bomPageCount,
          bomTotalUnique: bomEntries.length,
          bomTotalPieces: allParts.length,
          bomCols: gridPlan.cols,
          bomRows: gridPlan.rows,
          bomCellWidthIn: gridPlan.cellWidthIn,
          bomCellHeightIn: gridPlan.cellHeightIn,
          bomCells: pageCells,
          bomEntries: pageCells.map((c: any) => c.item),
        });
      }
    }
  }

  // 3. Distinct Back Cover
  if (state.showBackCover) {
    pages.push({ id:'back', kind:'back', num:++pNum, label:'Back Cover' });
  }
  const wasOnBom = state.pages[state.pageIdx]?.kind === 'bom';
  state.pages = pages;
  if (state.pageIdx >= pages.length) state.pageIdx = Math.max(0, pages.length - 1);
  if (wasOnBom && state.pages[state.pageIdx]?.kind !== 'bom') {
    let lastBomIdx = -1;
    for (let pi = pages.length - 1; pi >= 0; pi--) {
      if (pages[pi].kind === 'bom') { lastBomIdx = pi; break; }
    }
    if (lastBomIdx >= 0) state.pageIdx = lastBomIdx;
  }
}

function getStepCamera(step: any) {
  return resolveStudioStepCamera(step, step?.id ? state.overrides[step.id] : undefined);
}

function getEffectiveStepCue(ch: any, step: any) {
  return resolveEffectiveStudioStepCue(state.model?.chapters, ch, step, state.overrides);
}

function getActiveStepObj() {
  const pg = state.pages[state.pageIdx];
  if (!pg || pg.kind !== 'steps') return null;
  const found = pg.slots.find((s: any) => s.step.id === state.selectedStepId) || pg.slots[0];
  if (found) state.selectedStepId = found.step.id;
  return found;
}

// =========================================================================
// 5. ZOOM & PAN ENGINE (Delegated to src/runtime/stageZoomPan.ts)
// =========================================================================
const stageZoomPan = createStageZoomPan({
  PAPER_FORMATS,
  appSettings,
  getCurrentSlotRenderInfo: () => currentSlotRenderInfo,
  getCoverHeroGpuMaxDim,
  getWorkspaceViewportSize,
  renderCoverHeroSnapshot,
  renderMeshSnapshot,
  renderMinifigExplodedDiagram,
  snapshotEngine,
  state,
});
const {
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
} = stageZoomPan;

// =========================================================================
// 6. MAIN RENDERER (Delegated to src/runtime/pageRenderer.ts)
// =========================================================================
const pageRenderer = createPageRenderer({
  getActiveLiveEngine: () => activeLiveEngine,
  setActiveLiveEngine: (v: any) => { activeLiveEngine = v; },
  applyStageTransform,
  getBasePageFitScale: () => stageZoomPan.getBasePageFitScale(),
  setBasePageFitScale: (v: any) => stageZoomPan.setBasePageFitScale(v),
  bindHeroCameraInteractions: (...a: any[]) => (bindHeroCameraInteractions as any)(...a),
  bindStepPageInteractions: (...a: any[]) => (bindStepPageInteractions as any)(...a),
  buildFireworksSvg,
  buildMeshBuffers,
  cancelAdjacentPagePrewarm,
  computePageFrameDimensions, computeWorldBox,
  getCurrentCoverHeroInfo: () => stageZoomPan.getCurrentCoverHeroInfo(),
  setCurrentCoverHeroInfo: (v: any) => stageZoomPan.setCurrentCoverHeroInfo(v),
  getCurrentPageCanonicalHeight: () => stageZoomPan.getCurrentPageCanonicalHeight(),
  setCurrentPageCanonicalHeight: (v: any) => stageZoomPan.setCurrentPageCanonicalHeight(v),
  getCurrentPageCanonicalWidth: () => stageZoomPan.getCurrentPageCanonicalWidth(),
  setCurrentPageCanonicalWidth: (v: any) => stageZoomPan.setCurrentPageCanonicalWidth(v),
  getCurrentPageFitScale: () => stageZoomPan.getCurrentPageFitScale(),
  setCurrentPageFitScale: (v: any) => stageZoomPan.setCurrentPageFitScale(v),
  getCurrentSlotRenderInfo: () => currentSlotRenderInfo,
  setCurrentSlotRenderInfo: (v: any) => { currentSlotRenderInfo = v; },
  getCustomThemes: () => customThemes,
  deviceGpuBudget,
  escHtml: (...a: any[]) => (escHtml as any)(...a),
  flushStageTransform,
  formatPageNumber,
  formatPartCount: (...a: any[]) => (formatPartCount as any)(...a),
  getActiveTheme,
  getActualSizeGuide,
  getAllParts,
  ensureBrickSeparatorPartsLoaded: (...a: any[]) => (ensureBrickSeparatorPartsLoaded as any)(...a),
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
  getStudioPhotoEngineRef: () => studioPhotoEngine,
  getSubmodelThumb,
  hideStartupLoadingScreen: (...a: any[]) => (hideStartupLoadingScreen as any)(...a),
  isBomSetupModalOpen: (...a: any[]) => (isBomSetupModalOpen as any)(...a),
  isMacShortcutsPlatform,
  isOverviewModalOpen: (...a: any[]) => (isOverviewModalOpen as any)(...a),
  getLastPageNavDirection: () => lastPageNavDirection,
  getLastSourceRecord: () => libStorage.getLastSourceRecord(),
  getLastZoomRendered: () => stageZoomPan.getLastZoomRendered(),
  setLastZoomRendered: (v: any) => stageZoomPan.setLastZoomRendered(v),
  pageRenderCache,
  positionVisibleStepRotationBadges: (...a: any[]) => (positionVisibleStepRotationBadges as any)(...a),
  getPrewarmGen: () => prewarmGen,
  getPrewarmHandle: () => prewarmHandle,
  setPrewarmHandle: (v: any) => { prewarmHandle = v; },
  getPrewarmIsIdle: () => prewarmIsIdle,
  setPrewarmIsIdle: (v: any) => { prewarmIsIdle = v; },
  getPrewarmRafId: () => prewarmRafId,
  setPrewarmRafId: (v: any) => { prewarmRafId = v; },
  rebuildPages,
  renderContextOverlay: (...a: any[]) => (renderContextOverlay as any)(...a),
  renderCoverHeroSnapshot,
  renderMinifigExplodedDiagram,
  renderMinifigOneToOne,
  attach1to1Ruler3dImages,
  renderMinifigSequentialStage,
  renderSnapshot,
  resolvePart,
  resolveStepInlineCallout,
  resolveStepPageProgressBar,
  getShortcutOverrides: () => shortcutOverrides,
  snapshotEngine,
  getStartupLoadingActive: () => libStorage.getStartupLoadingActive(),
  state,
  syncMenuControls: (...a: any[]) => (syncMenuControls as any)(...a),
  syncPageSizeWarningUI: (...a: any[]) => (syncPageSizeWarningUI as any)(...a),
  syncSideMenuLayout: (...a: any[]) => (syncSideMenuLayout as any)(...a),
  syncStageOverlayClearance,
  updateErrorIndicators: (...a: any[]) => (updateErrorIndicators as any)(...a),
  getZoomHiResTimer: () => stageZoomPan.getZoomHiResTimer(),
  setZoomHiResTimer: (v: any) => stageZoomPan.setZoomHiResTimer(v),
});
const {
  isPanGestureEnabled,
  syncModePillButtons,
  getRotationCueLabel,
  renderRotationCueBadgeHtml,
  measureRotationCueBadgeCanvas,
  drawRotationCueBadgeCanvasAt,
  getThemeForPage,
} = pageRenderer;
let renderAll: any = (renderOpts: any = {}) => {
  if (importWizardState.active) {
    syncMenuControls();
    return;
  }
  const res = pageRenderer.renderAll(renderOpts);
  if (!renderOpts?.pageNavigationOnly && state.model && !importWizardState.active) {
    scheduleDebugModificationCheck();
  }
  return res;
};

// =========================================================================
// 7. DIRECT CANVAS INTERACTIONS (Delegated to src/runtime/canvasInteractions.ts)
// =========================================================================
let spaceGestureKeyDown = false;
window.addEventListener('keydown', (e: any) => {
  if (e.code === 'Space' || e.key === ' ') {
    const tag = String(e.target?.tagName || '').toLowerCase();
    const isEditable = tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(e.target?.isContentEditable);
    if (!isEditable) {
      spaceGestureKeyDown = true;
      if (state.model && (appSettings.desktopTwoFingerDragModifier === 'space' || appSettings.desktopPinchDragModifier === 'space')) {
        e.preventDefault();
      }
    }
  }
});
window.addEventListener('keyup', (e: any) => {
  if (e.code === 'Space' || e.key === ' ') spaceGestureKeyDown = false;
});
window.addEventListener('blur', () => { spaceGestureKeyDown = false; });

const {
  positionVisibleStepRotationBadges,
  bindHeroCameraInteractions,
  bindStepPageInteractions,
} = createCanvasInteractions({
  buildMeshBuffers,
  computePartWorldStuds,
  computeWorldBox,
  getAppSettings: () => appSettings,
  getCurrentCoverHeroInfo: () => stageZoomPan.getCurrentCoverHeroInfo(),
  getCurrentSlotRenderInfo: () => currentSlotRenderInfo,
  deviceGpuBudget,
  getBaseDefaultPartOffsets,
  getEffectivePartOffsets,
  getEffectiveStageScale,
  getEffectiveStepCue,
  getRenderNewPartsForStep,
  getStepCamera,
  getStudioPhotoEngine,
  isMacPlatform: isMacShortcutsPlatform,
  isSpaceKeyDown: () => spaceGestureKeyDown,
  overviewThumbCache,
  pushUndo,
  renderAll: (...a: any[]) => (renderAll as any)(...a),
  renderContextOverlay: (...a: any[]) => (renderContextOverlay as any)(...a),
  renderRotationCueBadgeHtml,
  showToast,
  closeContextMenuOverlay: (...a: any[]) => (closeContextMenuOverlay as any)(...a),
  snapshotCanvas,
  snapshotEngine,
  state,
});

// =========================================================================
// 8. FLOATING CONTEXTUAL CARDS (Delegated to src/runtime/contextCards.ts)
// =========================================================================
const {
  DESTRUCTIVE_ALERT_SVG,
  applyDestructiveNoticeToEl,
  getCurrentManualEditsSummary,
  isConfirmActionDialogOpen,
  closeConfirmActionDialog,
  openConfirmActionDialog,
  openChoiceActionDialog,
  clearSelection,
  setContextMenuOpen,
  toggleContextMenu,
  closeContextMenuOverlay,
  syncContextMenuLayout,
  isContextMenuOverlayOpen,
  openNavHelpModal,
  closeNavHelpModal,
  openStepNoteDialog,
  closeStepNoteDialog,
  handleStepNoteDialogImageFile,
  commitStepNoteDialog,
  deleteStepNoteFromDialog,
  syncStepNoteDialogUI,
  getNoteDialogDraft,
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
  applyMinifigStyleChange,
  syncMinifigStyleButtonsUI,
  applyMinifigPlacementChange,
  syncMinifigPlacementButtonsUI,
} = createContextCards({
  CORNERS,
  applyStageTransform,
  escHtml: (...a: any[]) => (escHtml as any)(...a),
  formatPartCount: (...a: any[]) => (formatPartCount as any)(...a),
  getActiveStepObj,
  getActiveTheme,
  getAllSteps,
  getAppSettings: () => appSettings,
  getBaseDefaultPartOffsets,
  getContextMenuLayout,
  getContextMenuState: () => contextMenuState,
  getEffectiveMinifigStyle,
  getPoseOverlayOptsForStep,
  getPreviousPartsForStep,
  getRenderNewPartsForStep,
  getStepCamera,
  getWorkspaceViewportSize,
  isMacPlatform: isMacShortcutsPlatform,
  setContextMenuState: (v: any) => { contextMenuState = v; },
  setLastPageNavDirection: (v: any) => { lastPageNavDirection = v; },
  openBomSetupModal: (...a: any[]) => (openBomSetupModal as any)(...a),
  openCoverImagePicker: (...a: any[]) => (openCoverImagePicker as any)(...a),
  openPageSetupModal: (...a: any[]) => (openPageSetupModal as any)(...a),
  overviewThumbCache,
  patchActiveTheme,
  pushUndo,
  rebuildPages,
  renderAll: (...a: any[]) => (renderAll as any)(...a),
  renderOverviewModal: (...a: any[]) => (renderOverviewModal as any)(...a),
  renderSnapshot,
  resetZoom,
  setStylePopoverOpen: (...a: any[]) => (setStylePopoverOpen as any)(...a),
  showToast,
  state,
  syncStageOverlayClearance,
});

// =========================================================================
// 9. MENU, STYLE POPOVER, PAGE LAYOUT GROUPS & PAGE OVERVIEW (Delegated to src/runtime/menuAndOverview.ts)
// =========================================================================
const {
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
} = createMenuAndOverview({
  DESTRUCTIVE_ALERT_SVG,
  PAPER_FORMATS,
  applyDestructiveNoticeToEl,
  attachStepRangeTouchDrag,
  closeBomSetupModal: (...a: any[]) => (closeBomSetupModal as any)(...a),
  closePageSetupModal: (...a: any[]) => (closePageSetupModal as any)(...a),
  computePageFrameDimensions,
  getCustomThemes: () => customThemes,
  escHtml: (...a: any[]) => (escHtml as any)(...a),
  getFetchPartsInFlight: () => libStorage.getFetchPartsInFlight(),
  formatPartCount: (...a: any[]) => (formatPartCount as any)(...a),
  formatPhysicalDims,
  getActivePagePhysicalInches,
  getActiveTheme,
  getAllParts,
  getAllSteps,
  getBomUsableAreaInches,
  getCurrentManualEditsSummary,
  getEffectiveBomConfig,
  getEffectiveMinifigStyle,
  getEffectivePartOffsets,
  getMinifigSequentialPlanForStep,
  getPliThumb,
  getPliThumbInfo,
  getPoseOverlayOptsForStep,
  getPreviousPartsForStep,
  getRenderNewPartsForStep,
  getStepCamera,
  getSubmodelThumb,
  getThemeForPage,
  getWorkspaceViewportSize,
  hasMissingPartsToFetch: (...a: any[]) => (hasMissingPartsToFetch as any)(...a),
  hidePageBreakHelpTooltip,
  importWizardState,
  isBomSetupModalOpen: (...a: any[]) => (isBomSetupModalOpen as any)(...a),
  setLastPageNavDirection: (v: any) => { lastPageNavDirection = v; },
  getLastSourceRecord: () => libStorage.getLastSourceRecord(),
  overviewThumbCache,
  patchBomConfig,
  pushUndo,
  renderAll: (...a: any[]) => (renderAll as any)(...a),
  renderSnapshot,
  resetZoom,
  showToast,
  state,
  syncAppUrlHash: (...a: any[]) => (syncAppUrlHash as any)(...a),
  syncKeyboardShortcutsMenuSummary: (...a: any[]) => (syncKeyboardShortcutsMenuSummary as any)(...a),
  syncMinifigStyleButtonsUI,
  syncMinifigPlacementButtonsUI,
  syncStylePanel: (...a: any[]) => (syncStylePanel as any)(...a),
  syncStylePanelChrome: (...a: any[]) => (syncStylePanelChrome as any)(...a),
  userLibRaw,
});

// =========================================================================
// 10. STAGE GESTURES (Delegated to src/runtime/stageGestures.ts)
// =========================================================================
initStageGestures({
  animateResetZoom,
  applyStageTransform,
  cancelStageZoomAnimation,
  getAppSettings: () => appSettings,
  getStageOrigin,
  isMacPlatform: isMacShortcutsPlatform,
  isPanGestureEnabled,
  isSpaceKeyDown: () => spaceGestureKeyDown,
  openConfirmActionDialog,
  setZoom,
  state,
  getSuppressedBlankResetEvent: () => pageRenderer.getSuppressedBlankResetEvent(),
  setSuppressedBlankResetEvent: (v: any) => pageRenderer.setSuppressedBlankResetEvent(v),
  switchStudioMode: (...a: any[]) => (switchStudioMode as any)(...a),
});

// =========================================================================
// 11. INDEXEDDB PERSISTENCE, BRICKS LIBRARY & DIAGNOSTICS (Delegated to src/runtime/libraryAndStorage.ts)
// =========================================================================
const libStorage = createLibraryAndStorage({
  adoptLegacyStyleOptions,
  applyActiveThemeStyleToState,
  applySuggestedPageSize,
  assignAutoPlacementOffsets,
  bindPageSizeWarningStepLinks,
  buildManualFromParsed,
  buildMeshBuffers,
  bytesToBase64,
  cleanSubName,
  clearMinifigDiagramCaches,
  closeInteractiveHtmlPreview: (...a: any[]) => (closeInteractiveHtmlPreview as any)(...a),
  closeLayoutGroupEditor,
  closeMenu: (...a: any[]) => (closeMenu as any)(...a),
  closeOpenModelModal: (...a: any[]) => (closeOpenModelModal as any)(...a),
  closeOverviewModal,
  closeSettingsModal: (...a: any[]) => (closeSettingsModal as any)(...a),
  closeShortcutsModal: (...a: any[]) => (closeShortcutsModal as any)(...a),
  closeDebugReportModal: (...a: any[]) => (closeDebugReportModal as any)(...a),
  syncDebugDiffBaseline,
  recordDebugEvent,
  compositePartDefs, computeWorldBox,
  coverHeroCache,
  getCustomThemes: () => customThemes,
  setCustomThemes: (v: any) => { customThemes = v; },
  embeddedDatCompiled,
  embeddedDatRaw,
  embeddedDatTitles,
  extractIoArchive,
  formatPartCount: (...a: any[]) => (formatPartCount as any)(...a),
  getActiveTheme,
  getAllSteps,
  getHumanPartName,
  getMainSteps,
  getPrimaryPageSizeAction,
  getSideMenuLayout,
  getStudioPhotoEngine,
  hasKnownShape,
  importWizardState,
  jumpToStepById,
  lookupExactRawDat,
  movedToAliases,
  getMpState: () => mpState,
  notFoundDatCache,
  noteThemeUsed,
  getOnlinePartsCatalog: () => onlinePartsCatalog,
  setOnlinePartsCatalog: (v: any) => { onlinePartsCatalog = v; },
  getOnlinePartsCatalogPromise: () => onlinePartsCatalogPromise,
  setOnlinePartsCatalogPromise: (v: any) => { onlinePartsCatalogPromise = v; },
  openConfirmActionDialog,
  openExportModal: (...a: any[]) => (openExportModal as any)(...a),
  openOpenModelModal: (...a: any[]) => (openOpenModelModal as any)(...a),
  openOverviewModal: (...a: any[]) => (openOverviewModal as any)(...a),
  openSettingsModal: (...a: any[]) => (openSettingsModal as any)(...a),
  openShortcutsModal: (...a: any[]) => (openShortcutsModal as any)(...a),
  overviewThumbCache,
  parseImportedModel,
  getPartColorsCatalog: () => partColorsCatalog,
  setPartColorsCatalog: (v: any) => { partColorsCatalog = v; },
  getPartColorsCatalogPromise: () => partColorsCatalogPromise,
  setPartColorsCatalogPromise: (v: any) => { partColorsCatalogPromise = v; },
  pliThumbCache,
  prepareSubdivisionData,
  readZipEntryBytes,
  readZipEntryText,
  rebuildPages,
  getRenderAll: () => renderAll,
  setRenderAll: (fn: any) => { renderAll = fn; },
  renderPageSizeWarningMessageHtml,
  renderPageSizeWarningStepListHtml,
  resetZoom,
  resolvePart,
  returnToImportWizard: (...a: any[]) => (returnToImportWizard as any)(...a),
  runInteractiveHtmlPreview: (...a: any[]) => (runInteractiveHtmlPreview as any)(...a),
  showToast,
  snapshotCanvas,
  snapshotEngine,
  state,
  submodelThumbCache,
  syncArrowStyleUI,
  syncHighlightWeightUI,
  syncLegacyLayoutFlag,
  syncMenuControls,
  syncModePillButtons,
  syncOutlineWeightUI,
  syncStepLightingUI,
  onRecentProjectsChanged: () => { if (typeof renderRecentProjects === 'function') void renderRecentProjects(); },
  userLibRaw,
  userLibTitles,
});
const {
  LIB_STORE,
  dbPut,
  dbClearStore,
  dbDelete,
  libThumbCache,
  libUiState,
  LIB_PAGE_BATCH_SIZE,
  invalidateLibraryRenderCaches,
  getLibrarySnapshot,
  getEffectivePreviewColorForPart,
  ensureOnlinePartsCatalog,
  isBricksLibraryModalOpen,
  updateLibraryStatusUI,
  loadPartsFromLibraryForIds,
  importBricksLibraryFiles,
  autoFetchMissingPartsForIds,
  hasMissingPartsToFetch,
  fetchPartsOnline,
  fetchMissingPartsOnline,
  drawLibPreviewCanvas,
  positionLibColorPopover,
  positionLibColorFilterPopover,
  setLibColorFilterOpen,
  applyLibColorFilter,
  renderLibColorFilterControls,
  setLibColorPickerOpen,
  renderLibColorSwatches,
  closeLibPartPreview,
  renderLibBrowseTab,
  appendLibBrowseBatch,
  renderBricksLibraryModal,
  openBricksLibraryModal,
  closeBricksLibraryModal,
  syncLayoutDiagnostic,
  computeModelDiagnostics,
  updateErrorIndicators,
  dismissErrorBanner,
  showImportErrorBanner,
  escHtml,
  openErrorsModal,
  openPageSetupModal,
  isBomSetupModalOpen,
  openBomSetupModal,
  closePageSetupModal,
  closeBomSetupModal,
  scheduleSaveSessionPrefs,
  restoreEmbeddedModelAssets,
  buildBiwProjectPayload,
  persistInternalBiwProject,
  ensureParsedModelHydrated,
  syncAppUrlHash,
  persistCustomUploadedFonts,
  showStartupLoadingScreen,
  hideStartupLoadingScreen,
  showOperationLoadingOverlay,
  hideOperationLoadingOverlay,
  yieldToBrowserPaint,
  restoreLastSessionOnStart,
} = libStorage;

let brickSeparatorLoadPromise: Promise<boolean> | null = null;
function clearBrickSeparatorCompileCache(): void {
  for (const id of BRICK_SEPARATOR_PART_IDS) {
    embeddedDatCompiled.delete(normId(id));
  }
}
function areBrickSeparatorPartsReady(): boolean {
  for (const id of BRICK_SEPARATOR_PART_IDS) {
    if (!compileEmbeddedDat(id)) return false;
  }
  return true;
}
function ensureBrickSeparatorPartsLoaded(rerenderOnLoad = true): Promise<boolean> {
  if (areBrickSeparatorPartsReady()) return Promise.resolve(true);
  if (brickSeparatorLoadPromise) return brickSeparatorLoadPromise;
  brickSeparatorLoadPromise = (async () => {
    try {
      await loadPartsFromLibraryForIds(BRICK_SEPARATOR_PART_IDS);
      clearBrickSeparatorCompileCache();
      if (!areBrickSeparatorPartsReady()) {
        for (let attempt = 0; attempt < 10; attempt++) {
          const res: any = await fetchPartsOnline({
            mode: 'custom_ids',
            partIds: [...BRICK_SEPARATOR_PART_IDS],
            silent: true,
            skipModelRebuild: true,
            clearNotFound: true,
            label: 'Brick Separator Guide parts',
          });
          clearBrickSeparatorCompileCache();
          if (!res?.busy || areBrickSeparatorPartsReady()) break;
          await new Promise((r) => setTimeout(r, 400));
        }
      }
      const ready = areBrickSeparatorPartsReady();
      if (ready && rerenderOnLoad) {
        const curPages = state.pages || [];
        const visibleHasSep = curPages[state.pageIdx]?.kind === 'brick_separator'
          || (state.twoPageSpread && curPages.some((p: any, i: number) => p?.kind === 'brick_separator' && Math.abs(i - state.pageIdx) <= 1));
        if (visibleHasSep) {
          renderAll();
        }
      }
      return ready;
    } catch {
      clearBrickSeparatorCompileCache();
      return areBrickSeparatorPartsReady();
    } finally {
      brickSeparatorLoadPromise = null;
    }
  })();
  return brickSeparatorLoadPromise;
}

// =========================================================================
// 12. PURE-JS MULTI-PAGE PDF 1.4 GENERATOR (Delegated to src/runtime/pdfExporter.ts)
// =========================================================================
const {
  getPdfPaperPts,
  renderPageToJpegBytes,
  runPdfExport,
  getLastGeneratedPdf,
} = createPdfExporter({
  computePartWorldStuds,
  computeWorldBox,
  drawFireworksCanvas,
  drawRotationCueBadgeCanvasAt,
  ensureBrickSeparatorPartsLoaded,
  formatPageNumber,
  getActivePagePhysicalInches,
  getActualSizeGuide,
  getAllParts,
  getAllSteps,
  getBomPartThumb,
  getCoverHeroGpuMaxDim,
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
  getSubmodelThumb,
  getThemeForPage,
  measureRotationCueBadgeCanvas,
  releaseStudioTransientBuffers: () => {
    try { studioPhotoEngine?.releaseTransientBuffers?.(); } catch (_: any) {}
  },
  renderCoverHeroSnapshot,
  renderMinifigExplodedDiagram,
  renderMinifigOneToOne,
  attach1to1Ruler3dImages,
  renderMinifigSequentialStage,
  renderSnapshot,
  resolvePart,
  resolveStepInlineCallout,
  resolveStepPageProgressBar,
  showToast,
  snapshotEngine,
  state,
});

// =========================================================================
// 13. EVENT WIRING & FILE IMPORT / EXPORT (Delegated to src/runtime/eventWiring.ts)
// =========================================================================
const {
  start: startEventWiring,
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
} = createEventWiring({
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
  computeModelDiagnostics, computeWorldBox,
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
  getSortedBomEntries,
  getStepCamera,
  getSubmodelThumb,
  getWorkspaceViewportSize,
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
  openStepNoteDialog,
  setContextMenuOpen,
  toggleContextMenu,
  closeContextMenuOverlay,
  syncContextMenuLayout,
  isContextMenuOverlayOpen,
  getContextMenuLayout,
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
  renderAll: (...a: any[]) => (renderAll as any)(...a),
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
  syncStepLightingUI,
  toggleStepPageBreak,
  updateLibraryStatusUI,
  userLibRaw,
  userLibTitles,
  syncDebugDiffBaseline,
  flushDebugModificationCheck,
  recordDebugEvent,
  buildDebugReportPayload,
  yieldToBrowserPaint,
  getCustomThemes: () => customThemes,
  setCustomThemes: (v: any) => { customThemes = v; },
  getLastPageNavDirection: () => lastPageNavDirection,
  setLastPageNavDirection: (v: any) => { lastPageNavDirection = v; },
  getStudioPhotoEngineRef: () => studioPhotoEngine,
  setStudioPhotoEngine: (v: any) => { studioPhotoEngine = v; },
  getStudioPhotoEngine: () => getStudioPhotoEngine(),
  getActiveLiveEngine: () => activeLiveEngine,
  setActiveLiveEngine: (v: any) => { activeLiveEngine = v; },
  getShortcutOverrides: () => shortcutOverrides,
  setShortcutOverrides: (v: any) => { shortcutOverrides = v; },
  getAppSettings: () => appSettings,
  setAppSettings: (v: any) => { appSettings = v; },
  getSideMenuState: () => sideMenuState,
  setSideMenuState: (v: any) => { sideMenuState = v; },
  getThemeEditorSession: () => themeEditorSession,
  setThemeEditorSession: (v: any) => { themeEditorSession = v; },
  getThemeRecents: () => themeRecents,
  setThemeRecents: (v: any) => { themeRecents = v; },
});
void renderSettingsModalUI;
void patchCustomDefaults;
startEventWiring();
}
