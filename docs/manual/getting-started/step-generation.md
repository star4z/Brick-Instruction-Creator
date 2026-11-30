[User Manual](../README.md) › Getting Started

# Step Generation & Slicing

Control how **Brick Instruction Works** divides your brick model into buildable chapters, subassemblies, and minifigure instructions.

---

## Opening Step Generation

- **During import:** Click the **Slicing** row inside the [Import Wizard](./importing-models.md).
- **After import:** Click **Step Generation** in the left Side Menu to reorganize and regenerate steps anytime.

![Step Generation modal with 3D model preview, Build Organization options, and Minifigure controls](../../images/manual/03-step-generation.png)

---

## Interactive 3D Slicing Preview

The left half of the dialog renders a live 3D preview of your model:

- **Drag** to orbit, **scroll / pinch** to zoom, and **pan** to inspect every side.
- When you select a multi-section proposal (for large or elongated models), sections gently explode apart so you can see exactly where chapter boundaries fall.
- Click the **palette button** in the top-right corner of the 3D viewport to toggle between **section colors** (highlighting each chapter) and **brick colors**.

---

## Build Organization Options

Brick Instruction Works analyzes your model's physical snap graph (studs, anti-studs, SNOT side-studs, bars, clips, Technic pins/axles, and hinges) and offers the most appropriate organization modes:

- **Single Continuous Build** — Generates clean, zero-floating steps in one continuous build sequence, automatically extracting repeated subassemblies (`2×`, `4×`) and SNOT modules into callouts.
- **Keep Existing File Steps** *(shown when your `.io`/`.ldr`/`.mpd` contains `STEP` markers)* — Preserves the exact step boundaries saved in your source file without re-slicing.
- **Automatic Subdivision Proposals** *(shown for large, tall, or elongated models)* — Depending on geometry, you may also see:
  - **Detachable Sub-Assemblies** — Separates natural modular sections connected by minimal clutch points.
  - **Modular Floors** — Slices multi-story buildings cleanly by floor level.
  - **Front & Back Halves** or **Footprint Quadrants** — Divides long vehicles or wide layouts into manageable build chapters.
  - **Split by Baseplate** — Organizes multi-baseplate builds one baseplate at a time.

---

## Minifigure Steps & Placement

When your model includes minifigures, two dedicated controls appear below Build Organization:

### Minifigure Steps

- **Exploded** *(default)* — Official stacked minifigure callout with neck-stud-centered alignment arrows.
- **Step-by-Step** — Builds each minifigure across sequential steps.
- **Classic** — Compact single-step minifigure assembly.

### Minifigure Placement

- **At Beginning** *(default)* — Places minifigure builds at the start of the manual, matching modern official booklets.
- **Bag / Section** — Groups each minifigure with its matching build section or baseplate.
- **Before Placing** — Inserts each minifigure build immediately before it is placed into the scene.

---

## Related Topics

- [Importing Models & the Import Wizard](./importing-models.md)
- [Page Breaks, Merging & Step Notes](../editing/page-breaks-and-layout.md)
- [Troubleshooting & Model Issues](../reference/troubleshooting.md)

---

[← Previous: Importing Models & the Import Wizard](./importing-models.md) · [User Manual](../README.md) · [Next: Navigating Pages & Steps →](./navigating-pages.md)
