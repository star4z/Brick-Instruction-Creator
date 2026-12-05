/**
 * Pure Debug Report & Transformation Log engine for Brick Instruction Works.
 *
 * Records a chronological, sequential log of every transformation applied to
 * the current manual:
 * - File imports (`.io`, `.ldr`, `.mpd`, `.biw`) with original file name and
 *   a complete snapshot of the settings used for import
 * - Full step regenerations and partial step regenerations ("sub-generations"),
 *   including generation kind, method, pacing, subdivision plan, conflict policy,
 *   affected steps, and affected pages before & after
 * - All manual modifications (step structure edits, part moves, camera/zoom/pan
 *   adjustments, placement arrows/offsets, page & bag breaks, notes/images,
 *   dividers, cover/complete/back edits, theme/style/layout/BOM
 *   settings) with exact affected pages & timestamps
 * - Undo, Redo, Session Restore, Missing Parts fetch, and Model Close events
 */

export const DEBUG_REPORT_VERSION = 1;
export const MAX_DEBUG_REPORT_ENTRIES = 500;

export type DebugReportEventKind =
  | 'import'
  | 'project_load'
  | 'session_restore'
  | 'step_generation'
  | 'partial_step_regeneration'
  | 'modification'
  | 'undo'
  | 'redo'
  | 'missing_parts_fetch'
  | 'model_close';

export interface DebugImportSettingsSnapshot {
  importMode?: string;
  stepMethod?: string;
  stepPacing?: string;
  subdivisionStrategy?: string;
  subdivisionTitle?: string | null;
  subdivisionSectionCount?: number | null;
  minifigStyle?: string;
  minifigPlacement?: string;
  showMinifig1to1?: boolean;
  themeId?: string;
  themeName?: string;
  themeBuiltIn?: boolean;
  paperFormat?: string;
  orientation?: string;
  customSize?: string | null;
  density?: string;
  layout?: string;
  grid?: string;
  wordlessMode?: boolean;
  bomShowTextFields?: boolean;
  pageNumberFormat?: string;
  pageNumberPosition?: string;
  stepLighting?: string;
  highQualityStepRender?: boolean;
  starkBlackOutlines?: boolean;
  outlineLineWeight?: string;
  fadePrev?: boolean;
  fadeOpacity?: number;
  highlightNew?: boolean;
  autoPlacementArrows?: boolean;
  arrowStyle?: string;
  stepBorderStyle?: string;
  showPageTitle?: boolean;
  showProgressBar?: boolean;
  progressBarSpan?: string;
  showRotCues?: boolean;
  showSizeGuides?: boolean;
  proportionalPli?: boolean;
  pliScale?: number;
  includedPages?: string[];
  defaultsMode?: string;
  importWizardMode?: string;
  missingPartsPolicy?: string;
  measurementUnit?: string;
  language?: string;
}

export interface DebugReportEntry {
  seq: number;
  timestamp: string;
  kind: DebugReportEventKind;
  summary: string;
  fileName?: string;
  fileKind?: string;
  modelTitle?: string;
  page?: string;
  pagesBefore?: number[];
  pagesAfter?: number[];
  stepsBefore?: string;
  stepsAfter?: string;
  generationKind?: string;
  method?: string;
  pacing?: string;
  subdivision?: string;
  conflictPolicy?: string;
  importSettings?: DebugImportSettingsSnapshot;
  details?: string[];
}

export interface DebugReportLog {
  version: number;
  createdAt: string;
  entries: DebugReportEntry[];
}

export interface DebugEnvironmentInput {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
  userAgentData?: {
    brands?: Array<{ brand: string; version: string }>;
    mobile?: boolean;
    platform?: string;
    platformVersion?: string;
    model?: string;
    fullVersionList?: Array<{ brand: string; version: string }>;
  } | null;
  innerWidth?: number;
  innerHeight?: number;
  screenWidth?: number;
  screenHeight?: number;
  devicePixelRatio?: number;
  orientationType?: string;
  orientationAngle?: number;
  standalone?: boolean;
}

export interface DebugEnvironmentInfo {
  deviceModel: string;
  os: string;
  browser: string;
  screenOrientation: string;
  viewport?: string;
  screenSize?: string;
  userAgent?: string;
}

export interface DebugReportContext {
  appVersion?: string;
  modelTitle?: string;
  fileName?: string;
  fileKind?: string;
  totalSteps?: number;
  totalPages?: number;
  totalParts?: number;
  activePageLabel?: string;
  viewport?: string;
  environment?: DebugEnvironmentInfo;
  now?: Date;
}

export interface DebugStepSnapshotInfo {
  stepId: string;
  absNum: number;
  printedNum: number;
  pageNum: number | null;
  chapterTitle: string;
  partCount: number;
  partIdsSig: string;
  isSubmodel: boolean;
}

export interface DebugStateSnapshot {
  totalPages: number;
  totalSteps: number;
  activePageLabel: string;
  pageNumbersByKind: Record<string, number[]>;
  stepsOrder: string[];
  stepsById: Record<string, DebugStepSnapshotInfo>;
  overrides: Record<string, Record<string, unknown>>;
  stepInserts: Record<string, Array<{ id: string; kind: string; text?: string; corner?: string; x?: number; y?: number; scale?: number }>>;
  dividerAfter: Record<string, { title?: string; note?: string }>;
  coverMeta: Record<string, unknown>;
  completeMeta: Record<string, unknown>;
  backMeta: Record<string, unknown>;
  settings: Record<string, unknown>;
}

const VALID_EVENT_KINDS = new Set<DebugReportEventKind>([
  'import',
  'project_load',
  'session_restore',
  'step_generation',
  'partial_step_regeneration',
  'modification',
  'undo',
  'redo',
  'missing_parts_fetch',
  'model_close',
]);

export function createEmptyDebugReportLog(now: Date = new Date()): DebugReportLog {
  return {
    version: DEBUG_REPORT_VERSION,
    createdAt: now.toISOString(),
    entries: [],
  };
}

export function normalizeDebugReportLog(raw: unknown): DebugReportLog {
  if (!raw || typeof raw !== 'object') {
    return createEmptyDebugReportLog();
  }
  const obj = raw as Record<string, unknown>;
  const createdAt = typeof obj.createdAt === 'string' && obj.createdAt.trim()
    ? obj.createdAt
    : new Date().toISOString();
  const rawEntries = Array.isArray(obj.entries) ? obj.entries : [];
  const entries: DebugReportEntry[] = [];
  for (const item of rawEntries) {
    if (!item || typeof item !== 'object') continue;
    const e = item as Record<string, unknown>;
    const kind = typeof e.kind === 'string' && VALID_EVENT_KINDS.has(e.kind as DebugReportEventKind)
      ? (e.kind as DebugReportEventKind)
      : 'modification';
    const summary = typeof e.summary === 'string' ? e.summary.trim() : '';
    if (!summary) continue;
    const seq = typeof e.seq === 'number' && Number.isFinite(e.seq) && e.seq > 0
      ? Math.round(e.seq)
      : entries.length + 1;
    const timestamp = typeof e.timestamp === 'string' && e.timestamp.trim()
      ? e.timestamp
      : createdAt;
    const normalized: DebugReportEntry = { seq, timestamp, kind, summary };
    if (typeof e.fileName === 'string' && e.fileName) normalized.fileName = e.fileName;
    if (typeof e.fileKind === 'string' && e.fileKind) normalized.fileKind = e.fileKind;
    if (typeof e.modelTitle === 'string' && e.modelTitle) normalized.modelTitle = e.modelTitle;
    if (typeof e.page === 'string' && e.page) normalized.page = e.page;
    if (Array.isArray(e.pagesBefore)) {
      const nums = e.pagesBefore.filter((n): n is number => typeof n === 'number' && Number.isFinite(n));
      if (nums.length > 0) normalized.pagesBefore = nums;
    }
    if (Array.isArray(e.pagesAfter)) {
      const nums = e.pagesAfter.filter((n): n is number => typeof n === 'number' && Number.isFinite(n));
      if (nums.length > 0) normalized.pagesAfter = nums;
    }
    if (typeof e.stepsBefore === 'string' && e.stepsBefore) normalized.stepsBefore = e.stepsBefore;
    if (typeof e.stepsAfter === 'string' && e.stepsAfter) normalized.stepsAfter = e.stepsAfter;
    if (typeof e.generationKind === 'string' && e.generationKind) normalized.generationKind = e.generationKind;
    if (typeof e.method === 'string' && e.method) normalized.method = e.method;
    if (typeof e.pacing === 'string' && e.pacing) normalized.pacing = e.pacing;
    if (typeof e.subdivision === 'string' && e.subdivision) normalized.subdivision = e.subdivision;
    if (typeof e.conflictPolicy === 'string' && e.conflictPolicy) normalized.conflictPolicy = e.conflictPolicy;
    if (e.importSettings && typeof e.importSettings === 'object') {
      normalized.importSettings = { ...(e.importSettings as DebugImportSettingsSnapshot) };
    }
    if (Array.isArray(e.details)) {
      const details = e.details.filter((d): d is string => typeof d === 'string' && d.trim().length > 0);
      if (details.length > 0) normalized.details = details;
    }
    entries.push(normalized);
  }
  return {
    version: DEBUG_REPORT_VERSION,
    createdAt,
    entries: trimEntriesPreservingOrigin(entries),
  };
}

