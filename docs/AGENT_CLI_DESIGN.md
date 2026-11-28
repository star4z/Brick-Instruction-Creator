# Agent CLI (`biw`) — Architecture & Feature Design Specification

## 1. Vision, Goals & Non-Goals

**Brick Instruction Works** (`biw`) is designed to be operated not only interactively in the browser, but also programmatically by AI agents, scripts, and CI pipelines. This document specifies the architecture, command taxonomy, file format contracts, visual inspection loop, and session daemon for the **`biw`** CLI.

### Core Design Invariants
1. **100% Studio Parity (Multi-Surface Parity)**: Every import, step-generation pass, layout rebuild, WebGL page render, PDF export, Interactive 3D HTML export, and LDraw/Studio CAD export produces identical results to the live web app (`src/studioRuntime.ts`).
2. **Bidirectional CAD Interoperability**: Agents can both *ingest* BrickLink Studio (`.io`) and LDraw (`.ldr`/`.mpd`) models and *export* calculated steps and submodel hierarchies back out to `.mpd`/`.ldr` and `.io` via `src/export/ldrawStudioExporter.ts`.
3. **Hybrid Two-Lane Performance**: Pure JSON inspection, validation, schema introspection, and `.biw` → `.mpd`/`.io` export run directly in Node.js with zero browser startup (~30–100 ms); WebGL rendering, model import, PDF, and Interactive HTML run via a warm headless Chromium worker (Playwright + SwiftShader).
4. **Single-Command Ergonomics + Stateful Sessions**: Supports both a one-shot **`biw build`** command (model + optional theme, or `.biw` project → any output format) and a warm **session daemon** (`biw session *`) for multi-turn agent editing and visual inspection loops.
5. **Agent-First Machine Contracts**: Strict JSON output envelope (`--json`, auto-JSON when `stdout` is not a TTY), diagnostic logs strictly on `stderr`, deterministic exit codes, actionable error hints, `--dry-run` / `--diff` previews, and self-describing JSON Schemas (`biw schema`).
6. **Zero Static-Hosting Contamination**: CLI code (`src/cli/`, `bin/biw`) stays strictly out of the Vite/Neocities `dist/` frontend bundle (`scripts/check-neocities.mjs` invariants preserved).

### Non-Goals
- Duplicating the WebGL1 renderer or Studio step generator in a separate Node-only engine.
- Replacing the interactive web Studio UI; the CLI is a headless automation surface backed by the same runtime and pure engine modules.

---

## 2. Hybrid Execution Architecture

```mermaid
flowchart TB
    Agent["AI Agent / Script / CI"] --> CLI["biw CLI (bin/biw -> src/cli/index.ts)\nArg Parser + Schema Registry + Output Envelope"]
    CLI --> Router{"Lane Router"}

    Router -->|"Lane 1: Pure Node Fast Path\n(~30-100ms, no Chromium)"| NodeLane["Pure TS Modules\n- src/storage/fileFormats.ts (.biw v4 / .biwtheme)\n- src/export/ldrawStudioExporter.ts (.mpd / .io)\n- src/engine/stepNumbering.ts (#absNum)\n- src/engine/manualPreflight.ts (preflight)\n- Pure JSON inspect & override edits"]

    Router -->|"Lane 2: Warm Headless Worker\n(100% Studio & WebGL Parity)"| Daemon{"Active Session Daemon?\n(Unix socket / NDJSON-RPC)"}
    Daemon -->|"Yes (warm)"| Worker["Headless Chromium (Playwright + SwiftShader)\nLoopback Static Server (127.0.0.1)\nwindow.__BIW_AGENT__ Bridge (src/studioRuntime.ts)"]
    Daemon -->|"No (one-shot)"| Ephemeral["Ephemeral Worker Spawn\n(same Chromium + __BIW_AGENT__ bridge)"]
    Ephemeral --> Worker
```

### Capability-to-Lane Matrix

