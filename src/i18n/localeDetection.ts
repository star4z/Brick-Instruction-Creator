/**
 * Pure region- and locale-based automatic defaults for Language and Measurement Units.
 * Zero network calls: inspects browser/runtime navigator languages, Intl locale, and time zone.
 */

import {
  DEFAULT_LANGUAGE,
  isSupportedLanguage,
  type AppLanguageCode,
} from './languages';

export type MeasurementUnitDefault = 'in' | 'cm';

export interface LocaleDetectionEnv {
  languages?: readonly string[];
  language?: string;
  intlLocale?: string;
  timeZone?: string;
}

/** ISO 3166-1 alpha-2 regions where inches are the standard measurement unit. */
const IMPERIAL_REGIONS = new Set<string>([
  'US', // United States
  'LR', // Liberia
  'MM', // Myanmar
  'PR', // Puerto Rico
  'VI', // US Virgin Islands
  'GU', // Guam
  'AS', // American Samoa
  'MP', // Northern Mariana Islands
]);

/** IANA time zones corresponding to US / Liberia / Myanmar imperial regions. */
const IMPERIAL_TIMEZONE_PREFIXES = [
  'US/',
  'America/Indiana/',
  'America/Kentucky/',
  'America/North_Dakota/',
];

const IMPERIAL_TIMEZONES = new Set<string>([
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Phoenix',
  'America/Anchorage',
  'America/Detroit',
  'America/Boise',
  'America/Juneau',
  'America/Sitka',
  'America/Metlakatla',
  'America/Yakutat',
  'America/Nome',
  'America/Adak',
  'America/Menominee',
  'America/Puerto_Rico',
  'America/St_Thomas',
  'Pacific/Honolulu',
  'Pacific/Guam',
  'Pacific/Pago_Pago',
  'Pacific/Saipan',
  'Africa/Monrovia',
  'Asia/Yangon',
  'Asia/Rangoon',
]);

function readRuntimeEnv(env?: LocaleDetectionEnv): LocaleDetectionEnv {
  if (env) return env;
  const result: LocaleDetectionEnv = {};
  if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages) && navigator.languages.length > 0) {
      result.languages = navigator.languages;
    }
    if (typeof navigator.language === 'string' && navigator.language.trim().length > 0) {
      result.language = navigator.language;
    }
  }
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
      const resolved = Intl.DateTimeFormat().resolvedOptions();
      if (resolved.locale) result.intlLocale = resolved.locale;
      if (resolved.timeZone) result.timeZone = resolved.timeZone;
    }
  } catch {
    // Ignore Intl errors in restricted runtimes
  }
  return result;
}

function collectCandidateTags(env: LocaleDetectionEnv): string[] {
  const tags: string[] = [];
  if (Array.isArray(env.languages)) {
    for (const tag of env.languages) {
      if (typeof tag === 'string' && tag.trim()) tags.push(tag.trim());
    }
  }
  if (typeof env.language === 'string' && env.language.trim()) {
    tags.push(env.language.trim());
  }
  if (typeof env.intlLocale === 'string' && env.intlLocale.trim()) {
    tags.push(env.intlLocale.trim());
  }
  return tags;
}

/**
 * Maps a single BCP-47 language tag (e.g. "de-AT", "zh-Hant-HK", "nb-NO", "es-419")
 * to one of the 29 supported LEGO languages, or null if unsupported.
 */
export function matchSupportedLanguageTag(rawTag: string): AppLanguageCode | null {
  const cleaned = rawTag.trim().replace(/_/g, '-');
  if (!cleaned) return null;

  const lower = cleaned.toLowerCase();
  const parts = lower.split('-');
  const primary = parts[0];

  // Chinese script & region disambiguation
  if (primary === 'zh') {
    if (
      parts.includes('hant') ||
      parts.includes('tw') ||
      parts.includes('hk') ||
      parts.includes('mo')
    ) {
      return 'zh-TW';
    }
    return 'zh-CN';
  }

  // Norwegian variants -> Norwegian Bokmål
  if (primary === 'no' || primary === 'nb' || primary === 'nn') {
    return 'nb';
  }

  // Legacy Indonesian tag
  if (primary === 'in') {
    return 'id';
  }

  // Exact match (case-sensitive canonical code)
  if (isSupportedLanguage(cleaned)) return cleaned;

  // Primary subtag match (e.g. "fr-CA" -> "fr", "pt-BR" -> "pt", "es-MX" -> "es", "ar-QA" -> "ar")
  if (isSupportedLanguage(primary)) return primary;

  return null;
}