function trimEntriesPreservingOrigin(entries: DebugReportEntry[]): DebugReportEntry[] {
  if (entries.length <= MAX_DEBUG_REPORT_ENTRIES) return entries;
  const first = entries[0];
  const keepOrigin = first && (first.kind === 'import' || first.kind === 'project_load');
  if (keepOrigin) {
    return [first, ...entries.slice(entries.length - (MAX_DEBUG_REPORT_ENTRIES - 1))];
  }
  return entries.slice(entries.length - MAX_DEBUG_REPORT_ENTRIES);
}

export function appendDebugReportEntry(
  log: DebugReportLog,
  input: Omit<DebugReportEntry, 'seq' | 'timestamp'> & { timestamp?: string },
  now: Date = new Date(),
): DebugReportLog {
  const prevEntries = Array.isArray(log?.entries) ? log.entries : [];
  const lastSeq = prevEntries.length > 0 ? prevEntries[prevEntries.length - 1].seq : 0;
  const entry: DebugReportEntry = {
    ...input,
    seq: lastSeq + 1,
    timestamp: input.timestamp || now.toISOString(),
  };
  const nextEntries = trimEntriesPreservingOrigin([...prevEntries, entry]);
  return {
    version: DEBUG_REPORT_VERSION,
    createdAt: log?.createdAt || now.toISOString(),
    entries: nextEntries,
  };
}

/**
 * Formats a sorted list of positive integers into compact ranges.
 * Examples: [4] -> "4", [4, 5, 6] -> "4–6", [4, 5, 8, 10, 11] -> "4–5, 8, 10–11".
 */
export function formatCompactNumberRanges(nums: Iterable<number>): string {
  const sorted = Array.from(new Set(
    Array.from(nums).filter((n) => typeof n === 'number' && Number.isFinite(n) && n > 0).map((n) => Math.round(n)),
  )).sort((a, b) => a - b);
  if (sorted.length === 0) return '';
  const ranges: string[] = [];
  let start = sorted[0];
  let end = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === end + 1) {
      end = sorted[i];
    } else {
      ranges.push(start === end ? `${start}` : `${start}–${end}`);
      start = sorted[i];
      end = sorted[i];
    }
  }
  ranges.push(start === end ? `${start}` : `${start}–${end}`);
  return ranges.join(', ');
}

export function formatPageNumbers(pages: Iterable<number>): string {
  const unique = Array.from(new Set(
    Array.from(pages).filter((n) => typeof n === 'number' && Number.isFinite(n) && n > 0).map((n) => Math.round(n)),
  )).sort((a, b) => a - b);
  if (unique.length === 0) return '';
  const body = formatCompactNumberRanges(unique);
  return unique.length === 1 ? `Page ${body}` : `Pages ${body}`;
}

export function formatStepNumbers(steps: Iterable<number>): string {
  const unique = Array.from(new Set(
    Array.from(steps).filter((n) => typeof n === 'number' && Number.isFinite(n) && n > 0).map((n) => Math.round(n)),
  )).sort((a, b) => a - b);
  if (unique.length === 0) return '';
  const body = formatCompactNumberRanges(unique);
  return unique.length === 1 ? `Step ${body}` : `Steps ${body}`;
}

export function describePageObject(page: any): string {
  if (!page || typeof page !== 'object') return 'No page';
  const num = typeof page.num === 'number' && Number.isFinite(page.num) ? page.num : null;
  const prefix = num !== null ? `Page ${num}` : 'Page';
  switch (page.kind) {
    case 'cover':
      return `${prefix} (Front Cover)`;
    case 'complete':
      return `${prefix} (Build Complete)`;
    case 'back':
      return `${prefix} (Back Cover)`;
    case 'bom':
      return `${prefix} (Parts List)`;
    case 'roadmap':
      return `${prefix} (Build Roadmap)`;
    case 'play_features':
      return `${prefix} (Play Features)`;
    case 'brick_separator':
      return `${prefix} (Brick Separator Guide)`;
    case 'divider':
      return `${prefix} (Section Divider)`;
    case 'step':
    case 'steps': {
      const slots = Array.isArray(page.slots) ? page.slots : [];
      const absNums = slots
        .map((sl: any) => sl?.step?.absNum ?? sl?.step?.num)
        .filter((n: any): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0);
      if (absNums.length > 0) {
        return `${prefix} (${formatStepNumbers(absNums)})`;
      }
      return `${prefix} (Steps)`;
    }
    default:
      return page.kind ? `${prefix} (${String(page.kind)})` : prefix;
  }
}

export function collectPagesForStepIds(pages: any[], stepIds: Iterable<string>): number[] {
  const idSet = new Set(stepIds);
  if (idSet.size === 0 || !Array.isArray(pages)) return [];
  const found = new Set<number>();
  for (const pg of pages) {
    if (!pg || typeof pg.num !== 'number') continue;
    const slots = Array.isArray(pg.slots) ? pg.slots : [];
    for (const sl of slots) {
      if (sl?.step?.id && idSet.has(sl.step.id)) {
        found.add(pg.num);
        break;
      }
    }
  }
  return Array.from(found).sort((a, b) => a - b);
}

export function buildImportSettingsSnapshot(args: {
  state: any;
  theme?: any;
  appSettings?: any;
  importMode?: string;
  stepMethod?: string;
  stepPacing?: string;
  subdivisionPlan?: any;
}): DebugImportSettingsSnapshot {
  const { state, theme, appSettings, importMode, stepMethod, stepPacing, subdivisionPlan } = args;
  const lc = state?.layoutConfig || {};
  const cols = lc.cols === 'auto' || lc.cols === undefined ? 'Auto' : String(lc.cols);
  const rows = lc.rows === 'auto' || lc.rows === undefined ? 'Auto' : String(lc.rows);
  const grid = cols === 'Auto' && rows === 'Auto' ? 'Auto' : `${cols}×${rows}`;

  const includedPages: string[] = [];
  if (state?.showCover !== false) includedPages.push('Front Cover');
  if (state?.showBrickSeparatorGuide) includedPages.push('Brick Separator Guide');
  if (state?.showBuildRoadmap) includedPages.push('Build Roadmap');
  if (state?.showPlayFeatures) includedPages.push('Play Features');
  if (state?.showBuildComplete !== false) includedPages.push('Build Complete');
  if (state?.showPartsList !== false) includedPages.push('Parts List');
  if (state?.showBackCover !== false) includedPages.push('Back Cover');

  const customSize = state?.paperFormat === 'custom'
    ? `${state.customWidth ?? ''}×${state.customHeight ?? ''} ${state.customUnit || 'in'}`
    : null;

  const subStrategy = subdivisionPlan && subdivisionPlan.strategy && subdivisionPlan.strategy !== 'none'
    ? String(subdivisionPlan.strategy)
    : 'none';
  const subTitle = subStrategy !== 'none' ? String(subdivisionPlan.title || subStrategy) : null;
  const subSections = subStrategy !== 'none' && Array.isArray(subdivisionPlan?.sections)
    ? subdivisionPlan.sections.length
    : null;

  return {
    importMode: importMode || state?.model?._mode || 'auto',
    stepMethod: stepMethod || (importMode === 'keep' ? 'keep' : 'auto'),
    stepPacing: stepPacing || 'standard',
    subdivisionStrategy: subStrategy,
    subdivisionTitle: subTitle,
    subdivisionSectionCount: subSections,
    minifigStyle: String(state?.minifigStyle || 'exploded'),
    minifigPlacement: String(state?.minifigPlacement || 'section_start'),
    showMinifig1to1: Boolean(state?.showMinifig1to1),
    themeId: String(state?.themeId || 'blue'),
    themeName: String(theme?.name || state?.themeId || 'blue'),
    themeBuiltIn: theme ? Boolean(theme.builtIn) : undefined,
    paperFormat: String(state?.paperFormat || 'screen'),
    orientation: String(state?.orientation || 'landscape'),
    customSize,
    density: String(state?.density || 'balanced'),
    layout: String(state?.layout || 'auto'),
    grid,
    wordlessMode: Boolean(state?.wordlessMode),
    bomShowTextFields: Boolean(state?.bomShowTextFields),
    pageNumberFormat: String(state?.pageNumberFormat || 'number'),
    pageNumberPosition: String(state?.pageNumberPosition || 'right'),
    stepLighting: String(state?.stepLighting || 'none'),
    highQualityStepRender: Boolean(state?.highQualityStepRender),
    starkBlackOutlines: Boolean(state?.starkBlackOutlines),
    outlineLineWeight: String(state?.outlineLineWeight || 'medium'),
    fadePrev: Boolean(state?.fadePrev),
    fadeOpacity: typeof state?.fadeOpacity === 'number' ? Number(state.fadeOpacity.toFixed(2)) : 1,
    highlightNew: Boolean(state?.highlightNew),
    autoPlacementArrows: state?.autoPlacementArrows !== false,
    arrowStyle: String(state?.arrowStyle || 'flat'),
    stepBorderStyle: String(state?.stepBorderStyle || 'lines'),
    showPageTitle: state?.showPageTitle !== false,
    showProgressBar: state?.showProgressBar !== false,
    progressBarSpan: String(state?.progressBarSpan || 'page'),
    showRotCues: state?.showRotCues !== false,
    showSizeGuides: state?.showSizeGuides !== false,
    proportionalPli: state?.proportionalPli !== false,
    pliScale: typeof state?.pliScale === 'number' ? Number(state.pliScale.toFixed(2)) : 1,
    includedPages,
    defaultsMode: appSettings?.defaultsMode ? String(appSettings.defaultsMode) : undefined,
    importWizardMode: appSettings?.importWizardMode ? String(appSettings.importWizardMode) : undefined,
    missingPartsPolicy: appSettings?.missingPartsPolicy ? String(appSettings.missingPartsPolicy) : undefined,
    measurementUnit: appSettings?.measurementUnit ? String(appSettings.measurementUnit) : undefined,
    language: appSettings?.language ? String(appSettings.language) : undefined,
  };
}

