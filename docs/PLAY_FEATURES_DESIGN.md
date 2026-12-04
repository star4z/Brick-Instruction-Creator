# Play Features Page Design

## Overview

The **Play Features** page (placed immediately before **Build Complete** when enabled in Page Setup) demonstrates how a finished model moves, opens, separates, spins, or interfaces with external models — inspired by official LEGO manuals (e.g., `#31172` Creator Record Player, `#92176` Saturn V, `#10278` Modular Police Station).

All detection and layout rules are **strictly physical and geometric** with zero model- or theme-specific heuristics.

---

## Core Design Principles

1. **Show actual 3D motion, not static alternate angles**: Detachable sections lift off along their separation normal, hinged/articulated assemblies actually rotate to their raised/open pose, macro articulated joints bend one major half of the model, and rotating mechanisms display spin arcs aligned to their true 3D axle/turntable axis.
2. **Placement Arrow style parity**: Play Features motion arrows convert into native `PlacementArrowSpec` geometry (`buildPlayFeatureArrowSpec`) rendered through the exact same WebGL / Studio Photo / Interactive 3D arrow pipeline as step placement arrows—automatically respecting `arrowStyle` (`Flat 2D` vs `3D`), `arrowColor`, `arrowFallbackColor` contrast detection, `arrowOutlines`, `arrowLighting`, and `outlineLineWeight`.
3. **Geometric zoom framing**: Localized movable mechanisms (small part fraction and bounding span relative to the whole model, such as a roof-mounted hinged mechanism, opening hatch/door, or end coupler) automatically frame as a zoomed `closeup` with surrounding structural context (`focusBox`), while macro whole-model movements (such as an articulated joint turning half the model or a large removable roof) stay in `full`-model view.
4. **First-class inter-model / external interfaces (`couple`)**: Physically detects unoccupied mechanical connectors on the model's outer X/Z perimeter faces (couplers, magnets, buffers, towballs, hitches, hooks, or exterior Technic pin-hole bricks whose official LDraw local-Z hole axis opens unobstructed onto the exterior face) while excluding minifigure body parts and handheld accessories.
5. **Step Dividers & minimal chrome**: Uses the page's clean background with zero faded card fills and follows the manual's active **Step Dividers** setting (`Off`, `Lines`, or `Boxes`) consistently across Live DOM, PDF Export, and Print.
6. **Multi-surface parity & Interactive 3D animation**: Live DOM preview, PDF export, Print CSS, and Interactive 3D HTML export share the same panel planner, pose transforms, framing bounds, and arrow styles. In the Interactive 3D Viewer, each Play Features option becomes its own navigable step with live 60fps animation (`oscillate` or continuous `spin`, respecting `prefers-reduced-motion`) and a Play/Pause toggle.

---

## Architecture (4 Layers)

### Layer 1 — Pure Kinematic & Geometric Feature Detector (`src/engine/playFeatures.ts`)
- **Minifigure exclusion**: Excludes minifigure characters and handheld accessories (`isMinifig` from catalog category, step metadata, and standard LDraw minifig IDs) from mechanical feature detection so seated/standing figures never hijack hinge, joint, detach, or coupler panels.
- **`hinge` (Articulated / Hinged Motion)**:
  - Reuses world-space `hingePose` metadata from `hingedAssembly.ts` when available, or clusters non-orthogonal-rotation / mechanical hinge / clip / door / hatch / lid / wing parts spatially, strongly favoring exterior-accessible mechanisms over interior parts.
  - Extracts the true 3D hinge axis from non-orthogonal rotation matrices (`extractHingeAxisFromMatrix`), pivots where the moving assembly meets its base, rotates the assembly outward/upward into its actuated pose, and anchors a tight curved double-headed arc beside the motion path.
- **`rotate` (Articulated Joint / Spinning & Rolling)**:
  - Detects vertical-axis **macro articulated joints** (`detectMacroArticulationJoint`) on elongated models using robust core-body percentiles and upper-body split checks (keeping shared lower bogies stationary and ignoring nearby figures), bending one major half in `full`-model view with a bold overhead curved turn arrow.
  - Otherwise clusters rotating elements (wheels, tires, gears, turntables, propellers, rotors, axles, pulleys, steering), derives the 3D spin axis from `m` or principal box dimensions, and attaches a circular spin arrow.
- **`detach` (Detachable / Lift-Off Modules)**:
  - Collects world-space attached modular sub-sections (`attachedSubmodel` steps and matching `isSectionModule` chapters), enforcing physical upward clearance (upper region of model, not covered by stationary structure above) and underlying structural support (rejecting freestanding ground props) while deduplicating against `pf_hinge`.
  - Applies a non-destructive vertical `+Y` `poseTransform` (lifting rider parts resting on top together) and places a double-headed separation arrow inside the opened gap on the camera-facing edge.
