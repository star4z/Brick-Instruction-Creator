[User Manual](../README.md) › Settings & Reference

# Troubleshooting & Model Issues

Diagnose floating parts, missing LDraw shapes, and physical print scale warnings—and learn how to regenerate screenshots for this manual.

---

## Model Issues Inspector

Whenever Brick Instruction Works detects a diagnostic warning—such as truly floating (unconnected) parts, missing part shapes, snap-tolerance warnings, or steps that are too small for your selected physical paper size—a badge appears on the **Model Issues** button in the left Side Menu (and on the collapsed menu icon).

Open **Model Issues** to:

- View a categorized list of every detected issue.
- Jump directly to the affected step or part.
- Open the [Bricks Library](../library-and-export/bricks-library.md) or [Page Setup](../styling-and-layout/page-setup.md) to resolve the warning.

---

## Common Issues & Fixes

### Parts Appear Boxy or Missing

If a model references rare, unofficial, or newly released parts not yet cached in your browser:

![Missing Parts dialog listing unavailable parts before step generation](../../images/manual/23-missing-parts.png)

1. Click **Fetch Missing Parts Online** when prompted during import, **or**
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

## Regenerating Manual Screenshots (Contributors)

Every screenshot in `docs/images/manual/` is captured deterministically from the live production build using Playwright. After building (`npm run build`), refresh all 23 screenshots with:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Related Topics

- [Bricks Library](../library-and-export/bricks-library.md)
- [Page Setup & Booklet Layout](../styling-and-layout/page-setup.md)
- [Saving Projects & Smart Re-Import](../library-and-export/saving-and-reimporting.md)

---

[← Previous: Mobile & Touch Ergonomics](./mobile-and-touch.md) · [User Manual](../README.md)
