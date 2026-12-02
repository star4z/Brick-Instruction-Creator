/**
 * Pure responsive state and layout calculations for the contextual three-dot
 * overflow menu (`#contextOverflowMenu`, toggled by `#btnContextMenu`).
 *
 * Design invariants:
 * - On desktop (`viewportWidth >= 1024px`), the three-dot menu starts open by
 *   default whenever a model is loaded, acting as a persistent right-side
 *   contextual panel that live-updates as the user selects parts, steps, notes,
 *   or navigates pages, and reserves right stage padding so it does not cover
 *   the manual page.
 * - On tablet/mobile (`viewportWidth < 1024px`), the three-dot menu starts
 *   closed and opens as a dismissible overlay popover that closes on outside
 *   tap, Escape, page navigation, selection change, or menu actions.
 * - Explicit desktop toggle preference (`desktopOpen`) is preserved across
 *   viewport resizes below and back above `1024px`.
 */

import { DESKTOP_SIDE_MENU_BREAKPOINT_PX } from './sideMenuState';

export const DESKTOP_CONTEXT_MENU_BREAKPOINT_PX = DESKTOP_SIDE_MENU_BREAKPOINT_PX;
export const CONTEXT_MENU_WIDTH_PX = 288;
export const CONTEXT_MENU_INSET_PX = 12;
export const CONTEXT_MENU_DESKTOP_WORKSPACE_INSET_PX = CONTEXT_MENU_WIDTH_PX + CONTEXT_MENU_INSET_PX;

export interface ContextMenuState {
  /** Whether the desktop contextual three-dot menu is open (defaults to true). */
  desktopOpen: boolean;
  /** Whether the mobile/tablet overlay three-dot menu is open (defaults to false). */
  overlayOpen: boolean;
}

export interface ContextMenuLayoutInput {
  state: ContextMenuState;
  viewportWidth: number;
  hasModel: boolean;
}

export type ContextMenuMode = 'docked' | 'overlay' | 'collapsed';

export interface ContextMenuLayout {
  isDesktop: boolean;
  isOpen: boolean;
  isDocked: boolean;
  isOverlay: boolean;
  mode: ContextMenuMode;
  workspaceRightInsetPx: number;
}

export function createInitialContextMenuState(): ContextMenuState {
  return {
    desktopOpen: true,
    overlayOpen: false,
  };
}

export function isDesktopContextMenuViewport(viewportWidth: number): boolean {
  return Number.isFinite(viewportWidth) && viewportWidth >= DESKTOP_CONTEXT_MENU_BREAKPOINT_PX;
}

export function computeContextMenuLayout(input: ContextMenuLayoutInput): ContextMenuLayout {
  const width = Number.isFinite(input.viewportWidth) && input.viewportWidth > 0
    ? input.viewportWidth
    : DESKTOP_CONTEXT_MENU_BREAKPOINT_PX;
  const hasModel = Boolean(input.hasModel);
  const isDesktop = isDesktopContextMenuViewport(width);
  const isOpen = hasModel && (isDesktop ? input.state.desktopOpen : input.state.overlayOpen);
  const isDocked = isDesktop && isOpen;
  const isOverlay = !isDesktop && isOpen;
  const mode: ContextMenuMode = isDocked ? 'docked' : isOverlay ? 'overlay' : 'collapsed';

  return {
    isDesktop,
    isOpen,
    isDocked,
    isOverlay,
    mode,
    workspaceRightInsetPx: isDocked ? CONTEXT_MENU_DESKTOP_WORKSPACE_INSET_PX : 0,
  };
}

export function toggleContextMenuState(current: ContextMenuState, viewportWidth: number): ContextMenuState {
  if (isDesktopContextMenuViewport(viewportWidth)) {
    return {
      desktopOpen: !current.desktopOpen,
      overlayOpen: false,
    };
  }
  return {
    desktopOpen: current.desktopOpen,
    overlayOpen: !current.overlayOpen,
  };
}

export function setContextMenuOpenState(
  current: ContextMenuState,
  open: boolean,
  viewportWidth: number,
): ContextMenuState {
  const next = Boolean(open);
  if (isDesktopContextMenuViewport(viewportWidth)) {
    return {
      desktopOpen: next,
      overlayOpen: false,
    };
  }
  return {
    desktopOpen: current.desktopOpen,
    overlayOpen: next,
  };
}

/**
 * Dismisses the three-dot menu only when it is acting as a temporary overlay
 * popover (`viewportWidth < 1024px`). On desktop, the persistent contextual
 * menu stays open across clicks, selection changes, and navigation until the
 * user explicitly toggles it closed.
 */
export function closeContextMenuOverlayState(
  current: ContextMenuState,
  viewportWidth: number,
): ContextMenuState {
  if (isDesktopContextMenuViewport(viewportWidth)) {
    if (!current.overlayOpen) return current;
    return {
      desktopOpen: current.desktopOpen,
      overlayOpen: false,
    };
  }
  if (!current.overlayOpen) return current;
  return {
    desktopOpen: current.desktopOpen,
    overlayOpen: false,
  };
}
