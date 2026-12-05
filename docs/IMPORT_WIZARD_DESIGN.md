# Import Wizard & Project-Level Setup — Design Specification

> **Status**: Implemented. Pure summary & project-level visibility logic lives in [`src/engine/importWizard.ts`](../src/engine/importWizard.ts) with unit tests in [`src/engine/__tests__/importWizard.test.ts`](../src/engine/__tests__/importWizard.test.ts).

## 1. Goals & Separation of Concerns

1. **Step Generation (`#importModal`) is strictly about slicing**:
   - Inline selectable Build Organization options (`#impProposalList` + live 3D exploded preview), including **Single Continuous Build** and (when the file contains STEP markers) **Keep Existing File Steps**. Duplicate submodel detection stays always on in the engine without an extra UI toggle.
   - **Text & Labels** (**Wordless** vs. **With Text Labels**) belongs in **Page Setup** (`#pageSetupModal`), not in Step Generation.
2. **Import Wizard (`#importWizardModal`) is distinct from editing pages**:
   - Shown on fresh model imports (`.io`, `.ldr`, `.mpd`) after the optional Missing Parts check.
   - Initializes clean, built-in project defaults via `getFreshImportWizardDefaults()` (`Classic Blue` built-in theme with `Flat` lighting, Outline All Parts, and Fade `Off`, `Screen Fit` / `Landscape`, `Auto` grid, `Balanced` margins, `Wordless`, duplicate detection always on, all included pages on) so prior session overrides (such as a custom theme or Portrait print layout) do not bleed into a new import.
   - Displays a **read-only summary** of the project-level defaults selected for the new manual — no inline inputs, toggles, dropdowns, or redundant card descriptions on the main wizard page.
   - Each summary row links directly to the editable **project-level** setup page that modifies it, with a **top-left back arrow (`←`)** in the header and transactional **`Cancel`** / **`Apply`** buttons in the footer, returning to the main wizard page's single primary `Generate Manual` action.
3. **All wizard sub-pages are strictly project-level**:
   - Because steps have not been rendered yet during import, any step-specific or rendered-page-specific UI is hidden while editing inside the wizard.

## 2. Main Import Wizard Summary Items

`buildImportWizardSummaryItems()` in [`src/engine/importWizard.ts`](../src/engine/importWizard.ts) formats the five concise, title-only read-only rows:

| Row | Selected Default Shown | Links To (Editable Page) | Scroll Target |
|---|---|---|---|
| **Slicing** | Concise slicing method name (e.g. `Detachable Sub-Assemblies`, `Modular Floors`, `Split by Baseplate`, `Single Continuous Build`, or `Keep Existing File Steps`) | **Step Generation** (`#importModal` in wizard mode) | Top |
| **Theme** | Active theme name (`Classic Blue` by default) + live color swatch (background, text, accent) | **Style & Themes** (`#stylePopover` in centered wizard modal mode) | Top (`Themes`) |
| **Text & Labels** | `Wordless` (default) or `With Text Labels` | **Page Setup** (`#pageSetupModal` in wizard mode) | `#pageSetupWordlessSection` |
| **Rendering Style** | `Flat` (default), `Standard`, or `Studio` | **Style & Themes** (`#stylePopover` in centered wizard modal mode) | `#styleStepDisplaySection` |
| **Page Format** | `Screen Fit` (default) or paper size & orientation (`Landscape` default) | **Page Setup** (`#pageSetupModal` in wizard mode) | `#pageSetupFormatSection` (top) |

## 3. Project-Level Visibility Rules During Import Wizard

`getWizardSubpageVisibility(isWizardMode)` enforces that sub-pages opened from the Import Wizard expose only project-level controls and include a top-left back arrow (`showWizardBackButton`):

- **Page Setup (`#pageSetupModal`)**:
  - **Shown**: Top-left back arrow (`#btnBackPageSetupWizard`), Page Format & Orientation, Default Page Grid, Page Margins, Text & Labels (Wordless), Page Number Format, Step Dividers, Model Title on Every Page, Build Progress Bar, Included Pages checkboxes (Cover, Build Complete, Parts List, Back Cover), and transactional `Cancel` (`#pageSetupCancelBtn`) + `Apply` (`#pageSetupDoneBtn`) footer buttons.
  - **Hidden**: Step Range Groups (`#pageSetupRangeGroupsSection`), step-based Page Size Fit Warning (`#pageSizeFitWarning`), per-page `Settings` navigation links (`Cover` / `Build Complete` / `Parts List` / `Back Cover`), and post-import Wordless destructive notices (`#wordlessToggleNotice`).
- **Style & Themes (`#stylePopover`)**:
  - Presented as a centered modal (`.style-popover-wizard-mode`) with `#stylePopoverHeader` (including top-left back arrow `#btnStyleBack`) and `#styleWizardFooter` (`Cancel` `#btnCancelStyleWizard` + `Apply` `#btnDoneStyleWizard`).
  - **Shown**: Theme strip, Theme identity/palette/background/typography, and Rendering Style (all theme/project-level rendering options).
  - **Hidden**: Popover anchor tail and Parts List Setup link (`#styleBomSection`).
- **Step Generation (`#importModal`)**:
  - **Shown**: Top-left back arrow (`#btnBackStepGenWizard`), 3D Exploded Partition Preview, inline Build Organization option cards (including optional `Keep Existing File Steps` when the file contains STEP markers), and `Cancel` (`#impBtnCancel`) + `Apply` (`#impBtnWizardDone`) footer buttons.
  - **Hidden**: Post-import destructive notices and direct `Generate Manual` / `Regenerate` footer buttons.

## 4. State Safety & Cancellation

- Before entering the Import Wizard, `capturePreWizardStateSnapshot()` captures project-level `state` preferences (including `customThemes` and `themeRecents`).
- While `importWizardState.active` is `true`, `renderAll()` refreshes only the wizard/sub-page UI (`syncMenuControls()`) without re-rendering `#pageFrame`, clearing background thumbnail caches, resetting stage zoom/pan, or pushing undo snapshots — so any already-open manual underneath the wizard stays visually and structurally untouched until **Generate Manual** is clicked.
- Clicking **Cancel** (or pressing `Escape` / clicking the backdrop on `#importWizardModal`) restores the snapshot so any previously loaded manual remains untouched.
- Each wizard sub-page is transactional: clicking **Apply** commits its changes and returns to `#importWizardModal` with the summary refreshed; clicking **Cancel**, the top-left `←` back arrow (from top-level), `✕`, backdrop, or pressing `Escape` discards changes made on that sub-page and restores its pre-entry snapshot before returning to `#importWizardModal`.
- Clicking **Generate Manual** commits the selected slicing plan, `wordlessMode`, `pageNumberFormat`, theme, rendering options, and page format in a single `finishImport()` pass.
