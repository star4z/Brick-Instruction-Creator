import { describe, expect, it } from 'vitest';
import {
  CONTEXT_MENU_DESKTOP_WORKSPACE_INSET_PX,
  DESKTOP_CONTEXT_MENU_BREAKPOINT_PX,
  closeContextMenuOverlayState,
  computeContextMenuLayout,
  createInitialContextMenuState,
  getDirectPageAction,
  hasContextOverflowMenuOptions,
  isDesktopContextMenuViewport,
  setContextMenuOpenState,
  toggleContextMenuState,
} from '../contextMenuState';

describe('contextMenuState', () => {
  it('defaults to open and docked on desktop when a model is loaded', () => {
    const state = createInitialContextMenuState();
    const layout = computeContextMenuLayout({
      state,
      viewportWidth: 1440,
      hasModel: true,
    });
    expect(layout).toEqual({
      isDesktop: true,
      hasOptions: true,
      isOpen: true,
      isDocked: true,
      isOverlay: false,
      mode: 'docked',
      workspaceRightInsetPx: CONTEXT_MENU_DESKTOP_WORKSPACE_INSET_PX,
    });
  });

  it('stays closed when no model is loaded even on desktop', () => {
    const state = createInitialContextMenuState();
    const layout = computeContextMenuLayout({
      state,
      viewportWidth: 1440,
      hasModel: false,
    });
    expect(layout).toEqual({
      isDesktop: true,
      hasOptions: false,
      isOpen: false,
      isDocked: false,
      isOverlay: false,
      mode: 'collapsed',
      workspaceRightInsetPx: 0,
    });
  });

  it('collapses and releases desktop right inset when the current page has no overflow menu options', () => {
    const state = createInitialContextMenuState();
    const layout = computeContextMenuLayout({
      state,
      viewportWidth: 1440,
      hasModel: true,
      hasOptions: false,
    });
    expect(layout).toEqual({
      isDesktop: true,
      hasOptions: false,
      isOpen: false,
      isDocked: false,
      isOverlay: false,
      mode: 'collapsed',
      workspaceRightInsetPx: 0,
    });
    // Preserves desktopOpen so navigating back to a step page re-docks the menu
    expect(state.desktopOpen).toBe(true);
  });

  it('switches between desktop docked and mobile/tablet overlay at the 1024px breakpoint', () => {
    const state = createInitialContextMenuState();
    expect(isDesktopContextMenuViewport(DESKTOP_CONTEXT_MENU_BREAKPOINT_PX)).toBe(true);
    expect(isDesktopContextMenuViewport(DESKTOP_CONTEXT_MENU_BREAKPOINT_PX - 1)).toBe(false);

    const atDesktop = computeContextMenuLayout({
      state,
      viewportWidth: DESKTOP_CONTEXT_MENU_BREAKPOINT_PX,
      hasModel: true,
    });
    expect(atDesktop.isDocked).toBe(true);
    expect(atDesktop.isOpen).toBe(true);
    expect(atDesktop.workspaceRightInsetPx).toBe(CONTEXT_MENU_DESKTOP_WORKSPACE_INSET_PX);

    const belowDesktop = computeContextMenuLayout({
      state,
      viewportWidth: DESKTOP_CONTEXT_MENU_BREAKPOINT_PX - 1,
      hasModel: true,
    });
    expect(belowDesktop.isDesktop).toBe(false);
    expect(belowDesktop.isOpen).toBe(false);
    expect(belowDesktop.mode).toBe('collapsed');
    expect(belowDesktop.workspaceRightInsetPx).toBe(0);
  });

  it('toggles cleanly on desktop and preserves collapsed preference across resize', () => {
    const initial = createInitialContextMenuState();
    const collapsed = toggleContextMenuState(initial, 1280);
    expect(collapsed.desktopOpen).toBe(false);

    const collapsedLayout = computeContextMenuLayout({
      state: collapsed,
      viewportWidth: 1280,
      hasModel: true,
    });
    expect(collapsedLayout.isOpen).toBe(false);
    expect(collapsedLayout.isDocked).toBe(false);
    expect(collapsedLayout.workspaceRightInsetPx).toBe(0);

    // Narrow to mobile and open overlay, then return to desktop
    const mobileOpen = toggleContextMenuState(collapsed, 390);
    expect(mobileOpen.overlayOpen).toBe(true);
    expect(mobileOpen.desktopOpen).toBe(false);

    const backOnDesktop = computeContextMenuLayout({
      state: mobileOpen,
      viewportWidth: 1280,
      hasModel: true,
    });
    expect(backOnDesktop.isOpen).toBe(false);
    expect(backOnDesktop.isDocked).toBe(false);
  });

  it('closeContextMenuOverlayState dismisses mobile overlay without closing desktop docked menu', () => {
    const desktopState = createInitialContextMenuState();
    expect(closeContextMenuOverlayState(desktopState, 1280).desktopOpen).toBe(true);

    const mobileOpen = setContextMenuOpenState(desktopState, true, 390);
    expect(mobileOpen.overlayOpen).toBe(true);
    const mobileClosed = closeContextMenuOverlayState(mobileOpen, 390);
    expect(mobileClosed.overlayOpen).toBe(false);
    expect(mobileClosed.desktopOpen).toBe(true);
  });

  it('promotes the single page action to the left bar on included editable pages and BOM', () => {
    expect(getDirectPageAction({ kind: 'cover' })).toEqual({ id: 'edit_page', label: 'Edit Cover Page', icon: 'edit' });
    expect(getDirectPageAction({ kind: 'complete' })).toEqual({ id: 'edit_page', label: 'Edit Build Complete Page', icon: 'edit' });
    expect(getDirectPageAction({ kind: 'back' })).toEqual({ id: 'edit_page', label: 'Edit Back Cover', icon: 'edit' });
    expect(getDirectPageAction({ kind: 'spec_sheet' })).toEqual({ id: 'edit_page', label: "Edit Designer's Note", icon: 'edit' });
    expect(getDirectPageAction({ kind: 'divider' })).toEqual({ id: 'edit_page', label: 'Edit Divider Page', icon: 'edit' });
    expect(getDirectPageAction({ kind: 'bom' })).toEqual({ id: 'customize_bom', label: 'Customize Parts List', icon: 'sliders' });

    expect(getDirectPageAction({ kind: 'steps' })).toBeNull();
    expect(getDirectPageAction({ kind: 'brick_separator' })).toBeNull();
    expect(getDirectPageAction({ kind: 'roadmap' })).toBeNull();
    expect(getDirectPageAction({ kind: 'play_features' })).toBeNull();
    expect(getDirectPageAction({ kind: 'section_divider' })).toBeNull();
    expect(getDirectPageAction({ kind: 'submodel_page' })).toBeNull();
    expect(getDirectPageAction(null)).toBeNull();
  });

  it('hides the three-dot overflow menu on included pages and empty step pages', () => {
    for (const kind of ['cover', 'complete', 'back', 'spec_sheet', 'divider', 'bom', 'brick_separator', 'roadmap', 'play_features', 'section_divider', 'submodel_page']) {
      expect(hasContextOverflowMenuOptions({ page: { kind } })).toBe(false);
    }

    expect(hasContextOverflowMenuOptions({
      page: { kind: 'steps', id: 'p1' },
      selectionKind: 'none',
      canInsertDivider: false,
      hasDividerAfter: false,
      breakCount: 0,
      bagBreakCount: 0,
    })).toBe(false);

    expect(hasContextOverflowMenuOptions({
      page: { kind: 'steps', id: 'p1' },
      selectionKind: 'none',
      canInsertDivider: true,
    })).toBe(true);

    expect(hasContextOverflowMenuOptions({
      page: { kind: 'steps', id: 'p1' },
      selectionKind: 'step',
      canInsertDivider: false,
    })).toBe(true);
  });
});
