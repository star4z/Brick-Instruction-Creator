# Debug Report — Design Specification

> **Status**: Implemented. Pure engine and formatters live in [`src/engine/debugReport.ts`](../src/engine/debugReport.ts) with unit tests in [`src/engine/__tests__/debugReport.test.ts`](../src/engine/__tests__/debugReport.test.ts).

## 1. Overview

The **Debug Report** feature records a chronological, sequential log of every transformation applied to the active manual so users and developers can inspect, copy, or download an exact reproduction trace from **Settings → Debug Report** (`#settingsModal` → `#debugReportModal`).

## 2. Recorded Transformations

Each log entry carries a 1-based sequential number (`seq`), UTC ISO 8601 + local timestamp (`timestamp`), event `kind`, affected `page`(s) / `step`(s), and a concise human-readable `summary`:

1. **Initial Import (`import`)**:
   - Original imported file name (`fileName`) and file kind (`io`, `ldr`, `mpd`), plus model title, part count, step count, and generated page range.
   - Complete **Import Settings Snapshot** capturing:
     - Step generation method, import mode, pacing, and subdivision strategy/title/section count
     - Minifigure style, placement mode, and 1:1 box setting
     - Theme ID, name, and built-in/custom status
     - Page format, orientation, custom dimensions, density/margins, grid layout, page number format & position
     - Wordless mode & Parts List text field visibility
     - Rendering & step visual options (lighting, high-quality render, outlines & weight, fade previous & opacity, highlight new, auto placement arrows & style, step dividers, page title, progress bar, rotation cues, 1:1 guides, proportional PLI & scale)
     - Included extra pages (Front Cover, Brick Separator Guide, Build Roadmap, Play Features, Build Complete, Parts List, Back Cover)
     - App-level import settings (`defaultsMode`, `importWizardMode`, `missingPartsPolicy`, `measurementUnit`, `language`)
2. **Project Load (`project_load`) & Session Restore (`session_restore`)**:
   - Loading an exported `.biw` project file starts a fresh local log with a `project_load` entry (`#1`).
   - Reloading the browser tab restores the local session's `debugLog` from IndexedDB (`lastProject._sessionMeta.debugLog`) and appends a `session_restore` entry with file name, step count, and page count.
3. **Full Step Regeneration (`step_generation`)**:
   - Records generation kind (`Full Step Regeneration`), method, pacing, subdivision plan, minifigure settings, page break resolution, and before → after step and page counts.
4. **Partial Step Regeneration (`partial_step_regeneration`)**:
   - Records generation kind (`Partial Step Regeneration`), method, pacing, subdivision plan, conflict policy, selected step range(s), step count change, and exact affected page numbers before → after regeneration (plus total manual page/step deltas).
5. **Manual Modifications (`modification`)**:
   - Automatically detected via debounced state-snapshot diffing (`captureDebugStateSnapshot` / `diffDebugStateSnapshots`) across:
     - Step structure changes (added, deleted, merged, split, reordered steps, moved parts)
     - Per-step overrides (camera angle `az`/`el`/`corner`/`side`, model zoom, pan/framing, page breaks, bag markers, part offsets / placement arrows, Parts Box position, submodel callout settings, step-level minifigure style)
     - Step notes & image callouts
     - Section dividers
     - Front Cover, Build Complete, and Back Cover metadata
     - Manual-level settings (theme, paper format, orientation, margins, grid, Step Range Groups, wordless mode, rendering options, included pages, Parts List config)
6. **Undo & Redo (`undo` / `redo`)**:
   - Flushes pending modification diffs first, then records the undo/redo action with active page and step/page counts.

## 3. Persistence & Bounds

