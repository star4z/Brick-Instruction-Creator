# Concave Contact Detection & Zero-Floating Step Support Design

## Motivation

Real LEGO models frequently combine **concave structural parts** with **top-hung / underside-attached parts** — for example, a train bogie composed of two T-shaped Train Wheel Holders (`2878` / `38339`), two L-shaped `Bogie Side Plate` pieces tucked into the side cutouts between the wheel housings, and a spanning top/bogie plate that locks all four pieces together from above.

Previously, two interacting flaws allowed top-hung pieces like `Bogie Side Plate` to be placed **floating in mid-air** before the spanning plate that actually holds them:

1. **Concave outer-AABB false-positive adjacency**: `boxesPhysicallyTouch` only tested whole-part outer AABBs. Because a T-shaped Train Wheel Holder's outer AABB swallows the empty side cutout beside its lowered center deck, a `Bogie Side Plate` sitting in that cutout overlapped the wheel holder's outer AABB in all three axes (`ovX >= 3 && ovZ >= 3`) despite having **zero** real stud/clip/interlocking contact with the wheel holder. The same false positive affected L-shaped brackets, corner plates (`2420`), arches (`3659`), frames, and vehicle mudguards.
2. **Permissive vertical-prerequisite & base-layer bypasses**:
   - `buildVerticalPrereqMap` treated any part within `baseMinY + 20` LDU as base-supported, adding pure top-hung pieces (`Bogie Side Plate`) into `belowMap[topPlate]` and blocking the spanning top plate until after the hanging pieces were placed.
   - `collectBasePrereqs` and `sameBaseLayer` injected/accepted unconnected parts within `baseMinY + 24` LDU into steps even when they had zero physical adjacency to the already-built structure.

---

## Core Design

### 1. Local Concave Sub-Box Collider (`src/engine/partContact.ts`, `src/engine/datCompiler.ts`)

When [`compileDatEntry`](../src/engine/datCompiler.ts) compiles an LDraw `.dat` part once per unique `partId`:

- **Anti-stud tube preservation**: Underside primitives (`stud3`, `stud3a`, `stud4`, `stud4a`) are synthesized locally over official LDraw `y = -4..0` (`r = 4` / `rOut = 8, rIn = 6`), and their local bounding boxes are captured for collider generation.
- **Tight cell-clamped voxelization (`buildLocalSubBoxes`)**:
  - Part triangles (including textured decal batches) and underside anti-stud boxes are rasterized onto a compact local grid (`10 × 8 × 10` LDU target cells, capped at `18 × 14 × 18`).
  - Multi-cell triangles use an exact Akenine-Möller Triangle-vs-AABB SAT test against internally shrunk cell dividers (`eps = 0.35` LDU), storing the exact triangle-clamped min/max inside each occupied cell so flush faces never bleed into adjacent empty cutouts.
  - **Enclosed-cavity fill**: Empty interior cells enclosed on all four horizontal sides with a ceiling above (e.g., the hollow underside of a simplified brick/plate without `stud4`) are filled so studs snapping under the center of hollow bricks always register solid clutch contact, while open exterior cutouts (T-notches, L-notches, arch doorways, frames) stay strictly empty.
  - **Greedy 3D box merging & convex fast path**: Adjacent cells with matching perpendicular bounds merge into a minimal set of tight `LocalBox6` sub-boxes. Solid/convex parts (solid volume ≥ 90% of outer AABB, or ≤ 1 merged box) collapse to `subBoxes = undefined`, incurring **zero** narrow-phase overhead on standard bricks/plates.

### 2. Two-Phase Physical Contact Verification (`partsPhysicallyTouch` & `minSubBoxGap`)

