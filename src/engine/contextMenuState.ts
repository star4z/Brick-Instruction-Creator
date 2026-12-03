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

export type DirectPageActionId = 'edit_page' | 'customize_bom';

export interface DirectPageAction {
  id: DirectPageActionId;
  label: string;
  icon: 'edit' | 'sliders';
}

/**
 * Resolves the single promoted left-bar action for included/special pages
 * whose only page-level option should be surfaced directly on the left
 * instead of hidden inside the three-dot overflow menu.
 */
export function getDirectPageAction(page: { kind?: string } | null | undefined): DirectPageAction | null {
  switch (page?.kind) {
    case 'cover':
      return { id: 'edit_page', label: 'Edit Cover Page', icon: 'edit' };
    case 'complete':
      return { id: 'edit_page', label: 'Edit Build Complete Page', icon: 'edit' };
    case 'back':
      return { id: 'edit_page', label: 'Edit Back Cover', icon: 'edit' };
    case 'spec_sheet':
      return { id: 'edit_page', label: "Edit Designer's Note", icon: 'edit' };
    case 'divider':
      return { id: 'edit_page', label: 'Edit Divider Page', icon: 'edit' };
    case 'bom':
      return { id: 'customize_bom', label: 'Customize Parts List', icon: 'sliders' };
    default:
      return null;
  }
}

export interface ContextOverflowOptionsInput {
  page: { kind?: string; id?: string } | null | undefined;
  selectionKind?: string | null;
  canInsertDivider?: boolean;
  hasDividerAfter?: boolean;
  breakCount?: number;
  bagBreakCount?: number;
}

/**
 * Determines whether the three-dot overflow menu has any options for the
 * current page and selection state. Included/special pages either promote
 * their single option to the left bar or have no options at all, so the
 * three-dot menu is hidden on those pages.
 */
export function hasContextOverflowMenuOptions(input: ContextOverflowOptionsInput): boolean {
  const page = input.page;
  if (!page || page.kind !== 'steps') return false;
  const sel = input.selectionKind || 'none';
  if (sel === 'step' || sel === 'parts' || sel === 'partsBox' || sel === 'note') {
    return true;
  }
  return Boolean(
    input.canInsertDivider
    || input.hasDividerAfter
    || (input.breakCount ?? 0) > 0
    || (input.bagBreakCount ?? 0) > 0,
  );
}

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
  /** Whether the current page has any options in the three-dot menu (defaults to true). */
  hasOptions?: boolean;
}

export type ContextMenuMode = 'docked' | 'overlay' | 'collapsed';

export interface ContextMenuLayout {
  isDesktop: boolean;
  hasOptions: boolean;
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
  const hasOptions = hasModel && input.hasOptions !== false;
  const isDesktop = isDesktopContextMenuViewport(width);
  const isOpen = hasOptions && (isDesktop ? input.state.desktopOpen : input.state.overlayOpen);
  const isDocked = isDesktop && isOpen;
  const isOverlay = !isDesktop && isOpen;
  const mode: ContextMenuMode = isDocked ? 'docked' : isOverlay ? 'overlay' : 'collapsed';

  return {
    isDesktop,
    hasOptions,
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
