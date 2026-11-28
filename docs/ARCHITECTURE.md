# Brick Instruction Creator — Architecture & Design Specification

## 1. Vision & Core Invariants

Brick Instruction Creator is a pure client-side TypeScript web application that transforms BrickLink Studio (`.io`) and LDraw (`.ldr` / `.mpd`) models into polished, publication-ready LEGO instruction manuals automatically—while giving builders complete non-destructive control over every visual and structural detail afterward.

### Core Design Invariants
1. **Zero Cascading Layout Corruption**: All visual, camera, callout, and presentation overrides bind to stable **semantic IDs** (`StepId`, `SubassemblyId`, `PartSignature`), never to page indices. Editing a piece or step on page 2 re-flows locally via constraint-based auto-packing and respects optional **Page Break** boundaries without scrambling pages 3–199.
2. **Zero Floating Pieces**: Every generated step is backed by a verified physical attachment in the hybrid connectivity graph (studs, anti-studs, bars/rods, clips, Technic pins/axles, hinges, plus geometric contact tolerance). Multi-directional (SNOT) and cantilevered sections are automatically extracted into **subassembly callouts** built in their own natural orientation before attaching as rigid units. Physically separate components (e.g., minifigures, accessories) become independent build chapters; truly unattached parts are surfaced in an inspector warning panel.
3. **Optimal Automatic Camera & Rotations**: A global dynamic programming (Viterbi) optimizer selects discrete canonical isometric viewpoints (4 yaw 3/4 angles × top/bottom flip) across the entire step sequence, balancing new-part visibility/occlusion against rotation transition penalties and automatically placing rotation indicator icons whenever the viewpoint changes.
4. **Opinionated Defaults, Infinite Customization**: A 3-tier cascading styling system (**Theme Presets → Global Design Tokens → Per-Page/Per-Step Local Overrides**) produces official-quality manuals out of the box while enabling deep personalization of backgrounds, typography, step numbers, rotation icons, highlight outlines, fade-outs, placement arrows, piece previews (PLI), Bill of Materials (BOM), cover/back pages, and multi-step page layouts.
5. **Neocities-Ready Static Deployment**: 100% client-side SPA with relative asset paths (`base: './'`), Neocities Supporter hosted-asset limits (`<= 100 MB` per hosted file, `<= 50 GB` total site size; applies only to hosted `dist/` files, not user-imported or exported files), and Neocities-allowed static file extensions (`.html`, `.js`, `.css`, `.json`, `.txt`, `.svg`, `.png`, `.woff2`, `.bin`).

---

## 2. System Architecture

```mermaid
flowchart LR
    Input[".io / .ldr / .mpd\nImport Dialog"] --> Parser["LDraw & Studio Parser\n+ Smart Diff Engine"]
    Parts["Layered Parts Provider\n(Embedded -> Local ZIP -> IDB\n-> Static JSON Shards -> CDN)"] --> Parser
    Parts --> Conn["Hybrid Connectivity Graph\n(Snap Primitives + 3D Contact)"]
    Parser --> Conn
    Conn --> StepGen["Multi-Directional Step Generator\n(SNOT, Repeated Subassemblies,\nPacing Presets, Zero-Float)"]
    StepGen --> CamOpt["Viterbi Camera & Rotation\nOptimizer (8 Canonical Views)"]
    CamOpt --> Layout["Reactive Flow Layout Engine\n(Semantic Overrides + Pin Breaks)"]
    Layout --> Renderer["Custom WebGL1 Brick Renderer\n(PBR/Flat Shading, Edge & Conditional Lines,\nDecals, Highlights, Fades, Arrows)"]
    Renderer --> UI["Studio Workspace\n(Responsive Desktop & Mobile Stage)"]
    Renderer --> Export["Exporters\n(Streaming PDF 1.4, Interactive 3D HTML,\nBrickLink/Rebrickable BOM, .biw + IDB)"]
```

