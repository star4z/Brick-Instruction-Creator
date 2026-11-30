# Installable PWA & Offline App Shell Design

## Overview

Brick Instruction Works is a 100% client-side static application deployed both at root (`/`, e.g., Neocities) and under subpaths (`/Brick-Instruction-Creator/`, GitHub Pages). This specification documents its Progressive Web App (PWA) manifest, offline Service Worker caching strategy, minimal install UX, and desktop OS File Handling API integration.

## Goals

1. **Installable on desktop, tablet, and mobile** — Standalone window mode without browser chrome on macOS, Windows, Linux, ChromeOS, Android, and iOS/iPadOS.
2. **True offline launch** — App shell (`index.html`), hashed JS/CSS bundles, self-hosted UI & theme WOFF2 fonts, and icons are precached on install so the app launches offline immediately while IndexedDB restores the active project and saved Bricks Library.
3. **Subpath & Neocities compliant** — All manifest URLs (`id`, `start_url`, `scope`, `icons`, `file_handlers.action`) and Service Worker registration (`./sw.js`, `{ scope: './' }`) use relative paths and allowed static extensions (`.webmanifest`, `.png`, `.svg`, `.js`).
4. **Zero extra chrome by default** — No install banners or floating nags. A single `Install App` button (`#menuInstallAppBtn`) inside the main menu footer stays `hidden` unless the browser fires `beforeinstallprompt` and the app is not already running in standalone display mode.
5. **OS File Handling API** — Installed desktop PWAs register `.biw`, `.biwtheme`, `.io`, `.ldr`, and `.mpd` in `site.webmanifest` and consume `window.launchQueue` after initial session restore completes.

## Architecture

### 1. Manifest & Icons (`public/site.webmanifest`, `public/icon-*.png`)

- Static icons in `public/` cover desktop, mobile, maskable, and iOS Home Screen targets:
  - `public/icon-192.png` (`192×192`, `purpose: "any"`)
  - `public/icon-512.png` (`512×512`, `purpose: "any"`)
  - `public/icon-maskable-512.png` (`512×512`, `purpose: "maskable"`)
  - `public/apple-touch-icon.png` (`180×180`, iOS/iPadOS Home Screen)
  - `public/logo.svg` (`sizes: "any"`, scalable SVG icon)
- `index.html` declares `<link rel="manifest" href="./site.webmanifest" />`, `<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png" />`, light/dark `<meta name="theme-color">` tokens (`#f2f4f7` / `#1c1920`), and Apple standalone web app metadata.

### 2. Build-Time Service Worker (`vite.config.ts` → `dist/sw.js`)

`pwaServiceWorkerPlugin()` emits `dist/sw.js` during Vite's `closeBundle()` hook with a deterministic SHA-256 cache name (`biw-pwa-<hash>`):

- **Precached on `install`**: `./`, `./index.html`, `./site.webmanifest`, `./logo.svg`, favicons/PWA PNG icons, and `./assets/*` (JS, CSS, self-hosted fonts).
- **Explicitly bypassed** (never intercepted by SW):
  - Non-`GET` requests
  - Any request carrying a `Range` header
  - Cross-origin requests (e.g. remote LDraw mirrors)
  - Requests outside the Service Worker scope
  - `parts-chunks/*` (the ~276 MB HTTP-Range parts packs remain direct network/IndexedDB managed so Cache Storage is never bloated and HTTP 206 byte ranges never break)
  - `sw.js` itself
- **Caching strategies for in-scope `GET` requests**:
  - **Navigations (`request.mode === 'navigate'`)**: Network-first with fallback to cached `./index.html`.
  - **Hashed Vite assets (`assets/*`)**: Cache-first with network fallback and cache fill.
  - **Other same-origin static files (`parts-catalog/*`, `icons/*`, `manifest.webmanifest`, `logo.svg`)**: Stale-while-revalidate (keeps initial install fast while caching the 2.3 MB searchable online catalog after first use).
- **Updates**: Old `biw-pwa-*` caches are purged on `activate`; `SKIP_WAITING` messages are supported.

### 3. Client Runtime (`src/runtime/pwa.ts`)

`initPwaSupport()` is wired in `src/runtime/eventWiring.ts`:

- Registers `./sw.js` only in production builds (`import.meta.env.PROD`) over `http:`/`https:`.
- Captures `beforeinstallprompt`, shows `#menuInstallAppBtn` when not in standalone mode, triggers `prompt()` on click, and hides on accept or `appinstalled`.
- Registers `window.launchQueue.setConsumer(...)` immediately on boot, queueing any OS-opened files until `restoreLastSessionOnStart()` settles (`pwaController.markReady()`), then routing `.biw` → `handleIncomingProjectFile`, `.biwtheme` → `handleIncomingThemeFile`, and `.io`/`.ldr`/`.mpd` → `handleIncomingModelFile`.
