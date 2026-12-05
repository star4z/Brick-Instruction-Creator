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

## Step Generation & Section Organization

Step Generation separates **how individual steps are built** from **how the model is divided into sections**:

- **Step Generation — Method:** Choose **Auto** (balanced chassis-first steps), **Layer-by-Layer** (bottom-up horizontal passes), or **File Steps** *(when your `.io` / `.ldr` / `.mpd` contains `STEP` markers)*.
- **Step Generation — Pacing:** Choose **Detailed** (fewer parts per step), **Standard** (default), or **Compact** (more parts per step).
- **Section Organization** *(shown whenever multi-section slicing applies)*: Brick Instruction Works analyzes your model's physical snap graph (studs, anti-studs, SNOT side-studs, bars, clips, Technic pins/axles, and hinges) and proposes organization modes tailored to your geometry:
  - **Structural Modules / Detachable Sub-Assemblies** — Groups densely connected parts into cohesive modules before final assembly.
  - **Vertical Layers / Modular Floors** — Slices tall or multi-story builds into connected vertical stages.
  - **Front & Back Halves / Footprint Quadrants / Split by Baseplate** — Divides elongated vehicles or wide multi-baseplate layouts into manageable build chapters.
  - **Single Continuous Build** — Generates clean, zero-floating steps in one continuous chapter, still collapsing repeated subassemblies (`2×`, `4×`) into callouts automatically.

---

## Regenerating Selected Steps (Subsections & Mixed Methods)

After a manual is generated, you can regenerate **only a subsection of steps** without discarding earlier or later work—or mix different generation methods across different sections of the same manual:

- **From Step Generation:** Switch **Scope** from **Entire Manual** to **Selected Steps**, then tap **Choose Steps…** to select any contiguous or discontinuous range in **Pages & Steps** (including a **To End** shortcut to select from any step through the end of the manual).
- **From Pages & Steps:** Tap **Select**, pick the steps you want to rebuild, and tap **Regenerate Steps…**.
- **Faded Context 3D Preview:** Parts outside your selection appear faded so you can see exactly which portion of the model will be regenerated, and Build Organization options adapt specifically to those selected parts.
- **Protecting Edited Steps:** If your selection contains steps you previously edited (merged, split, moved parts, custom cameras, nudges, page/bag breaks, or notes), choose how to handle them:
  - **Stop before #N** — Regenerates only the steps between your start point and the edited step, leaving the edited step and everything after it untouched.
  - **Keep Edited** — Keeps every edited step inside the selection intact and regenerates only the unedited steps around them.
  - **Overwrite** — Regenerates all selected steps, replacing edits inside the selection (undoable with `Ctrl/⌘+Z`).

---

## Minifigure Steps & Placement

When your model includes minifigures, two dedicated controls appear below Build Organization:

- **Minifigure Steps:** Choose **Exploded** (official stacked callout with alignment arrows, default), **Step-by-Step**, or **Classic**.
- **Minifigure Placement:** Place minifigure builds per **Bag / Section** (default), **At Beginning**, or **Before Placing** them into the scene. Each minifigure built for a bag or section is also added into the model as that section is completed. In the 3D preview's **Section Colors** mode, minifigures automatically color-code to match where they are built—matching their host section when built per **Bag / Section** or **Before Placing**, or using their own color when built **At Beginning**.

---

## Related Topics

- [Importing Models & the Import Wizard](./importing-models.md)
- [Page Breaks, Merging & Step Notes](../editing/page-breaks-and-layout.md)
- [Troubleshooting & Model Issues](../reference/troubleshooting.md)

---

[← Previous: Importing Models & the Import Wizard](./importing-models.md) · [User Guide](../README.md) · [Next: Navigating Pages & Steps →](./navigating-pages.md)