| Operation | Execution Lane | Typical Latency | Notes |
|---|---|---|---|
| `biw schema`, `biw version`, `biw doctor` | Lane 1 (Pure Node) | < 50 ms | `doctor` optionally probes Chromium/WebGL |
| `biw inspect`, `chapters`, `steps`, `parts`, `pages` (on `.biw`) | Lane 1 (Pure Node) | 30–100 ms | Reads `.biw` v4 JSON via `parseStudioProjectJson` |
| `biw export ldraw`, `biw export io` (from `.biw`) | Lane 1 (Pure Node) | 50–250 ms | Runs `buildLDrawMpd` / `buildStudioIoArchive` (`jszip`) |
| `biw build <project.biw> -o out.mpd\|out.io` | Lane 1 (Pure Node) | 50–250 ms | Zero Chromium startup when no WebGL output is requested |
| `biw export theme` (from `.biw`) | Lane 1 (Pure Node) | < 50 ms | Extracts embedded `customTheme` + `customFonts` |
| Pure metadata/override edits (`cover`, `back`, `step camera`, `step break`, `style`) on `.biw` | Lane 1 (Pure Node) | 40–120 ms | Writes updated `.biw` atomically; layout rebuilds on next Lane 2 open/render |
| `biw import`, `biw reimport`, `biw analyze-subdivision` | Lane 2 (Chromium) | 1.5–5 s (cold) / 0.3–1.5 s (warm) | Full Studio parser, connectivity graph, subdivision, step generator |
| `biw build <model.io\|ldr\|mpd> ... -o out.pdf\|html\|mpd\|io\|biw` | Lane 2 (Chromium) | 2–10 s | Single pass for import + layout + all requested outputs |
| `biw render` (PNG / JPEG page, step, cover, complete) | Lane 2 (Chromium) | 0.2–0.8 s / page (warm) | Real WebGL1 render matching Live DOM & PDF |
| `biw export pdf`, `biw export html` | Lane 2 (Chromium) | 1–8 s | Exact parity with Studio `buildPdfBinaryChunks` & `generateInteractiveHtmlDocument` |
| `biw diagnostics` (full layout + missing shapes + floating) | Lane 1 (basic) / Lane 2 (full) | 50 ms / 0.5 s | Lane 1 checks preflight + stored warnings; `--full` runs live layout fit |

---

## 3. Single-Command One-Shot Mode (`biw build`)

For stateless agent tool calls, shell pipelines, and CI, **`biw build`** collapses import, optional theme/layout application, step generation, and multi-format export into a **single command**.

### Synopsis
```bash
# Input A: CAD model (.io / .ldr / .mpd) + optional theme -> one or more outputs
biw build <model.io|ldr|mpd> \
  [--theme <themeId|custom.biwtheme>] \
  [--mode auto|preserve_submodels|preserve_steps] \
  [--pacing kids|standard|adult] \
  [--subdivision auto|none|longitudinal_halves|structural_modules|horizontal_floors|numbered_bags|spatial_sectors|baseplates] \
  [--paper screen|letter|a4|square|custom] \
  [--orientation landscape|portrait] \
  [--density compact|balanced|spacious] \
  [--wordless on|off] \
  [--fetch-missing auto|never] \
  [--title <string>] [--author <string>] \
  -o <output_path> [-o <output_path> ...] \
  [--format pdf|html|mpd|ldr|io|biw|png] \
  [--out-dir <dir> --formats pdf,html,io,mpd,biw] \
  [--dpi 150|180|300] \
  [--strict-preflight]

# Input B: Existing project (.biw) + optional theme/layout overrides -> one or more outputs
biw build <project.biw> \
  [--theme <themeId|custom.biwtheme>] \
  [--paper ...] [--orientation ...] [--wordless on|off] \
  -o <output_path> [-o <output_path> ...]
```

### Key Semantics
- **Input Auto-Detection**: Inspects extension and header — `.biw` loads directly as a project (preserving all existing steps, overrides, inserts, and cover metadata); `.io`, `.ldr`, and `.mpd` run the full import and step-generation pipeline.
- **Theme Application**: `--theme` accepts either a built-in theme ID (`blue`, `white`, `dark`, `blueprint`, `tech-gray`, etc.) or a path to a `.biwtheme` file (applying both theme tokens and any embedded custom WOFF2/TTF fonts).
- **Format Inference & Multi-Output Single Pass**: Output format is inferred from each `-o` file extension (`.pdf`, `.html`, `.mpd`, `.ldr`, `.io`, `.biw`, `.png`), overridable via `--format`. Passing multiple `-o` flags (or `--out-dir <dir> --formats pdf,html,io`) runs import/step-generation/layout **once** and writes all requested artifacts atomically.
- **Automatic Fast-Path Selection**: `biw build project.biw -o stepped.io -o stepped.mpd` runs 100% on **Lane 1 (Pure Node)** with zero Chromium startup.
- **Preflight Gate**: Returns `warnings` from `runManualPreflight()` in the JSON envelope; `--strict-preflight` exits with code `5` if any `warn`-level finding (floating parts, tight paper fit) is present.

