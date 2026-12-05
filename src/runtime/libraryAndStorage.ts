/* eslint-disable */
// Brick Instruction Works — Interactive WebGL Manual Studio Runtime
// Compiled & bundled locally by Vite for GitHub Pages and Neocities deployment.

import { analyzeModelSubdivisions } from '../engine/subdivisionAnalyzer';
import {
  getOperationLoadingViewModel,
  getStartupLoadingViewModel,
  isRestorableModelRecord,
  readStartupModelHint,
  writeStartupModelHint,
} from '../engine/startupLoading';
import {
  extractTexmapTextureNamesFromLines,
  normalizeTextureName,
  textureStore,
} from '../engine/textureStore';
import {
  AUTO_PLACEMENT_CACHE_VERSION,
  buildLibraryCandidateKeys,
  collectLeafPartIdsFromChapters,
  computeSourceSignature,
  deserializeEmbeddedModelAssets,
  hasComputedAutoPlacementOffsets,
  isRestorableBiwProject,
  matchesBiwSourceSignature,
  serializeEmbeddedModelAssets,
} from '../engine/sessionCache';
import {
  buildPageTargetFromPage,
  formatAppRoute,
  parseAppRoute,
  resolvePageIndexFromRouteTarget,
} from '../engine/urlRouting';
import { PUBLIC_LDRAW_MIRRORS, buildMirrorConfigList, extractCleanDatTitle, extractDatDependencies, extractMovedToTarget, fetchLDrawDependencyGraph, isSynthesizedPrimitiveBase } from '../engine/ldrLibrary';
import { createOnSitePartsChunkLoader } from '../engine/partsChunks';
import {
  acknowledgeDiagnostics,
  deserializeSeenDiagnosticKeys,
  formatMenuIconErrorBadge,
  getDiagnosticKey,
  getMenuIconErrorBadgeCount,
  pruneSeenDiagnosticKeys,
  serializeSeenDiagnosticKeys,
} from '../engine/diagnosticsBadge';
import { normalizeCompositeThumbPart } from '../engine/minifigPose';
import { resolvePartThumbCamera } from '../engine/pliProportional';
import { normalizeMinifigPlacementMode } from '../engine/minifigPlacement';
import { DEFAULT_ARROW_COLOR } from '../engine/placementArrows';
import { normalizeMinifigStepStyle } from '../engine/minifigSteps';
import { getPageSizeWarningStepLinks, normalizeLayoutGroups, normalizePageLayoutSpec, normalizePageNumberPosition } from '../engine/pageLayout';
import { applyExtraPagesConfig, canOpenExtraPageSettings, hasAnyExtraPagesFlag, pickExtraPagesConfig } from '../engine/extraPages';
import { getLibraryRemovePartConfirmDialog } from '../engine/destructiveActions';
import { clampRenderDimensions } from '../engine/stepRenderResolution';
import { BUILT_IN_THEME_IDS, MAX_PLI_SCALE, MIN_PLI_SCALE, collectReferencedCustomFonts, getCustomUploadedFonts, hydrateCustomUploadedFonts, normalizeCustomTheme, resolveThemeById, saveCustomThemesToStorage, sanitizeLineWeight, sanitizePliScale, sanitizeStepLightingMode } from '../themes/customThemes';
import { PROJECT_FILE_FORMAT, PROJECT_FILE_STUDIO_VERSION } from '../storage/fileFormats';
import { createProjectId, saveRecentProject } from '../storage/recentProjects';
import { createEmptyDebugReportLog, normalizeDebugReportLog } from '../engine/debugReport';
import { normalizeBackMeta, normalizeCompleteMeta, normalizeCoverMeta } from '../cover/coverLayout';
import { ONLINE_STARTER_PACKS, buildLibraryColorPalette, buildLibraryIndex, classifyDatEntryKind, computeStarterPackProgress, computeViewportPopoverPlacement, extractFetchablePartIdFromQuery, filterLibraryItems, getAllStarterPackPartIds, getModelFetchCopy, isOnlineOnlyItem, sortLDrawColorIdsPerceptually } from '../engine/bricksLibrary';
import { loadPartsCatalog } from '../engine/partsCatalog';
import { loadPartColorsCatalog } from '../engine/partColors';
import { getAbsStepNum } from '../engine/stepNumbering';
import { getWordlessSurfaceDefaults } from '../engine/wordlessMode';
import { COLORS, PARTS_CATALOG, explainMissingPartReason, getPartIdFallbacks, normId, resolveColorInfo } from './catalog';
import { R_ID } from './math3d';


export function createLibraryAndStorage(deps: Record<string, any>) {
  const {
    adoptLegacyStyleOptions,
    applyActiveThemeStyleToState,
    applySuggestedPageSize,
    assignAutoPlacementOffsets,
    bindPageSizeWarningStepLinks,
    buildManualFromParsed,
    buildMeshBuffers,
    bytesToBase64,
    clearMinifigDiagramCaches,
    closeInteractiveHtmlPreview,
    closeLayoutGroupEditor,
    closeMenu,
    closeOpenModelModal,
    closeOverviewModal,
    closeSettingsModal,
    closeShortcutsModal,
    closeDebugReportModal,
    recordDebugEvent,
    compositePartDefs,
    computeWorldBox,
    coverHeroCache,
    embeddedDatCompiled,
    embeddedDatRaw,
    embeddedDatTitles,
    extractIoArchive,
    formatPartCount,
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
    notFoundDatCache,
    noteThemeUsed,
    openConfirmActionDialog,
    openExportModal,
    openOpenModelModal,
    openOverviewModal,
    openSettingsModal,
    openShortcutsModal,
    overviewThumbCache,
    parseImportedModel,
    pliThumbCache,
    prepareSubdivisionData,
    readZipEntryBytes,
    readZipEntryText,
    rebuildPages,
    renderPageSizeWarningMessageHtml,
    renderPageSizeWarningStepListHtml,
    resetZoom,
    resolvePart,
    returnToImportWizard,
    runInteractiveHtmlPreview,
    showToast,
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
    userLibRaw,
    userLibTitles,
  } = deps;
// 11. INDEXEDDB PERSISTENCE, BRICKS LIBRARY IMPORTER & ERRORS/DIAGNOSTICS
// =========================================================================
const DB_NAME = 'BrickInstructionCreatorDB', DB_STORE = 'session', LIB_STORE = 'partsLib';
let cachedSessionDbPromise: any = null;
let warnedIdbQuota = false;
const IDB_OPEN_TIMEOUT_MS = 4000;
const IDB_READ_TIMEOUT_MS = 10000;

function openSessionDBOnce(timeoutMs = IDB_OPEN_TIMEOUT_MS): Promise<IDBDatabase> {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      return reject(new Error('No IndexedDB'));
    }
    let settled = false;
    const finishOk = (db: IDBDatabase) => {
      if (settled) {
        try { db.close(); } catch (_: any) {}
        return;
      }
      settled = true;
      clearTimeout(timer);
      db.onversionchange = () => {
        try { db.close(); } catch (_: any) {}
        cachedSessionDbPromise = null;
      };
      db.onclose = () => {
        cachedSessionDbPromise = null;
      };
      resolve(db);
    };
    const finishErr = (err: any) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(err || new Error('IndexedDB open failed'));
    };
    const timer = setTimeout(() => {
      finishErr(new Error('IndexedDB open timed out'));
    }, timeoutMs);
    let req: IDBOpenDBRequest;
    try {
      req = indexedDB.open(DB_NAME, 2);
    } catch (err: any) {
      finishErr(err);
      return;
    }
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(DB_STORE)) req.result.createObjectStore(DB_STORE);
      if (!req.result.objectStoreNames.contains(LIB_STORE)) req.result.createObjectStore(LIB_STORE);
    };
    req.onsuccess = () => finishOk(req.result);
    req.onerror = () => finishErr(req.error);
    req.onblocked = () => finishErr(new Error('IndexedDB open blocked'));
  });
}

function openSessionDB() {
  if (cachedSessionDbPromise) return cachedSessionDbPromise;
  // WebKit/Safari occasionally stalls the first indexedDB.open() after reload/resume;
  // retry once on timeout/block before failing cleanly so startup never hangs forever.
  const p = openSessionDBOnce(IDB_OPEN_TIMEOUT_MS)
    .catch(() => openSessionDBOnce(IDB_OPEN_TIMEOUT_MS))
    .catch((err) => {
      if (cachedSessionDbPromise === p) cachedSessionDbPromise = null;
      throw err;
    });
  cachedSessionDbPromise = p;
  return p;
}
async function dbPut(key: any, val: any, storeName = DB_STORE) {
  try {
    const db = await openSessionDB();
    await new Promise<any>((res: any, rej: any) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(val, key);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
      tx.onabort = () => rej(tx.error || new Error('IndexedDB transaction aborted'));
    });
  } catch (err: any) {
    if (!warnedIdbQuota && err && (err.name === 'QuotaExceededError' || /quota/i.test(String(err.message || '')))) {
      warnedIdbQuota = true;
      if (typeof showToast === 'function') showToast('Browser storage full — autosave or library cache could not be saved.');
    }
  }
}
async function dbGetMany(keys: any, storeName = DB_STORE) {
  const uniqueKeys = Array.from(new Set<any>((keys || []).filter(Boolean)));
  const out = new Map<any, any>();
  if (uniqueKeys.length === 0) return out;
  try {
    const db = await openSessionDB();
    await new Promise<any>((res: any) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        res();
      };
      const timer = setTimeout(done, IDB_READ_TIMEOUT_MS);
      const tx = db.transaction(storeName, 'readonly');
      const st = tx.objectStore(storeName);
      for (const k of uniqueKeys) {
        const req = st.get(k);
        req.onsuccess = () => {
          if (req.result !== undefined) out.set(k, req.result);
        };
      }
      tx.oncomplete = done;
      tx.onerror = done;
      tx.onabort = done;
    });
  } catch (_: any) {}
  return out;
}
async function dbPutMany(entries: any, storeName = DB_STORE) {
  if (!entries || entries.length === 0) return;
  try {
    const db = await openSessionDB();
    await new Promise<any>((res: any, rej: any) => {
      const tx = db.transaction(storeName, 'readwrite');
      const st = tx.objectStore(storeName);
      for (const [k, v] of entries) {
        if (k) st.put(v, k);
      }
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
      tx.onabort = () => rej(tx.error || new Error('IndexedDB transaction aborted'));
    });
  } catch (err: any) {
    if (!warnedIdbQuota && err && (err.name === 'QuotaExceededError' || /quota/i.test(String(err.message || '')))) {
      warnedIdbQuota = true;
      if (typeof showToast === 'function') showToast('Browser storage full — autosave or library cache could not be saved.');
    }
  }
}
async function dbClearStore(storeName: any) {
  try {
    const db = await openSessionDB();
    await new Promise<any>((res: any, rej: any) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
    });
  } catch (_: any) {}
}
async function dbDelete(key: any, storeName = DB_STORE) {
  try {
    const db = await openSessionDB();
    await new Promise<any>((res: any, rej: any) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
    });
  } catch (_: any) {}
}

function registerUserLibDat(rawName: any, text: any) {
  if (typeof rawName === 'string' && rawName.startsWith('__tex__:')) {
    const texName = rawName.slice('__tex__:'.length);
    if (texName && typeof text === 'string' && text.length > 16) {
      textureStore.registerBase64Texture(text, { name: texName, source: 'library' });
    }
    return;
  }
  const k = normId(rawName);
  const lines = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/).map((l: any) => l.trim()).filter(Boolean);
  if (!lines.length) return;
  userLibRaw.set(k, lines);
  notFoundDatCache.delete(k);
  embeddedDatCompiled.delete(k);
  for (const [ck, cv] of embeddedDatCompiled.entries()) {
    if (!cv) embeddedDatCompiled.delete(ck);
  }
  textureStore.scanDatLinesForTextures(lines, 'library');
  const movedTarget = extractMovedToTarget(lines);
  if (movedTarget && movedTarget !== k) movedToAliases.set(k, movedTarget);
  const title = extractCleanDatTitle(lines);
  if (title) userLibTitles.set(k, title);
  for (let i = 0; i < Math.min(lines.length, 16); i++) {
    const mBl = lines[i].match(/^0\s+BL_Item_No\s+(\S+)/i);
    if (mBl && mBl[1] && mBl[1] !== '-1') {
      const alias = normId(mBl[1]);
      if (alias && alias !== k && !userLibRaw.has(alias)) {
        userLibRaw.set(alias, lines);
        if (title) userLibTitles.set(alias, title);
      }
      break;
    }
  }
}

function getDirectLoadedDatLines(normKey: any) {
  const k = normId(normKey);
  const blPrefixed = !k.includes('/') && !k.startsWith('bl_') ? `bl_${k}` : null;
  const blSuffixed = !k.includes('/') && !k.endsWith('-bl') ? `${k}-bl` : null;
  const noBlPrefix = k.startsWith('bl_') ? k.slice(3) : null;
  for (const store of [embeddedDatRaw, userLibRaw]) {
    if (store.has(k)) return store.get(k);
    if (blPrefixed && store.has(blPrefixed)) return store.get(blPrefixed);
    if (blSuffixed && store.has(blSuffixed)) return store.get(blSuffixed);
    if (noBlPrefix && store.has(noBlPrefix)) return store.get(noBlPrefix);
  }
  return null;
}

function collectLeafPartIdsFromParsed(parsed: any) {
  const ids: any[] = [];
  if (!parsed || !Array.isArray(parsed.parts)) return ids;
  for (const p of parsed.parts) {
    const leaves = p.children && p.children.length > 0 ? p.children : [p];
    for (const lf of leaves) {
      if (lf?.p) ids.push(lf.p);
    }
  }
  return ids;
}

function refreshSubdivisionPlanForParsed(parsed: any, prevPlan: any) {
  if (!parsed || !prevPlan || prevPlan.strategy === 'none') return prevPlan || null;
  try {
    const prep = prepareSubdivisionData(parsed);
    const { proposals } = analyzeModelSubdivisions(prep.inputs, prep.adjacency);
    const matched =
      proposals.find((p: any) => p.id === prevPlan.id) ||
      proposals.find((p: any) => p.strategy === prevPlan.strategy && p.outputMode === prevPlan.outputMode) ||
      proposals.find((p: any) => p.strategy === prevPlan.strategy) ||
      null;
    return matched ? JSON.parse(JSON.stringify(matched)) : prevPlan;
  } catch (_: any) {
    return prevPlan;
  }
}

const libThumbCache = new Map<any, any>();
const libUiState: any = {
  tab: 'browse', // 'browse' | 'manage'
  query: '',
  scope: 'all',
  category: 'all',
  includeHelpers: false,
  colorFilter: null, // null (all colors) | LDraw numeric color ID
  colorFilterOpen: false,
  colorFilterQuery: '',
  previewColor: 'model', // 'model' (match loaded model colors) | LDraw numeric color ID
  previewColorBeforeFilter: null,
  colorPickerOpen: false,
  colorQuery: '',
  expandedAvailableColorsForId: null,
  previewAz: 38,
  previewEl: 24,
  selectedId: null,
  visibleLimit: 48,
  mobilePreviewPageActive: false,
  browseScrollTop: 0,
  subfileFilter: null, // { parentId, parentName, refIds: Set<string> } | null
};

const onSitePartsChunks = createOnSitePartsChunkLoader();

const LIB_PAGE_BATCH_SIZE = 48;
let libCachedSnapshot: any = null;
let libThumbObserver: any = null;
let libScrollObserver: any = null;
let libCurrentFilteredItems: any[] = [];
let libRenderedCount = 0;
let libThumbQueue: any[] = [];
let libThumbRafId = 0;
let libThumbFetchPending = new Map<any, any>();
let libThumbFetchOrder: any[] = [];
let libThumbFetchInFlight = new Set<any>();
let libThumbFetchRunning = false;
let libThumbFetchPumpScheduled = false;
let libThumbFetchAbortCtrl: any = null;
let libThumbFetchNetworkBlocked = false;
let libSearchDebounceTimer: any = null;
let libPreviewMeshCache = { key: '', mesh: null };
/** Catalog-only parts already auto-downloaded on selection this session (avoids refetch loops on 404). */
const libAutoFetchAttempted = new Set<any>();

function invalidateLibraryRenderCaches() {
  embeddedDatCompiled.clear();
  pliThumbCache.clear();
  submodelThumbCache.clear();
  clearMinifigDiagramCaches();
  coverHeroCache.clear();
  overviewThumbCache.bumpEpoch();
  libThumbCache.clear();
  libPreviewMeshCache = { key: '', mesh: null };
  libCachedSnapshot = null;
}

function collectCurrentModelPartSets() {
  const modelPartIds = new Set<any>();
  const missingShapePartIds = new Set<any>();
  const missingExactDatPartIds = new Set<any>();
  const modelColorCounts = new Map<any, any>();
  const modelPartColors = new Map<any, any>();
  if (state.model) {
    for (const { step } of getAllSteps(state.model)) {
      for (const p of step.parts) {
        const leaves = p.children && p.children.length > 0 ? p.children : [p];
        for (const lf of leaves) {
          const k = normId(lf.p);
          if (!k) continue;
          modelPartIds.add(k);
          if (!hasKnownShape(k)) missingShapePartIds.add(k);
          if (!lookupExactRawDat(k)) missingExactDatPartIds.add(k);
          const colId = Number(lf.c);
          if (Number.isFinite(colId) && COLORS[colId]) {
            modelColorCounts.set(colId, (modelColorCounts.get(colId) || 0) + 1);
            let perPart = modelPartColors.get(k);
            if (!perPart) {
              perPart = new Map<any, any>();
              modelPartColors.set(k, perPart);
            }
            perPart.set(colId, (perPart.get(colId) || 0) + 1);
          }
        }
      }
    }
  }
  return { modelPartIds, missingShapePartIds, missingExactDatPartIds, modelColorCounts, modelPartColors };
}

function getLibrarySnapshot(forceRebuild: any = false) {
  if (!forceRebuild && libCachedSnapshot) return libCachedSnapshot;
  const {
    modelPartIds,
    missingShapePartIds,
    missingExactDatPartIds,
    modelColorCounts,
    modelPartColors,
  } = collectCurrentModelPartSets();
  const built = buildLibraryIndex({
    userLibRaw,
    userLibTitles,
    embeddedDatRaw,
    embeddedDatTitles,
    builtInCatalog: PARTS_CATALOG,
    modelPartIds,
    missingShapePartIds,
    missingExactDatPartIds,
    resolveName: (id: any) => getHumanPartName(id),
    savedTextureCount: textureStore.getLibraryCount(),
    onlineCatalog: deps.getOnlinePartsCatalog()?.entries || null,
    partColors: deps.getPartColorsCatalog()?.byPart || null,
  });
  libCachedSnapshot = { ...built, modelColorCounts, modelPartColors };
  return libCachedSnapshot;
}

function getPartModelColorList(partId: any) {
  const { modelPartColors } = getLibrarySnapshot();
  const perPart = modelPartColors?.get(partId);
  if (!perPart || perPart.size === 0) return [];
  return Array.from(perPart.entries())
    .map(([id, count]: any) => ({ id, count }))
    .sort((a: any, b: any) => b.count - a.count || a.id - b.id);
}

function getEffectivePreviewColorForPart(partId: any) {
  if (typeof libUiState.previewColor === 'number' && Number.isFinite(libUiState.previewColor)) {
    return libUiState.previewColor;
  }
  if (state.model) {
    const partColors = getPartModelColorList(partId);
    if (partColors.length > 0) return partColors[0].id;
    return 71; // Neutral Light Bluish Gray for catalog shapes when matching model colors
  }
  return 4; // Classic Red when no model is loaded
}

/** Lazily loads the bundled real-world part-color availability index (once per session). */
function ensurePartColorsCatalog() {
  if (deps.getPartColorsCatalog() || deps.getPartColorsCatalogPromise()) return deps.getPartColorsCatalogPromise();
  deps.setPartColorsCatalogPromise(loadPartColorsCatalog('', fetch)
    .then((catalog: any) => {
      if (!catalog || catalog.byPart.size === 0) {
        deps.setPartColorsCatalogPromise(null); // allow retry on next open
        return null;
      }
      deps.setPartColorsCatalog(catalog);
      libCachedSnapshot = null;
      if (isBricksLibraryModalOpen()) renderBricksLibraryModal(false);
      return catalog;
    })
    .catch(() => {
      deps.setPartColorsCatalogPromise(null);
      return null;
    }));
  return deps.getPartColorsCatalogPromise();
}

/** Lazily loads the bundled official & unofficial parts catalog (once per session) and refreshes the library UI. */
function ensureOnlinePartsCatalog() {
  void ensurePartColorsCatalog();
  if (deps.getOnlinePartsCatalog() || deps.getOnlinePartsCatalogPromise()) return deps.getOnlinePartsCatalogPromise();
  deps.setOnlinePartsCatalogPromise(loadPartsCatalog('', fetch)
    .then((catalog: any) => {
      if (catalog.entries.size === 0) {
        deps.setOnlinePartsCatalogPromise(null); // allow retry (e.g. offline) on next open
        return null;
      }
      deps.setOnlinePartsCatalog(catalog);
      libCachedSnapshot = null;
      updateLibraryStatusUI();
      if (isBricksLibraryModalOpen()) renderBricksLibraryModal(false);
      return catalog;
    })
    .catch(() => {
      deps.setOnlinePartsCatalogPromise(null);
      return null;
    }));
  return deps.getOnlinePartsCatalogPromise();
}

function isCatalogUnofficialPart(normKey: any) {
  return deps.getOnlinePartsCatalog()?.entries.get(normKey)?.origin === 'unofficial';
}

function isBricksLibraryModalOpen() {
  const el: any = document.getElementById('bricksLibraryModal');
  return Boolean(el && !el.classList.contains('hidden'));
}

function updateLibraryStatusUI() {
  getLibrarySnapshot(true);
  if (isBricksLibraryModalOpen()) {
    renderBricksLibraryModal(false);
  }
}

let fullBricksLibraryLoaded = false;
let fullBricksLibraryPromise: any = null;

/**
 * Loads ONLY the cached `.dat` files and `__tex__:` textures from IndexedDB `partsLib`
 * required by `rootPartIds` (walking transitive `.dat` dependencies in batched BFS waves).
 * Returns the set of newly registered texture keys so the caller can predecode just those.
 */
async function loadPartsFromLibraryForIds(
  rootPartIds: any,
  onProgress?: ((info: { loaded: number; total: number }) => void) | null,
) {
  const registeredTexKeys = new Set<any>();
  if (fullBricksLibraryLoaded) {
    if (onProgress) {
      const uniqueCount = new Set<any>((rootPartIds || []).map((id: any) => normId(id)).filter(Boolean)).size;
      onProgress({ loaded: uniqueCount, total: uniqueCount });
    }
    return registeredTexKeys;
  }
  const pendingIds = new Set<any>();
  const visitedIds = new Set<any>();
  const neededTextures = new Set<any>();
  let resolvedCount = 0;

  const enqueueRef = (rawId: any) => {
    const k = normId(rawId);
    if (!k || visitedIds.has(k)) return;
    const base = k.split('/').pop() || '';
    if (isSynthesizedPrimitiveBase(base)) return;
    visitedIds.add(k);
    const alreadyLoaded = getDirectLoadedDatLines(k);
    if (alreadyLoaded) {
      resolvedCount++;
      const deps = extractDatDependencies(alreadyLoaded);
      for (const sub of deps.subfiles) enqueueRef(sub);
      for (const tex of deps.textures) {
        const tn = normalizeTextureName(tex);
        if (!tn) continue;
        const existing = textureStore.lookupByName(tn);
        if (existing) registeredTexKeys.add(existing.texKey);
        else neededTextures.add(tn);
      }
      return;
    }
    pendingIds.add(k);
  };

  for (const id of rootPartIds || []) {
    enqueueRef(id);
    for (const fb of getPartIdFallbacks(id)) enqueueRef(fb);
  }

  const emitProgress = () => {
    if (!onProgress) return;
    const total = visitedIds.size;
    onProgress({ loaded: Math.min(resolvedCount, total), total });
  };

  if (onProgress && visitedIds.size > 0) {
    emitProgress();
  }

  let wave = 0;
  while (pendingIds.size > 0 && wave < 12) {
    wave++;
    const currentBatch = Array.from(pendingIds);
    pendingIds.clear();

    const candidateKeys: any[] = [];
    for (const k of currentBatch) {
      for (const cand of buildLibraryCandidateKeys(k)) {
        if (!userLibRaw.has(cand)) candidateKeys.push(cand);
      }
    }

    let waveFetchedAny = false;
    if (candidateKeys.length > 0) {
      const fetchedMap = await dbGetMany(candidateKeys, LIB_STORE);
      if (fetchedMap.size > 0) {
        waveFetchedAny = true;
        for (const [k, text] of fetchedMap.entries()) {
          if (typeof text !== 'string' || !text) continue;
          registerUserLibDat(k, text);
          const lines = userLibRaw.get(k);
          if (!lines) continue;
          const deps = extractDatDependencies(lines);
          for (const sub of deps.subfiles) enqueueRef(sub);
          for (const tex of deps.textures) {
            const tn = normalizeTextureName(tex);
            if (!tn) continue;
            const existing = textureStore.lookupByName(tn);
            if (existing) registeredTexKeys.add(existing.texKey);
            else neededTextures.add(tn);
          }
        }
      }
    }
    resolvedCount += currentBatch.length;
    emitProgress();

    if (!waveFetchedAny) break;
  }

  if (onProgress && visitedIds.size > 0) {
    resolvedCount = visitedIds.size;
    emitProgress();
  }

  if (neededTextures.size > 0) {
    const texKeys = Array.from(neededTextures).map((tn: any) => `__tex__:${tn}`);
    const fetchedTex = await dbGetMany(texKeys, LIB_STORE);
    for (const [k, b64] of fetchedTex.entries()) {
      if (typeof b64 !== 'string') continue;
      const texName = k.slice(8);
      const regKey = textureStore.registerBase64Texture(b64, { name: texName, source: 'library' });
      if (regKey) registeredTexKeys.add(regKey);
    }
  }

  return registeredTexKeys;
}

