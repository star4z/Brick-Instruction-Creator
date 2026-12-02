# Direct-Selection Navigation & 3D Camera Controls

## Overview

Brick Instruction Works uses a **direct tap-to-select** navigation model across both desktop and mobile viewports—eliminating the legacy bottom `Pan | Parts | Step | Page` mode switcher so the manual page stays unobstructed and pan/zoom navigation works by default.

## Core Interaction Model

### 1. Default State — Page Pan & Zoom (`selectionKind = 'none'`)
- **Drag** (1-finger touch or mouse drag) pans the full manual page.
- **Pinch** (2-finger touch), **configurable Pinch/Twist key + mouse drag** (default `Alt+drag` / `⌥+drag`), or **mouse wheel** zooms the full manual page around the pointer focal point.
- **Quick Pinch to Fit**, **double-tap**, or **double-click** animates the page back to 100% centered fit.
- **Tap blank space outside the page** or press `Esc` to clear any active selection and return to Page Pan & Zoom.

### 2. Tap-to-Select Targets
- **New Part** (tapped directly on any unselected or selected step, or on a part chip in the Parts Box):
  - Immediately highlights the part, strongly fades pieces from earlier steps (`fadeOpacity ≤ 0.22`) just like `step` selection so the active step's parts stand out clearly, and enters `parts` selection (`1 part selected`, `2 parts selected`, etc.) without needing to select the step first.
  - Tapping additional parts adds/toggles them in the multi-part selection.
  - Activates live 3D piece manipulation directly on `#liveRotateCanvas`:
    - **1-finger drag** (or left-click drag): Moves selected piece(s) smoothly along the camera screen plane.
    - **2-finger drag** (or configurable **2-Finger Drag key + mouse drag**, default `Shift+drag`, or right/middle-drag): Moves selected piece(s) in depth.
    - **2-finger twist** (or configurable **Pinch/Twist key + mouse drag**, default `Alt+drag` / `⌥+drag`, or mouse wheel): Adjusts part tilt.
    - **Snap on release**: When **Snap** is on, releasing snaps position offsets to 1-stud (20 LDU) increments and tilt to 15° increments.
  - Additional precision nudges, arrow toggle, split step, move to step, and make submodel live at the top of the **`⋯`** dropdown menu (no bottom sheet).
- **Step** (tapped inside a step slot, away from new parts):
  - Enters `step` selection (`Step N selected`), strongly fades pieces from earlier steps (`fadeOpacity ≤ 0.22`) so the active step stands out clearly, and activates live 3D camera manipulation directly on `#liveRotateCanvas`:
    - **1-finger drag** (or left-click drag): Orbits freely; when **Snap** is on, releasing snaps to the step's nearest canonical Top/Bottom elevation and nearest of its 4 symmetric canonical 3/4 views (default `38°`, `142°`, `218°`, `322°`, or the layout-aligned `[θ, 180−θ, 180+θ, 360−θ]` views computed for elongated models / minifigure portrait steps).
    - **2-finger pinch** (or configurable **Pinch/Twist key + mouse drag**, default `Alt+drag` / `⌥+drag`, or mouse wheel over the step): Zooms 3D step model (`modelScale`).
    - **2-finger drag** (or configurable **2-Finger Drag key + mouse drag**, default `Shift+drag`, or right/middle-drag): Pans 3D step camera (`camPanX`, `camPanY`).
- **Parts Box** (tapped on the Parts Box container outside individual part chips):
  - Highlights the Parts Box (`Parts Box selected`) so its size can be adjusted in `⋯` or reset with **Reset**.
- **Note / Image Callout** (tapped directly on a step):
  - Highlights the note (`Note selected`) and enables direct 1-finger/mouse dragging to reposition it.
  - Opening `⋯` surfaces **Edit Note…** at the top, opening `#stepNoteDialogModal` with text editing, image import/removal, corner placement, scale, and delete.
