# Anchored Side Menu & Top-Rail Popovers Design

> **Status**: Implemented. Pure responsive state machine lives in [`src/engine/sideMenuState.ts`](../src/engine/sideMenuState.ts) with unit tests in [`src/engine/__tests__/sideMenuState.test.ts`](../src/engine/__tests__/sideMenuState.test.ts).

## 1. Goals

1. **Expanded by Default on Desktop (`>= 1024px`)**: Desktop users immediately have access to model summary, file import/export, Page Setup, Style, Parts List Setup, Step Generation, Bricks Library, and Keyboard Shortcuts without first opening a hidden drawer.
2. **Standalone Menu Button + Borderless Site Title (`#menuHeaderBar`)**: `#btnOpenMenu` is a standalone `40×40` circular pill button (`studio-pill`, highlighted in primary maroon when expanded). Next to it, the 3-plume logo and `"Brick Instruction Works"` (`#desktopModelChip`) render directly on the canvas with **no button chrome and no bubble** underneath, contrasting cleanly with `--background`.
3. **Unified Anchored Popover Dialogs (Menu, Style, Export)**: `#menuDrawer`, `#stylePopover`, and `#exportModal` all share the same anchored popover dialog grammar (`top: 70px`), each with a smooth rounded inline SVG beak (`.popover-tail`) that flows seamlessly into the dialog border and matches the top surface color (`var(--card)` for Main Menu, `var(--chrome)` for Style and Export), leaving a comfortable ~9px gap below the `40px` trigger button.
4. **No Redundant Brand Header in Menu**: Because `"Brick Instruction Works"` is already visible in the top-left header, `#menuDrawer` does not repeat the site name inside the menu dialog.
5. **Non-Obstructing Docked Workspace**: When expanded on desktop, `#menuDrawer` docks cleanly at the left edge (`12px` inset, `328px` wide, `top: 70px`, `bottom: 12px`) without a dark backdrop scrim, and `#workspaceArea` reserves `340px` on the left so the welcome sheet, manual page stage, zoom/pan framing, contextual overlays, bottom dock, error banner, and toast notifications remain centered and fully interactive.

## 2. Responsive Behavior

| Viewport | Default State | Expansion Mode | Top-Left Header (`#menuHeaderBar`) | Menu Dialog (`#menuDrawer`) |
|---|---|---|---|---|
| **Desktop (`>= 1024px`)** | Expanded | Docked (`z-40`, no backdrop, `340px` workspace inset) | `☰` pill + borderless Logo & `Brick Instruction Works` (+ `\| Model Name` when collapsed & loaded) | Anchored popover dialog at `top: 70px; left: 12px` with SVG arrow pointing up to `☰` |
| **Tablet (`768px–1023px`)** | Collapsed | Overlay (`z-47` over transparent `z-46` click-outside layer, `0px` workspace inset; does not fade lower layers) | `☰` pill (`z-48`, stays above dismiss layer) + borderless Logo & `Brick Instruction Works` (+ `\| Model Name` when collapsed & loaded) | Anchored overlay popover dialog at `top: 70px; left: 12px` with SVG arrow pointing up to `☰` |
| **Mobile (`< 768px`)** | Collapsed | Overlay (`z-47` over transparent `z-46` click-outside layer, `0px` workspace inset; does not fade lower layers) | Standalone `40×40` `☰` pill on welcome screen; `☰` pill + borderless Logo & `Brick Instruction Works` when a model is loaded | Anchored overlay popover dialog at `top: 70px; left: 12px` with SVG arrow pointing up to `☰` |

## 3. Interaction & State Invariants

- **Toggle Semantics**:
  - Clicking `#btnOpenMenu` (`☰`) toggles expanded ↔ collapsed on all viewports (`aria-expanded`, `aria-label`, `title`, and `.style-chip-open` update live).
  - `#desktopModelChip` is non-interactive brand text (not a button, `pointer-events: none`) so it never intercepts stage panning.
  - On desktop, opening modals (Page Setup, Parts List Setup, Bricks Library, Export, Step Generation, Model Issues) or triggering menu actions keeps the docked side menu open (`closeSideMenuOverlayState` only dismisses `< 1024px` overlay drawers).
  - On tablet/mobile, tapping the transparent `#menuBackdrop`, pressing `Escape`, or selecting a menu action dismisses the overlay drawer without dimming or fading the underlying workspace.
- **Top-Right Anchored Popovers (`#stylePopover` & `#exportModal`)**:
  - Opening Style closes Export and vice versa; clicking outside either popover dismisses it cleanly (except Export while PDF/print preparation is actively running).
  - Tail positions (`--popover-tail-right` / `--popover-tail-left`) dynamically center under `#btnStylePop`, `#btnHeaderExport`, and `#btnOpenMenu` on open and resize.
- **Explicit Preference Preservation**: Collapsing the side menu on desktop is preserved if the window narrows below `1024px` and later returns to desktop width.
- **Streamlined Menu Items & Non-Sticky Footer**: Navigation buttons in `#menuScrollBody` (Page Setup, Style, Parts List Setup, Step Generation, Bricks Library, Keyboard Shortcuts, Settings) render a clean icon + label + right chevron without inline settings summaries or paragraph descriptions underneath, keeping the side menu compact and scannable while preserving status indicators (e.g. `#menuPageSetupWarnDot`, `#menuErrorCountBadge`, `#menuShortcutsCustomBadge`). The `#menuDrawerFooter` section (`Install App`, `User Guide`, `Provide Feedback`) lives inside `#menuScrollBody` so it scrolls naturally with the rest of the menu rather than staying sticky at the bottom.
- **Workspace Sizing & Print Safety**: `computeWorkspaceViewportSize()` subtracts `workspaceLeftInsetPx` (`340px` when docked, `0` otherwise) for `computePageFrameDimensions()`, pan clamping, and Screen Fit aspect previews. `@media print` resets `#workspaceArea` margin to `0`.