/**
 * Bulk-loads the remaining IndexedDB `partsLib` store using `getAllKeys()` + `getAll()`
 * (much faster than `openCursor()`) without eagerly decoding unrelated library textures.
 */
async function ensureFullBricksLibraryLoaded() {
  if (fullBricksLibraryLoaded) return;
  if (fullBricksLibraryPromise) return fullBricksLibraryPromise;
  fullBricksLibraryPromise = (async () => {
    try {
      const db = await openSessionDB();
      const { keys, values } = await new Promise<any>((res: any, rej: any) => {
        const tx = db.transaction(LIB_STORE, 'readonly');
        const st = tx.objectStore(LIB_STORE);
        const kReq = st.getAllKeys();
        const vReq = st.getAll();
        let keysOut: any = null;
        let valsOut: any = null;
        kReq.onsuccess = () => { keysOut = kReq.result || []; };
        vReq.onsuccess = () => { valsOut = vReq.result || []; };
        tx.oncomplete = () => res({ keys: keysOut || [], values: valsOut || [] });
        tx.onerror = () => rej(tx.error);
        tx.onabort = () => rej(tx.error || new Error('IndexedDB transaction aborted'));
      });
      for (let i = 0; i < keys.length; i++) {
        const key = String(keys[i] || '');
        const val = values[i];
        if (!key || typeof val !== 'string') continue;
        if (key.startsWith('__tex__:')) {
          const texName = key.slice(8);
          if (!textureStore.lookupByName(texName)) {
            textureStore.registerBase64Texture(val, { name: texName, source: 'library' });
          }
        } else if (!userLibRaw.has(key)) {
          registerUserLibDat(key, val);
        }
      }
      fullBricksLibraryLoaded = true;
    } catch (_: any) {
      // Allow retry if IndexedDB failed transiently
    } finally {
      fullBricksLibraryPromise = null;
    }
    updateLibraryStatusUI();
  })();
  return fullBricksLibraryPromise;
}

function scheduleIdleFullBricksLibraryLoad() {
  if (fullBricksLibraryLoaded || fullBricksLibraryPromise) return;
  const run = () => { void ensureFullBricksLibraryLoaded(); };
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(run, { timeout: 3000 });
  } else {
    setTimeout(run, 1500);
  }
}

async function loadSavedBricksLibrary() {
  await ensureFullBricksLibraryLoaded();
}

async function importBricksLibraryFiles(fileList: any) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  const progWrap: any = document.getElementById('libProgressWrap');
  const progLabel: any = document.getElementById('libProgressLabel');
  const progPct: any = document.getElementById('libProgressPct');
  const progBar: any = document.getElementById('libProgressBar');
  const cancelBtn: any = document.getElementById('libCancelOpBtn');
  if (progWrap) progWrap.classList.remove('hidden');
  if (cancelBtn) cancelBtn.classList.add('hidden');

  let importedParts = 0;
  let importedHelpers = 0;
  try {
    const db = await openSessionDB().catch(() => null);
    const datFiles = files.filter((f: any) => f.name.toLowerCase().endsWith('.dat'));
    const zipFiles = files.filter((f: any) => f.name.toLowerCase().endsWith('.zip'));

    if (datFiles.length > 0) {
      const readResults = await Promise.all(
        datFiles.map(async (file: any) => ({ name: file.name, text: await file.text() })),
      );
      const datToStore: any[] = [];
      for (const item of readResults) {
        const k = normId(item.name);
        registerUserLibDat(k, item.text);
        const kind = classifyDatEntryKind(k, userLibRaw.get(k), userLibTitles.get(k));
        if (kind === 'part') importedParts++;
        else importedHelpers++;
        datToStore.push([k, item.text]);
      }
      if (db && datToStore.length > 0) {
        await dbPutMany(datToStore, LIB_STORE);
      }
    }

    for (const file of zipFiles as any[]) {
      if (progLabel) progLabel.textContent = `Reading ${file.name}…`;
      const ab = await file.arrayBuffer();
      const bytes = new Uint8Array(ab), view = new DataView(ab);
      let eocd = -1;
      for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
        if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
      }
      if (eocd < 0) throw new Error('Not a valid ZIP archive.');
      const cdCount = view.getUint16(eocd + 10, true);
      let ptr = view.getUint32(eocd + 16, true);
      const datEntries: any[] = [];
      const texEntries: any[] = [];
      for (let i = 0; i < cdCount; i++) {
        if (view.getUint32(ptr, true) !== 0x02014b50) break;
        const flags = view.getUint16(ptr + 8, true);
        const method = view.getUint16(ptr + 10, true);
        const compSize = view.getUint32(ptr + 20, true);
        const nameLen = view.getUint16(ptr + 28, true);
        const extraLen = view.getUint16(ptr + 30, true);
        const commentLen = view.getUint16(ptr + 32, true);
        const localOffset = view.getUint32(ptr + 42, true);
        const name = new TextDecoder().decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
        const ln = name.toLowerCase();
        if (ln.endsWith('.dat') && !(flags & 1)) {
          datEntries.push({ name, flags, method, compSize, localOffset });
        } else if (/\.(png|jpg|jpeg|webp)$/i.test(ln) && ln.includes('texture') && !(flags & 1)) {
          texEntries.push({ name, flags, method, compSize, localOffset });
        }
        ptr += 46 + nameLen + extraLen + commentLen;
      }
      const texToStore: any[] = [];
      for (let i = 0; i < texEntries.length; i += 32) {
        const chunk = texEntries.slice(i, i + 32);
        const decodedChunk = await Promise.all(
          chunk.map(async (ent: any) => {
            try {
              const u8 = await readZipEntryBytes(bytes, view, ent);
              if (u8.length > 24) {
                return { name: ent.name, b64: bytesToBase64(u8) };
              }
            } catch (_: any) {}
            return null;
          }),
        );
        for (const item of decodedChunk) {
          if (!item) continue;
          const normName = normalizeTextureName(item.name);
          textureStore.registerBase64Texture(item.b64, { name: normName || item.name, source: 'library' });
          if (normName) texToStore.push([`__tex__:${normName}`, item.b64]);
        }
      }
      if (db && texToStore.length) {
        for (let i = 0; i < texToStore.length; i += 100) {
          await dbPutMany(texToStore.slice(i, i + 100), LIB_STORE);
        }
      }
      // Parallel decompress + batch write to IndexedDB in chunks of 250 for speed & stability
      for (let i = 0; i < datEntries.length; i += 250) {
        const batch = datEntries.slice(i, i + 250);
        const decodedBatch = await Promise.all(
          batch.map(async (ent: any) => {
            try {
              const txt = await readZipEntryText(bytes, view, ent);
              return [normId(ent.name), txt];
            } catch (_: any) {
              return null;
            }
          }),
        );
        const decoded: any[] = [];
        for (const item of decodedBatch) {
          if (!item) continue;
          const [k, txt] = item;
          registerUserLibDat(k, txt);
          const kind = classifyDatEntryKind(k, userLibRaw.get(k), userLibTitles.get(k));
          if (kind === 'part') importedParts++;
          else importedHelpers++;
          decoded.push([k, txt]);
        }
        if (db && decoded.length) {
          await dbPutMany(decoded, LIB_STORE);
        }
        const totalDone = importedParts + importedHelpers;
        const pct = Math.round((Math.min(i + 250, datEntries.length) / Math.max(1, datEntries.length)) * 100);
        if (progLabel) progLabel.textContent = `Imported ${importedParts.toLocaleString()} parts (+${importedHelpers.toLocaleString()} subparts/primitives · ${totalDone.toLocaleString()}/${datEntries.length.toLocaleString()} files)…`;
        if (progPct) progPct.textContent = pct + '%';
        if (progBar) progBar.style.width = pct + '%';
        await new Promise<any>((r: any) => setTimeout(r, 4));
      }
    }
    notFoundDatCache.clear();
    invalidateLibraryRenderCaches();
    updateLibraryStatusUI();
    if (state.model && !deps.getMpState().parsed) {
      if (state.model._parsed) {
        const prevProjectId = state.model._projectId;
        const prevTitle = state.model.title;
        const nextPlan = (importedParts + importedHelpers) > 0
          ? refreshSubdivisionPlanForParsed(state.model._parsed, state.model._subdivisionPlan || null)
          : (state.model._subdivisionPlan || null);
        state.model = buildManualFromParsed(state.model._parsed, state.model._mode || 'auto', nextPlan);
        if (prevProjectId) state.model._projectId = prevProjectId;
        if (prevTitle) state.model.title = prevTitle;
        if (lastSourceRecord && nextPlan !== state.model._subdivisionPlan) {
          lastSourceRecord = { ...lastSourceRecord, subdivisionPlan: nextPlan };
          dbPut('lastModel', lastSourceRecord);
        }
      }
      computeModelDiagnostics();
      deps.getRenderAll()();
    }
    const helperNote = importedHelpers > 0 ? ` (+${importedHelpers.toLocaleString()} subparts & primitives)` : '';
    showToast(`Imported ${formatPartCount(importedParts)}${helperNote} into library.`);
  } catch (err: any) {
    showToast(err?.message || 'Could not import bricks library.');
  } finally {
    if (progWrap) progWrap.classList.add('hidden');
  }
}

function getSelectedMirrorConfigs() {
  const sel: any = (document.getElementById('libSourceSelect') as any)?.value || PUBLIC_LDRAW_MIRRORS[0].url;
  const custom = ((document.getElementById('libCustomUrlInput') as any)?.value || '').trim();
  return buildMirrorConfigList(sel, custom);
}

async function persistLibraryBatchToDb(db: any, datBatch: any, texBatch: any) {
  if (!db || (datBatch.length === 0 && texBatch.length === 0)) return;
  await new Promise<any>((res: any) => {
    const tx = db.transaction(LIB_STORE, 'readwrite');
    const st = tx.objectStore(LIB_STORE);
    for (const [k, txt] of datBatch) st.put(txt, k);
    for (const [texName, b64] of texBatch) {
      const normName = normalizeTextureName(texName) || texName;
      st.put(b64, `__tex__:${normName}`);
    }
    tx.oncomplete = () => res();
    tx.onerror = () => res();
  });
}

/**
 * Automatically downloads missing official LDraw 3D shapes, nested subparts/primitives, and
 * `!TEXMAP` PNG textures for a model (used on project open and session restore).
 * Reports progress into the active loading surface (`#startupLoadingScreen` via `onProgress`
 * or `#operationLoadingOverlay` with an inline Skip & Continue button) so two loading
 * dialogs never overlap.
 */
async function autoFetchMissingPartsForIds(
  rootPartIds: any,
  displayName = '',
  opts: {
    onProgress?: (info: { fetched: number; processed: number; total: number }) => void;
    progressRange?: [number, number];
  } = {},
) {
  if (!Array.isArray(rootPartIds) || rootPartIds.length === 0) {
    return { fetched: 0, texturesFetched: 0, networkBlocked: false, aborted: false, alreadyComplete: true };
  }

  const useCustomProgress = typeof opts.onProgress === 'function';
  const opOverlayEl: any = document.getElementById('operationLoadingOverlay');
  const wasOpOverlayOpen = Boolean(opOverlayEl && !opOverlayEl.classList.contains('hidden'));
  const [rangeStart, rangeEnd] = Array.isArray(opts.progressRange) && opts.progressRange.length === 2
    ? opts.progressRange
    : (wasOpOverlayOpen ? [62, 84] : [4, 99]);

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const onSkip = () => { if (ctrl) ctrl.abort(); };
  if (useCustomProgress && restoreCancelPromise) {
    restoreCancelPromise.catch(() => { if (ctrl) ctrl.abort(); });
  }

  let overlayShown = false;
  const updateOpOverlay = (status: string, pct: number) => {
    if (useCustomProgress) return;
    overlayShown = true;
    showOperationLoadingOverlay('project_parts', {
      label: displayName,
      status,
      progressPct: pct,
      onSkip,
    });
  };

  // Only reveal Skip & Continue / downloading status if network fetch actually takes >120ms
  // (avoids flicker when all parts are already cached locally).
  const overlayTimer = useCustomProgress
    ? null
    : setTimeout(() => {
        if (!overlayShown) {
          updateOpOverlay('Downloading 3D part shapes…', rangeStart);
        }
      }, 120);
  const mirrors = getSelectedMirrorConfigs();
  const db = await openSessionDB().catch(() => null);
  const newlyFetchedTexKeys: any[] = [];

  try {
    const res: any = await fetchLDrawDependencyGraph({
      rootPartIds,
      mirrors,
      getDirectLoadedLines: getDirectLoadedDatLines,
      getFallbacks: getPartIdFallbacks,
      resolveOnSiteDat: (k: any, sig: any) => onSitePartsChunks.resolveDat(k, sig),
      hasTexture: (texName: any) => Boolean(textureStore.lookupByName(texName)),
      notFoundCache: notFoundDatCache,
      onDatLoaded: (storeKey: any, _reqKey: any, text: any) => {
        registerUserLibDat(storeKey, text);
      },
      onTextureLoaded: (texName: any, b64: any) => {
        const normName = normalizeTextureName(texName) || texName;
        const key = textureStore.registerBase64Texture(b64, { name: normName, source: 'library' });
        if (key) newlyFetchedTexKeys.push(key);
      },
      onBatchComplete: (datBatch: any, texBatch: any) => persistLibraryBatchToDb(db, datBatch, texBatch),
      onProgress: ({ fetched, processed, total }: any) => {
        if (useCustomProgress) {
          opts.onProgress!({ fetched, processed, total });
          return;
        }
        const ratio = Math.min(1, Math.max(0, processed / Math.max(1, total)));
        const pct = Math.min(rangeEnd, Math.max(rangeStart, Math.round(rangeStart + ratio * (rangeEnd - rangeStart))));
        updateOpOverlay(`Loaded ${fetched} shape${fetched === 1 ? '' : 's'} (${processed}/${total})…`, pct);
      },
      concurrency: 16,
      maxQueue: 2500,
      timeoutMs: 8000,
      signal: ctrl?.signal,
    });

    if (res.fetched > 0 || res.texturesFetched > 0) {
      if (newlyFetchedTexKeys.length > 0) {
        await textureStore.predecodeKeys(newlyFetchedTexKeys);
      }
      invalidateLibraryRenderCaches();
      updateLibraryStatusUI();
    }
    return res;
  } finally {
    if (overlayTimer !== null) clearTimeout(overlayTimer);
    if (!useCustomProgress) {
      if (wasOpOverlayOpen) {
        setOperationLoadingSkipHandler(null);
      } else if (overlayShown) {
        hideOperationLoadingOverlay();
      }
    }
  }
}

async function autoFetchMissingPartsForParsed(parsed: any, displayName = '') {
  return autoFetchMissingPartsForIds(collectLeafPartIdsFromParsed(parsed), displayName);
}

let fetchPartsInFlight = false;
let fetchCancelRequested = false;
let activeFetchAbortCtrl: any = null;

function collectMissingFetchTargets(parsedOverride: any = null) {
  const queue: any[] = [];
  const queued = new Set<any>();
  const visitedLoaded = new Set<any>();
  const texQueue: any[] = [];
  const texQueued = new Set<any>();

  const enqueueTex = (texName: any) => {
    const clean = normalizeTextureName(texName);
    if (!clean || texQueued.has(clean) || textureStore.lookupByName(clean)) return;
    texQueued.add(clean);
    texQueue.push(clean);
  };

  const scanLinesForRefs = (lines: any) => {
    for (const rawLine of lines) {
      const tr = rawLine.trim();
      const unwrapped = /^0\s+!:\s*/.test(tr) ? tr.replace(/^0\s+!:\s*/, '').trim() : tr;
      if (/^1\s/.test(unwrapped)) {
        const toks = unwrapped.split(/\s+/);
        if (toks.length >= 15) enqueue(toks.slice(14).join(' '));
      }
    }
    for (const tn of extractTexmapTextureNamesFromLines(lines)) enqueueTex(tn);
  };

  const enqueue = (rawId: any) => {
    const k = normId(rawId);
    const base = k.split('/').pop();
    if (!k || queued.has(k)) return;
    if (/^(stud|stud2|stud2a|stud3|stud3a|stud4|stud4a|studp01|rect|rect2p|\d+-\d+(cyli|cylo|cylc|disc|edge|ring\d+|rin\d+|chrd|ndis))$/.test(base || '')) return;
    const existing = lookupExactRawDat(k);
    if (existing) {
      if (!visitedLoaded.has(existing.key)) {
        visitedLoaded.add(existing.key);
        scanLinesForRefs(existing.lines);
      }
      return;
    }
    // BrickLink-numbered prints (3626cpb1965, bl_3626cpb1211) may be hosted on UnOfficial mirrors —
    // only fall back to the unprinted base mold once the exact print has 404'd this session.
    if (!k.includes('/') && /(?:(?:pb|ps|pat|pr)\d{3,}|_torso$)/i.test(k) && notFoundDatCache.has(k)) {
      const fbs = getPartIdFallbacks(k);
      if (fbs.length > 0) {
        enqueue(fbs[0]);
        return;
      }
    }
    queued.add(k);
    queue.push(k);
  };

  if (parsedOverride) {
    for (const p of (parsedOverride.parts || [])) {
      const leaves = p.children && p.children.length > 0 ? p.children : [p];
      for (const lf of leaves) {
        if (lf?.p) enqueue(lf.p);
      }
    }
  } else if (state.model) {
    for (const { step } of getAllSteps(state.model)) {
      for (const p of step.parts) {
        const leaves = p.children && p.children.length > 0 ? p.children : [p];
        for (const lf of leaves) {
          if (lf?.p) enqueue(lf.p);
        }
      }
    }
  }

  return { queue, texQueue, scanLinesForRefs };
}

function hasMissingPartsToFetch() {
  if (!state.model) return false;
  const { queue, texQueue } = collectMissingFetchTargets();
  return queue.length > 0 || texQueue.length > 0;
}

async function fetchPartsOnline(opts: any = {}) {
  const mode = opts.mode || 'model_missing'; // 'model_missing' | 'pack' | 'custom_ids'
  const silent = Boolean(opts.silent);
  const parsedOverride = opts.parsed || null;
  const onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;
  const label = opts.label || (mode === 'model_missing' ? 'missing model parts' : 'selected parts');
  const maxFiles = opts.maxFiles || 2500;

  if (fetchPartsInFlight) {
    if (!silent) showToast('A library download is already in progress.');
    return { fetchedParts: 0, fetchedHelpers: 0, fetched: 0, fetchedTex: 0, processed: 0, total: 0, networkBlocked: false, alreadyLoaded: false, canceled: false, busy: true };
  }

  // Never silently download an arbitrary starter set when asked to fetch missing model parts with no model loaded!
  if (mode === 'model_missing' && !parsedOverride && !state.model) {
    if (!silent) {
      showToast('No model is loaded. Choose a starter pack, enter part IDs, or import complete.zip.');
    }
    return { fetchedParts: 0, fetchedHelpers: 0, fetched: 0, fetchedTex: 0, processed: 0, total: 0, networkBlocked: false, alreadyLoaded: true, canceled: false };
  }

  const rootPartIds: any[] = [];
  if (parsedOverride) {
    for (const pid of collectLeafPartIdsFromParsed(parsedOverride)) {
      if (pid) rootPartIds.push(pid);
    }
  } else if (mode === 'model_missing' && state.model) {
    for (const { step } of getAllSteps(state.model)) {
      for (const p of step.parts) {
        const leaves = p.children && p.children.length > 0 ? p.children : [p];
        for (const lf of leaves) {
          if (lf?.p) rootPartIds.push(lf.p);
        }
      }
    }
  } else if (Array.isArray(opts.partIds)) {
    for (const pid of opts.partIds) {
      if (pid) rootPartIds.push(pid);
    }
  }

  if (rootPartIds.length === 0) {
    if (!silent) showToast('No part IDs to fetch.');
    return { fetchedParts: 0, fetchedHelpers: 0, fetched: 0, fetchedTex: 0, processed: 0, total: 0, networkBlocked: false, alreadyLoaded: true, canceled: false };
  }

  fetchPartsInFlight = true;
  fetchCancelRequested = false;
  activeFetchAbortCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;

  const progWrap: any = document.getElementById('libProgressWrap');
  const progLabel: any = document.getElementById('libProgressLabel');
  const progPct: any = document.getElementById('libProgressPct');
  const progBar: any = document.getElementById('libProgressBar');
  const cancelBtn: any = document.getElementById('libCancelOpBtn');

  if (!silent && progWrap) {
    progWrap.classList.remove('hidden');
    if (progLabel) progLabel.textContent = `Checking ${label}…`;
    if (progPct) progPct.textContent = '0%';
    if (progBar) progBar.style.width = '0%';
    if (cancelBtn) {
      cancelBtn.classList.remove('hidden');
      cancelBtn.disabled = false;
      cancelBtn.textContent = 'Cancel';
    }
  }
  if (!silent || parsedOverride || opts.clearNotFound) {
    // Manual, pre-import, or explicit retry clears session 404 cache so switching mirrors or reconnecting retries cleanly
    notFoundDatCache.clear();
  }
  if (onProgress) onProgress({ phase: 'scan', fetched: 0, fetchedTex: 0, processed: 0, total: 0, pct: 0 });

  const startingModelRef = state.model;
  const mirrors = getSelectedMirrorConfigs();
  const db = await openSessionDB().catch(() => null);
  let fetchedParts = 0;
  let fetchedHelpers = 0;
  const newlyFetchedTexKeys: string[] = [];

  try {
    const res: any = await fetchLDrawDependencyGraph({
      rootPartIds,
      mirrors,
      getDirectLoadedLines: getDirectLoadedDatLines,
      getFallbacks: getPartIdFallbacks,
      preferUnofficial: isCatalogUnofficialPart,
      resolveOnSiteDat: (k: any, sig: any) => onSitePartsChunks.resolveDat(k, sig),
      hasTexture: (texName: any) => Boolean(textureStore.lookupByName(texName)),
      notFoundCache: notFoundDatCache,
      onDatLoaded: (storeKey: any, _reqKey: any, text: any) => {
        registerUserLibDat(storeKey, text);
        const kind = classifyDatEntryKind(storeKey, userLibRaw.get(storeKey), userLibTitles.get(storeKey));
        if (kind === 'part') fetchedParts++;
        else fetchedHelpers++;
      },
      onTextureLoaded: (texName: any, b64: any) => {
        const normName = normalizeTextureName(texName) || texName;
        const key = textureStore.registerBase64Texture(b64, { name: normName, source: 'library' });
        if (key) newlyFetchedTexKeys.push(key);
      },
      onBatchComplete: (datBatch: any, texBatch: any) => persistLibraryBatchToDb(db, datBatch, texBatch),
      onProgress: ({ fetched, texturesFetched = 0, processed, total }: any) => {
        const pct = Math.min(99, Math.round((processed / Math.max(1, total)) * 100));
        if (!silent) {
          const helperTxt = fetchedHelpers > 0 ? ` + ${fetchedHelpers} subparts` : '';
          if (progLabel) progLabel.textContent = `Fetching ${label}: ${fetchedParts} part${fetchedParts === 1 ? '' : 's'}${helperTxt} (${processed}/${total} files)…`;
          if (progPct) progPct.textContent = pct + '%';
          if (progBar) progBar.style.width = pct + '%';
        }
        if (onProgress) {
          onProgress({ phase: 'parts', fetched, fetchedTex: texturesFetched, processed, total, pct });
        }
      },
      concurrency: 16,
      maxQueue: maxFiles,
      timeoutMs: 8000,
      signal: activeFetchAbortCtrl?.signal,
    });

    if (res.alreadyComplete) {
      if (!silent) {
        showToast(mode === 'model_missing'
          ? 'All parts in this model already have exact 3D shapes loaded!'
          : 'All requested parts are already saved in your Bricks Library!');
      }
      return { fetchedParts: 0, fetchedHelpers: 0, fetched: 0, fetchedTex: 0, processed: 0, total: 0, networkBlocked: false, alreadyLoaded: true, canceled: false };
    }

    if (res.networkBlocked) {
      if (!silent) showToast('Online fetch is blocked or offline. Use Import .zip / .dat for offline libraries.');
      return { fetchedParts: 0, fetchedHelpers: 0, fetched: res.fetched, fetchedTex: res.texturesFetched || 0, processed: res.processed, total: res.total, networkBlocked: true, alreadyLoaded: false, canceled: false };
    }

    if (newlyFetchedTexKeys.length > 0) {
      await textureStore.predecodeKeys(newlyFetchedTexKeys);
    }
    const totalDatFetched = fetchedParts + fetchedHelpers;
    const fetchedTex = res.texturesFetched || 0;
    if (totalDatFetched > 0 || fetchedTex > 0) {
      invalidateLibraryRenderCaches();
      updateLibraryStatusUI();
      if (!opts.skipModelRebuild && !parsedOverride && state.model && (!startingModelRef || state.model === startingModelRef)) {
        if (totalDatFetched > 0 && state.model._parsed) {
          const prevProjectId = state.model._projectId;
          const prevTitle = state.model.title;
          const nextPlan = refreshSubdivisionPlanForParsed(state.model._parsed, state.model._subdivisionPlan || null);
          state.model = buildManualFromParsed(state.model._parsed, state.model._mode || 'auto', nextPlan);
          if (prevProjectId) state.model._projectId = prevProjectId;
          if (prevTitle) state.model.title = prevTitle;
          if (lastSourceRecord && nextPlan) {
            lastSourceRecord = { ...lastSourceRecord, subdivisionPlan: nextPlan };
            dbPut('lastModel', lastSourceRecord);
          }
        }
        computeModelDiagnostics();
        deps.getRenderAll()();
      }
    }
    if (onProgress) onProgress({ phase: 'done', fetched: res.fetched, fetchedTex, processed: res.processed, total: res.total, pct: 100 });
    if (!silent) {
      const totalFetched = totalDatFetched + fetchedTex;
      if (fetchCancelRequested || res.aborted) {
        showToast(totalDatFetched > 0
          ? `Canceled download. Saved ${fetchedParts} part${fetchedParts === 1 ? '' : 's'}${fetchedHelpers > 0 ? ` (+${fetchedHelpers} subparts/primitives)` : ''} so far.`
          : 'Download canceled.');
      } else if (totalFetched > 0) {
        const helperPart = fetchedHelpers > 0 ? ` (+${fetchedHelpers} subpart${fetchedHelpers === 1 ? '' : 's'}/primitive${fetchedHelpers === 1 ? '' : 's'})` : '';
        const texPart = fetchedTex > 0 ? ` and ${fetchedTex} decal texture${fetchedTex === 1 ? '' : 's'}` : '';
        showToast(`Fetched ${fetchedParts} part${fetchedParts === 1 ? '' : 's'}${helperPart}${texPart} from public LDraw library.`);
      } else {
        showToast('No matching parts found at that public source.');
      }
    }
    return { fetchedParts, fetchedHelpers, fetched: res.fetched, fetchedTex, processed: res.processed, total: res.total, networkBlocked: false, alreadyLoaded: false, canceled: Boolean(fetchCancelRequested || res.aborted) };
  } finally {
    fetchPartsInFlight = false;
    fetchCancelRequested = false;
    activeFetchAbortCtrl = null;
    if (!silent && progWrap) progWrap.classList.add('hidden');
    syncMenuControls();
  }
}

