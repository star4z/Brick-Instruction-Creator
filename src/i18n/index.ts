/// <reference types="vite/client" />
/**
 * Core Internationalization (i18n) runtime for Brick Instruction Works.
 *
 * - Lazy-loads locale dictionaries (`src/i18n/locales/<lang>.json`) via Vite code-splitting
 * - Synchronous `t(text, params?)` lookup with instant English fallback
 * - Automatic DOM translation for static & dynamic HTML via `applyDomTranslations()`
 * - Live language switching with `<html lang dir>` updates and subscriber notifications
 */

import {
  DEFAULT_LANGUAGE,
  getLanguageMeta,
  isSupportedLanguage,
  type AppLanguageCode,
} from './languages';

export type TranslationDictionary = Record<string, string>;
export type TranslationParams = Record<string, string | number>;
export type LanguageChangeListener = (lang: AppLanguageCode) => void;

const localeModules = import.meta.glob<TranslationDictionary>('./locales/*.json', {
  import: 'default',
});

let currentLanguage: AppLanguageCode = DEFAULT_LANGUAGE;
const loadedDictionaries = new Map<AppLanguageCode, TranslationDictionary>();
const listeners = new Set<LanguageChangeListener>();

/** Stores the original English text for DOM text nodes so switching languages is lossless. */
const originalTextNodes = new WeakMap<Text, string>();
/** Stores the original English attribute values for DOM elements so switching languages is lossless. */
const originalAttrValues = new WeakMap<Element, Map<string, string>>();

const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label'] as const;
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'SVG', 'CODE', 'PRE', 'KBD']);

let domObserver: MutationObserver | null = null;
let isApplyingDom = false;
let pendingObserverRoots = new Set<Node>();
let observerFlushScheduled = false;

export function getAppLanguage(): AppLanguageCode {
  return currentLanguage;
}

export function getLoadedDictionary(lang: AppLanguageCode = currentLanguage): TranslationDictionary | null {
  if (lang === 'en') return null;
  return loadedDictionaries.get(lang) ?? null;
}

/**
 * Preloads a locale dictionary into memory. Safe to call in both browser and Node/Vitest.
 */
export async function loadLanguageDictionary(lang: AppLanguageCode): Promise<TranslationDictionary | null> {
  if (lang === 'en') return null;
  const cached = loadedDictionaries.get(lang);
  if (cached) return cached;

  const loader = localeModules[`./locales/${lang}.json`];
  if (!loader) return null;

  try {
    const dict = await loader();
    if (dict && typeof dict === 'object') {
      loadedDictionaries.set(lang, dict);
      return dict;
    }
  } catch (err) {
    console.warn(`[i18n] Failed to load locale "${lang}":`, err);
  }
  return null;
}

/**
 * Registers a preloaded dictionary directly (useful for tests or SSR).
 */
export function registerLanguageDictionary(lang: AppLanguageCode, dict: TranslationDictionary): void {
  if (lang !== 'en') {
    loadedDictionaries.set(lang, dict);
  }
}

function interpolate(template: string, params?: TranslationParams): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    if (Object.prototype.hasOwnProperty.call(params, key)) {
      return String(params[key]);
    }
    return match;
  });
}

/**
 * Translates an English UI string (with optional `{param}` interpolation)
 * into the active application language.
 */
export function t(text: string, params?: TranslationParams): string {
  if (!text) return '';
  if (currentLanguage === 'en') {
    return interpolate(text, params);
  }
  const dict = loadedDictionaries.get(currentLanguage);
  const translated = dict && Object.prototype.hasOwnProperty.call(dict, text) && dict[text]
    ? dict[text]
    : text;
  return interpolate(translated, params);
}