- **Broad phase**: Fast spatial hash + outer AABB check (`boxesPhysicallyTouchBasic`), unchanged in asymptotic complexity. Wheel-to-holder/axle and minifigure-to-minifigure pairs keep their existing outer-box snap clearances.
- **Narrow phase**: Whenever either part is concave (`subBoxes.length > 1`, including fused composite assemblies via `computeWorldSubBoxes`), world sub-boxes are computed via exact O(1) Arvo center-extent transforms (`transformLocalBox6ToWorld`) and verified pairwise. Flush side-wall grazing in empty cutouts (`ov = 0`) is rejected unless both parts have compatible flush-mating sideways connectors.
- **Typed sideways flush-contact guard (`classifySidewaysCapability` & `canFlushSidewaysConnect`)**:
  - `wheel_holder` parts (e.g., `38339` *Train Wheel Bogie With Pin Slots*, `2878` *Train Wheel Bogie Single Axle*) always classify as `'none'` so words like *"Pin"* or *"Axle"* in their names never allow flush side-wall grazing against adjacent brackets or plates (wheels still use the dedicated `wheel <-> wheel_holder` rule, and Technic pins in motor holes engage via 3-axis interlocking).
  - Compiled `.dat` upright SNOT bricks and brackets (`44728`, `99207`, `99780`, `99781`, `87087`, `4733`, etc.) classify as `'none'` because their real 4 LDU side studs already satisfy 3-axis interlocking (`ovX >= 1.5 && ovY >= 1.5 && ovZ >= 1.5`) when a sideways plate/tile genuinely snaps onto them, while two brackets sitting flush side-by-side (`ov = 0`) or a bracket sitting flush against a wheel holder never register as connected.
  - Two sideways-rotated plates/tiles (`'sideways_plate'`) sitting edge-to-edge (`ov = 0`) never connect via flush grazing; genuine SNOT-on-SNOT stacking connects via 4 LDU stud interlocking.
  - True flush/small-clearance connectors (`'articulated'`: clips, bars, hinges, magnets, couplers, buffers, ball/socket joints, Technic pins/axles, wheels, minifigures) and procedural non-`.dat` SNOT demo hosts (`'snot_host_synth' <-> 'sideways_plate'`) continue to connect cleanly.
- **Sub-box fallback distances (`minSubBoxGap`)**: Pass 1 and Pass 3 of `buildSpatialAdjacency` measure true sub-box gaps and prefer vertical footprint overlap over flush sideways grazing when bridging tiny CAD clearances.

### 3. Top-Hung-Safe Vertical Prerequisites & Zero-Floating Step Invariant

- **`buildPhysicalVerticalPrereqMap`**:
  - Horizontal overlap between candidate `lower` and `upper` parts is verified against solid sub-boxes (`hasSolidHorizontalOverlap`) when available.
  - A lower part `u` is ONLY added to `belowMap[upper]` if `u` has at least one genuine non-upper structural neighbor `w ∈ adj[u]` (something supporting `u` from below or sideways, NOT merely resting on top of `u`).
  - Floor-supported interior parts (e.g., walls/seats standing on a floor beneath a roof) retain `hasLowerOrSideSupport = true`, so roofs still wait for them and never sandwich/trap them.
  - Pure top-hung / underside-attached parts (`Bogie Side Plate`, hanging skirts, underside brackets, un-baseplated legs) have `hasLowerOrSideSupport = false`, so they never block the spanning plate above them and instead snap cleanly onto its underside after the spanning plate is placed.
- **Strict step connectivity across all 3 step generators** (`buildLocalSubmodelSteps`, `buildStepsForIndexList`, and the main section loop in `src/studioRuntime.ts`):
  - Removed the `collectBasePrereqs` frontier injection and `sameBaseLayer` candidate bypasses.
  - Every part added in Step 1 after the anchor must physically connect to `placedInStep`; every part added in Step `K > 1` must physically connect to `placedBeforeStep`.
  - Submodel Step 1 uses the same degree-weighted low-band foundation selector as main sections so builds start on the core chassis/wheel holder rather than a 1-connection leaf.

### 4. Horizontal Technic Pin / Axle Contact & Rigid-Body Insertion Ordering

- **Dedicated `'pin'` role & no air-gap floor grazing (`boxesPhysicallyTouchBasic`)**:
  - Standalone Technic pins (`2780`, `3673`, `4274`, `89678`, `3749`, `6558`, etc.) classify as `'pin'`.
  - Horizontal pins and horizontal axles sitting inside Technic brick holes (~2 LDU above deck studs) never connect vertically across an air gap (`gy > 0.6`) to the plate beneath them — they require genuine 3-axis hole/stud interlocking (`ovX, ovY, ovZ >= 1.5`) or tight coaxial articulated contact.