### One-Shot Examples
```bash
# 1. Model + custom theme -> print-ready PDF
biw build spaceship.io --theme collector.biwtheme --paper letter --orientation landscape -o spaceship.pdf

# 2. Model -> PDF + Interactive 3D HTML + stepped Studio .io in one pass
biw build rover.ldr --theme dark -o out/rover.pdf -o out/rover.html -o out/rover_stepped.io

# 3. Existing .biw project -> calculated-step LDraw .mpd (Pure Node, <150ms)
biw build rover.biw -o rover_steps.mpd

# 4. Existing .biw project -> re-themed Interactive 3D HTML
biw build rover.biw --theme technical-gray.biwtheme -o rover_gray.html
```

---

## 4. Addressing & Identifiers (Semantic Stability)

All commands address manual entities by **stable semantic identifiers** rather than fragile page numbers (per [`ARCHITECTURE.md`](./ARCHITECTURE.md) and [`ABSOLUTE_STEP_NUMBERING_DESIGN.md`](./ABSOLUTE_STEP_NUMBERING_DESIGN.md)):

| Target | Syntax | Examples | Notes |
|---|---|---|---|
| **Project / Session** | `<file.biw>` or `--session <id>` / `$BIW_SESSION` | `car.biw`, `--session work` | Explicit file path or active warm session |
| **Single Step** | `<stepId>` or `#<absNum>` | `main_s4`, `#12` | Never uses ambiguous per-chapter printed `num` alone |
| **Step Range** | `#<lo>..#<hi>` or `chapter:<chapterId>` | `#4..#9`, `chapter:sub_wheel` | Inclusive absolute step range (`assignAbsoluteStepNumbers`) |
| **Page** | `cover`, `complete`, `back`, `bom`, `bom:<n>`, `p:<pageNum>`, `step:#<absNum>`, `all` | `cover`, `p:3`, `step:#12`, `all` | `step:#<absNum>` resolves to the page containing that step |
| **Part** | `<partInstanceId>` or `<partId>@<colorId>` | `imp_42`, `3001@4` | Supports filtering and targeted overrides |

---

## 5. Complete Command Taxonomy

### 5.1 One-Shot Build
- `biw build <model|project.biw> [options] -o <out>...` — Unified single-command pipeline (see Section 3).

### 5.2 Discovery & Diagnostics Meta
- `biw schema [command]` — Emits JSON Schema (Draft 2020-12) describing all commands, flags, argument types, and response envelopes so agents can self-discover capabilities without parsing `--help` text.
- `biw version` — Prints CLI version, supported `.biw` schema version (`4`), and package metadata.
- `biw doctor` — Verifies Node.js version, built `dist/` bundle availability, Chromium/SwiftShader WebGL1 launchability, and bundled parts catalog integrity.

### 5.3 Session / Daemon Lifecycle
- `biw session start [file.biw|model.io|ldr|mpd] [--name <id>] [--ttl <seconds>] [--auto-save]` — Starts a warm background worker keeping the model, WebGL context, and parts cache in memory.
- `biw session status [--session <id>]` — Returns loaded project title, dirty state, undo/redo depth, uptime, and memory usage.
- `biw session list` — Lists all active local sessions.
- `biw session save [out.biw] [--session <id>]` — Writes the in-memory project to disk atomically and clears the dirty flag.
- `biw session stop [--session <id> | --all]` — Gracefully shuts down the Chromium worker and removes its socket.
- `biw undo` / `biw redo` — Steps backward or forward through the session's Studio undo/redo stack.

### 5.4 Import & Generation
- `biw import <model.io|ldr|mpd> -o <out.biw>` — Imports a CAD model, runs connectivity + step generation + Viterbi camera optimization, and writes a portable `.biw` v4 project.
- `biw analyze-subdivision <model.io|ldr|mpd>` — Runs `subdivisionAnalyzer` and returns `SubdivisionAssessment` + ranked `SubdivisionProposal[]` (useful for agents choosing an optimal `--subdivision` strategy before importing).
- `biw reimport <model.io|ldr|mpd> --into <project.biw> [-o <out.biw>]` — Runs Smart Re-Import Diff (`reimportDiff`), preserving semantic step overrides, cameras, and page breaks for unchanged parts.