- **`couple` (External Coupling / Inter-Model Interface)**:
  - Physically detects unoccupied exterior connectors on outer X/Z faces (normalized by face tolerance and spatially clustered within 85 LDU so opposite-end couplers never merge), checking vertical height-band clearance and—for Technic pin-hole ports—official LDraw local-Z hole-axis alignment.
  - Supports an optional `companionParts` array on any `PlayFeaturePanel` so a second model or mating assembly can be rendered alongside the primary model.
- **`view` (Display Showcase Fallback)**:
  - Guarantees at least 2 balanced multi-angle showcase views when a model has fewer than 2 detected physical features.

### Layer 2 — Rigid-Body Pose Deltas, Geometric Framing, Dividers & Native Arrows (`src/engine/playFeatures.ts`, `src/engine/placementArrows.ts`)
- `applyPlayFeaturePoseToParts(parts, panel)`: Non-destructively clones and transforms matching `partIds` using `panel.poseTransform` (translation or Rodrigues rotation around a 3D pivot+axis, transforming top-level parts and nested `children`) and appends `panel.companionParts` when present.
- `computePlayFeatureFraming(...)`: Pure geometric closeup vs full-model classifier returning a padded `focusBox` (covering rest pose, actuated pose, 3D arrow, and surrounding context) scoped directly into `meshBuilder.ts` (`partBoxes`, `newPartBoxes`, `bounds`) while preserving full-model near/far clip safety.
- `buildPlayFeatureArrowSpec(arrow3d, viewRadius, rgb)`: Converts `PlayFeatureArrow3D` into a native `PlacementArrowSpec` (straight `doubleHeaded` segments or `curvedArcs` with `widthScale` proportional to `viewRadius`) rendered by `buildPlacementArrowGeometry` across WebGL, Studio Photo, PDF Export, and Interactive 3D HTML.
- `computePlayFeatureGridLayout(panelCount, isLandscape, panels)` & `computePlayFeatureDividerLines(grid)`: Clean spread grid rects and exact normalized hairline divider segments for 1–4 panels (including a hero-wide bottom row + 2 side-by-side closeup slots on 3-panel landscape spreads when 1 full-model panel is paired with 2 closeups).

### Layer 3 — Author-Editable Persistence & Compact Popover (Phase 2)
- Optional `playFeaturesMeta` in project state (persisted in IndexedDB & `.biw` files), defaulting to `Auto`.
- Clicking a panel in `page` mode opens a minimal inline popover to change action kind (`Hinge` / `Rotate` / `Detach` / `Couple` / `View`), drag a single **Motion / Separation** slider, orbit/zoom the panel camera, pick moving parts, or attach a companion model (`.ldr`/`.mpd`/`.io`/`.biw` or duplicate/mirrored copy of the current model for coupling demos).

### Layer 4 — Interactive 3D HTML Export Parity (Implemented)
- `src/runtime/eventWiring.ts` exports each Play Features panel as its own navigable step inside a `play_features` page (`isPlayFeature`, `focusBounds`, `playFeatureAnim`, `playFeatureArrow`).
- `src/export/interactiveHtmlExporter.ts` expands `play_features` steps in `viewerItems`, renders Placement-Arrow-styled straight & curved 3D arrows in WebGL, frames localized closeups via `focusBounds`, and animates each moving mechanism smoothly at 60fps (`oscillate` eased ping-pong with dwell or continuous `spin`, honoring `prefers-reduced-motion`) with Play/Pause control.

---

## Implementation Status

- **Phase 1 & Styling/Framing Parity (Implemented)**: Kinematic & geometric feature detection (`hinge`, `rotate` including macro articulated joints, `detach`, `couple`, `view`), minifigure exclusion, real actuated rigid-body poses, geometric closeup `focusBox` vs full-model framing, native `PlacementArrowSpec` rendering (`Flat 2D` / `3D`, contrast colors, outlines, lighting), Step Dividers (`Off` / `Lines` / `Boxes`) with no faded card fills, and hero-wide 3-panel landscape layouts across Live DOM (`src/runtime/pageRenderer.ts`) and PDF Export (`src/runtime/pdfExporter.ts`).
- **Phase 3 — Interactive 3D Viewer Multi-Step Animation (Implemented)**: Separate navigable steps per Play Features option with live 60fps animation (`oscillate` / `spin`), Play/Pause toggle, zoom `focusBounds`, Placement-Arrow-styled 3D arrows, and static `noJsFallback` cards (`src/export/interactiveHtmlExporter.ts`, `src/runtime/eventWiring.ts`).
- **Phase 2 (Planned)**: `playFeaturesMeta` persistence, compact per-panel authoring popover, and companion/second-model attachment for inter-model coupling/track/docking scenes.
