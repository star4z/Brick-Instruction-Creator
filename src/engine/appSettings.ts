/**
 * Pure app-wide Settings model, persistence helpers, and resolvers for
 * Brick Instruction Works.
 */

import {
  DEFAULT_PAGE_NUMBER_POSITION,
  normalizePageNumberPosition,
  type PageNumberPosition,
} from './pageLayout';
import {
  detectDefaultLanguage,
  detectDefaultMeasurementUnit,
  detectDefaultPaperFormat,
  isSupportedLanguage,
  type AppLanguageCode,
  type LocaleDetectionEnv,
} from '../i18n/index';

export const APP_SETTINGS_STORAGE_KEY = 'bic_app_settings_v1';

export type ImportDefaultsMode = 'builtin' | 'custom' | 'last_used';
export type ImportWizardPromptMode = 'always' | 'when_needed' | 'never';
export type DesktopSideMenuStartup = 'expanded' | 'collapsed' | 'remember';
export type MissingPartsFetchPolicy = 'ask' | 'auto' | 'never';
export type DebugCaptureMode = 'off' | 'copy' | 'github';
export type MeasurementUnit = 'in' | 'cm';
export type AppAppearanceMode = 'system' | 'light' | 'dark';
export type PageDensityMode = 'compact' | 'balanced' | 'spacious';
export type PageOrientationMode = 'landscape' | 'portrait';
export type DesktopGestureModifier = 'shift' | 'alt' | 'mod' | 'space';

export const DESKTOP_GESTURE_MODIFIERS: readonly DesktopGestureModifier[] = [
  'shift',
  'alt',
  'mod',
  'space',
];

export interface CustomImportDefaults {
  themeId: string;
  paperFormat: string;
  orientation: PageOrientationMode;
  density: PageDensityMode;
  cols: number | 'auto';
  rows: number | 'auto';
  wordlessMode: boolean;
  pageNumberPosition: PageNumberPosition;
  showCover: boolean;
  showBuildComplete: boolean;
  showPartsList: boolean;
  showBackCover: boolean;
}

export interface AppSettings {
  defaultsMode: ImportDefaultsMode;
  customDefaults: CustomImportDefaults;
  importWizardMode: ImportWizardPromptMode;
  defaultCreatorLogoSrc: string | null;
  defaultCoverSubtitle: string;
  language: AppLanguageCode;
  appearance: AppAppearanceMode;
  measurementUnit: MeasurementUnit;
  desktopSideMenuStartup: DesktopSideMenuStartup;
  lastDesktopSideMenuExpanded: boolean;
  desktopTwoFingerDragModifier: DesktopGestureModifier;
  desktopPinchDragModifier: DesktopGestureModifier;
  missingPartsPolicy: MissingPartsFetchPolicy;
  debugCaptureMode: DebugCaptureMode;
}

const VALID_DEFAULTS_MODES = new Set<ImportDefaultsMode>(['builtin', 'custom', 'last_used']);
const VALID_WIZARD_MODES = new Set<ImportWizardPromptMode>(['always', 'when_needed', 'never']);
const VALID_MENU_STARTUP = new Set<DesktopSideMenuStartup>(['expanded', 'collapsed', 'remember']);
const VALID_MISSING_PARTS_POLICY = new Set<MissingPartsFetchPolicy>(['ask', 'auto', 'never']);
const VALID_DEBUG_CAPTURE_MODES = new Set<DebugCaptureMode>(['off', 'copy', 'github']);
const VALID_APPEARANCE_MODES = new Set<AppAppearanceMode>(['system', 'light', 'dark']);
const VALID_UNITS = new Set<MeasurementUnit>(['in', 'cm']);
const VALID_DENSITIES = new Set<PageDensityMode>(['compact', 'balanced', 'spacious']);
const VALID_ORIENTATIONS = new Set<PageOrientationMode>(['landscape', 'portrait']);
const VALID_DESKTOP_GESTURE_MODIFIERS = new Set<DesktopGestureModifier>(DESKTOP_GESTURE_MODIFIERS);
const VALID_PAPER_FORMATS = new Set<string>([
  'screen',
  'letter',
  'a4',
  'a5',
  'b5',
  'half_letter',
  'pocket',
  'legal',
  'tabloid',
  'a3',
  'square',
  'custom',
]);

function sanitizeGridDim(val: unknown): number | 'auto' {
  if (val === 'auto' || val === null || val === undefined || val === '') return 'auto';
  const n = Math.round(Number(val));
  if (!Number.isFinite(n) || n < 1) return 'auto';
  return Math.min(6, Math.max(1, n));
}