### 5.5 Read-Only Inspection & Diagnostics
- `biw inspect <project.biw>` — High-level summary: title, total parts count, chapter count, step count, page count, active theme, paper format/orientation, wordless mode, and warning counts.
- `biw chapters list <project.biw>` — Lists chapters (`id`, `name`, `kind`, `repeatCount`, `stepRange`, `partCount`).
- `biw steps list <project.biw> [--chapter <id>] [--range #a..#b]` — Lists steps with `id`, `num` (printed), `absNum` (absolute), `chapterId`, `partCount`, `camera` (`az`, `el`, `side`, `corner`), `rotationCue`, `attachedSubmodel`, and active overrides.
- `biw steps get <project.biw> <stepRef>` — Full step payload including every placed part instance, offsets, arrows, and inserts.
- `biw pages list <project.biw>` — Lists paginated manual pages (`pageNum`, `kind`, `stepIds`, `absStepRange`, `layout`).
- `biw parts list <project.biw> [--step <stepRef>] [--color <id>] [--grouped]` — Lists parts in the model or a specific step (using `parts` terminology per [`TERMINOLOGY.md`](./TERMINOLOGY.md)).
- `biw diagnostics <project.biw> [--full]` — Reports missing part shapes, disconnected/floating parts, color issues, page-size fit warnings (`analyzePageSizeFit`), and `runManualPreflight()` findings.

### 5.6 Editing & Mutation (All Support `--dry-run` and `--diff`)
- `biw step camera <stepRef|range> [--az <deg>] [--el <deg>] [--zoom <scale>] [--view <CanonicalViewId>] [--reset]`
- `biw step break <stepRef> --pin | --unpin` / `biw step break --clear-all`
- `biw step split <stepRef> --parts <partIds...>` / `biw step merge <stepRef>`
- `biw step move-parts --from <stepRef> --to <stepRef> --parts <partIds...>`
- `biw step offset <stepRef> --part <partId> --xyz <x,y,z> [--tilt <deg>] [--arrow on|off] [--reset]`
- `biw step note <stepRef> --add <text> [--corner tl|tr|bl|br]` / `--clear`
- `biw layout set [--paper screen|letter|a4|square|custom] [--custom-size <WxH>] [--unit in|cm] [--orientation landscape|portrait] [--density compact|balanced|spacious] [--steps-per-page auto|1|2|3|4] [--borders lines|boxes|none] [--page-numbers right|outside]`
- `biw layout group add|update|remove` — Manages `StepLayoutGroup` ranges using `#a..#b` absolute step numbers.
- `biw style set [--theme <id|file.biwtheme>] [--wordless on|off] [--arrows on|off] [--arrow-style flat|3d] [--highlight-new on|off] [--fade-prev on|off] [--rot-cues on|off] [--size-guides on|off] [--minifig-style exploded|sequential|classic]`
- `biw cover set [--title ...] [--subtitle ...] [--author ...] [--set-number ...] [--hero-az <deg>] [--hero-el <deg>] [--hero-zoom <n>] [--enabled on|off]`
- `biw back set [--headline ...] [--footer ...] [--enabled on|off]`
- `biw batch <ops.json|->` — Executes an ordered array of mutations atomically in a single load/rebuild/save cycle, returning a unified JSON diff.

### 5.7 Visual Inspection (Multimodal Agent Loop)
```bash
biw render <project.biw> \
  --target <cover|complete|back|p:3|step:#12|p:1..5|all> \
  -o <file.png|out_dir/> \
  [--width <px>] [--scale <1|2>] [--format png|jpeg] [--manifest]
```
- Renders exact Studio pages/steps via headless WebGL1 and writes PNG/JPEG image files to disk.
- Always returns structured metadata in JSON stdout (and optionally writes `manifest.json` with `--manifest`): rendered file paths, pixel dimensions, page number, contained `stepIds` / `absNums`, active camera `(az, el)`, rotation cues, and any page-fit or floating warnings.
- Enables a closed-loop multimodal workflow: `inspect` → `render` → agent inspects PNG → `step camera` / `step offset` / `layout set` → re-`render` → `export pdf`.

### 5.8 Dedicated Exports
- `biw export ldraw <project.biw> -o <out.mpd|out.ldr> [--include-embedded-parts on|off] [--include-rotstep on|off]`
- `biw export io <project.biw> -o <out.io> [--include-embedded-parts on|off] [--include-rotstep on|off]`
- `biw export pdf <project.biw> -o <manual.pdf> [--dpi 150|180|300] [--skip-preflight]`
- `biw export html <project.biw> -o <manual.html>`
- `biw export theme <project.biw> -o <custom.biwtheme>`

---

## 6. File Formats Reference (All Inputs & Outputs)

### 6.1 Summary Matrix