function sanitizeImageMeta(src: unknown): string | null {
  if (typeof src !== 'string' || !src) return null;
  return `img(${src.length})`;
}

function roundNum(v: unknown, decimals = 2): number | undefined {
  if (typeof v !== 'number' || !Number.isFinite(v)) return undefined;
  const f = Math.pow(10, decimals);
  return Math.round(v * f) / f;
}

function compactOverride(ov: any): Record<string, unknown> {
  if (!ov || typeof ov !== 'object') return {};
  const out: Record<string, unknown> = {};
  if (ov.az !== undefined) out.az = roundNum(ov.az, 1);
  if (ov.el !== undefined) out.el = roundNum(ov.el, 1);
  if (ov.corner !== undefined) out.corner = ov.corner;
  if (ov.side !== undefined) out.side = ov.side;
  if (ov.pin !== undefined) out.pin = Boolean(ov.pin);
  if (ov.modelScale !== undefined) out.modelScale = roundNum(ov.modelScale, 2);
  if (ov.panX !== undefined) out.panX = roundNum(ov.panX, 3);
  if (ov.panY !== undefined) out.panY = roundNum(ov.panY, 3);
  if (ov.pageBreak !== undefined) out.pageBreak = Boolean(ov.pageBreak);
  if (ov.bagBreak !== undefined) out.bagBreak = Boolean(ov.bagBreak);
  if (ov.pliPos) out.pliPos = { x: roundNum(ov.pliPos.x, 3), y: roundNum(ov.pliPos.y, 3) };
  if (ov.calloutPos) out.calloutPos = { x: roundNum(ov.calloutPos.x, 3), y: roundNum(ov.calloutPos.y, 3) };
  if (ov.calloutDir !== undefined) out.calloutDir = ov.calloutDir;
  if (ov.calloutAsPages !== undefined) out.calloutAsPages = Boolean(ov.calloutAsPages);
  if (ov.minifigStyle !== undefined) out.minifigStyle = ov.minifigStyle;
  if (ov.partOffsets && typeof ov.partOffsets === 'object') {
    const po: Record<string, unknown> = {};
    for (const [pid, off] of Object.entries(ov.partOffsets)) {
      if (!off || typeof off !== 'object') continue;
      const o = off as any;
      po[pid] = {
        x: roundNum(o.x, 1) ?? 0,
        y: roundNum(o.y, 1) ?? 0,
        z: roundNum(o.z, 1) ?? 0,
        tilt: roundNum(o.tilt, 1) ?? 0,
        arrow: o.arrow !== false,
      };
    }
    if (Object.keys(po).length > 0) out.partOffsets = po;
  }
  return out;
}

export function captureDebugStateSnapshot(args: {
  state: any;
  themeName?: string;
}): DebugStateSnapshot {
  const { state, themeName } = args;
  const pages = Array.isArray(state?.pages) ? state.pages : [];
  const activePage = pages[state?.pageIdx ?? 0] || pages[0] || null;
  const activePageLabel = activePage ? describePageObject(activePage) : 'No page';

  const pageNumbersByKind: Record<string, number[]> = {};
  const stepPageById = new Map<string, number>();
  for (const pg of pages) {
    if (!pg || typeof pg.num !== 'number') continue;
    const k = String(pg.kind || 'unknown');
    if (!pageNumbersByKind[k]) pageNumbersByKind[k] = [];
    pageNumbersByKind[k].push(pg.num);
    if (Array.isArray(pg.slots)) {
      for (const sl of pg.slots) {
        if (sl?.step?.id && !stepPageById.has(sl.step.id)) {
          stepPageById.set(sl.step.id, pg.num);
        }
      }
    }
  }

  const stepsOrder: string[] = [];
  const stepsById: Record<string, DebugStepSnapshotInfo> = {};
  const chapters = Array.isArray(state?.model?.chapters) ? state.model.chapters : [];
  let absCounter = 0;
  for (const ch of chapters) {
    const chTitle = String(ch?.title || '');
    const isSubmodel = ch?.kind === 'submodel';
    const steps = Array.isArray(ch?.steps) ? ch.steps : [];
    for (const st of steps) {
      if (!st?.id) continue;
      absCounter++;
      const parts = Array.isArray(st.parts) ? st.parts : [];
      const partIdsSig = parts.map((p: any) => String(p?.id ?? '')).sort().join(',');
      stepsOrder.push(st.id);
      stepsById[st.id] = {
        stepId: st.id,
        absNum: typeof st.absNum === 'number' && st.absNum > 0 ? st.absNum : absCounter,
        printedNum: typeof st.num === 'number' && st.num > 0 ? st.num : absCounter,
        pageNum: stepPageById.get(st.id) ?? null,
        chapterTitle: chTitle,
        partCount: parts.length,
        partIdsSig,
        isSubmodel,
      };
    }
  }

  const overrides: Record<string, Record<string, unknown>> = {};
  for (const [sid, ov] of Object.entries(state?.overrides || {})) {
    const compacted = compactOverride(ov);
    if (Object.keys(compacted).length > 0) overrides[sid] = compacted;
  }

  const stepInserts: DebugStateSnapshot['stepInserts'] = {};
  for (const [sid, list] of Object.entries(state?.stepInserts || {})) {
    if (!Array.isArray(list) || list.length === 0) continue;
    stepInserts[sid] = list.map((ins: any) => ({
      id: String(ins?.id || ''),
      kind: String(ins?.kind || 'text'),
      text: typeof ins?.text === 'string' ? ins.text.slice(0, 80) : undefined,
      corner: typeof ins?.corner === 'string' ? ins.corner : undefined,
      x: roundNum(ins?.x, 3),
      y: roundNum(ins?.y, 3),
      scale: roundNum(ins?.scale, 2),
    }));
  }

  const dividerAfter: DebugStateSnapshot['dividerAfter'] = {};
  for (const [pgId, div] of Object.entries(state?.dividerAfter || {})) {
    if (!div || typeof div !== 'object') continue;
    const d = div as any;
    dividerAfter[pgId] = {
      title: typeof d.title === 'string' ? d.title : '',
      note: typeof d.note === 'string' ? d.note : '',
    };
  }

  const cm = state?.coverMeta || {};
  const coverMeta = {
    title: cm.title ?? '',
    subtitle: cm.subtitle ?? '',
    showText: cm.showText !== false,
    az: roundNum(cm.az, 1),
    el: roundNum(cm.el, 1),
    zoom: roundNum(cm.zoom, 2),
    creatorLogo: sanitizeImageMeta(cm.creatorLogoSrc),
    themeImage: sanitizeImageMeta(cm.themeImageSrc),
    bg: sanitizeImageMeta(cm.bgSrc),
  };

  const comp = state?.completeMeta || {};
  const completeMeta = {
    title: comp.title ?? '',
    subtitle: comp.subtitle ?? '',
    showText: comp.showText !== false,
    showFireworks: comp.showFireworks !== false,
    az: roundNum(comp.az, 1),
    el: roundNum(comp.el, 1),
    zoom: roundNum(comp.zoom, 2),
    bg: sanitizeImageMeta(comp.bgSrc),
  };

  const bm = state?.backMeta || {};
  const backMeta = {
    note: bm.note ?? '',
    bg: sanitizeImageMeta(bm.bgSrc),
  };

  const lc = state?.layoutConfig || {};
  const gridStr = (lc.cols === 'auto' || lc.cols === undefined) && (lc.rows === 'auto' || lc.rows === undefined)
    ? 'Auto'
    : `${lc.cols ?? 'Auto'}×${lc.rows ?? 'Auto'}`;

  const settings: Record<string, unknown> = {
    themeId: state?.themeId ?? 'blue',
    themeName: themeName || state?.themeId || 'blue',
    paperFormat: state?.paperFormat ?? 'screen',
    orientation: state?.orientation ?? 'landscape',
    customSize: state?.paperFormat === 'custom'
      ? `${state?.customWidth ?? ''}×${state?.customHeight ?? ''} ${state?.customUnit || 'in'}`
      : null,
    density: state?.density ?? 'balanced',
    grid: gridStr,
    layoutGroupsCount: Array.isArray(state?.layoutGroups) ? state.layoutGroups.length : 0,
    layoutGroupsSig: JSON.stringify(state?.layoutGroups || []),
    wordlessMode: Boolean(state?.wordlessMode),
    bomShowTextFields: Boolean(state?.bomShowTextFields),
    pageNumberFormat: state?.pageNumberFormat ?? 'number',
    pageNumberPosition: state?.pageNumberPosition ?? 'right',
    showCover: state?.showCover !== false,
    showBuildComplete: state?.showBuildComplete !== false,
    showPartsList: state?.showPartsList !== false,
    showBackCover: state?.showBackCover !== false,
    showPlayFeatures: Boolean(state?.showPlayFeatures),
    showBuildRoadmap: Boolean(state?.showBuildRoadmap),
    showBrickSeparatorGuide: Boolean(state?.showBrickSeparatorGuide),
    stepLighting: state?.stepLighting ?? 'none',
    highQualityStepRender: Boolean(state?.highQualityStepRender),
    starkBlackOutlines: Boolean(state?.starkBlackOutlines),
    outlineLineWeight: state?.outlineLineWeight ?? 'medium',
    fadePrev: Boolean(state?.fadePrev),
    fadeOpacity: roundNum(state?.fadeOpacity, 2) ?? 1,
    skipColorCamoOffsetsWhenFaded: state?.skipColorCamoOffsetsWhenFaded !== false,
    highlightNew: Boolean(state?.highlightNew),
    highlightColor: state?.highlightColor ?? '#ff2d55',
    highlightLineWeight: state?.highlightLineWeight ?? 'medium',
    autoPlacementArrows: state?.autoPlacementArrows !== false,
    arrowColor: state?.arrowColor ?? '',
    arrowStyle: state?.arrowStyle ?? 'flat',
    arrowOutlines: Boolean(state?.arrowOutlines),
    arrowLighting: Boolean(state?.arrowLighting),
    stepBorderStyle: state?.stepBorderStyle ?? 'lines',
    showPageTitle: state?.showPageTitle !== false,
    showProgressBar: state?.showProgressBar !== false,
    progressBarSpan: state?.progressBarSpan ?? 'page',
    showRotCues: state?.showRotCues !== false,
    showSizeGuides: state?.showSizeGuides !== false,
    proportionalPli: state?.proportionalPli !== false,
    pliScale: roundNum(state?.pliScale, 2) ?? 1,
    showAttachmentStarburst: Boolean(state?.showAttachmentStarburst),
    minifigStyle: state?.minifigStyle ?? 'exploded',
    minifigPlacement: state?.minifigPlacement ?? 'section_start',
    showMinifig1to1: Boolean(state?.showMinifig1to1),
    bomConfigSig: JSON.stringify(state?.bomConfig || {}),
  };

  return {
    totalPages: pages.length,
    totalSteps: stepsOrder.length,
    activePageLabel,
    pageNumbersByKind,
    stepsOrder,
    stepsById,
    overrides,
    stepInserts,
    dividerAfter,
    coverMeta,
    completeMeta,
    backMeta,
    settings,
  };
}

