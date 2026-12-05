# 3D Visual Regression Baselines Catalog

> **Living catalog** of every 3D visual regression fixture in [`e2e/fixtures/regression/`](../e2e/fixtures/regression/), paired with its Playwright visual baseline in [`e2e/visual-regression.spec.ts-snapshots/`](../e2e/visual-regression.spec.ts-snapshots/) and Vitest invariants in [`src/engine/__tests__/regressionFixtures.test.ts`](../src/engine/__tests__/regressionFixtures.test.ts).
>
> **Agent & contributor rule**: Whenever you add, rename, or change a visual regression fixture in `e2e/visual-regression.spec.ts`, add or update its entry below with a clear description of what the fixture models, what the rendered baseline is supposed to show, and which regression it guards against.

Each baseline captures **only `#pageFrame`** (with local `thirdparty/parts-chunks/` mounted offline and zero editor chrome) using SwiftShader headless WebGL.

---

## 1. Technic Axle & Liftarm Assembly
- **Fixture**: [`technic-axle-liftarm-assembly.ldr`](../e2e/fixtures/regression/technic-axle-liftarm-assembly.ldr)
- **What it shows**: A Technic axle (`3705`) threaded through a liftarm (`32523`) and collared by Technic bushes (`3713` / `4265c`) mounted between Technic bricks (`3700`) on a baseplate.
- **Guards against**: Placing shaft-mounted bushes before their axle, splitting axle/liftarm assemblies, or dropping `1:1` axle length callouts.

![Technic axle & liftarm assembly](../e2e/visual-regression.spec.ts-snapshots/technic-axle-liftarm-step-page-1-desktop-linux.png)

---

## 2. Technic Plates vs. Standard Plates
- **Fixture**: [`technic-plate-vs-standard-plate.ldr`](../e2e/fixtures/regression/technic-plate-vs-standard-plate.ldr)
- **What it shows**: Technic plates with holes (`3709b`, `32001`) alongside identical-footprint standard plates (`3020`, `3795`), stacked cleanly with zero floating parts.
- **Guards against**: Merging hole-bearing Technic plates with identical-footprint standard plates in step grouping or PLI entries.

![Technic plates vs standard plates](../e2e/visual-regression.spec.ts-snapshots/technic-plate-vs-standard-plate-step-page-1-desktop-linux.png)

---

## 3. SNOT Wall Brick with Hanging Tiles
- **Fixture**: [`snot-wall-brick-with-hanging-tiles.ldr`](../e2e/fixtures/regression/snot-wall-brick-with-hanging-tiles.ldr)
- **What it shows**: A `1×2` SNOT brick with side studs (`11211`) embedded inside a capped brick wall, with decorative tiles hanging off its side studs in a subsequent step.
- **Guards against**: Pulling a structural SNOT brick out of its wall into the hanging appendage subassembly (which would leave an unfillable hole in the wall).

![SNOT wall brick with hanging tiles](../e2e/visual-regression.spec.ts-snapshots/snot-wall-brick-step-page-1-desktop-linux.png)

---