| Extension | Direction | Container / Encoding | MIME Type | Execution Lane | Authoritative Source |
|---|---|---|---|---|---|
| **`.io`** | Input & Output | ZIP archive (`model.ldr`, `model2.ldr`, optional custom `.dat`s/textures) | `application/octet-stream` | Input: Lane 2 / Output: Lane 1 | `src/studioRuntime.ts` (`extractIoArchive`), `src/export/ldrawStudioExporter.ts` (`buildStudioIoArchive`) |
| **`.mpd`** | Input & Output | UTF-8 LDraw Multi-Part Document text (`0 FILE` / `0 STEP` / `0 NOFILE`) | `application/octet-stream` / `text/plain` | Input: Lane 2 / Output: Lane 1 | `src/studioRuntime.ts` (`parseImportedModel`), `src/export/ldrawStudioExporter.ts` (`buildLDrawMpd`) |
| **`.ldr`** | Input & Output | UTF-8 LDraw Model text (single file or MPD) | `text/plain` | Input: Lane 2 / Output: Lane 1 | `src/engine/ldrawParser.ts`, `src/export/ldrawStudioExporter.ts` |
| **`.biw`** | Input & Output | UTF-8 JSON (`format: "brick-instruction-works-project"`, `version: 4`) | `application/octet-stream` | Lane 1 (read/write) & Lane 2 (hydrate) | `src/storage/fileFormats.ts`, `src/studioRuntime.ts` (`buildBiwProjectPayload`) |
| **`.biwtheme`** | Input & Output | UTF-8 JSON (`brick-instruction-works-theme` or `brick-instruction-works-themes`) | `application/octet-stream` | Lane 1 & Lane 2 | `src/storage/fileFormats.ts`, `src/themes/customThemes.ts` |
| **`.pdf`** | Output | Streaming PDF 1.4 binary (`/Info`, `/Outlines`, `/URI`, searchable text) | `application/pdf` | Lane 2 | `src/export/pdfBinary.ts` (`buildPdfBinaryChunks`) |
| **`.html`** | Output | Self-contained offline HTML5 + embedded WebGL1 meshes & PNG decals | `text/html; charset=utf-8` | Lane 2 | `src/export/interactiveHtmlExporter.ts` (`generateInteractiveHtmlDocument`) |
| **`.png` / `.jpeg`** | Output | Raster image (+ optional JSON render manifest) | `image/png` / `image/jpeg` | Lane 2 | `biw render` via `window.__BIW_AGENT__.renderTarget()` |

---

### 6.2 BrickLink Studio Archive (`.io`) — Input & Output

- **Container**: Standard DEFLATE ZIP archive (read via `@zip.js/zip.js` / `jszip`; written via `jszip`).
- **On Import**:
  - Reads `model.ldr` (standard LDraw color IDs + step indices) paired 1-to-1 with `model2.ldr` (exact `.dat` subfiles, `0 IsSubModel True` submodel boundaries, `0 IsAssembly` pre-assembled minifigure groups, `0 BL_Item_No` aliases, and `PE_TEX_PATH`/`PE_TEX_INFO` embedded PNG decals).
  - Embedded custom `.dat` definitions and textures are extracted into `embeddedDatRaw` and `textureStore` so the project remains portable.
- **On Export (`buildStudioIoArchive` in `src/export/ldrawStudioExporter.ts`)**:
  - Packages `model.ldr` (standards-compliant LDraw MPD) and `model2.ldr` (Studio MPD with `0 IsSubModel True` injected into every calculated submodel `0 FILE` block so BrickLink Studio natively recognizes the generated submodel tree and step list).
  - Appends referenced embedded custom `.dat` definitions (and their transitive subfile dependencies) as `0 FILE <part>.dat` blocks.

---

### 6.3 LDraw Multi-Part Document & Model (`.mpd` / `.ldr`) — Input & Output

- **Coordinate System & Units**:
  - LDraw uses **Y-down** right-handed LDraw Units (**LDU**): `1 stud = 20 LDU`, `1 plate = 8 LDU`, `1 brick = 24 LDU`.
  - Internally, Studio converts LDraw Y-down ↔ canonical Y-up via the self-inverse diagonal matrix $S = \operatorname{diag}(1, -1, -1)$:
    $$p_{\text{ldraw}} = (x, -y, -z), \qquad R_{\text{ldraw}} = S R_{\text{canon}} S = \begin{bmatrix} m_0 & -m_1 & -m_2 \\ -m_3 & m_4 & m_5 \\ -m_6 & m_7 & m_8 \end{bmatrix}$$