function stableJson(v: unknown): string {
  return JSON.stringify(v);
}

const SETTING_LABELS: Record<string, string> = {
  themeId: 'Theme',
  paperFormat: 'Page Format',
  orientation: 'Orientation',
  customSize: 'Custom Page Size',
  density: 'Page Margins / Density',
  grid: 'Grid Layout',
  wordlessMode: 'Wordless Instructions',
  bomShowTextFields: 'Parts List Text Fields',
  pageNumberFormat: 'Page Number Format',
  pageNumberPosition: 'Page Number Position',
  showCover: 'Front Cover',
  showBuildComplete: 'Build Complete Page',
  showPartsList: 'Parts List',
  showBackCover: 'Back Cover',
  showPlayFeatures: 'Play Features Spread',
  showBuildRoadmap: 'Build Roadmap',
  showBrickSeparatorGuide: 'Brick Separator Guide',
  stepLighting: 'Step Lighting',
  highQualityStepRender: 'High-Quality Step Render',
  starkBlackOutlines: 'Part Outlines',
  outlineLineWeight: 'Outline Weight',
  fadePrev: 'Fade Previous Steps',
  fadeOpacity: 'Fade Opacity',
  skipColorCamoOffsetsWhenFaded: 'Skip Camo Offsets When Faded',
  highlightNew: 'Highlight New Parts',
  highlightColor: 'Highlight Color',
  highlightLineWeight: 'Highlight Weight',
  autoPlacementArrows: 'Auto Placement Arrows',
  arrowColor: 'Arrow Color',
  arrowStyle: 'Arrow Style',
  arrowOutlines: 'Arrow Outlines',
  arrowLighting: 'Arrow Lighting',
  stepBorderStyle: 'Step Dividers',
  showPageTitle: 'Page Title',
  showProgressBar: 'Progress Bar',
  progressBarSpan: 'Progress Bar Span',
  showRotCues: 'Rotation Cues',
  showSizeGuides: '1:1 Size Guides',
  proportionalPli: 'Proportional Parts Box',
  pliScale: 'Parts Box Scale',
  showAttachmentStarburst: 'Attachment Starbursts',
  minifigStyle: 'Minifigure Style',
  minifigPlacement: 'Minifigure Placement',
  showMinifig1to1: 'Minifigure 1:1 Box',
};

function fmtVal(v: unknown): string {
  if (typeof v === 'boolean') return v ? 'On' : 'Off';
  if (v === null || v === undefined || v === '') return 'None';
  return String(v);
}

/**
 * Compares two state snapshots and produces concise, page-aware modification entries.
 */
