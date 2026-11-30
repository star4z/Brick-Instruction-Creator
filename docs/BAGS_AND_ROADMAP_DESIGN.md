# Numbered Bags & Bag-Driven Build Roadmap Design

## Overview

Numbered bags let manual authors mark bag boundaries directly on individual steps in the **Step Editor → Layout** tab (alongside **Page Break**). Bag boundaries automatically start new pages, display official LEGO-style numbered polybag graphics at the start of each bag, and drive the **Build Roadmap** pages so each bag card shows the exact physical result of completing that bag.

## Data Model & Persistence

- **Per-step override**: `state.overrides[stepId].bagBreak?: boolean` marks that a new numbered bag begins at `stepId`.
- **Automatic persistence**: Stored inside `state.overrides`, so bag markers persist automatically across undo/redo, `.biw` project save/load, and session restore.
- **Implicit Bag 1**: When explicit `bagBreak` markers exist and the first step of the manual is unmarked, the first step implicitly starts **Bag 1** (so marking Step 8 splits the manual into Bag 1 = Steps 1–7 and Bag 2 = Steps 8–end). Marking Step 1 explicitly starts Bag 1 without creating an empty Bag 0.
- **Chapter fallback**: When no explicit `bagBreak` markers are set, models subdivided into `ch.kind === 'bag'` chapters automatically supply bag boundaries.
- **Pagination**: Any step that starts a numbered bag always begins on a fresh page (matching Page Break behavior).

## Geometric Bag Result Classification (`src/engine/bags.ts`)

Each bag's Build Roadmap card renders the appropriate physical result for that bag using pure coordinate-scope and world-space AABB connectivity (tolerance `4` LDU, no model-specific heuristics):

1. **Coordinate scope isolation**:
   - `submodel:*` chapters, standalone minifigure steps, and `main:*` chapters maintain separate component graphs so local submodel coordinates never collide with world-space main-model coordinates.
2. **Self-contained submodel (`mode: 'submodel'`)**:
   - When a bag's built parts do not physically touch any previously built assembly component in the same scope (or belong to a new submodel chapter / standalone minifigure), `prevParts` is `[]` and the roadmap renders only that bag's self-contained submodel.
3. **Addition to an existing model (`mode: 'addition'`)**:
   - When a bag's built parts physically touch one or more earlier assembly components in the same scope, `prevParts` contains the touched earlier component(s), `newParts` contains the bag's new parts, and the touched components merge with the bag's parts into the updated assembly. Untouched side-builds from other bags remain excluded until connected.
4. **Hinge poses**:
   - Any `hingePose.posedParts` applied within a bag update matching part IDs in place without duplicating geometry.

## Multi-Surface Rendering & Step Render Options

Across **Live DOM Preview** (`src/runtime/pageRenderer.ts`), **PDF Export** (`src/runtime/pdfExporter.ts`), **Print CSS**, and **Interactive 3D HTML Export** (`src/runtime/eventWiring.ts`):

- **Build Roadmap pages** render up to 6 bags per page (`computeBuildRoadmapPages`) with official numbered polybag icons (`buildNumberedBagSvg` / `drawNumberedBagCanvas`), clean wordless and titled headers, and `renderSnapshot(prevParts, newParts, ...)` using the manual's **Step Render options** (`stepLighting`, `unlit`, `highQualityStepRender`, `starkBlackOutlines`, `outlineLineWeight`, `highlightNew`, `highlightColor`, `highlightLineWeight`, `fadePrev`, `fadeOpacity`, `darkBackground`, and `accent`).
- **Step pages** display the compact numbered polybag graphic on the header of each bag-starting step.
- **Pages & Steps Overview** displays a compact `Bag N` pill on bag-starting step rows and labels the multi-step selection toggle **Select**.
