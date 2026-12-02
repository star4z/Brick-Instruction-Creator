# Step Generation & Camera Optimization Engine V2 Design

This document tracks the 3-phase algorithmic upgrade to step-part determination, physical buildability, camera selection, and framing stability in **Brick Instruction Works**.

## Phase 1 — Geometry & Physics Foundation

1. **True LDraw Mechanical Mating (`src/engine/datCompiler.ts`, `src/engine/partContact.ts`, `src/runtime/modelParser.ts`)**
   - `CompiledDatMesh` extracts `antiStuds` (`stud3`/`stud3a`/`stud4`/`stud4a`) and `technicHoles` (`peghol*`/`npeghol*`/`beamhol*`/`axlehol*`/`connect*`) alongside existing `studs` and `clips`.
   - `transformLocalConnectorsToWorld` and `countTrueMechanicalMates` score exact mechanical mate counts per contact edge and prune flush-only non-mating side edges (e.g., smooth tiles resting next to walls) when both parts supply compiled connector metadata.
2. **Spatial-Hashed Swept-Volume Insertion Collision Guard (`src/engine/partContact.ts`)**
   - `createSweptInsertionGuards` uses a flat 3D spatial hash grid (`40 LDU` cells, O(N) average, mobile/iOS safe) to sweep each part's tight sub-boxes outward along its insertion axis (`+Y` top-down or horizontal SNOT normal) up to `48 LDU`.
   - Prevents enclosing roofs/lintels/walls from being placed before grounded interior parts whose insertion corridor passes through them.
3. **Static Equilibrium & Clutch-Power Cantilever Guard (`src/engine/structuralStability.ts`)**
   - Computes volume-weighted part mass, 2D ground support convex hull (`computeGroundSupportHull2D`), and cantilever bending moment vs. engaged mechanical mate clutch capacity (`evaluatePlacementStability`, `findUnstableFrontierParts`).
   - Deprioritizes heavy single-stud cantilevers and tip-over placements whenever stable frontier alternatives exist.
4. **Non-Axis-Aligned Geometry Generalization & Pacing-Scaled Spread (`src/engine/dynamicStepSizer.ts`, `src/engine/stepCamera.ts`)**
   - `computePrincipalAxes2D` computes 2D PCA principal axes so `areOnOppositeWalls` evaluates diagonal/45° models along their true length/width axes.
   - `classifySameSkuPattern` adds Rule 5 for arbitrary-angle collinear rows and rotated local-axis pairs.
   - `computeStep1ConnectionFacingCost` uses directional projection along the `lower -> upper` vector rather than axis-aligned X/Z bounds.
   - `selectDynamicStepIndices` scales spatial spread/footprint limits modestly with `pacing` (`detailed: 0.8×`, `standard: 1.0×`, `compact: 1.35×`).

## Phase 2 — Camera, Visibility & Framing Polish

1. **True 3/4 Isometric Azimuth Band (`src/engine/stepCamera.ts`)**
   - `computeLayoutAlignedCanonicalAzimuth` stays strictly inside `[34°, 46°]` around the classic `38°` 3/4 angle so elongated models never flatten perpendicular to the page edge.
2. **Concave Sub-Box & Intra-Step Occlusion (`src/engine/minifigCamera.ts`, `src/engine/stepCamera.ts`, `src/runtime/modelParser.ts`)**
   - `OccluderBox.subBoxes` expands concave occluders (arches, frames, L-brackets) into tight sub-boxes inside `buildViewOccluderProjections` with O(1) prefix slicing (`prefixEnd`).
   - `evaluateStepVisibilityWithProj` evaluates intra-step sibling occlusion so foreground bricks placed in the same step as hidden details are properly penalized.
3. **Special-Case High-Angle (`58°`) Cavity States (`src/engine/stepCamera.ts`)**
   - `optimizeStudioStepCameraSequence` keeps the 8 canonical `±30°` views as primary states and unlocks 4 gated `el = 58°` views (`HIGH_ANGLE_TOP_ELEVATION`) only when all 4 standard `30°` top views are severely occluded (`bestTopVis < 0.45`) inside enclosed cavities.
4. **Sequence-Level Auto-Zoom Smoothing (`src/engine/stepCamera.ts`)**
   - `smoothStepFramingSequence` eliminates scale flicker and pan jitter via readability hysteresis (`enter > 1.04×`, `exit < 0.92×`), 1-stud (`20 LDU`) scale quantization, and a `70%` inner-frame pan deadzone.
5. **Bounded PLI Clearance Zoom-Out Fallback (`src/engine/stepCamera.ts`)**
   - When shifting within headroom cannot clear a top-left PLI obstacle, `computeStepOrthoFrustum` tests a bounded zoom-out (`1.06×`, `1.12×`) + minimal shift before falling back to `pliCleared = false` (dedicated header band).

## Phase 3 — Global Coherence & Pipeline Unification

1. **Geometric Feature Communities (`src/engine/featureCommunities.ts`)**
   - `detectGeometricFeatureCommunities` runs deterministic weighted label propagation on the true-mating contact graph (weighted by mate count and co-planarity), providing soft continuity in `compareFrontierCandidates` and `selectDynamicStepIndices`.
2. **2-Pass Camera-Aligned Step Refinement (`src/runtime/modelParser.ts`)**
   - When Pass 1's greedy camera diverges from Viterbi DP on `>= 2` steps, `buildStepsForIndexList` runs a single lightweight Pass 2 seeded with Viterbi's per-band camera hints.
3. **Pipeline Unification (`src/engine/cameraOptimizer.ts`, `src/engine/stepGenerator.ts`)**
   - `cameraOptimizer.ts` delegates occlusion and transition scoring directly to `stepCamera.ts` (`evaluateStepOcclusionVisibility`, `stepCameraTransitionCost`).
   - `stepGenerator.ts` derives its pacing limits from `resolveStepPacingBudget` in `dynamicStepSizer.ts`.