export function createDefaultCustomImportDefaults(
  env?: LocaleDetectionEnv,
): CustomImportDefaults {
  return {
    themeId: 'blue',
    paperFormat: detectDefaultPaperFormat(env),
    orientation: 'landscape',
    density: 'balanced',
    cols: 'auto',
    rows: 'auto',
    wordlessMode: true,
    pageNumberPosition: DEFAULT_PAGE_NUMBER_POSITION,
    showCover: true,
    showBuildComplete: true,
    showPartsList: true,
    showBackCover: true,
  };
}

export function createDefaultAppSettings(env?: LocaleDetectionEnv): AppSettings {
  return {
    defaultsMode: 'builtin',
    customDefaults: createDefaultCustomImportDefaults(env),
    importWizardMode: 'always',
    defaultCreatorLogoSrc: null,
    defaultCoverSubtitle: '',
    language: detectDefaultLanguage(env),
    appearance: 'system',
    measurementUnit: detectDefaultMeasurementUnit(env),
    desktopSideMenuStartup: 'expanded',
    lastDesktopSideMenuExpanded: true,
    desktopTwoFingerDragModifier: 'shift',
    desktopPinchDragModifier: 'alt',
    missingPartsPolicy: 'ask',
    debugCaptureMode: 'off',
  };
}

export function normalizeCustomImportDefaults(
  raw: Partial<CustomImportDefaults> | null | undefined,
  env?: LocaleDetectionEnv,
): CustomImportDefaults {
  const def = createDefaultCustomImportDefaults(env);
  if (!raw || typeof raw !== 'object') return def;

  const themeId =
    typeof raw.themeId === 'string' && raw.themeId.trim().length > 0
      ? raw.themeId.trim()
      : def.themeId;
  const paperFormat =
    typeof raw.paperFormat === 'string' && VALID_PAPER_FORMATS.has(raw.paperFormat)
      ? raw.paperFormat
      : def.paperFormat;
  const orientation = VALID_ORIENTATIONS.has(raw.orientation as PageOrientationMode)
    ? (raw.orientation as PageOrientationMode)
    : def.orientation;
  const density = VALID_DENSITIES.has(raw.density as PageDensityMode)
    ? (raw.density as PageDensityMode)
    : def.density;

  return {
    themeId,
    paperFormat,
    orientation,
    density,
    cols: sanitizeGridDim(raw.cols),
    rows: sanitizeGridDim(raw.rows),
    wordlessMode: typeof raw.wordlessMode === 'boolean' ? raw.wordlessMode : def.wordlessMode,
    pageNumberPosition: normalizePageNumberPosition(raw.pageNumberPosition),
    showCover: typeof raw.showCover === 'boolean' ? raw.showCover : def.showCover,
    showBuildComplete:
      typeof raw.showBuildComplete === 'boolean' ? raw.showBuildComplete : def.showBuildComplete,
    showPartsList: typeof raw.showPartsList === 'boolean' ? raw.showPartsList : def.showPartsList,
    showBackCover: typeof raw.showBackCover === 'boolean' ? raw.showBackCover : def.showBackCover,
  };
}