async function fetchMissingPartsOnline(fetchOpts: any = {}) {
  return fetchPartsOnline({
    mode: 'model_missing',
    silent: Boolean(fetchOpts && fetchOpts.silent),
    parsed: fetchOpts && fetchOpts.parsed ? fetchOpts.parsed : null,
    onProgress: fetchOpts && typeof fetchOpts.onProgress === 'function' ? fetchOpts.onProgress : null,
    label: fetchOpts?.parsed?.title
      ? `${fetchOpts.parsed.title} parts`
      : (state.model?.title ? `${state.model.title} parts` : 'missing model parts'),
  });
}

// ---- DEDICATED BRICKS LIBRARY SCREEN (BROWSE, SEARCH, 3D PREVIEW, FETCH & MANAGE) ----
const LIB_THUMB_SIZE = 320;
const LIB_THUMB_AZ = 34;
const LIB_THUMB_EL = 22;
const LIB_INSPECTOR_SIZE = 880;

function getLibPartThumbCamera(partId: any) {
  const def = resolvePart(partId);
  return resolvePartThumbCamera(
    { id: partId, name: def?.name, shape: def?.shape },
    LIB_THUMB_AZ,
    LIB_THUMB_EL,
  );
}

function getLibRenderStyleState() {
  const stepLighting = sanitizeStepLightingMode(
    state.stepLighting,
    state.highQualityStepRender ? 'studio' : 'none',
  );
  const starkBlackOutlines = Boolean(state.starkBlackOutlines);
  const outlineLineWeight = starkBlackOutlines
    ? sanitizeLineWeight(state.outlineLineWeight, 'medium')
    : 'light';
  return {
    stepLighting,
    starkBlackOutlines,
    outlineLineWeight,
    styleKey: `${stepLighting}:${starkBlackOutlines ? `sb_${outlineLineWeight}` : 'def'}`,
  };
}

function buildLibThumbCacheKey(
  partId: any,
  colorId: any,
  size = LIB_THUMB_SIZE,
  az = LIB_THUMB_AZ,
  el = LIB_THUMB_EL,
  styleKey = getLibRenderStyleState().styleKey,
) {
  return `${partId}:${colorId}:${size}:${az}:${el}:${styleKey}`;
}

function drawLibPartMesh(mesh: any, size: any, az: any, el: any, style = getLibRenderStyleState()) {
  if (style.stepLighting === 'studio') {
    const photo = getStudioPhotoEngine();
    if (photo && photo.isAvailable()) {
      const maxDim = Math.max(512, Math.min(4096, photo.getMaxDimension() || 4096));
      const clamped = clampRenderDimensions(size, size, maxDim, maxDim * maxDim, 128);
      const rendered = photo.renderToCanvas(mesh, {
        projection: 'ortho',
        azDeg: az,
        elDeg: el,
        width: clamped.width,
        height: clamped.height,
        zoom: 1.08,
        showFloor: false,
        lineAlpha: 1.0,
        boldLines: style.starkBlackOutlines,
        outlineLineWeight: style.outlineLineWeight,
        highlightLineWeight: 'medium',
        darkBackground: false,
        keepUpright: true,
        getTextureImage: (texKey: any) => textureStore.getDecodedImage(texKey),
      });
      if (rendered) return rendered;
    }
    snapshotEngine.draw(mesh, size, size, az, el, 1.0, 0, {
      tightFit: true,
      heroShading: true,
      keepUpright: true,
      starkBlackOutlines: style.starkBlackOutlines,
      outlineLineWeight: style.outlineLineWeight,
      lineAlpha: style.starkBlackOutlines ? 1.0 : 0.52,
    });
    return snapshotEngine.canvas;
  }
  snapshotEngine.draw(mesh, size, size, az, el, 1.0, 0, {
    tightFit: true,
    keepUpright: true,
    unlit: style.stepLighting === 'none',
    starkBlackOutlines: style.starkBlackOutlines,
    outlineLineWeight: style.outlineLineWeight,
  });
  return snapshotEngine.canvas;
}

function renderPartPreviewDataUrl(partId: any, colorId: any, size = LIB_THUMB_SIZE, az = 38, el = 24) {
  const style = getLibRenderStyleState();
  const cacheKey = buildLibThumbCacheKey(partId, colorId, size, az, el, style.styleKey);
  if (libThumbCache.has(cacheKey)) return libThumbCache.get(cacheKey);
  const rawPart = { id: `lib_${partId}`, p: partId, c: colorId, x: 0, y: 0, z: 0, r: R_ID };
  const samplePart = normalizeCompositeThumbPart(rawPart, (pid: any) => resolvePart(pid).name, computeWorldBox);
  const isStudio = style.stepLighting === 'studio';
  const mesh = buildMeshBuffers([], [samplePart], {
    highlightNew: false,
    fadePrev: false,
    showArrows: false,
    starkBlackOutlines: style.starkBlackOutlines,
    ...(isStudio ? { heroQuality: true, includeHeroEdges: true } : {}),
    accent: '#1a73e8',
  });
  const srcCanvas = drawLibPartMesh(mesh, size, az, el, style);
  const url = srcCanvas.toDataURL('image/png');
  if (libThumbCache.size > 320) {
    const oldestKey = libThumbCache.keys().next().value;
    if (oldestKey !== undefined) libThumbCache.delete(oldestKey);
  }
  libThumbCache.set(cacheKey, url);
  return url;
}

function getOrBuildLibPreviewMesh(partId: any, colorId: any, style = getLibRenderStyleState()) {
  const isStudio = style.stepLighting === 'studio';
  const key = `${partId}:${colorId}:${isStudio ? 'studio' : 'std'}:${style.starkBlackOutlines ? 'sb' : 'def'}`;
  if (libPreviewMeshCache.key === key && libPreviewMeshCache.mesh) {
    return libPreviewMeshCache.mesh;
  }
  const rawPart = { id: `lib_${partId}`, p: partId, c: colorId, x: 0, y: 0, z: 0, r: R_ID };
  const samplePart = normalizeCompositeThumbPart(rawPart, (pid: any) => resolvePart(pid).name, computeWorldBox);
  const mesh = buildMeshBuffers([], [samplePart], {
    highlightNew: false,
    fadePrev: false,
    showArrows: false,
    starkBlackOutlines: style.starkBlackOutlines,
    ...(isStudio ? { heroQuality: true, includeHeroEdges: true } : {}),
    accent: '#1a73e8',
  });
  libPreviewMeshCache = { key, mesh };
  return mesh;
}

function drawLibPreviewCanvas(partId: any, colorId: any, hiRes: any = true) {
  const canvas: any = document.getElementById('libPreviewCanvas');
  if (!canvas) return;
  const ctx: any = canvas.getContext('2d');
  if (!ctx) return;
  const renderSize = hiRes ? LIB_INSPECTOR_SIZE : 440;
  const style = getLibRenderStyleState();
  const mesh = getOrBuildLibPreviewMesh(partId, colorId, style);
  const srcCanvas = drawLibPartMesh(mesh, renderSize, libUiState.previewAz, libUiState.previewEl, style);
  if (canvas.width !== renderSize || canvas.height !== renderSize) {
    canvas.width = renderSize;
    canvas.height = renderSize;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(srcCanvas, 0, 0, srcCanvas.width, srcCanvas.height, 0, 0, canvas.width, canvas.height);
}

function hasLocalLibGeometry(pid: any) {
  return embeddedDatRaw.has(pid) || userLibRaw.has(pid) || Boolean(PARTS_CATALOG[pid]);
}

function setLibThumbCardState(imgEl: any, status: any) {
  const loader = imgEl?.parentElement?.querySelector('[data-lib-thumb-loader]');
  if (!loader) return;
  if (status === 'ready') {
    loader.classList.add('hidden');
    return;
  }
  loader.classList.remove('hidden');
  loader.innerHTML = status === 'offline'
    ? `<span class="text-[10px] font-medium text-[var(--muted-foreground)] opacity-75">Offline</span>`
    : `<span class="text-[10px] font-medium text-[var(--muted-foreground)] opacity-75">Unavailable</span>`;
}

function stopLibThumbQueue() {
  libThumbQueue = [];
  if (libThumbRafId) {
    cancelAnimationFrame(libThumbRafId);
    libThumbRafId = 0;
  }
  if (libThumbObserver) {
    libThumbObserver.disconnect();
    libThumbObserver = null;
  }
  if (libScrollObserver) {
    libScrollObserver.disconnect();
    libScrollObserver = null;
  }
  if (libThumbFetchAbortCtrl) {
    libThumbFetchAbortCtrl.abort();
    libThumbFetchAbortCtrl = null;
  }
  libThumbFetchPending.clear();
  libThumbFetchOrder = [];
  libThumbFetchInFlight.clear();
  libThumbFetchRunning = false;
  libThumbFetchPumpScheduled = false;
}

function flushLibThumbQueue() {
  libThumbRafId = 0;
  if (!isBricksLibraryModalOpen() || libUiState.tab !== 'browse') {
    libThumbQueue = [];
    return;
  }
  const budget = 4;
  let rendered = 0;
  while (libThumbQueue.length > 0 && rendered < budget) {
    const imgEl = libThumbQueue.shift();
    if (!imgEl || !imgEl.isConnected || imgEl.dataset.loaded === '1') continue;
    const pid = imgEl.dataset.partId;
    if (!pid) continue;
    const rawCol = Number(imgEl.dataset.colorId);
    const col = Number.isFinite(rawCol) ? rawCol : getEffectivePreviewColorForPart(pid);
    try {
      const thumbCam = getLibPartThumbCamera(pid);
      imgEl.src = renderPartPreviewDataUrl(pid, col, LIB_THUMB_SIZE, thumbCam.az, thumbCam.el);
      imgEl.dataset.loaded = '1';
      imgEl.classList.remove('opacity-0');
      setLibThumbCardState(imgEl, 'ready');
    } catch (_: any) {}
    rendered++;
  }
  if (libThumbQueue.length > 0) {
    libThumbRafId = requestAnimationFrame(flushLibThumbQueue);
  }
}

function scheduleLibThumbFetchPump() {
  if (libThumbFetchRunning || libThumbFetchPumpScheduled || libThumbFetchNetworkBlocked) return;
  if (!isBricksLibraryModalOpen() || libUiState.tab !== 'browse') return;
  libThumbFetchPumpScheduled = true;
  setTimeout(() => {
    libThumbFetchPumpScheduled = false;
    void pumpLibThumbFetchQueue();
  }, 40);
}

function requestPriorityLibPartFetch(pid: any) {
  if (!pid || hasLocalLibGeometry(pid) || libThumbFetchNetworkBlocked || notFoundDatCache.has(pid)) return;
  if (!libThumbFetchInFlight.has(pid)) {
    const idx = libThumbFetchOrder.indexOf(pid);
    if (idx > 0) libThumbFetchOrder.splice(idx, 1);
    if (idx !== 0) libThumbFetchOrder.unshift(pid);
  }
  scheduleLibThumbFetchPump();
}

async function pumpLibThumbFetchQueue() {
  if (libThumbFetchRunning || libThumbFetchNetworkBlocked) return;
  if (!isBricksLibraryModalOpen() || libUiState.tab !== 'browse') return;

  const batchIds: any[] = [];
  while (libThumbFetchOrder.length > 0 && batchIds.length < 6) {
    const pid = libThumbFetchOrder.shift();
    if (!pid || libThumbFetchInFlight.has(pid)) continue;
    const imgs = libThumbFetchPending.get(pid);
    const hasConnectedImg = Boolean(imgs && Array.from(imgs).some((el: any) => el.isConnected));
    const isSelected = libUiState.selectedId === pid;
    if (!hasConnectedImg && !isSelected) {
      libThumbFetchPending.delete(pid);
      continue;
    }
    if (hasLocalLibGeometry(pid)) {
      if (imgs) {
        for (const el of imgs) {
          if (el.isConnected) enqueueLibThumbImg(el);
        }
        libThumbFetchPending.delete(pid);
      }
      continue;
    }
    batchIds.push(pid);
  }

  if (batchIds.length === 0) return;

  libThumbFetchRunning = true;
  for (const pid of batchIds) libThumbFetchInFlight.add(pid);
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  libThumbFetchAbortCtrl = ctrl;

  try {
    const mirrors = getSelectedMirrorConfigs();
    const db = await openSessionDB().catch(() => null);
    const res: any = await fetchLDrawDependencyGraph({
      rootPartIds: batchIds,
      mirrors,
      getDirectLoadedLines: getDirectLoadedDatLines,
      getFallbacks: getPartIdFallbacks,
      preferUnofficial: isCatalogUnofficialPart,
      resolveOnSiteDat: (k: any, sig: any) => onSitePartsChunks.resolveDat(k, sig),
      hasTexture: (texName: any) => Boolean(textureStore.lookupByName(texName)),
      notFoundCache: notFoundDatCache,
      onDatLoaded: (storeKey: any, _reqKey: any, text: any) => {
        registerUserLibDat(storeKey, text);
        embeddedDatCompiled.delete(storeKey);
      },
      onTextureLoaded: (texName: any, b64: any) => {
        const normName = normalizeTextureName(texName) || texName;
        textureStore.registerBase64Texture(b64, { name: normName, source: 'library' });
      },
      onBatchComplete: (datBatch: any, texBatch: any) => persistLibraryBatchToDb(db, datBatch, texBatch),
      concurrency: 12,
      maxQueue: 250,
      timeoutMs: 8000,
      signal: ctrl?.signal,
    });

    if (ctrl?.signal?.aborted) return;

    if (res.networkBlocked) {
      libThumbFetchNetworkBlocked = true;
      for (const imgs of libThumbFetchPending.values()) {
        for (const el of imgs) {
          if (el.isConnected && el.dataset.loaded !== '1') {
            setLibThumbCardState(el, 'offline');
          }
        }
      }
      libThumbFetchPending.clear();
      libThumbFetchOrder = [];
    }

    if (res.fetched > 0 || res.texturesFetched > 0) {
      libCachedSnapshot = null;
      libPreviewMeshCache = { key: '', mesh: null };
    }

    let refreshInspector = false;
    for (const pid of batchIds) {
      const imgs = libThumbFetchPending.get(pid);
      libThumbFetchPending.delete(pid);
      if (hasLocalLibGeometry(pid)) {
        if (imgs) {
          for (const el of imgs) {
            if (el.isConnected && el.dataset.loaded !== '1') {
              libThumbQueue.push(el);
            }
          }
        }
        if (libUiState.selectedId === pid) refreshInspector = true;
      } else {
        if (imgs) {
          for (const el of imgs) {
            if (el.isConnected && el.dataset.loaded !== '1') {
              setLibThumbCardState(el, res.networkBlocked ? 'offline' : 'missing');
            }
          }
        }
        if (libUiState.selectedId === pid) refreshInspector = true;
      }
    }

    if (libThumbQueue.length > 0 && !libThumbRafId) {
      libThumbRafId = requestAnimationFrame(flushLibThumbQueue);
    }
    if (res.fetched > 0) {
      updateLibraryStatusUI();
    }
    if (refreshInspector && isBricksLibraryModalOpen()) {
      renderLibPreviewInspector();
    }
  } catch (_: any) {
    // Ignore transient background thumbnail errors
  } finally {
    for (const pid of batchIds) libThumbFetchInFlight.delete(pid);
    if (libThumbFetchAbortCtrl === ctrl) libThumbFetchAbortCtrl = null;
    libThumbFetchRunning = false;
    if (libThumbFetchOrder.length > 0 && !libThumbFetchNetworkBlocked && isBricksLibraryModalOpen() && libUiState.tab === 'browse') {
      scheduleLibThumbFetchPump();
    }
  }
}

function enqueueLibThumbImg(imgEl: any) {
  if (!imgEl || imgEl.dataset.loaded === '1') return;
  const pid = imgEl.dataset.partId;
  if (!pid) return;
  const rawCol = Number(imgEl.dataset.colorId);
  const col = Number.isFinite(rawCol) ? rawCol : getEffectivePreviewColorForPart(pid);
  const thumbCam = getLibPartThumbCamera(pid);
  const cacheKey = buildLibThumbCacheKey(pid, col, LIB_THUMB_SIZE, thumbCam.az, thumbCam.el);
  if (libThumbCache.has(cacheKey)) {
    imgEl.src = libThumbCache.get(cacheKey);
    imgEl.dataset.loaded = '1';
    imgEl.classList.remove('opacity-0');
    setLibThumbCardState(imgEl, 'ready');
    return;
  }
  if (!hasLocalLibGeometry(pid)) {
    if (libThumbFetchNetworkBlocked) {
      setLibThumbCardState(imgEl, 'offline');
      return;
    }
    if (notFoundDatCache.has(pid)) {
      setLibThumbCardState(imgEl, 'missing');
      return;
    }
    let set = libThumbFetchPending.get(pid);
    if (!set) {
      set = new Set<any>();
      libThumbFetchPending.set(pid, set);
    }
    set.add(imgEl);
    if (!libThumbFetchInFlight.has(pid) && !libThumbFetchOrder.includes(pid)) {
      libThumbFetchOrder.push(pid);
    }
    scheduleLibThumbFetchPump();
    return;
  }
  libThumbQueue.push(imgEl);
  if (!libThumbRafId) {
    libThumbRafId = requestAnimationFrame(flushLibThumbQueue);
  }
}

function observeLibThumbImgs(imgs: any, scrollRoot: any) {
  if (!imgs.length) return;
  if (typeof IntersectionObserver !== 'undefined') {
    if (!libThumbObserver) {
      libThumbObserver = new IntersectionObserver((entries: any) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            libThumbObserver?.unobserve(entry.target);
            enqueueLibThumbImg(entry.target);
          }
        }
      }, { root: scrollRoot || null, rootMargin: '140px 0px' });
    }
    for (const img of imgs) libThumbObserver.observe(img);
  } else {
    for (const img of imgs) enqueueLibThumbImg(img);
  }
}

function getSourceBadgeHtml(item: any) {
  if (item.isMissingInModel) {
    return '<span class="px-1.5 py-0.5 rounded-md text-xs font-bold bg-[var(--danger-soft)] text-[var(--danger)]">Missing</span>';
  }
  if (item.primarySource === 'embedded') {
    return '<span class="px-1.5 py-0.5 rounded-md text-xs font-bold bg-purple-500/15 text-purple-700 dark:text-purple-300">.io</span>';
  }
  if (item.primarySource === 'saved') {
    return '<span class="px-1.5 py-0.5 rounded-md text-xs font-bold bg-[var(--primary-soft)] text-[var(--primary-ink)]">LDraw</span>';
  }
  if (item.primarySource === 'official') {
    return '<span class="px-1.5 py-0.5 rounded-md text-xs font-semibold bg-sky-500/12 text-sky-700 dark:text-sky-300">Official</span>';
  }
  if (item.primarySource === 'unofficial') {
    return '<span class="px-1.5 py-0.5 rounded-md text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300">Unofficial</span>';
  }
  return '<span class="px-1.5 py-0.5 rounded-md text-xs font-semibold bg-black/6 dark:bg-white/10 text-[var(--muted-foreground)]">Built-in</span>';
}

const LIB_MODEL_MOSAIC_BG = 'conic-gradient(#c91a09 0 25%, #0055bf 25% 50%, #f2cd37 50% 75%, #237841 75% 100%)';

function getSwatchStyleAttr(col: any) {
  if (!col) return 'background:#c91a09';
  if (col.alpha !== undefined) {
    return `background:linear-gradient(135deg, ${col.hex}cc 0%, ${col.hex}88 55%, #ffffffaa 100%)`;
  }
  return `background:${col.hex}`;
}

function formatColorReadoutHtml(colorMode: any) {
  if (colorMode === 'model' && state.model) {
    return `<span class="inline-flex items-center gap-1.5 min-w-0"><span class="w-3 h-3 rounded-full border border-black/25 dark:border-white/25 shrink-0" style="background:${LIB_MODEL_MOSAIC_BG}"></span><span class="font-semibold text-[var(--foreground)] truncate">Model colors</span></span><span class="shrink-0">Per-part from model</span>`;
  }
  const colId = typeof colorMode === 'number' && Number.isFinite(colorMode) ? colorMode : 4;
  const col = COLORS[colId] || COLORS[4];
  const { modelColorCounts } = getLibrarySnapshot();
  const inModelCount = modelColorCounts?.get(colId) || 0;
  const countNote = inModelCount > 0 ? ` · ${inModelCount.toLocaleString()} in model` : '';
  return `<span class="inline-flex items-center gap-1.5 min-w-0"><span class="w-3 h-3 rounded-full border border-black/25 dark:border-white/25 shrink-0" style="${getSwatchStyleAttr(col)}"></span><span class="font-semibold text-[var(--foreground)] truncate">${escHtml(col?.name || `Color ${colId}`)}</span></span><span class="font-mono shrink-0">#${colId}${escHtml(countNote)}</span>`;
}

let libColorPickerAnchorEl: any = null;

function positionLibColorPopover(anchorEl: any = null) {
  if (!libUiState.colorPickerOpen) return;
  const popover: any = document.getElementById('libColorPopover');
  const gridBtn: any = document.getElementById('libColorPickerBtn');
  const inspectorBtn: any = document.getElementById('libInspectorColorBtn');
  const candidates = [anchorEl, libColorPickerAnchorEl, gridBtn, inspectorBtn];
  const btn = candidates.find((el: any) => el && el.isConnected && el.offsetParent !== null) || gridBtn || inspectorBtn;
  if (!popover || !btn) return;
  const rect = btn.getBoundingClientRect();
  const vv = window.visualViewport;
  const placement = computeViewportPopoverPlacement(
    { top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left },
    {
      width: vv ? vv.width : window.innerWidth,
      height: vv ? vv.height : window.innerHeight,
      offsetLeft: vv ? vv.offsetLeft : 0,
      offsetTop: vv ? vv.offsetTop : 0,
      layoutHeight: window.innerHeight,
    },
    { preferredWidth: 336, maxHeight: 460, minComfortableHeight: 260, margin: 12, gap: 6 },
  );
  popover.style.left = `${placement.left}px`;
  popover.style.width = `${placement.width}px`;
  popover.style.maxHeight = `${placement.maxHeight}px`;
  if (placement.top !== null) {
    popover.style.top = `${placement.top}px`;
    popover.style.bottom = 'auto';
  } else {
    popover.style.top = 'auto';
    popover.style.bottom = `${placement.bottom ?? 12}px`;
  }
}

function formatColorFilterReadoutHtml(colorId: any) {
  if (colorId === null || colorId === undefined) {
    const indexedCount = deps.getPartColorsCatalog()?.byPart.size || 0;
    const note = indexedCount > 0 ? `${indexedCount.toLocaleString()} parts indexed` : 'No color filter';
    return `<span class="inline-flex items-center gap-1.5 min-w-0"><span class="w-3 h-3 rounded-full border border-black/25 dark:border-white/25 shrink-0" style="background:${LIB_MODEL_MOSAIC_BG}"></span><span class="font-semibold text-[var(--foreground)] truncate">All Colors</span></span><span class="font-mono shrink-0">${escHtml(note)}</span>`;
  }
  const col = COLORS[colorId] || COLORS[4];
  const availCount = deps.getPartColorsCatalog()?.partCountByColor.get(colorId) || 0;
  const countNote = availCount > 0 ? ` · ${availCount.toLocaleString()} part${availCount === 1 ? '' : 's'}` : '';
  return `<span class="inline-flex items-center gap-1.5 min-w-0"><span class="w-3 h-3 rounded-full border border-black/25 dark:border-white/25 shrink-0" style="${getSwatchStyleAttr(col)}"></span><span class="font-semibold text-[var(--foreground)] truncate">${escHtml(col?.name || `Color ${colorId}`)}</span></span><span class="font-mono shrink-0">#${colorId}${escHtml(countNote)}</span>`;
}