export function diffDebugStateSnapshots(
  prev: DebugStateSnapshot,
  next: DebugStateSnapshot,
): Array<Omit<DebugReportEntry, 'seq' | 'timestamp'>> {
  const results: Array<Omit<DebugReportEntry, 'seq' | 'timestamp'>> = [];

  // 1. Step structure / part assignment changes
  const prevIds = new Set(prev.stepsOrder);
  const nextIds = new Set(next.stepsOrder);
  const addedSteps = next.stepsOrder.filter((id) => !prevIds.has(id));
  const removedSteps = prev.stepsOrder.filter((id) => !nextIds.has(id));
  const partChangedSteps: string[] = [];
  for (const id of next.stepsOrder) {
    if (!prevIds.has(id)) continue;
    if (prev.stepsById[id]?.partIdsSig !== next.stepsById[id]?.partIdsSig) {
      partChangedSteps.push(id);
    }
  }
  const commonPrevOrder = prev.stepsOrder.filter((id) => nextIds.has(id));
  const commonNextOrder = next.stepsOrder.filter((id) => prevIds.has(id));
  const reordered = commonPrevOrder.length === commonNextOrder.length &&
    commonPrevOrder.some((id, i) => commonNextOrder[i] !== id);

  if (addedSteps.length > 0 || removedSteps.length > 0 || partChangedSteps.length > 0 || reordered) {
    const details: string[] = [];
    const pagesBefore = new Set<number>();
    const pagesAfter = new Set<number>();

    if (addedSteps.length > 0) {
      const nums = addedSteps.map((id) => next.stepsById[id]?.absNum).filter((n): n is number => Boolean(n));
      for (const id of addedSteps) {
        const p = next.stepsById[id]?.pageNum;
        if (p) pagesAfter.add(p);
      }
      details.push(`Added ${formatStepNumbers(nums)} (${addedSteps.length})`);
    }
    if (removedSteps.length > 0) {
      const nums = removedSteps.map((id) => prev.stepsById[id]?.absNum).filter((n): n is number => Boolean(n));
      for (const id of removedSteps) {
        const p = prev.stepsById[id]?.pageNum;
        if (p) pagesBefore.add(p);
      }
      details.push(`Removed ${formatStepNumbers(nums)} (${removedSteps.length})`);
    }
    if (partChangedSteps.length > 0) {
      const nums = partChangedSteps.map((id) => next.stepsById[id]?.absNum).filter((n): n is number => Boolean(n));
      for (const id of partChangedSteps) {
        const pb = prev.stepsById[id]?.pageNum;
        const pa = next.stepsById[id]?.pageNum;
        if (pb) pagesBefore.add(pb);
        if (pa) pagesAfter.add(pa);
      }
      details.push(`Changed parts in ${formatStepNumbers(nums)}`);
    }
    if (reordered) {
      details.push('Reordered steps');
    }

    const pbArr = Array.from(pagesBefore).sort((a, b) => a - b);
    const paArr = Array.from(pagesAfter).sort((a, b) => a - b);
    const pageStr = formatBeforeAfterPages(pbArr, paArr, next.activePageLabel);

    let summary = 'Edited manual steps';
    if (addedSteps.length > 0 && removedSteps.length === 0 && partChangedSteps.length === 0) {
      summary = `Added ${addedSteps.length} step${addedSteps.length === 1 ? '' : 's'}`;
    } else if (removedSteps.length > 0 && addedSteps.length === 0 && partChangedSteps.length === 0) {
      summary = `Deleted ${removedSteps.length} step${removedSteps.length === 1 ? '' : 's'}`;
    } else if (removedSteps.length > 0 && partChangedSteps.length > 0 && addedSteps.length === 0) {
      summary = `Merged steps (${prev.totalSteps} → ${next.totalSteps} steps)`;
    } else if (addedSteps.length > 0 && partChangedSteps.length > 0 && removedSteps.length === 0) {
      summary = `Split / moved parts into new step (${prev.totalSteps} → ${next.totalSteps} steps)`;
    } else if (partChangedSteps.length > 0 && addedSteps.length === 0 && removedSteps.length === 0) {
      summary = `Moved parts between steps`;
    } else if (reordered) {
      summary = 'Reordered steps';
    }

    results.push({
      kind: 'modification',
      summary,
      page: pageStr,
      pagesBefore: pbArr.length > 0 ? pbArr : undefined,
      pagesAfter: paArr.length > 0 ? paArr : undefined,
      stepsBefore: `${prev.totalSteps} steps`,
      stepsAfter: `${next.totalSteps} steps`,
      details,
    });
  }

  // 2. Step override changes (camera, zoom, pan, page break, bag break, part offsets, PLI, callout, minifig)
  const allOverrideStepIds = new Set([...Object.keys(prev.overrides), ...Object.keys(next.overrides)]);
  const overrideChangesByCategory = new Map<string, { stepNums: number[]; pages: number[]; details: string[] }>();

  const recordOvChange = (category: string, stepId: string, detail: string) => {
    const info = next.stepsById[stepId] || prev.stepsById[stepId];
    const stepNum = info?.absNum;
    const pageNum = info?.pageNum;
    let bucket = overrideChangesByCategory.get(category);
    if (!bucket) {
      bucket = { stepNums: [], pages: [], details: [] };
      overrideChangesByCategory.set(category, bucket);
    }
    if (stepNum) bucket.stepNums.push(stepNum);
    if (pageNum) bucket.pages.push(pageNum);
    if (bucket.details.length < 12) {
      const loc = stepNum ? `Step ${stepNum}${pageNum ? ` (Page ${pageNum})` : ''}` : stepId;
      bucket.details.push(`${loc}: ${detail}`);
    }
  };

  for (const sid of allOverrideStepIds) {
    // Skip overrides on steps that were just deleted
    if (!next.stepsById[sid]) continue;
    const pOv = prev.overrides[sid] || {};
    const nOv = next.overrides[sid] || {};
    if (stableJson(pOv) === stableJson(nOv)) continue;

    // Camera angle
    if (pOv.az !== nOv.az || pOv.el !== nOv.el || pOv.corner !== nOv.corner || pOv.side !== nOv.side) {
      const parts: string[] = [];
      if (pOv.az !== nOv.az) parts.push(`az ${pOv.az ?? 'auto'}° → ${nOv.az ?? 'auto'}°`);
      if (pOv.el !== nOv.el) parts.push(`el ${pOv.el ?? 'auto'}° → ${nOv.el ?? 'auto'}°`);
      if (pOv.corner !== nOv.corner) parts.push(`corner ${fmtVal(pOv.corner)} → ${fmtVal(nOv.corner)}`);
      if (pOv.side !== nOv.side) parts.push(`side ${fmtVal(pOv.side)} → ${fmtVal(nOv.side)}`);
      recordOvChange('camera_angle', sid, parts.join(', '));
    }
    // Zoom
    if (pOv.modelScale !== nOv.modelScale) {
      recordOvChange('camera_zoom', sid, `zoom ${pOv.modelScale ?? 1}× → ${nOv.modelScale ?? 1}×`);
    }
    // Pan
    if (pOv.panX !== nOv.panX || pOv.panY !== nOv.panY) {
      recordOvChange('camera_pan', sid, `pan (${pOv.panX ?? 0}, ${pOv.panY ?? 0}) → (${nOv.panX ?? 0}, ${nOv.panY ?? 0})`);
    }
    // Page break (stored as `pin` on step overrides)
    const prevPin = Boolean(pOv.pin || pOv.pageBreak);
    const nextPin = Boolean(nOv.pin || nOv.pageBreak);
    if (prevPin !== nextPin) {
      recordOvChange('page_break', sid, nextPin ? 'added page break' : 'removed page break');
    }
    // Bag break
    if (Boolean(pOv.bagBreak) !== Boolean(nOv.bagBreak)) {
      recordOvChange('bag_break', sid, nOv.bagBreak ? 'added bag marker' : 'removed bag marker');
    }
    // Part offsets / placement arrows
    if (stableJson(pOv.partOffsets || {}) !== stableJson(nOv.partOffsets || {})) {
      const nCount = nOv.partOffsets ? Object.keys(nOv.partOffsets as object).length : 0;
      recordOvChange('part_offsets', sid, `updated part offsets/arrows (${nCount} part${nCount === 1 ? '' : 's'})`);
    }
    // PLI position
    if (stableJson(pOv.pliPos || null) !== stableJson(nOv.pliPos || null)) {
      recordOvChange('pli_pos', sid, nOv.pliPos ? 'moved Parts Box' : 'reset Parts Box position');
    }
    // Callout settings
    if (
      stableJson(pOv.calloutPos || null) !== stableJson(nOv.calloutPos || null) ||
      pOv.calloutDir !== nOv.calloutDir ||
      Boolean(pOv.calloutAsPages) !== Boolean(nOv.calloutAsPages)
    ) {
      recordOvChange('callout', sid, 'updated submodel callout layout');
    }
    // Step minifig style
    if (pOv.minifigStyle !== nOv.minifigStyle) {
      recordOvChange('step_minifig', sid, `minifig style ${fmtVal(pOv.minifigStyle)} → ${fmtVal(nOv.minifigStyle)}`);
    }
  }

  const OV_CATEGORY_LABELS: Record<string, string> = {
    camera_angle: 'Adjusted camera angle',
    camera_zoom: 'Adjusted model zoom',
    camera_pan: 'Adjusted model framing',
    page_break: 'Updated page break',
    bag_break: 'Updated bag marker',
    part_offsets: 'Adjusted part offset / placement arrow',
    pli_pos: 'Moved Parts Box',
    callout: 'Updated submodel callout',
    step_minifig: 'Changed step minifigure style',
  };

  for (const [cat, bucket] of overrideChangesByCategory.entries()) {
    const label = OV_CATEGORY_LABELS[cat] || 'Updated step override';
    const stepStr = formatStepNumbers(bucket.stepNums);
    const pageStr = formatPageNumbers(bucket.pages) || next.activePageLabel;
    const summary = stepStr ? `${label} on ${stepStr}` : label;
    results.push({
      kind: 'modification',
      summary,
      page: stepStr && pageStr ? `${pageStr} (${stepStr})` : pageStr,
      pagesAfter: bucket.pages.length > 0 ? Array.from(new Set(bucket.pages)).sort((a, b) => a - b) : undefined,
      details: bucket.details,
    });
  }

  // 3. Step inserts (notes / images)
  const allInsertStepIds = new Set([...Object.keys(prev.stepInserts), ...Object.keys(next.stepInserts)]);
  for (const sid of allInsertStepIds) {
    const pList = prev.stepInserts[sid] || [];
    const nList = next.stepInserts[sid] || [];
    if (stableJson(pList) === stableJson(nList)) continue;
    const info = next.stepsById[sid] || prev.stepsById[sid];
    const stepLabel = info?.absNum ? `Step ${info.absNum}` : sid;
    const pageLabel = info?.pageNum ? `Page ${info.pageNum} (${stepLabel})` : next.activePageLabel;
    let summary = `Updated note/image on ${stepLabel}`;
    if (nList.length > pList.length) {
      const added = nList[nList.length - 1];
      summary = `Added ${added?.kind === 'image' ? 'image' : 'text note'} on ${stepLabel}`;
    } else if (nList.length < pList.length) {
      summary = `Removed note/image on ${stepLabel}`;
    }
    results.push({
      kind: 'modification',
      summary,
      page: pageLabel,
      pagesAfter: info?.pageNum ? [info.pageNum] : undefined,
    });
  }

  // 4. Section dividers
  if (stableJson(prev.dividerAfter) !== stableJson(next.dividerAfter)) {
    const pKeys = Object.keys(prev.dividerAfter);
    const nKeys = Object.keys(next.dividerAfter);
    let summary = 'Edited section divider';
    if (nKeys.length > pKeys.length) summary = 'Added section divider';
    else if (nKeys.length < pKeys.length) summary = 'Removed section divider';
    const divPages = next.pageNumbersByKind.divider || [];
    results.push({
      kind: 'modification',
      summary,
      page: divPages.length > 0 ? formatPageNumbers(divPages) : next.activePageLabel,
      pagesAfter: divPages.length > 0 ? divPages : undefined,
    });
  }

  // 5. Special pages metadata (Front Cover, Build Complete, Back Cover)
  const specialMetaChecks: Array<{
    key: 'coverMeta' | 'completeMeta' | 'backMeta';
    label: string;
    pageKind: string;
  }> = [
    { key: 'coverMeta', label: 'Front Cover', pageKind: 'cover' },
    { key: 'completeMeta', label: 'Build Complete', pageKind: 'complete' },
    { key: 'backMeta', label: 'Back Cover', pageKind: 'back' },
  ];

  for (const check of specialMetaChecks) {
    const pObj = prev[check.key];
    const nObj = next[check.key];
    if (stableJson(pObj) === stableJson(nObj)) continue;
    const changedFields: string[] = [];
    for (const k of Object.keys(nObj)) {
      if (pObj[k] !== nObj[k]) {
        changedFields.push(`${k}: ${fmtVal(pObj[k])} → ${fmtVal(nObj[k])}`);
      }
    }
    const pages = next.pageNumbersByKind[check.pageKind] || [];
    const pageLabel = pages.length > 0 ? `${formatPageNumbers(pages)} (${check.label})` : check.label;
    results.push({
      kind: 'modification',
      summary: `Updated ${check.label}`,
      page: pageLabel,
      pagesAfter: pages.length > 0 ? pages : undefined,
      details: changedFields.length > 0 ? changedFields : undefined,
    });
  }

  // 6. Manual-level settings (theme, page format, layout, rendering, extra pages, BOM)
  const changedSettingDetails: string[] = [];
  for (const [k, label] of Object.entries(SETTING_LABELS)) {
    if (prev.settings[k] !== next.settings[k]) {
      if (k === 'themeId') {
        changedSettingDetails.push(`Theme: ${fmtVal(prev.settings.themeName)} → ${fmtVal(next.settings.themeName)}`);
      } else {
        changedSettingDetails.push(`${label}: ${fmtVal(prev.settings[k])} → ${fmtVal(next.settings[k])}`);
      }
    }
  }
  if (prev.settings.layoutGroupsSig !== next.settings.layoutGroupsSig) {
    changedSettingDetails.push(`Step Range Groups: ${prev.settings.layoutGroupsCount} → ${next.settings.layoutGroupsCount}`);
  }
  if (prev.settings.bomConfigSig !== next.settings.bomConfigSig) {
    changedSettingDetails.push('Updated Parts List layout/fields');
  }

  if (changedSettingDetails.length > 0) {
    const summary = changedSettingDetails.length === 1
      ? `Changed ${changedSettingDetails[0]}`
      : `Updated ${changedSettingDetails.length} manual settings`;
    const pagesBefore = prev.totalPages !== next.totalPages ? [1, prev.totalPages] : undefined;
    const pagesAfter = prev.totalPages !== next.totalPages ? [1, next.totalPages] : undefined;
    const pageLabel = prev.totalPages !== next.totalPages
      ? `Manual-wide (${prev.totalPages} → ${next.totalPages} pages)`
      : `Manual-wide (${next.totalPages} pages)`;
    results.push({
      kind: 'modification',
      summary,
      page: pageLabel,
      pagesBefore,
      pagesAfter,
      details: changedSettingDetails,
    });
  }

  return results;
}

