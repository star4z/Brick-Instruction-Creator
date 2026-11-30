# Official Manual Craft & Reference Learnings — Design Specification

> **Status**: Implemented across core engine modules (`src/engine/lengthBadges.ts`, `src/engine/calloutCraft.ts`, `src/engine/buildRoadmap.ts`, `src/engine/placementArrows.ts`, `src/engine/stepCamera.ts`, `src/engine/partsList.ts`), theme presets (`src/themes/customThemes.ts`), rendering (`src/renderer/brickGeometry.ts`, `src/studioRuntime.ts`), and export pipelines (`src/export/pdfBinary.ts`, `src/export/interactiveHtmlExporter.ts`). Living document.

## 1. Motivation & Reference Study

To elevate **Brick Instruction Works** to official publication-caliber quality across both compact family builds and massive collector builds, we analyzed two official LEGO instruction manuals spanning different scales and eras:

- **LEGO Creator 3-in-1 Record Player with Flowers (#31172, 2025)** — 366 pieces, 108 pages, 100 steps (modern 2025 visual language: bottom progress bar, inline cream callout boxes, forked orthogonal leaders, 1:1 coaxial gear-on-axle position callouts, ghost submodel previews, attachment starbursts, play-feature demo pages, and relative-scale column BOM).
- **LEGO Star Wars UCS Millennium Falcon (#75192)** — 7,541 pieces, 468 pages, 1,379 steps (large-scale collector/technical craft: neutral light-gray print-friendly canvas, Build Roadmap spread, inline bag opener cards with loose oversized parts, contrast-adaptive green arrows on red bricks, squared `[N]` liftarm vs. circled `(N)` axle badges, zero-part hinge-folding steps, regional cropped close-up views, chiral mirrored callout pairing, and 10-column variable-width BOM).

Every mechanism below is implemented using **pure physical, geometric, and perceptual principles** with zero model-specific heuristics.

---

## 2. Architecture & Modules

### 2.1 Contrast-Adaptive Placement Arrows & Through-Hole Guides ([`src/engine/placementArrows.ts`](../src/engine/placementArrows.ts))
- **`resolveContrastArrowColor(baseArrowHex, targetRgb, neighborRgbs?)`**: Evaluates redmean perceptual RGB distance between the active arrow color (default crimson `#dc2626`) and the moved brick / touching neighbor colors. When distance `< 115` (e.g., red arrow on red or orange brick), automatically switches to high-contrast green (`#16a34a`), or blue (`#2563eb`) if the user's base arrow color is already green.
- **Through-Hole Alignment Guide Segments**: `computePlacementArrowSegments` accepts an optional `throughGuideTo` endpoint and emits thin `isGuideLine: true` pass-through guide segments rendered in WebGL (`src/studioRuntime.ts`) and Interactive 3D HTML (`src/export/interactiveHtmlExporter.ts`).

### 2.2 Luminance-Aware Light Edge Lines on Dark Parts ([`src/renderer/brickGeometry.ts`](../src/renderer/brickGeometry.ts), [`src/studioRuntime.ts`](../src/studioRuntime.ts))
- Computes perceived luminance (`0.299R + 0.587G + 0.114B`) for every part color (standard LDraw palette and direct RGB colors).
- Dark parts (`baseLuma < 52` in standard mode, `< 56` in stark-outline mode) automatically receive crisp light-gray/silver edge lines (`#cbd5e1` / `[204, 212, 222]`) so black and dark-tone bricks remain cleanly readable in Steps, PLI, and BOM renders.

### 2.3 Unified `1:1` Ruler Cards, Length Badges & Equal-Scale PLI Parts ([`src/engine/lengthBadges.ts`](../src/engine/lengthBadges.ts))
- **`classifyPartLengthBadge`**: Distinguishes **circled `(N)`** badges for axles and bars (including fractional lengths like `3.2`) from **squared `[N]`** badges for Technic liftarms, beams, and perforated Technic bricks/plates. Inside the step PLI box, only the compact `(N)` / `[N]` badge is shown next to the quantity — never a shrunken fake-scale `1:1` bar.
- **Unified `1:1` Ruler Card (`collectStep1to1RulerRows`, `computeRulerCardLayout`, `build1to1RulerCardSvg`, `draw1to1RulerCardCanvas`)**: All `1:1` actual-size displays — single or multi-part axles/bars/liftarms/Technic bricks, **coaxial assembly-position callouts** (deduplicated against matching PLI axles and rendered as horizontal stop-depth rows), and **1:1 minifigure reference cards** — share one unified Ruler Card visual system (`calloutBg`/`calloutBorder`, shared `theme.accent` `1:1` / `≈1:1` honesty pill via `format1to1RulerHeader` & `draw1to1RulerCardPillCanvas`, and exact physical `pxPerMm = pxPerInch / 25.4` calibration across Live DOM, PDF, and Interactive 3D HTML).
- **Equal-Scale `1:1` PLI Parts (`computePliEqualScaleSizes`)**: Each PLI thumbnail records its exact WebGL orthographic half-extent (`orthoHalfH` in LDU via `getPliThumbExtentLdu`) so all parts within a step's PLI render at the exact same `px / LDU` scale relative to each other across Live DOM, PDF, and Interactive 3D HTML.

### 2.4 Callout Routing, Chiral Pairing, Starbursts & Articulation ([`src/engine/calloutCraft.ts`](../src/engine/calloutCraft.ts))
- **`routeOrthogonalLeaders`**: Routes clean L-shaped (single target) and shared-trunk multi-forked orthogonal leader lines (2+ targets) with crisp arrowheads in both SVG and Canvas 2D.
- **`detectMirroredSubassemblyPairs`**: Uses centered quantized 3D reflection signatures across X/Z mirror planes (while rejecting rigid Y-rotational duplicates) to pair chiral left/right subassemblies.
- **Ghost Submodel Preview (`shouldShowGhostSubmodelPreview`)**, **Attachment Starburst (`computeAttachmentStarburstPlacement` / `buildAttachmentStarburstSvg` / `drawAttachmentStarburstCanvas`)** — optional via `ThemeStyleOptions.showAttachmentStarburst` (off by default) and anchored directly to the projected 2D bounds of the newly added submodel/parts across Live DOM (including live 3D rotation) and PDF export — and **Curved Yellow Articulation Arrows (`buildCurvedMotionArrowSvg`, `drawCurvedMotionArrowCanvas`, `detectNonOrthogonalArticulationAngle`)**.

### 2.5 Build Roadmap, Inline Bag Openers & Bottom-Edge Progress Bar ([`src/engine/buildRoadmap.ts`](../src/engine/buildRoadmap.ts))
- **`computeBuildRoadmapPages`**: Paginates multi-stage builds into 2-column × 3-row cumulative stage progression pages (up to 6 stages per page).
- **`classifyLooseUnbaggedParts`**: Identifies oversized unbagged parts (`maxDimLdu >= 240`) for inline bag opener callouts.
- **Bottom-Edge Build Progress Bar** (`resolvePageProgressBar`, `computeProgressBarSegmentRender`, `computeAbsoluteStepProgressFraction`, `buildProgressBarHtml`, `drawProgressBarCanvas`): Anchors the first step page/spread to `0` (all the way to the left, even when multiple steps share the first page) and advances monotonically across the model's absolute steps (`1..N` across all chapters, submodels, minifigures, and bags) to `1` on the final step page/spread without finishing early or restarting when printed step labels reset. Controlled via `ThemeStyleOptions.showProgressBar` and `ThemeStyleOptions.progressBarSpan` through a unified 3-option single-choice selector (`Single Page` (`'page'`), `Two Page` (`'spread'`), and `None` (`showProgressBar: false`)) in both the Style Popover (`.progress-bar-span-btn`) and Page Setup modal (`.progress-bar-span-setup-btn`). In `'spread'` mode for booklet printing, facing even/odd step pages render flush-to-spine `'left'` `[0..0.5]` and `'right'` `[0.5..1.0]` halves with a shared spread fraction, and solo step pages facing non-step pages fall back cleanly to `'full'`. Renders identically in Live DOM and PDF Canvas.

### 2.6 Technical Gray Theme Preset ([`src/themes/customThemes.ts`](../src/themes/customThemes.ts))
- Adds built-in theme `gray` (**Technical Gray**): neutral print-friendly `#e3e4e5` canvas, sky-blue PLI boxes (`#cbe2f6`, `#1e293b` border), warm cream callout boxes (`#fff5cc`), and dark charcoal typography.

### 2.7 Regional Cropped Close-Up Framing ([`src/engine/stepCamera.ts`](../src/engine/stepCamera.ts))
- Adds `'regional'` framing mode to `computeStepCameraFraming`, focusing tightly on the active build region with surrounding context and emitting normalized `locator` coordinates (`{ cxNorm, czNorm, radiusNorm }`) for miniature locator insets on large models.

### 2.8 Relative-Scale & Variable-Width Masonry BOM ([`src/engine/partsList.ts`](../src/engine/partsList.ts))
- **`computeRelativeBomScales`**: Derives consistent sub-linear physical thumbnail scale factors across a Parts List so small studs/pins scale naturally relative to long beams and large plates.
- **`packVariableWidthBomColumns`**: Packs color-grouped items into variable-width vertical masonry columns matched to each column's widest part.

### 2.9 Searchable PDF Part Metadata & Interactive HTML Part Finder ([`src/export/pdfBinary.ts`](../src/export/pdfBinary.ts), [`src/export/interactiveHtmlExporter.ts`](../src/export/interactiveHtmlExporter.ts))
- **PDF Export**: `buildPdfBinary` embeds invisible `3 Tr` Helvetica text streams (`searchableText`) containing each page's step numbers and LDraw part IDs, enabling native `Ctrl+F` part lookup in any PDF viewer with zero visual clutter.
- **Interactive 3D HTML Export**: Adds a live **Find Part** filter (`#bomFindInput`) and direct `→ Step N` jump buttons on the Parts List page, plus per-segment contrast-adaptive WebGL placement arrow colors.

### 2.10 Pass 2 End-to-End Wiring & New Craft Features
- **Live DOM & PDF Parity**: Wired orthogonal/forked inline callout leader overlays, automatic `1:1` coaxial assembly-position callouts, attachment starbursts, hinge articulation curved yellow arrows, regional close-up framing (`Regional Crop` in `FOCUS_MODE_OPTIONS`) with miniature full-model locator inset, loose-part bag opener callouts, and `1:1` orthographic silhouettes + circled/squared length badges in both Live DOM and PDF export (plus BOM length badges).
- **Relative-Scale Step PLI & Confusable Dark-Color Differentiation**: Scales step PLI thumbnails proportionally to each part's physical LDU span and automatically displays high-contrast color-code swatch pills (`detectConfusablePliColors`) whenever a step's PLI contains perceptually close dark colors (redmean distance `< 38`).
- **LEGO-Style Step Divider Lines (`stepBorderStyle: 'lines' | 'boxes' | 'none'`)**: Default `'lines'` across all themes with column-first ordering and orientation-based guillotine line priority (`computePageDividerLines()`), exposed via synchronized `Lines` / `Boxes` / `None` controls in both Style and Page Setup across Live DOM, Page Setup previews, and PDF export (see [`PAGE_LAYOUT_GROUPS_DESIGN.md`](./PAGE_LAYOUT_GROUPS_DESIGN.md)).
- **Inline Horizontal Numbered Sub-Step Strips & Radial Symmetry Compression** ([`src/engine/substepStrips.ts`](../src/engine/substepStrips.ts)): Pure planners for consolidated-PLI horizontal `1 2 3 4` strips and radial symmetric ring completion.
- **General Vertical Exploded-Stack Columns & Precision Dual Alignment Lines**: `detectVerticalStackColumn` for 2–4 layer vertical sub-stacks and `computePrecisionAlignmentLines` for razor-thin dual projection lines on compact lateral multi-contact brackets (wired in WebGL).
- **Calm 2025 Celebration Finale**: Soft radial starburst + 5 hollow outline stars behind the full completed 3D model hero (which already includes all placed minifigures in 3D) on Build Complete across Live DOM, PDF, and Interactive HTML exports.


### 2.11 Pass 3 Full Pipeline Parity (Live DOM ↔ PDF ↔ Interactive 3D HTML)
- **PDF Export Parity**: PDF export (`renderPageToJpegBytes`) draws attachment starbursts (`drawAttachmentStarburstCanvas`), orthogonal/forked inline callout leaders (`drawOrthogonalLeadersCanvas`), `1:1` coaxial assembly-position callouts (`drawCoaxialPositionCalloutCanvas`), hinge articulation curved yellow arrows (`drawCurvedMotionArrowCanvas`), confusable dark-color PLI swatch dots (`detectConfusablePliColors`), and BOM circled/squared length badges + physical relative part scaling.
- **Interactive 3D HTML Parity**: Added a live bottom-edge build progress bar (`#viewerProgressBar`) tracking viewer progress and circled/squared length badges on step PLI chips.
- **Parts List Setup Controls**: Exposed **Relative Part Scale** (`#bomRelativeScale`) and **Length Badges (N) / [N]** (`#bomShowLengthBadges`) in `#bomSetupModal`, persisted on `BomConfig` and verified in desktop + mobile Playwright UI audits.

### 2.12 Pass 4 Automated Geometric Craft & Variable-Width BOM Columns
- **Variable-Width BOM Columns**: Wired `variableWidthColumns` directly inside `packBomGridPages` / `resolveBomGridPlan` (`src/engine/partsList.ts`) so columns containing narrow 1×1 studs/pins compress naturally while columns containing wide beams/plates expand across both Live DOM and PDF export; exposed **Variable-Width Columns** (`#bomVariableWidthColumns`) in `#bomSetupModal`.
- **Automatic Through-Hole Alignment Guides**: Added pure geometric `detectThroughHoleGuideTarget` in `src/engine/placementArrows.ts` and wired it into `findClearOffset` so lateral pins/axles penetrating host beams automatically emit pass-through alignment guide lines in WebGL and Interactive 3D HTML.
- **Chiral Mirrored Subassembly Badges & Radial Completion Starbursts**: Wired `detectMirroredSubassemblyPairs` (cached via `getMirroredSubassemblyMap`) to display `⇄ Mirror L/R` pills on mirrored submodel intros (Live DOM + PDF), wired `shouldShowGhostSubmodelPreview` on inline callouts, and wired `detectRadialSymmetricCompletion` to trigger soft completion starbursts on rotationally symmetric ring steps (Live DOM + PDF).
- **Vertical Exploded-Stack Auto-Spacing**: Wired `detectVerticalStackColumn` into `getBaseDefaultPartOffsets` as a clean geometric fallback for 2–4 layer vertical sub-stacks.

### 2.13 True Physical-Scale Proportional Inline PLI ([`src/engine/pliProportional.ts`](../src/engine/pliProportional.ts))
- **Exact Orthographic Projected Thumbnails**: `getPliThumbInfo` renders each part into a tight-fit, aspect-matched WebGL canvas at the canonical PLI angle (`az=32°`, `el=22°`) via `computePliThumbCanvasSpec`, recording the exact orthographic frustum extents `(projW, projH)` in LDU (`frustumW / frustumH === canvasW / canvasH`).
- **Shared Physical Scale (`px / LDU`)**: `computeProportionalPliLayout` renders every piece in a step's inline parts list at a single shared physical scale (consistent across steps at nominal `PLI_NOMINAL_REF_LDU = 48`), uniformly scaling down only when an oversized piece exceeds slot bounds and applying a gentle minimum legibility floor only for tiny parts paired with extreme giant pieces.
- **Default ON + Multi-Surface Parity**: Enabled by default (`proportionalPli: true` in `ThemeStyleOptions`) with a **Proportional Parts List** toggle (`#toggleProportionalPli`) in Style options, with full parity across Live DOM preview, PDF export, Print CSS, and Interactive 3D HTML export.
- **Technic Plate Steeper Elevation (`el=44°`)**: Flat Technic plates with top-face through-holes (e.g. `32001` 2×6, `3709b` 2×4, `3738` 2×8, `4263`/`4262`/`4442`/`2719` 1×N, `6543`/`6631`) resolve to a steeper thumbnail elevation (`PLI_TECHNIC_PLATE_THUMB_EL = 44°` via `resolvePartThumbCamera`) while preserving azimuth and exact physical `px / LDU` scale across step PLIs, Parts Lists (BOM), Interactive 3D HTML exports, PDF exports, Print CSS, and Bricks Library previews. Physically, at `el=22°` the 4 LDU front stud row projects `4 / tan(22°) ≈ 9.9 LDU` rearward and occludes the centerline holes, whereas at `el=44°` stud occlusion drops to `4.1 LDU` so all holes remain open and unmistakable — matching official LEGO manuals (e.g. `75192` Millennium Falcon `6564023` p. 29 Step 26 PLI and p. 492 Parts List).