function positionLibColorFilterPopover() {
  if (!libUiState.colorFilterOpen) return;
  const popover: any = document.getElementById('libColorFilterPopover');
  const btn: any = document.getElementById('libColorFilterBtn');
  if (!popover || !btn) return;
  const rect = btn.getBoundingClientRect();
  const vv = window.visualViewport;
  const placement = computeViewportPopoverPlacement(
    { top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left },
    {
      width: vv ? vv.width : window.innerWidth,
      height: vv ? vv.height : window.innerHeight,
      offsetLeft: vv ? vv.offsetLeft : 0,
      offsetTop: vv ? vv.offsetTop : 0,
      layoutHeight: window.innerHeight,
    },
    { preferredWidth: 344, maxHeight: 460, minComfortableHeight: 260, margin: 12, gap: 6 },
  );
  popover.style.left = `${placement.left}px`;
  popover.style.width = `${placement.width}px`;
  popover.style.maxHeight = `${placement.maxHeight}px`;
  if (placement.top !== null) {
    popover.style.top = `${placement.top}px`;
    popover.style.bottom = 'auto';
  } else {
    popover.style.top = 'auto';
    popover.style.bottom = `${placement.bottom ?? 12}px`;
  }
}

function setLibColorFilterOpen(open: any) {
  libUiState.colorFilterOpen = Boolean(open);
  if (libUiState.colorFilterOpen && libUiState.colorPickerOpen) {
    setLibColorPickerOpen(false);
  }
  const popover: any = document.getElementById('libColorFilterPopover');
  const btn: any = document.getElementById('libColorFilterBtn');
  if (popover) popover.classList.toggle('hidden', !libUiState.colorFilterOpen);
  if (btn) btn.setAttribute('aria-expanded', libUiState.colorFilterOpen ? 'true' : 'false');
  if (libUiState.colorFilterOpen) {
    void ensurePartColorsCatalog();
    renderLibColorFilterControls();
    positionLibColorFilterPopover();
    const searchEl: any = document.getElementById('libColorFilterSearchInput');
    if (searchEl) {
      searchEl.value = libUiState.colorFilterQuery;
      const isFinePointer = !window.matchMedia || window.matchMedia('(pointer: fine)').matches;
      if (isFinePointer) {
        requestAnimationFrame(() => searchEl.focus());
      }
    }
    requestAnimationFrame(() => positionLibColorFilterPopover());
  }
}

function applyLibColorFilter(nextColorId: any, closeAfter: any = true) {
  const normalized = typeof nextColorId === 'number' && Number.isFinite(nextColorId) ? nextColorId : null;
  if (normalized !== libUiState.colorFilter) {
    if (normalized !== null) {
      if (libUiState.colorFilter === null && libUiState.previewColorBeforeFilter === null) {
        libUiState.previewColorBeforeFilter = libUiState.previewColor;
      }
      libUiState.colorFilter = normalized;
      libUiState.previewColor = normalized;
    } else {
      libUiState.colorFilter = null;
      if (libUiState.previewColorBeforeFilter !== null) {
        libUiState.previewColor = libUiState.previewColorBeforeFilter;
        libUiState.previewColorBeforeFilter = null;
      }
    }
    renderLibColorSwatches();
    renderLibBrowseTab(true);
    renderLibPreviewInspector();
  }
  if (closeAfter) {
    setLibColorFilterOpen(false);
  }
  renderLibColorFilterControls();
}

function renderLibColorFilterControls() {
  const btn: any = document.getElementById('libColorFilterBtn');
  const btnSwatch: any = document.getElementById('libColorFilterBtnSwatch');
  const btnLabel: any = document.getElementById('libColorFilterBtnLabel');
  const clearBtn: any = document.getElementById('libColorFilterClearBtn');
  const popover: any = document.getElementById('libColorFilterPopover');
  const activeColId = libUiState.colorFilter;
  const isFiltering = activeColId !== null;
  const activeCol = isFiltering ? (COLORS[activeColId] || COLORS[4]) : null;

  if (btnSwatch) {
    btnSwatch.setAttribute(
      'style',
      isFiltering ? getSwatchStyleAttr(activeCol) : `background:${LIB_MODEL_MOSAIC_BG}`,
    );
  }
  if (btnLabel) {
    btnLabel.textContent = isFiltering ? (activeCol?.name || `Color ${activeColId}`) : 'All Colors';
  }
  if (btn) {
    btn.setAttribute('aria-expanded', libUiState.colorFilterOpen ? 'true' : 'false');
    btn.classList.toggle('border-[var(--primary)]', isFiltering);
    btn.classList.toggle('bg-[var(--primary-soft)]', isFiltering);
    btn.classList.toggle('text-[var(--primary-ink)]', isFiltering);
    btn.classList.toggle('border-[var(--border)]', !isFiltering);
    btn.classList.toggle('bg-[var(--surface-sunken)]', !isFiltering);
  }
  if (clearBtn) {
    clearBtn.classList.toggle('hidden', !isFiltering);
  }
  if (!popover || !libUiState.colorFilterOpen) return;

  const allBtn: any = document.getElementById('libColorFilterAllBtn');
  const allBadge: any = document.getElementById('libColorFilterAllBadge');
  if (allBtn) {
    allBtn.className = `w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
      !isFiltering
        ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary-ink)]'
        : 'border-[var(--border)] bg-[var(--surface-sunken)] hover:border-[var(--primary-border)] text-[var(--foreground)]'
    }`;
  }
  if (allBadge) {
    allBadge.textContent = !isFiltering ? 'Active' : 'Reset';
  }

  const sectionsEl: any = document.getElementById('libColorFilterSections');
  const readoutEl: any = document.getElementById('libColorFilterReadout');
  const { modelColorCounts } = getLibrarySnapshot();

  if (sectionsEl) {
    if (!deps.getPartColorsCatalog() && deps.getPartColorsCatalogPromise()) {
      sectionsEl.innerHTML = `<div class="py-6 text-center text-xs text-[var(--muted-foreground)]">Loading part color availability…</div>`;
    } else {
      const sections = buildLibraryColorPalette(COLORS, {
        modelColorCounts: state.model ? modelColorCounts : null,
        availablePartCounts: deps.getPartColorsCatalog()?.partCountByColor || null,
        onlyAvailable: Boolean(deps.getPartColorsCatalog()),
        query: libUiState.colorFilterQuery,
      });
      if (sections.length === 0) {
        sectionsEl.innerHTML = `<div class="py-6 text-center text-xs text-[var(--muted-foreground)]">No available colors matching “${escHtml(libUiState.colorFilterQuery)}”</div>`;
      } else {
        sectionsEl.innerHTML = sections.map((sec: any) => {
          const swatches = sec.colors.map((c: any) => {
            const active = activeColId === c.id;
            const partNote = c.availablePartCount ? ` — ${c.availablePartCount.toLocaleString()} parts` : '';
            const title = `${c.name} (#${c.id})${partNote}`;
            return `<button type="button" data-lib-filter-color="${c.id}" title="${escHtml(title)}" aria-label="${escHtml(title)}" class="w-6 h-6 rounded-md border transition cursor-pointer ${active ? 'ring-2 ring-[var(--primary)] ring-offset-1 ring-offset-[var(--card)] scale-110 border-white/90 z-10' : 'border-black/25 dark:border-white/25 hover:scale-110'}" style="${getSwatchStyleAttr(c)}"></button>`;
          }).join('');
          return `
            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                <span>${escHtml(sec.label)}</span>
                <span class="font-mono font-normal">${sec.colors.length}</span>
              </div>
              <div class="grid grid-cols-10 gap-1.5">${swatches}</div>
            </div>
          `;
        }).join('');
      }
    }
  }

  if (readoutEl) {
    readoutEl.innerHTML = formatColorFilterReadoutHtml(activeColId);
  }

  popover.querySelectorAll('button[data-lib-filter-color]').forEach((swBtn: any) => {
    const colId = Number(swBtn.getAttribute('data-lib-filter-color'));
    swBtn.onclick = () => {
      applyLibColorFilter(colId, true);
    };
    swBtn.onmouseenter = () => {
      if (readoutEl) readoutEl.innerHTML = formatColorFilterReadoutHtml(colId);
    };
    swBtn.onmouseleave = () => {
      if (readoutEl) readoutEl.innerHTML = formatColorFilterReadoutHtml(activeColId);
    };
  });
}

function setLibColorPickerOpen(open: any, anchorEl: any = null) {
  libUiState.colorPickerOpen = Boolean(open);
  libColorPickerAnchorEl = libUiState.colorPickerOpen ? anchorEl : null;
  if (libUiState.colorPickerOpen && libUiState.colorFilterOpen) {
    setLibColorFilterOpen(false);
  }
  const popover: any = document.getElementById('libColorPopover');
  const btn: any = document.getElementById('libColorPickerBtn');
  if (popover) popover.classList.toggle('hidden', !libUiState.colorPickerOpen);
  if (btn) btn.setAttribute('aria-expanded', libUiState.colorPickerOpen ? 'true' : 'false');
  if (libUiState.colorPickerOpen) {
    renderLibColorSwatches();
    positionLibColorPopover(anchorEl);
    const searchEl: any = document.getElementById('libColorSearchInput');
    if (searchEl) {
      searchEl.value = libUiState.colorQuery;
      const isFinePointer = !window.matchMedia || window.matchMedia('(pointer: fine)').matches;
      if (isFinePointer) {
        requestAnimationFrame(() => searchEl.focus());
      }
    }
    requestAnimationFrame(() => positionLibColorPopover());
  }
}

function applyLibPreviewColor(nextColor: any, closeAfter: any = true) {
  if (nextColor !== libUiState.previewColor) {
    libUiState.previewColor = nextColor;
    renderLibBrowseTab(false);
    renderLibPreviewInspector();
  }
  if (closeAfter) {
    setLibColorPickerOpen(false);
  }
  renderLibColorSwatches();
}

function renderLibColorSwatches() {
  const btnSwatch: any = document.getElementById('libColorBtnSwatch');
  const btnLabel: any = document.getElementById('libColorBtnLabel');
  const popover: any = document.getElementById('libColorPopover');
  const btn: any = document.getElementById('libColorPickerBtn');
  const isModelMode = libUiState.previewColor === 'model' && Boolean(state.model);
  const activeColId = typeof libUiState.previewColor === 'number' ? libUiState.previewColor : 4;
  const activeCol = COLORS[activeColId] || COLORS[4];

  if (btnSwatch) {
    btnSwatch.setAttribute('style', isModelMode ? `background:${LIB_MODEL_MOSAIC_BG}` : getSwatchStyleAttr(activeCol));
  }
  if (btnLabel) {
    btnLabel.textContent = isModelMode ? 'Model colors' : (activeCol?.name || `Color ${activeColId}`);
  }
  if (btn) {
    btn.setAttribute('aria-expanded', libUiState.colorPickerOpen ? 'true' : 'false');
  }
  if (!popover || !libUiState.colorPickerOpen) return;

  const { modelColorCounts } = getLibrarySnapshot();
  const modelModeWrap: any = document.getElementById('libColorModelModeWrap');
  if (modelModeWrap) {
    if (state.model) {
      modelModeWrap.classList.remove('hidden');
      modelModeWrap.innerHTML = `
        <button type="button" data-lib-color="model" class="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${isModelMode ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary-ink)]' : 'border-[var(--border)] bg-[var(--surface-sunken)] hover:border-[var(--primary-border)] text-[var(--foreground)]'}">
          <span class="inline-flex items-center gap-2 min-w-0">
            <span class="w-4 h-4 rounded-full border border-black/25 dark:border-white/25 shrink-0" style="background:${LIB_MODEL_MOSAIC_BG}"></span>
            <span class="truncate">Match model colors</span>
          </span>
          <span class="text-[11px] font-normal text-[var(--muted-foreground)] shrink-0">${isModelMode ? 'Active' : 'Auto'}</span>
        </button>
      `;
    } else {
      modelModeWrap.classList.add('hidden');
      modelModeWrap.innerHTML = '';
    }
  }

  const sectionsEl: any = document.getElementById('libColorPaletteSections');
  const readoutEl: any = document.getElementById('libColorHoverReadout');
  const sections = buildLibraryColorPalette(COLORS, {
    modelColorCounts: state.model ? modelColorCounts : null,
    query: libUiState.colorQuery,
  });

  if (sectionsEl) {
    if (sections.length === 0) {
      sectionsEl.innerHTML = `<div class="py-6 text-center text-xs text-[var(--muted-foreground)]">No LDraw colors matching “${escHtml(libUiState.colorQuery)}”</div>`;
    } else {
      sectionsEl.innerHTML = sections.map((sec: any) => {
        const swatches = sec.colors.map((c: any) => {
          const active = !isModelMode && libUiState.previewColor === c.id;
          const title = `${c.name} (#${c.id})${c.countInModel ? ` — ${c.countInModel} in model` : ''}`;
          return `<button type="button" data-lib-color="${c.id}" title="${escHtml(title)}" aria-label="${escHtml(title)}" class="aspect-square w-full rounded-md border transition cursor-pointer ${active ? 'ring-2 ring-[var(--primary)] ring-offset-1 ring-offset-[var(--card)] scale-110 border-white/90 z-10' : 'border-black/25 dark:border-white/25 hover:scale-110'}" style="${getSwatchStyleAttr(c)}"></button>`;
        }).join('');
        return `
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              <span>${escHtml(sec.label)}</span>
              <span class="font-mono font-normal">${sec.colors.length}</span>
            </div>
            <div class="grid grid-cols-10 gap-1.5">${swatches}</div>
          </div>
        `;
      }).join('');
    }
  }

  if (readoutEl) {
    readoutEl.innerHTML = formatColorReadoutHtml(isModelMode ? 'model' : activeColId);
  }

  popover.querySelectorAll('button[data-lib-color]').forEach((swBtn: any) => {
    const rawVal = swBtn.getAttribute('data-lib-color');
    const parsedVal = rawVal === 'model' ? 'model' : Number(rawVal);
    swBtn.onclick = () => {
      applyLibPreviewColor(parsedVal, true);
    };
    swBtn.onmouseenter = () => {
      if (readoutEl) readoutEl.innerHTML = formatColorReadoutHtml(parsedVal);
    };
    swBtn.onmouseleave = () => {
      if (readoutEl) readoutEl.innerHTML = formatColorReadoutHtml(isModelMode ? 'model' : activeColId);
    };
  });
}

function syncLibMobilePreviewPageState(isPreviewActive: any) {
  const active = Boolean(isPreviewActive) && libUiState.tab === 'browse';
  const tabsBar: any = document.getElementById('libTopTabsBar');
  const filtersBar: any = document.getElementById('libBrowseFiltersBar');
  const gridWrap: any = document.getElementById('libBrowseGridWrap');
  const previewPane: any = document.getElementById('libPreviewPane');

  if (active && !libUiState.mobilePreviewPageActive && gridWrap) {
    libUiState.browseScrollTop = gridWrap.scrollTop;
  }
  const returningToList = !active && libUiState.mobilePreviewPageActive;
  libUiState.mobilePreviewPageActive = active;

  if (tabsBar) {
    tabsBar.classList.toggle('hidden', active);
    tabsBar.classList.toggle('flex', !active);
    tabsBar.classList.toggle('md:flex', active);
  }
  if (filtersBar) {
    filtersBar.classList.toggle('hidden', active);
    filtersBar.classList.toggle('md:block', active);
  }
  if (gridWrap) {
    gridWrap.classList.toggle('hidden', active);
    gridWrap.classList.toggle('md:block', active);
  }
  if (previewPane) {
    previewPane.classList.toggle('hidden', !active);
    previewPane.classList.toggle('flex', active);
    previewPane.classList.add('md:flex');
    if (active) previewPane.scrollTop = 0;
  }
  if (returningToList && gridWrap && libUiState.browseScrollTop > 0) {
    const savedScroll = libUiState.browseScrollTop;
    requestAnimationFrame(() => {
      gridWrap.scrollTop = savedScroll;
    });
  }
}

function closeLibPartPreview() {
  libUiState.selectedId = null;
  setLibColorPickerOpen(false);
  const gridEl: any = document.getElementById('libBrowseGrid');
  if (gridEl) {
    gridEl.querySelectorAll('button[data-lib-part]').forEach((card: any) => {
      card.classList.remove('border-[var(--primary)]', 'ring-2', 'ring-[var(--primary-border)]', 'bg-[var(--primary-soft)]');
      card.classList.add('border-[var(--border)]', 'bg-[var(--background)]');
    });
  }
  renderLibPreviewInspector();
}

