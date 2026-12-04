import { describe, expect, it } from 'vitest';
import {
  APP_SETTINGS_STORAGE_KEY,
  createDefaultAppSettings,
  createDefaultCustomImportDefaults,
  formatDesktopGestureModifierLabel,
  formatPhysicalDimensionsForUnit,
  loadAppSettings,
  matchesDesktopGestureModifier,
  normalizeAppSettings,
  resolveImportStartDefaults,
  resolveInitialDesktopSideMenuExpanded,
  saveAppSettings,
  shouldOpenImportWizard,
  summarizeAppSettings,
  updateDesktopGestureModifier,
} from '../appSettings';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe('App Settings Engine', () => {
  it('provides clean built-in defaults and normalizes invalid or partial inputs safely', () => {
    const def = createDefaultAppSettings();
    expect(def.defaultsMode).toBe('builtin');
    expect(def.importWizardMode).toBe('always');
    expect(def.defaultCreatorLogoSrc).toBeNull();
    expect(def.defaultCoverSubtitle).toBe('');
    expect(def.measurementUnit).toBe('in');
    expect(def.desktopSideMenuStartup).toBe('expanded');
    expect(def.missingPartsPolicy).toBe('ask');
    expect(summarizeAppSettings(def)).toBe('Defaults');

    const normalized = normalizeAppSettings({
      defaultsMode: 'invalid' as never,
      importWizardMode: 'bogus' as never,
      measurementUnit: 'mm' as never,
      defaultCreatorLogoSrc: 'https://evil.example/logo.png',
      customDefaults: {
        themeId: '  ',
        paperFormat: 'unknown_size',
        cols: 99,
        rows: -2,
        orientation: 'sideways' as never,
        density: 'dense' as never,
        wordlessMode: false,
        pageNumberPosition: 'bogus' as never,
        showCover: false,
        showBuildComplete: true,
        showPartsList: true,
        showBackCover: false,
      },
    });

    expect(normalized.defaultsMode).toBe('builtin');
    expect(normalized.importWizardMode).toBe('always');
    expect(normalized.measurementUnit).toBe('in');
    expect(normalized.defaultCreatorLogoSrc).toBeNull();
    expect(normalized.customDefaults.themeId).toBe('blue');
    expect(normalized.customDefaults.paperFormat).toBe('letter');
    expect(normalized.customDefaults.cols).toBe(6);
    expect(normalized.customDefaults.rows).toBe('auto');
    expect(normalized.customDefaults.wordlessMode).toBe(false);
    expect(normalized.customDefaults.pageNumberPosition).toBe('right');
    expect(normalized.customDefaults.showCover).toBe(false);
    expect(normalized.customDefaults.showBackCover).toBe(false);
  });

  it('persists and reloads settings from storage', () => {
    const store = createMemoryStorage();
    const custom = normalizeAppSettings({
      defaultsMode: 'custom',
      importWizardMode: 'when_needed',
      defaultCreatorLogoSrc: 'data:image/png;base64,AAA=',
      defaultCoverSubtitle: 'Designed by Test Studio',
      measurementUnit: 'cm',
      desktopSideMenuStartup: 'remember',
      lastDesktopSideMenuExpanded: false,
      missingPartsPolicy: 'never',
      customDefaults: {
        ...createDefaultCustomImportDefaults(),
        themeId: 'custom_1',
        paperFormat: 'a4',
        orientation: 'portrait',
        density: 'compact',
        cols: 2,
        rows: 2,
        wordlessMode: false,
        pageNumberPosition: 'outside',
      },
    });

    expect(saveAppSettings(custom, store)).toBe(true);
    expect(store.getItem(APP_SETTINGS_STORAGE_KEY)).toBeTruthy();

    const loaded = loadAppSettings(store);
    expect(loaded).toEqual(custom);
    expect(loaded.customDefaults.pageNumberPosition).toBe('outside');
    expect(summarizeAppSettings(loaded)).toBe('Custom Defaults');
  });

  it('resolves import start defaults across Built-in, Custom, and Remember Last Used modes with deleted-theme fallback', () => {
    const lastUsed = {
      ...createDefaultCustomImportDefaults(),
      themeId: 'custom_old',
      paperFormat: 'letter',
      orientation: 'portrait' as const,
      density: 'compact' as const,
      wordlessMode: false,
      pageNumberPosition: 'outside' as const,
    };

    // Built-in ignores lastUsed
    const builtin = resolveImportStartDefaults({
      settings: createDefaultAppSettings(),
      lastUsed,
      availableThemeIds: ['blue', 'custom_old'],
    });
    expect(builtin.themeId).toBe('blue');
    expect(builtin.paperFormat).toBe('letter');
    expect(builtin.orientation).toBe('landscape');
    expect(builtin.pageNumberPosition).toBe('right');

    // Last Used picks up lastUsed and falls back to 'blue' if the theme was deleted
    const lastUsedSettings = normalizeAppSettings({ defaultsMode: 'last_used' });
    const resolvedLast = resolveImportStartDefaults({
      settings: lastUsedSettings,
      lastUsed,
      availableThemeIds: ['blue'],
    });
    expect(resolvedLast.themeId).toBe('blue');
    expect(resolvedLast.paperFormat).toBe('letter');
    expect(resolvedLast.orientation).toBe('portrait');
    expect(resolvedLast.wordlessMode).toBe(false);
    expect(resolvedLast.pageNumberPosition).toBe('outside');

    // Custom picks user-configured defaults
    const customSettings = normalizeAppSettings({
      defaultsMode: 'custom',
      customDefaults: {
        ...createDefaultCustomImportDefaults(),
        themeId: 'dark',
        paperFormat: 'a4',
        cols: 2,
        rows: 3,
        pageNumberPosition: 'outside',
      },
    });
    const resolvedCustom = resolveImportStartDefaults({
      settings: customSettings,
      lastUsed,
      availableThemeIds: ['blue', 'dark'],
    });
    expect(resolvedCustom.themeId).toBe('dark');
    expect(resolvedCustom.paperFormat).toBe('a4');
    expect(resolvedCustom.cols).toBe(2);
    expect(resolvedCustom.rows).toBe(3);
    expect(resolvedCustom.pageNumberPosition).toBe('outside');
  });

  it('evaluates Import Wizard prompt mode, desktop side menu startup, and unit-ordered dimensions', () => {
    expect(
      shouldOpenImportWizard({
        mode: 'always',
        hasSteps: false,
        submodelCount: 0,
        shouldPromptSubdivision: false,
      }),
    ).toBe(true);
    expect(
      shouldOpenImportWizard({
        mode: 'never',
        hasSteps: true,
        submodelCount: 3,
        shouldPromptSubdivision: true,
      }),
    ).toBe(false);
    expect(
      shouldOpenImportWizard({
        mode: 'when_needed',
        hasSteps: false,
        submodelCount: 0,
        shouldPromptSubdivision: false,
      }),
    ).toBe(false);
    expect(
      shouldOpenImportWizard({
        mode: 'when_needed',
        hasSteps: false,
        submodelCount: 1,
        shouldPromptSubdivision: false,
      }),
    ).toBe(true);

    expect(
      resolveInitialDesktopSideMenuExpanded(
        normalizeAppSettings({ desktopSideMenuStartup: 'expanded', lastDesktopSideMenuExpanded: false }),
      ),
    ).toBe(true);
    expect(
      resolveInitialDesktopSideMenuExpanded(
        normalizeAppSettings({ desktopSideMenuStartup: 'collapsed', lastDesktopSideMenuExpanded: true }),
      ),
    ).toBe(false);
    expect(
      resolveInitialDesktopSideMenuExpanded(
        normalizeAppSettings({ desktopSideMenuStartup: 'remember', lastDesktopSideMenuExpanded: false }),
      ),
    ).toBe(false);

    expect(formatPhysicalDimensionsForUnit(11, 8.5, 'in')).toBe('11.0 × 8.5 in');
    expect(formatPhysicalDimensionsForUnit(11, 8.5, 'cm')).toBe('27.9 × 21.6 cm');
  });

  it('automatically sets language, measurement unit, and paper format defaults from the user region and persists overrides', () => {
    const usDef = createDefaultAppSettings({ languages: ['en-US'], intlLocale: 'en-US' });
    expect(usDef.language).toBe('en');
    expect(usDef.measurementUnit).toBe('in');
    expect(usDef.customDefaults.paperFormat).toBe('letter');

    const caDef = createDefaultAppSettings({ languages: ['en-CA'], intlLocale: 'en-CA' });
    expect(caDef.language).toBe('en');
    expect(caDef.measurementUnit).toBe('cm');
    expect(caDef.customDefaults.paperFormat).toBe('letter');

    const ukDef = createDefaultAppSettings({ languages: ['en-GB'], intlLocale: 'en-GB' });
    expect(ukDef.language).toBe('en');
    expect(ukDef.measurementUnit).toBe('cm');
    expect(ukDef.customDefaults.paperFormat).toBe('a4');

    const deDef = createDefaultAppSettings({ languages: ['de-DE'], intlLocale: 'de-DE' });
    expect(deDef.language).toBe('de');
    expect(deDef.measurementUnit).toBe('cm');
    expect(deDef.customDefaults.paperFormat).toBe('a4');

    const jpDef = createDefaultAppSettings({ languages: ['ja-JP'], intlLocale: 'ja-JP' });
    expect(jpDef.language).toBe('ja');
    expect(jpDef.measurementUnit).toBe('cm');
    expect(jpDef.customDefaults.paperFormat).toBe('a4');

    const twDef = createDefaultAppSettings({ languages: ['zh-TW'], intlLocale: 'zh-TW' });
    expect(twDef.language).toBe('zh-TW');
    expect(twDef.measurementUnit).toBe('cm');
    expect(twDef.customDefaults.paperFormat).toBe('a4');

    const qaDef = createDefaultAppSettings({ languages: ['ar-QA'], intlLocale: 'ar-QA' });
    expect(qaDef.language).toBe('ar');
    expect(qaDef.measurementUnit).toBe('cm');
    expect(qaDef.customDefaults.paperFormat).toBe('a4');

    // Built-in mode resolves region-appropriate paper format on fresh import
    const resolvedDe = resolveImportStartDefaults({
      settings: deDef,
      env: { languages: ['de-DE'], intlLocale: 'de-DE' },
    });
    expect(resolvedDe.paperFormat).toBe('a4');
    const resolvedUs = resolveImportStartDefaults({
      settings: usDef,
      env: { languages: ['en-US'], intlLocale: 'en-US' },
    });
    expect(resolvedUs.paperFormat).toBe('letter');
    const resolvedUnknown = resolveImportStartDefaults({
      settings: createDefaultAppSettings({}),
      env: {},
    });
    expect(resolvedUnknown.paperFormat).toBe('a4');

    const store = createMemoryStorage();
    const saved = normalizeAppSettings({ language: 'fr', measurementUnit: 'cm' }, { intlLocale: 'en-US' });
    expect(saved.language).toBe('fr');
    expect(summarizeAppSettings(saved, { intlLocale: 'en-US' })).toBe('Customized');
    saveAppSettings(saved, store);
    expect(loadAppSettings(store, { intlLocale: 'en-US' }).language).toBe('fr');

    // Invalid language and paper format fall back to region-detected defaults
    const fallback = normalizeAppSettings(
      { language: 'xx' as never, customDefaults: { ...createDefaultCustomImportDefaults(), paperFormat: 'bogus' } },
      { languages: ['da-DK'], intlLocale: 'da-DK' },
    );
    expect(fallback.language).toBe('da');
    expect(fallback.measurementUnit).toBe('cm');
    expect(fallback.customDefaults.paperFormat).toBe('a4');
  });

  it('configures, swaps without conflict, matches, and formats desktop mouse+key gesture modifiers', () => {
    const def = createDefaultAppSettings({ intlLocale: 'en-US' });
    expect(def.desktopTwoFingerDragModifier).toBe('shift');
    expect(def.desktopPinchDragModifier).toBe('alt');

    // Selecting the other gesture's modifier swaps them automatically so they never collide
    const swapped = updateDesktopGestureModifier(def, 'twoFingerDrag', 'alt');
    expect(swapped.desktopTwoFingerDragModifier).toBe('alt');
    expect(swapped.desktopPinchDragModifier).toBe('shift');
    expect(summarizeAppSettings(swapped, { intlLocale: 'en-US' })).toBe('Customized');

    // Direct assignment to a distinct modifier preserves the other
    const custom = updateDesktopGestureModifier(def, 'pinchDrag', 'space');
    expect(custom.desktopTwoFingerDragModifier).toBe('shift');
    expect(custom.desktopPinchDragModifier).toBe('space');

    // Normalization prevents persisted collisions
    const deduped = normalizeAppSettings({
      desktopTwoFingerDragModifier: 'mod',
      desktopPinchDragModifier: 'mod',
    });
    expect(deduped.desktopTwoFingerDragModifier).toBe('mod');
    expect(deduped.desktopPinchDragModifier).toBe('alt');

    // Modifier matching respects platform (Cmd on macOS, Ctrl on Windows/Linux) and Space key state
    expect(matchesDesktopGestureModifier('shift', { shiftKey: true }, false, false)).toBe(true);
    expect(matchesDesktopGestureModifier('alt', { altKey: true }, false, true)).toBe(true);
    expect(matchesDesktopGestureModifier('mod', { ctrlKey: true, metaKey: false }, false, false)).toBe(true);
    expect(matchesDesktopGestureModifier('mod', { ctrlKey: true, metaKey: false }, false, true)).toBe(false);
    expect(matchesDesktopGestureModifier('mod', { ctrlKey: false, metaKey: true }, false, true)).toBe(true);
    expect(matchesDesktopGestureModifier('space', {}, true, false)).toBe(true);
    expect(matchesDesktopGestureModifier('space', {}, false, false)).toBe(false);

    // Label formatting
    expect(formatDesktopGestureModifierLabel('alt', false)).toBe('Alt');
    expect(formatDesktopGestureModifierLabel('alt', true)).toBe('⌥ Option');
    expect(formatDesktopGestureModifierLabel('mod', false)).toBe('Ctrl');
    expect(formatDesktopGestureModifierLabel('mod', true)).toBe('⌘ Cmd');
    expect(formatDesktopGestureModifierLabel('space', false)).toBe('Space');
  });

  it('defaults, normalizes, persists, and summarizes Quick Bug Capture mode (Off / Copy / GitHub)', () => {
    const store = createMemoryStorage();
    const def = createDefaultAppSettings({ intlLocale: 'en-US' });
    expect(def.debugCaptureMode).toBe('off');
    expect(summarizeAppSettings(def, { intlLocale: 'en-US' })).toBe('Defaults');

    const copyMode = normalizeAppSettings({ debugCaptureMode: 'copy' }, { intlLocale: 'en-US' });
    expect(copyMode.debugCaptureMode).toBe('copy');
    expect(summarizeAppSettings(copyMode, { intlLocale: 'en-US' })).toBe('Customized');

    const githubMode = normalizeAppSettings({ debugCaptureMode: 'github' }, { intlLocale: 'en-US' });
    expect(githubMode.debugCaptureMode).toBe('github');
    expect(summarizeAppSettings(githubMode, { intlLocale: 'en-US' })).toBe('Customized');
    expect(saveAppSettings(githubMode, store)).toBe(true);
    expect(loadAppSettings(store, { intlLocale: 'en-US' }).debugCaptureMode).toBe('github');

    const invalid = normalizeAppSettings({ debugCaptureMode: 'invalid' as never }, { intlLocale: 'en-US' });
    expect(invalid.debugCaptureMode).toBe('off');
  });
});
