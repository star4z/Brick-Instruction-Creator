import { describe, expect, it } from 'vitest';
import {
  CONTEXT_MENU_DESKTOP_WORKSPACE_INSET_PX,
  DESKTOP_CONTEXT_MENU_BREAKPOINT_PX,
  closeContextMenuOverlayState,
  computeContextMenuLayout,
  createInitialContextMenuState,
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
      isOpen: false,
      isDocked: false,
      isOverlay: false,
      mode: 'collapsed',
      workspaceRightInsetPx: 0,
    });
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
});
