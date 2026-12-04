[User Guide](../README.md) › Library, Projects & Export

# Saving Projects & Smart Re-Import

Keep your work safe automatically in your browser, archive portable `.biw` project files, and re-import updated models without losing your manual layout.

---

## Automatic Browser Autosave

While you work, Brick Instruction Works automatically saves your active manual to your browser's local **IndexedDB** storage. If you refresh the page, reopen your browser tab, or open another model, your project is saved automatically in **Recent Projects** so you can switch back right where you left off.

> **Tip:** Browser autosave is convenient for active sessions, but always export a `.biw` project file for long-term backups or transferring between desktop and mobile.

---

## Exporting & Opening `.biw` Projects

1. Open the Side Menu and select **Export Project (.biw)** (or press `Ctrl/⌘+S` on desktop).
2. To reopen a saved project later, select **Import Project** on the Welcome screen, select **Import** in the Side Menu (`Ctrl/⌘+O`), or drag and drop the `.biw` file onto the window.
   Projects you worked on recently are listed under **Recent Projects** on the Welcome screen and in the Open dialog, preserving your steps, layout, and edits in this browser (up to 6; use × to remove one).

### What Is Stored Inside a `.biw` File?

A `.biw` file is a self-contained portable archive containing:

- Your source brick model and generated step hierarchy.
- Every semantic per-step override (custom camera angles, zoom/framing, exploded `X/Y/Z` part offsets, forced/hidden placement arrows, hinge poses, pinned page breaks, and step notes).
- Page Setup, Step Range Groups, Cover/Back Cover metadata, creator logos, and active custom theme (including uploaded custom fonts).
- Embedded `.dat` part shapes and printed decals used by the model so the project opens cleanly on another device—even offline.

---

## Smart Re-Import Diffing

Discovered a structural tweak in your MOC after spending time polishing camera angles and page breaks? You don't have to start over:

1. Update and save your `.io`, `.ldr`, or `.mpd` file in BrickLink Studio or your LDraw editor.
2. With your existing manual open in Brick Instruction Works, select **Import** (`Ctrl/⌘+O`) and pick the updated file.
3. Brick Instruction Works matches unchanged steps semantically by their part composition and preserves your camera angles, page breaks, presentation offsets, and theme settings on every matching step.

---

## Related Topics

- [Importing Models & the Import Wizard](../getting-started/importing-models.md)
- [Exporting & Printing](./exporting-and-printing.md)
- [Step Camera & Framing](../editing/camera-and-framing.md)

---

[← Previous: Exporting & Printing](./exporting-and-printing.md) · [User Guide](../README.md) · [Next: App Settings →](../reference/app-settings.md)