function renderLibPreviewInspector() {
  const pane: any = document.getElementById('libPreviewPane');
  const emptyEl: any = document.getElementById('libPreviewEmpty');
  const detailEl: any = document.getElementById('libPreviewDetail');
  const canvasEl: any = document.getElementById('libPreviewCanvas');
  const loadingEl: any = document.getElementById('libPreviewLoading');
  const hintEl: any = document.getElementById('libPreviewOrbitHint');
  const metaEl: any = document.getElementById('libPreviewMeta');
  const actionsEl: any = document.getElementById('libPreviewActions');
  if (!pane || !emptyEl || !detailEl || !canvasEl || !metaEl || !actionsEl) return;

  const { items } = getLibrarySnapshot();
  const item = libUiState.selectedId ? items.find((x: any) => x.id === libUiState.selectedId) : null;

  if (!item) {
    emptyEl.classList.remove('hidden');
    detailEl.classList.add('hidden');
    syncLibMobilePreviewPageState(false);
    return;
  }

  syncLibMobilePreviewPageState(true);
  emptyEl.classList.add('hidden');
  detailEl.classList.remove('hidden');

  const effectiveColor = getEffectivePreviewColorForPart(item.id);
  const onlineOnly = isOnlineOnlyItem(item);
  const isFetchingSelected =
    onlineOnly &&
    !libThumbFetchNetworkBlocked &&
    !notFoundDatCache.has(item.id) &&
    (libThumbFetchInFlight.has(item.id) || libThumbFetchOrder.includes(item.id) || fetchPartsInFlight);
  if (onlineOnly) {
    const ctx: any = canvasEl.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    if (hintEl) hintEl.classList.add('hidden');
    if (!libThumbFetchNetworkBlocked && !notFoundDatCache.has(item.id)) {
      if (loadingEl) loadingEl.classList.remove('hidden');
      requestPriorityLibPartFetch(item.id);
    } else if (loadingEl) {
      loadingEl.classList.add('hidden');
    }
  } else {
    if (loadingEl) loadingEl.classList.add('hidden');
    if (hintEl) hintEl.classList.remove('hidden');
    try {
      drawLibPreviewCanvas(item.id, effectiveColor, true);
    } catch (_: any) {}
  }

  const sourceLabels: any[] = [];
  if (item.sources.includes('embedded')) sourceLabels.push('<span class="px-2 py-0.5 rounded-md text-xs font-bold bg-purple-500/15 text-purple-700 dark:text-purple-300">Embedded (.io)</span>');
  if (item.sources.includes('saved')) sourceLabels.push('<span class="px-2 py-0.5 rounded-md text-xs font-bold bg-[var(--primary-soft)] text-[var(--primary-ink)]">Downloaded</span>');
  if (item.sources.includes('builtin')) sourceLabels.push('<span class="px-2 py-0.5 rounded-md text-xs font-semibold bg-black/6 dark:bg-white/10 text-[var(--muted-foreground)]">Built-in Shape</span>');
  if (item.sources.includes('official')) sourceLabels.push('<span class="px-2 py-0.5 rounded-md text-xs font-semibold bg-sky-500/12 text-sky-700 dark:text-sky-300">Official LDraw</span>');
  if (item.sources.includes('unofficial')) sourceLabels.push('<span class="px-2 py-0.5 rounded-md text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300">Unofficial &amp; Studio</span>');
  if (item.isMissingInModel) sourceLabels.push('<span class="px-2 py-0.5 rounded-md text-xs font-bold bg-[var(--danger-soft)] text-[var(--danger)]">Missing in Model</span>');
  else if (item.inCurrentModel) sourceLabels.push('<span class="px-2 py-0.5 rounded-md text-xs font-bold bg-[var(--success-soft)] text-[var(--success)]">In Current Model</span>');

  const kindLabel = item.kind === 'part' ? 'Part' : item.kind === 'subpart' ? 'Subpart' : 'Primitive';
  const colorObj = COLORS[effectiveColor] || COLORS[4];
  const colorName = colorObj?.name || `Color ${effectiveColor}`;
  const partModelColors = getPartModelColorList(item.id);
  const modelColorsHtml = partModelColors.length > 0
    ? `
      <div class="space-y-1.5 pt-1">
        <div class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Colors in model (${partModelColors.length})</div>
        <div class="flex items-center gap-1.5 flex-wrap">
          ${partModelColors.map((mc: any) => {
            const cDef = COLORS[mc.id];
            const isSel = effectiveColor === mc.id;
            return `<button type="button" data-inspector-color="${mc.id}" title="${escHtml(`${cDef?.name || `Color ${mc.id}`} (#${mc.id}) — ×${mc.count} in model`)}" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[11px] font-mono transition cursor-pointer ${isSel ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary-ink)] font-bold' : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:border-[var(--primary-border)]'}"><span class="w-3 h-3 rounded-full border border-black/25 dark:border-white/25 shrink-0" style="${getSwatchStyleAttr(cDef)}"></span><span>×${mc.count}</span></button>`;
          }).join('')}
        </div>
      </div>
    `
    : '';
  const sortedAvailableColors = item.availableColors && item.availableColors.length > 0
    ? sortLDrawColorIdsPerceptually(item.availableColors, COLORS)
    : [];
  const availExpanded = libUiState.expandedAvailableColorsForId === item.id;
  const AVAIL_COLLAPSED_MAX = 24;
  const visibleAvailableColors = availExpanded
    ? sortedAvailableColors
    : sortedAvailableColors.slice(0, AVAIL_COLLAPSED_MAX);
  const hiddenAvailableCount = Math.max(0, sortedAvailableColors.length - visibleAvailableColors.length);
  const availableColorsHtml = sortedAvailableColors.length > 0
    ? `
      <div class="space-y-1.5 pt-1">
        <div class="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
          <span>Available colors (${sortedAvailableColors.length})</span>
          ${sortedAvailableColors.length > AVAIL_COLLAPSED_MAX
            ? `<button type="button" id="libInspectorToggleAvailColors" class="normal-case font-medium text-[var(--primary-ink)] hover:underline cursor-pointer">${availExpanded ? 'Show fewer' : `+${hiddenAvailableCount} more`}</button>`
            : ''}
        </div>
        <div class="flex items-center gap-1 flex-wrap">
          ${visibleAvailableColors.map((cid: any) => {
            const cDef = COLORS[cid];
            const isSel = effectiveColor === cid;
            const title = `${cDef?.name || `Color ${cid}`} (#${cid}) — click to preview`;
            return `<button type="button" data-inspector-color="${cid}" title="${escHtml(title)}" aria-label="${escHtml(title)}" class="w-5 h-5 rounded border transition cursor-pointer ${isSel ? 'ring-2 ring-[var(--primary)] ring-offset-1 ring-offset-[var(--chrome)] scale-110 border-white/90 z-10' : 'border-black/25 dark:border-white/25 hover:scale-110'}" style="${getSwatchStyleAttr(cDef)}"></button>`;
          }).join('')}
        </div>
      </div>
    `
    : '';
  const onlineHint = onlineOnly
    ? `<div class="text-xs text-[var(--muted-foreground)] pt-0.5">${
        isFetchingSelected || (!libThumbFetchNetworkBlocked && !notFoundDatCache.has(item.id))
          ? 'Loading exact 3D shape…'
          : libThumbFetchNetworkBlocked
            ? 'Offline — connect to the internet or import complete.zip to preview this part.'
            : 'Exact 3D shape could not be loaded.'
      }</div>`
    : '';

  const subfileRefCount = item.subfileRefs && item.subfileRefs.length > 0 ? item.subfileRefs.length : item.subpartRefCount;
  const subfileRefsHtml = subfileRefCount > 0
    ? item.subfileRefs && item.subfileRefs.length > 0
      ? `<button type="button" id="libInspectorSubfilesBtn" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] hover:text-[var(--primary-ink)] text-[var(--foreground)] font-semibold transition cursor-pointer" title="Filter Bricks Library to show these referenced subfiles"><span>${item.subpartRefCount} subfile ref${item.subpartRefCount === 1 ? '' : 's'}</span><svg class="w-3 h-3 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg></button>`
      : `<span>· ${item.subpartRefCount} subfile ref${item.subpartRefCount === 1 ? '' : 's'}</span>`
    : '';

  metaEl.innerHTML = `
    <div class="font-bold text-[13px] leading-snug break-words">${escHtml(item.name)}</div>
    <div class="flex items-center gap-1.5 flex-wrap">
      <span class="px-2 py-0.5 rounded-md font-mono text-xs font-bold bg-black/6 dark:bg-white/10">${escHtml(item.id)}.dat</span>
      <span class="text-xs text-[var(--muted-foreground)] capitalize">${escHtml(kindLabel)} · ${escHtml(item.category)}</span>
    </div>
    <div class="flex items-center gap-1 flex-wrap pt-0.5">${sourceLabels.join('')}</div>
    ${onlineHint}
    ${modelColorsHtml}
    ${availableColorsHtml}
    <div class="text-xs text-[var(--muted-foreground)] pt-0.5 flex items-center gap-1.5 flex-wrap">
      <span>Preview:</span>
      <button type="button" id="libInspectorColorBtn" class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary-border)] text-[var(--foreground)] font-semibold transition cursor-pointer" title="Choose from all 150+ LDraw preview colors">
        <span class="w-3 h-3 rounded-full border border-black/25 dark:border-white/25 shrink-0" style="${getSwatchStyleAttr(colorObj)}"></span>
        <span>${escHtml(colorName)}</span>
        <span class="font-mono text-[10px] text-[var(--muted-foreground)]">#${effectiveColor}</span>
      </button>
      ${subfileRefsHtml}
    </div>
  `;

  metaEl.querySelectorAll('button[data-inspector-color]').forEach((cBtn: any) => {
    cBtn.onclick = () => {
      const nextCol = Number(cBtn.getAttribute('data-inspector-color'));
      if (Number.isFinite(nextCol)) applyLibPreviewColor(nextCol, false);
    };
  });
  const toggleAvailBtn: any = metaEl.querySelector('#libInspectorToggleAvailColors');
  if (toggleAvailBtn) {
    toggleAvailBtn.onclick = () => {
      libUiState.expandedAvailableColorsForId = availExpanded ? null : item.id;
      renderLibPreviewInspector();
    };
  }
  const inspColorBtn: any = metaEl.querySelector('#libInspectorColorBtn');
  if (inspColorBtn) {
    inspColorBtn.onclick = (e: any) => {
      e.stopPropagation();
      setLibColorPickerOpen(true, inspColorBtn);
    };
  }
  const subfilesBtn: any = metaEl.querySelector('#libInspectorSubfilesBtn');
  if (subfilesBtn && item.subfileRefs && item.subfileRefs.length > 0) {
    subfilesBtn.onclick = () => {
      const refSet = new Set<any>();
      for (const ref of item.subfileRefs) {
        refSet.add(ref);
        if (ref.includes('/')) {
          const base = ref.split('/').pop();
          if (base) refSet.add(base);
        }
      }
      libUiState.subfileFilter = {
        parentId: item.id,
        parentName: item.name,
        refIds: refSet,
      };
      libUiState.query = '';
      const searchEl: any = document.getElementById('libSearchInput');
      const clearBtn: any = document.getElementById('libSearchClearBtn');
      if (searchEl) searchEl.value = '';
      if (clearBtn) clearBtn.classList.add('hidden');
      closeLibPartPreview();
      renderLibBrowseTab(true);
    };
  }

  const actionButtons: any[] = [];
  if (onlineOnly && (libThumbFetchNetworkBlocked || notFoundDatCache.has(item.id))) {
    actionButtons.push(`
      <button id="libPreviewFetchBtn" class="w-full py-2 px-3 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold hover:opacity-95 transition cursor-pointer">
        Retry Downloading ${escHtml(item.id)}.dat
      </button>
    `);
  }
  if (item.sources.includes('saved')) {
    actionButtons.push(`
      <button id="libPreviewRemoveBtn" class="w-full py-2.5 px-3 rounded-md border border-[var(--danger)]/40 bg-[var(--danger-soft)] text-[var(--danger)] hover:bg-[var(--danger)] hover:text-[var(--on-danger)] font-semibold transition-colors cursor-pointer">
        Remove ${escHtml(item.id)}.dat from Downloaded Cache
      </button>
    `);
  }
  actionsEl.innerHTML = actionButtons.join('');
  actionsEl.classList.toggle('hidden', actionButtons.length === 0);

  const fetchOneBtn: any = actionsEl.querySelector('#libPreviewFetchBtn');
  if (fetchOneBtn) {
    fetchOneBtn.onclick = async () => {
      libThumbFetchNetworkBlocked = false;
      notFoundDatCache.delete(item.id);
      await fetchPartsOnline({
        mode: 'custom_ids',
        partIds: [item.id],
        label: `part ${item.id}`,
      });
      renderBricksLibraryModal(false);
    };
  }
  const removeOneBtn: any = actionsEl.querySelector('#libPreviewRemoveBtn');
  if (removeOneBtn) {
    removeOneBtn.onclick = async () => {
      const confirmSpec = getLibraryRemovePartConfirmDialog({
        partId: item.id,
        usedInModel: Boolean(item.usedInModel),
        hasEmbeddedCopy: item.sources.includes('embedded'),
      });
      if (!(await openConfirmActionDialog(confirmSpec))) return;
      const removedLines = userLibRaw.get(item.id);
      userLibRaw.delete(item.id);
      userLibTitles.delete(item.id);
      if (removedLines) {
        for (const [k, lns] of Array.from(userLibRaw.entries()) as [any, any][]) {
          if (lns === removedLines) {
            userLibRaw.delete(k);
            userLibTitles.delete(k);
          }
        }
      }
      await dbDelete(item.id, LIB_STORE);
      invalidateLibraryRenderCaches();
      updateLibraryStatusUI();
      if (state.model) {
        computeModelDiagnostics();
        deps.getRenderAll()();
      }
      showToast(`Removed ${item.id}.dat from downloaded cache.`);
      renderBricksLibraryModal(false);
    };
  }
}

async function saveEmbeddedPartToLocalLibrary(rootId: any) {
  const startKey = normId(rootId);
  if (!startKey || !embeddedDatRaw.has(startKey)) return 0;
  const queue = [startKey];
  const visited = new Set<any>();
  const toSave: any[] = [];

  while (queue.length > 0) {
    const k = queue.shift();
    if (!k || visited.has(k)) continue;
    visited.add(k);
    const lines = embeddedDatRaw.get(k);
    if (!lines) continue;
    if (!userLibRaw.has(k)) {
      toSave.push({ key: k, text: lines.join('\n') });
    }
    for (const raw of lines) {
      const tr = raw.trim();
      if (!tr.startsWith('1 ')) continue;
      const tokens = tr.split(/\s+/);
      if (tokens.length < 15) continue;
      const refKey = normId(tokens.slice(14).join(' ').trim());
      if (refKey && !visited.has(refKey) && embeddedDatRaw.has(refKey)) {
        queue.push(refKey);
      } else if (refKey && refKey.includes('/')) {
        const base = refKey.split('/').pop();
        if (base && !visited.has(base) && embeddedDatRaw.has(base)) {
          queue.push(base);
        }
      }
    }
  }

  if (toSave.length === 0) return 0;
  for (const entry of toSave) {
    registerUserLibDat(entry.key, entry.text);
  }
  await dbPutMany(toSave.map((entry: any) => [entry.key, entry.text]), LIB_STORE);
  invalidateLibraryRenderCaches();
  updateLibraryStatusUI();
  return toSave.length;
}

function renderLibBrowseTab(resetLimit: any = false) {
  if (resetLimit) libUiState.visibleLimit = 48;
  const { items, stats } = getLibrarySnapshot();

  // Render scope filter pills
  const scopeBar: any = document.getElementById('libScopeFilterBar');
  if (scopeBar) {
    const scopeDefs = [
      { id: 'all', label: 'All', show: true },
      { id: 'builtin', label: `Built-in (${stats.builtInParts.toLocaleString()})`, show: true },
      { id: 'official', label: `Official LDraw (${stats.catalogOfficialParts.toLocaleString()})`, show: stats.catalogOfficialParts > 0 },
      { id: 'unofficial', label: `Unofficial & Studio (${stats.catalogUnofficialParts.toLocaleString()})`, show: stats.catalogUnofficialParts > 0 },
      { id: 'saved', label: `Downloaded (${stats.savedParts.toLocaleString()})`, show: true },
      { id: 'embedded', label: `Embedded .io (${stats.embeddedParts.toLocaleString()})`, show: stats.embeddedParts > 0 },
      { id: 'model', label: `In Model (${stats.modelUniqueParts})`, show: Boolean(state.model) },
      { id: 'missing', label: `Missing (${stats.modelMissingShapeCount})`, show: stats.modelMissingShapeCount > 0 },
    ].filter((s: any) => s.show);

    if (!scopeDefs.some((s: any) => s.id === libUiState.scope)) {
      libUiState.scope = 'all';
    }

    scopeBar.innerHTML = scopeDefs.map((s: any) => {
      const active = !libUiState.subfileFilter && libUiState.scope === s.id;
      return `<button type="button" data-lib-scope="${s.id}" class="px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap transition ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary-border)]'}">${escHtml(s.label)}</button>`;
    }).join('');
    scopeBar.querySelectorAll('button[data-lib-scope]').forEach((btn: any) => {
      btn.onclick = () => {
        libUiState.subfileFilter = null;
        libUiState.scope = btn.getAttribute('data-lib-scope') || 'all';
        renderLibBrowseTab(true);
      };
    });
  }

  const subfileBannerEl: any = document.getElementById('libSubfileFilterBanner');
  if (subfileBannerEl) {
    const sf = libUiState.subfileFilter;
    if (sf && sf.refIds && sf.refIds.size > 0) {
      subfileBannerEl.classList.remove('hidden');
      subfileBannerEl.innerHTML = `
        <div class="text-xs min-w-0">
          <div class="font-bold text-[var(--primary-ink)]">Showing subfiles referenced by <span class="font-mono">${escHtml(sf.parentId)}.dat</span></div>
          <div class="text-[var(--muted-foreground)] truncate">${escHtml(sf.parentName || '')}</div>
        </div>
        <button id="libClearSubfileFilterBtn" type="button" class="px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] text-xs font-semibold shrink-0 transition cursor-pointer">
          Show all parts
        </button>
      `;
      const clearSfBtn: any = subfileBannerEl.querySelector('#libClearSubfileFilterBtn');
      if (clearSfBtn) {
        clearSfBtn.onclick = () => {
          libUiState.subfileFilter = null;
          renderLibBrowseTab(true);
        };
      }
    } else {
      subfileBannerEl.classList.add('hidden');
      subfileBannerEl.innerHTML = '';
    }
  }

  const filtered = filterLibraryItems(items, {
    query: libUiState.query,
    scope: libUiState.scope,
    category: libUiState.category,
    includeHelpers: libUiState.includeHelpers,
    availableColorId: libUiState.subfileFilter ? null : libUiState.colorFilter,
    onlyIds: libUiState.subfileFilter ? libUiState.subfileFilter.refIds : null,
  });

  const summaryEl: any = document.getElementById('libBrowseSummary');
  const gridEl: any = document.getElementById('libBrowseGrid');
  const gridWrap: any = document.getElementById('libBrowseGridWrap');
  const loadMoreWrap: any = document.getElementById('libLoadMoreWrap');
  const fetchBannerEl: any = document.getElementById('libSearchFetchBanner');
  if (!gridEl) return;

  const activeFilterColName =
    !libUiState.subfileFilter && libUiState.colorFilter !== null
      ? (COLORS[libUiState.colorFilter]?.name || `Color ${libUiState.colorFilter}`)
      : null;

  if (summaryEl) {
    if (filtered.length === 0) {
      summaryEl.textContent = activeFilterColName
        ? `No matching parts available in ${activeFilterColName}`
        : 'No matching parts';
    } else if (libUiState.subfileFilter) {
      summaryEl.textContent = `${filtered.length.toLocaleString()} subfile${filtered.length === 1 ? '' : 's'}`;
    } else if (activeFilterColName) {
      summaryEl.textContent = `${filtered.length.toLocaleString()} part${filtered.length === 1 ? '' : 's'} available in ${activeFilterColName}`;
    } else {
      summaryEl.textContent = `${filtered.length.toLocaleString()} part${filtered.length === 1 ? '' : 's'}`;
    }
  }

  // Only offer a direct online fetch banner if the user typed an unlisted part ID that isn't already
  // saved locally, embedded in the current .io model, already shown in search results, or already fetched.
  if (fetchBannerEl) {
    const fetchableId = extractFetchablePartIdFromQuery(libUiState.query);
    const alreadyInResults = Boolean(fetchableId && filtered.some((it: any) => it.id === fetchableId));
    if (
      fetchableId &&
      !userLibRaw.has(fetchableId) &&
      !embeddedDatRaw.has(fetchableId) &&
      !alreadyInResults &&
      !libAutoFetchAttempted.has(fetchableId)
    ) {
      fetchBannerEl.classList.remove('hidden');
      fetchBannerEl.innerHTML = `
        <div class="text-xs min-w-0">
          <div class="font-bold text-[var(--primary-ink)]">Fetch <span class="font-mono">${escHtml(fetchableId)}.dat</span> from online LDraw library?</div>
          <div class="text-[var(--muted-foreground)]">Not listed in the local catalog — downloads its exact 3D geometry and subparts into your saved library.</div>
        </div>
        <button id="libQuickSearchFetchBtn" class="px-3.5 py-1.5 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold shrink-0 hover:opacity-95 transition cursor-pointer">
          Fetch ${escHtml(fetchableId)} Online
        </button>
      `;
      const qBtn: any = fetchBannerEl.querySelector('#libQuickSearchFetchBtn');
      if (qBtn) {
        qBtn.onclick = async () => {
          libAutoFetchAttempted.add(fetchableId);
          const res = await fetchPartsOnline({
            mode: 'custom_ids',
            partIds: [fetchableId],
            label: `part ${fetchableId}`,
          });
          if (res.fetchedParts > 0 || userLibRaw.has(fetchableId)) {
            libUiState.selectedId = fetchableId;
          }
          renderBricksLibraryModal(false);
        };
      }
    } else {
      fetchBannerEl.classList.add('hidden');
      fetchBannerEl.innerHTML = '';
    }
  }

  stopLibThumbQueue();
  libCurrentFilteredItems = filtered;
  libRenderedCount = 0;
  if (resetLimit && gridWrap) {
    gridWrap.scrollTop = 0;
  }

  if (filtered.length === 0) {
    const clearColorBtnHtml = activeFilterColName
      ? `<div class="pt-1"><button id="libEmptyClearColorFilterBtn" type="button" class="px-3 py-1.5 rounded-lg border border-[var(--primary-border)] bg-[var(--primary-soft)] text-[var(--primary-ink)] text-xs font-semibold hover:opacity-90 transition cursor-pointer">Clear ${escHtml(activeFilterColName)} color filter</button></div>`
      : '';
    gridEl.innerHTML = `
      <div class="col-span-full py-10 text-center space-y-2 text-[var(--muted-foreground)]">
        <div class="font-bold text-sm text-[var(--foreground)]">No parts found</div>
        <p class="text-xs max-w-sm mx-auto leading-relaxed">
          ${activeFilterColName
            ? `No parts in this view are indexed as produced in <b>${escHtml(activeFilterColName)}</b>. Try clearing the color filter or adjusting search &amp; category filters above.`
            : 'Try a different part ID or name, switch filters above, or go to <b>Fetch &amp; Import</b> to download starter packs or import <b>complete.zip</b>.'}
        </p>
        ${clearColorBtnHtml}
      </div>
    `;
    const clearBtn: any = gridEl.querySelector('#libEmptyClearColorFilterBtn');
    if (clearBtn) {
      clearBtn.onclick = () => applyLibColorFilter(null, true);
    }
    if (loadMoreWrap) loadMoreWrap.classList.add('hidden');
    return;
  }

  gridEl.innerHTML = '';
  const initialCount = Math.max(LIB_PAGE_BATCH_SIZE, libUiState.visibleLimit);
  appendLibBrowseBatch(initialCount);

  if (loadMoreWrap && typeof IntersectionObserver !== 'undefined') {
    libScrollObserver = new IntersectionObserver((entries: any) => {
      for (const entry of entries) {
        if (entry.isIntersecting && libRenderedCount < libCurrentFilteredItems.length) {
          appendLibBrowseBatch(LIB_PAGE_BATCH_SIZE);
        }
      }
    }, { root: gridWrap || null, rootMargin: '280px 0px' });
    libScrollObserver.observe(loadMoreWrap);
  }
}

function renderLibPartCardHtml(item: any) {
  const selected = libUiState.selectedId === item.id;
  const needsFetch = isOnlineOnlyItem(item);
  const loaderHtml = needsFetch
    ? `<div data-lib-thumb-loader class="absolute inset-0 flex items-center justify-center pointer-events-none"><span class="w-5 h-5 rounded-full border-2 border-[var(--border)] border-t-[var(--primary)] animate-spin opacity-60"></span></div>`
    : '';
  const thumbHtml = `<img data-part-id="${escHtml(item.id)}" data-color-id="${getEffectivePreviewColorForPart(item.id)}" alt="${escHtml(item.name)}" class="w-full h-full object-contain opacity-0 transition-opacity duration-150 drop-shadow-[0_3px_6px_rgba(15,23,42,0.12)]" />`;
  return `
    <button type="button" data-lib-part="${escHtml(item.id)}" class="group text-left p-2 rounded-lg border transition flex flex-col gap-1.5 ${selected ? 'border-[var(--primary)] ring-2 ring-[var(--primary-border)] bg-[var(--primary-soft)]' : 'border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary-border)]'}">
      <div class="aspect-square w-full rounded-xl bg-[radial-gradient(circle_at_50%_40%,var(--card)_0%,var(--surface-sunken)_100%)] border border-[var(--border)]/60 relative flex items-center justify-center p-2 overflow-hidden">
        ${loaderHtml}
        ${thumbHtml}
        <div class="absolute top-1.5 right-1.5">${getSourceBadgeHtml(item)}</div>
      </div>
      <div class="px-0.5 min-w-0 space-y-0.5">
        <div class="font-mono text-xs font-bold truncate">${escHtml(item.id)}</div>
        <div class="text-xs text-[var(--muted-foreground)] leading-tight line-clamp-2 min-h-[26px]">${escHtml(item.name)}</div>
      </div>
    </button>
  `;
}

function appendLibBrowseBatch(batchSize = LIB_PAGE_BATCH_SIZE) {
  const gridEl: any = document.getElementById('libBrowseGrid');
  const gridWrap: any = document.getElementById('libBrowseGridWrap');
  const loadMoreWrap: any = document.getElementById('libLoadMoreWrap');
  const loadMoreBtn: any = document.getElementById('libLoadMoreBtn');
  if (!gridEl) return;

  const start = libRenderedCount;
  const end = Math.min(libCurrentFilteredItems.length, start + batchSize);
  if (end <= start) {
    if (loadMoreWrap) loadMoreWrap.classList.add('hidden');
    return;
  }

  const batch = libCurrentFilteredItems.slice(start, end);
  const template: any = document.createElement('template');
  template.innerHTML = batch.map(renderLibPartCardHtml).join('');
  const frag = template.content;

  const newButtons = Array.from(frag.querySelectorAll('button[data-lib-part]'));
  const newImgs = Array.from(frag.querySelectorAll('img[data-part-id]'));

  for (const btn of newButtons as any[]) {
    btn.onclick = () => {
      const pid = btn.getAttribute('data-lib-part');
      libUiState.selectedId = pid;
      // Highlight selection without rebuilding the entire grid DOM
      gridEl.querySelectorAll('button[data-lib-part]').forEach((card: any) => {
        const isSel = card.getAttribute('data-lib-part') === pid;
        card.classList.toggle('border-[var(--primary)]', isSel);
        card.classList.toggle('ring-2', isSel);
        card.classList.toggle('ring-[var(--primary-border)]', isSel);
        card.classList.toggle('bg-[var(--primary-soft)]', isSel);
        card.classList.toggle('border-[var(--border)]', !isSel);
        card.classList.toggle('bg-[var(--background)]', !isSel);
      });
      renderLibPreviewInspector();
    };
  }

  gridEl.appendChild(frag);
  libRenderedCount = end;
  libUiState.visibleLimit = Math.max(libUiState.visibleLimit, libRenderedCount);
  observeLibThumbImgs(newImgs, gridWrap);

  const hasMore = libRenderedCount < libCurrentFilteredItems.length;
  if (loadMoreWrap) {
    loadMoreWrap.classList.toggle('hidden', !hasMore);
  }
  if (loadMoreBtn && hasMore) {
    loadMoreBtn.textContent = 'Loading more parts…';
  }
}

function renderLibManageTab() {
  const { items, stats } = getLibrarySnapshot();

  // 1. Current Model Fetch Card (unambiguous whether a model is loaded or not!)
  const modelCopy = getModelFetchCopy({
    hasModel: Boolean(state.model),
    modelTitle: state.model?.title,
    missingShapeCount: stats.modelMissingShapeCount,
    missingExactDatCount: stats.modelMissingExactDatCount,
  });
  const headingEl: any = document.getElementById('libModelFetchHeading');
  const descEl: any = document.getElementById('libModelFetchDesc');
  const fetchModelBtn: any = document.getElementById('libFetchModelBtn');
  const fetchModelBtnLabel: any = document.getElementById('libFetchModelBtnLabel');
  const chipsEl: any = document.getElementById('libModelMissingChips');

  if (headingEl) headingEl.textContent = modelCopy.heading;
  if (descEl) descEl.textContent = modelCopy.description;
  if (fetchModelBtn) fetchModelBtn.disabled = !modelCopy.buttonEnabled || fetchPartsInFlight;
  if (fetchModelBtnLabel) fetchModelBtnLabel.textContent = modelCopy.buttonLabel;

  if (chipsEl) {
    const missingItems = items.filter((it: any) => it.isMissingInModel);
    if (state.model && missingItems.length > 0) {
      chipsEl.classList.remove('hidden');
      const maxChips = 10;
      const chipHtml = missingItems.slice(0, maxChips).map((it: any) =>
        `<span class="px-2 py-0.5 rounded-md font-mono text-xs font-bold bg-[var(--danger-soft)] text-[var(--danger)] border border-red-500/25">${escHtml(it.id)}.dat</span>`,
      ).join('');
      const moreHtml = missingItems.length > maxChips
        ? `<span class="text-xs font-semibold text-[var(--muted-foreground)]">+${missingItems.length - maxChips} more</span>`
        : '';
      chipsEl.innerHTML = chipHtml + moreHtml;
    } else {
      chipsEl.classList.add('hidden');
      chipsEl.innerHTML = '';
    }
  }

  // 2. Curated Starter Packs Grid
  const allPackIds = getAllStarterPackPartIds();
  const allPackRemaining = allPackIds.filter((id: any) => !userLibRaw.has(id));
  const fetchAllBtn: any = document.getElementById('libFetchAllPacksBtn');
  if (fetchAllBtn) {
    fetchAllBtn.disabled = allPackRemaining.length === 0 || fetchPartsInFlight;
    fetchAllBtn.textContent = allPackRemaining.length === 0
      ? `All ${allPackIds.length} Starter Parts Downloaded ✓`
      : `Download All Starter Packs (${allPackRemaining.length} remaining)`;
  }

  const packsGrid: any = document.getElementById('libStarterPacksGrid');
  if (packsGrid) {
    packsGrid.innerHTML = ONLINE_STARTER_PACKS.map((pack: any) => {
      const prog = computeStarterPackProgress(pack, (id: any) => userLibRaw.has(id));
      const done = prog.missingIds.length === 0;
      return `
        <div class="p-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] flex flex-col justify-between gap-2.5">
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-[12px]">${escHtml(pack.name)}</span>
              <span class="px-2 py-0.5 rounded-md text-xs font-bold ${done ? 'bg-[var(--success-soft)] text-[var(--success)]' : 'bg-black/6 dark:bg-white/10 text-[var(--muted-foreground)]'}">${prog.savedCount} / ${prog.totalCount} downloaded</span>
            </div>
            <p class="text-xs text-[var(--muted-foreground)] leading-snug">${escHtml(pack.description)}</p>
          </div>
          <button type="button" data-fetch-pack="${escHtml(pack.id)}" ${done || fetchPartsInFlight ? 'disabled' : ''} class="w-full py-1.5 px-3 rounded-xl font-semibold transition ${done ? 'border border-[var(--success)]/35 bg-[var(--success-soft)] text-[var(--success)] cursor-default' : 'border border-[var(--primary-border)] bg-[var(--primary-soft)] text-[var(--primary-ink)] hover:bg-[var(--primary-soft)] disabled:opacity-45'}">
            ${done ? 'Downloaded ✓' : `Download ${prog.missingIds.length} Part${prog.missingIds.length === 1 ? '' : 's'}`}
          </button>
        </div>
      `;
    }).join('');

    packsGrid.querySelectorAll('button[data-fetch-pack]').forEach((btn: any) => {
      btn.onclick = async () => {
        const packId = btn.getAttribute('data-fetch-pack');
        const pack = ONLINE_STARTER_PACKS.find((p: any) => p.id === packId);
        if (!pack) return;
        const prog = computeStarterPackProgress(pack, (id: any) => userLibRaw.has(id));
        if (!prog.missingIds.length) return;
        await fetchPartsOnline({
          mode: 'pack',
          partIds: prog.missingIds,
          label: `${pack.name} pack`,
        });
        renderBricksLibraryModal(false);
      };
    });
  }

  // 3. Downloaded Cache Storage (Danger Zone — clearly separated from Import!)
  const storageEl: any = document.getElementById('libStorageSummary');
  const clearBtn: any = document.getElementById('libClearSavedBtn');
  const totalStored = stats.savedTotalFiles + stats.savedTextures;
  if (storageEl) {
    if (totalStored === 0) {
      storageEl.textContent = '0 downloaded files in browser storage';
    } else {
      const partsLabel = `${stats.savedParts.toLocaleString()} part${stats.savedParts === 1 ? '' : 's'}`;
      const helpersLabel = stats.savedHelpers > 0 ? ` + ${stats.savedHelpers.toLocaleString()} subpart${stats.savedHelpers === 1 ? '' : 's'}/primitive${stats.savedHelpers === 1 ? '' : 's'}` : '';
      const texLabel = stats.savedTextures > 0 ? ` · ${stats.savedTextures.toLocaleString()} texture${stats.savedTextures === 1 ? '' : 's'}` : '';
      storageEl.textContent = `${partsLabel}${helpersLabel} (${stats.savedTotalFiles.toLocaleString()} files${texLabel})`;
    }
  }
  if (clearBtn) clearBtn.disabled = totalStored === 0;
}

function renderBricksLibraryModal(resetLimit: any = false) {
  const { items, stats } = getLibrarySnapshot();

  // Header subtitle & stats pills
  const subtitleEl: any = document.getElementById('libModalSubtitle');
  if (subtitleEl) {
    const catalogTotal = stats.catalogOfficialParts + stats.catalogUnofficialParts;
    const builtInSummary = catalogTotal > 0
      ? `${stats.builtInParts.toLocaleString()} built-in (${stats.catalogOfficialParts.toLocaleString()} official · ${stats.catalogUnofficialParts.toLocaleString()} unofficial)`
      : `${stats.builtInParts.toLocaleString()} built-in${deps.getOnlinePartsCatalogPromise() ? ' · loading full official & unofficial library…' : ''}`;
    const savedSummary = stats.savedParts > 0
      ? ` · ${stats.savedParts.toLocaleString()} downloaded`
      : '';
    const embeddedSummary = stats.embeddedParts > 0
      ? ` · ${stats.embeddedParts.toLocaleString()} embedded (.io)`
      : '';
    subtitleEl.textContent = `${builtInSummary}${savedSummary}${embeddedSummary}`;
  }

  const browseCountEl: any = document.getElementById('libTabBrowseCount');
  if (browseCountEl) {
    const browsableParts = items.filter((it: any) => it.kind === 'part').length;
    browseCountEl.textContent = browsableParts.toLocaleString();
  }

  const manageBadgeEl: any = document.getElementById('libTabManageBadge');
  if (manageBadgeEl) {
    manageBadgeEl.classList.toggle('hidden', stats.modelMissingShapeCount === 0);
    manageBadgeEl.textContent = `${stats.modelMissingShapeCount} missing`;
  }

  const statsPillsEl: any = document.getElementById('libHeaderStatsPills');
  if (statsPillsEl) {
    const pills: any[] = [];
    if (stats.savedParts > 0) {
      pills.push(`<span class="px-2 py-0.5 rounded-md bg-[var(--primary-soft)] text-[var(--primary-ink)] font-semibold">${stats.savedParts.toLocaleString()} downloaded</span>`);
    }
    if (stats.embeddedParts > 0) {
      pills.push(`<span class="px-2 py-0.5 rounded-md bg-purple-500/12 text-purple-700 dark:text-purple-300 font-semibold">${stats.embeddedParts.toLocaleString()} embedded (.io)</span>`);
    }
    if (stats.modelMissingShapeCount > 0) {
      pills.push(`<span class="px-2 py-0.5 rounded-md bg-[var(--danger-soft)] text-[var(--danger)] font-bold">${stats.modelMissingShapeCount} missing in model</span>`);
    }
    statsPillsEl.innerHTML = pills.join('');
  }

  // Active tab state
  document.querySelectorAll('.lib-tab-btn').forEach((btn: any) => {
    const active = btn.getAttribute('data-lib-tab') === libUiState.tab;
    btn.classList.toggle('bg-[var(--primary)]', active);
    btn.classList.toggle('text-[var(--primary-foreground)]', active);
    btn.classList.toggle('shadow-xs', active);
    btn.classList.toggle('text-[var(--muted-foreground)]', !active);
  });

  const browsePanel: any = document.getElementById('libTabBrowse');
  const managePanel: any = document.getElementById('libTabManage');
  if (browsePanel) browsePanel.classList.toggle('hidden', libUiState.tab !== 'browse');
  if (managePanel) managePanel.classList.toggle('hidden', libUiState.tab !== 'manage');

  if (libUiState.tab === 'browse') {
    renderLibColorFilterControls();
    renderLibColorSwatches();
    renderLibBrowseTab(resetLimit);
    renderLibPreviewInspector();
  } else {
    syncLibMobilePreviewPageState(false);
    setLibColorFilterOpen(false);
    setLibColorPickerOpen(false);
    stopLibThumbQueue();
    renderLibManageTab();
  }
}

let bricksLibReturnToSettings = false;

function syncBricksLibSettingsBackChrome() {
  const backBtn: any = document.getElementById('btnBackBricksLibSettings');
  if (backBtn) backBtn.classList.toggle('hidden', !bricksLibReturnToSettings);
  const doneBtn: any = document.getElementById('bricksLibDoneBtn');
  if (doneBtn) doneBtn.textContent = 'Done';
}

function openBricksLibraryModal(preferredTab: any = null, opts: any = null) {
  closeMenu();
  bricksLibReturnToSettings = Boolean(opts && opts.returnToSettings);
  syncBricksLibSettingsBackChrome();
  libThumbFetchNetworkBlocked = false;
  void ensureFullBricksLibraryLoaded();
  const { stats } = getLibrarySnapshot(true);
  if (preferredTab === 'browse' || preferredTab === 'manage') {
    libUiState.tab = preferredTab;
  } else if (stats.modelMissingShapeCount > 0) {
    libUiState.tab = 'manage';
  }
  const modal: any = document.getElementById('bricksLibraryModal');
  if (modal) modal.classList.remove('hidden');
  void ensureOnlinePartsCatalog();
  renderBricksLibraryModal(true);
  syncAppUrlHash();
}

function closeBricksLibraryModal(opts: any = null) {
  const shouldReturnToSettings = bricksLibReturnToSettings && !(opts && opts.skipReturnToSettings);
  bricksLibReturnToSettings = false;
  syncBricksLibSettingsBackChrome();
  setLibColorFilterOpen(false);
  setLibColorPickerOpen(false);
  stopLibThumbQueue();
  const modal: any = document.getElementById('bricksLibraryModal');
  if (modal) modal.classList.add('hidden');
  if (shouldReturnToSettings) {
    openSettingsModal();
  } else {
    syncAppUrlHash();
  }
}

// ---- MODEL ERRORS & DIAGNOSTICS ENGINE ----
state.diagnostics = [];
state.seenDiagnosticKeys = new Set<any>();
let errFilter = 'all', errorBannerTimer: any = null;

function buildLayoutDiagnostic(warn: any) {
  if (!state.model || !warn || !warn.hasWarning) return null;
  const v = warn.worstViolation || null;
  const count = warn.affectedStepCount || (warn.violations?.length || 0);
  const title = v && v.reason === 'area'
    ? (count > 0 ? `Page size too small for step area (${count} step${count === 1 ? '' : 's'})` : 'Page size too small for step area')
    : count === 1 && v
      ? `Page size too small for Step ${v.stepNum} (${v.studSizeCm.toFixed(2)} cm/stud)`
      : `Page size too small (${count} step${count === 1 ? '' : 's'}${v ? `, min ${v.studSizeCm.toFixed(2)} cm/stud` : ''})`;
  return {
    category: 'layout',
    severity: 'warning',
    title,
    detail: warn.message,
    stepNum: v?.stepNum ?? null,
    stepAbsNum: v?.absStepNum ?? null,
    stepId: v?.stepId || null,
  };
}

function syncLayoutDiagnostic() {
  if (!state.model) {
    if (state.diagnostics.some((d: any) => d.category === 'layout')) {
      state.diagnostics = state.diagnostics.filter((d: any) => d.category !== 'layout');
      state.seenDiagnosticKeys = pruneSeenDiagnosticKeys(state.diagnostics, state.seenDiagnosticKeys);
    }
    updateErrorIndicators();
    return;
  }
  const nonLayout = state.diagnostics.filter((d: any) => d.category !== 'layout');
  const layoutDiag = buildLayoutDiagnostic(state.pageSizeWarning);
  const next = layoutDiag ? [...nonLayout, layoutDiag] : nonLayout;
  state.diagnostics = next;
  state.seenDiagnosticKeys = pruneSeenDiagnosticKeys(next, state.seenDiagnosticKeys);
  const errModalEl: any = document.getElementById('errorsModal');
  const isErrorsModalOpen = Boolean(errModalEl && !errModalEl.classList.contains('hidden'));
  if (isErrorsModalOpen) {
    state.seenDiagnosticKeys = acknowledgeDiagnostics(next, state.seenDiagnosticKeys);
  }
  updateErrorIndicators();
  if (isErrorsModalOpen) renderErrorsModal();
}

function computeModelDiagnostics() {
  const diags: any[] = [];
  if (!state.model) {
    state.diagnostics = [];
    state.seenDiagnosticKeys = new Set<any>();
    updateErrorIndicators();
    return;
  }
  const missingByPart = new Map<any, any>();
  const unknownColors = new Map<any, any>();
  const allSteps = getMainSteps(state.model);

  for (const { step } of allSteps) {
    if (step.isMinifigPoseStep || step.isHingePoseStep || (step.isMinifigBuildStep && step.placedInMain)) continue;
    for (const p of step.parts) {
      const leaves = p.children && p.children.length > 0 ? p.children : [p];
      // 1. Check for missing 3D piece shapes
      const missingLeaf = leaves.find((lf: any) => !hasKnownShape(lf.p));
      if (missingLeaf) {
        const k = normId(missingLeaf.p);
        if (!missingByPart.has(k)) missingByPart.set(k, { partId: k, count: 0, steps: new Set<any>() });
        const rec = missingByPart.get(k);
        rec.count++; rec.steps.add(getAbsStepNum(step));
      }
      // 2. Check for unmapped / unknown LDraw color IDs
      for (const lf of leaves) {
        if (!resolveColorInfo(lf.c)) {
          if (!unknownColors.has(lf.c)) unknownColors.set(lf.c, { colorId: lf.c, count: 0, steps: new Set<any>() });
          const rec = unknownColors.get(lf.c);
          rec.count++; rec.steps.add(getAbsStepNum(step));
        }
      }
      // 3. Check for disconnected / floating pieces
      if (p._detachedGap && p._detachedGap > 0) {
        const name = resolvePart(p.p).name;
        const isCompletelyFloating = !isFinite(p._detachedGap);
        diags.push({
          category: 'floating',
          severity: isCompletelyFloating ? 'error' : 'warning',
          title: isCompletelyFloating ? `Floating piece: ${name}` : `Weak connection: ${name}`,
          detail: isCompletelyFloating
            ? (p._floatHeight && p._floatHeight > 0
                ? `Part "${p.p}" in Step ${step.num} is floating ${(p._floatHeight / 20).toFixed(2)} studs above the ground with no nearby parts touching it.`
                : `Part "${p.p}" in Step ${step.num} had no nearby parts touching it and was placed on its own.`)
            : `Part "${p.p}" in Step ${step.num} was ${(p._detachedGap / 20).toFixed(2)} studs away from its nearest neighbor.`,
          stepNum: step.num,
          stepAbsNum: getAbsStepNum(step),
          stepId: step.id,
        });
      }
    }
  }

  for (const rec of missingByPart.values()) {
    const stepArr = Array.from(rec.steps).sort((a: any, b: any) => a - b);
    const firstStep = allSteps.find((x: any) => getAbsStepNum(x.step) === stepArr[0])?.step;
    const friendlyName = getHumanPartName(rec.partId);
    const reason = explainMissingPartReason(rec.partId);
    diags.push({
      category: 'missing_shape',
      severity: 'error',
      title: `${friendlyName} (${rec.count}×)`,
      partCode: `${rec.partId}.dat`,
      detail: `${reason} Used in Step${stepArr.length > 1 ? 's' : ''} ${stepArr.slice(0, 5).map((n: any) => `#${n}`).join(', ')}${stepArr.length > 5 ? '…' : ''}.`,
      stepNum: firstStep?.num ?? stepArr[0],
      stepAbsNum: stepArr[0],
      stepId: firstStep?.id || null,
    });
  }

  for (const rec of unknownColors.values()) {
    const stepArr = Array.from(rec.steps).sort((a: any, b: any) => a - b);
    const firstStep = allSteps.find((x: any) => getAbsStepNum(x.step) === stepArr[0])?.step;
    diags.push({
      category: 'color',
      severity: 'warning',
      colorId: rec.colorId,
      title: `Unknown LDraw color #${rec.colorId} (${rec.count}×)`,
      detail: `Color ID ${rec.colorId} is not in the color palette and fell back to Light Bluish Gray. First seen in Step #${stepArr[0]}.`,
      stepNum: firstStep?.num ?? stepArr[0],
      stepAbsNum: stepArr[0],
      stepId: firstStep?.id || null,
    });
  }

  // Preserve active page-size layout warning when pagination has already run for this model
  const layoutDiag = buildLayoutDiagnostic(state.pageSizeWarning);
  if (layoutDiag) diags.push(layoutDiag);

  const pendingLayoutKeys = state.pageSizeWarning === null
    ? Array.from(state.seenDiagnosticKeys).filter((k: any) => typeof k === 'string' && k.startsWith('layout:'))
    : [];

  state.diagnostics = diags;
  state.seenDiagnosticKeys = pruneSeenDiagnosticKeys(diags, state.seenDiagnosticKeys);
  for (const k of pendingLayoutKeys) state.seenDiagnosticKeys.add(k);
  const errModalEl: any = document.getElementById('errorsModal');
  const isErrorsModalOpen = Boolean(errModalEl && !errModalEl.classList.contains('hidden'));
  if (isErrorsModalOpen) {
    state.seenDiagnosticKeys = acknowledgeDiagnostics(diags, state.seenDiagnosticKeys);
  }
  updateErrorIndicators();
  updateLibraryStatusUI();
  if (isErrorsModalOpen) renderErrorsModal();
}