- **Calculated-Step & Submodel Structure (`buildLDrawMpd`)**:
  - Root `0 FILE <model_slug>.ldr` contains headers (`0 <Title>`, `0 Name:`, `0 Author: Brick Instruction Works`, `0 !LDRAW_ORG Unofficial_Model`), sequential main-build steps separated by `0 STEP`, and `0 NOFILE`.
  - Submodel chapters (`kind: 'submodel'`) emit reusable `0 FILE <submodel_slug>.ldr` blocks with internal `0 STEP` markers.
  - Repeated subassemblies (`repeatCount > 1`) are matched via proper rigid-body alignment ($R = R_w R_c^T$, $\det(R) > 0.5$, position tolerance $\le 0.75$ LDU) so **one** canonical `0 FILE` definition is referenced $N$ times via `1 16 tx ty tz r0..r8 <submodel>.ldr`. Non-rigid/mirrored instances fall back to a dedicated subfile preserving submodel grouping.
  - Standalone minifigure chapters emit as their own submodels; `isMinifigPoseStep` and `placedInMain` build steps are skipped in the root to prevent duplicate parts; fused assemblies (`part.children`) un-fuse back to native `.dat` leaf placements.
  - Optional `0 ROTSTEP <x> <y> <z> ABS` directives can be emitted per step from each step's optimized camera (`--include-rotstep on`).
- **Round-Trip Invariant**: Exporting any `.biw` project to `.mpd` or `.io` and re-importing with `--mode preserve_steps` preserves total part count, part positions/rotations within `1e-4 LDU`, LDraw color IDs, submodel count, and step count.

---

### 6.4 Brick Instruction Works Project (`.biw`) — Input & Output

- **Format Header**: JSON object validated and prototype-pollution-sanitized by `parseStudioProjectJson()` in `src/storage/fileFormats.ts`:
  ```json
  {
    "format": "brick-instruction-works-project",
    "version": 4,
    "title": "Model Title",
    "chapters": [ /* Build chapters & calculated steps */ ],
    "overrides": { /* Keyed by stepId: camera, zoom, page break, partOffsets */ },
    "stepInserts": { /* Keyed by stepId: custom text/image callout notes */ },
    "dividerAfter": { /* Keyed by pageId: custom divider pages */ },
    "coverMeta": { /* Front cover title, subtitle, author, hero camera */ },
    "completeMeta": { /* Build Complete page metadata */ },
    "backMeta": { /* Back cover metadata */ },
    "bomConfig": { /* Printed Parts List layout, columns, fields, sort */ },
    "themeId": "blue",
    "customTheme": { /* Optional embedded custom theme definition */ },
    "customFonts": [ /* Optional embedded base64 WOFF2/TTF fonts */ ],
    "embeddedDatRaw": { /* Portable embedded custom .dat files */ },
    "embeddedTextures": [ /* Portable embedded PNG decals */ ],
    "paperFormat": "screen",
    "orientation": "landscape",
    "density": "balanced",
    "layoutConfig": { /* Smart Auto or custom grid spec */ },
    "layoutGroups": [ /* Step Range Groups using absolute #absNum */ ],
    "wordlessMode": true
  }
  ```
- **Extension Preservation**: Always served/saved with MIME `application/octet-stream` (`CUSTOM_FILE_MIME_TYPE`) so browsers (especially Safari/iOS) never append `.json`.
- **Portability**: Self-contained — embeds all custom `.dat` geometry, composite part definitions, PNG decals, active custom theme, and referenced custom fonts (see [`CUSTOM_FILE_EXTENSIONS_DESIGN.md`](./CUSTOM_FILE_EXTENSIONS_DESIGN.md) and [`STARTUP_PORTABILITY_AND_ROUTING.md`](./STARTUP_PORTABILITY_AND_ROUTING.md)).

---

### 6.5 Brick Instruction Works Theme (`.biwtheme`) — Input & Output

- **Single Theme**: `{ "format": "brick-instruction-works-theme", "version": 1, "theme": { ... }, "customFonts": [ ... ] }`
- **Theme Pack**: `{ "format": "brick-instruction-works-themes", "version": 1, "themes": [ ... ], "customFonts": [ ... ] }`
- Stores visual palette tokens, typography (heading & body font roles), step display defaults (borders, arrows, highlights, fade-prev, rotation cues, 1:1 guides), Parts List styling, and embedded custom WOFF2/TTF fonts (see [`STYLE_DIALOG_THEMES_DESIGN.md`](./STYLE_DIALOG_THEMES_DESIGN.md) and [`THEME_FONTS_DESIGN.md`](./THEME_FONTS_DESIGN.md)).

---

### 6.6 Portable Document Format (`.pdf`) — Output

- Generated by the zero-dependency streaming PDF 1.4 binary writer in `src/export/pdfBinary.ts` (`buildPdfBinaryChunks`).
- Includes `/Info` document metadata (Title, Author, Creator), `/Outlines` chapter bookmarks, clickable `/URI` link annotations (e.g. cover QR / attribution link), an invisible Ctrl+F searchable text layer (step numbers, part IDs), and supersampled (~180 DPI default, configurable via `--dpi`) page renders matching canonical physical paper dimensions (`US Letter`, `A4`, `Square`, `Custom`).

