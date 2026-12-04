# App Settings — Design Specification

> **Status**: Implemented. Pure settings model, persistence, and resolvers live in [`src/engine/appSettings.ts`](../src/engine/appSettings.ts) with unit tests in [`src/engine/__tests__/appSettings.test.ts`](../src/engine/__tests__/appSettings.test.ts).

## 1. Overview

The **App Settings** modal (`#settingsModal`), accessible from the Side Menu (`#menuSettingsBtn`), manages app-wide preferences stored in `localStorage` (`bic_app_settings_v1`). All settings are independent of any individual `.biw` project and never mutate existing saved projects.

## 2. Settings Sections

### 2.1 New Manual Defaults
- **Defaults Mode**:
  - **Built-in** *(default)*: Always start fresh imports with `Classic Blue` (Flat / No Lighting, Outline All Parts, No Fade), `Screen Fit`, `Landscape`, `Auto` grid, `Balanced` margins, `Bottom Right` page numbers, `Wordless`, and all four included booklet pages enabled.
  - **Custom Defaults**: Configure preferred Default Theme (built-in or custom), Page Format & Orientation, Grid Columns × Rows, Page Margins, Page Number Position (`Bottom Right` / `Outside Edge (Booklet)`), Wordless mode, and Included Pages. Includes a one-click **Copy from Current Project** action when a model is open.
  - **Remember Last Used**: Carry over the previous project's theme, format, orientation, grid, margins, page number position, Wordless mode, and included pages into the next import (falling back to `Classic Blue` if a custom theme was deleted).
- **Show Import Wizard on Import**:
  - **Always** *(default)*
  - **When Needed** (opens only when the model has existing file steps, submodels, or suggested subdivision sections)
  - **Never** (immediately generates the manual using the resolved defaults)

### 2.2 Creator & Cover Defaults
- **Default Creator Logo**: Optional saved image (`data:image/*`, up to 2 MB) automatically applied to the Front Cover of every newly imported manual.
- **Default Cover Subtitle**: Optional default subtitle string applied to `coverMeta.subtitle` on new manuals (automatically enables Front Cover title text when non-empty).

### 2.3 Editor & Workspace
- **Language**: Select from all 29 languages officially supported by LEGO (`en`, `da`, `de`, `es`, `fr`, `it`, `nl`, `pt`, `sv`, `nb`, `fi`, `pl`, `cs`, `sk`, `hu`, `ro`, `el`, `tr`, `ru`, `uk`, `et`, `lv`, `lt`, `ja`, `ko`, `zh-CN`, `zh-TW`, `id`, `ar`). Automatically defaults based on the user's browser language/region on first visit and on reset. Updates `<html lang dir>` live (including RTL support for Arabic) and points the Side Menu **User Guide** link to the matching translated guide.
- **Appearance**: `System` *(default)*, `Light`, or `Dark`.
- **Measurement Units**: `Inches (in)` or `Centimeters (cm)` — automatically defaults from the user's region (`in` for US/LR/MM imperial regions, `cm` for metric regions). Sets the default unit for custom page dimensions and orders physical page size readouts with the preferred unit first.
- **Desktop Side Menu on Startup**: `Expanded` *(default)*, `Collapsed`, or `Remember` (persists the last desktop expanded/collapsed state).
- **Keyboard Shortcuts** (`#btnSettingsShortcuts`): Opens `#shortcutsModal` with top-left Back-to-Settings navigation (`#btnBackShortcutsSettings`) and a `Done` footer button, displaying `#settingsShortcutsCustomBadge` when custom bindings exist.

### 2.4 Bricks Library
- **Bricks Library** (`#btnSettingsBricksLib`): Opens `#bricksLibraryModal` with top-left Back-to-Settings navigation (`#btnBackBricksLibSettings`) and a `Done` footer button to browse, search, preview, fetch online, or import LDraw 3D part shapes.
- **Missing Parts on Import**:
  - **Ask First** *(default)*: Show the Missing Parts prompt before entering the Import Wizard.
  - **Fetch Automatically**: Automatically start fetching missing fetchable parts online during import, then advance to the wizard.
  - **Never Fetch**: Skip the Missing Parts prompt and disable background online part fetching on import.

### 2.5 Debug Report
- **Quick Bug Capture**: Unified single-choice button group (`Off` *(default)* · `Copy Report` · `GitHub`) persisted on `debugCaptureMode`. When enabled, displays a floating bug button (`#btnDebugCapture`) in the bottom-left (positioned above bottom navigation and clear of the docked side menu and modal footers) across the entire app. **Copy Report** downloads a PNG screenshot and copies the debug report to the clipboard; **GitHub** copies a PNG screenshot to the clipboard (no file download sheet) and opens a pre-filled GitHub Bug Report so you can paste the image right into the issue.
- **View Debug Report** (`#btnSettingsDebugReport`): Opens `#debugReportModal` with Back-to-Settings navigation (`#btnBackDebugReportSettings`) showing a chronological, sequential log of all transformations (imported file name & full import settings snapshot, manual modifications with timestamps & affected pages, full/partial step regenerations, Undo/Redo, and session restores), plus **Copy**, **Download (.txt)**, and **Download (.json)** actions.
- **Copy Report** (`#btnSettingsCopyDebugReport`), **Download (.txt)** (`#btnSettingsDownloadDebugReport`), & **Report Bug on GitHub** (`#btnSettingsReportBugGitHub`): One-click actions to copy, download, or report directly from Settings.

### 2.6 Reset
- **Reset Settings** (`#btnSettingsReset`): Opens `#confirmActionModal` and resets all app settings back to built-in defaults without affecting saved Bricks Library shapes, custom themes, or keyboard shortcuts.