function acknowledgeCurrentDiagnostics() {
  if (state.diagnostics.length === 0) return;
  const beforeSize = state.seenDiagnosticKeys.size;
  state.seenDiagnosticKeys = acknowledgeDiagnostics(state.diagnostics, state.seenDiagnosticKeys);
  updateErrorIndicators();
  if (state.seenDiagnosticKeys.size !== beforeSize) {
    scheduleSaveSessionPrefs();
  }
}

function updateErrorIndicators() {
  const totalCount = state.diagnostics.length;
  const badgeCount = getMenuIconErrorBadgeCount(state.diagnostics, state.seenDiagnosticKeys);
  const hasAnyError = state.diagnostics.some((d: any) => d.severity === 'error');
  const hasUnseenError = state.diagnostics.some(
    (d: any) => d.severity === 'error' && !state.seenDiagnosticKeys.has(getDiagnosticKey(d)),
  );
  const menuDot: any = document.getElementById('menuBtnErrorBadge');
  const menuBtn: any = document.getElementById('menuErrorsBtn');
  const menuPill: any = document.getElementById('menuErrorCountBadge');
  if (menuDot) {
    const showDot = badgeCount > 0 && getSideMenuLayout().showMenuButtonErrorBadge;
    menuDot.textContent = formatMenuIconErrorBadge(badgeCount);
    menuDot.classList.toggle('hidden', !showDot);
    menuDot.classList.toggle('bg-[var(--danger)]', hasUnseenError);
    menuDot.classList.toggle('bg-[var(--warning)]', !hasUnseenError);
  }
  if (menuBtn) {
    menuBtn.classList.toggle('hidden', !state.model || totalCount === 0);
  }
  if (menuPill) {
    menuPill.textContent = String(totalCount);
    menuPill.className = `px-2 py-0.5 rounded font-mono text-xs font-semibold text-[var(--on-danger)] ${hasAnyError ? 'bg-[var(--danger)]' : 'bg-[var(--warning)]'}`;
  }
}

let errorBannerFadeTimer: any = null;
function dismissErrorBanner(immediate: any = false) {
  clearTimeout(errorBannerTimer);
  clearTimeout(errorBannerFadeTimer);
  const el: any = document.getElementById('errorBanner');
  if (!el) return;
  if (immediate || el.classList.contains('hidden')) {
    el.classList.add('hidden');
    el.classList.remove('opacity-0', 'pointer-events-none');
    return;
  }
  el.classList.add('opacity-0', 'pointer-events-none');
  errorBannerFadeTimer = setTimeout(() => {
    el.classList.add('hidden');
    el.classList.remove('opacity-0', 'pointer-events-none');
  }, 300);
}

function showImportErrorBanner() {
  const n = state.diagnostics.length;
  if (n === 0) { dismissErrorBanner(true); return; }
  const hasAnyError = state.diagnostics.some((d: any) => d.severity === 'error');
  const noun = hasAnyError ? 'issue' : 'warning';
  const txt: any = document.getElementById('errorBannerText');
  if (txt) txt.textContent = n === 1 ? `There is 1 ${noun}.` : `There are ${n} ${noun}s.`;
  const dot: any = document.getElementById('errorBannerDot');
  if (dot) {
    dot.classList.toggle('bg-[var(--primary)]', hasAnyError);
    dot.classList.toggle('bg-[var(--warning)]', !hasAnyError);
  }
  const el: any = document.getElementById('errorBanner');
  clearTimeout(errorBannerTimer);
  clearTimeout(errorBannerFadeTimer);
  el.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
  errorBannerTimer = setTimeout(() => dismissErrorBanner(false), 4500);
}

function escHtml(s: any) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderErrorsModal() {
  const diags = state.diagnostics;
  const counts = {
    all: diags.length,
    missing_shape: diags.filter((d: any) => d.category === 'missing_shape').length,
    floating: diags.filter((d: any) => d.category === 'floating').length,
    color: diags.filter((d: any) => d.category === 'color').length,
    layout: diags.filter((d: any) => d.category === 'layout').length,
  };
  if (!Object.prototype.hasOwnProperty.call(counts, errFilter)) errFilter = 'all';

  (document.getElementById('errModalTitle') as any).textContent = diags.length === 0
    ? 'No Model Issues'
    : `Model Issues (${diags.length})`;

  const tabs = [
    { id: 'all', label: `All (${counts.all})` },
    { id: 'missing_shape', label: `Missing Shapes (${counts.missing_shape})` },
    { id: 'floating', label: `Disconnected (${counts.floating})` },
    { id: 'color', label: `Colors (${counts.color})` },
    { id: 'layout', label: `Page Layout (${counts.layout})` },
  ];
  const bar: any = document.getElementById('errFilterBar');
  bar.innerHTML = tabs.map((t: any) => `
    <button data-ef="${t.id}" class="ef-btn shrink-0 px-3 py-1 rounded-md font-semibold transition ${errFilter === t.id ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--background)] border border-[var(--border)]'}">${t.label}</button>
  `).join('');
  bar.querySelectorAll('.ef-btn').forEach((b: any) => {
    b.onclick = () => {
      errFilter = b.getAttribute('data-ef') || 'all';
      renderErrorsModal();
    };
  });

  const body: any = document.getElementById('errListBody');
  // Reset scroll offset BEFORE replacing innerHTML so iOS WebKit never leaves the
  // composited scroll layer stranded below shorter tab content (e.g., 22 items -> 1 item).
  body.scrollTop = 0;

  const filtered = errFilter === 'all' ? diags : diags.filter((d: any) => d.category === errFilter);

  if (filtered.length === 0) {
    body.innerHTML = `
      <div class="py-10 text-center space-y-2">
        <div class="w-11 h-11 mx-auto rounded-md bg-emerald-500/15 text-emerald-600 flex items-center justify-center text-lg font-bold">✓</div>
        <div class="font-bold text-sm">Looking clean!</div>
        <p class="text-xs text-[var(--muted-foreground)]">No issues in this category.</p>
      </div>`;
    body.scrollTop = 0;
    requestAnimationFrame(() => { body.scrollTop = 0; });
    return;
  }

  let html = '';
  if (counts.missing_shape > 0 && (errFilter === 'all' || errFilter === 'missing_shape')) {
    html += `
      <div class="p-3 rounded-2xl bg-[var(--primary-soft)] border border-[var(--primary-border)] flex items-center justify-between gap-2 flex-wrap">
        <div class="text-xs">
          <div class="font-bold text-[var(--primary-ink)]">Missing ${counts.missing_shape} piece shape${counts.missing_shape > 1 ? 's' : ''}</div>
          <div class="text-[var(--muted-foreground)]">Fetch missing shapes from the public LDraw library or import <b>complete.zip</b>.</div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button id="errFetchLibQuick" class="px-3 py-1.5 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold">Fetch Online</button>
          <button id="errImportLibQuick" class="px-3 py-1.5 rounded-md border border-[var(--primary-border)] text-[var(--primary-ink)] bg-[var(--card)] font-semibold">Import .zip</button>
        </div>
      </div>`;
  }

  const activeLayoutWarn = state.pageSizeWarning?.hasWarning ? state.pageSizeWarning : null;
  const activeLayoutAction = activeLayoutWarn ? getPrimaryPageSizeAction(activeLayoutWarn) : null;
  if (counts.layout > 0 && activeLayoutWarn && (errFilter === 'all' || errFilter === 'layout')) {
    html += `
      <div class="p-3 rounded-2xl bg-[var(--warning-soft)] border border-[var(--warning)]/35 flex items-center justify-between gap-2 flex-wrap">
        <div class="text-xs min-w-0 flex-1 basis-[200px]">
          <div class="font-bold text-[var(--warning)]">Page size below readability target</div>
          <div class="text-[var(--muted-foreground)]">Choose a larger print paper size (or Screen Fit) so every step keeps at least 1″ × 1″ area and 0.5 cm/stud.</div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
          ${activeLayoutAction ? `<button id="errApplyLargerSizeQuick" type="button" class="px-3 py-1.5 rounded-md bg-[var(--warning)] text-white hover:opacity-90 font-semibold cursor-pointer">${escHtml(activeLayoutAction.buttonLabel)}</button>` : ''}
          <button id="errOpenPageSetupQuick" type="button" class="px-3 py-1.5 rounded-md border border-[var(--warning)]/40 text-[var(--warning)] bg-[var(--card)] hover:bg-[var(--surface-hover)] font-semibold cursor-pointer">Page Setup</button>
        </div>
      </div>`;
  }

  const activeLayoutLinks = activeLayoutWarn ? getPageSizeWarningStepLinks(activeLayoutWarn) : [];
  html += filtered.map((d: any) => {
    const isErr = d.severity === 'error';
    const isLayoutMulti = d.category === 'layout' && activeLayoutLinks.length > 0;
    const detailHtml = isLayoutMulti
      ? renderPageSizeWarningMessageHtml(d.detail, activeLayoutLinks)
      : escHtml(d.detail);
    const extraStepListHtml = isLayoutMulti
      ? renderPageSizeWarningStepListHtml(activeLayoutLinks)
      : '';
    return `
      <div ${isLayoutMulti ? 'data-layout-diag-card' : ''} class="p-3 rounded-2xl border border-[var(--border)] bg-[var(--background)] flex items-start justify-between gap-2.5">
        <div class="space-y-1 min-w-0 flex-1">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="px-2 py-0.5 rounded-md text-xs font-bold ${isErr ? 'bg-[var(--danger-soft)] text-[var(--danger)]' : 'bg-[var(--warning-soft)] text-[var(--warning)]'}">${isErr ? 'Error' : 'Warning'}</span>
            <span class="font-bold break-words">${escHtml(d.title)}</span>
            ${d.partCode ? `<span class="px-1.5 py-0.5 rounded-md text-xs font-mono bg-black/5 dark:bg-white/10 text-[var(--muted-foreground)] break-all">${escHtml(d.partCode)}</span>` : ''}
          </div>
          <p class="text-xs text-[var(--muted-foreground)] leading-relaxed break-words">${detailHtml}</p>
          ${extraStepListHtml}
        </div>
        ${d.stepId ? `<button data-jump-step="${escHtml(d.stepId)}" class="jump-step-btn shrink-0 px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--card)] font-semibold hover:border-[var(--primary)] hover:text-[var(--primary-ink)]">Step ${d.stepNum}${d.stepAbsNum && d.stepAbsNum !== d.stepNum ? ` · #${d.stepAbsNum}` : ''} →</button>` : ''}
      </div>`;
  }).join('');

  body.innerHTML = html;
  // Force clean scroll & WebKit compositing sync after DOM update
  body.scrollTop = 0;
  void body.offsetHeight;
  requestAnimationFrame(() => { body.scrollTop = 0; });

  const quickFetch: any = body.querySelector('#errFetchLibQuick');
  if (quickFetch) quickFetch.onclick = async () => {
    (document.getElementById('errorsModal') as any).classList.add('hidden');
    openBricksLibraryModal('manage');
    await fetchMissingPartsOnline();
  };
  const quickLib: any = body.querySelector('#errImportLibQuick');
  if (quickLib) quickLib.onclick = () => {
    (document.getElementById('errorsModal') as any).classList.add('hidden');
    openBricksLibraryModal('manage');
    (document.getElementById('libImportInput') as any)?.click();
  };
  const quickLargerSize: any = body.querySelector('#errApplyLargerSizeQuick');
  if (quickLargerSize && activeLayoutAction) quickLargerSize.onclick = () => {
    applySuggestedPageSize(activeLayoutAction);
  };
  const quickPageSetup: any = body.querySelector('#errOpenPageSetupQuick');
  if (quickPageSetup) quickPageSetup.onclick = () => {
    (document.getElementById('errorsModal') as any).classList.add('hidden');
    openPageSetupModal();
  };
  body.querySelectorAll('[data-layout-diag-card]').forEach((cardEl: any) => {
    bindPageSizeWarningStepLinks(cardEl, { closeErrorsModal: true });
  });
  body.querySelectorAll('.jump-step-btn').forEach((btn: any) => {
    btn.onclick = () => {
      const sid = btn.getAttribute('data-jump-step');
      if (sid) jumpToStepById(sid, { closeErrorsModal: true });
    };
  });
}