function formatBeforeAfterPages(before: number[], after: number[], fallback: string): string {
  const bStr = formatPageNumbers(before);
  const aStr = formatPageNumbers(after);
  if (bStr && aStr) {
    return bStr === aStr ? aStr : `${bStr} → ${aStr}`;
  }
  return aStr || bStr || fallback;
}

function formatLocalTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatEventKindLabel(kind: DebugReportEventKind): string {
  switch (kind) {
    case 'import': return 'IMPORT';
    case 'project_load': return 'PROJECT LOAD';
    case 'session_restore': return 'SESSION RESTORE';
    case 'step_generation': return 'STEP GENERATION';
    case 'partial_step_regeneration': return 'PARTIAL STEP REGENERATION';
    case 'modification': return 'MODIFICATION';
    case 'undo': return 'UNDO';
    case 'redo': return 'REDO';
    case 'missing_parts_fetch': return 'MISSING PARTS FETCH';
    case 'model_close': return 'MODEL CLOSE';
    default: return String(kind).toUpperCase();
  }
}

function formatImportSettingsLines(s: DebugImportSettingsSnapshot): string[] {
  const lines: string[] = [];
  const stepParts = [
    s.stepMethod ? `method: ${s.stepMethod}` : null,
    s.importMode ? `mode: ${s.importMode}` : null,
    s.stepPacing ? `pacing: ${s.stepPacing}` : null,
  ].filter(Boolean);
  if (stepParts.length > 0) {
    lines.push(`      - Step Generation: ${stepParts.join(' · ')}`);
  }

  const subDesc = s.subdivisionStrategy && s.subdivisionStrategy !== 'none'
    ? `${s.subdivisionTitle || s.subdivisionStrategy}${s.subdivisionSectionCount ? ` (${s.subdivisionSectionCount} sections)` : ''}`
    : 'None';
  lines.push(`      - Subdivision: ${subDesc}`);

  if (s.minifigStyle || s.minifigPlacement) {
    lines.push(`      - Minifigures: style: ${s.minifigStyle || 'exploded'} · placement: ${s.minifigPlacement || 'section_start'} · 1:1 box: ${s.showMinifig1to1 ? 'on' : 'off'}`);
  }

  if (s.themeId || s.themeName) {
    const builtInTag = s.themeBuiltIn === false ? 'custom' : 'built-in';
    lines.push(`      - Theme: ${s.themeName || s.themeId} (${s.themeId || 'blue'}, ${builtInTag})`);
  }

  const pageParts = [
    s.paperFormat ? (s.customSize ? `${s.paperFormat} (${s.customSize})` : s.paperFormat) : null,
    s.orientation || null,
    s.density || null,
    s.grid ? `grid: ${s.grid}` : null,
    s.pageNumberFormat ? `page numbers: ${s.pageNumberFormat} (${s.pageNumberPosition || 'right'})` : null,
  ].filter(Boolean);
  if (pageParts.length > 0) {
    lines.push(`      - Page Setup: ${pageParts.join(' · ')}`);
  }

  if (typeof s.wordlessMode === 'boolean') {
    lines.push(`      - Wordless Mode: ${s.wordlessMode ? 'On' : 'Off'} (Parts List text fields: ${s.bomShowTextFields ? 'On' : 'Off'})`);
  }

  const renderParts = [
    s.stepLighting ? `lighting: ${s.stepLighting}` : null,
    typeof s.highQualityStepRender === 'boolean' ? `high quality: ${s.highQualityStepRender ? 'on' : 'off'}` : null,
    typeof s.starkBlackOutlines === 'boolean' ? `outlines: ${s.starkBlackOutlines ? `on (${s.outlineLineWeight || 'medium'})` : 'off'}` : null,
    typeof s.fadePrev === 'boolean' ? `fade: ${s.fadePrev ? `on (${s.fadeOpacity ?? 1})` : 'off'}` : null,
    typeof s.highlightNew === 'boolean' ? `highlight: ${s.highlightNew ? 'on' : 'off'}` : null,
    typeof s.autoPlacementArrows === 'boolean' ? `arrows: ${s.autoPlacementArrows ? `on (${s.arrowStyle || 'flat'})` : 'off'}` : null,
    s.stepBorderStyle ? `dividers: ${s.stepBorderStyle}` : null,
  ].filter(Boolean);
  if (renderParts.length > 0) {
    lines.push(`      - Rendering: ${renderParts.join(' · ')}`);
  }

  if (Array.isArray(s.includedPages) && s.includedPages.length > 0) {
    lines.push(`      - Included Pages: ${s.includedPages.join(', ')}`);
  }

  const appParts = [
    s.defaultsMode ? `defaults: ${s.defaultsMode}` : null,
    s.importWizardMode ? `wizard: ${s.importWizardMode}` : null,
    s.missingPartsPolicy ? `missing parts: ${s.missingPartsPolicy}` : null,
    s.measurementUnit ? `units: ${s.measurementUnit}` : null,
    s.language ? `lang: ${s.language}` : null,
  ].filter(Boolean);
  if (appParts.length > 0) {
    lines.push(`      - App Import Settings: ${appParts.join(' · ')}`);
  }

  return lines;
}

export function formatDebugReportText(
  log: DebugReportLog,
  context: DebugReportContext = {},
): string {
  const now = context.now || new Date();
  const entries = Array.isArray(log?.entries) ? log.entries : [];
  const lines: string[] = [];

  lines.push('========================================================================');
  lines.push('BRICK INSTRUCTION WORKS — DEBUG REPORT');
  lines.push('========================================================================');
  lines.push(`Generated:      ${formatLocalTimestamp(now.toISOString())} (${now.toISOString()})`);
  if (context.appVersion) lines.push(`App Version:    ${context.appVersion}`);
  if (context.modelTitle) lines.push(`Model Title:    ${context.modelTitle}`);
  if (context.fileName) {
    lines.push(`Source File:    ${context.fileName}${context.fileKind ? ` (${context.fileKind})` : ''}`);
  }
  const stateSummaryParts: string[] = [];
  if (typeof context.totalSteps === 'number') stateSummaryParts.push(`${context.totalSteps} steps`);
  if (typeof context.totalPages === 'number') stateSummaryParts.push(`${context.totalPages} pages`);
  if (typeof context.totalParts === 'number') stateSummaryParts.push(`${context.totalParts} parts`);
  if (context.activePageLabel) stateSummaryParts.push(`Active: ${context.activePageLabel}`);
  if (stateSummaryParts.length > 0) {
    lines.push(`Current State:  ${stateSummaryParts.join(' · ')}`);
  }
  if (context.environment) {
    lines.push(`Device:         ${context.environment.deviceModel}`);
    lines.push(`OS:             ${context.environment.os}`);
    lines.push(`Browser:        ${context.environment.browser}`);
    lines.push(`Orientation:    ${context.environment.screenOrientation}`);
    const vpStr = context.environment.viewport || context.viewport;
    if (vpStr) {
      lines.push(`Viewport:       ${vpStr}${context.environment.screenSize ? ` · Screen: ${context.environment.screenSize}` : ''}`);
    }
  } else if (context.viewport) {
    lines.push(`Viewport:       ${context.viewport}`);
  }
  lines.push(`Events Logged:  ${entries.length}`);
  lines.push('');
  lines.push('------------------------------------------------------------------------');
  lines.push('TRANSFORMATION LOG (Sequential)');
  lines.push('------------------------------------------------------------------------');

  if (entries.length === 0) {
    lines.push('');
    lines.push('No transformations recorded yet. Import a model (.io, .ldr, .mpd, or .biw) to begin logging.');
    return lines.join('\n');
  }

  for (const e of entries) {
    lines.push('');
    lines.push(`#${e.seq}  [${formatLocalTimestamp(e.timestamp)}]  ${formatEventKindLabel(e.kind)}`);
    lines.push(`    Time (UTC): ${e.timestamp}`);
    if (e.fileName) {
      lines.push(`    File:       ${e.fileName}${e.fileKind ? ` (${e.fileKind})` : ''}`);
    }
    if (e.modelTitle) {
      lines.push(`    Model:      ${e.modelTitle}`);
    }
    if (e.generationKind) {
      const genMeta = [
        e.method ? `method: ${e.method}` : null,
        e.pacing ? `pacing: ${e.pacing}` : null,
      ].filter(Boolean);
      lines.push(`    Generation: ${e.generationKind}${genMeta.length > 0 ? ` (${genMeta.join(', ')})` : ''}`);
    }
    if (e.subdivision) {
      lines.push(`    Subdivision: ${e.subdivision}`);
    }
    if (e.conflictPolicy) {
      lines.push(`    Conflict:   ${e.conflictPolicy}`);
    }
    if (e.stepsBefore || e.stepsAfter) {
      const sLine = e.stepsBefore && e.stepsAfter && e.stepsBefore !== e.stepsAfter
        ? `${e.stepsBefore} → ${e.stepsAfter}`
        : (e.stepsAfter || e.stepsBefore || '');
      if (sLine) lines.push(`    Steps:      ${sLine}`);
    }
    if (e.page) {
      lines.push(`    Pages:      ${e.page}`);
    }
    lines.push(`    Summary:    ${e.summary}`);
    if (e.importSettings) {
      lines.push('    Import Settings:');
      lines.push(...formatImportSettingsLines(e.importSettings));
    }
    if (Array.isArray(e.details) && e.details.length > 0) {
      lines.push('    Details:');
      for (const d of e.details) {
        lines.push(`      - ${d}`);
      }
    }
  }

  return lines.join('\n');
}