---

### 6.7 Interactive 3D Instruction Viewer (`.html`) — Output

- Generated by `generateInteractiveHtmlDocument()` in `src/export/interactiveHtmlExporter.ts`.
- Single self-contained offline HTML5 file containing deduplicated base64-encoded WebGL1 part mesh buffers, embedded PNG decals, theme tokens & fonts, full step-by-step interactive 3D orbit/pan/zoom on every 3D page (including Cover & Build Complete), Part Finder, and a direct link back to the web Studio editor (see [`INTERACTIVE_HTML_EXPORT_DESIGN.md`](./INTERACTIVE_HTML_EXPORT_DESIGN.md)).

---

### 6.8 Visual Inspection Renders (`.png` / `.jpeg` + Manifest) — Output

- Emitted by `biw render` from the live Studio WebGL1 + canonical physical page canvas pipeline.
- Companion manifest (stdout JSON and optional `manifest.json`) records `{ target, filePath, widthPx, heightPx, pageNumber, kind, stepIds, absStepNums, camera: { az, el, zoom }, warnings }`.

---

## 7. Agent Ergonomics, Output Envelope & Exit Codes

### 7.1 Output Mode & Envelope
- **Auto-JSON**: Outputs compact single-line JSON whenever `stdout` is not a TTY or `--json` is passed; outputs concise human-readable summaries on an interactive TTY unless `--json` is specified.
- **Strict Stream Separation**: `stdout` carries **only** the structured result payload; progress logs, Chromium status, and warnings go strictly to `stderr`.
- **Standard JSON Envelope**:
  ```json
  {
    "ok": true,
    "command": "build",
    "version": "0.1.0",
    "lane": "browser",
    "durationMs": 2840,
    "data": { "outputs": [{ "format": "pdf", "path": "manual.pdf", "bytes": 1482910 }] },
    "warnings": [],
    "diff": null,
    "error": null
  }
  ```
- **Structured Errors** (when `ok: false`):
  ```json
  {
    "ok": false,
    "command": "step.camera",
    "version": "0.1.0",
    "lane": "node",
    "durationMs": 42,
    "data": null,
    "warnings": [],
    "error": {
      "code": "TARGET_NOT_FOUND",
      "message": "Step #99 does not exist (manual has 24 absolute steps).",
      "hint": "Run `biw steps list project.biw` to inspect valid step IDs and #absNum values.",
      "details": { "requested": "#99", "maxAbsNum": 24 }
    }
  }
  ```

### 7.2 Deterministic Exit Codes

| Code | Meaning | Typical Cause |
|---|---|---|
| `0` | Success | Command completed cleanly |
| `2` | Usage / Validation Error | Unknown flag, invalid enum, malformed JSON batch |
| `3` | File / Format Error | Missing input file, corrupt `.biw`/`.io`/`.ldr`, unsupported extension |
| `4` | Target Not Found | Unknown `stepId`, out-of-range `#absNum`, missing chapter/part |
| `5` | Preflight / Quality Gate | `--strict-preflight` triggered by floating parts or page-fit warnings |
| `6` | Browser / WebGL Runtime Error | Chromium missing, SwiftShader WebGL context lost, render timeout |
| `7` | Session / Daemon Error | Session not found, socket unreachable, stale lock |

---

## 8. Programmatic Browser Bridge (`window.__BIW_AGENT__`)

When the Studio web app boots with `?agent=1` inside the headless Chromium worker, `src/studioRuntime.ts` exposes a typed, versioned bridge on `window.__BIW_AGENT__` that delegates directly to existing internal functions without duplicating logic:

```ts
export interface BiwAgentBridge {
  readonly apiVersion: 1;
  importModel(input: {
    fileName: string;
    bytesBase64: string;
    mode?: 'auto' | 'preserve_submodels' | 'preserve_steps';
    pacing?: 'kids' | 'standard' | 'adult';
    subdivision?: string;
    fetchMissing?: 'auto' | 'never';
  }): Promise<{ summary: ProjectSummary; warnings: DiagnosticItem[] }>;
  loadProject(biwJson: Record<string, unknown>): Promise<{ summary: ProjectSummary }>;
  exportProject(): Promise<Record<string, unknown>>;
  applyTheme(themeIdOrPayload: string | Record<string, unknown>): Promise<void>;
  applyMutations(ops: ReadonlyArray<AgentMutationOp>): Promise<{ diff: MutationDiff }>;
  getDiagnostics(): Promise<{ issues: DiagnosticItem[]; preflight: PreflightFinding[] }>;
  renderTarget(opts: {
    target: string;
    width?: number;
    scale?: number;
    format?: 'png' | 'jpeg';
  }): Promise<Array<{ meta: RenderTargetMeta; bytesBase64: string }>>;
  exportPdf(opts?: { dpi?: number }): Promise<{ bytesBase64: string; pageCount: number }>;
  exportInteractiveHtml(): Promise<{ html: string }>;
  undo(): Promise<{ ok: boolean }>;
  redo(): Promise<{ ok: boolean }>;
}
```

