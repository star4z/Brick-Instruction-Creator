[User Manual](../README.md) › Getting Started

# Importing Models & the Import Wizard

Bring BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`), or saved `.biw` project files into **Brick Instruction Works** and review your project defaults before generating steps.

---

## Supported File Formats

| Format | Description |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Full support for Studio models, submodels, embedded custom parts, and printed decals (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Single-part and multi-part LDraw files, including `!TEXMAP` / `!DATA` decals and existing `0 STEP` markers. |
| **Brick Instruction Works Project (`.biw`)** | Portable project archive containing your model, step overrides, camera angles, custom themes, fonts, and cached part geometry. |

### How to Import a File

1. From the Welcome screen, click **Import Model File** or drag and drop a file onto the sheet.
2. When a model is already open, click **Import Model or Project…** in the Side Menu (or press `Ctrl/⌘+O`).

> **Tip:** Importing a revised `.io`/`.ldr`/`.mpd` over an open project triggers [Smart Re-Import Diffing](../library-and-export/saving-and-reimporting.md), preserving camera angles, page breaks, and overrides on unchanged steps.

---

## Missing Parts Check

Before analyzing steps, Brick Instruction Works checks whether every referenced part shape and printed decal is available in your browser's local Bricks Library. If anything is missing, the **Missing Parts** dialog appears:

![Missing Parts dialog listing unavailable parts before step generation](../../images/manual/23-missing-parts.png)

From this dialog, you can:

- **Fetch Missing Parts** — Download official and unofficial LDraw shapes automatically from online mirrors (cached locally in your browser for future imports).
- **Skip & Continue** — Proceed immediately using clean placeholder geometry for missing parts (you can always fetch or import `.dat` files later in the [Bricks Library](../library-and-export/bricks-library.md)).
- **Cancel** — Abort the import without modifying any open project.

> **Note:** You can change this prompt to **Fetch Automatically** or **Never Fetch** in [App Settings](../reference/app-settings.md).

---

## The Import Wizard

On fresh model imports, the **Import Wizard** shows a read-only summary of the project-level defaults that will be applied to your new manual:

![Import Wizard showing Slicing, Theme, Text & Labels, Rendering Style, and Page Format defaults](../../images/manual/02-import-wizard.png)

Click any row to customize it before steps are generated (each setup page includes a top-left `←` back arrow to return to the wizard):

1. **Slicing** — Opens [Step Generation](./step-generation.md) to choose Build Organization and Minifigure options.
2. **Theme** — Opens [Theme Selector & Editor](../styling-and-layout/themes-and-styles.md) to pick a visual preset or custom theme.
3. **Text & Labels** — Opens [Page Setup](../styling-and-layout/page-setup.md) to switch between **Wordless** (default official icon-only mode) and **With Text Labels**.
4. **Rendering Style** — Opens [Style & Themes](../styling-and-layout/themes-and-styles.md) to configure lighting (`Flat`, `Standard`, `Studio`), part outlines, fade on earlier parts, and placement arrows.
5. **Page Format** — Opens [Page Setup](../styling-and-layout/page-setup.md) to pick `Screen Fit` or a physical print size (`Letter`, `A4`, custom) and orientation.

When everything looks right, click **Generate Manual**.

> **Tip:** Want to skip the wizard for simple models or always jump straight into the workspace? Configure **Show Import Wizard on Import** (`Always`, `When Needed`, or `Never`) in [App Settings](../reference/app-settings.md).

---

## Related Topics

- [Step Generation & Slicing](./step-generation.md)
- [Bricks Library](../library-and-export/bricks-library.md)
- [Saving Projects & Smart Re-Import](../library-and-export/saving-and-reimporting.md)

---

[← Previous: Welcome & Workspace Tour](./welcome-and-workspace.md) · [User Manual](../README.md) · [Next: Step Generation & Slicing →](./step-generation.md)
