/**
 * Centralized Accessibility Manager (WCAG 2.2 AA / WAI-ARIA APG)
 *
 * Manages:
 * - Automatic modal focus trapping (Tab / Shift+Tab) and background `inert` isolation
 * - Nested dialog focus stack & focus restoration to triggering controls on close
 * - Non-modal popover focus restoration
 * - WAI-ARIA keyboard navigation for `tablist`, `radiogroup`, and `menu` widgets
 * - Screen reader live region announcements (`announceA11y`)
 * - Skip-to-workspace navigation link
 */

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  'iframe',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(', ');

interface DialogStackEntry {
  el: HTMLElement;
  triggerEl: HTMLElement | null;
  isModal: boolean;
}

const dialogStack: DialogStackEntry[] = [];
const trackedOpenSet = new Set<HTMLElement>();
let initialized = false;
let observer: MutationObserver | null = null;
let lastAnnounceTimer: ReturnType<typeof setTimeout> | null = null;

/** Check whether an element is visually rendered and eligible for focus. */
export function isElementVisibleForFocus(el: HTMLElement | null): boolean {
  if (!el || !el.isConnected) return false;
  if (el.hidden) return false;
  if (el.getAttribute('aria-hidden') === 'true') return false;
  if (el.closest('[hidden], .hidden, [inert], [aria-hidden="true"]')) return false;
  const style = window.getComputedStyle ? window.getComputedStyle(el) : null;
  if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
  // In jsdom offsetParent is always null, so only check bounding rect when layout exists
  if (typeof el.getClientRects === 'function') {
    const rects = el.getClientRects();
    if (rects.length === 0 && typeof navigator !== 'undefined' && !/jsdom/i.test(navigator.userAgent)) {
      return false;
    }
  }
  return true;
}

/** Return all currently focusable elements inside a container in DOM order. */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return candidates.filter((el) => {
    if (el.hasAttribute('disabled')) return false;
    if (el.tabIndex < 0) return false;
    return isElementVisibleForFocus(el);
  });
}

/** Determine if a tracked dialog/drawer element is currently open. */
export function isDialogElementOpen(el: HTMLElement): boolean {
  if (!el.isConnected) return false;
  if (el.id === 'menuDrawer') {
    return (
      !el.classList.contains('hidden') &&
      el.getAttribute('data-expanded') === 'true' &&
      el.getAttribute('data-mode') === 'overlay'
    );
  }
  return !el.classList.contains('hidden');
}

/** Determine if a tracked dialog/drawer element is acting as a modal dialog. */
export function isDialogElementModal(el: HTMLElement): boolean {
  if (el.getAttribute('aria-modal') === 'true') return true;
  if (el.id === 'stylePopover') {
    return (
      el.classList.contains('style-popover-modal-mode') ||
      el.classList.contains('style-popover-wizard-mode')
    );
  }
  if (el.id === 'menuDrawer') {
    return el.getAttribute('data-mode') === 'overlay' && el.getAttribute('data-expanded') === 'true';
  }
  return false;
}

/** Announce a status or alert message to assistive technologies. */
export function announceA11y(message: string, politeness: 'polite' | 'assertive' = 'polite'): void {
  const text = String(message || '').trim();
  if (!text || typeof document === 'undefined') return;
  const id = politeness === 'assertive' ? 'a11yLiveAssertive' : 'a11yLivePolite';
  const region = document.getElementById(id);
  if (!region) return;
  if (lastAnnounceTimer) {
    clearTimeout(lastAnnounceTimer);
    lastAnnounceTimer = null;
  }
  // Clear first so identical consecutive announcements are still spoken by screen readers
  region.textContent = '';
  lastAnnounceTimer = setTimeout(() => {
    region.textContent = text;
    lastAnnounceTimer = null;
  }, 30);
}

function getTopActiveModal(): DialogStackEntry | null {
  for (let i = dialogStack.length - 1; i >= 0; i--) {
    const entry = dialogStack[i];
    if (entry.isModal && isDialogElementOpen(entry.el)) {
      return entry;
    }
  }
  return null;
}

const LIVE_REGION_IDS = new Set(['a11yLivePolite', 'a11yLiveAssertive', 'toast', 'btnDebugCapture']);