const DYNAMIC_PATTERNS: ReadonlyArray<{
  re: RegExp;
  key: string;
  extract: (m: RegExpMatchArray) => TranslationParams;
}> = [
  { re: /^Step (\d+) of (\d+)$/, key: 'Step {n} of {total}', extract: (m) => ({ n: m[1], total: m[2] }) },
  { re: /^Page (\d+) of (\d+)$/, key: 'Page {n} of {total}', extract: (m) => ({ n: m[1], total: m[2] }) },
  { re: /^Showing (\d+) of (\d+)$/, key: 'Showing {shown} of {total}', extract: (m) => ({ shown: m[1], total: m[2] }) },
  { re: /^Step (\d+)$/, key: 'Step {n}', extract: (m) => ({ n: m[1] }) },
  { re: /^Steps (.+)$/, key: 'Steps {range}', extract: (m) => ({ range: m[1] }) },
  { re: /^Page (\d+)$/, key: 'Page {n}', extract: (m) => ({ n: m[1] }) },
  { re: /^Bag (\d+)$/, key: 'Bag {n}', extract: (m) => ({ n: m[1] }) },
  { re: /^Section (\d+)$/, key: 'Section {n}', extract: (m) => ({ n: m[1] }) },
  { re: /^Subassembly (\d+)$/, key: 'Subassembly {n}', extract: (m) => ({ n: m[1] }) },
  { re: /^(\d+) part$/, key: '{n} part', extract: (m) => ({ n: m[1] }) },
  { re: /^(\d+) parts$/, key: '{n} parts', extract: (m) => ({ n: m[1] }) },
  { re: /^(\d+) step$/, key: '{n} step', extract: (m) => ({ n: m[1] }) },
  { re: /^(\d+) steps$/, key: '{n} steps', extract: (m) => ({ n: m[1] }) },
  { re: /^(\d+) page$/, key: '{n} page', extract: (m) => ({ n: m[1] }) },
  { re: /^(\d+) pages$/, key: '{n} pages', extract: (m) => ({ n: m[1] }) },
  { re: /^(\d+) pcs$/, key: '{n} pcs', extract: (m) => ({ n: m[1] }) },
  { re: /^(\d+) custom$/, key: '{n} custom', extract: (m) => ({ n: m[1] }) },
  { re: /^(\d+) missing$/, key: '{n} missing', extract: (m) => ({ n: m[1] }) },
  { re: /^(\d+) selected$/, key: '{n} selected', extract: (m) => ({ n: m[1] }) },
  { re: /^Model Issues \((\d+)\)$/, key: 'Model Issues ({n})', extract: (m) => ({ n: m[1] }) },
  { re: /^Pages & Steps \((\d+)\)$/, key: 'Pages & Steps ({n})', extract: (m) => ({ n: m[1] }) },
  { re: /^Generate Manual \((.+)\)$/, key: 'Generate Manual ({title})', extract: (m) => ({ title: m[1] }) },
  { re: /^Loading 3D part shapes \((\d+) \/ (\d+)\)…$/, key: 'Loading 3D part shapes ({loaded} / {total})…', extract: (m) => ({ loaded: m[1], total: m[2] }) },
  { re: /^Loading (.+)$/, key: 'Loading {name}', extract: (m) => ({ name: m[1] }) },
  { re: /^Opening (.+)$/, key: 'Opening {name}', extract: (m) => ({ name: m[1] }) },
  { re: /^Building (.+)$/, key: 'Building {name}', extract: (m) => ({ name: m[1] }) },
  { re: /^Updating (.+)$/, key: 'Updating {name}', extract: (m) => ({ name: m[1] }) },
];

function translateExactOrPattern(trimmed: string): string {
  const exact = t(trimmed);
  if (exact !== trimmed) return exact;
  for (const pat of DYNAMIC_PATTERNS) {
    const m = trimmed.match(pat.re);
    if (m) {
      const resolved = t(pat.key, pat.extract(m));
      if (resolved !== pat.key) return resolved;
    }
  }
  return trimmed;
}

/**
 * Normalizes whitespace in a DOM text node for dictionary lookup while preserving
 * leading/trailing spacing.
 */
function translateRawText(raw: string): string {
  const trimmed = raw.replace(/\s+/g, ' ').trim();
  if (!trimmed || !/[A-Za-z]/.test(trimmed)) return raw;
  const translated = translateExactOrPattern(trimmed);
  if (translated === trimmed) return raw;
  const lead = raw.match(/^\s*/)?.[0] ?? '';
  const trail = raw.match(/\s*$/)?.[0] ?? '';
  return `${lead}${translated}${trail}`;
}

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return false;
  if (el.hasAttribute('data-i18n-skip')) return true;
  if (SKIP_TAGS.has(el.tagName)) return true;
  // Never mutate language selector option labels (always shown in native script)
  if (el.id === 'settingsLanguage' || el.closest?.('#settingsLanguage')) return true;
  // Never mutate user-editable model/project content or rendered manual pages directly
  if (el.closest?.('[data-i18n-skip]')) return true;
  return false;
}

function processElementAttrs(el: Element): void {
  if (shouldSkipElement(el)) return;
  let saved = originalAttrValues.get(el);
  for (const attr of TRANSLATABLE_ATTRS) {
    const currentVal = el.getAttribute(attr);
    if (currentVal === null) continue;
    if (!saved) {
      saved = new Map<string, string>();
      originalAttrValues.set(el, saved);
    }
    if (!saved.has(attr)) {
      saved.set(attr, currentVal);
    }
    const orig = saved.get(attr)!;
    const next = currentLanguage === 'en' ? orig : translateExactOrPattern(orig);
    if (next !== currentVal) {
      el.setAttribute(attr, next);
    }
  }
}

function processTextNode(textNode: Text): void {
  const parent = textNode.parentElement;
  if (shouldSkipElement(parent)) return;
  const current = textNode.nodeValue ?? '';
  if (!originalTextNodes.has(textNode)) {
    if (current.trim().length > 0 && /[A-Za-z]/.test(current)) {
      originalTextNodes.set(textNode, current);
    }
  }
  const orig = originalTextNodes.get(textNode);
  if (orig !== undefined) {
    const next = currentLanguage === 'en' ? orig : translateRawText(orig);
    if (next !== current) {
      textNode.nodeValue = next;
    }
  }
}