- Stored on `state.debugLog` and persisted **only** in local browser session storage (IndexedDB `lastProject._sessionMeta.debugLog`) so the sequential log survives page reloads on the user's device without ever being written into exported/shared `.biw` project files.
- Bounded to `MAX_DEBUG_REPORT_ENTRIES = 500` entries while always preserving entry `#1` (`import` / `project_load`) so the original file name and import settings are never evicted.
- Cleared when closing the current model (`closeCurrentModel`) or starting a fresh model/project import.

## 4. Environment Metadata & GitHub Bug Report Integration

- **Environment Header**: Automatically includes Device Model (using UA Client Hints high-entropy `model` when available, with iPhone/iPad/Android/desktop fallbacks), OS & Version, Browser Name & Version, Screen Orientation (including `screen.orientation` type & angle), Viewport + DPR, and Screen dimensions.
- **GitHub Issue Pre-fill**: Uses the simplified single-box Markdown issue template (`.github/ISSUE_TEMPLATE/bug_report.md`) so manual bug reports open one pre-filled Markdown box instead of multiple form fields. Clicking **Report Bug on GitHub** (in Settings → Debug Report), **Report Bug** (in `#debugReportModal`), **Quick Bug Capture → GitHub**, or **Provide Feedback** generates a fresh report on the fly and pre-populates the single Markdown `body` (with **What happened?**, **Model / File Type**, **Browser & Device**, and **Debug Report**) along with `labels=bug` and `title=[Bug]: `. If the encoded URL would exceed GitHub's safe length limit (`7200` chars), middle entries are trimmed while preserving entry `#1` (original import filename & settings) and the latest entries, and the full report is copied to the clipboard.

## 5. UI & Export

- Located in the **Debug Report** section at the bottom of **Settings** (`#settingsModal`):
  - **Quick Bug Capture** (`Off` · `Copy Report` · `GitHub`, persisted in `appSettings.debugCaptureMode`, default `Off`):
    - When set to **Copy Report** or **GitHub**, shows a floating circular bug button (`#btnDebugCapture`, `fixed z-[68]`, `no-print`) in the bottom-left above the bottom navigation dock (`bottom: calc(76px + max(0.75rem, var(--safe-bottom)))`), shifting right of the docked desktop side menu when no full-screen modal is open and shifting above `#contextOverlay` on narrow viewports so it stays available everywhere (welcome screen, manual workspace, popovers, modals, Interactive 3D Preview) without overlapping navigation or modal footers.
    - In **Copy Report** mode, clicking `#btnDebugCapture` keeps open popovers/tooltips intact, captures a PNG screenshot of the live viewport via [`src/runtime/debugScreenshot.ts`](../src/runtime/debugScreenshot.ts) (2-pass hybrid compositor: shadow-free SVG `<foreignObject>` with live safe-area insets + synchronous 2D canvas compositing of live `<canvas>`/`<img>` media so iOS Safari/WebKit never produces blurry shadow tiles or blank 3D/PLI images, with an active manual page PNG fallback), downloads it (`<model>-debug-screenshot-YYYYMMDD-HHMMSS.png`), and copies the full debug report to the clipboard.
    - In **GitHub** mode, clicking `#btnDebugCapture` skips file downloads (avoiding iOS PWA's "Open in Preview" sheet), copies the PNG screenshot directly to the clipboard via `ClipboardItem({ 'image/png': blobPromise })`, and opens the pre-filled GitHub Bug Report issue form so the user can paste the screenshot straight into GitHub.
  - **View Debug Report** (`#btnSettingsDebugReport`): opens `#debugReportModal` with Back-to-Settings navigation (`#btnBackDebugReportSettings`), scrollable monospace report output (`#debugReportOutput`), **TXT**, **JSON**, **Report Bug** (`#btnDebugReportGitHub`), and **Copy** actions.
  - Quick **Copy Report** (`#btnSettingsCopyDebugReport`), **Download (.txt)** (`#btnSettingsDownloadDebugReport`), and **Report Bug on GitHub** (`#btnSettingsReportBugGitHub`) buttons directly below for one-click sharing.
