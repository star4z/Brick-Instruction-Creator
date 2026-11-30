[User Guide](../README.md) › Editing Your Manual

# Parts, Offsets, Arrows & Hinges

Select individual parts inside a step to nudge exploded placement offsets, toggle placement arrows, adjust hinge tilt angles, or move parts into neighboring steps—without altering canonical model geometry.

---

## Entering Parts Mode

1. Navigate to any step page and select **Parts** in the bottom Mode Dock (or press `2` on desktop).
2. On multi-step pages, choose which step is active.
3. Click or tap one or more parts directly in the 3D step view—or tap an entry in the step's Parts Box to select all matching parts in that step:

<!-- platform:desktop -->
#### Desktop

![Parts Mode active on a Desktop step page](../../images/guide/desktop/parts-mode.png)
<!-- platform:mobile -->
#### Mobile

![Parts Mode active on a Mobile step page](../../images/guide/mobile/parts-mode.png)
<!-- /platform -->

> **Tip:** Press `Esc` (or tap blank space outside the page) to clear your selection and return to **Pan** mode.

---

## What You Can Do With Selected Parts

### 1. Nudge Exploded Visual Offsets (`X / Y / Z`)

- Offset newly placed parts slightly away from their resting position to clarify tight insertions or stacked assemblies.
- Use the on-screen offset controls—or on desktop press **`Shift+↑` / `Shift+↓` / `Shift+←` / `Shift+→`** (`⇧+Arrow` on macOS) to nudge selected parts in 1-stud increments.
- Offsets are purely visual for that step—on the very next step, the parts sit in their exact canonical coordinates.

### 2. Toggle Placement Arrows (`A`)

- Brick Instruction Works automatically adds LEGO-authentic placement arrows for Step 1 attachments, lateral insertions, occluded attachments, same-color camouflage, and small details.
- Press **`A`** on desktop (or use the Parts Mode toggle) to explicitly force or hide a placement arrow on selected parts.

### 3. Articulate Hinges & Tilts

- For hinged or articulated assemblies, adjust the presentation tilt angle so builders can see open vs. closed positions clearly, with automatic curved articulation arrows.

### 4. Split or Reassign Parts Between Steps

- Move selected parts into a **new step before** or **new step after** the current step, or move them into an adjacent step.
- Because downstream overrides bind to semantic `StepId`s, splitting a step on page 2 will not scramble camera angles or page breaks on pages 3–199.

---

## Related Topics

- [Step Camera & Framing](./camera-and-framing.md)
- [Page Breaks, Merging & Step Notes](./page-breaks-and-layout.md)
- [Themes & Visual Styles](../styling-and-layout/themes-and-styles.md)

---

[← Previous: Page Breaks, Merging & Step Notes](./page-breaks-and-layout.md) · [User Guide](../README.md) · [Next: Front Cover & Build Complete Pages →](./cover-and-complete-pages.md)