### Headless Chromium Configuration
Reuses the exact SwiftShader WebGL1 flags already proven in `playwright.config.ts`:
- `--use-gl=angle`, `--use-angle=swiftshader`, `--enable-webgl`, `--ignore-gpu-blocklist`, `--disable-dev-shm-usage`
- Serves `dist/` over an ephemeral loopback HTTP server (`127.0.0.1:0`) with zero external network traffic unless `--fetch-missing auto` is explicitly enabled.

---

## 9. Session Daemon & Concurrency Design

- **Socket Location**: `$XDG_RUNTIME_DIR/biw/<name>.sock` (fallback `/tmp/biw-<uid>/<name>.sock`) with strict `0600` file permissions and companion `<name>.meta.json` (`pid`, `port`, `projectPath`, `startedAt`, `lastUsedAt`).
- **Protocol**: Line-delimited JSON-RPC 2.0 (NDJSON) over the Unix domain socket.
- **Idle TTL**: Defaults to 10 minutes (`--ttl 600`); resets on every request and shuts down Chromium cleanly when idle.
- **Concurrency**: Requests within a session serialize through a FIFO queue so WebGL renders and state mutations never race.
- **Crash Recovery**: Stale socket/PID files are detected via `process.kill(pid, 0)` and cleaned up automatically.

---

## 10. Security, Sandboxing & Static-Hosting Hygiene

- **Prototype-Pollution Safety**: All `.biw` and `.biwtheme` JSON inputs pass through `parseStudioProjectJson()` / key sanitization (`__proto__`, `constructor`, `prototype` stripped).
- **Atomic Writes**: All output files (`.biw`, `.pdf`, `.html`, `.mpd`, `.io`, `.png`) write to a sibling `.tmp.<pid>` file and rename atomically so interrupted commands never corrupt existing artifacts.
- **Loopback-Only Static Server**: Headless worker binds strictly to `127.0.0.1` on an ephemeral port and tears down on exit.
- **Neocities / Vite Bundle Isolation**: `src/cli/` is excluded from `vite.config.ts` frontend builds and `scripts/check-neocities.mjs` size/extension checks remain 100% green.

---

## 11. Phased Implementation Roadmap & Verification Strategy

1. **Phase 1 — Pure-Node Core (Lane 1)**:
   - CLI scaffolding (`bin/biw`, `src/cli/`), JSON output envelope, `biw schema`, `biw version`, `biw inspect`, `chapters/steps/parts/pages list`, `biw export ldraw`, `biw export io`, and Lane 1 `biw build <project.biw> -o out.mpd|out.io`.
   - Verification: Vitest unit tests covering `.biw` parsing, schema validation, round-trip `.biw` → `.mpd`/`.io`, and exit codes.
2. **Phase 2 — Headless Chromium Worker & `window.__BIW_AGENT__` (Lane 2)**:
   - Expose `window.__BIW_AGENT__` in `src/studioRuntime.ts` when `?agent=1`.
   - Implement `biw doctor`, `biw build` (full model + theme → PDF/HTML/MPD/IO/BIW/PNG), `biw import`, `biw render`, `biw export pdf`, and `biw export html`.
   - Verification: Integration tests running real `.ldr`/`.io` fixtures through SwiftShader Chromium and asserting valid PDF 1.4 headers, self-contained HTML, and non-blank PNG renders.
3. **Phase 3 — Full Mutation & Batch API**:
   - Implement `biw step *`, `biw layout *`, `biw style *`, `biw cover *`, `biw back *`, `biw reimport`, `biw analyze-subdivision`, and `biw batch` with `--dry-run` and `--diff`.
   - Verification: Unit + integration tests for dry-run diffs, atomic batch rollback on error, and override persistence across reimport.
4. **Phase 4 — Session Daemon & Agent E2E Suite**:
   - Implement `biw session start|status|list|save|stop`, `biw undo`/`redo`, idle TTL cleanup, and full multi-turn agent workflow E2E tests.
