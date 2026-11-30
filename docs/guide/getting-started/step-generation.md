[User Guide](../README.md) › Getting Started

# Step Generation & Slicing

Control how **Brick Instruction Works** divides your brick model into buildable chapters, structural modules, and minifigure instructions.

---

## Opening Step Generation

- **During import:** Select the **Slicing** row inside the [Import Wizard](./importing-models.md).
- **After import:** Open **Step Generation** in the Side Menu to reorganize and regenerate steps anytime.

<!-- platform:desktop -->
#### Desktop

![Step Generation on Desktop showing AmeniPOD 3 exploded into 3 Structural Modules](../../images/guide/desktop/step-generation.png)
<!-- platform:mobile -->
#### Mobile

![Step Generation on Mobile showing AmeniPOD 3 exploded 3D preview and Build Organization options](../../images/guide/mobile/step-generation.png)
<!-- /platform -->

---

## Interactive 3D Slicing Preview

- **Orbit, zoom, and pan** directly inside the 3D preview viewport to inspect every angle.
- Multi-section proposals automatically explode sections apart so you can see exactly where chapter boundaries sit; toggle exploded spacing with the expand/collapse icon in the top-right corner of the viewport.
- Use the **palette button** to switch between **section colors** (highlighting each module) and **brick colors**.

---

## Build Organization Options

Brick Instruction Works analyzes your model's physical snap graph (studs, anti-studs, SNOT side-studs, bars, clips, Technic pins/axles, and hinges) and proposes organization modes tailored to your geometry:

- **Structural Modules / Detachable Sub-Assemblies** — Groups densely connected parts into cohesive modules before final assembly.
- **Vertical Layers / Modular Floors** — Slices tall or multi-story builds into connected vertical stages.
- **Front & Back Halves / Footprint Quadrants / Split by Baseplate** — Divides elongated vehicles or wide multi-baseplate layouts into manageable build chapters.
- **Single Continuous Build** — Generates clean, zero-floating steps in one continuous chapter, still collapsing repeated subassemblies (`2×`, `4×`) into callouts automatically.
- **Keep Existing File Steps** *(shown when your `.io` / `.ldr` / `.mpd` contains `STEP` markers)* — Preserves the exact step boundaries saved in your source file.

---

## Minifigure Steps & Placement

When your model includes minifigures, two dedicated controls appear below Build Organization:

- **Minifigure Steps:** Choose **Exploded** (official stacked callout with alignment arrows, default), **Step-by-Step**, or **Classic**.
- **Minifigure Placement:** Place minifigure builds **At Beginning** (default), per **Bag / Section**, or **Before Placing** them into the scene.

---

## Related Topics

- [Importing Models & the Import Wizard](./importing-models.md)
- [Page Breaks, Merging & Step Notes](../editing/page-breaks-and-layout.md)
- [Troubleshooting & Model Issues](../reference/troubleshooting.md)

---

[← Previous: Importing Models & the Import Wizard](./importing-models.md) · [User Guide](../README.md) · [Next: Navigating Pages & Steps →](./navigating-pages.md)
