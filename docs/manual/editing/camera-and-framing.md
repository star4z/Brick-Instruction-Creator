[User Manual](../README.md) › Editing Your Manual

# Step Camera & Framing

Adjust the viewing angle, underside flip, zoom, and crop of any step—or copy a camera viewpoint across a range of steps—without affecting downstream page layouts.

---

## Automatic Camera Optimization

When your manual is generated, Brick Instruction Works runs global Viterbi optimization to choose canonical 3/4 isometric viewpoints (including underside flips when needed) that keep newly added parts clearly visible while minimizing unnecessary model rotations. Rotation indicator icons appear automatically whenever the viewpoint changes between steps.

---

## Adjusting a Single Step's Camera

1. Navigate to a step page and click **Step** in the bottom Mode Dock (or press `3`).
2. On multi-step pages, click a step chip (`Step 1`, `Step 2`, …) or press `[` / `]` to choose which step to edit.
3. Make sure the **Camera** tab is selected:

![Step Mode floating card with live 3D drag-to-orbit, Top/Bottom view, rotate buttons, zoom, framing, and Apply Camera to Steps](../../images/manual/07-step-mode.png)

From the **Camera** tab, you can:

- **Drag 3D model to orbit** — Click and drag directly on the step's 3D build to lock any custom angle.
- **View (`Top` / `Bottom`)** (`F`) — Flip between top (`+30°`) and underside (`−30°`) viewpoints.
- **Rotate (`−90°` / `+90°`)** (`Q` / `E`) — Rotate smoothly between canonical 90° isometric viewpoints.
- **Zoom (`−` / `+`)** — Zoom the active model closer or further inside its step slot.
- **Framing** — Choose between **Auto**, **Close-Up**, **Regional Crop** (tightly focuses on the area where new parts attach), or **Full Model**.
- **Reset** (`R`) — Appears beside the rotation buttons whenever a custom camera override is active so you can restore the automatic camera in one click.

> **Note:** Notice the `This Step` scope badge—camera edits stay bound to that step's semantic `StepId`, so adding or splitting earlier steps never shifts your camera override onto the wrong step.

---

## Applying a Camera Across Multiple Steps

To keep a consistent angle across a sequence of steps, click **Apply Camera to Steps…** at the bottom of the Camera card:

![Apply Camera to Steps dialog for copying a viewpoint across a step range](../../images/manual/08-apply-camera-range.png)

- Use the **dual-handle range slider**, quick-select buttons (**This Step Onward**, **This Submodel**, **All Steps**), or click / `Shift+Click` individual step rows to build contiguous or discontinuous selections.
- Optionally check **Also copy Zoom & Framing** to replicate both viewpoint and framing across the selected steps.
- Click **Apply Camera to N Steps** to apply in a single undoable action.

---

## Related Topics

- [Page Breaks, Merging & Step Notes](./page-breaks-and-layout.md)
- [Front Cover & Build Complete Pages](./cover-and-complete-pages.md)
- [Keyboard Shortcuts](../reference/keyboard-shortcuts.md)

---

[← Previous: Navigating Pages & Steps](../getting-started/navigating-pages.md) · [User Manual](../README.md) · [Next: Page Breaks, Merging & Step Notes →](./page-breaks-and-layout.md)