function openErrorsModal() {
  closeMenu();
  dismissErrorBanner();
  if (errFilter !== 'all' && state.diagnostics.length > 0 && !state.diagnostics.some((d: any) => d.category === errFilter)) {
    errFilter = 'all';
  }
  acknowledgeCurrentDiagnostics();
  renderErrorsModal();
  (document.getElementById('errorsModal') as any).classList.remove('hidden');
  syncAppUrlHash();
}

function openPageSetupModal() {
  closeMenu();
  syncMenuControls();
  (document.getElementById('pageSetupModal') as any).classList.remove('hidden');
  syncAppUrlHash();
}

function isBomSetupModalOpen() {
  const el: any = document.getElementById('bomSetupModal');
  return Boolean(el && !el.classList.contains('hidden'));
}

function openBomSetupModal() {
  if (!canOpenExtraPageSettings(state, 'bom', Boolean(state.model))) return;
  closeMenu();
  document.getElementById('stylePopover')?.classList.add('hidden');
  syncMenuControls();
  (document.getElementById('bomSetupModal') as any).classList.remove('hidden');
  const page = state.pages[state.pageIdx];
  if (page) syncModePillButtons(page);
  syncAppUrlHash();
}

function closePageSetupModal() {
  closeLayoutGroupEditor();
  (document.getElementById('pageSetupModal') as any).classList.add('hidden');
  if (importWizardState.active && importWizardState.subpage === 'pageSetup') {
    returnToImportWizard();
  }
  syncAppUrlHash();
}

function closeBomSetupModal() {
  const el: any = document.getElementById('bomSetupModal');
  if (el) el.classList.add('hidden');
  const page = state.pages[state.pageIdx];
  if (page) syncModePillButtons(page);
  syncAppUrlHash();
}

let lastSourceRecord: any = null; // { kind:'io'|'ldr'|'project', fileName, data, importMode }
let savePrefsTimer: any = null;
function scheduleSaveSessionPrefs() {
  if (!state.model || importWizardState.active) return;
  clearTimeout(savePrefsTimer);
  savePrefsTimer = setTimeout(() => {
    dbPut('prefs', {
      themeId: state.themeId, paperFormat: state.paperFormat, orientation: state.orientation,
      customWidth: state.customWidth, customHeight: state.customHeight, customUnit: state.customUnit,
      density: state.density, layout: state.layout,
      layoutConfig: state.layoutConfig, layoutGroups: state.layoutGroups,
      detectDuplicates: state.detectDuplicates, autoPlacementArrows: state.autoPlacementArrows, arrowColor: state.arrowColor, arrowFallbackColor: state.arrowFallbackColor,
      arrowStyle: state.arrowStyle, arrowOutlines: state.arrowOutlines, arrowLighting: state.arrowLighting,
      highlightNew: state.highlightNew, highlightColor: state.highlightColor,
      highlightLineWeight: state.highlightLineWeight,
      fadePrev: state.fadePrev, fadeOpacity: state.fadeOpacity, skipColorCamoOffsetsWhenFaded: state.skipColorCamoOffsetsWhenFaded, stepLighting: state.stepLighting, highQualityStepRender: state.highQualityStepRender,
      starkBlackOutlines: state.starkBlackOutlines, outlineLineWeight: state.outlineLineWeight, showRotCues: state.showRotCues,
      showSizeGuides: state.showSizeGuides, proportionalPli: state.proportionalPli, pliScale: state.pliScale, showAttachmentStarburst: state.showAttachmentStarburst, minifigStyle: state.minifigStyle, minifigPlacement: state.minifigPlacement, showMinifig1to1: state.showMinifig1to1, stepBorderStyle: state.stepBorderStyle, showStepBorders: state.showStepBorders,
      showPageTitle: state.showPageTitle, wordlessMode: state.wordlessMode, bomShowTextFields: state.bomShowTextFields,
      pageNumberFormat: state.pageNumberFormat,
      pageNumberPosition: normalizePageNumberPosition(state.pageNumberPosition),
      ...pickExtraPagesConfig(state),
      bomConfig: state.bomConfig,
      overrides: state.overrides, stepInserts: state.stepInserts, pageInserts: state.pageInserts, dividerAfter: state.dividerAfter,
      coverMeta: state.coverMeta, completeMeta: state.completeMeta, backMeta: state.backMeta, pageIdx: state.pageIdx,
      seenDiagnosticKeys: serializeSeenDiagnosticKeys(state.seenDiagnosticKeys),
    });
  }, 450);
}

function restoreEmbeddedModelAssets(rawAssets: any) {
  embeddedDatRaw.clear();
  embeddedDatTitles.clear();
  embeddedDatCompiled.clear();
  compositePartDefs.clear();
  pliThumbCache.clear();
  submodelThumbCache.clear();
  clearMinifigDiagramCaches();
  overviewThumbCache.bumpEpoch();
  textureStore.clearEmbedded();

  const assets = deserializeEmbeddedModelAssets(rawAssets);
  const texKeysToPredecode = new Set<string>();
  const referencedTexNames = new Set<string>();
  for (const [k, lines] of assets.embeddedDat.entries()) {
    embeddedDatRaw.set(k, lines);
    for (const key of textureStore.scanDatLinesForTextures(lines, 'embedded')) {
      texKeysToPredecode.add(key);
    }
    for (const norm of extractTexmapTextureNamesFromLines(lines)) {
      referencedTexNames.add(norm);
      const base = norm.split('/').pop();
      if (base) referencedTexNames.add(base);
    }
  }
  for (const [k, title] of assets.embeddedDatTitles.entries()) {
    embeddedDatTitles.set(k, title);
  }
  for (const [k, def] of assets.compositePartDefs.entries()) {
    compositePartDefs.set(k, def);
  }
  const texturesToImport: Array<{ names?: string[]; name?: string; base64Png: string }> = [];
  const referencedImportEntries: Array<{ names?: string[]; name?: string; base64Png: string }> = [];
  for (const entry of assets.embeddedTextures || []) {
    if (!entry || typeof entry.base64Png !== 'string' || entry.base64Png.length < 16) continue;
    const rawNames = Array.isArray(entry.names)
      ? entry.names.filter((n: any): n is string => typeof n === 'string' && n.trim().length > 0)
      : [];
    if (rawNames.length === 0) {
      referencedImportEntries.push(entry);
      continue;
    }
    const normNames = rawNames.map((n: string) => normalizeTextureName(n)).filter(Boolean);
    const isReferenced = normNames.some((n: string) => {
      const base = n.split('/').pop() || '';
      return referencedTexNames.has(n) || (base && referencedTexNames.has(base));
    });
    if (isReferenced) {
      referencedImportEntries.push(entry);
    } else if (!normNames.some((n: string) => n.startsWith('imageresource/'))) {
      // Keep non-ImageResource named `!DATA` entries registered in case a library `.dat` references them,
      // without eagerly predecoding unreferenced textures on startup.
      texturesToImport.push(entry);
    }
  }
  if (texturesToImport.length > 0) {
    textureStore.importEmbeddedTextures(texturesToImport);
  }
  for (const key of textureStore.importEmbeddedTextures(referencedImportEntries)) {
    texKeysToPredecode.add(key);
  }
  return Array.from(texKeysToPredecode);
}

function buildBiwProjectPayload({ includeSessionMeta = false }: any = {}) {
  if (!state.model) return null;
  if (!state.model._projectId) state.model._projectId = createProjectId();
  const projectId = String(state.model._projectId);
  const activeTheme = getActiveTheme();
  const embeddedCustomTheme = activeTheme && !activeTheme.builtIn && !BUILT_IN_THEME_IDS.has(activeTheme.id) ? activeTheme : undefined;
  const embeddedCustomFonts = collectReferencedCustomFonts(activeTheme ? [activeTheme] : []);
  const embeddedAssets = serializeEmbeddedModelAssets({
    embeddedDatRaw,
    embeddedDatTitles,
    compositePartDefs,
    embeddedTextures: textureStore.exportEmbeddedTextures(),
  });
  const payload: any = {
    format: PROJECT_FILE_FORMAT,
    version: PROJECT_FILE_STUDIO_VERSION,
    autoPlacementVersion: AUTO_PLACEMENT_CACHE_VERSION,
    projectId,
    title: state.model.title || 'Untitled Manual',
    chapters: state.model.chapters,
    ...embeddedAssets,
    overrides: state.overrides,
    stepInserts: state.stepInserts,
    pageInserts: state.pageInserts,
    dividerAfter: state.dividerAfter,
    coverMeta: state.coverMeta,
    completeMeta: state.completeMeta,
    backMeta: state.backMeta,
    bomConfig: state.bomConfig,
    wordlessMode: state.wordlessMode,
    bomShowTextFields: state.bomShowTextFields,
    stepBorderStyle: state.stepBorderStyle,
    showStepBorders: state.showStepBorders,
    showPageTitle: state.showPageTitle,
    showProgressBar: state.showProgressBar,
    autoPlacementArrows: state.autoPlacementArrows,
    arrowColor: state.arrowColor,
    arrowFallbackColor: state.arrowFallbackColor,
    arrowStyle: state.arrowStyle,
    arrowOutlines: state.arrowOutlines,
    arrowLighting: state.arrowLighting,
    stepLighting: state.stepLighting,
    highQualityStepRender: state.highQualityStepRender,
    highlightNew: state.highlightNew,
    highlightColor: state.highlightColor,
    highlightLineWeight: state.highlightLineWeight,
    starkBlackOutlines: state.starkBlackOutlines,
    outlineLineWeight: state.outlineLineWeight,
    fadePrev: state.fadePrev,
    fadeOpacity: state.fadeOpacity,
    skipColorCamoOffsetsWhenFaded: state.skipColorCamoOffsetsWhenFaded,
    showRotCues: state.showRotCues,
    showSizeGuides: state.showSizeGuides,
    proportionalPli: state.proportionalPli,
    pliScale: state.pliScale,
    showAttachmentStarburst: state.showAttachmentStarburst,
    pageNumberFormat: state.pageNumberFormat,
    pageNumberPosition: normalizePageNumberPosition(state.pageNumberPosition),
    ...pickExtraPagesConfig(state),
    detectDuplicates: state.detectDuplicates,
    minifigStyle: state.minifigStyle,
    minifigPlacement: state.minifigPlacement,
    showMinifig1to1: state.showMinifig1to1,
    themeId: state.themeId,
    ...(embeddedCustomTheme ? { customTheme: embeddedCustomTheme } : {}),
    ...(embeddedCustomFonts.length > 0 ? { customFonts: embeddedCustomFonts } : {}),
    paperFormat: state.paperFormat,
    customWidth: state.customWidth,
    customHeight: state.customHeight,
    customUnit: state.customUnit,
    customPaperW: state.customPaperW,
    customPaperH: state.customPaperH,
    orientation: state.orientation,
    density: state.density,
    layout: state.layout,
    layoutConfig: state.layoutConfig,
    layoutGroups: state.layoutGroups,
  };
  if (includeSessionMeta) {
    const kind = lastSourceRecord?.kind === 'io' || lastSourceRecord?.kind === 'ldr' || lastSourceRecord?.kind === 'project'
      ? lastSourceRecord.kind
      : 'project';
    const sourceSignature = (kind === 'io' || kind === 'ldr')
      ? computeSourceSignature(lastSourceRecord)
      : `project:${lastSourceRecord?.fileName || state.model.title || 'manual'}`;
    payload._sessionMeta = {
      projectId,
      sourceSignature,
      kind,
      fileName: lastSourceRecord?.fileName || '',
      importMode: state.model._mode || lastSourceRecord?.importMode || 'auto',
      subdivisionPlan: state.model._subdivisionPlan ?? lastSourceRecord?.subdivisionPlan ?? null,
      cameraLayoutAspect: state.model._cameraLayoutAspect,
      pageIdx: state.pageIdx,
      seenDiagnosticKeys: serializeSeenDiagnosticKeys(state.seenDiagnosticKeys),
      debugLog: state.debugLog,
      savedAt: Date.now(),
    };
  }
  return payload;
}

let saveInternalBiwTimer: any = null;
function persistInternalBiwProject(immediate: any = false) {
  if (!state.model || !Array.isArray(state.model.chapters) || state.model.chapters.length === 0 || importWizardState.active) return;
  const run = () => {
    try {
      const biw = buildBiwProjectPayload({ includeSessionMeta: true });
      if (biw) {
        void dbPut('lastProject', biw);
        void saveRecentProject(biw, {
          id: biw.projectId,
          title: biw.title,
          fileName: biw._sessionMeta?.fileName || undefined,
        }).then(() => {
          if (typeof deps.onRecentProjectsChanged === 'function') deps.onRecentProjectsChanged();
        });
      }
    } catch (_: any) {
      // Ignore serialization / quota errors
    }
  };
  clearTimeout(saveInternalBiwTimer);
  saveInternalBiwTimer = null;
  if (immediate) run();
  else saveInternalBiwTimer = setTimeout(run, 600);
}

async function flushCurrentProjectSnapshot() {
  clearTimeout(saveInternalBiwTimer);
  saveInternalBiwTimer = null;
  if (!state.model || !Array.isArray(state.model.chapters) || state.model.chapters.length === 0 || importWizardState.active) return;
  try {
    const biw = buildBiwProjectPayload({ includeSessionMeta: true });
    if (!biw) return;
    await Promise.all([
      dbPut('lastProject', biw).catch(() => {}),
      saveRecentProject(biw, {
        id: biw.projectId,
        title: biw.title,
        fileName: biw._sessionMeta?.fileName || undefined,
      }).catch(() => null),
    ]);
    if (typeof deps.onRecentProjectsChanged === 'function') deps.onRecentProjectsChanged();
  } catch (_: any) {
    // Ignore serialization / quota errors
  }
}

async function ensureParsedModelHydrated() {
  if (state.model?._parsed) return state.model._parsed;
  if (!isRestorableModelRecord(lastSourceRecord)) return null;
  try {
    if (lastSourceRecord.kind === 'io' && lastSourceRecord.data) {
      const hasLoadedAssets = embeddedDatRaw.size > 0 || textureStore.exportEmbeddedTextures().length > 0;
      const { m1Text, m2Text } = await extractIoArchive(lastSourceRecord.data, { skipAssets: hasLoadedAssets });
      const parsed = parseImportedModel(m1Text, m2Text, lastSourceRecord.fileName);
      if (state.model) state.model._parsed = parsed;
      return parsed;
    }
    if (lastSourceRecord.kind === 'ldr' && typeof lastSourceRecord.data === 'string') {
      const parsed = parseImportedModel(lastSourceRecord.data, '', lastSourceRecord.fileName);
      if (state.model) state.model._parsed = parsed;
      return parsed;
    }
  } catch (_: any) {}
  return null;
}

// =========================================================================
// HASH URL ROUTING (Manual Pages + App Views & Preview with Graceful Fallback)
// =========================================================================
let urlRoutingReady = false;
let isApplyingUrlRoute = false;

function isModalVisibleById(id: any) {
  const el: any = document.getElementById(id);
  return Boolean(el && !el.classList.contains('hidden'));
}

function getActiveModalRouteId() {
  if (isModalVisibleById('interactiveHtmlPreviewModal')) return 'preview';
  if (isModalVisibleById('settingsModal')) return 'settings';
  if (isModalVisibleById('bricksLibraryModal')) return 'bricks-library';
  if (isModalVisibleById('overviewModal')) return 'overview';
  if (isModalVisibleById('pageSetupModal')) return 'page-setup';
  if (isModalVisibleById('bomSetupModal')) return 'parts-list-setup';
  if (isModalVisibleById('exportModal')) return 'export';
  if (isModalVisibleById('errorsModal')) return 'issues';
  if (isModalVisibleById('shortcutsModal')) return 'shortcuts';
  if (isModalVisibleById('openModelModal')) return 'open';
  return null;
}

function syncAppUrlHash({ push = false }: any = {}) {
  if (!urlRoutingReady || isApplyingUrlRoute || typeof window === 'undefined' || !window.location) return;
  try {
    const pageTarget = state.model && Array.isArray(state.pages) && state.pages.length > 0
      ? buildPageTargetFromPage(state.pages, state.pageIdx)
      : null;
    const modal = getActiveModalRouteId();
    const nextHash = formatAppRoute({ page: pageTarget, modal });
    const currentHash = window.location.hash || '';
    if (nextHash === currentHash) return;
    const baseUrl = window.location.pathname + window.location.search;
    const targetUrl = nextHash ? `${baseUrl}${nextHash}` : baseUrl;
    if (push && typeof window.history?.pushState === 'function') {
      window.history.pushState(null, '', targetUrl);
    } else if (typeof window.history?.replaceState === 'function') {
      window.history.replaceState(null, '', targetUrl);
    }
  } catch (_: any) {
    // Ignore history API restrictions (e.g. sandboxed iframes / file://)
  }
}

function closeAllRoutableModals(exceptModal: any = null) {
  if (exceptModal !== 'preview' && isModalVisibleById('interactiveHtmlPreviewModal')) closeInteractiveHtmlPreview();
  if (exceptModal !== 'settings' && isModalVisibleById('settingsModal')) closeSettingsModal();
  if (exceptModal !== 'bricks-library' && isModalVisibleById('bricksLibraryModal')) closeBricksLibraryModal({ skipReturnToSettings: true });
  if (exceptModal !== 'overview' && isModalVisibleById('overviewModal')) closeOverviewModal();
  if (exceptModal !== 'page-setup' && isModalVisibleById('pageSetupModal')) closePageSetupModal();
  if (exceptModal !== 'parts-list-setup' && isModalVisibleById('bomSetupModal')) closeBomSetupModal();
  if (exceptModal !== 'export' && isModalVisibleById('exportModal')) {
    document.getElementById('exportModal')?.classList.add('hidden');
    const expBtn = document.getElementById('btnHeaderExport');
    if (expBtn) {
      expBtn.classList.remove('export-chip-open');
      expBtn.setAttribute('aria-expanded', 'false');
    }
  }
  if (exceptModal !== 'issues' && isModalVisibleById('errorsModal')) {
    document.getElementById('errorsModal')?.classList.add('hidden');
  }
  if (exceptModal !== 'shortcuts' && isModalVisibleById('shortcutsModal')) closeShortcutsModal({ skipReturnToSettings: true });
  if (isModalVisibleById('debugReportModal')) closeDebugReportModal({ skipReturnToSettings: true });
  if (exceptModal !== 'open' && isModalVisibleById('openModelModal')) closeOpenModelModal();
}

function applyAppRoute(route: any) {
  if (!route) return false;
  isApplyingUrlRoute = true;
  let appliedAny = false;
  try {
    if (route.page && state.model && Array.isArray(state.pages) && state.pages.length > 0) {
      const targetIdx = resolvePageIndexFromRouteTarget(state.pages, route.page);
      if (targetIdx !== null && targetIdx !== state.pageIdx) {
        state.pageIdx = targetIdx;
        deps.getRenderAll()({ pageNavigationOnly: true });
        appliedAny = true;
      } else if (targetIdx !== null) {
        appliedAny = true;
      }
    }

    const modal = route.modal;
    closeAllRoutableModals(modal);
    if (modal) {
      switch (modal) {
        case 'preview':
          if (state.model && state.pages.length > 0) {
            if (!isModalVisibleById('interactiveHtmlPreviewModal')) void runInteractiveHtmlPreview();
            appliedAny = true;
          }
          break;
        case 'settings':
          if (!isModalVisibleById('settingsModal')) openSettingsModal();
          appliedAny = true;
          break;
        case 'bricks-library':
          if (!isModalVisibleById('bricksLibraryModal')) openBricksLibraryModal();
          appliedAny = true;
          break;
        case 'shortcuts':
          if (!isModalVisibleById('shortcutsModal')) openShortcutsModal();
          appliedAny = true;
          break;
        case 'open':
          if (!isModalVisibleById('openModelModal')) openOpenModelModal();
          appliedAny = true;
          break;
        case 'overview':
          if (state.model) {
            if (!isModalVisibleById('overviewModal')) openOverviewModal();
            appliedAny = true;
          }
          break;
        case 'page-setup':
          if (state.model) {
            if (!isModalVisibleById('pageSetupModal')) openPageSetupModal();
            appliedAny = true;
          }
          break;
        case 'parts-list-setup':
          if (state.model && canOpenExtraPageSettings(state, 'bom', true)) {
            if (!isModalVisibleById('bomSetupModal')) openBomSetupModal();
            appliedAny = true;
          }
          break;
        case 'export':
          if (state.model) {
            if (!isModalVisibleById('exportModal')) openExportModal();
            appliedAny = true;
          }
          break;
        case 'issues':
          if (state.model) {
            if (!isModalVisibleById('errorsModal')) openErrorsModal();
            appliedAny = true;
          }
          break;
      }
    }
  } finally {
    isApplyingUrlRoute = false;
  }
  return appliedAny;
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    if (!urlRoutingReady || isApplyingUrlRoute) return;
    const parsed = parseAppRoute(window.location.hash);
    if (parsed) {
      applyAppRoute(parsed);
    } else {
      isApplyingUrlRoute = true;
      try { closeAllRoutableModals(null); } finally { isApplyingUrlRoute = false; }
    }
  });
}

// Hook renderAll to keep session preferences & URL hash persisted automatically
const _origRenderAll = deps.getRenderAll();
const _wrappedRenderAll = function (renderOpts: any = {}) {
  applyActiveThemeStyleToState();
  noteThemeUsed();
  _origRenderAll(renderOpts);
  updateLibraryStatusUI();
  updateErrorIndicators();
  scheduleSaveSessionPrefs();
  syncAppUrlHash();
};
deps.setRenderAll(_wrappedRenderAll);

function persistCustomUploadedFonts() {
  try {
    dbPut('customUploadedFonts', getCustomUploadedFonts());
  } catch { /* ignore */ }
}

let startupLoadingActive = false;

const STARTUP_CANCEL_REVEAL_MS = 10000;
/** E2E hook: lets tests shorten the reveal delay without waiting 10s. */
function getStartupCancelRevealMs(): number {
  const override = (globalThis as any).__biwStartupCancelRevealMs;
  return typeof override === 'number' && override >= 0 ? override : STARTUP_CANCEL_REVEAL_MS;
}
let startupCancelTimer: any = null;
let cancelRestoreHandler: (() => void) | null = null;

function setStartupCancelVisible(visible: boolean) {
  const btn: any = document.getElementById('startupLoadingCancelBtn');
  if (!btn) return;
  if (visible) {
    // Only offer Cancel while the loading screen is actually on screen.
    const screenEl: any = document.getElementById('startupLoadingScreen');
    if (!screenEl || screenEl.classList.contains('hidden')) return;
  }
  btn.classList.toggle('hidden', !visible);
}

function showStartupLoadingScreen(phase: any, hint: any = null, override: any = null) {
  if (!startupLoadingActive && cancelRestoreHandler) {
    clearTimeout(startupCancelTimer);
    startupCancelTimer = setTimeout(() => setStartupCancelVisible(true), getStartupCancelRevealMs());
  }
  startupLoadingActive = true;
  const vm = getStartupLoadingViewModel(phase, hint, override);
  const screenEl: any = document.getElementById('startupLoadingScreen');
  const titleEl: any = document.getElementById('startupLoadingTitle');
  const statusEl: any = document.getElementById('startupLoadingStatus');
  const barEl: any = document.getElementById('startupLoadingBar');
  const emptyEl: any = document.getElementById('emptyState');
  if (titleEl) titleEl.textContent = vm.title;
  if (statusEl) statusEl.textContent = vm.status;
  if (barEl) {
    barEl.style.width = `${vm.progressPct}%`;
    barEl.setAttribute('aria-valuenow', String(vm.progressPct));
  }
  if (emptyEl) emptyEl.classList.add('hidden');
  if (screenEl) screenEl.classList.remove('hidden');
}

document.getElementById('startupLoadingCancelBtn')?.addEventListener('click', () => {
  cancelRestoreHandler?.();
});

function hideStartupLoadingScreen() {
  startupLoadingActive = false;
  clearTimeout(startupCancelTimer);
  setStartupCancelVisible(false);
  const screenEl: any = document.getElementById('startupLoadingScreen');
  if (screenEl) screenEl.classList.add('hidden');
}

let opLoadSkipHandler: (() => void) | null = null;

function setOperationLoadingSkipHandler(handler: (() => void) | null) {
  opLoadSkipHandler = typeof handler === 'function' ? handler : null;
  const actionsEl: any = document.getElementById('opLoadActions');
  if (actionsEl) actionsEl.classList.toggle('hidden', !opLoadSkipHandler);
}

document.getElementById('opLoadSkipBtn')?.addEventListener('click', () => {
  const fn = opLoadSkipHandler;
  if (fn) fn();
});

function showOperationLoadingOverlay(phase: any, options: any = {}) {
  const vm = getOperationLoadingViewModel(phase, options);
  const overlayEl: any = document.getElementById('operationLoadingOverlay');
  const titleEl: any = document.getElementById('opLoadTitle');
  const statusEl: any = document.getElementById('opLoadStatus');
  const pctEl: any = document.getElementById('opLoadPct');
  const barEl: any = document.getElementById('opLoadBar');
  if (titleEl) titleEl.textContent = vm.title;
  if (statusEl) statusEl.textContent = vm.status;
  if (pctEl) pctEl.textContent = `${vm.progressPct}%`;
  if (barEl) {
    barEl.style.width = `${vm.progressPct}%`;
    barEl.setAttribute('aria-valuenow', String(vm.progressPct));
  }
  setOperationLoadingSkipHandler(typeof options?.onSkip === 'function' ? options.onSkip : null);
  if (overlayEl) overlayEl.classList.remove('hidden');
}

function hideOperationLoadingOverlay() {
  setOperationLoadingSkipHandler(null);
  const overlayEl: any = document.getElementById('operationLoadingOverlay');
  if (overlayEl) overlayEl.classList.add('hidden');
}