## 4. Umbrella Cap Vertical Occlusion
- **Fixture**: [`umbrella-cap-vertical-occlusion.ldr`](../e2e/fixtures/regression/umbrella-cap-vertical-occlusion.ldr)
- **What it shows**: A narrower lower `2×2` yellow plate (`3022`) placed first, followed by a wider `4×4` overhanging upper plate (`3031`) in a separate step.
- **Guards against**: Merging an overhanging "umbrella cap" into the same step as the smaller plate underneath it (which completely hides the lower plate's placement).

![Umbrella cap vertical occlusion](../e2e/visual-regression.spec.ts-snapshots/umbrella-cap-step-page-1-desktop-linux.png)

---

## 5. Enclosed Cavity Vertical Sandwich
- **Fixture**: [`enclosed-cavity-sandwich.ldr`](../e2e/fixtures/regression/enclosed-cavity-sandwich.ldr)
- **What it shows**: An interior `2×2` brick recessed inside three tall walls, placed *before* the capping roof plate closes off the cavity.
- **Guards against**: Vertical sandwich entrapment (placing the roof before the interior brick) and poor camera visibility into recessed cavities.

![Enclosed cavity vertical sandwich](../e2e/visual-regression.spec.ts-snapshots/enclosed-cavity-step-page-1-desktop-linux.png)

---

## 6. Hinged Flap Assembly
- **Fixture**: [`hinged-flap-assembly.ldr`](../e2e/fixtures/regression/hinged-flap-assembly.ldr)
- **What it shows**: A hinge brick base (`3937`) built before its mating hinge top (`3938`) and attached flap plate (`3020`).
- **Guards against**: Placing a hinge top before its hinge base or breaking hinged subassembly framing.

![Hinged flap assembly](../e2e/visual-regression.spec.ts-snapshots/hinged-flap-step-page-1-desktop-linux.png)

---

## 7. Concave Arch Cutout
- **Fixture**: [`concave-arch-cutout.ldr`](../e2e/fixtures/regression/concave-arch-cutout.ldr)
- **What it shows**: Two small yellow `1×1` plates (`3024`) seated cleanly on a `4×6` baseplate *inside* the open underside cutout of a tall red `1×4×2` arch (`6182`), capped by a gray `1×4` brick (`3010`). Step 1 places the yellow plates inside the arch opening first; Step 2 places the arch cleanly over them (with zero stud clipping) and drops the gray cap brick on top with contrast-adaptive green arrows.
- **Guards against**: False outer-AABB collision/contact inside concave arch cutouts (treating the arch's empty opening as solid, which previously misordered steps or caused placement/clipping errors).

![Concave arch cutout](../e2e/visual-regression.spec.ts-snapshots/concave-arch-step-page-1-desktop-linux.png)

---

## 8. Detachable Tiled Roof
- **Fixture**: [`detachable-tiled-roof.ldr`](../e2e/fixtures/regression/detachable-tiled-roof.ldr)
- **What it shows**: Brick walls topped with smooth studless `1×4` tiles (`2431`) bridging across the underlying `1×2` side wall bricks (`3004`) for a sturdier structure, supporting a removable roof plate (`3031`) above them.
- **Guards against**: Merging a detachable roof seated on smooth studless tiles into the underlying wall steps.

![Detachable tiled roof](../e2e/visual-regression.spec.ts-snapshots/detachable-tiled-roof-step-page-1-desktop-linux.png)

---

## 9. Dark Bricks & Red Arrow Contrast
- **Fixture**: [`dark-bricks-and-red-arrow-contrast.ldr`](../e2e/fixtures/regression/dark-bricks-and-red-arrow-contrast.ldr)
- **What it shows**: Stacked black bricks/plates with legible light crease lines, plus red bricks receiving contrast-adaptive green placement arrows instead of low-contrast red-on-red arrows.
- **Guards against**: Black bricks turning into unreadable silhouettes and red placement arrows disappearing against red bricks.

![Dark bricks and red arrow contrast](../e2e/visual-regression.spec.ts-snapshots/dark-bricks-contrast-step-page-1-desktop-linux.png)

---

## 10. Minifigure Exploded Stack Callout
- **Fixture**: [`minifig-exploded-callout.ldr`](../e2e/fixtures/regression/minifig-exploded-callout.ldr)
- **What it shows**: A standing minifigure with legs (`970c00`), modern printed Futuron torso with arms and hands (`76382p0010`), printed face head (`3626bp01`), modern helmet (`2446`), and transparent blue visor (`2447b`) rendered upright in an official exploded-stack callout with neck-stud-aligned stacking arrows alongside a simple companion stand.
- **Guards against**: Tilted/upside-down minifigure poses, missing printed decals, misaligned helmet/visor/head stacking, or broken exploded-callout layout.

![Minifigure exploded stack callout](../e2e/visual-regression.spec.ts-snapshots/minifig-callout-step-page-1-desktop-linux.png)

---

## 11. Inline Micro-Subassembly Prop
- **Fixture**: [`inline-micro-subassembly-prop.ldr`](../e2e/fixtures/regression/inline-micro-subassembly-prop.ldr)
- **What it shows**: Step 1 builds a `4×4` baseplate and `1×4` wall brick; Step 2 builds a compact treasure chest (`4738a` + yellow interior tile `3069b` + lid `4739a`) inside a vertical cream inline subassembly callout box with a leader arrow connecting directly to the attached chest.
- **Guards against**: Failing to detect compact lidded/enclosed props as inline callouts, absorbing the supporting baseplate into the prop, or disconnecting the callout leader arrow.

![Inline micro-subassembly prop](../e2e/visual-regression.spec.ts-snapshots/inline-prop-step-page-1-desktop-linux.png)

---

## 12. Hanging Cantilever Subassembly
- **Fixture**: [`hanging-cantilever-subassembly.ldr`](../e2e/fixtures/regression/hanging-cantilever-subassembly.ldr)
- **What it shows**: A black `4×4` round plate (`60474`) hanging directly underneath an overhanging red `2×4` anchor plate (`3020`), with two non-colliding black `2×2` round corner bricks (`85080`) seated on top of the black plate's exposed outer rim. Step 1–2 build the main body and overhanging red anchor plate; Step 3 pre-builds the hanging `{60474 + 85080 ×2}` assembly upright inside an inline submodel callout first and attaches it cleanly underneath the red plate.
- **Guards against**: Pulling an elevated hanging plate into its top anchor step (or floating curved bricks on top of an unsupported cantilever) instead of pre-building the entire hanging cluster together as a submodel first.

![Hanging cantilever subassembly](../e2e/visual-regression.spec.ts-snapshots/hanging-cantilever-step-page-1-desktop-linux.png)

---

## 13. Inverted-Slope Underside Submodel Arrow
- **Fixture**: [`inverted-slope-submodel-arrow.ldr`](../e2e/fixtures/regression/inverted-slope-submodel-arrow.ldr)
- **What it shows**: A repeated 25-part red deck module with a localized dark-gray underside pod built from four `3665` inverted slopes. On Step 5, the deck flips upside-down (`flip_vertical`) and attaches the pod with a green contrast-adaptive placement arrow anchored directly to the outer overhanging stud at the end of the `3665` inverted slope (whose LDraw `stud2a.dat` primitive stretches downward into the slope cavity at `y=+4, sy=2`). On Steps 6–8, the deck flips back upright and the white perimeter wall bricks render with crisp, unblemished faces.
- **Guards against**: Ignoring overhanging studs on inverted slopes with Y-stretched LDraw stud primitives (falling back to non-engaging inner geometry), losing upside-down pod framing, and SwiftShader/orthographic slope-scale `gl.polygonOffset` depth bleed-through speckling across vertical brick walls.

![Inverted-slope underside submodel arrow](../e2e/visual-regression.spec.ts-snapshots/inverted-slope-submodel-arrow-attach-desktop-linux.png)

---

## 14. Single Base Brick with Repeated Wheel Hubs
- **Fixture**: [`single-base-repeated-wheel-hubs.ldr`](../e2e/fixtures/regression/single-base-repeated-wheel-hubs.ldr)
- **What it shows**: A single `2×8` base brick (`3007`) receiving two identical 3-piece symmetric subassemblies (`3020` plate + `2× 3062b` round bricks) underneath via an inline callout merged directly into Step 1 (no wasted 1-brick Step 1).
- **Guards against**: Emitting a lone single-piece Step 1 before building compact symmetric/repeated subassemblies.

![Single base brick with repeated wheel hubs](../e2e/visual-regression.spec.ts-snapshots/single-base-repeated-wheel-hubs-step-page-1-desktop-linux.png)

---

## 15. Overlapping Arrow Removal on 2×2 Hanging Bracket
- **Fixture**: [`arrow-overlapping-2x2-hanging-bracket.ldr`](../e2e/fixtures/regression/arrow-overlapping-2x2-hanging-bracket.ldr)
- **What it shows**: Two `1×2 - 2×2` brackets (`44728`) attaching laterally to the back of a vertical `2×4` plate (`3020`), with the redundant rear overlapping arrow removed and the front arrow tip shortened cleanly before the plate edge.
- **Guards against**: Double overlapping arrows stacking behind each other in 2D screen space and arrowheads clipping into foreground plates.

![2x2 hanging bracket overlapping arrow removal](../e2e/visual-regression.spec.ts-snapshots/arrow-overlapping-2x2-hanging-bracket-step-page-1-desktop-linux.png)

---

## 16. Recessed Pocket Arrow Tip Shortening
- **Fixture**: [`arrow-tip-shortened-recessed-pocket.ldr`](../e2e/fixtures/regression/arrow-tip-shortened-recessed-pocket.ldr)
- **What it shows**: A dark `1×1` brick dropping vertically into a recessed pocket behind a foreground wall, with its vertical placement arrow automatically shortened so the triangular arrowhead terminates cleanly in open view above the wall.
- **Guards against**: Vertical placement arrowheads disappearing behind foreground walls or overhangs.

![Recessed pocket arrow tip shortening](../e2e/visual-regression.spec.ts-snapshots/arrow-tip-shortened-recessed-pocket-step-page-1-desktop-linux.png)

---

## 17. Technic Coupler Seated Headless Axle
- **Fixture**: [`technic-coupler-seated-axle.ldr`](../e2e/fixtures/regression/technic-coupler-seated-axle.ldr)
- **What it shows**: Step 1 places the horizontal `1×3` Technic liftarm (`32523`) flat with the upright headed towball-axle (`2736`) dropping from above with a red arrow (gravity-stable, zero floating); Step 2 installs the headless vertical 4L yellow through-axle (`3705`) and its underside retaining bush (`3713`) together **cleanly seated without offsets** so their exact relative depth on the liftarm is immediately visible, paired with the dead-on `1:1` yellow axle callout (2 center lines + tapered ends).
- **Guards against**: Leaving the liftarm floating halfway up an unretained vertical axle in Step 1, offsetting headless ambiguous-depth through-axles and retaining bushes away from the liftarm, or tilting the `1:1` axle callout.

![Technic coupler seated headless axle](../e2e/visual-regression.spec.ts-snapshots/technic-coupler-seated-axle-step-page-1-desktop-linux.png)

---

## 18. 32×32 Baseplate Complete Studs
- **Fixture**: [`baseplate-32x32-complete-studs.ldr`](../e2e/fixtures/regression/baseplate-32x32-complete-studs.ldr)
- **What it shows**: A green `32×32` baseplate (`3811`, composed hierarchically of `16 × stug8 → stug-8x8 → stug-4x4 → stug-2x2 → stud`) with a tan `1×8` brick (`3008`) and `2×2` brick (`3003`) attaching cleanly on top while all 1,024 baseplate studs render uniformly across every quadrant.
- **Guards against**: Per-file stud counting failing to step down stud segment LOD across nested `stug*` stud-group hierarchies and sibling triangle/edge reservations starving later baseplate quadrants or multi-rib plate stud blocks.

![32x32 baseplate complete studs](../e2e/visual-regression.spec.ts-snapshots/baseplate-32x32-complete-studs-step-page-1-desktop-linux.png)

---

## 19. Repeated Black Submodel Callout Arrows
- **Fixture**: [`repeated-black-submodel-callout-arrows.ldr`](../e2e/fixtures/regression/repeated-black-submodel-callout-arrows.ldr)
- **What it shows**: A single black `2×10` base brick (`3006`) joined with two identical black 3-piece train wheel-holder submodels (`38339` + `2× 38340`) via a `2×` inline callout box, with one high-contrast crimson callout arrow per submodel instance ending floating slightly above each instance's stud furthest from the camera.
- **Guards against**: Collapsing repeated inline submodel instances into a single merged callout arrow, illegible black-on-black callout arrows on dark pieces, and arrowheads terminating inside brick geometry instead of floating cleanly above each instance's furthest-from-camera stud.

![Repeated black submodel callout arrows](../e2e/visual-regression.spec.ts-snapshots/repeated-black-submodel-callout-arrows-step-page-1-desktop-linux.png)

---

## 20. Open-Cabin Minifigure 3/4 Isometric Camera
- **Fixture**: [`minifig-open-cabin-camera.ldr`](../e2e/fixtures/regression/minifig-open-cabin-camera.ldr)
- **What it shows**: A narrow `6×18` elongated open-top cabin (3 bricks tall with transverse roof crossbeams) paired with a minifigure placed inside on Step 3. Step 2 shows the cabin at standard `30°` 3/4 isometric, and Step 3 smoothly elevates to a `50°` 3/4 isometric angle in the same orientation so the minifigure and interior studs are clearly visible without flipping dead-vertical or emitting a spurious rotation badge.
- **Guards against**: Minifigure placement cameras collapsing elongated open-top vehicles into steep `66°` top-down cardinal vertical views and emitting confusing numeric `180°`/`90°` rotation cue labels.

![Open-cabin minifigure 3/4 isometric camera](../e2e/visual-regression.spec.ts-snapshots/minifig-open-cabin-camera-placement-desktop-linux.png)

---

## 21. Rod with 1:1 Callout
- **Fixture**: [`rod-with-1to1-callout.ldr`](../e2e/fixtures/regression/rod-with-1to1-callout.ldr)
- **What it shows**: A clip-compatible 4L bar/rod (`30374`) snapped horizontally into two `1×1` tiles with thick C-clips (`15712`) on a `4×4` baseplate, paired with a `1:1` bar length callout badge.
- **Guards against**: Dropping `1:1` length callouts for clip-compatible bars/rods or losing clip-bar placement clarity.

![Rod with 1:1 callout](../e2e/visual-regression.spec.ts-snapshots/rod-with-1to1-callout-step-page-1-desktop-linux.png)

---

## 22. Clip-on-Bar Attachment
- **Fixture**: [`clip-on-bar-attachment.ldr`](../e2e/fixtures/regression/clip-on-bar-attachment.ldr)
- **What it shows**: A `1×1` tile with thick C-clip (`15712`) snapping onto the horizontal handle bar of a `1×2` plate with handle (`2540`) along the clip's open mouth axis with a contrast-adaptive green placement arrow.
- **Guards against**: Placing a C-clip before its host bar, clipping through the closed back of the clip instead of approaching along its open mouth, or dropping the lateral placement arrow.

![Clip-on-bar attachment](../e2e/visual-regression.spec.ts-snapshots/clip-on-bar-attachment-step-page-1-desktop-linux.png)

---

## 23. Hinged Piece Rotated After Placing
- **Fixture**: [`hinged-piece-rotate-after-placing.ldr`](../e2e/fixtures/regression/hinged-piece-rotate-after-placing.ldr)
- **What it shows**: Step 1 places the `4×4` baseplate (`3031`) and hinge brick base (`3937`); Step 2 snaps the red hinge top (`3938`) in flat at `0°`; Step 3 attaches the yellow `2×4` flap plate (`3020`) flat on top of the hinge; Step 4 emits a dedicated zero-part hinge articulation step (`isHingePoseStep`) rotating the flap `45°` open with a curved 3D motion arrow.
- **Guards against**: Placing parts onto a hinge in the same step it rotates, failing to build hinged assemblies flat before articulating them, or dropping the dedicated post-placement rotation step and curved motion arrow.

![Hinged piece rotated after placing](../e2e/visual-regression.spec.ts-snapshots/hinged-piece-rotate-after-placing-step-page-1-desktop-linux.png)

---

## 24. Standalone Submodel Pages
- **Fixture**: [`standalone-submodel-pages.ldr`](../e2e/fixtures/regression/standalone-submodel-pages.ldr)
- **What it shows**: Two identical 10-part layered towers (`tower.ldr`, exceeding the compact inline-callout part cap) mounted on a shared `4×8` baseplate. Page 1 builds the main base; Page 2 builds the tower as a full standalone submodel chapter (`2×` header pill across 6 steps, rather than squeezed into an inline callout); Page 3 attaches both completed towers (`2×` badge) onto the main build.
- **Guards against**: Cramming large multi-step repeated submodels into cramped inline callout boxes instead of dedicated standalone submodel pages, or losing the `2×` repeat multiplier when attaching them to the parent model.

![Standalone submodel pages — main base](../e2e/visual-regression.spec.ts-snapshots/standalone-submodel-pages-step-page-1-desktop-linux.png)

![Standalone submodel pages — tower chapter](../e2e/visual-regression.spec.ts-snapshots/standalone-submodel-pages-step-page-2-desktop-linux.png)

![Standalone submodel pages — final attachment](../e2e/visual-regression.spec.ts-snapshots/standalone-submodel-pages-step-page-3-desktop-linux.png)

