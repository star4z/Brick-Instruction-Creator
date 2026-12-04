# Targeted 3D Visual Regression Testing Design

## Goals
Prevent recurring edge-case regressions in 3D step generation and manual page rendering without introducing brittle full-app screenshot noise.

## Architecture

### 1. Shared Minimal 3D Fixtures (`e2e/fixtures/regression/`)
Each `.ldr` fixture isolates **one geometric or step-generation failure mode** in ~5–15 parts, named after the general physical pattern (never a specific model or theme) and containing **no manual `0 STEP` lines** so the automatic step generator is exercised end-to-end.

Current regression fixtures (12):
1. `technic-axle-liftarm-assembly.ldr` — Technic liftarm + axle + bushes mounted through Technic bricks (`3700`, `32316`, `3705`, `3713`). Guards against placing shaft-mounted bushes before their axle, splitting axle assemblies, or dropping 1:1 axle callouts.
2. `technic-plate-vs-standard-plate.ldr` — Technic plates with holes (`3709b`, `32001`) alongside identical-footprint standard plates (`3020`, `3795`) in the same colors. Guards against merging Technic plates with non-Technic plates in step grouping or PLI entries.
3. `snot-wall-brick-with-hanging-tiles.ldr` — SNOT brick (`11211`) embedded in a capped structural brick wall (`3005`, `3010`, `3710`) with tiles (`3023`, `2431`) hanging off its side studs. Guards against pulling the SNOT brick out of the wall into the hanging appendage.
4. `umbrella-cap-vertical-occlusion.ldr` — Wider 4×4 upper plate overhanging a narrower 2×2 lower plate. Guards against same-step vertical occlusion.
5. `enclosed-cavity-sandwich.ldr` — Interior 2×2 brick recessed inside 3 tall walls capped by a roof plate. Guards against vertical sandwich entrapment and verifies high-angle cavity visibility.
6. `hinged-flap-assembly.ldr` — Hinge base (`3937`) + hinge top (`3938`) carrying a flap plate (`3020`). Guards hinge base-before-top ordering and hinged framing.
7. `concave-arch-cutout.ldr` — Tall brick arch (`6182`, 1×4×2) spanning cleanly above small 1×1 plates inside its open air cutout. Guards against false AABB contacts inside concave cutouts.
8. `detachable-tiled-roof.ldr` — Walls topped with smooth studless tiles (`2431`, `3069b`) supporting a removable roof plate. Guards against merging detachable roofs into wall steps.
9. `dark-bricks-and-red-arrow-contrast.ldr` — Stacked black bricks/plates + red bricks receiving placement arrows. Guards light edge lines on dark bricks and contrast-adaptive green arrows on red bricks.
10. `minifig-exploded-callout.ldr` — Standing minifigure (`970c00`, `973c01`, `3626c`, `3842a`) with companion stand. Guards upright pose normalization, exploded stack callout layout, and stacking arrows.
11. `inline-micro-subassembly-prop.ldr` — Compact lidded treasure chest (`4738a`, `4739a`, enclosed tile) on a baseplate. Guards inline micro-subassembly callout detection and leader routing.
12. `hanging-cantilever-subassembly.ldr` — Hanging round corner bricks (`85080`) on an unsupported lower plate (`60474`) anchored off the end of a main structure only by a top bridging plate (`3020`). Guards building hanging cantilevers together as a submodel before locking with top anchors.

### 2. Two-Layer Verification on Every Fixture
1. **Fast Engine Invariants (`src/engine/__tests__/regressionFixtures.test.ts`)**:
   - Runs in Vitest in milliseconds with zero browser overhead.
   - Parses each `.ldr` fixture, builds the connectivity graph, runs `generateInstructionPlan`, and asserts zero floating warnings plus geometric ordering invariants (e.g., SNOT brick placed before capping lintel; Technic plate part IDs preserved separately from standard plates).
2. **Targeted 3D Page Screenshots (`e2e/visual-regression.spec.ts`)**:
   - Runs in Playwright Chromium with deterministic SwiftShader WebGL (`--use-gl=angle --use-angle=swiftshader`).
   - Mounts local `parts-chunks/` offline via `e2e/visualHelpers.ts` (supporting HTTP `Range` / `206 Partial Content` reads from `Brick-Instruction-Creator-thirdparty/parts-chunks/` or `thirdparty/parts-chunks/`), so real official/unofficial LDraw `.dat` geometry renders with zero external network calls.
   - Screenshots **only `#pageFrame`** (the manual page itself, with the desktop side menu collapsed) using `maxDiffPixelRatio: 0.008` and `animations: 'disabled'`.

### 3. Change Discipline: Separate Rendering CLs from Step-Generation CLs
- **Rendering / styling changes** must be landed in separate commits/CLs from **step-generation changes**.
- In a **rendering CL**: Vitest engine invariants (`regressionFixtures.test.ts`) must pass with zero changes, and Playwright visual baselines are updated intentionally via `npm run test:visual:update`.
- In a **step-generation CL**: rendering code stays untouched, and any visual screenshot diff on an unrelated fixture signals an unintended regression.

## Commands
- `npm test` — Runs all Vitest suites including `src/engine/__tests__/regressionFixtures.test.ts`.
- `npm run test:visual` — Runs `e2e/visual-regression.spec.ts` on desktop against committed baseline PNGs.
- `npm run test:visual:update` — Regenerates baseline PNGs in `e2e/visual-regression.spec.ts-snapshots/`.

## CI Integration
- `.github/workflows/visual-regression.yml` runs `npm run test:visual` on every push to `main` and every pull request (in parallel with `ui-audit.yml`).
- Checks out `thirdparty` (`parts-chunks/`) with `submodules: true` and `fetch-depth: 1`, reuses the Playwright Chromium cache, and uploads `playwright-report/` + `test-results/` visual diffs only on failure (`retention-days: 7`) to keep Free-plan artifact storage minimal.