function yieldToBrowserPaint() {
  return new Promise<any>((resolve: any) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => setTimeout(resolve, 0));
    } else {
      setTimeout(resolve, 0);
    }
  });
}

class RestoreCancelledError extends Error {
  constructor() {
    super('Cancelled.');
    this.name = 'RestoreCancelledError';
  }
}

/** Per-restore cancel signal; null when no restore is running. */
let restoreCancelPromise: Promise<never> | null = null;

/**
 * Reject with a descriptive error if `promise` does not settle within `ms`, or as soon as the
 * user cancels the restore. The underlying work keeps running in the background (it only warms
 * caches); the restore itself stops and never applies a partial model.
 */
function withDeadline<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Timed out ${label} while opening the saved session.`)),
      ms,
    );
    restoreCancelPromise?.catch((e) => { clearTimeout(timer); reject(e); });
    Promise.resolve(promise).then(
      (v) => { clearTimeout(timer); resolve(v); },
      (e) => { clearTimeout(timer); reject(e); },
    );
  });
}

const RESTORE_STEP_TIMEOUT_MS = 20000;

async function restoreLastSessionOnStart() {
  restoreCancelPromise = new Promise<never>((_, reject) => {
    cancelRestoreHandler = () => reject(new RestoreCancelledError());
  });
  restoreCancelPromise.catch(() => {});
  // The loading screen may already be visible (startup hint) while IndexedDB is still opening.
  clearTimeout(startupCancelTimer);
  startupCancelTimer = setTimeout(() => setStartupCancelVisible(true), getStartupCancelRevealMs());
  try {
    const initialHint = readStartupModelHint();
    const initialRoute = typeof window !== 'undefined' ? parseAppRoute(window.location.hash) : null;

    // Read all independent session metadata records in a single readonly IndexedDB transaction
    // (avoids multi-transaction contention on Safari/iOS and enforces read timeouts).
    const sessionMap = await withDeadline(dbGetMany(
      ['lastModel', 'lastProject', 'customUploadedFonts', 'deps.getCustomThemes()', 'prefs'],
      DB_STORE,
    ), 60000, 'reading browser storage');
    const rec = sessionMap.get('lastModel') ?? null;
    const savedBiw = sessionMap.get('lastProject') ?? null;
    const dbCustomFonts = sessionMap.get('customUploadedFonts') ?? null;
    const dbThemes = sessionMap.get('deps.getCustomThemes()') ?? null;
    const dbPrefs = sessionMap.get('prefs') ?? null;

    const hasRestorableRaw = isRestorableModelRecord(rec);
    const rawSignature = hasRestorableRaw ? computeSourceSignature(rec) : '';
    const canUseBiwForRaw = hasRestorableRaw && matchesBiwSourceSignature(savedBiw, rawSignature);
    const canUseStandaloneBiw = !hasRestorableRaw && isRestorableBiwProject(savedBiw);
    const canUseSavedBiw = canUseBiwForRaw || canUseStandaloneBiw;
    const hasAnyRestorableSession = hasRestorableRaw || canUseStandaloneBiw;

    const loadingHint = hasRestorableRaw
      ? {
          fileName: rec.fileName || '',
          kind: rec.kind,
          title: (canUseBiwForRaw ? savedBiw.title : undefined)
            || (initialHint && initialHint.fileName === (rec.fileName || '') ? initialHint.title : undefined),
        }
      : canUseStandaloneBiw
        ? {
            fileName: savedBiw._sessionMeta?.fileName || '',
            kind: savedBiw._sessionMeta?.kind || 'project',
            title: savedBiw.title,
          }
        : null;

    if (hasAnyRestorableSession && loadingHint) {
      writeStartupModelHint(loadingHint);
      showStartupLoadingScreen(
        canUseSavedBiw ? 'fetching_parts' : 'library',
        loadingHint,
        canUseSavedBiw ? { progressPct: 18 } : null,
      );
    } else {
      writeStartupModelHint(null);
      hideStartupLoadingScreen();
    }

    // Hydrate custom themes synchronously and start font hydration in parallel with model loading
    if (Array.isArray(dbThemes) && dbThemes.length > 0 && deps.getCustomThemes().length === 0) {
      const restored = dbThemes.map((t: any) => normalizeCustomTheme(t)).filter(Boolean);
      if (restored.length > 0) {
        deps.setCustomThemes(restored);
        saveCustomThemesToStorage(deps.getCustomThemes());
      }
    } else if (deps.getCustomThemes().length > 0 && (!Array.isArray(dbThemes) || dbThemes.length === 0)) {
      dbPut('deps.getCustomThemes()', deps.getCustomThemes());
    }
    const fontHydrationPromise: Promise<void> = (Array.isArray(dbCustomFonts) && dbCustomFonts.length > 0)
      ? withDeadline(hydrateCustomUploadedFonts(dbCustomFonts), RESTORE_STEP_TIMEOUT_MS, 'loading custom fonts').then(() => {})
      : Promise.resolve();

    if (!hasAnyRestorableSession) {
      await fontHydrationPromise;
      urlRoutingReady = true;
      deps.getRenderAll()();
      if (initialRoute) applyAppRoute(initialRoute);
      scheduleIdleFullBricksLibraryLoad();
      return;
    }

    const prefs = dbPrefs || {};
    if (prefs.themeId) state.themeId = resolveThemeById(prefs.themeId, deps.getCustomThemes()).id;
    if (prefs.paperFormat) state.paperFormat = prefs.paperFormat;
    if (prefs.orientation) state.orientation = prefs.orientation;
    if (typeof prefs.customWidth === 'number') state.customWidth = prefs.customWidth;
    if (typeof prefs.customHeight === 'number') state.customHeight = prefs.customHeight;
    if (prefs.customUnit === 'in' || prefs.customUnit === 'cm') state.customUnit = prefs.customUnit;
    if (prefs.density) state.density = prefs.density;
    if (prefs.layout) state.layout = prefs.layout;
    state.layoutConfig = normalizePageLayoutSpec(prefs.layoutConfig, prefs.layout);
    state.layoutGroups = normalizeLayoutGroups(prefs.layoutGroups);
    syncLegacyLayoutFlag();
    state.detectDuplicates = true;
    if (prefs.minifigStyle) state.minifigStyle = normalizeMinifigStepStyle(prefs.minifigStyle);
    if (prefs.minifigPlacement) state.minifigPlacement = normalizeMinifigPlacementMode(prefs.minifigPlacement);
    adoptLegacyStyleOptions(prefs);
    // Legacy sessions saved before Wordless mode keep their prior labeled defaults.
    state.wordlessMode = typeof prefs.wordlessMode === 'boolean' ? prefs.wordlessMode : false;
    state.bomShowTextFields = typeof prefs.bomShowTextFields === 'boolean' ? prefs.bomShowTextFields : !state.wordlessMode;
    if (prefs.pageNumberFormat) state.pageNumberFormat = prefs.pageNumberFormat;
    else state.pageNumberFormat = getWordlessSurfaceDefaults(state.wordlessMode).pageNumberFormat;
    state.pageNumberPosition = normalizePageNumberPosition(prefs.pageNumberPosition);
    applyExtraPagesConfig(state, hasAnyExtraPagesFlag(prefs) ? prefs : (canUseSavedBiw ? savedBiw : prefs));

    let effectiveRec = hasRestorableRaw
      ? rec
      : { kind: savedBiw._sessionMeta?.kind || 'project', fileName: savedBiw._sessionMeta?.fileName || '' };

    if (canUseSavedBiw) {
      // FAST PATH: restore the internally saved .biw project directly (skipping .io unzip, parsing, & buildManualFromParsed!)
      const embeddedTexKeys = restoreEmbeddedModelAssets(savedBiw);
      // Kick off embedded decal decoding immediately so it overlaps with IndexedDB part loading & font hydration.
      const embeddedDecodePromise = embeddedTexKeys.length > 0
        ? textureStore.predecodeKeys(embeddedTexKeys)
        : Promise.resolve(0);
      const leafIds = collectLeafPartIdsFromChapters(savedBiw.chapters);
      const [libTexKeys] = await Promise.all([
        withDeadline(loadPartsFromLibraryForIds(leafIds, ({ loaded, total }) => {
          const ratio = total > 0 ? loaded / total : 1;
          showStartupLoadingScreen('fetching_parts', loadingHint, {
            loadedParts: loaded,
            totalParts: total,
            progressPct: 18 + Math.round(ratio * 60),
          });
        }), RESTORE_STEP_TIMEOUT_MS, 'loading parts from the library'),
        fontHydrationPromise,
      ]);
      const pendingTexKeys = textureStore.getPendingKeys([...embeddedTexKeys, ...libTexKeys]);
      if (pendingTexKeys.length > 0) {
        showStartupLoadingScreen('textures', loadingHint, { progressPct: 84 });
        await yieldToBrowserPaint();
        await Promise.all([embeddedDecodePromise, textureStore.predecodeKeys(pendingTexKeys)]);
      } else {
        await embeddedDecodePromise;
      }
      const meta = savedBiw._sessionMeta || {};
      if (!hasComputedAutoPlacementOffsets(savedBiw.chapters, savedBiw.autoPlacementVersion ?? meta.autoPlacementVersion)) {
        showStartupLoadingScreen('building', loadingHint, { progressPct: 88 });
        await yieldToBrowserPaint();
        assignAutoPlacementOffsets(savedBiw.chapters);
      }
      state.model = {
        title: savedBiw.title || 'Untitled Manual',
        subtitle: '',
        chapters: savedBiw.chapters,
        _projectId: savedBiw.projectId || meta.projectId || createProjectId(),
        _mode: meta.importMode || (effectiveRec as any).importMode || 'auto',
        _subdivisionPlan: meta.subdivisionPlan ?? (effectiveRec as any).subdivisionPlan ?? null,
        _cameraLayoutAspect: meta.cameraLayoutAspect,
      };
    } else if (rec.kind === 'io' && rec.data) {
      showStartupLoadingScreen('extracting', loadingHint);
      await yieldToBrowserPaint();
      const { m1Text, m2Text } = await withDeadline<any>(extractIoArchive(rec.data), 60000, 'extracting the saved .io file');
      showStartupLoadingScreen('parsing', loadingHint);
      await yieldToBrowserPaint();
      const parsed = parseImportedModel(m1Text, m2Text, rec.fileName);
      void textureStore.predecodeEmbedded();
      showStartupLoadingScreen('fetching_parts', loadingHint, { progressPct: 54 });
      const leafIds = collectLeafPartIdsFromParsed(parsed);
      const [libTexKeys] = await Promise.all([
        withDeadline(loadPartsFromLibraryForIds(leafIds, ({ loaded, total }) => {
          const ratio = total > 0 ? loaded / total : 1;
          showStartupLoadingScreen('fetching_parts', loadingHint, {
            loadedParts: loaded,
            totalParts: total,
            progressPct: 54 + Math.round(ratio * 20),
          });
        }), RESTORE_STEP_TIMEOUT_MS, 'loading parts from the library'),
        fontHydrationPromise,
      ]);
      const fetchRes = await withDeadline(
        autoFetchMissingPartsForIds(leafIds, rec.fileName, {
          onProgress: ({ processed, total }) => {
            const ratio = total > 0 ? processed / total : 1;
            showStartupLoadingScreen('fetching_parts', loadingHint, {
              loadedParts: processed,
              totalParts: total,
              progressPct: 74 + Math.round(ratio * 6),
            });
          },
        }),
        45000,
        'downloading missing parts',
      );
      const pendingTexKeys = textureStore.getPendingKeys([...textureStore.getEmbeddedKeys(), ...libTexKeys]);
      if (pendingTexKeys.length > 0) {
        showStartupLoadingScreen('textures', loadingHint);
        await yieldToBrowserPaint();
        await textureStore.predecodeKeys(pendingTexKeys);
      }
      const subPlan = (fetchRes.fetched > 0 && rec.subdivisionPlan && rec.subdivisionPlan.strategy !== 'none')
        ? refreshSubdivisionPlanForParsed(parsed, rec.subdivisionPlan)
        : (rec.subdivisionPlan || null);
      if (subPlan !== rec.subdivisionPlan) {
        effectiveRec = { ...rec, subdivisionPlan: subPlan };
        dbPut('lastModel', effectiveRec);
      }
      showStartupLoadingScreen('building', loadingHint);
      await yieldToBrowserPaint();
      state.model = buildManualFromParsed(parsed, rec.importMode || 'auto', subPlan);
    } else if (rec.kind === 'ldr' && typeof rec.data === 'string') {
      textureStore.clearEmbedded();
      showStartupLoadingScreen('parsing', loadingHint);
      await yieldToBrowserPaint();
      const parsed = parseImportedModel(rec.data, '', rec.fileName);
      void textureStore.predecodeEmbedded();
      showStartupLoadingScreen('fetching_parts', loadingHint, { progressPct: 54 });
      const leafIds = collectLeafPartIdsFromParsed(parsed);
      const [libTexKeys] = await Promise.all([
        withDeadline(loadPartsFromLibraryForIds(leafIds, ({ loaded, total }) => {
          const ratio = total > 0 ? loaded / total : 1;
          showStartupLoadingScreen('fetching_parts', loadingHint, {
            loadedParts: loaded,
            totalParts: total,
            progressPct: 54 + Math.round(ratio * 20),
          });
        }), RESTORE_STEP_TIMEOUT_MS, 'loading parts from the library'),
        fontHydrationPromise,
      ]);
      const fetchRes = await withDeadline(
        autoFetchMissingPartsForIds(leafIds, rec.fileName, {
          onProgress: ({ processed, total }) => {
            const ratio = total > 0 ? processed / total : 1;
            showStartupLoadingScreen('fetching_parts', loadingHint, {
              loadedParts: processed,
              totalParts: total,
              progressPct: 74 + Math.round(ratio * 6),
            });
          },
        }),
        45000,
        'downloading missing parts',
      );
      const pendingTexKeys = textureStore.getPendingKeys([...textureStore.getEmbeddedKeys(), ...libTexKeys]);
      if (pendingTexKeys.length > 0) {
        showStartupLoadingScreen('textures', loadingHint);
        await yieldToBrowserPaint();
        await textureStore.predecodeKeys(pendingTexKeys);
      }
      const subPlan = (fetchRes.fetched > 0 && rec.subdivisionPlan && rec.subdivisionPlan.strategy !== 'none')
        ? refreshSubdivisionPlanForParsed(parsed, rec.subdivisionPlan)
        : (rec.subdivisionPlan || null);
      if (subPlan !== rec.subdivisionPlan) {
        effectiveRec = { ...rec, subdivisionPlan: subPlan };
        dbPut('lastModel', effectiveRec);
      }
      showStartupLoadingScreen('building', loadingHint);
      await yieldToBrowserPaint();
      state.model = buildManualFromParsed(parsed, rec.importMode || 'auto', subPlan);
    } else {
      await fontHydrationPromise;
      urlRoutingReady = true;
      hideStartupLoadingScreen();
      deps.getRenderAll()();
      if (initialRoute) applyAppRoute(initialRoute);
      scheduleIdleFullBricksLibraryLoad();
      return;
    }

    lastSourceRecord = effectiveRec;
    if (!canUseSavedBiw) {
      persistInternalBiwProject(true);
    }
    if (state.model?.title) {
      writeStartupModelHint({
        fileName: effectiveRec.fileName || '',
        kind: effectiveRec.kind,
        title: state.model.title,
      });
    }
    state.overrides = prefs.overrides || {};
    state.stepInserts = prefs.stepInserts || {};
    state.pageInserts = prefs.pageInserts || {};
    state.dividerAfter = prefs.dividerAfter || {};
    state.coverMeta = normalizeCoverMeta(prefs.coverMeta ? { ...state.coverMeta, ...prefs.coverMeta } : state.coverMeta, !state.wordlessMode);
    state.completeMeta = normalizeCompleteMeta(prefs.completeMeta ? { ...state.completeMeta, ...prefs.completeMeta } : { ...state.completeMeta, showText: !state.wordlessMode });
    if (prefs.backMeta) state.backMeta = normalizeBackMeta({ ...state.backMeta, ...prefs.backMeta });
    state.pageIdx = Math.max(0, prefs.pageIdx || 0);
    state.seenDiagnosticKeys = deserializeSeenDiagnosticKeys(prefs.seenDiagnosticKeys);
    // Sync checkboxes in DOM
    const covChk: any = document.getElementById('toggleShowCover');
    if (covChk) covChk.checked = state.showCover;
    const sepChk: any = document.getElementById('toggleShowBrickSeparator');
    if (sepChk) sepChk.checked = Boolean(state.showBrickSeparator);
    const roadChk: any = document.getElementById('toggleShowBuildRoadmap');
    if (roadChk) roadChk.checked = Boolean(state.showBuildRoadmap);
    const playChk: any = document.getElementById('toggleShowPlayFeatures');
    if (playChk) playChk.checked = Boolean(state.showPlayFeatures);
    const compChk: any = document.getElementById('toggleShowComplete');
    if (compChk) compChk.checked = state.showBuildComplete;
    const bomChk: any = document.getElementById('toggleShowPartsList');
    if (bomChk) bomChk.checked = state.showPartsList;
    const backChk: any = document.getElementById('toggleShowBackCover');
    if (backChk) backChk.checked = state.showBackCover;
    const arrCol: any = document.getElementById('arrowColor');
    if (arrCol) arrCol.value = state.arrowColor || DEFAULT_ARROW_COLOR;
    const arrFbCol: any = document.getElementById('arrowFallbackColor');
    if (arrFbCol) arrFbCol.value = state.arrowFallbackColor || '#16a34a';
    syncArrowStyleUI(state);
    const hlCol: any = document.getElementById('highlightColor');
    if (hlCol) hlCol.value = state.highlightColor;
    syncHighlightWeightUI(state);
    syncStepLightingUI(state.stepLighting);
    syncOutlineWeightUI(state);
    (document.getElementById('toggleRotCues') as any).checked = state.showRotCues;
    (document.getElementById('toggleSizeGuides') as any).checked = state.showSizeGuides;
    const propPliEl: any = document.getElementById('toggleProportionalPli');
    if (propPliEl) propPliEl.checked = state.proportionalPli !== false;
    const syncedPliScale = sanitizePliScale(state.pliScale);
    const pliValEl: any = document.getElementById('pliScaleValue');
    if (pliValEl) pliValEl.textContent = `${Math.round(syncedPliScale * 100)}%`;
    const pliDownEl: any = document.getElementById('pliScaleDown');
    if (pliDownEl) pliDownEl.disabled = syncedPliScale <= MIN_PLI_SCALE + 0.001;
    const pliUpEl: any = document.getElementById('pliScaleUp');
    if (pliUpEl) pliUpEl.disabled = syncedPliScale >= MAX_PLI_SCALE - 0.001;
    const attachSbEl: any = document.getElementById('toggleAttachmentStarburst');
    if (attachSbEl) attachSbEl.checked = Boolean(state.showAttachmentStarburst);
    const mf1El: any = document.getElementById('toggleMinifig1to1');
    if (mf1El) mf1El.checked = state.showMinifig1to1;
    const dupEl: any = document.getElementById('toggleDetectDuplicates');
    if (dupEl) dupEl.checked = state.detectDuplicates;
    const wlEl: any = document.getElementById('toggleWordlessMode');
    if (wlEl) wlEl.checked = state.wordlessMode;

    const finalHint = {
      fileName: effectiveRec.fileName || '',
      title: state.model?.title || loadingHint?.title,
    };
    showStartupLoadingScreen('rendering', finalHint, { progressPct: 92 });
    await yieldToBrowserPaint();
    computeModelDiagnostics();
    // Apply URL page target before first render if present & valid (fallback to prefs.pageIdx)
    let rebuiltForRoute = false;
    if (initialRoute?.page) {
      rebuildPages();
      rebuiltForRoute = true;
      const routePageIdx = resolvePageIndexFromRouteTarget(state.pages, initialRoute.page);
      if (routePageIdx !== null) {
        state.pageIdx = routePageIdx;
      }
    }
    resetZoom();
    showStartupLoadingScreen('rendering', finalHint, { status: 'Ready', progressPct: 100 });
    await yieldToBrowserPaint();
    hideStartupLoadingScreen();
    urlRoutingReady = true;
    const savedSessionDebugLog = canUseSavedBiw ? (savedBiw?._sessionMeta?.debugLog ?? savedBiw?.debugLog) : null;
    state.debugLog = savedSessionDebugLog
      ? normalizeDebugReportLog(savedSessionDebugLog)
      : createEmptyDebugReportLog();
    deps.getRenderAll()(rebuiltForRoute ? { skipRebuildPages: true } : undefined);
    const restoredSteps = getAllSteps(state.model);
    recordDebugEvent(
      {
        kind: 'session_restore',
        fileName: effectiveRec.fileName || undefined,
        fileKind: effectiveRec.kind || undefined,
        modelTitle: state.model?.title || undefined,
        stepsAfter: `${restoredSteps.length} steps`,
        page: state.pages.length > 0 ? `Pages 1–${state.pages.length}` : undefined,
        summary: `Restored session for ${effectiveRec.fileName || state.model?.title || 'manual'} (${restoredSteps.length} steps, ${state.pages.length} pages)`,
      },
      { syncBaseline: true },
    );
    if (initialRoute?.modal) {
      applyAppRoute({ page: null, modal: initialRoute.modal });
    }
    if (canUseSavedBiw) {
      persistInternalBiwProject(true);
    }
    if (!canUseSavedBiw && effectiveRec.kind === 'ldr') void fetchMissingPartsOnline({ silent: true });
    showToast(`Reloaded ${state.model.title}`);
    if (getMenuIconErrorBadgeCount(state.diagnostics, state.seenDiagnosticKeys) > 0) showImportErrorBanner();
    scheduleIdleFullBricksLibraryLoad();
  } catch (err: any) {
    // Fail atomically: never leave a half-restored model in memory. The persistence hooks
    // (scheduleSaveSessionPrefs / persistInternalBiwProject) are no-ops without state.model,
    // so the untouched saved session in IndexedDB cannot be overwritten by partial state.
    state.model = null;
    lastSourceRecord = null;
    clearTimeout(savePrefsTimer);
    urlRoutingReady = true;
    hideStartupLoadingScreen();
    deps.getRenderAll()();
    scheduleIdleFullBricksLibraryLoad();
    // Saved data is untouched, so a reload can retry; tell the user instead of silently showing an empty/partial session.
    if (err instanceof RestoreCancelledError) {
      showToast('Cancelled. Your saved session is kept; reload to open it again.');
    } else {
      showToast(`Could not open the saved session: ${err?.message || 'unknown error'} Reload to try again.`);
    }
  } finally {
    cancelRestoreHandler = null;
    restoreCancelPromise = null;
  }
}

// =========================================================================
  // Suppress unused legacy helpers if still present
  void loadSavedBricksLibrary;
  void autoFetchMissingPartsForParsed;
  void saveEmbeddedPartToLocalLibrary;

  return {
    LIB_STORE,
    dbPut,
    dbClearStore,
    dbDelete,
    libThumbCache,
    libUiState,
    LIB_PAGE_BATCH_SIZE,
    getLibSearchDebounceTimer: () => libSearchDebounceTimer,
    setLibSearchDebounceTimer: (v: any) => { libSearchDebounceTimer = v; },
    libPreviewMeshCache,
    setLibPreviewMeshCache: (v: any) => { libPreviewMeshCache = v; },
    invalidateLibraryRenderCaches,
    getLibrarySnapshot,
    getEffectivePreviewColorForPart,
    ensureOnlinePartsCatalog,
    isBricksLibraryModalOpen,
    updateLibraryStatusUI,
    getFullBricksLibraryLoaded: () => fullBricksLibraryLoaded,
    setFullBricksLibraryLoaded: (v: boolean) => { fullBricksLibraryLoaded = v; },
    loadPartsFromLibraryForIds,
    importBricksLibraryFiles,
    autoFetchMissingPartsForIds,
    getFetchPartsInFlight: () => fetchPartsInFlight,
    setFetchPartsInFlight: (v: boolean) => { fetchPartsInFlight = v; },
    getFetchCancelRequested: () => fetchCancelRequested,
    setFetchCancelRequested: (v: boolean) => { fetchCancelRequested = v; },
    getActiveFetchAbortCtrl: () => activeFetchAbortCtrl,
    setActiveFetchAbortCtrl: (v: any) => { activeFetchAbortCtrl = v; },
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
    getErrFilter: () => errFilter,
    setErrFilter: (v: string) => { errFilter = v; },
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
    getLastSourceRecord: () => lastSourceRecord,
    setLastSourceRecord: (v: any) => { lastSourceRecord = v; },
    getSavePrefsTimer: () => savePrefsTimer,
    setSavePrefsTimer: (v: any) => { savePrefsTimer = v; },
    scheduleSaveSessionPrefs,
    restoreEmbeddedModelAssets,
    buildBiwProjectPayload,
    getSaveInternalBiwTimer: () => saveInternalBiwTimer,
    setSaveInternalBiwTimer: (v: any) => { saveInternalBiwTimer = v; },
    persistInternalBiwProject,
    flushCurrentProjectSnapshot,
    ensureParsedModelHydrated,
    syncAppUrlHash,
    persistCustomUploadedFonts,
    getStartupLoadingActive: () => startupLoadingActive,
    setStartupLoadingActive: (v: boolean) => { startupLoadingActive = v; },
    showStartupLoadingScreen,
    hideStartupLoadingScreen,
    showOperationLoadingOverlay,
    hideOperationLoadingOverlay,
    yieldToBrowserPaint,
    restoreLastSessionOnStart,
  };
}