- **Cover / Build Complete 3D Model** (tapped directly on the render):
  - Enters `hero` selection (`Cover selected` / `Model selected`) for live 1-finger/left-drag orbit (with snap-on-release to the page's canonical 3/4 views and elevation) and 2-finger pinch / configurable **Pinch/Twist key + mouse drag** / mouse-wheel zoom.

> **Configurable Desktop Modifier Keys**: Both desktop mouse+key gesture modifiers (**2-Finger Drag Key**, default `Shift`; and **Pinch / Twist Key**, default `Alt` / `⌥ Option`) are configurable in **Settings → Editor & Workspace** (`Shift`, `Alt`/`⌥ Option`, `Ctrl`/`⌘ Cmd`, or `Space`), automatically swapping if assigned the same key, and reflected live in `#navHelpModal`.

### 3. Top Contextual Bar (`#selectionBar`)
Positioned cleanly below the main header row so it never collides with the Menu button or Undo/Redo/Style/Export pills:
- **Left (`#selectionControls`)** — visible only when an item is selected:
  - Selection indicator pill (e.g., `Step 1 selected`, `2 parts selected`, `Parts Box selected`, `Note selected`) with a compact `×` deselect button.
  - **Snap** toggle pill (shown for `step`, `parts`, and `hero` selections, **enabled by default**): on release, snaps camera orbit to the nearest canonical Top/Bottom elevation and canonical 3/4 view for the active step or hero page, or snaps dragged pieces to 1-stud (20 LDU) and 15° increments. Hovering displays a tooltip explaining what Snap does.
  - **Reset** pill button right next to Snap — **icon-only on mobile**, icon + `Reset` on desktop (`sm:+`) — context-dependent (resets step camera, selected part offsets, Parts Box size, note position/scale, or cover hero camera).
- **Right**:
  - **`?` Navigation Help button (`#btnNavHelp`)** — icon-only on mobile, icon + `Help` on desktop; opens `#navHelpModal` explaining page, 3D camera, parts, parts box, and note navigation, with a link to `./guide/getting-started/navigating-pages.html`.
  - **`⋯` Overflow Menu button (`#btnContextMenu`)** — toggles `#contextOverflowMenu` with selected-part controls (when parts are selected), Page Breaks (no on-page Page Break badge), Bags, Insert Blank / Divider Page After Current, Notes (`Edit Note…` / `Add Note / Image…`), step framing (`Auto`/`Close-up`/`Full`), `Apply Camera to Steps…`, merge/subassembly/minifigure actions, and Cover/Divider/BOM page editors. Button-based camera angle controls (`Top`/`Bottom`/`±90°`) are removed in favor of direct 3D manipulation.
    - **Desktop (`>= 1024px`)**: Starts **open by default** whenever a model is loaded, staying docked on the right side of the workspace (reserving right stage padding so it does not cover the manual page) and live-updating as the user selects parts, steps, notes, or navigates pages, until explicitly toggled closed via `⋯`.
    - **Tablet / Mobile (`< 1024px`)**: Starts **collapsed** and opens as a dismissible overlay popover that closes on outside tap, `Escape`, page navigation, selection change, or menu actions.

## Multi-Surface Parity
- Custom 3D step camera pan (`camPanX`, `camPanY`) is stored on `StepOverride` and applied consistently across Live DOM preview, page render caching, PDF export, and overview thumbnails, and cleared by `clearStepCameraOverride(..., true)`.

## Implementation Files
- Pure camera snapping & pan helpers: [`src/engine/cameraSnap.ts`](../src/engine/cameraSnap.ts)
- Pure responsive three-dot menu state machine: [`src/engine/contextMenuState.ts`](../src/engine/contextMenuState.ts)
- Unit tests: [`src/engine/__tests__/cameraSnap.test.ts`](../src/engine/__tests__/cameraSnap.test.ts), [`src/engine/__tests__/contextMenuState.test.ts`](../src/engine/__tests__/contextMenuState.test.ts)
- Direct canvas & gesture handlers: [`src/runtime/canvasInteractions.ts`](../src/runtime/canvasInteractions.ts), [`src/runtime/stageGestures.ts`](../src/runtime/stageGestures.ts)
- Contextual top bar, `⋯` menu & dialogs: [`src/runtime/contextCards.ts`](../src/runtime/contextCards.ts), [`src/runtime/eventWiring.ts`](../src/runtime/eventWiring.ts)
