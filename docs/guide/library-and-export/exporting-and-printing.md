[User Guide](../README.md) › Library, Projects & Export

# Exporting & Printing

Export your finished instruction manual as a print-ready PDF, a self-contained offline Interactive 3D HTML viewer, browser print output, or stepped LDraw / Studio model files.

---

## Opening Export & Print

Select **Export** in the top-right action bar or in the Side Menu (or press `Ctrl/⌘+P` on desktop):

<!-- platform:desktop -->
#### Desktop

![Export and Print modal on Desktop](../../images/guide/desktop/export-modal.png)
<!-- platform:mobile -->
#### Mobile

![Export and Print modal on Mobile](../../images/guide/mobile/export-modal.png)
<!-- /platform -->

The header displays a live summary of your active paper format, dimensions, total page count, and booklet settings (such as *Booklet outside page numbers*).

---

## Export Formats

### PDF

Generates a high-resolution, print-ready streaming **PDF 1.4** document directly in the browser:

- Includes PDF table-of-contents bookmarks, clickable links (including Cover/Back Cover attribution links), and **`Ctrl+F` searchable text** (step numbers and part IDs).
- Streams page by page to stay memory-safe on both desktop browsers and iOS Safari / WebViews.
- On mobile devices, offers a native **Share / Save / AirPrint** button alongside direct download.

### 3D Instructions: Export (HTML)

Exports a single self-contained, offline `.html` file that anyone can open in a web browser—no installation or internet connection required:

- Deduplicates WebGL part meshes and embeds printed decals so file sizes stay compact.
- Lets builders freely **orbit, pan, and zoom in 3D** on every step page, Cover page, Play Features showcase step (with each play feature presented as its own navigable step with live motion animation and Play/Pause control), and Build Complete page, and includes an interactive **Part Finder**.

### 3D Instructions: Preview

Launches the exact Interactive 3D Viewer immediately in a full-screen preview overlay inside Brick Instruction Works (also accessible directly from the Side Menu), with a **Download HTML** button in the top-right corner.

### Print

Triggers your browser's native print dialog using clean `@media print` page styling that hides all editor chrome and preserves exact page dimensions.

### LDraw (`.mpd`) & Studio (`.io`)

Exports your brick model back out with all calculated steps, submodel chapters, and organization preserved so you can continue editing in LDraw tools or BrickLink Studio.

---

## Related Topics

- [Saving Projects & Smart Re-Import](./saving-and-reimporting.md)
- [Page Setup & Booklet Layout](../styling-and-layout/page-setup.md)
- [Mobile & Touch Ergonomics](../reference/mobile-and-touch.md)

---

[← Previous: Bricks Library](./bricks-library.md) · [User Guide](../README.md) · [Next: Saving Projects & Smart Re-Import →](./saving-and-reimporting.md)