export function formatDebugReportJson(
  log: DebugReportLog,
  context: DebugReportContext = {},
): string {
  const now = context.now || new Date();
  return JSON.stringify(
    {
      format: 'brick-instruction-works-debug-report',
      version: DEBUG_REPORT_VERSION,
      generatedAt: now.toISOString(),
      context: {
        appVersion: context.appVersion || undefined,
        modelTitle: context.modelTitle || undefined,
        fileName: context.fileName || undefined,
        fileKind: context.fileKind || undefined,
        totalSteps: context.totalSteps,
        totalPages: context.totalPages,
        totalParts: context.totalParts,
        activePageLabel: context.activePageLabel || undefined,
        viewport: context.environment?.viewport || context.viewport || undefined,
        environment: context.environment || undefined,
      },
      log,
    },
    null,
    2,
  );
}

export function buildDebugReportFilename(
  modelTitle: string | undefined,
  ext: 'txt' | 'json',
  now: Date = new Date(),
): string {
  const safeBase = (modelTitle || 'brick-instruction-works')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'brick-instruction-works';
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `${safeBase}-debug-report-${stamp}.${ext}`;
}

export function buildDebugScreenshotFilename(
  modelTitle: string | undefined,
  now: Date = new Date(),
): string {
  const safeBase = (modelTitle || 'brick-instruction-works')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'brick-instruction-works';
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `${safeBase}-debug-screenshot-${stamp}.png`;
}

/**
 * Parses device model, OS version, browser name & version, and screen orientation
 * from standard browser globals and optional UA Client Hints (`userAgentData`).
 */
export function parseDebugEnvironmentInfo(input: DebugEnvironmentInput = {}): DebugEnvironmentInfo {
  const ua = typeof input.userAgent === 'string' ? input.userAgent : '';
  const platform = typeof input.platform === 'string' ? input.platform : '';
  const touchPoints = typeof input.maxTouchPoints === 'number' ? input.maxTouchPoints : 0;
  const uad = input.userAgentData || null;

  const isIpadDesktopMode = /Macintosh/i.test(ua) && touchPoints > 1;
  const isIpad = /iPad/i.test(ua) || isIpadDesktopMode;
  const isIphone = /iPhone/i.test(ua);
  const isIpod = /iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua) || uad?.platform === 'Android';
  const isCrOS = /CrOS/i.test(ua) || uad?.platform === 'Chrome OS';
  const isWindows = /Windows/i.test(ua) || uad?.platform === 'Windows';
  const isMac = (!isIpad && /Macintosh|Mac OS X/i.test(ua)) || uad?.platform === 'macOS';
  const isLinux = !isAndroid && !isCrOS && (/Linux/i.test(ua) || /Linux/i.test(platform) || uad?.platform === 'Linux');

  // 1. Device model
  let deviceModel = 'Unknown Device';
  const uadModel = typeof uad?.model === 'string' ? uad.model.trim() : '';
  if (uadModel) {
    deviceModel = uadModel;
  } else if (isIphone) {
    deviceModel = 'iPhone';
  } else if (isIpad) {
    deviceModel = 'iPad';
  } else if (isIpod) {
    deviceModel = 'iPod touch';
  } else if (isAndroid) {
    const mBuild = ua.match(/Android[^;)]*;\s*([^;)]+?)\s*(?:Build\/|\))/i);
    const candidate = mBuild?.[1]?.trim() || '';
    if (candidate && candidate !== 'K' && candidate.toLowerCase() !== 'wv' && !/^linux$/i.test(candidate)) {
      deviceModel = candidate;
    } else {
      deviceModel = uad?.mobile === false ? 'Android Tablet' : 'Android Device';
    }
  } else if (isCrOS) {
    deviceModel = 'Chromebook';
  } else if (isMac) {
    deviceModel = 'Mac';
  } else if (isWindows) {
    deviceModel = 'Windows PC';
  } else if (isLinux) {
    deviceModel = 'Linux PC';
  }

  // 2. OS & version
  let os = 'Unknown OS';
  const uadPlatVer = typeof uad?.platformVersion === 'string' ? uad.platformVersion.trim() : '';
  if (isIpad) {
    const m = ua.match(/OS (\d+[_.\d]+)/i) || ua.match(/Version\/(\d+[.\d]+)/i);
    os = m ? `iPadOS ${m[1].replace(/_/g, '.')}` : 'iPadOS';
  } else if (isIphone || isIpod) {
    const m = ua.match(/OS (\d+[_.\d]+)/i);
    os = m ? `iOS ${m[1].replace(/_/g, '.')}` : 'iOS';
  } else if (isAndroid) {
    const m = ua.match(/Android\s+([\d.]+)/i);
    const ver = uadPlatVer && uadPlatVer !== '0.0.0' ? uadPlatVer : (m?.[1] || '');
    os = ver ? `Android ${ver}` : 'Android';
  } else if (isWindows) {
    if (uadPlatVer) {
      const major = parseInt(uadPlatVer.split('.')[0], 10);
      if (Number.isFinite(major) && major >= 13) {
        os = `Windows 11 (${uadPlatVer})`;
      } else if (Number.isFinite(major) && major >= 1) {
        os = `Windows 10 (${uadPlatVer})`;
      } else {
        os = `Windows (${uadPlatVer})`;
      }
    } else {
      const m = ua.match(/Windows NT\s+([\d.]+)/i);
      const nt = m?.[1] || '';
      if (nt === '10.0') os = 'Windows 10/11';
      else if (nt === '6.3') os = 'Windows 8.1';
      else if (nt === '6.2') os = 'Windows 8';
      else if (nt === '6.1') os = 'Windows 7';
      else os = nt ? `Windows NT ${nt}` : 'Windows';
    }
  } else if (isMac) {
    if (uadPlatVer && uadPlatVer !== '0.0.0') {
      os = `macOS ${uadPlatVer}`;
    } else {
      const m = ua.match(/Mac OS X\s+(\d+[_.\d]+)/i);
      os = m ? `macOS ${m[1].replace(/_/g, '.')}` : 'macOS';
    }
  } else if (isCrOS) {
    const m = ua.match(/CrOS\s+\S+\s+([\d.]+)/i);
    os = m ? `ChromeOS ${m[1]}` : (uadPlatVer ? `ChromeOS ${uadPlatVer}` : 'ChromeOS');
  } else if (isLinux) {
    os = 'Linux';
  }

  // 3. Browser name & version
  let browser = 'Unknown Browser';
  const brandList = Array.isArray(uad?.fullVersionList) && uad.fullVersionList.length > 0
    ? uad.fullVersionList
    : (Array.isArray(uad?.brands) ? uad.brands : []);
  const cleanBrands = brandList.filter((b) => b && b.brand && !/not.*brand/i.test(b.brand));
  const preferredBrand =
    cleanBrands.find((b) => /Microsoft Edge|Opera|Brave|Vivaldi|Samsung Internet/i.test(b.brand)) ||
    cleanBrands.find((b) => /Google Chrome/i.test(b.brand)) ||
    cleanBrands.find((b) => /Chromium/i.test(b.brand));

  if (preferredBrand && preferredBrand.version) {
    const niceName = preferredBrand.brand
      .replace(/^Google Chrome$/i, 'Chrome')
      .replace(/^Microsoft Edge$/i, 'Edge');
    browser = `${niceName} ${preferredBrand.version}`;
  } else if (ua) {
    const patterns: Array<[RegExp, string]> = [
      [/Edg(?:A|iOS)?\/([\d.]+)/i, 'Edge'],
      [/(?:OPR|OPT)\/([\d.]+)/i, 'Opera'],
      [/SamsungBrowser\/([\d.]+)/i, 'Samsung Internet'],
      [/FxiOS\/([\d.]+)/i, 'Firefox (iOS)'],
      [/Firefox\/([\d.]+)/i, 'Firefox'],
      [/CriOS\/([\d.]+)/i, 'Chrome (iOS)'],
      [/Chrome\/([\d.]+)/i, 'Chrome'],
      [/Version\/([\d.]+).*Safari\//i, 'Safari'],
      [/Safari\/([\d.]+)/i, 'Safari'],
    ];
    for (const [re, name] of patterns) {
      const m = ua.match(re);
      if (m?.[1]) {
        browser = `${name} ${m[1]}`;
        break;
      }
    }
  }
  if (browser === 'Unknown Browser' && (isIphone || isIpad || isIpod) && /AppleWebKit\//i.test(ua)) {
    browser = input.standalone ? 'Safari (PWA)' : 'Safari (WebKit)';
  } else if (input.standalone && browser !== 'Unknown Browser' && !/\(PWA\)/i.test(browser)) {
    browser = `${browser} (PWA)`;
  }

  // 4. Screen orientation
  const w = typeof input.innerWidth === 'number' && input.innerWidth > 0 ? Math.round(input.innerWidth) : 0;
  const h = typeof input.innerHeight === 'number' && input.innerHeight > 0 ? Math.round(input.innerHeight) : 0;
  const rawOrientType = typeof input.orientationType === 'string' ? input.orientationType.trim() : '';
  const hasAngle = typeof input.orientationAngle === 'number' && Number.isFinite(input.orientationAngle);
  let screenOrientation = 'Unknown';
  if (rawOrientType) {
    const base = rawOrientType.toLowerCase().startsWith('portrait') ? 'Portrait' : 'Landscape';
    screenOrientation = hasAngle
      ? `${base} (${rawOrientType}, ${input.orientationAngle}°)`
      : `${base} (${rawOrientType})`;
  } else if (w > 0 && h > 0) {
    screenOrientation = w >= h ? 'Landscape' : 'Portrait';
  }

  // 5. Viewport & Screen size
  const dpr = typeof input.devicePixelRatio === 'number' && Number.isFinite(input.devicePixelRatio)
    ? Number(input.devicePixelRatio.toFixed(2))
    : 1;
  const viewport = w > 0 && h > 0 ? `${w}×${h} (DPR ${dpr})` : undefined;
  const sw = typeof input.screenWidth === 'number' && input.screenWidth > 0 ? Math.round(input.screenWidth) : 0;
  const sh = typeof input.screenHeight === 'number' && input.screenHeight > 0 ? Math.round(input.screenHeight) : 0;
  const screenSize = sw > 0 && sh > 0 ? `${sw}×${sh}` : undefined;

  return {
    deviceModel,
    os,
    browser,
    screenOrientation,
    viewport,
    screenSize,
    userAgent: ua || undefined,
  };
}

