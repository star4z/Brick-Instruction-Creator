[User Guide](../README.md) › Editing Your Manual

# Step Camera & Framing

Adjust the viewing angle, underside flip, zoom, and crop of any step—or copy a camera viewpoint across a range of steps—without affecting downstream page layouts.

---

## Automatic Camera Optimization

When your manual is generated, Brick Instruction Works runs global Viterbi optimization to choose canonical 3/4 isometric viewpoints (including underside flips when needed) that keep newly added parts clearly visible while minimizing unnecessary model rotations. Rotation indicator icons appear automatically whenever the viewpoint changes between steps.

---

## Adjusting a Single Step's Camera

Click or tap directly inside any step (away from its newly added parts) to select it (`Step N selected`). Pieces from earlier steps fade strongly so the active step stands out clearly, and live 3D camera controls activate right on the step:

<!-- platform:desktop -->
#### Desktop

![Selected step with live 3D camera controls on Desktop](../../images/guide/desktop/step-mode.png)

- **Orbit 3D model** — **Left-drag** directly on the step to orbit freely. When **Snap** is on (default), releasing snaps to the nearest Top/Bottom elevation and standard 90° isometric angle (`38°`, `142°`, `218°`, `322°`). Turn **Snap** off to lock any custom angle.
- **Zoom 3D model** — Hold **`Alt` + drag** up/down (`⌥ Option` + drag on macOS, configurable in [App Settings](../reference/app-settings.md)) or scroll the **mouse wheel** over the step.
- **Pan 3D camera** — Hold **`Shift` + drag** (configurable in [App Settings](../reference/app-settings.md)) or **right-drag / middle-drag** inside the step.
- **Optional keyboard shortcuts** — Press `Q` / `E` to rotate `−90°` / `+90°`, `F` to flip Top / Bottom, `[` / `]` to switch steps on multi-step pages, `R` to reset, and `Esc` to deselect.
- **Framing & Reset** — Click **Reset** in the top selection bar to restore the automatic camera, or open **`⋯`** in the top-right to switch **Framing** (**Auto**, **Close-Up**, **Regional Crop**, or **Full Model**).
<!-- platform:mobile -->
#### Mobile

![Selected step with live 3D camera controls on Mobile](../../images/guide/mobile/step-mode.png)

- **Orbit 3D model** — **1-finger drag** directly on the step to orbit freely. When **Snap** is on (default), releasing snaps to the nearest Top/Bottom elevation and standard 90° isometric angle. Turn **Snap** off to lock any custom angle.
- **Zoom 3D model** — **2-finger pinch** in or out directly on the selected step.
- **Pan 3D camera** — **2-finger drag** inside the selected step to shift the framing.
- **Framing & Reset** — Tap the **Reset** icon next to **Snap** to restore the automatic camera, or tap **`⋯`** in the top-right to switch **Framing** (**Auto**, **Close-Up**, **Regional Crop**, or **Full Model**).
- **Done** — Tap the `×` on the selection pill or tap blank space outside the page to return to whole-page pan and zoom.
<!-- /platform -->

> **Note:** Camera edits stay bound to that step's semantic `StepId`, so adding or splitting earlier steps never shifts your camera override onto the wrong step.

---

## Applying a Camera Across Multiple Steps

To keep a consistent angle across a sequence of steps, select a step, open **`⋯`** in the top-right, and choose **Apply Camera to Steps…**:

<!-- platform:desktop -->
#### Desktop

![Apply Camera to Steps dialog on Desktop](../../images/guide/desktop/apply-camera-range.png)
<!-- platform:mobile -->
#### Mobile

![Apply Camera to Steps dialog on Mobile](../../images/guide/mobile/apply-camera-range.png)
<!-- /platform -->

- Use the **dual-handle range slider**, quick-select buttons (**This Step Onward**, **This Submodel**, **All Steps**), or toggle individual step rows.
- Optionally check **Also copy Zoom & Framing** to replicate both viewpoint and framing across the selected steps.
- Confirm to apply in one undoable action.

---

## Related Topics

- [Page Breaks, Merging & Step Notes](./page-breaks-and-layout.md)
- [Front Cover & Build Complete Pages](./cover-and-complete-pages.md)
- [Keyboard Shortcuts](../reference/keyboard-shortcuts.md)

---

[← Previous: Navigating Pages & Steps](../getting-started/navigating-pages.md) · [User Guide](../README.md) · [Next: Page Breaks, Merging & Step Notes →](./page-breaks-and-layout.md)
