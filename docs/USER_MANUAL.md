# Brick Instruction Works — User Manual

**Brick Instruction Works** converts BrickLink Studio (`.io`) and LDraw (`.ldr` / `.mpd`) brick models into clean, buildable, publication-ready instruction manuals directly in your browser. Every camera angle, presentation offset, callout, and page break binds to a stable semantic step ID rather than a page index—so editing an early step or re-importing an updated model never scrambles downstream pages.

> **Live Web App:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)

---

## Table of Contents

1. [Getting Started & Welcome Screen](#1-getting-started--welcome-screen)
2. [Importing a Model & the Import Wizard](#2-importing-a-model--the-import-wizard)
   - [Missing Parts Check](#missing-parts-check)
   - [Import Wizard](#import-wizard)
   - [Step Generation (Slicing & Minifigures)](#step-generation-slicing--minifigures)
3. [Navigating the Workspace](#3-navigating-the-workspace)
   - [Front Cover & Manual Pages](#front-cover--manual-pages)
   - [Step Pages](#step-pages)
   - [Pages & Steps Overview](#pages--steps-overview)
4. [Editing Steps, Cameras & Parts](#4-editing-steps-cameras--parts)
   - [Step Mode (Camera, Layout & Page Breaks)](#step-mode-camera-layout--page-breaks)
   - [Apply Camera to Steps](#apply-camera-to-steps)
   - [Parts Mode (Offsets, Arrows, Hinges & Splitting)](#parts-mode-offsets-arrows-hinges--splitting)
   - [Undo & Redo](#undo--redo)
5. [Styling & Custom Themes](#5-styling--custom-themes)
   - [Theme Selector](#theme-selector)
   - [Theme Editor](#theme-editor)
6. [Page Setup & Parts List Setup](#6-page-setup--parts-list-setup)
   - [Page Setup](#page-setup)
   - [Parts List (BOM) Setup](#parts-list-bom-setup)
7. [Bricks Library](#7-bricks-library)
8. [Exporting, Printing & Saving Projects](#8-exporting-printing--saving-projects)
   - [Export & Print Options](#export--print-options)
   - [Saving & Reopening Projects (`.biw`)](#saving--reopening-projects-biw)
9. [App Settings](#9-app-settings)
10. [Keyboard Shortcuts](#10-keyboard-shortcuts)
11. [Mobile & Touch Ergonomics](#11-mobile--touch-ergonomics)
12. [Troubleshooting & Model Issues](#12-troubleshooting--model-issues)

---

## 1. Getting Started & Welcome Screen

When you open **Brick Instruction Works**, you land on the Welcome screen with the docked left **Side Menu** (expanded by default on desktop and collapsible anytime via the top-left menu button or `M`).

![Welcome screen with docked side menu and import actions](./images/manual/01-welcome.png)

From the Welcome screen, you can:

- **Import Model File** — Select a BrickLink Studio (`.io`) or LDraw (`.ldr`, `.mpd`) file from your device.
- **Import Project** — Reopen a previously saved **Brick Instruction Works** project (`.biw`) with all custom camera angles, page breaks, themes, and embedded parts intact.
- **Drag & Drop** — Drop any `.io`, `.ldr`, `.mpd`, or `.biw` file anywhere onto the Welcome card.
- **Side Menu Tools** — Open the **Bricks Library** (`K`), **Keyboard Shortcuts** (`?`), or **Settings** before loading a model.

> **Offline & Private by Default:** All parsing, 3D rendering, PDF generation, and project autosaving happen 100% locally in your browser. Your models are never uploaded to a server.

---

## 2. Importing a Model & the Import Wizard

### Missing Parts Check

If your model references LDraw part shapes or printed decals that are not yet cached in your browser's local Bricks Library, Brick Instruction Works pauses before step generation to list the missing parts. You can fetch them automatically from official and unofficial LDraw mirrors, import a local LDraw library, or skip and continue with placeholder shapes. You can configure this prompt behavior under **Settings → Missing Parts on Import**.

### Import Wizard

On fresh model imports, the **Import Wizard** displays a clean, read-only summary of the project-level defaults that will be used to build your manual:

![Import Wizard showing Slicing, Theme, Text & Labels, Rendering Style, and Page Format defaults](./images/manual/02-import-wizard.png)

- **Slicing** — Opens **Step Generation** to pick how the model is organized into chapters and steps.
- **Theme** — Opens **Style & Themes** to pick a built-in or custom visual theme.
- **Text & Labels** — Opens **Page Setup** to toggle between **Wordless** (official LEGO-style icon-only instructions, enabled by default) and **With Text Labels**.
- **Rendering Style** — Opens **Style & Themes** to adjust lighting (`Flat`, `Standard`, or `Studio`), part outlines, fade on earlier parts, and placement arrows.
- **Page Format** — Opens **Page Setup** to choose `Screen Fit` or a physical paper size (`Letter`, `A4`, custom dimensions) and orientation.

Click any row to customize it (each sub-page includes a top-left back arrow to return to the wizard), then click **Generate Manual**.

### Step Generation (Slicing & Minifigures)

Clicking **Slicing** in the Import Wizard—or **Step Generation** in the Side Menu after import—opens the interactive 3D **Step Generation — Slicing** screen:

![Step Generation modal with 3D model preview, Build Organization options, and Minifigure controls](./images/manual/03-step-generation.png)

- **3D Preview** — Drag to orbit, scroll/pinch to zoom, and pan around your model. For multi-section proposals, the preview explodes sections so you can inspect how chapters divide. Use the palette button in the top-right corner of the viewport to toggle between section colors and brick colors.
- **Build Organization** — Choose **Single Continuous Build** (recommended for compact models), **Keep Existing File Steps** (when your `.io`/`.ldr`/`.mpd` file already has `STEP` markers you want to preserve), or an automatic subdivision proposal for large/elongated models (such as **Detachable Sub-Assemblies**, **Modular Floors**, **Front & Back Halves**, **Footprint Quadrants**, or **Split by Baseplate**).
- **Minifigure Steps** — Choose how minifigures are presented:
  - **Exploded** — Official stacked callout with alignment arrows.
  - **Step-by-Step** — Dedicated sequential assembly steps.
  - **Classic** — Compact single-step minifigure build.
- **Minifigure Placement** — Place minifigure builds **At Beginning**, per **Bag / Section**, or **Before Placing** them into the scene.

---

## 3. Navigating the Workspace

Once generated, the manual page becomes the hero of the workspace.

### Front Cover & Manual Pages

![Front Cover page in the live workspace with docked side menu, top-right quick actions, and bottom dock](./images/manual/04-cover-page.png)

Key workspace controls:

1. **Left Side Menu (`M`)** — Shows the active model summary (part count, step count, page count, and **Close Model**), file actions (**Import Model or Project…**, **Export Project (.biw)**, and **Model Issues** when warnings exist), **Page & Export** links, **Step Generation**, **Bricks Library**, **Keyboard Shortcuts**, and **Settings**.
2. **Top-Right Action Bar** — Quick access to **Undo** / **Redo**, **Style** (`T`), and **Export** (`Ctrl/⌘+P`).
3. **Mode Dock (above the page bar)** — Switches interaction modes for the active page:
   - On Cover & Build Complete pages: **Pan** (`1`) | **Camera** (`3`) | **Page** (`4`).
   - On Step pages: **Pan** (`1`) | **Parts** (`2`) | **Step** (`3`).
4. **Bottom Navigation & Zoom Bar** — First/previous/next/last page buttons (`←` / `→`, `Home` / `End`), a swipeable **Page Pill** (swipe left/right to turn pages, or click to open **Pages & Steps Overview**), and desktop zoom controls (`−`, `100%`, `+`).

### Step Pages

Step pages display official-style Parts List (PLI) boxes, bold step numbers, automatic repeated-subassembly callouts (such as `×2`), clean step divider lines, automatic placement arrows when needed, and a bottom build progress bar that advances monotonically across the entire manual.

![Multi-step instruction page with repeated submodel callout, Parts List boxes, divider line, and build progress bar](./images/manual/05-step-page.png)

### Pages & Steps Overview

Click the **Page Pill** in the bottom bar (or press `G`) to open **Pages & Steps** with live high-resolution thumbnails for every page and step in your manual:

![Pages and Steps Overview modal showing live thumbnails and chapter grouping](./images/manual/06-pages-overview.png)

- Click any page or step row to jump directly to it.
- Click **Select Range** to select contiguous (`Shift+Click`) or discontinuous step ranges and create a **Step Range Group** with custom grid density or layout overrides.
- Each step shows both its printed per-submodel step number and its unique manual-wide absolute step tag (e.g., `#4`).

---

## 4. Editing Steps, Cameras & Parts

All edits in Brick Instruction Works are **non-destructive** and bound to semantic `StepId`s.

### Step Mode (Camera, Layout & Page Breaks)

Switch to **Step** mode (`3`) on any step page to open the floating Step editor card:

![Step Mode floating card with live 3D drag-to-orbit, Top/Bottom view, rotate buttons, zoom, framing, and Apply Camera to Steps](./images/manual/07-step-mode.png)

- **Step Slot Selector** — On multi-step pages, click a step chip (`Step 1`, `Step 2`, …) or press `[` / `]` to choose which step on the page you are editing.
- **Camera Tab**:
  - **Drag 3D model to orbit** directly on the manual page to set any custom angle.
  - **View (`Top` / `Bottom`)** (`F`) — Flip between upright and underside inspection angles.
  - **Rotate (`−90°` / `+90°`)** (`Q` / `E`) — Snap cleanly between canonical isometric viewpoints.
  - **Zoom (`−` / `+`)** & **Framing (`Auto`, `Close-Up`, `Regional Crop`, `Full Model`)** — Fine-tune how tightly the active build fills its step slot.
  - **Reset** (`R`) — Appears whenever a custom camera override is active to restore the automatic camera.
- **Layout Tab** — Pin or unpin a **Page Break** (`B`) before the active step, toggle subassembly callout options, or merge/reorganize steps without affecting later pages.
- **Notes Tab** — Add optional step annotations or custom callouts.

### Apply Camera to Steps

Click **Apply Camera to Steps…** in Step Mode to copy the current camera angle (and optionally zoom/framing) across multiple steps at once:

![Apply Camera to Steps dialog for copying a viewpoint across a step range](./images/manual/08-apply-camera-range.png)

Select a contiguous range or toggle individual steps on/off in the list, then apply in one undoable action.

### Parts Mode (Offsets, Arrows, Hinges & Splitting)

Switch to **Parts** mode (`2`) on any step page to select individual parts directly in the 3D step view:

![Parts Mode active on a step page for selecting and adjusting individual parts](./images/manual/09-parts-mode.png)

Once one or more parts are selected, you can:

- **Nudge Exploded Offsets (`X / Y / Z`)** — Visually offset parts during placement without altering the underlying model geometry (or use `Shift+Arrow` keys to nudge in 1-stud increments).
- **Toggle Placement Arrows (`A`)** — Force or hide placement arrows on specific parts.
- **Articulate Hinges** — Adjust presentation tilt/hinge angles for articulated subassemblies.
- **Split or Move Parts** — Move selected parts into a new step before/after the current step or reassign them to an adjacent step.

### Undo & Redo

Nearly every editing action—camera changes, part nudges, page breaks, style edits, and cover settings—is immediately undoable via the top-right **Undo** / **Redo** buttons or `Ctrl+Z` / `Ctrl+Shift+Z` (`⌘Z` / `⇧⌘Z` on macOS).

---

## 5. Styling & Custom Themes

Click **Style** in the top-right bar (or press `T`) to open the **Style & Themes** popover.

### Theme Selector

Browse built-in presets (**Classic Blue**, **Clean White**, **Editorial Dark**, **Blueprint**, **Technical Gray**, **Collector Black**, and **Botanical Stone**) as well as any custom themes you have created or imported (`.biwtheme`):

![Style popover showing Theme Selector presets](./images/manual/10-style-selector.png)

- Click any theme card to apply it immediately.
- Click the already-selected theme card (or **Edit Theme**) to open the **Theme Editor**.
- Right-click any theme card for quick **Edit**, **Duplicate**, **Export (.biwtheme)**, or **Delete** actions.

### Theme Editor

Editing a built-in theme automatically forks a custom copy so built-in presets always remain clean and intact:

![Theme Editor with live mini-preview, Page Background, Palette, Typography, and Rendering controls](./images/manual/11-style-editor.png)

Inside the **Theme Editor**, collapsible sections let you customize:

- **Theme Name & Export** — Rename your custom theme or export it as a standalone `.biwtheme` file to share or reuse across projects.
- **Page Background** — Solid color, vertical/diagonal/horizontal gradient, optional Blueprint Grid overlay, or custom background image.
- **Text, Boxes & Accents** — Customize primary text, step numbers, PLI box backgrounds/borders, callout highlights, and accent colors.
- **Typography** — Choose separate **Heading** and **Body** fonts from 18 bundled self-hosted fonts across four categories (Sans & Geometric, Technical & Sci-Fi, Editorial & Slab, Display & Playful), or upload your own `.ttf` / `.otf` / `.woff2` / `.woff` font files.
- **Rendering Style** — Configure lighting (`Flat`, `Standard`, `Studio`), **Outline All Parts**, **Outline New Parts**, **Fade Earlier Parts** (`Off`, `Subtle`, `Muted`, `Faint`), **Placement Arrow Style** (`Flat 2D`, `3D`, or `Off`), **Step Number Weight**, **Proportional Parts List**, **Attachment Starburst**, **Step Dividers** (`Lines`, `Boxes`, `None`), and **Build Progress Bar** (`Page`, `2-Page Spread`, `None`).

---

## 6. Page Setup & Parts List Setup

### Page Setup

Open **Page Setup** from the Side Menu (or press `P`) to configure paper size, layout grids, booklet options, and included pages:

![Page Setup modal showing Page Format, Smart Auto Grid, Step Order Direction, and Step Proportions](./images/manual/12-page-setup.png)

- **Page Format** — Choose `Screen Fit` (adapts dynamically to your screen) or standard print formats (`Letter`, `A4`, `Legal`, `Tabloid`, `A5`, square booklet sizes, or **Custom** dimensions in `in` or `cm`) with **Landscape** or **Portrait** orientation.
- **Default Page Grid** — Use **Smart Auto Grid** (automatically fits steps based on physical stud scale and minimum step area) or pick explicit **Columns × Rows**, **Step Order Direction** (`Columns 1 ↓ 2` or `Rows 1 → 2`), and **Step Proportions**.
- **Text & Labels (Wordless Mode)** — Toggle official LEGO-style **Wordless** instructions on or off, or customize text visibility per surface (Front Cover title, Build Complete, Parts List names/colors).
- **Page Numbers & Booklet Mode** — Toggle page numbers and switch between **Bottom Right** and **Outside Edge (Booklet)** (places even/verso numbers on the left edge and odd/recto numbers on the right edge for printed saddle-stitch booklets).
- **Included Pages** — Toggle **Front Cover**, **Spec Sheet**, **Brick Separator**, **Visual Build Roadmap**, **Play Features**, **Build Complete**, **Parts List (BOM)**, and **Back Cover**.
- **Step Range Groups** — Override grid density or orientation for specific step ranges (for example, `1-up` full-page steps for complex sections and `2×2` grids for simpler sections).

### Parts List (BOM) Setup

Open **Parts List Setup** from the Side Menu (or press `L`) to design the Bill of Materials at the end of your manual:

![Parts List Setup modal with live layout preview, Grid and Table format options, and Minimum Size per Part](./images/manual/13-parts-list-setup.png)

- **Live Layout Preview** — Updates in real time at the top of the modal to show the exact grid flow, cell format, and page count.
- **Parts List Format** — Switch between a visual **Grid** (tile layout) or a structured **Table** (rows & columns).
- **Grid Sizing** — Choose **Automatic** (expands cleanly to fill pages using your chosen minimum tile size: `Dense`, `Compact`, `Medium`, or `Large`) or **Custom Grid** (explicit columns × rows).
- **Scale & Detail** — Enable proportional relative part scaling, length badges for beams/axles/plates, variable-width columns, wrapped part names, and draggable column/item fields (including LEGO Part ID and Color swatches).
- **Sorting & Grouping** — Sort parts by Color, Category, Size, Quantity, or Part ID.

---

## 7. Bricks Library

Open **Bricks Library** from the Side Menu (or press `K`) to inspect parts in 3D and manage your local LDraw shape cache:

![Bricks Library modal showing searchable catalog and live 3D Part Preview for 3001 Brick 2 x 4](./images/manual/14-bricks-library.png)

- **Browse & Search** — Search nearly 27,000+ cataloged parts by part ID or name, filter by **Built-in**, **Official LDraw**, **Unofficial & Studio**, or **Downloaded**, and filter by part category or available colors.
- **3D Part Preview** — Click any part card to inspect its 3D geometry in the right-hand preview pane, drag to orbit freely, and switch the preview color using the **Preview** color picker.
- **Fetch & Import Tab** — Download curated starter packs, fetch missing shapes for your currently open model, import a local LDraw `complete.zip` or individual `.dat` files, or clear your cached browser library.

---

## 8. Exporting, Printing & Saving Projects

### Export & Print Options

Click **Export** in the top-right bar (or **Export & Print** in the Side Menu, or press `Ctrl/⌘+P`) to open the **Export & Print** dialog:

![Export and Print modal showing PDF, Interactive 3D HTML, Preview 3D Viewer, Print, LDraw MPD, and Studio IO exports](./images/manual/15-export-modal.png)

- **Export to PDF** — Generates a high-resolution, print-ready streaming **PDF 1.4** document with table-of-contents bookmarks, clickable links, and `Ctrl+F` searchable text (including step numbers and part IDs). Safe for both desktop browsers and iOS Safari / WebViews.
- **Export 3D Interactive Viewer (HTML)** — Exports a single self-contained offline `.html` file with deduplicated WebGL part meshes and embedded decals so anyone can open your manual in a browser and freely orbit, pan, and zoom every 3D step, Cover, and Build Complete page.
- **Preview 3D Interactive Viewer** — Opens the Interactive 3D Viewer immediately in a full-screen preview modal inside the app.
- **Print** — Sends the manual directly to your browser's print dialog using clean `@media print` page CSS.
- **LDraw (`.mpd`) & Studio (`.io`)** — Export your model back out with all calculated steps and submodel chapters preserved for use in LDraw editors or BrickLink Studio.

### Saving & Reopening Projects (`.biw`)

- **Automatic Browser Autosave** — Your active manual is automatically persisted locally in IndexedDB so refreshing or reopening the browser restores your session.
- **Export Project (`.biw`)** — Click **Export Project (.biw)** in the Side Menu (or press `Ctrl/⌘+S`) to save a portable project archive containing your model, step overrides, camera angles, custom themes, fonts, and embedded `.dat` parts/decals.
- **Smart Re-Import Diffing** — If you revise your brick model in BrickLink Studio or LDraw and import the updated file over an open project, Brick Instruction Works matches unchanged steps semantically so your camera angles, page breaks, and layout overrides stay intact.

---

## 9. App Settings

Open **Settings** from the Side Menu to configure app-wide preferences stored in your browser (without modifying existing `.biw` projects):

![App Settings modal showing New Manual Defaults, Import Wizard behavior, Appearance, and workspace preferences](./images/manual/16-settings.png)

- **New Manual Defaults** — Choose **Built-in**, **Custom Defaults** (with one-click **Copy from Current Project**), or **Remember Last Used**.
- **Show Import Wizard on Import** — Choose **Always**, **When Needed** (only when the file has existing steps, submodels, or subdivision proposals), or **Never**.
- **Appearance** — Switch the editor chrome between **System**, **Light**, and **Dark** themes (independent of your manual's page theme).
- **Creator & Cover Defaults** — Save a default Creator Logo image (up to 2 MB) and default Cover Subtitle applied automatically to new manuals.
- **Editor & Workspace** — Set preferred **Measurement Units** (`Inches (in)` or `Centimeters (cm)`) and **Desktop Side Menu on Startup** (`Expanded`, `Collapsed`, or `Remember`).
- **Missing Parts on Import** — Choose **Ask First**, **Fetch Automatically**, or **Never Fetch**.
- **Reset Settings** — Restores app preferences to factory defaults (never deletes your Bricks Library shapes, custom themes, or keyboard shortcuts).

---

## 10. Keyboard Shortcuts

Open **Keyboard Shortcuts** from the Side Menu—or press `?` anytime—to search, inspect, or customize all 35 keyboard actions:

![Keyboard Shortcuts modal with search filter and customizable keybindings](./images/manual/17-keyboard-shortcuts.png)

Click any keycap badge to record a custom shortcut, unbind an action, or reset it to default. Conflict detection prevents silent overwrites.

### Default Shortcuts Reference

| Category | Action | Windows / Linux | macOS |
| :--- | :--- | :--- | :--- |
| **History** | Undo | `Ctrl+Z` | `⌘Z` |
| **History** | Redo | `Ctrl+Shift+Z` / `Ctrl+Y` | `⇧⌘Z` |
| **Page Navigation** | Previous / Next Page | `←` / `→` | `←` / `→` |
| **Page Navigation** | First / Last Page | `Home` / `End` | `Home` / `End` |
| **Page Navigation** | Previous / Next Step on Page | `[` / `]` | `[` / `]` |
| **View & Zoom** | Zoom Page In / Out / Reset | `+` / `−` / `0` | `+` / `−` / `0` |
| **Editor Modes** | Pan / Parts / Step (Camera) / Page Mode | `1` / `2` / `3` / `4` | `1` / `2` / `3` / `4` |
| **Step & Camera** | Rotate Camera `−90°` / `+90°` | `Q` / `E` | `Q` / `E` |
| **Step & Camera** | Flip Camera Top / Bottom | `F` | `F` |
| **Step & Camera** | Reset Camera | `R` | `R` |
| **Step & Camera** | Toggle Page Break | `B` | `B` |
| **Parts Editing** | Nudge Selected Parts (1 stud) | `Shift+Arrow` | `⇧+Arrow` |
| **Parts Editing** | Toggle Placement Arrow | `A` | `A` |
| **Panels & Files** | Toggle Studio Menu | `M` | `M` |
| **Panels & Files** | Pages & Steps Overview | `G` | `G` |
| **Panels & Files** | Style & Themes | `T` | `T` |
| **Panels & Files** | Page Setup / Parts List Setup | `P` / `L` | `P` / `L` |
| **Panels & Files** | Bricks Library | `K` | `K` |
| **Panels & Files** | Import Model or Project | `Ctrl+O` | `⌘O` |
| **Panels & Files** | Export Project (`.biw`) | `Ctrl+S` | `⌘S` |
| **Panels & Files** | Print / Export PDF | `Ctrl+P` | `⌘P` |
| **Panels & Files** | Keyboard Shortcuts | `?` | `?` |
| **Universal** | Dismiss active sheet / dialog / selection | `Esc` | `Esc` |

---

## 11. Mobile & Touch Ergonomics

Brick Instruction Works is designed equally for phones, tablets, and desktop screens:

<p align="center">
  <img src="./images/manual/18-mobile-workspace.png" alt="Mobile workspace showing compact header, full-height instruction page, mode pill, and touch navigation bar" width="320" />
</p>

- **Compact Chrome** — On narrow viewports, the Side Menu collapses into a slide-over drawer, keeping maximum screen space dedicated to your manual page.
- **Touch Stage Gestures** — Pinch to zoom smoothly, drag to pan, and use a quick pinch-in gesture to snap cleanly back to fit-to-screen.
- **Swipe Navigation** — Swipe left or right directly on the bottom Page Pill to flip between pages without opening the overview modal.
- **iOS Safari & WebView Ready** — Streaming PDF export and guarded WebGL canvas memory keep exports reliable on mobile Safari and in-app browsers.

---

## 12. Troubleshooting & Model Issues

- **Model Issues Inspector** — If the step generator detects floating (unconnected) parts, missing part shapes, or steps that require a larger physical paper size, a red badge appears on the **Model Issues** button in the Side Menu. Open it to jump directly to affected steps or inspect diagnostics.
- **Missing or Boxy Parts** — Open **Bricks Library → Fetch & Import** to download official/unofficial LDraw shapes or import your own `.dat` / `complete.zip` archive.
- **Steps Too Small for Print** — When using a physical paper format (such as `Letter` or `A4`), Page Setup warns if a step's stud scale drops below comfortable reading size. Reduce the grid density for that section via a **Step Range Group** or switch to a larger paper size.
- **Regenerating Screenshots for This Manual** — Contributors can refresh every screenshot in `docs/images/manual/` automatically after building (`npm run build`) by running:

  ```bash
  node scripts/capture-manual-screenshots.mjs
  ```