- **Host-first & open-corridor guards (`createHorizontalFastenerGuards`)**:
  - Any horizontal pin/axle interlocking with vertically-seated host bricks (e.g., two `6541` Technic bricks sitting on studs) waits until **all** of its vertically-seated hosts have been placed in prior steps — so a pin is never added in the same step as its host brick and never forces a subsequent brick to drop straight down through a protruding horizontal pin.
  - Adjacent bricks sitting directly outside the pin's coaxial corridor cannot close **both** axial entrances before the pin is inserted, guaranteeing an open hole entrance for clean horizontal insertion before the final capping brick is placed.
  - Symmetrically, for any **cantilevered** host (e.g., a `6541` 1×1 Technic brick hanging on a protruding horizontal pin with no lower vertical stud support) or any unplaced host whose horizontal pin is already placed, `createHorizontalFastenerGuards` keeps the pin and cantilevered host in separate steps (`wall -> pin -> cantilevered host`) and blocks adjacent bricks along the pin's horizontal approach corridor until the cantilevered host has slid onto the pin in a prior step (`wall -> pin -> cantilevered host -> adjacent brick`).
  - In `src/engine/placementArrows.ts`, wrapping around a slender protruding horizontal pin/axle (`refHorizRod`, including half-pins and 3/4 pins) is evaluated before `verticalCoaxial` and takes priority over perpendicular `studPullDir`, ensuring vertically-tall 1×1 Technic bricks (`20×28×20`) always slide horizontally along the pin axis rather than lifting vertically through the pin.
- **Official LDraw `stud3`/`stud4` anti-stud coordinates (`src/engine/datCompiler.ts`)**:
  - `emitFastAntiStud` and `undersideBoxes` synthesize `stud3`/`stud3a` (`r = 4.0`) and `stud4`/`stud4a` (`rOut = 8.0`, `rIn = 6.0`) over official LDraw local `y = -4..0` (and omit base rim edges on `stud3a`/`stud4a`), so negatively Y-scaled brick/plate anti-studs (`sy = -5` / `-1`) extend strictly downward inside the underside cavity (`y = 4..24` / `4..8`) and never protrude through the top surface between studs.

### 5. Exterior SNOT-Mounted Appendage Deferral (`src/engine/snotAppendage.ts`)

- **Motivation**: When structural SNOT pieces (sideways plates/bricks or cantilevered brackets) hang off floor-level SNOT bricks (such as `11211`, `87087`, `4733`) — e.g. a vehicle's front nose and windshield fascia — their `box.min[1]` often dips below or equals the floor/deck level. Without appendage-aware deferral, those cantilevered pieces enter the build frontier immediately after their floor-level SNOT host brick is placed, hanging awkwardly off the front before the surrounding walls, interior, or upper SNOT anchors exist.
- **Pure geometric/graph-theoretic detection (`analyzeSnotAppendages`)**:
  - Identifies sideways parts (`|m[4]| < 0.5`) and propagates SNOT-supported status upward to any upright parts whose direct geometric lower support lies solely inside the SNOT assembly (catching mixed SNOT-rooted assemblies such as an upright window resting on sideways SNOT mounts even if its top meets an upright roof overhang).
  - Partitions remaining upright parts into the **Primary Upright Core** using vertical-stacking edges (`ovX >= 3 && ovZ >= 3`), so cantilevered brackets/assemblies attached to the core strictly horizontally via SNOT side studs separate cleanly from the core.
  - Extracts minority connected appendages (`<= 45%` of eligible parts and `< core.size`) that contain sideways part(s) or attach via non-articulated SNOT/bracket hosts, while skipping predominantly sideways-built models (`upright < sideways`) and structural bridges linking two separate major core components.
- **Cycle-free deferral, flush-backing walls & overhead-cap prerequisites**:
  - Computes `prereqAnchors` by excluding core neighbors that transitively depend on the appendage via `belowMap` or sit strictly on top of it (`isOverheadCap`), guaranteeing zero deadlocks.
  - Also includes non-dependent upright core bricks in the same core component that sit **flush directly behind** a sideways part's hollow underside/back face (local `-Y` in Y-up space, within `2.5` LDU normal gap and `>= 6` LDU overlap on both tangential axes) even when those bricks have no side studs and therefore no `adj` edge to the sideways part. This ensures sideways tiles/plates spanning from a SNOT host across adjacent ordinary wall bricks wait for the full backing wall so their hollow underside is never left exposed hanging in mid-air, while ignoring parts touching the smooth front face and excluding `overheadCaps` + their transitive dependents to remain strictly cycle-free.
  - Emits `overheadCapPrereqPairs` (both `[capIdx, supportIdx]` for roof overhangs and internal `[upper, lower]` stacking pairs inside the appendage) into `belowMap` so overhead roofs never close over an unplaced SNOT window assembly.
  - Elevates each appendage part's effective `layerY` to `max(clusterMaxY - 4, maxAnchorMaxY + 4)` with a gentle bottom-to-top internal gradient, and blocks frontier entry via `isWaitingForAnchors` across all three step-generation loops (`buildLocalSubmodelSteps`, `buildStepsForIndexList`, `generateSectionSteps`) until all non-dependent upright anchors and flush-backing wall bricks are placed.

