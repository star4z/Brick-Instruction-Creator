import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  SUPPORTED_LANGUAGES,
  SUPPORTED_LANGUAGE_CODES,
  detectDefaultLanguage,
  detectDefaultMeasurementUnit,
  detectDefaultPaperFormat,
  detectUserRegion,
  extractRegionFromTag,
  getGuideUrlForLanguage,
  getLanguageMeta,
  isSupportedLanguage,
  matchSupportedLanguageTag,
  registerLanguageDictionary,
  setAppLanguage,
  t,
} from '../index';

const REPO_ROOT = path.resolve(__dirname, '../../..');
const EN_STRINGS_PATH = path.join(REPO_ROOT, 'src/i18n/en-strings.json');
const LOCALES_DIR = path.join(REPO_ROOT, 'src/i18n/locales');
const GUIDE_DIR = path.join(REPO_ROOT, 'docs/guide');

const MANUAL_RELATIVE_FILES = [
  'README.md',
  'getting-started/welcome-and-workspace.md',
  'getting-started/importing-models.md',
  'getting-started/step-generation.md',
  'getting-started/navigating-pages.md',
  'editing/camera-and-framing.md',
  'editing/page-breaks-and-layout.md',
  'editing/parts-and-offsets.md',
  'editing/cover-and-complete-pages.md',
  'styling-and-layout/themes-and-styles.md',
  'styling-and-layout/page-setup.md',
  'styling-and-layout/parts-list-bom.md',
  'library-and-export/bricks-library.md',
  'library-and-export/exporting-and-printing.md',
  'library-and-export/saving-and-reimporting.md',
  'reference/app-settings.md',
  'reference/keyboard-shortcuts.md',
  'reference/mobile-and-touch.md',
  'reference/troubleshooting.md',
] as const;

describe('i18n Languages & Metadata', () => {
  it('supports all 29 official LEGO languages with valid metadata and RTL for Arabic', () => {
    expect(SUPPORTED_LANGUAGES).toHaveLength(29);
    expect(new Set(SUPPORTED_LANGUAGE_CODES).size).toBe(29);
    expect(isSupportedLanguage('en')).toBe(true);
    expect(isSupportedLanguage('zh-CN')).toBe(true);
    expect(isSupportedLanguage('zh-TW')).toBe(true);
    expect(isSupportedLanguage('ar')).toBe(true);
    expect(isSupportedLanguage('xx')).toBe(false);

    for (const meta of SUPPORTED_LANGUAGES) {
      expect(meta.nativeName.trim().length).toBeGreaterThan(0);
      expect(meta.englishName.trim().length).toBeGreaterThan(0);
      expect(meta.dir).toBe(meta.code === 'ar' ? 'rtl' : 'ltr');
      const url = getGuideUrlForLanguage(meta.code);
      expect(url).toBe(meta.code === 'en' ? './guide/' : `./guide/${meta.code}/`);
    }

    expect(getLanguageMeta('ar').dir).toBe('rtl');
    expect(getLanguageMeta('de').dir).toBe('ltr');
  });
});