### Tech Stack
- **Frontend**: TypeScript (`strict: true`, zero `@ts-nocheck`) + Vite + Tailwind CSS v4 + modular imperative DOM Studio runtime (`src/studioRuntime.ts` orchestrating focused modules under `src/runtime/`: `catalog.ts`, `dom.ts`, `math3d.ts`, `webglEngine.ts`, `meshBuilder.ts`, `canvasDrawHelpers.ts`, `renderCache.ts`, `modelParser.ts`, `stageZoomPan.ts`, `stageGestures.ts`, `pageRenderer.ts`, `canvasInteractions.ts`, `contextCards.ts`, `menuAndOverview.ts`, `libraryAndStorage.ts`, `pdfExporter.ts`, `eventWiring.ts`) backed by pure engine modules (`src/engine/`, `src/cover/`, `src/themes/`, `src/export/`, `src/storage/`)
- **3D Rendering**: Custom WebGL1 engine (`WebGLBrickEngine` and `StudioPhotoRenderer`) with orthographic technical camera, PBR & flat shading, crisp LDraw edge/conditional lines, luminance-aware dark-brick outlines, embedded PNG decals, highlight outlines, previous-step fades, and offscreen canvas LRU caching
- **Archive & Export**: `jszip` & `@zip.js/zip.js` (`.io` archive + local `complete.zip` parsing), zero-dependency streaming PDF 1.4 binary generator (`src/export/pdfBinary.ts` with `/Info` metadata, `/Outlines` bookmarks, clickable `/URI` links, and invisible searchable text), self-contained offline Interactive 3D HTML viewer (`src/export/interactiveHtmlExporter.ts`), and calculated-step/submodel LDraw (`.mpd`) & BrickLink Studio (`.io`) exporter (`src/export/ldrawStudioExporter.ts`)
- **Persistence**: IndexedDB for session autosave, custom uploaded fonts, and LDraw part geometry/texture caches + portable `.biw` project and `.biwtheme` custom theme files

---

## 3. Core Data Model

### 3.1 Canonical Model (Immutable Source of Truth)
- `CanonicalModel`: Holds parsed `PartInstance[]`, `ExplicitSubmodel[]`, embedded custom LDraw `.dat` definitions, and metadata (title, author, source format).
- `PartInstance`:
  - `id`: Stable unique ID
  - `signature`: Spatial + partId + color hash (`${partId}:${color}:${quantizedPos}:${quantizedRot}`) used by **Smart Re-Import Diffing** to match unchanged bricks across Studio edits
  - `partId`: Normalized LDraw part identifier (e.g., `3001`, `3023`, `48729b`, `30374`)
  - `colorId`: LDraw color code (mapped to official RGB, finish, transparency)
  - `position`: `[x, y, z]` in LDraw Units (LDU; 1 stud = 20 LDU, 1 plate = 8 LDU, 1 brick = 24 LDU)
  - `rotation`: 3×3 rotation matrix (row-major)
  - `submodelPath`: Optional explicit submodel provenance
  - `originalStepIndex`: Optional pre-existing step index from `.io`/`.mpd`

### 3.2 Hybrid Connectivity Graph
- **Snap Connectors** (`SnapPoint`): Extracted from part definitions & LDraw primitives (`stud`, `anti_stud`, `bar`, `clip`, `pin`, `pin_hole`, `axle`, `axle_hole`, `hinge`, `ball`, `socket`, `side_stud`).
- **Connection Edge** (`ConnectionEdge`):
  - `a`, `b`: `PartInstance.id`
  - `type`: `'stud' | 'bar_clip' | 'technic' | 'hinge' | 'snot' | 'proximity'`
  - `strength`: Numeric mechanical strength weight
  - `direction`: World-space attachment normal vector (used for SNOT detection & exploded insertion arrows)
  - `toleranceGap`: Distance in LDU (flags loose Studio gaps within tolerance)
- **Connected Components**: Partitioned into build **Chapters** (sorted smallest accessory/minifigure first, largest main model last, or user-reordered). Singleton unattached parts are checked against the model's reference ground plane (anchored to connected parts, with a `10` LDU / 1.25-plate tolerance for baseplates and flanged train wheels): standalone props resting on the ground are accepted cleanly, while unattached parts elevated above the ground generate non-blocking **Floating Part Warnings**.

### 3.3 Instruction Plan & Semantic Overrides
- `InstructionPlan`:
  - `chapters: BuildChapter[]`
  - `subassemblies: Record<SubassemblyId, SubassemblyNode>` — each stores its `buildOrientation` (canonical upright frame), `attachOrientation`, `repeatCount` (e.g., `2x`, `4x` for identical subassemblies), `attachTargetStepId`, and internal `steps: StepNode[]`.
  - `steps: Record<StepId, StepNode>` — each step owns `partIds`, `attachedSubassemblyIds`, computed `cameraView: CanonicalViewId`, `rotationFromPrevious`, and `calloutPlacement`.
