[User Guide](../README.md) › Editing Your Manual

# Parts, Offsets, Arrows & Hinges

Select individual parts inside a step to nudge exploded placement offsets, toggle placement arrows, adjust hinge tilt angles, or move parts into neighboring steps—without altering canonical model geometry.

---

## Selecting Parts Directly

You no longer need to switch modes before editing parts—click or tap any highlighted new part directly in a step's 3D view, or click/tap a part chip in the step's Parts Box to select all matching parts in that step. Click or tap additional parts to multi-select (`2 parts selected`).

<!-- platform:desktop -->
#### Desktop

![Selected parts active on a Desktop step page](../../images/guide/desktop/parts-mode.png)

- **Move in screen plane** — **Left-drag** directly on the step to reposition selected parts in 3D.
- **Move in depth** — Hold **`Shift` + drag** up/down (configurable in [App Settings](../reference/app-settings.md)) or **right-drag / middle-drag**.
- **Adjust tilt** — Hold **`Alt` + drag** left/right (`⌥ Option` + drag on macOS, configurable in [App Settings](../reference/app-settings.md)) or scroll the **mouse wheel**.
- **Snap & Reset** — When **Snap** is on (default), releasing snaps offsets to 1-stud increments and tilt to `15°` increments. Click **Reset** in the top selection bar to restore default placement.
- **Keyboard & fine controls** — Press **`Shift+↑` / `Shift+↓` / `Shift+←` / `Shift+→`** (`⇧+Arrow` on macOS) to nudge in 1-stud increments, **`A`** to toggle placement arrows, **`Esc`** to deselect, or open **`⋯`** in the top-right for fine controls and step splitting.
<!-- platform:mobile -->
#### Mobile

![Selected parts active on a Mobile step page](../../images/guide/mobile/parts-mode.png)

- **Move in screen plane** — **1-finger drag** directly on the step to reposition selected parts in 3D.
- **Adjust depth & tilt** — **2-finger drag** up/down to move in depth, and **2-finger twist** to adjust tilt.
- **Snap & Reset** — When **Snap** is on (default), releasing snaps offsets to 1-stud increments and tilt to `15°` increments. Tap the **Reset** icon next to **Snap** to restore default placement.
- **Fine controls & step actions** — Tap **`⋯`** in the top-right for precision nudges, placement arrow toggle, and splitting or moving parts between steps. Tap `×` on the selection pill or tap outside the page when done.
<!-- /platform -->

---

## What You Can Do With Selected Parts

### 1. Exploded Visual Offsets (`X / Y / Z`)

- Offset newly placed parts slightly away from their resting position to clarify tight insertions or stacked assemblies.
- Offsets are purely visual for that step—on the very next step, the parts sit in their exact canonical coordinates.

### 2. Toggle Placement Arrows

- Brick Instruction Works automatically adds official-style placement arrows for Step 1 attachments, lateral insertions, occluded attachments, same-color camouflage, and small details.
- Toggle **Placement Arrow** from the **`⋯`** menu (or press **`A`** on desktop) to explicitly force or hide a placement arrow on selected parts.

### 3. Articulate Hinges & Tilts

- For hinged or articulated assemblies, adjust the presentation tilt angle so builders can see open vs. closed positions clearly, with automatic curved articulation arrows.

### 4. Split or Reassign Parts Between Steps

- Open **`⋯`** to move selected parts into a **new step before** or **new step after** the current step, move them into an adjacent step, or extract them into a submodel.
- Because downstream overrides bind to semantic `StepId`s, splitting a step on page 2 will not scramble camera angles or page breaks on later pages.

---

## Related Topics

- [Step Camera & Framing](./camera-and-framing.md)
- [Page Breaks, Merging & Step Notes](./page-breaks-and-layout.md)
- [Themes & Visual Styles](../styling-and-layout/themes-and-styles.md)

---

[← Previous: Page Breaks, Merging & Step Notes](./page-breaks-and-layout.md) · [User Guide](../README.md) · [Next: Front Cover & Build Complete Pages →](./cover-and-complete-pages.md)