describe('Region & Locale Auto-Detection', () => {
  it('maps BCP-47 language tags and regional variants to all 29 supported languages', () => {
    expect(matchSupportedLanguageTag('en-US')).toBe('en');
    expect(matchSupportedLanguageTag('en-GB')).toBe('en');
    expect(matchSupportedLanguageTag('de-AT')).toBe('de');
    expect(matchSupportedLanguageTag('fr-CA')).toBe('fr');
    expect(matchSupportedLanguageTag('es-MX')).toBe('es');
    expect(matchSupportedLanguageTag('pt-BR')).toBe('pt');
    expect(matchSupportedLanguageTag('nb-NO')).toBe('nb');
    expect(matchSupportedLanguageTag('nn-NO')).toBe('nb');
    expect(matchSupportedLanguageTag('no')).toBe('nb');
    expect(matchSupportedLanguageTag('zh-CN')).toBe('zh-CN');
    expect(matchSupportedLanguageTag('zh-Hans-SG')).toBe('zh-CN');
    expect(matchSupportedLanguageTag('zh')).toBe('zh-CN');
    expect(matchSupportedLanguageTag('zh-TW')).toBe('zh-TW');
    expect(matchSupportedLanguageTag('zh-HK')).toBe('zh-TW');
    expect(matchSupportedLanguageTag('zh-Hant')).toBe('zh-TW');
    expect(matchSupportedLanguageTag('in-ID')).toBe('id');
    expect(matchSupportedLanguageTag('ar-QA')).toBe('ar');
    expect(matchSupportedLanguageTag('el-GR')).toBe('el');
    expect(matchSupportedLanguageTag('uk-UA')).toBe('uk');
    expect(matchSupportedLanguageTag('tlh')).toBeNull();
  });

  it('detects default language from browser languages list with fallback to English', () => {
    expect(detectDefaultLanguage({ languages: ['ja-JP', 'en-US'] })).toBe('ja');
    expect(detectDefaultLanguage({ languages: ['xx-XX', 'ko-KR'] })).toBe('ko');
    expect(detectDefaultLanguage({ language: 'pl-PL' })).toBe('pl');
    expect(detectDefaultLanguage({ intlLocale: 'da-DK' })).toBe('da');
    expect(detectDefaultLanguage({ languages: ['xx-XX'] })).toBe('en');
    expect(detectDefaultLanguage({})).toBe('en');
  });

  it('extracts region subtags and chooses imperial vs metric measurement units by region', () => {
    expect(extractRegionFromTag('en-US')).toBe('US');
    expect(extractRegionFromTag('en-GB')).toBe('GB');
    expect(extractRegionFromTag('zh-Hant-TW')).toBe('TW');
    expect(extractRegionFromTag('es-419')).toBeNull();

    // Imperial regions -> 'in'
    expect(detectUserRegion({ intlLocale: 'en-US' })).toBe('US');
    expect(detectDefaultMeasurementUnit({ intlLocale: 'en-US' })).toBe('in');
    expect(detectDefaultMeasurementUnit({ intlLocale: 'es-US' })).toBe('in');
    expect(detectDefaultMeasurementUnit({ intlLocale: 'en-LR' })).toBe('in');
    expect(detectDefaultMeasurementUnit({ intlLocale: 'my-MM' })).toBe('in');
    expect(detectDefaultMeasurementUnit({ language: 'en', timeZone: 'America/New_York' })).toBe('in');

    // Metric regions -> 'cm'
    expect(detectDefaultMeasurementUnit({ intlLocale: 'en-GB' })).toBe('cm');
    expect(detectDefaultMeasurementUnit({ intlLocale: 'en-CA' })).toBe('cm');
    expect(detectDefaultMeasurementUnit({ intlLocale: 'en-AU' })).toBe('cm');
    expect(detectDefaultMeasurementUnit({ intlLocale: 'de-DE' })).toBe('cm');
    expect(detectDefaultMeasurementUnit({ intlLocale: 'fr-FR' })).toBe('cm');
    expect(detectDefaultMeasurementUnit({ intlLocale: 'ja-JP' })).toBe('cm');
    expect(detectDefaultMeasurementUnit({ intlLocale: 'zh-TW' })).toBe('cm');
    expect(detectDefaultMeasurementUnit({ intlLocale: 'ar-QA' })).toBe('cm');
    expect(detectDefaultMeasurementUnit({ language: 'en', timeZone: 'Europe/Berlin' })).toBe('cm');
    expect(detectDefaultMeasurementUnit({ language: 'de' })).toBe('cm');

    // Bare empty env fallback -> 'in'
    expect(detectDefaultMeasurementUnit({})).toBe('in');
  });

  it('chooses US Letter vs A4 paper format defaults by user region', () => {
    // Letter-standard regions -> 'letter' (including metric countries like CA, MX, PH, CO, CL)
    expect(detectDefaultPaperFormat({ intlLocale: 'en-US' })).toBe('letter');
    expect(detectDefaultPaperFormat({ intlLocale: 'es-US' })).toBe('letter');
    expect(detectDefaultPaperFormat({ intlLocale: 'en-CA' })).toBe('letter');
    expect(detectDefaultPaperFormat({ intlLocale: 'fr-CA' })).toBe('letter');
    expect(detectDefaultPaperFormat({ intlLocale: 'es-MX' })).toBe('letter');
    expect(detectDefaultPaperFormat({ intlLocale: 'en-PH' })).toBe('letter');
    expect(detectDefaultPaperFormat({ intlLocale: 'es-CO' })).toBe('letter');
    expect(detectDefaultPaperFormat({ intlLocale: 'es-CL' })).toBe('letter');
    expect(detectDefaultPaperFormat({ intlLocale: 'es-PR' })).toBe('letter');
    expect(detectDefaultPaperFormat({ language: 'en', timeZone: 'America/New_York' })).toBe('letter');
    expect(detectDefaultPaperFormat({ language: 'en', timeZone: 'America/Toronto' })).toBe('letter');
    expect(detectDefaultPaperFormat({ language: 'es', timeZone: 'America/Mexico_City' })).toBe('letter');
    expect(detectDefaultPaperFormat({ language: 'en', timeZone: 'Asia/Manila' })).toBe('letter');

    // Canada timezone still uses metric measurement units while defaulting to US Letter
    expect(detectDefaultMeasurementUnit({ language: 'en', timeZone: 'America/Toronto' })).toBe('cm');

    // ISO A4 regions -> 'a4'
    expect(detectDefaultPaperFormat({ intlLocale: 'en-GB' })).toBe('a4');
    expect(detectDefaultPaperFormat({ intlLocale: 'en-AU' })).toBe('a4');
    expect(detectDefaultPaperFormat({ intlLocale: 'en-NZ' })).toBe('a4');
    expect(detectDefaultPaperFormat({ intlLocale: 'de-DE' })).toBe('a4');
    expect(detectDefaultPaperFormat({ intlLocale: 'fr-FR' })).toBe('a4');
    expect(detectDefaultPaperFormat({ intlLocale: 'ja-JP' })).toBe('a4');
    expect(detectDefaultPaperFormat({ intlLocale: 'zh-CN' })).toBe('a4');
    expect(detectDefaultPaperFormat({ intlLocale: 'zh-TW' })).toBe('a4');
    expect(detectDefaultPaperFormat({ intlLocale: 'ko-KR' })).toBe('a4');
    expect(detectDefaultPaperFormat({ intlLocale: 'pt-BR' })).toBe('a4');
    expect(detectDefaultPaperFormat({ intlLocale: 'es-ES' })).toBe('a4');
    expect(detectDefaultPaperFormat({ intlLocale: 'ar-QA' })).toBe('a4');
    expect(detectDefaultPaperFormat({ intlLocale: 'en-LR' })).toBe('a4');
    expect(detectDefaultPaperFormat({ intlLocale: 'my-MM' })).toBe('a4');
    expect(detectDefaultPaperFormat({ language: 'en', timeZone: 'Europe/London' })).toBe('a4');
    expect(detectDefaultPaperFormat({ language: 'en', timeZone: 'Europe/Berlin' })).toBe('a4');
    expect(detectDefaultPaperFormat({ language: 'de' })).toBe('a4');
    expect(detectDefaultPaperFormat({ language: 'en' })).toBe('a4');

    // Bare empty env fallback -> 'a4'
    expect(detectDefaultPaperFormat({})).toBe('a4');
  });
});