export function normalizeAppSettings(
  raw: Partial<AppSettings> | null | undefined,
  env?: LocaleDetectionEnv,
): AppSettings {
  const def = createDefaultAppSettings(env);
  if (!raw || typeof raw !== 'object') return def;

  const defaultsMode = VALID_DEFAULTS_MODES.has(raw.defaultsMode as ImportDefaultsMode)
    ? (raw.defaultsMode as ImportDefaultsMode)
    : def.defaultsMode;
  const importWizardMode = VALID_WIZARD_MODES.has(raw.importWizardMode as ImportWizardPromptMode)
    ? (raw.importWizardMode as ImportWizardPromptMode)
    : def.importWizardMode;
  const desktopSideMenuStartup = VALID_MENU_STARTUP.has(
    raw.desktopSideMenuStartup as DesktopSideMenuStartup,
  )
    ? (raw.desktopSideMenuStartup as DesktopSideMenuStartup)
    : def.desktopSideMenuStartup;
  const missingPartsPolicy = VALID_MISSING_PARTS_POLICY.has(
    raw.missingPartsPolicy as MissingPartsFetchPolicy,
  )
    ? (raw.missingPartsPolicy as MissingPartsFetchPolicy)
    : def.missingPartsPolicy;
  const debugCaptureMode = VALID_DEBUG_CAPTURE_MODES.has(
    raw.debugCaptureMode as DebugCaptureMode,
  )
    ? (raw.debugCaptureMode as DebugCaptureMode)
    : def.debugCaptureMode;
  const language = isSupportedLanguage(raw.language)
    ? raw.language
    : def.language;
  const appearance = VALID_APPEARANCE_MODES.has(raw.appearance as AppAppearanceMode)
    ? (raw.appearance as AppAppearanceMode)
    : def.appearance;
  const measurementUnit = VALID_UNITS.has(raw.measurementUnit as MeasurementUnit)
    ? (raw.measurementUnit as MeasurementUnit)
    : def.measurementUnit;

  const defaultCreatorLogoSrc =
    typeof raw.defaultCreatorLogoSrc === 'string' &&
    raw.defaultCreatorLogoSrc.startsWith('data:image/')
      ? raw.defaultCreatorLogoSrc
      : null;

  const defaultCoverSubtitle =
    typeof raw.defaultCoverSubtitle === 'string'
      ? raw.defaultCoverSubtitle.slice(0, 120)
      : def.defaultCoverSubtitle;

  const desktopTwoFingerDragModifier = VALID_DESKTOP_GESTURE_MODIFIERS.has(
    raw.desktopTwoFingerDragModifier as DesktopGestureModifier,
  )
    ? (raw.desktopTwoFingerDragModifier as DesktopGestureModifier)
    : def.desktopTwoFingerDragModifier;
  let desktopPinchDragModifier = VALID_DESKTOP_GESTURE_MODIFIERS.has(
    raw.desktopPinchDragModifier as DesktopGestureModifier,
  )
    ? (raw.desktopPinchDragModifier as DesktopGestureModifier)
    : def.desktopPinchDragModifier;
  if (desktopPinchDragModifier === desktopTwoFingerDragModifier) {
    desktopPinchDragModifier = desktopTwoFingerDragModifier === 'alt' ? 'shift' : 'alt';
  }

  return {
    defaultsMode,
    customDefaults: normalizeCustomImportDefaults(raw.customDefaults, env),
    importWizardMode,
    defaultCreatorLogoSrc,
    defaultCoverSubtitle,
    language,
    appearance,
    measurementUnit,
    desktopSideMenuStartup,
    lastDesktopSideMenuExpanded:
      typeof raw.lastDesktopSideMenuExpanded === 'boolean'
        ? raw.lastDesktopSideMenuExpanded
        : def.lastDesktopSideMenuExpanded,
    desktopTwoFingerDragModifier,
    desktopPinchDragModifier,
    missingPartsPolicy,
    debugCaptureMode,
  };
}

export function loadAppSettings(
  storage?: Pick<Storage, 'getItem'> | null,
  env?: LocaleDetectionEnv,
): AppSettings {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return createDefaultAppSettings(env);
    const raw = store.getItem(APP_SETTINGS_STORAGE_KEY);
    if (!raw) return createDefaultAppSettings(env);
    return normalizeAppSettings(JSON.parse(raw), env);
  } catch {
    return createDefaultAppSettings(env);
  }
}