/**
 * Extracts an ISO 3166-1 alpha-2 region code (e.g. "US", "DE", "GB", "JP")
 * from a BCP-47 locale tag, or null if none is present.
 */
export function extractRegionFromTag(rawTag: string): string | null {
  const cleaned = rawTag.trim().replace(/_/g, '-');
  if (!cleaned) return null;

  try {
    if (typeof Intl !== 'undefined' && typeof Intl.Locale === 'function') {
      const loc = new Intl.Locale(cleaned);
      if (loc.region && /^[A-Z]{2}$/.test(loc.region)) {
        return loc.region;
      }
    }
  } catch {
    // Fall through to regex parsing
  }

  const parts = cleaned.split('-');
  for (let i = 1; i < parts.length; i++) {
    const part = parts[i];
    // Stop at singleton extension subtags (e.g. "-u-...")
    if (part.length === 1) break;
    if (/^[A-Za-z]{2}$/.test(part)) {
      return part.toUpperCase();
    }
  }
  return null;
}

/**
 * Infers an imperial region code from an IANA time zone when no locale region subtag is present.
 */
export function inferRegionFromTimeZone(timeZone: string | undefined): string | null {
  if (!timeZone || typeof timeZone !== 'string') return null;
  const tz = timeZone.trim();
  if (!tz) return null;
  if (tz === 'Africa/Monrovia') return 'LR';
  if (tz === 'Asia/Yangon' || tz === 'Asia/Rangoon') return 'MM';
  if (IMPERIAL_TIMEZONES.has(tz)) return 'US';
  for (const prefix of IMPERIAL_TIMEZONE_PREFIXES) {
    if (tz.startsWith(prefix)) return 'US';
  }
  // Known non-imperial IANA timezone (e.g. Europe/Berlin, Asia/Tokyo, America/Toronto)
  if (tz.includes('/')) return 'METRIC';
  return null;
}

/**
 * Detects the best default application language from the user's browser/region settings.
 */
export function detectDefaultLanguage(env?: LocaleDetectionEnv): AppLanguageCode {
  const resolved = readRuntimeEnv(env);
  const candidates = collectCandidateTags(resolved);
  for (const tag of candidates) {
    const matched = matchSupportedLanguageTag(tag);
    if (matched) return matched;
  }
  return DEFAULT_LANGUAGE;
}

/**
 * Detects the user's region code (ISO-3166-1 alpha-2, or null if unknown).
 */
export function detectUserRegion(env?: LocaleDetectionEnv): string | null {
  const resolved = readRuntimeEnv(env);

  // Prefer Intl resolved locale first (usually reflects OS regional format),
  // then navigator.languages / navigator.language.
  const orderedTags: string[] = [];
  if (resolved.intlLocale) orderedTags.push(resolved.intlLocale);
  if (Array.isArray(resolved.languages)) orderedTags.push(...resolved.languages);
  if (resolved.language) orderedTags.push(resolved.language);

  for (const tag of orderedTags) {
    const region = extractRegionFromTag(tag);
    if (region) return region;
  }

  const tzRegion = inferRegionFromTimeZone(resolved.timeZone);
  if (tzRegion && tzRegion !== 'METRIC') return tzRegion;

  return null;
}

/**
 * Detects the default measurement unit ('in' or 'cm') based on the user's region.
 * - US, Liberia, Myanmar (and US territories) -> 'in'
 * - All other countries/regions and non-English locales -> 'cm'
 * - Fallback when no region/timezone signal exists -> 'in'
 */
export function detectDefaultMeasurementUnit(
  env?: LocaleDetectionEnv,
): MeasurementUnitDefault {
  const resolved = readRuntimeEnv(env);

  const region = detectUserRegion(resolved);
  if (region) {
    return IMPERIAL_REGIONS.has(region) ? 'in' : 'cm';
  }

  const tzHint = inferRegionFromTimeZone(resolved.timeZone);
  if (tzHint === 'METRIC') return 'cm';
  if (tzHint && IMPERIAL_REGIONS.has(tzHint)) return 'in';

  // If no explicit region or timezone is available, infer from non-English language tags
  const lang = detectDefaultLanguage(resolved);
  if (lang !== 'en') return 'cm';

  return 'in';
}
