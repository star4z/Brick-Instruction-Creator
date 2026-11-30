# Accessibility Design Specification

**Brick Instruction Works** targets **WCAG 2.2 Level AA** conformance and **WAI-ARIA Authoring Practices Guide (APG)** patterns across both the interactive Studio editor and the standalone Interactive 3D HTML export.

## 1. Visual Accessibility & Contrast

- **Semantic ink vs. fill separation (`src/index.css`, `DESIGN.md`)**:
  - `--primary` (`#7c152e`) is reserved for filled primary buttons (`10.48:1` with `--primary-foreground: #ffffff`).
  - `--primary-ink` provides WCAG AA+ foreground contrast for maroon text, badges, and icons across both light (`#7c152e`, `10.22:1` on `--card`) and dark (`#f28096`, `7.2:1` on `--card`, `6.4:1` on `--surface-sunken`) themes.
  - `--accent-warm` is calibrated to `#ad5107` in light mode (`5.18:1` on `--card`) and `#f59342` in dark mode (`7.13:1` on `--card`).
- **High-contrast focus indicators**:
  - `:focus-visible` uses a dedicated `--focus-ring` token (`#7c152e` in light mode, `#f59342` in dark mode) with `2px solid` outline and `2px` offset.
  - Dark notification bars (`#errorBanner`) use `--ink-bar-accent` (`#fb9e4f`) focus outlines.
  - Custom dual-handle range sliders (`.dual-range-input`) render explicit `:focus-visible` outlines directly on the thumb pseudo-elements (`::-webkit-slider-thumb` and `::-moz-range-thumb`).
- **Reduced motion & Forced Colors**:
  - `@media (prefers-reduced-motion: reduce)` collapses all CSS animations and transitions to `0.01ms` in both the Studio editor and the Interactive 3D HTML export.
  - `@media (forced-colors: active)` preserves visible borders, focus outlines (`Highlight`), and selected/active states (`Highlight` / `HighlightText`) in Windows High Contrast Mode.

## 2. Landmarks, Skip Navigation & Document Structure

- **Skip link (`#skipToMainLink`)**: First focusable element in `<body>`, visually hidden until focused, jumping directly to `#stageViewport` (when a model is loaded) or `#emptyImportBtn` (on the welcome sheet).
- **Semantic landmarks (`index.html`)**:
  - `<header id="menuHeaderBar">` — Top-left brand and menu toggle
  - `<aside id="menuDrawer" aria-label="Studio menu">` — Collapsible navigation/settings drawer
  - `<div id="topRightPills" role="toolbar" aria-label="Manual actions">` — Undo/Redo, Style, Export
  - `<main id="stageViewport" tabindex="-1" aria-label="Manual page workspace">` — Primary proofing stage
  - `<div id="bottomDock" role="region" aria-label="Manual navigation and editing modes">` containing `role="toolbar"` mode switcher (`.mode-btn` with synced `aria-pressed`) and `<nav aria-label="Page navigation">`
- **Heading hierarchy**: Single `<h1>` on the welcome sheet; every modal dialog uses `<h2>` for its primary title (`aria-labelledby` linked to the dialog container) with no skipped heading levels.
- **Clean accessibility tree**:
  - All decorative `<svg>` icons carry `aria-hidden="true"`; brand logos carry `role="img"` + `aria-label`.
  - Hidden `<input type="file">` triggers carry `aria-hidden="true" tabindex="-1"`.
  - No interactive controls are nested inside `<label>` elements.

## 3. Centralized Focus & ARIA Manager (`src/runtime/a11yManager.ts`)

Initialized once at startup via `initA11yManager()` in `src/studioRuntime.ts`:

- **Automatic Modal Focus Trap & Background `inert` Isolation**:
  - Observes all `[role="dialog"]`, `[role="alertdialog"]`, `#themeCardContextMenu`, and overlay `#menuDrawer` elements via `MutationObserver`.
  - Maintains a nested dialog stack so stacked dialogs (e.g. `#confirmActionModal` over `#settingsModal`) restore focus cleanly layer by layer.
  - Marks sibling top-level `#appShell` children as `inert` while any `aria-modal="true"` dialog (or mobile overlay menu) is open, while keeping live regions accessible to assistive technologies.
  - Traps `Tab` / `Shift+Tab` inside the active topmost modal and restores focus to the triggering control upon dismissal.
- **WAI-ARIA Composite Widget Keyboard Navigation**:
  - `[role="tablist"]` — `ArrowLeft`, `ArrowRight`, `Home`, `End` move focus and activate tabs.
  - `[role="radiogroup"]` — Arrow keys, `Home`, `End` move focus and select radio options.
  - `[role="menu"]` — `ArrowUp`, `ArrowDown`, `Home`, `End` navigate menu items; `ContextMenu` / `Shift+F10` opens custom theme card context menus without requiring right-click or touch swipe.
- **Live Region Announcements (`announceA11y`)**:
  - Polite (`#a11yLivePolite`, `role="status" aria-live="polite"`) and assertive (`#a11yLiveAssertive`, `role="alert" aria-live="assertive"`) screen-reader-only regions announce page navigation changes, Parts List field reordering (with focus restoration to the moved control), and skip-link focus transfers.

## 4. Interactive 3D HTML Export Parity (`src/export/interactiveHtmlExporter.ts`)

Standalone exported HTML manuals include full accessibility parity:

- Skip link (`Skip to 3D manual`), `<main id="mainStage">`, `<nav aria-label="Step navigation">`, `role="toolbar"` camera controls, and `#srStatus` polite live region announcing step/page changes.
- `:focus-visible` outlines, `@media (prefers-reduced-motion: reduce)`, and `@media (forced-colors: active)`.
- Keyboard-accessible 3D orbit (`W`/`A`/`S`/`D`), zoom (`+`/`-`), reset (`R`), and step navigation (`ArrowLeft`/`ArrowRight`/`Home`/`End`), without hijacking `Space` on focused buttons/links.
- Modal drawer (`#drawerBackdrop`) with `aria-expanded` on `#btnPagePicker`, `aria-current="page"` on the active item, `Tab` focus trap, `Escape` dismiss, and focus restoration back to `#btnPagePicker`.
- Synced `aria-pressed` state on Parts List, Emphasis/X-Ray, and Explode offset toggle buttons.

## 5. Automated Verification

- **Unit tests (`src/engine/__tests__/accessibility.test.ts`)**: Verifies WCAG AA contrast ratios for all light and dark design tokens, `a11yManager` focus trapping and restoration, and Interactive 3D HTML export accessibility markup.
- **Playwright E2E tests (`e2e/ui-audit.spec.ts`)**: Audits skip link focus/activation, modal focus trapping + `inert` background + focus restoration on `Escape`, `aria-pressed` mode state, `aria-live` announcements, zero unlabeled interactive controls, and Interactive 3D HTML preview accessibility on both Desktop (`1280×800`) and Mobile (`390×844`).