- `StepOverride` (keyed by `StepId`, **never** page number):
  - `cameraViewOverride?: CanonicalViewId`
  - `customCameraAngles?: { azimuth: number; elevation: number }`
  - `layoutScale?: number`
  - `pinPageBreakBefore?: boolean`
  - `pageLayoutOverride?: PageLayoutTemplate` (`'1-up' | '2-up' | '3-up' | '4-up'`)
  - `presentationTransforms?: Record<PartIdOrSubassemblyId, PresentationTransform>`
    - `offset: [number, number, number]` (visual exploded offset in LDU)
    - `hingePivot?: [number, number, number]`
    - `hingeAxis?: [number, number, number]`
    - `hingeAngleDeg?: number` (temporary articulated pose for clarity)
    - `showArrow?: boolean`

---

## 4. Algorithms

### 4.1 Multi-Directional Step & Subassembly Generator
1. **Connectivity Construction**: Spatial hash broad-phase (`40 LDU` cells) + typed connector matching (stud↔anti-stud, bar↔clip, pin↔hole, axle↔axle-hole, hinge↔hinge) + geometric AABB/OBB contact fallback within configurable Studio tolerance (`2.5 LDU`).
2. **Component & Grounding Analysis**: Connected components become Chapters. Within each chapter, determine the base plane (lowest Y in LDraw Y-down or canonical Y-up coordinates) and build outward.
3. **SNOT & Cantilever Subassembly Extraction**:
   - Identify clusters of parts whose local "up" normal differs from global up (`|dot(localUp, globalUp)| < 0.7`) OR cantilevered clusters connected to the main body by a single cut-edge/hinge/clip/bar articulation.
   - Canonicalize each cluster into its own local upright `buildOrientation`.
   - Compute a structural isomorphism hash (`partId + color + relative transform`) across extracted clusters to collapse identical subassemblies (e.g., symmetric left/right wings, 4 wheels, 2 engine pods) into a single `SubassemblyNode` with `repeatCount = N`.
4. **Zero-Floating Topological Pacing**:
   - Maintain a frontier of parts physically connected to already-placed parts (plus grounded base parts at step 1).
   - Score candidates by height layer, same-part/color affinity, bilateral symmetry pairs, and mechanical support.
   - Group candidates into steps according to the active **Pacing Preset**:
     - **Kids / Beginner**: 1–3 pieces/step, max 2 unique part types
     - **Standard Official LEGO**: 3–6 pieces/step, symmetric pairs grouped, max 4 unique part types
     - **Adult / Compact**: 6–12 pieces/step, full-layer grouping
   - **Visibility Guard**: If newly grouped parts span opposing sides of the model such that no single canonical viewpoint sees ≥ 70% of new attachment points clearly, automatically split the step so every placement remains unobstructed.

### 4.2 Global Viterbi Camera & Rotation Optimizer
- **8 Canonical Viewpoints**:
  - Top 3/4 views: `FRONT_RIGHT (45°, 30°)`, `BACK_RIGHT (135°, 30°)`, `BACK_LEFT (225°, 30°)`, `FRONT_LEFT (315°, 30°)`
  - Underside flip views: `BOTTOM_FRONT_RIGHT (45°, -30°)`, `BOTTOM_BACK_RIGHT (135°, -30°)`, `BOTTOM_BACK_LEFT (225°, -30°)`, `BOTTOM_FRONT_LEFT (315°, -30°)`
- **Visibility Score** $V(t, v)$: For step $t$ and viewpoint $v$, evaluate projected visibility of each newly added part's centroid, bounding-box faces, and attachment normal against previously placed parts via analytical ray-box occlusion checks + normal alignment bonus.
- **Transition Cost** $T(u \to v)$:
  - Same view ($u = v$): `0`
  - 90° horizontal yaw turn: `0.68`
  - 180° horizontal turn: `0.95`
  - Flip top ↔ bottom: `1.35`
- **Visibility Deadband & Dynamic Programming (`src/engine/stepCamera.ts`, `src/engine/cameraOptimizer.ts`)**: Solve
  $$\text{DP}[t][v] = \min_{u} \left( \text{DP}[t-1][u] + T(u \to v) \right) + P(V(t, v))$$
  where the piecewise visibility penalty $P(V)$ has a zero-cost readability deadband ($P(V) = 0$ whenever $V \ge 0.72$), preventing needless turns whenever the active angle already sees the step clearly, avoiding 1-step ping-pongs, and allowing underside flips only for strictly close underside attachments (`gap ≤ 32` LDU) hidden from top views (respecting any user `cameraViewOverride` as hard constraints). Default `auto` step framing (`computeStepCameraFraming`) keeps the full built model steadily centered on normal and subdivided builds (`fullRadius ≤ 340` LDU) and only applies a gentle, context-preserving zoom assist for tiny details on very large un-subdivided builds. Whenever $v_t \neq v_{t-1}$, automatically attach a `RotationCue` (`yaw90CW`, `yaw90CCW`, `yaw180`, `flipVertical`) rendered as an official-style rotation icon on the step.