function syncBackgroundInert(): void {
  const appShell = document.getElementById('appShell');
  if (!appShell) return;
  const topModal = getTopActiveModal();
  const children = Array.from(appShell.children) as HTMLElement[];

  for (const child of children) {
    if (LIVE_REGION_IDS.has(child.id)) continue;
    if (!topModal) {
      if (child.hasAttribute('data-a11y-inert')) {
        child.removeAttribute('data-a11y-inert');
        child.inert = false;
      }
      continue;
    }
    const containsModal = child === topModal.el || child.contains(topModal.el);
    // Keep #menuHeaderBar and #menuBackdrop interactive when overlay #menuDrawer is open
    const isMenuChromeForOverlay =
      topModal.el.id === 'menuDrawer' && (child.id === 'menuHeaderBar' || child.id === 'menuBackdrop');
    if (containsModal || isMenuChromeForOverlay) {
      if (child.hasAttribute('data-a11y-inert')) {
        child.removeAttribute('data-a11y-inert');
        child.inert = false;
      }
    } else {
      child.setAttribute('data-a11y-inert', 'true');
      child.inert = true;
    }
  }
}

function focusInitialElementInDialog(el: HTMLElement): void {
  const active = document.activeElement as HTMLElement | null;
  if (active && el.contains(active) && isElementVisibleForFocus(active)) {
    return;
  }
  const autoFocusTarget = el.querySelector<HTMLElement>('[autofocus]');
  if (autoFocusTarget && isElementVisibleForFocus(autoFocusTarget)) {
    autoFocusTarget.focus({ preventScroll: true });
    return;
  }
  if (el.getAttribute('role') === 'menu') {
    const firstItem = el.querySelector<HTMLElement>('[role="menuitem"]:not([disabled])');
    if (firstItem && isElementVisibleForFocus(firstItem)) {
      firstItem.focus({ preventScroll: true });
      return;
    }
  }
  const focusables = getFocusableElements(el);
  if (focusables.length > 0) {
    focusables[0].focus({ preventScroll: true });
    return;
  }
  if (!el.hasAttribute('tabindex')) {
    el.setAttribute('tabindex', '-1');
  }
  el.focus({ preventScroll: true });
}

function handleDialogOpened(el: HTMLElement): void {
  const triggerEl =
    document.activeElement instanceof HTMLElement && document.activeElement !== document.body
      ? document.activeElement
      : null;
  const isModal = isDialogElementModal(el);
  // Remove any stale entry for this same element before pushing on top
  const existingIdx = dialogStack.findIndex((entry) => entry.el === el);
  if (existingIdx >= 0) {
    dialogStack.splice(existingIdx, 1);
  }
  dialogStack.push({ el, triggerEl, isModal });
  trackedOpenSet.add(el);

  syncBackgroundInert();

  if (isModal || el.getAttribute('role') === 'menu') {
    requestAnimationFrame(() => {
      if (isDialogElementOpen(el)) {
        focusInitialElementInDialog(el);
      }
    });
  }
}

function handleDialogClosed(el: HTMLElement): void {
  trackedOpenSet.delete(el);
  const idx = dialogStack.findIndex((entry) => entry.el === el);
  const removed = idx >= 0 ? dialogStack.splice(idx, 1)[0] : null;

  syncBackgroundInert();

  if (!removed) return;
  const active = document.activeElement as HTMLElement | null;
  const focusWasInsideOrLost = !active || active === document.body || el.contains(active);
  if (!focusWasInsideOrLost) return;

  // If another modal is still open beneath this one, return focus to its trigger or inside it
  const nextTop = getTopActiveModal();
  if (nextTop) {
    if (removed.triggerEl && nextTop.el.contains(removed.triggerEl) && isElementVisibleForFocus(removed.triggerEl)) {
      removed.triggerEl.focus({ preventScroll: true });
    } else {
      focusInitialElementInDialog(nextTop.el);
    }
    return;
  }

  if (removed.triggerEl && isElementVisibleForFocus(removed.triggerEl)) {
    removed.triggerEl.focus({ preventScroll: true });
  }
}

function getTrackedDialogElements(): HTMLElement[] {
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>('[role="dialog"], [role="alertdialog"], #themeCardContextMenu, #menuDrawer'),
  );
  return nodes;
}

function syncDialogStates(): void {
  const tracked = getTrackedDialogElements();
  for (const el of tracked) {
    const open = isDialogElementOpen(el);
    const wasOpen = trackedOpenSet.has(el);
    if (open && !wasOpen) {
      handleDialogOpened(el);
    } else if (!open && wasOpen) {
      handleDialogClosed(el);
    } else if (open && wasOpen) {
      // Update modal flag in case stylePopover switched between popover and modal mode
      const entry = dialogStack.find((e) => e.el === el);
      const nowModal = isDialogElementModal(el);
      if (entry && entry.isModal !== nowModal) {
        entry.isModal = nowModal;
        syncBackgroundInert();
      }
    }
  }
}

