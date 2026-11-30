# Play Features Page Design

## Overview

The **Play Features** page (placed immediately before **Build Complete** when enabled in Page Setup) demonstrates how a finished model moves, opens, separates, spins, or interfaces with external models — inspired by official LEGO manuals (e.g., `#31172` Creator Record Player, `#92176` Saturn V, `#10278` Modular Police Station).

All detection and layout rules are **strictly physical and geometric** with zero model- or theme-specific heuristics.

---

## Core Design Principles

1. **Show actual 3D motion, not static alternate angles**: Detachable sections lift off along their separation normal, hinged/articulated assemblies show real 3D pivot/arc motion cues, and rotating mechanisms display spin arcs aligned to their true 3D axle/turntable axis.
2. **3D-anchored vector arrows**: Motion arrows are defined in 3D world space (`anchor`, `axis`, `tangent`, `spanLdu`) just outside the moving assembly and projected through the snapshot's camera `mvp` matrix into crisp 2D official LEGO yellow-with-charcoal-outline vectors (`#facc15` fill, `#0f172a` outline) across Live DOM (SVG) and PDF Export (Canvas 2D).
3. **First-class inter-model / external interfaces (`couple`)**: Real-world play features frequently involve connecting or interacting with a second model or environment (e.g., coupling two vehicles via magnets/buffers/hitches, docking onto a track/rail/baseplate interface, or joining modular buildings via exterior Technic pin holes). The engine detects unoccupied exterior mechanical connectors physically and reserves a `companionParts` / `externalInterface` hook so Phase 2 can attach a companion/reference model directly onto any panel.
4. **Wordless-first & minimal chrome**: Clean open spread composition (subtle divider tint rather than heavy bordered cards) where the 3D pose + 3D-anchored motion arrows communicate the action without prose; captions are concise and hidden automatically in Wordless Mode.
5. **Multi-surface parity**: Live DOM preview, PDF export, Print CSS, and Interactive 3D HTML export share the same panel planner, pose transforms, and arrow projection geometry.

---

## Architecture (4 Layers)

### Layer 1 — Pure Kinematic & Geometric Feature Detector (`src/engine/playFeatures.ts`)
- **`hinge` (Articulated / Hinged Motion)**:
  - Reuses exact `hingePose` metadata from `hingedAssembly.ts` when available, or clusters non-orthogonal-rotation / hinge / clip / door / hatch / lid / wing / arm parts spatially.
  - Derives 3D `anchor`, hinge `axis`, motion `tangent`, and an unoccluded camera `(az, el)` viewing the motion plane clearly (not edge-on).
- **`rotate` (Spinning & Rolling)**:
  - Clusters rotating elements (wheels, tires, gears, turntables, propellers, rotors, axles, pulleys, steering).
  - Derives the 3D spin axis from the part's 3×3 rotation matrix `m` (or principal bounding axis) and selects a 3/4 camera ~40° off the spin axis so the circular arc reads cleanly in perspective.
- **`detach` (Detachable / Lift-Off Modules)**:
  - Identifies modular sub-sections (`submodel` / `isSectionModule` chapters with `partIds`) and selects the cleanest liftable section (highest average `Y` when bounding boxes are available).
  - Applies a non-destructive vertical `+Y` `poseTransform` (`offset: [0, liftLdu, 0]`, scaled to section/model height) and places a 3D-anchored double-headed separation arrow right in the gap between the base and lifted module.
- **`couple` (External Coupling / Inter-Model Interface)**:
  - Physically detects unoccupied mechanical connectors sitting on the model's outer X/Z perimeter faces:
    - Couplers, magnets, buffers, towballs, hitches, hooks, OR
    - Exterior Technic pin/axle connector bricks whose outward face is unobstructed by any other part of the model.
  - Computes the outward face normal (`±X` or `±Z`), 3D anchor just outside the connector, a 3/4 camera facing that side, an `externalInterface` descriptor (`connectorKind`, `anchor`, `outwardNormal`, `partIds`, optional `companionModelRef`), and a 3D-anchored bidirectional mating arrow.
  - Supports an optional `companionParts` array on any `PlayFeaturePanel` so a second model or ghosted mating assembly can be rendered alongside the primary model.
- **`view` (Display Showcase Fallback)**:
  - Guarantees at least 2 balanced multi-angle showcase views when a model has fewer than 2 detected physical features.

### Layer 2 — Rigid-Body Pose Deltas & 3D-to-2D Arrow Projection (`src/engine/playFeatures.ts`)
- `applyPlayFeaturePoseToParts(parts, panel)`: Non-destructively clones and transforms matching `partIds` using `panel.poseTransform` (translation or Rodrigues rotation around a 3D pivot+axis, transforming both top-level parts and nested `children`) and merges `panel.companionParts` when present.
- `projectPlayFeatureArrow2D(arrow3d, mvp, offX, offY, viewW, viewH)`: Projects the 3D arrow path (straight double-headed shaft for `detach`/`couple`, curved arc for `hinge`, 250° circular spin arc for `rotate`) through the snapshot's `mvp` matrix into viewport coordinates, ensuring a minimum legible screen span and clamping inside panel bounds.
- `buildProjectedPlayFeatureArrowSvg` (Live DOM) & `drawProjectedPlayFeatureArrowCanvas` (PDF Export): Pixel-identical official LEGO bold yellow-with-dark-outline vector rendering, with automatic fallback to corner glyphs when `mvp` or `arrow3d` is unavailable.
- `computePlayFeatureGridLayout(panelCount, isLandscape)`: Clean spread grid rects for 1–4 panels (including 1 hero top + 2 bottom panels for 3-panel portrait spreads and 2×2 for 4 panels).

### Layer 3 — Author-Editable Persistence & Compact Popover (Phase 2)
- Optional `playFeaturesMeta` in project state (persisted in IndexedDB & `.biw` files), defaulting to `Auto`.
- Clicking a panel in `page` mode opens a minimal inline popover to change action kind (`Hinge` / `Rotate` / `Detach` / `Couple` / `View`), drag a single **Motion / Separation** slider, orbit/zoom the panel camera, pick moving parts, or attach a companion model (`.ldr`/`.mpd`/`.io`/`.biw` or duplicate/mirrored copy of the current model for coupling demos).

### Layer 4 — Interactive 3D HTML Export Parity (Phase 3)
- Export panel specs (`partIds`, `poseTransform`, `camera`, optional `companionParts`) into the Interactive 3D HTML viewer so readers can click each play feature to animate the mechanism live in WebGL.

---

## Implementation Status

- **Phase 1 (Implemented)**: Kinematic & geometric feature detection (`hinge`, `rotate`, `detach`, `couple`, `view`), non-destructive rigid-body pose deltas (including nested `children` and `companionParts` support), `mvp`-projected 3D-anchored vector arrows, and clean spread layouts across Live DOM (`src/runtime/pageRenderer.ts`) and PDF Export (`src/runtime/pdfExporter.ts`).
- **Phase 2 (Planned)**: `playFeaturesMeta` persistence, compact per-panel authoring popover, and companion/second-model attachment for inter-model coupling/track/docking scenes.
- **Phase 3 (Planned)**: Live animated play-feature toggles in Interactive 3D HTML export (`src/runtime/eventWiring.ts`).
