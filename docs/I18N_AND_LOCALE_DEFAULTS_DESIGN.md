# Internationalization (i18n) & Region-Based Defaults — Design Specification

> **Status**: Implemented. Core locale metadata, region detection, and runtime live in [`src/i18n/`](../src/i18n/) with unit tests in [`src/i18n/__tests__/i18n.test.ts`](../src/i18n/__tests__/i18n.test.ts) and [`src/engine/__tests__/appSettings.test.ts`](../src/engine/__tests__/appSettings.test.ts).

## 1. Supported Languages (All 29 LEGO Languages)

Brick Instruction Works supports every language offered across **LEGO.com** and the **LEGO® Builder** app:

| Code | Native Name | English Name | Direction |
|---|---|---|---|
| `en` | English | English | `ltr` |
| `da` | Dansk | Danish | `ltr` |
| `de` | Deutsch | German | `ltr` |
| `es` | Español | Spanish | `ltr` |
| `fr` | Français | French | `ltr` |
| `it` | Italiano | Italian | `ltr` |
| `nl` | Nederlands | Dutch | `ltr` |
| `pt` | Português | Portuguese | `ltr` |
| `sv` | Svenska | Swedish | `ltr` |
| `nb` | Norsk bokmål | Norwegian Bokmål | `ltr` |
| `fi` | Suomi | Finnish | `ltr` |
| `pl` | Polski | Polish | `ltr` |
| `cs` | Čeština | Czech | `ltr` |
| `sk` | Slovenčina | Slovak | `ltr` |
| `hu` | Magyar | Hungarian | `ltr` |
| `ro` | Română | Romanian | `ltr` |
| `el` | Ελληνικά | Greek | `ltr` |
| `tr` | Türkçe | Turkish | `ltr` |
| `ru` | Русский | Russian | `ltr` |
| `uk` | Українська | Ukrainian | `ltr` |
| `et` | Eesti | Estonian | `ltr` |
| `lv` | Latviešu | Latvian | `ltr` |
| `lt` | Lietuvių | Lithuanian | `ltr` |
| `ja` | 日本語 | Japanese | `ltr` |
| `ko` | 한국어 | Korean | `ltr` |
| `zh-CN` | 简体中文 | Chinese (Simplified) | `ltr` |
| `zh-TW` | 繁體中文 | Chinese (Traditional) | `ltr` |
| `id` | Bahasa Indonesia | Indonesian | `ltr` |
| `ar` | العربية | Arabic | `rtl` |

## 2. Automatic Region-Based Defaults

On first visit (when no saved `bic_app_settings_v1` entry exists in `localStorage`) and when resetting App Settings:

- **Language (`detectDefaultLanguage`)**: Inspects `navigator.languages`, `navigator.language`, and `Intl.DateTimeFormat().resolvedOptions().locale`. Maps BCP-47 tags to the closest supported language (`zh-TW`/`zh-HK`/`zh-MO`/`zh-Hant*` → `zh-TW`; `zh`/`zh-CN`/`zh-SG`/`zh-Hans*` → `zh-CN`; `no`/`nb`/`nn` → `nb`; `in` → `id`; regional variants like `de-AT`, `fr-CA`, `pt-BR`, `es-MX`, `ar-QA` → base language; fallback `en`).
- **Measurement Units (`detectDefaultMeasurementUnit`)**: Extracts the ISO 3166-1 alpha-2 region from `Intl.DateTimeFormat().resolvedOptions().locale` and `navigator.languages` (with IANA time-zone fallback such as `America/New_York` vs. `Europe/Berlin`). Regions using imperial units (`US`, `LR`, `MM`, `PR`, `VI`, `GU`, `AS`, `MP`) default to **Inches (`in`)**; all metric regions and non-English locales default to **Centimeters (`cm`)**.
- **Privacy & Offline First**: Detection uses only local browser APIs—zero network requests or geolocation prompts.

## 3. App Translation Architecture

- **Lazy Code-Split Locale Bundles**: Each non-English language lives in `src/i18n/locales/<lang>.json` and is loaded on demand via Vite's `import.meta.glob('./locales/*.json')`, keeping the initial JS bundle small and Neocities-compliant.
- **Lossless Live Switching**: `applyDomTranslations()` caches original English text nodes and translatable attributes (`placeholder`, `title`, `aria-label`) in `WeakMap`s so switching languages (`en` → `de` → `ar` → `en`) updates the entire UI instantaneously without reloading.
- **Dynamic UI Sync**: A lightweight `MutationObserver` (`startDomTranslationObserver()`) keeps dynamically rendered modals, context cards, and overview items translated, complemented by explicit `t()` calls for parameterized strings.
- **RTL Support**: Selecting Arabic (`ar`) sets `document.documentElement.dir = "rtl"` while keeping `#pageStageViewport`, `#pageFrame`, and `#printAllPagesContainer` in `ltr` so 3D WebGL projections and manual layouts remain geometrically identical.

## 4. Multi-Language User Guide

- Canonical English guide lives in [`docs/guide/`](./guide/README.md) (19 Markdown files).
- Every non-English LEGO language has a complete mirrored guide under `docs/guide/locales/<lang>/` with a language switcher at the top of `README.md` and preserved relative screenshot links (`../../../images/guide/...`).
- `scripts/build-guide.mjs` builds all 29 languages into `dist/guide/` (`dist/guide/` for English and `dist/guide/<lang>/` for all 28 non-English languages) sharing `guide.css`, `guide.js`, and `images/`, with a `#guideLangSelect` language switcher in the topbar.
- The Side Menu footer includes a **User Guide** link (`#menuUserGuideLink`) that automatically opens `./guide/` or `./guide/<lang>/` matching the user's active app language.