- **Visibility-Aware Minifigure Placement Camera (`src/engine/minifigCamera.ts`)**: When placing a completed minifigure onto an already-built model (in standard builds, modular `Connect & Finish` chapters, or numbered build bags), evaluate exact orthographic ray-AABB occlusion across role-weighted minifigure body samples (head/torso/legs prioritized over accessories) with broad-phase depth and screen-box culling against all previously placed bricks. Distinguish solid opaque bricks (`1.0` occlusion) from transparent glass/windshields (`0.45` occlusion), include a foreground silhouette halo clearance check so figures never awkwardly peek from behind a model corner, stay at the active camera whenever unobstructed (and break ties among unobstructed rotated views using `worldForward` and minimal rotation continuity), and fall back to elevated (`52°`), low eye-level (`14°`), or cardinal (`0°/90°/180°/270°`) viewpoints for open-top cabs, roof overhangs, and covered alcoves. Synchronize the paired pre-placement pose step, attached-minifigure PLI thumbnail, and step rotation cue badges (both live UI and PDF export) with the selected placement camera.

### 4.3 Reactive Flow Layout Engine & Smart Re-Import Diff
- **Constraint Auto-Packing**: Steps flow into pages based on active theme default layout (`1-up`, `2-up`, `3-up`, `4-up`) plus step complexity heuristics (steps with large subassembly callouts or >6 unique PLI items automatically promote to a larger slot).
- **Per-Step Page Breaks (`src/engine/pageBreaks.ts`)**: Page breaks bind strictly to individual semantic `StepId`s (never page indices) and live in the **Step** bottom sheet's **Layout** sub-tab (`#stepPageBreakBtn`), paired with an integrated `?` help trigger that opens a viewport-aware floating explanation tooltip (`#pageBreakHelpTooltip`) on hover, keyboard focus, or click/tap. A conditional `Clear All` action (`#stepClearAllPageBreaksBtn`) appears alongside the toggle whenever other steps have active breaks. Continuation pages of multi-page sequential minifigure steps never duplicate page-break badges, toggles, or counts. Edits before a pinned step absorb into pages within that section only, leaving all pages after the break completely untouched.
- **Pages & Steps Scroll Jump Arrows (`src/engine/scrollJump.ts`)**: When the **Pages & Steps** list overflows its viewport, floating jump-to-top (`#btnOverviewJumpTop`) and jump-to-bottom (`#btnOverviewJumpBottom`) arrow pills appear independently based on scroll position—jump-to-top appears whenever not at the top (e.g., at the bottom or mid-list), jump-to-bottom appears whenever not at the bottom (e.g., at the top or mid-list), and neither appears when the list fits without overflow.
- **Page Navigation Controls (`src/engine/pageNavigation.ts`)**: The floating bottom Page & Zoom pill provides First (`#firstPage`), Previous (`#prevPage`), clickable Pages & Steps overview (`#btnPageOverview`), Next (`#nextPage`), and Last (`#lastPage`) controls, keeping First/Previous disabled on the first page and Next/Last disabled on the last page (and all four disabled on single-page manuals).
- **Smart Re-Import Diff**: When re-importing a modified `.io`/`.ldr` file:
  1. Match incoming `PartInstance` records against existing parts by exact `signature`, then nearest-neighbor `(partId, colorId)` within `2 LDU`.
  2. Keep matched parts in their assigned `StepId`s (preserving all camera, highlight, layout, pin, and presentation overrides!).
  3. Remove deleted parts cleanly (collapsing empty steps only if desired).
  4. Insert newly added parts into the earliest physically connected step (or create a localized new step right where they connect) without touching downstream steps.

### 4.4 Canonical Physical Page Layout & Unified Print Typography (`src/engine/pageTypography.ts`)
- **Resolution-Independent Print Stage**: Every physical paper format (`US Letter`, `A4`, `Booklet Square`, `Custom`) renders internally in `#pageFrame` at canonical physical coordinates (`96 CSS px = 1 inch`, e.g., `1056 × 816 px` for US Letter Landscape, capped at `1600 px` max edge for poster-sized custom sheets) and scales to fit any mobile, tablet, or desktop viewport via a single combined GPU transform (`fitScale × state.zoom`).
- **Unified Print Point Scale**: Both the live DOM renderer (`renderAll`) and the PDF/Canvas exporter (`renderPageToJpegBytes`) derive all margins, headers, footers, step numbers, PLI badges, and Parts List (BOM) captions from the same physical point scale (`computePageTypography`, anchored to the 8.5 in Letter short side—e.g. `8.5 pt` footers, `14 pt` Parts List titles, `9.5 pt` BOM quantities, `7 pt` BOM part names, `21 pt` step numbers, `23 pt` cover titles).
- **Protected BOM Thumbnail Framing**: Because BOM cells are laid out in canonical print coordinates with full-bleed `object-contain` thumbnail containers (`160 × 160` renders) above compact print-sized labels, every piece thumbnail retains ~70%+ of its cell height regardless of viewport width or orientation—eliminating text crowding and tiny thumbnails on narrow mobile screens.