/**
 * Applies active-language translations to all static & dynamic text nodes and
 * translatable attributes (`placeholder`, `title`, `aria-label`) under `root`.
 * Restores original English text cleanly when switching back to `en`.
 */
export function applyDomTranslations(root?: Node | null): void {
  if (typeof document === 'undefined') return;
  const target = root ?? document.body;
  if (!target) return;

  const prevApplying = isApplyingDom;
  isApplyingDom = true;
  try {
    if (target.nodeType === Node.TEXT_NODE) {
      processTextNode(target as Text);
      return;
    }
    if (target.nodeType === Node.ELEMENT_NODE) {
      processElementAttrs(target as Element);
    }

    const walker = document.createTreeWalker(
      target,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    );

    let node: Node | null = walker.nextNode();
    while (node) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        processElementAttrs(node as Element);
      } else if (node.nodeType === Node.TEXT_NODE) {
        processTextNode(node as Text);
      }
      node = walker.nextNode();
    }
  } finally {
    // Discard mutations emitted by our own translation pass so async MutationObserver
    // callbacks never overwrite saved English originals with translated text.
    if (!prevApplying) {
      domObserver?.takeRecords();
    }
    isApplyingDom = prevApplying;
  }
}

/**
 * Starts a lightweight MutationObserver so dynamically rendered UI fragments
 * (context cards, overview cards, modals, toasts, dynamic titles/tooltips)
 * stay automatically translated when a non-English language is active.
 */
export function startDomTranslationObserver(): void {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  if (domObserver || !document.body) return;

  domObserver = new MutationObserver((mutations) => {
    if (isApplyingDom || currentLanguage === 'en') return;
    for (const m of mutations) {
      if (m.type === 'childList') {
        for (const added of m.addedNodes) {
          if (added.nodeType === Node.ELEMENT_NODE || added.nodeType === Node.TEXT_NODE) {
            pendingObserverRoots.add(added);
          }
        }
      } else if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
        const textNode = m.target as Text;
        const val = textNode.nodeValue ?? '';
        if (val.trim().length > 0 && /[A-Za-z]/.test(val)) {
          originalTextNodes.set(textNode, val);
          pendingObserverRoots.add(textNode);
        }
      } else if (m.type === 'attributes' && m.target.nodeType === Node.ELEMENT_NODE && m.attributeName) {
        const el = m.target as Element;
        const val = el.getAttribute(m.attributeName);
        if (val !== null) {
          let saved = originalAttrValues.get(el);
          if (!saved) {
            saved = new Map<string, string>();
            originalAttrValues.set(el, saved);
          }
          saved.set(m.attributeName, val);
          pendingObserverRoots.add(el);
        }
      }
    }
    if (pendingObserverRoots.size > 0 && !observerFlushScheduled) {
      observerFlushScheduled = true;
      queueMicrotask(() => {
        observerFlushScheduled = false;
        const roots = Array.from(pendingObserverRoots);
        pendingObserverRoots.clear();
        if (currentLanguage === 'en') return;
        for (const r of roots) {
          if (r.isConnected) {
            applyDomTranslations(r);
          }
        }
      });
    }
  });

  domObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: [...TRANSLATABLE_ATTRS],
  });
}

export function stopDomTranslationObserver(): void {
  if (domObserver) {
    domObserver.disconnect();
    domObserver = null;
  }
  pendingObserverRoots.clear();
  observerFlushScheduled = false;
}

/**
 * Applies document-level `<html lang="..." dir="...">` and `<title>` metadata.
 */
export function applyDocumentLanguageMeta(lang: AppLanguageCode): void {
  if (typeof document === 'undefined') return;
  const meta = getLanguageMeta(lang);
  document.documentElement.lang = meta.code;
  document.documentElement.dir = meta.dir;
  document.title = t('Brick Instruction Works');
}

/**
 * Switches the active application language, loading its dictionary if needed,
 * updating the DOM & `<html lang dir>`, and notifying subscribers.
 */
export async function setAppLanguage(lang: AppLanguageCode): Promise<AppLanguageCode> {
  const next: AppLanguageCode = isSupportedLanguage(lang) ? lang : DEFAULT_LANGUAGE;
  if (next !== 'en') {
    await loadLanguageDictionary(next);
  }
  currentLanguage = next;
  applyDocumentLanguageMeta(next);
  applyDomTranslations();
  for (const listener of listeners) {
    try {
      listener(next);
    } catch (err) {
      console.warn('[i18n] Listener error:', err);
    }
  }
  return next;
}

export function onLanguageChange(listener: LanguageChangeListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export * from './languages';
export * from './localeDetection';
