[User Guide](../README.md) › Editing Your Manual

# Step Camera & Framing

Adjust the viewing angle, underside flip, zoom, and crop of any step—or copy a camera viewpoint across a range of steps—without affecting downstream page layouts.

---

## Automatic Camera Optimization

When your manual is generated, Brick Instruction Works runs global Viterbi optimization to choose canonical 3/4 isometric viewpoints (including underside flips when needed) that keep newly added parts clearly visible while minimizing unnecessary model rotations. Rotation indicator icons appear automatically whenever the viewpoint changes between steps.

---

## Adjusting a Single Step's Camera

1. Navigate to a step page and select **Step** in the bottom Mode Dock (or press `3` on desktop).
2. On multi-step pages, select a step chip (`Step 12`, `Step 13`, …) or press `[` / `]` to choose which step to edit.
3. Make sure the **Camera** tab is selected:

<!-- platform:desktop -->
#### Desktop

![Step Mode Camera tab on Desktop](../../images/guide/desktop/step-mode.png)
<!-- platform:mobile -->
#### Mobile

![Step Mode Camera tab on Mobile](../../images/guide/mobile/step-mode.png)
<!-- /platform -->

From the **Camera** tab, you can:

- **Drag 3D model to orbit** — Drag directly on the step's 3D build to lock any custom angle.
- **View (`Top` / `Bottom`)** (`F`) — Flip between top (`+30°`) and underside (`−30°`) viewpoints.
- **Rotate (`−90°` / `+90°`)** (`Q` / `E`) — Rotate cleanly between canonical 90° isometric viewpoints.
- **Zoom (`−` / `+`)** — Zoom the active build closer or further inside its step slot.
- **Framing** — Choose **Auto**, **Close-Up**, **Regional Crop** (focuses tightly on where new parts attach), or **Full Model**.
- **Reset** (`R`) — Appears beside the rotation buttons whenever a custom camera override is active to restore the automatic camera.

> **Note:** Camera edits stay bound to that step's semantic `StepId`, so adding or splitting earlier steps never shifts your camera override onto the wrong step.

---

## Applying a Camera Across Multiple Steps

To keep a consistent angle across a sequence of steps, select **Apply Camera to Steps…** at the bottom of the Camera card (on mobile, tap **More ⌄** first to reveal Zoom, Framing, and Apply Camera to Steps):

<!-- platform:desktop -->
#### Desktop

![Apply Camera to Steps dialog on Desktop](../../images/guide/desktop/apply-camera-range.png)
<!-- platform:mobile -->
#### Mobile

![Apply Camera to Steps dialog on Mobile](../../images/guide/mobile/apply-camera-range.png)
<!-- /platform -->

- Use the **dual-handle range slider**, quick-select buttons (**This Step Onward**, **This Submodel**, **All Steps**), or toggle individual step rows (hold `Shift` on desktop for quick ranges).
- Optionally check **Also copy Zoom & Framing** to replicate both viewpoint and framing across the selected steps.
- Confirm to apply in one undoable action.

---

## Related Topics

- [Page Breaks, Merging & Step Notes](./page-breaks-and-layout.md)
- [Front Cover & Build Complete Pages](./cover-and-complete-pages.md)
- [Keyboard Shortcuts](../reference/keyboard-shortcuts.md)

---

[← Previous: Navigating Pages & Steps](../getting-started/navigating-pages.md) · [User Guide](../README.md) · [Next: Page Breaks, Merging & Step Notes →](./page-breaks-and-layout.md)
