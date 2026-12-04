[User Guide](../README.md) › Settings & Reference

# App Settings

Configure browser-wide preferences for new manuals, the Import Wizard, editor appearance, default creator branding, measurement units, and missing-parts handling.

---

## Opening Settings

Open **Settings** from the Side Menu (available both on the Welcome screen and while a model is open):

<!-- platform:desktop -->
#### Desktop

![App Settings modal on Desktop](../../images/guide/desktop/settings.png)
<!-- platform:mobile -->
#### Mobile

![App Settings sheet on Mobile](../../images/guide/mobile/settings.png)
<!-- /platform -->

> **Note:** App Settings are stored in your browser and apply only to future imports or workspace chrome—they never modify existing `.biw` project files.

---

## Settings Reference

### New Manual Defaults

- **Built-in** *(default)* — Start every new import with `Classic Blue` (Flat lighting, Outline All Parts, No Fade), a region-appropriate paper size (`US Letter` in Letter-standard regions such as the United States, Canada, and Mexico, or `A4` elsewhere), `Landscape`, `Auto` grid, `Wordless`, and standard booklet pages enabled.
- **Custom Defaults** — Choose your own default theme (including custom themes, with a direct link to the Theme Editor), paper format, orientation, grid, margins, page number position (`Bottom Right` or `Outside Edge (Booklet)`), Wordless mode, and included pages. When a model is open, select **Copy from Current Project** to capture its settings in one click.
- **Remember Last Used** — Carry over your most recent project's layout and theme choices into the next import.

### Show Import Wizard on Import

- **Always** *(default)* — Show the Import Wizard on every fresh model import.
- **When Needed** — Open the wizard only when the model has existing `STEP` markers, submodels, or suggested subdivision sections.
- **Never** — Immediately generate the manual using your resolved defaults.

### Creator & Cover Defaults

- **Default Creator Logo** — Upload a logo image (up to 2 MB) applied automatically to the Front Cover of every newly imported manual.
- **Default Cover Subtitle** — Optional default subtitle (for example, `Designed by Your Studio`) applied to new manuals.

### Editor & Workspace

- **Language** — Choose from 29 built-in languages (including right-to-left Arabic). On first visit or after resetting settings, the language automatically defaults to match your browser's language and region. The Side Menu's **User Guide** link also opens the manual in your selected language.
- **Appearance** — Switch editor chrome between **System**, **Light**, and **Dark** (independent of your manual's page theme).
- **Measurement Units** — Choose **Inches (`in`)** or **Centimeters (`cm`)** for paper size readouts and custom dimensions. On first visit, this automatically defaults to **Inches (`in`)** in imperial regions (such as the United States) and **Centimeters (`cm`)** in metric regions.
- **Desktop Side Menu on Startup** — Choose **Expanded**, **Collapsed**, or **Remember**.
- **2-Finger Drag Key (Pan 3D / Part Depth)** — Choose which modifier key + mouse drag (`Shift`, `Alt` / `⌥ Option`, `Ctrl` / `⌘ Cmd`, or `Space`; default `Shift`) pans the 3D step camera and moves selected parts in depth on desktop.
- **Pinch / Twist Key (Zoom / Part Tilt)** — Choose which modifier key + mouse drag (`Shift`, `Alt` / `⌥ Option`, `Ctrl` / `⌘ Cmd`, or `Space`; default `Alt` / `⌥ Option`) zooms the manual page, 3D step model, or Cover model (drag up/down) and tilts selected parts (drag left/right) on desktop. Picking the same key as the other gesture automatically swaps them to prevent conflicts.
- **Keyboard Shortcuts** — Opens the customizable [Keyboard Shortcuts](./keyboard-shortcuts.md) dialog.

### Bricks Library & Missing Parts

- **Bricks Library** — Opens the local [Bricks Library](../library-and-export/bricks-library.md) to browse, preview, fetch, or import LDraw parts.
- **Missing Parts on Import** — Choose **Ask First** *(default)*, **Fetch Automatically**, or **Never Fetch** when an imported model references parts not yet cached locally.

### Debug Report

At the bottom of Settings, **Debug Report** outputs a sequential log of every transformation applied to the active manual, along with your device model, OS version, browser name & version, and screen orientation:

- **Quick Bug Capture** — Choose **Off** *(default)*, **Copy Report**, or **GitHub** to show a floating bug button in the bottom-left (above navigation controls and available over modals and popovers). **Copy Report** downloads a `.png` screenshot of the current screen and copies the full debug report to your clipboard; **GitHub** copies the `.png` screenshot to your clipboard (without a file download popup) and opens a pre-filled GitHub Bug Report so you can paste the screenshot directly into the issue.
- **View Debug Report** — Opens a scrollable monospace report listing environment info, the imported file name, all settings used on import, every subsequent manual modification (with timestamps and affected pages), full and partial step regenerations (method, pacing, subdivision, conflict policy, and before/after pages), Undo/Redo actions, and session restores.
- **Copy Report** / **Download (.txt)** / **JSON** — Copy the formatted report to your clipboard or download it as plain text or JSON.
- **Report Bug on GitHub** — Generates the latest debug report and opens a new GitHub Bug Report with the file type, browser/device info, and debug report already filled in.

### Reset Settings

Select **Reset Settings** in the bottom-left corner to restore all app preferences to factory defaults. Your saved Bricks Library shapes, custom themes, and custom keyboard shortcuts are preserved.

---

## Related Topics

- [Importing Models & the Import Wizard](../getting-started/importing-models.md)
- [Themes & Visual Styles](../styling-and-layout/themes-and-styles.md)
- [Keyboard Shortcuts](./keyboard-shortcuts.md)

---

[← Previous: Saving Projects & Smart Re-Import](../library-and-export/saving-and-reimporting.md) · [User Guide](../README.md) · [Next: Keyboard Shortcuts →](./keyboard-shortcuts.md)
