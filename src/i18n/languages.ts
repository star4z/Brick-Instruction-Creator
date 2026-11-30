/**
 * Supported application & user-guide languages matching every language
 * officially supported by LEGO across LEGO.com and the LEGO Builder app.
 */

export type AppLanguageCode =
  | 'en'
  | 'ar'
  | 'cs'
  | 'da'
  | 'de'
  | 'el'
  | 'es'
  | 'et'
  | 'fi'
  | 'fr'
  | 'hu'
  | 'id'
  | 'it'
  | 'ja'
  | 'ko'
  | 'lt'
  | 'lv'
  | 'nb'
  | 'nl'
  | 'pl'
  | 'pt'
  | 'ro'
  | 'ru'
  | 'sk'
  | 'sv'
  | 'tr'
  | 'uk'
  | 'zh-CN'
  | 'zh-TW';

export type TextDirection = 'ltr' | 'rtl';

export interface LanguageMetadata {
  code: AppLanguageCode;
  nativeName: string;
  englishName: string;
  dir: TextDirection;
  /** Relative path to the User Manual README inside the repository. */
  guidePath: string;
}

export const DEFAULT_LANGUAGE: AppLanguageCode = 'en';

export const SUPPORTED_LANGUAGES: readonly LanguageMetadata[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr', guidePath: 'docs/guide/README.md' },
  { code: 'da', nativeName: 'Dansk', englishName: 'Danish', dir: 'ltr', guidePath: 'docs/guide/locales/da/README.md' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', dir: 'ltr', guidePath: 'docs/guide/locales/de/README.md' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr', guidePath: 'docs/guide/locales/es/README.md' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr', guidePath: 'docs/guide/locales/fr/README.md' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian', dir: 'ltr', guidePath: 'docs/guide/locales/it/README.md' },
  { code: 'nl', nativeName: 'Nederlands', englishName: 'Dutch', dir: 'ltr', guidePath: 'docs/guide/locales/nl/README.md' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', dir: 'ltr', guidePath: 'docs/guide/locales/pt/README.md' },
  { code: 'sv', nativeName: 'Svenska', englishName: 'Swedish', dir: 'ltr', guidePath: 'docs/guide/locales/sv/README.md' },
  { code: 'nb', nativeName: 'Norsk bokmål', englishName: 'Norwegian Bokmål', dir: 'ltr', guidePath: 'docs/guide/locales/nb/README.md' },
  { code: 'fi', nativeName: 'Suomi', englishName: 'Finnish', dir: 'ltr', guidePath: 'docs/guide/locales/fi/README.md' },
  { code: 'pl', nativeName: 'Polski', englishName: 'Polish', dir: 'ltr', guidePath: 'docs/guide/locales/pl/README.md' },
  { code: 'cs', nativeName: 'Čeština', englishName: 'Czech', dir: 'ltr', guidePath: 'docs/guide/locales/cs/README.md' },
  { code: 'sk', nativeName: 'Slovenčina', englishName: 'Slovak', dir: 'ltr', guidePath: 'docs/guide/locales/sk/README.md' },
  { code: 'hu', nativeName: 'Magyar', englishName: 'Hungarian', dir: 'ltr', guidePath: 'docs/guide/locales/hu/README.md' },
  { code: 'ro', nativeName: 'Română', englishName: 'Romanian', dir: 'ltr', guidePath: 'docs/guide/locales/ro/README.md' },
  { code: 'el', nativeName: 'Ελληνικά', englishName: 'Greek', dir: 'ltr', guidePath: 'docs/guide/locales/el/README.md' },
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish', dir: 'ltr', guidePath: 'docs/guide/locales/tr/README.md' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', dir: 'ltr', guidePath: 'docs/guide/locales/ru/README.md' },
  { code: 'uk', nativeName: 'Українська', englishName: 'Ukrainian', dir: 'ltr', guidePath: 'docs/guide/locales/uk/README.md' },
  { code: 'et', nativeName: 'Eesti', englishName: 'Estonian', dir: 'ltr', guidePath: 'docs/guide/locales/et/README.md' },
  { code: 'lv', nativeName: 'Latviešu', englishName: 'Latvian', dir: 'ltr', guidePath: 'docs/guide/locales/lv/README.md' },
  { code: 'lt', nativeName: 'Lietuvių', englishName: 'Lithuanian', dir: 'ltr', guidePath: 'docs/guide/locales/lt/README.md' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', dir: 'ltr', guidePath: 'docs/guide/locales/ja/README.md' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean', dir: 'ltr', guidePath: 'docs/guide/locales/ko/README.md' },
  { code: 'zh-CN', nativeName: '简体中文', englishName: 'Chinese (Simplified)', dir: 'ltr', guidePath: 'docs/guide/locales/zh-CN/README.md' },
  { code: 'zh-TW', nativeName: '繁體中文', englishName: 'Chinese (Traditional)', dir: 'ltr', guidePath: 'docs/guide/locales/zh-TW/README.md' },
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', dir: 'ltr', guidePath: 'docs/guide/locales/id/README.md' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl', guidePath: 'docs/guide/locales/ar/README.md' },
];

export const SUPPORTED_LANGUAGE_CODES: readonly AppLanguageCode[] = SUPPORTED_LANGUAGES.map((l) => l.code);

const LANGUAGE_MAP = new Map<string, LanguageMetadata>(
  SUPPORTED_LANGUAGES.map((meta) => [meta.code, meta]),
);

export function isSupportedLanguage(value: unknown): value is AppLanguageCode {
  return typeof value === 'string' && LANGUAGE_MAP.has(value);
}

export function getLanguageMeta(code: AppLanguageCode): LanguageMetadata {
  return LANGUAGE_MAP.get(code) ?? SUPPORTED_LANGUAGES[0];
}

export function getGuideUrlForLanguage(code: AppLanguageCode): string {
  const meta = getLanguageMeta(code);
  return meta.code === 'en' ? './guide/' : `./guide/${meta.code}/`;
}
