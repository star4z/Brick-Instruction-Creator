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
     - Included extra pages (Front Cover, Designer's Note, Brick Separator Guide, Build Roadmap, Play Features, Build Complete, Parts List, Back Cover)
     - App-level import settings (`defaultsMode`, `importWizardMode`, `missingPartsPolicy`, `measurementUnit`, `language`)
2. **Project Load (`project_load`) & Session Restore (`session_restore`)**:
   - Restores the persisted `debugLog` from `.biw` project files and IndexedDB (`lastProject`) and appends the load/restore event with file name, step count, and page count.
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
     - Front Cover, Build Complete, Back Cover, and Designer's Note metadata
     - Manual-level settings (theme, paper format, orientation, margins, grid, Step Range Groups, wordless mode, rendering options, included pages, Parts List config)
6. **Undo & Redo (`undo` / `redo`)**:
   - Flushes pending modification diffs first, then records the undo/redo action with active page and step/page counts.

## 3. Persistence & Bounds

- Stored on `state.debugLog` and serialized into `.biw` project payloads and IndexedDB `lastProject` so the full sequential history survives reloads and project saves.
- Bounded to `MAX_DEBUG_REPORT_ENTRIES = 500` entries while always preserving entry `#1` (`import` / `project_load`) so the original file name and import settings are never evicted.
- Cleared when closing the current model (`closeCurrentModel`) or starting a fresh model import.

## 4. UI & Export

- Located in the **Debug Report** section at the bottom of **Settings** (`#settingsModal`):
  - **View Debug Report** (`#btnSettingsDebugReport`): opens `#debugReportModal` with Back-to-Settings navigation (`#btnBackDebugReportSettings`), scrollable monospace report output (`#debugReportOutput`), **Copy**, **Download (.txt)**, and **Download (.json)**.
  - Quick **Copy Report** (`#btnSettingsCopyDebugReport`) and **Download (.txt)** (`#btnSettingsDownloadDebugReport`) buttons directly below for one-click sharing.