---

## 5. 3-Tier Customization System

1. **Tier 1 — Opinionated Theme Presets**:
   - `Classic LEGO Blue`: Crisp sky-blue gradient page canvas, bright white PLI boxes with subtle drop shadows, bold geometric step numbers, vivid cyan/yellow highlight outlines.
   - `Modern Clean White`: Warm gallery-white pages, light cool-slate PLI cards, ultra-clean dark charcoal typography, subtle blue/orange highlights.
   - `Dark Collector (18+)`: Deep matte obsidian-charcoal pages (like LEGO Icons/UCS manuals), warm metallic-gold accents, bright crisp rim highlights on new bricks.
   - `Technical Blueprint`: Prussian architectural blueprint background with fine drafting frame, crisp white technical lines, monospace dimension metadata.
2. **Tier 2 — Global Design Tokens**:
   - Page size (`Letter`, `A4`, `Square`), orientation (`Landscape`, `Portrait`), default steps-per-page (`Auto`, `1-up`, `2-up`, `3-up`, `4-up`)
   - Background style (solid color, linear gradient, subtle paper/dot texture, or custom uploaded image)
   - Typography (font family, step number scale & color, page number placement)
   - 3D Visuals: Highlight outline color & thickness for new parts, fade-out intensity & desaturation for previous-step parts, placement arrows toggle, rotation indicator style
   - PLI & BOM: PLI box position/background/border radius, BOM sort order (`Color → Part`, `Quantity`, `Part ID`) and columns
   - Cover & Back Pages: Title, subtitle, builder/author name, piece count badge, custom logo/image, hero 3D render angle, back-page completion summary
3. **Tier 3 — Local Page & Step Overrides**:
   - Per-step camera viewpoint, exploded visual offset (`X/Y/Z`), hinge pose angle, placement arrow toggle, submodel build-vs-attach toggle
   - Per-step `Pin Page Break` & `Page Layout Template` override (`1-up`–`4-up`)

---

## 6. Layered Neocities-Safe Parts Provider

To satisfy both zero-setup usability and Neocities Supporter static hosting rules (no `.dat`/`.zip` files in `dist/`, every hosted `dist/` file `<= 100 MB` and total site `<= 50 GB`, relative paths; does not apply to user-imported or exported files):
1. **Layer 1 (In-Model Custom Parts)**: Subfiles and custom parts embedded inside `.io` or `.mpd` files.
2. **Layer 2 (User Local Library)**: Optional user-imported `complete.zip` or `.dat` files stored in browser IndexedDB.
3. **Layer 3 (IndexedDB Persistent Cache)**: Previously resolved LDraw geometry and snap metadata.
4. **Layer 4 (Self-Hosted Static JSON Shards)**: Sharded `/assets/ldraw-shards/shard-*.json` bundles (each `< 2 MB`, indexed by `manifest.json`) containing normalized geometry + snap points.
5. **Layer 5 (Built-in Procedural & Parametric Part Synthesizer + CDN Fallback)**: Built-in accurate parametric geometry + typed snap points for common bricks, plates, tiles, slopes, wedges, bars/rods, clips, hinges, Technic beams/pins, wheels, and minifigures—plus on-demand fetch fallback from a CORS-friendly official LDraw mirror for any exotic part ID.

---

## 7. Export Pipelines

- **PDF Export (`jspdf`)**: Renders crisp vector backgrounds, borders, PLI cards, step numbers, rotation SVGs, cover/back typography, and BOM tables combined with high-DPI WebGL 3D renders for every step and part preview.
- **Interactive HTML Viewer Export**: Generates a single self-contained `.html` file embedding the rendered manual data, step-by-step interactive viewer, parts checklists, BOM, and an interactive canvas/3D step inspector so builders can follow instructions on any phone, tablet, or desktop browser.
- **Project File (`.biw`) & Custom Theme (`.biwtheme`) + IndexedDB Autosave**: Full lossless serialization of `CanonicalModel`, `InstructionPlan`, `ThemeSettings`, `StepOverrides`, and `Cover/Back` metadata, plus shareable custom theme exports.