export function saveAppSettings(
  settings: AppSettings,
  storage?: Pick<Storage, 'setItem'> | null,
): boolean {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return false;
    store.setItem(APP_SETTINGS_STORAGE_KEY, JSON.stringify(normalizeAppSettings(settings)));
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolves the project-level defaults to apply when starting a fresh model import.
 */
export function resolveImportStartDefaults(input: {
  settings: AppSettings;
  lastUsed?: Partial<CustomImportDefaults> | null;
  availableThemeIds?: ReadonlySet<string> | ReadonlyArray<string>;
  env?: LocaleDetectionEnv;
}): CustomImportDefaults {
  const { settings, lastUsed, availableThemeIds, env } = input;
  const themeSet = availableThemeIds
    ? availableThemeIds instanceof Set
      ? availableThemeIds
      : new Set(availableThemeIds)
    : null;

  let resolved: CustomImportDefaults;
  if (settings.defaultsMode === 'custom') {
    resolved = normalizeCustomImportDefaults(settings.customDefaults, env);
  } else if (settings.defaultsMode === 'last_used' && lastUsed) {
    resolved = normalizeCustomImportDefaults(lastUsed, env);
  } else {
    resolved = createDefaultCustomImportDefaults(env);
  }

  if (themeSet && !themeSet.has(resolved.themeId)) {
    resolved = { ...resolved, themeId: 'blue' };
  }
  return resolved;
}

export function shouldOpenImportWizard(input: {
  mode: ImportWizardPromptMode;
  hasSteps: boolean;
  submodelCount: number;
  shouldPromptSubdivision: boolean;
}): boolean {
  if (input.mode === 'always') return true;
  if (input.mode === 'never') return false;
  return Boolean(input.hasSteps || input.submodelCount > 0 || input.shouldPromptSubdivision);
}

export function resolveInitialDesktopSideMenuExpanded(settings: AppSettings): boolean {
  if (settings.desktopSideMenuStartup === 'collapsed') return false;
  if (settings.desktopSideMenuStartup === 'remember') {
    return Boolean(settings.lastDesktopSideMenuExpanded);
  }
  return true;
}

export function formatPhysicalDimensionsForUnit(
  wIn: number,
  hIn: number,
  unit: MeasurementUnit = 'in',
): string {
  if (unit === 'cm') {
    const wCm = wIn * 2.54;
    const hCm = hIn * 2.54;
    return `${wCm.toFixed(1)} × ${hCm.toFixed(1)} cm`;
  }
  return `${wIn.toFixed(1)} × ${hIn.toFixed(1)} in`;
}

export function matchesDesktopGestureModifier(
  modifier: DesktopGestureModifier,
  event: { shiftKey?: boolean; altKey?: boolean; ctrlKey?: boolean; metaKey?: boolean },
  spaceKeyDown = false,
  isMac = false,
): boolean {
  switch (modifier) {
    case 'shift':
      return Boolean(event.shiftKey);
    case 'alt':
      return Boolean(event.altKey);
    case 'mod':
      return isMac ? Boolean(event.metaKey) : Boolean(event.ctrlKey);
    case 'space':
      return Boolean(spaceKeyDown);
    default:
      return false;
  }
}

export function formatDesktopGestureModifierLabel(
  modifier: DesktopGestureModifier,
  isMac = false,
): string {
  switch (modifier) {
    case 'shift':
      return 'Shift';
    case 'alt':
      return isMac ? '⌥ Option' : 'Alt';
    case 'mod':
      return isMac ? '⌘ Cmd' : 'Ctrl';
    case 'space':
      return 'Space';
    default:
      return 'Shift';
  }
}

export function updateDesktopGestureModifier(
  settings: AppSettings,
  target: 'twoFingerDrag' | 'pinchDrag',
  nextModifier: DesktopGestureModifier,
): AppSettings {
  if (!VALID_DESKTOP_GESTURE_MODIFIERS.has(nextModifier)) return settings;
  if (target === 'twoFingerDrag') {
    if (nextModifier === settings.desktopTwoFingerDragModifier) return settings;
    const nextPinch =
      nextModifier === settings.desktopPinchDragModifier
        ? settings.desktopTwoFingerDragModifier
        : settings.desktopPinchDragModifier;
    return {
      ...settings,
      desktopTwoFingerDragModifier: nextModifier,
      desktopPinchDragModifier: nextPinch,
    };
  }
  if (nextModifier === settings.desktopPinchDragModifier) return settings;
  const nextTwoFinger =
    nextModifier === settings.desktopTwoFingerDragModifier
      ? settings.desktopPinchDragModifier
      : settings.desktopTwoFingerDragModifier;
  return {
    ...settings,
    desktopTwoFingerDragModifier: nextTwoFinger,
    desktopPinchDragModifier: nextModifier,
  };
}

export function summarizeAppSettings(
  settings: AppSettings,
  env?: LocaleDetectionEnv,
): string {
  const def = createDefaultAppSettings(env);
  const isModified =
    settings.defaultsMode !== def.defaultsMode ||
    settings.importWizardMode !== def.importWizardMode ||
    Boolean(settings.defaultCreatorLogoSrc) ||
    settings.defaultCoverSubtitle.trim().length > 0 ||
    settings.language !== def.language ||
    settings.appearance !== def.appearance ||
    settings.measurementUnit !== def.measurementUnit ||
    settings.desktopSideMenuStartup !== def.desktopSideMenuStartup ||
    settings.desktopTwoFingerDragModifier !== def.desktopTwoFingerDragModifier ||
    settings.desktopPinchDragModifier !== def.desktopPinchDragModifier ||
    settings.missingPartsPolicy !== def.missingPartsPolicy ||
    settings.debugCaptureMode !== def.debugCaptureMode;

  if (!isModified) return 'Defaults';
  if (settings.defaultsMode === 'custom') return 'Custom Defaults';
  if (settings.defaultsMode === 'last_used') return 'Last Used';
  return 'Customized';
}