function handleFocusTrapKeydown(e: KeyboardEvent): void {
  if (e.key !== 'Tab') return;
  const topModal = getTopActiveModal();
  if (!topModal) return;

  const focusables = getFocusableElements(topModal.el);
  if (focusables.length === 0) {
    e.preventDefault();
    if (!topModal.el.hasAttribute('tabindex')) topModal.el.setAttribute('tabindex', '-1');
    topModal.el.focus({ preventScroll: true });
    return;
  }

  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement as HTMLElement | null;

  if (!active || !topModal.el.contains(active)) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
    return;
  }

  if (e.shiftKey && active === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && active === last) {
    e.preventDefault();
    first.focus();
  }
}

function handleCompositeWidgetKeydown(e: KeyboardEvent): void {
  const target = e.target as HTMLElement | null;
  if (!target) return;

  // 1. WAI-ARIA tablist keyboard navigation (ArrowLeft / ArrowRight / Home / End)
  const tab = target.closest<HTMLElement>('[role="tab"]');
  if (tab) {
    const tablist = tab.closest<HTMLElement>('[role="tablist"]');
    if (tablist) {
      const tabs = Array.from(tablist.querySelectorAll<HTMLElement>('[role="tab"]:not([disabled])')).filter(
        isElementVisibleForFocus,
      );
      const idx = tabs.indexOf(tab);
      if (idx >= 0 && tabs.length > 1) {
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          tabs[nextIdx].focus();
          tabs[nextIdx].click();
          return;
        }
      }
    }
  }

  // 2. WAI-ARIA radiogroup keyboard navigation (Arrow keys)
  const radio = target.closest<HTMLElement>('[role="radio"]');
  if (radio) {
    const group = radio.closest<HTMLElement>('[role="radiogroup"]');
    if (group) {
      const radios = Array.from(group.querySelectorAll<HTMLElement>('[role="radio"]:not([disabled])')).filter(
        isElementVisibleForFocus,
      );
      const idx = radios.indexOf(radio);
      if (idx >= 0 && radios.length > 1) {
        let nextIdx = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % radios.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + radios.length) % radios.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = radios.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          radios[nextIdx].focus();
          radios[nextIdx].click();
          return;
        }
      }
    }
  }

  // 3. WAI-ARIA menu keyboard navigation (ArrowUp / ArrowDown / Home / End)
  const menuItem = target.closest<HTMLElement>('[role="menuitem"]');
  if (menuItem) {
    const menu = menuItem.closest<HTMLElement>('[role="menu"]');
    if (menu) {
      const items = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])')).filter(
        isElementVisibleForFocus,
      );
      const idx = items.indexOf(menuItem);
      if (idx >= 0 && items.length > 1) {
        let nextIdx = -1;
        if (e.key === 'ArrowDown') nextIdx = (idx + 1) % items.length;
        else if (e.key === 'ArrowUp') nextIdx = (idx - 1 + items.length) % items.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = items.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          items[nextIdx].focus();
          return;
        }
      }
    }
  }
}

function wireSkipLink(): void {
  const skipLink = document.getElementById('skipToMainLink');
  if (!skipLink) return;
  skipLink.addEventListener('click', (e) => {
    e.preventDefault();
    const stageViewport = document.getElementById('stageViewport');
    if (stageViewport && isElementVisibleForFocus(stageViewport)) {
      stageViewport.focus();
      announceA11y('Moved focus to manual page workspace');
      return;
    }
    const emptyImportBtn = document.getElementById('emptyImportBtn');
    if (emptyImportBtn && isElementVisibleForFocus(emptyImportBtn)) {
      emptyImportBtn.focus();
      return;
    }
    const workspace = document.getElementById('workspaceArea');
    if (workspace) {
      if (!workspace.hasAttribute('tabindex')) workspace.setAttribute('tabindex', '-1');
      workspace.focus();
    }
  });
}

/** Initialize the centralized accessibility manager once at app startup. */
export function initA11yManager(): void {
  if (initialized || typeof document === 'undefined') return;
  initialized = true;

  wireSkipLink();
  syncDialogStates();

  document.addEventListener('keydown', (e) => {
    handleFocusTrapKeydown(e);
    handleCompositeWidgetKeydown(e);
  });

  const appShell = document.getElementById('appShell') || document.body;
  if (typeof MutationObserver !== 'undefined' && appShell) {
    observer = new MutationObserver(() => {
      syncDialogStates();
    });
    observer.observe(appShell, {
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'data-expanded', 'data-mode', 'aria-modal'],
    });
  }
}

/** Reset internal state (for unit tests). */
export function resetA11yManagerForTest(): void {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  dialogStack.length = 0;
  trackedOpenSet.clear();
  initialized = false;
}
