# Brick Instruction Works

**Turn BrickLink Studio (`.io`) and LDraw (`.ldr` / `.mpd`) models into official-style LEGO instruction manuals automatically—right in your browser.**

[**Try It Live →**](https://star4z.github.io/Brick-Instruction-Creator/) · 100% client-side · No install or account required · Desktop & mobile

![Brick Instruction Works showing an automatically generated 245-page instruction manual for the 763-part MUNI Metro LRV4 train](docs/images/hero-train-cover.png)

*Upload a `.io` or `.ldr` file, click **Generate Manual**, and immediately get a complete working manual—shown here on a 763-part, 330-step, 245-page articulated train MOC (`MUNI Metro LRV4`).*

---

## Why Brick Instruction Works?

If you've ever built instructions in BrickLink Studio's Instruction Maker, you already know the friction:

- **One-Click Generation, Not Hours of Setup**: Upload your `.io`, `.ldr`, or `.mpd` file and press **Generate**. Multi-step page layouts, subassemblies, camera angles, placement arrows, cover art, and a sorted Bill of Materials are generated automatically.
- **No Cascading Page Breakage**: Every override (camera angles, visual offsets, hinge poses, page layouts, and **Pin Page Break** boundaries) binds to semantic `StepId`s rather than page numbers. Editing or splitting a step on page 2—or re-importing a revised model via **Smart Re-Import Diffing**—keeps pages 3–200+ intact.
- **Automatic Placement Arrows & Callouts**: Instead of manually calculating and nudging offset arrows step by step, placement arrows, exploded separations, and repeated subassembly callouts (`2×`, `4×`) are computed automatically from part geometry and connection axes.
- **Whole-Manual Styling, Not Just Single-Page Tweaks**: Switch the entire book's theme, multi-step grid (`auto` / `1-up`–`4-up`), typography, backgrounds, cover page, and BOM layout globally—then override individual steps only where you want to.

---

## Edge Cases Handled by Default

Every screenshot below comes directly from real instruction sets generated with default settings—no manual arrow placement, callout drawing, or page layout edits—tested across the included Google Drive models (**MUNI Metro LRV4**, **AmeniPOD 3**, and **Noe Valley Toilet 4**).

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/edge-technic-1to1.png" alt="Technic pins, axles, 1:1 scale rulers, and opposing insertion arrows" />
      <br />
      <strong>Technic Pins, Axles &amp; <code>1:1</code> Scale Rulers</strong><br />
      Automatically adds official <code>1:1</code> measurement callouts for Technic beams and axles, plus opposing top-down and bottom-up insertion arrows.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/edge-snot-repeated.png" alt="Repeated 2x SNOT side-stud subassembly with horizontal placement arrows" />
      <br />
      <strong>Repeated SNOT Subassemblies (<code>×2</code>) &amp; Horizontal Arrows</strong><br />
      Detects identical sideways-built modules, collapses them with <code>×2</code> badges, and calculates horizontal arrows pointing straight into side studs.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/edge-inline-callout.png" alt="Inline 2x subassembly callout box with leader arrow" />
      <br />
      <strong>Inline Subassembly Callouts</strong><br />
      Extracts compact repeated subassemblies (like train wheel bogies) into yellow-framed inline <code>2×</code> callout boxes with leader arrows to their attachment points.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/edge-underside-flip.png" alt="Automatic underside flip with blue rotation icon and aligned attachment arrows" />
      <br />
      <strong>Automatic Underside Flips &amp; Rotation Icons</strong><br />
      Flips the assembly upside down when attaching underside modules, adds a rotation indicator icon, and aligns placement arrows to the anti-studs.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/edge-minifig-callout.png" alt="Automatic exploded minifigure assembly callout" />
      <br />
      <strong>Exploded Minifigure Assembly</strong><br />
      Automatically separates minifigures into an official vertical exploded stack (hair → head → torso → legs) with drop arrows next to the assembled figure.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/guide/desktop/step-generation.png" alt="Automatic Structural Modules slicing on AmeniPOD 3" />
      <br />
      <strong>Automatic Structural Module Slicing</strong><br />
      Analyzes physical connectivity on larger builds (like <code>AmeniPOD 3</code>, 400 parts) to propose cohesive structural modules with an interactive exploded 3D preview.
    </td>
  </tr>
</table>

---

## Whole-Manual Themes in One Click

Change the look of your entire manual instantly—**Classic Blue**, **Clean White**, **Editorial Dark**, **Blueprint**, **Technical Gray**, **Collector Black**, **Botanical Stone**, or build and export your own `.biwtheme`:

![2x2 comparison of the same 4-up manual page in Classic Blue, Clean White, Editorial Dark, and Blueprint themes](docs/images/themes-grid.png)

---

## Complete Parts List (BOM) & Exports

![Auto-generated 763-part Bill of Materials sorted by color with axle length badges and part IDs](docs/images/parts-list-bom.png)

- **Print-Ready PDF 1.4**: High-resolution streaming export with bookmarks, metadata, clickable links, and `Ctrl+F` searchable text.
- **Offline Interactive 3D HTML Viewer**: Self-contained single-file HTML manual with interactive 3D orbit on every step.
- **Parts Lists**: Auto-sorted Bill of Materials with axle/beam length badges, plus **BrickLink Wanted XML** and **Rebrickable CSV** export.
- **Portable Projects & Offline Caching**: Save/load `.biw` projects and `.biwtheme` themes, automatic browser **IndexedDB** autosave, and local LDraw library caching.

---

## Key Capabilities

- **Connectivity-Aware Step Generation**: Hybrid graph matching studs, anti-studs, SNOT side-studs, bars/rods, clips, Technic pins/axles, and hinges (with Studio snap-tolerance fallback). Automatically extracts SNOT/cantilevered modules, collapses identical copies (`2×`, `4×`), separates disconnected figures/accessories into ordered build chapters, and surfaces potential floating parts in the Diagnostics inspector.
- **Automatic Camera & Rotation Optimization**: Global Viterbi Dynamic Programming selects canonical isometric viewpoints (4 yaw angles × underside flips) to maximize new-part visibility while minimizing unnecessary rotations, automatically adding rotation icons when orientation changes.
- **Step-Level Presentation Controls**: Non-destructive per-step exploded `X/Y/Z` visual offsets, hinge articulation angles, placement arrows, and live 3D camera locking without modifying canonical model geometry.
- **3-Tier Cascading Customization**: Built-in themes → global design tokens (page size, `1-up`–`4-up` layouts, typography, backgrounds, new-part highlights, fade/desaturation, cover & BOM) → per-step semantic overrides.
- **Static Hosting Ready**: Relative asset paths (`base: './'`) compatible with GitHub Pages and Neocities Supporter static hosting (`npm run check:neocities`).

---

## Getting Started (Local Development)

```bash
npm install
npm run dev
```

### Scripts

- `npm run dev` — Start local Vite dev server
- `npm run typecheck` — Strict TypeScript check (`src/`)
- `npm test` — Run Vitest unit & runtime safety suite
- `npm run test:e2e` — Run Playwright Desktop + Mobile UI & feature audit suite
- `npm run build` — Typecheck, production build, static User Guide build (`dist/guide/`), and Neocities file-size/extension compliance check
- `npm run build:guide` — Rebuild only the static HTML User Guide (`dist/guide/`) from `docs/guide/`
- `npm run detect:design` — Run Impeccable anti-pattern & design quality detector on `src/`
- `npm run detect:design:dist` — Run Impeccable detector on the built `dist/index.html` bundle

## Product & Design Documentation

- [User Guide](docs/guide/README.md) — Multi-page illustrated guide with Desktop & Mobile screenshots (also built as an interactive static site at `dist/guide/` with persistent Desktop/Mobile tabs)
- [PRODUCT.md](PRODUCT.md) — Durable product truth, audiences, workflows, and brand commitments
- [DESIGN.md](DESIGN.md) — Billund Print-Proofing Table visual baseline, design tokens, typography, and component rules
- All architecture specs and feature design proposals live in [`docs/`](docs/README.md) and are updated as the project evolves:
  - [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Core system architecture & invariants
  - [docs/SUBDIVISION_DESIGN.md](docs/SUBDIVISION_DESIGN.md) — Large & elongated model subdivision on import

## License

This software is licensed under the custom [LICENSE](LICENSE): free for personal use (modifications permitted) and free for commercial use in unmodified form, with no redistribution of the software. Building instructions generated with the software may be freely shared, distributed, and sold. For licensing inquiries, contact `benphillipsdev@gmail.com`.

---

*Brick Instruction Works is an independent project and is not affiliated with, sponsored, authorized, or endorsed by the LEGO Group of companies. LEGO® is a trademark of the LEGO Group.*