describe('i18n Translation Runtime & Bundle Completeness', () => {
  it('interpolates parameters and switches languages cleanly', async () => {
    registerLanguageDictionary('de', {
      Settings: 'Einstellungen',
      'Step {n}': 'Schritt {n}',
    });
    await setAppLanguage('de');
    expect(t('Settings')).toBe('Einstellungen');
    expect(t('Step {n}', { n: 4 })).toBe('Schritt 4');
    expect(t('Untranslated fallback')).toBe('Untranslated fallback');

    await setAppLanguage('en');
    expect(t('Settings')).toBe('Settings');
    expect(t('Step {n}', { n: 4 })).toBe('Step 4');
  });

  it('has complete, valid JSON locale bundles for all 28 non-English LEGO languages', () => {
    const enStrings = JSON.parse(fs.readFileSync(EN_STRINGS_PATH, 'utf8')) as Record<string, string>;
    const enKeys = Object.keys(enStrings);
    expect(enKeys.length).toBeGreaterThan(500);

    const nonEnglishCodes = SUPPORTED_LANGUAGE_CODES.filter((c) => c !== 'en');
    expect(nonEnglishCodes).toHaveLength(28);

    for (const code of nonEnglishCodes) {
      const filePath = path.join(LOCALES_DIR, `${code}.json`);
      expect(fs.existsSync(filePath), `Missing locale file: ${filePath}`).toBe(true);
      const dict = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Record<string, string>;
      for (const key of enKeys) {
        expect(
          typeof dict[key] === 'string' && dict[key].trim().length > 0,
          `Missing or empty translation for "${key}" in ${code}.json`,
        ).toBe(true);
      }
    }
  });

  it('has complete translated User Guides (19 pages each) for all 28 non-English LEGO languages', () => {
    const nonEnglishCodes = SUPPORTED_LANGUAGE_CODES.filter((c) => c !== 'en');
    for (const code of nonEnglishCodes) {
      const localeGuideDir = path.join(GUIDE_DIR, 'locales', code);
      for (const relFile of MANUAL_RELATIVE_FILES) {
        const fullPath = path.join(localeGuideDir, relFile);
        expect(fs.existsSync(fullPath), `Missing translated guide: ${fullPath}`).toBe(true);
        const content = fs.readFileSync(fullPath, 'utf8');
        expect(content.trim().length, `Empty translated guide: ${fullPath}`).toBeGreaterThan(100);
        if (relFile === 'README.md') {
          expect(content).toContain('../../../images/guide/');
        } else if (content.includes('images/guide/')) {
          expect(content).toContain('../../../../images/guide/');
        }
      }
    }
  });
});