export const GITHUB_BUG_REPORT_BASE_URL = 'https://github.com/star4z/Brick-Instruction-Creator/issues/new';
export const GITHUB_FEEDBACK_CHOOSER_BASE_URL = 'https://github.com/star4z/Brick-Instruction-Creator/issues/new/choose';
export const MAX_GITHUB_ISSUE_URL_LENGTH = 7200;

function mapFileKindToGitHubOption(fileKind: string | undefined, hasModel: boolean): string {
  if (!hasModel) return 'No model loaded / UI issue';
  const k = (fileKind || '').toLowerCase();
  if (k === 'io') return 'BrickLink Studio (.io)';
  if (k === 'ldr' || k === 'mpd') return 'LDraw (.ldr / .mpd)';
  if (k === 'biw' || k === 'project') return 'Saved Project (.biw)';
  return 'Other';
}

export function formatGitHubEnvironmentSummary(env: DebugEnvironmentInfo | undefined): string {
  if (!env) return '';
  const shortOrient = (env.screenOrientation || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  const details = [env.os, shortOrient && shortOrient !== 'Unknown' ? shortOrient : ''].filter(Boolean);
  return details.length > 0
    ? `${env.browser} on ${env.deviceModel} (${details.join(', ')})`
    : `${env.browser} on ${env.deviceModel}`;
}

export function formatGitHubBugReportBody(
  reportText: string,
  options: { fileType?: string; envSummary?: string } = {},
): string {
  const fileTypeLine = options.fileType || '<!-- .io, .ldr / .mpd, .biw, or None -->';
  const envLine = options.envSummary || '<!-- e.g. Safari on iPhone, Chrome on macOS -->';
  const safeReport = reportText.replace(/```/g, '~~~');
  return [
    '### What happened?',
    '<!-- Describe what went wrong, how to reproduce it, and what you expected. Paste or drag screenshots directly here. -->',
    '',
    '',
    '### Environment',
    `- **Model / File Type:** ${fileTypeLine}`,
    `- **Browser & Device:** ${envLine}`,
    '',
    '### Debug Report',
    '```text',
    safeReport,
    '```',
  ].join('\n');
}

function buildPrefilledGitHubUrl(
  log: DebugReportLog,
  context: DebugReportContext,
  maxUrlLength: number,
  options: { baseUrl: string; includeBugMetadata?: boolean },
): { url: string; truncated: boolean; omittedCount: number } {
  const hasModel = Boolean(context.modelTitle || context.fileName || (typeof context.totalSteps === 'number' && context.totalSteps > 0));
  const fileType = mapFileKindToGitHubOption(context.fileKind, hasModel);
  const envSummary = formatGitHubEnvironmentSummary(context.environment);

  const buildUrlWithReport = (reportText: string): string => {
    const params = new URLSearchParams();
    if (options.includeBugMetadata) {
      params.set('labels', 'bug');
      params.set('title', '[Bug]: ');
    }
    params.set('body', formatGitHubBugReportBody(reportText, { fileType, envSummary }));
    return `${options.baseUrl}?${params.toString()}`;
  };

  const fullText = formatDebugReportText(log, context);
  const fullUrl = buildUrlWithReport(fullText);
  if (fullUrl.length <= maxUrlLength) {
    return { url: fullUrl, truncated: false, omittedCount: 0 };
  }

  // Trim middle entries while keeping entry #1 (import filename & settings) and as many recent entries as fit
  const entries = Array.isArray(log?.entries) ? log.entries : [];
  if (entries.length > 2) {
    const origin = entries[0];
    const rest = entries.slice(1);
    for (let keepTail = rest.length - 1; keepTail >= 1; keepTail--) {
      const omitted = rest.length - keepTail;
      const syntheticNotice: DebugReportEntry = {
        seq: origin.seq + 1,
        timestamp: rest[omitted - 1]?.timestamp || origin.timestamp,
        kind: 'modification',
        summary: `... (${omitted} earlier transformation${omitted === 1 ? '' : 's'} omitted to fit GitHub URL limit — full report copied to clipboard) ...`,
      };
      const trimmedLog: DebugReportLog = {
        ...log,
        entries: [origin, syntheticNotice, ...rest.slice(rest.length - keepTail)],
      };
      const candidateUrl = buildUrlWithReport(formatDebugReportText(trimmedLog, context));
      if (candidateUrl.length <= maxUrlLength) {
        return { url: candidateUrl, truncated: true, omittedCount: omitted };
      }
    }
  }

  // Final character-budget fallback if even 1-2 entries exceed maxUrlLength
  const suffix = '\n\n... [truncated to fit GitHub URL limit — full report copied to clipboard]';
  let lo = 0;
  let hi = fullText.length;
  let bestUrl = buildUrlWithReport(suffix.trim());
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const candidate = buildUrlWithReport(fullText.slice(0, mid) + suffix);
    if (candidate.length <= maxUrlLength) {
      bestUrl = candidate;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return { url: bestUrl, truncated: true, omittedCount: entries.length };
}

/**
 * Builds a pre-filled single-box GitHub Bug Report URL matching
 * `.github/ISSUE_TEMPLATE/bug_report.md` (`labels=bug`, `title=[Bug]: `,
 * and `body` containing the template headings, Model / File Type,
 * Browser & Device, and Debug Report). Automatically trims middle log entries
 * (preserving entry #1 import settings + latest entries) if needed to stay
 * safely under GitHub's URL length limit.
 */
export function buildGitHubBugReportUrl(
  log: DebugReportLog,
  context: DebugReportContext = {},
  maxUrlLength: number = MAX_GITHUB_ISSUE_URL_LENGTH,
): { url: string; truncated: boolean; omittedCount: number } {
  return buildPrefilledGitHubUrl(log, context, maxUrlLength, {
    baseUrl: GITHUB_BUG_REPORT_BASE_URL,
    includeBugMetadata: true,
  });
}

/**
 * Builds a GitHub issue template chooser URL (`/issues/new/choose`) carrying
 * a pre-filled `body` matching `bug_report.md` so choosing Bug Report from
 * Side Menu -> Provide Feedback pre-fills Browser & Device and Debug Report.
 */
export function buildGitHubFeedbackChooserUrl(
  log: DebugReportLog,
  context: DebugReportContext = {},
  maxUrlLength: number = MAX_GITHUB_ISSUE_URL_LENGTH,
): { url: string; truncated: boolean; omittedCount: number } {
  return buildPrefilledGitHubUrl(log, context, maxUrlLength, {
    baseUrl: GITHUB_FEEDBACK_CHOOSER_BASE_URL,
  });
}
