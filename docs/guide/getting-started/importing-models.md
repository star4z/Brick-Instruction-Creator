[User Guide](../README.md) › Getting Started

# Importing Models & the Import Wizard

Bring BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`), or saved `.biw` project files into **Brick Instruction Works** and review your project defaults before generating steps.

---

## Supported File Formats

| Format | Description |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Full support for Studio models, submodels, embedded custom parts, and printed decals (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Single-part and multi-part LDraw files, including `!TEXMAP` / `!DATA` decals and existing `0 STEP` markers. |
| **Brick Instruction Works Project (`.biw`)** | Portable project archive containing your model, step overrides, camera angles, custom themes, fonts, and cached part geometry. |

> **Tip:** Importing a revised `.io` / `.ldr` / `.mpd` over an already-open project triggers [Smart Re-Import Diffing](../library-and-export/saving-and-reimporting.md), preserving camera angles, page breaks, and overrides on unchanged steps.

---

## Missing Parts Check

Before analyzing steps, Brick Instruction Works checks whether every referenced part shape and printed decal is cached in your local Bricks Library. If anything is missing, the **Missing Parts Found** dialog appears:

<!-- platform:desktop -->
#### Desktop

![Missing Parts dialog on Desktop listing unavailable parts before step generation](../../images/guide/desktop/missing-parts.png)
<!-- platform:mobile -->
#### Mobile

![Missing Parts dialog on Mobile listing unavailable parts before step generation](../../images/guide/mobile/missing-parts.png)
<!-- /platform -->

- **Fetch Missing Parts Online** — Downloads official and unofficial LDraw shapes automatically and caches them in your browser for future imports.
- **Import .zip / .dat** — Load shapes directly from a local LDraw archive or `.dat` file.
- **Skip & Continue** — Proceed immediately with placeholder geometry (you can always fetch shapes later from the [Bricks Library](../library-and-export/bricks-library.md)).

---

## The Import Wizard

On fresh model imports, the **Import Wizard** shows a read-only summary of the project-level defaults selected for your new manual:

<!-- platform:desktop -->
#### Desktop

![Import Wizard on Desktop showing Slicing, Theme, Text and Labels, Rendering Style, and Page Format](../../images/guide/desktop/import-wizard.png)
<!-- platform:mobile -->
#### Mobile

![Import Wizard on Mobile showing Slicing, Theme, Text and Labels, Rendering Style, and Page Format](../../images/guide/mobile/import-wizard.png)
<!-- /platform -->

Select any row to customize it before steps are generated — click **Apply** to keep your changes or **Cancel** (or the top-left `←` arrow) to discard them and return to the wizard:

1. **Slicing** — Opens [Step Generation](./step-generation.md) to pick Build Organization and Minifigure options.
2. **Theme** — Opens [Theme Selector & Editor](../styling-and-layout/themes-and-styles.md) to pick a visual preset or custom theme.
3. **Text & Labels** — Opens [Page Setup](../styling-and-layout/page-setup.md) to switch between **Wordless** (default official icon-only mode) and **With Text Labels**.
4. **Rendering Style** — Opens [Style & Themes](../styling-and-layout/themes-and-styles.md) to configure lighting (`Flat`, `Standard`, `Studio`), part outlines, fade on earlier parts, and placement arrows.
5. **Page Format** — Opens [Page Setup](../styling-and-layout/page-setup.md) to pick `Screen Fit` or a physical print size (`Letter`, `A4`, custom) and orientation.

When ready, click or tap **Generate Manual**.

> **Tip:** You can set **Show Import Wizard on Import** to `Always`, `When Needed`, or `Never` in [App Settings](../reference/app-settings.md).

---

## Related Topics

- [Step Generation & Slicing](./step-generation.md)
- [Bricks Library](../library-and-export/bricks-library.md)
- [Saving Projects & Smart Re-Import](../library-and-export/saving-and-reimporting.md)

---

[← Previous: Welcome & Workspace Tour](./welcome-and-workspace.md) · [User Guide](../README.md) · [Next: Step Generation & Slicing →](./step-generation.md)
