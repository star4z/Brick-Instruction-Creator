[User Guide](../README.md) › Settings & Reference

# Troubleshooting & Model Issues

Diagnose floating parts, missing LDraw shapes, and physical print scale warnings—and learn how to regenerate screenshots and build this guide.

---

## Model Issues Inspector

Whenever Brick Instruction Works detects a diagnostic warning—such as truly floating (unconnected) parts, missing part shapes, snap-tolerance warnings, or steps that are too small for your selected physical paper size—a badge appears on the **Model Issues** button in the Side Menu (and on the collapsed menu icon).

Open **Model Issues** to:

- View a categorized list of every detected issue.
- Jump directly to the affected step or part.
- Open the [Bricks Library](../library-and-export/bricks-library.md) or [Page Setup](../styling-and-layout/page-setup.md) to resolve the warning.

---

## Common Issues & Fixes

### Parts Appear Boxy or Missing

If a model references rare, unofficial, or newly released parts not yet cached in your browser:

<!-- platform:desktop -->
#### Desktop

![Missing Parts dialog on Desktop](../../images/guide/desktop/missing-parts.png)
<!-- platform:mobile -->
#### Mobile

![Missing Parts dialog on Mobile](../../images/guide/mobile/missing-parts.png)
<!-- /platform -->

1. Select **Fetch Missing Parts Online** when prompted during import, **or**
2. Open **Bricks Library → Fetch & Import** to fetch missing parts for the active model, download starter packs, or import a local LDraw `complete.zip` / `.dat` file.

### Floating Part Warnings

Brick Instruction Works builds a hybrid physical snap graph (studs, anti-studs, SNOT side-studs, bars/clips, Technic pins/axles, and hinges). If a part is flagged as floating:

- Check in BrickLink Studio or your LDraw editor that the part is snapped cleanly (not off by a fraction of a stud) and re-import via [Smart Re-Import](../library-and-export/saving-and-reimporting.md).
- For intentionally detached accessories or figures, Brick Instruction Works automatically separates them into their own ordered build steps.

### Steps Too Small for Print

When you switch from `Screen Fit` to a physical paper size (`Letter`, `A4`, etc.), Page Setup checks that every step meets comfortable print stud scale (`>= 0.5 cm` per stud). If a warning appears:

- Reduce the grid density (for example, `1-up` or `2-up`) globally in [Page Setup](../styling-and-layout/page-setup.md) or locally via a **Step Range Group**, **or**
- Switch to a larger paper format (such as `Tabloid` or `A3`).

---

## Rebuilding the Guide & Refreshing Screenshots (Contributors)

The static HTML guide (built into `dist/guide/` for Neocities and GitHub Pages) compiles automatically during `npm run build` via `scripts/build-guide.mjs`. To refresh all Desktop and Mobile screenshots from real models:

```bash
npm run build
node scripts/capture-guide-screenshots.mjs
```

---

## Related Topics

- [Bricks Library](../library-and-export/bricks-library.md)
- [Page Setup & Booklet Layout](../styling-and-layout/page-setup.md)
- [Saving Projects & Smart Re-Import](../library-and-export/saving-and-reimporting.md)

---

[← Previous: Mobile & Touch Ergonomics](./mobile-and-touch.md) · [User Guide](../README.md)
