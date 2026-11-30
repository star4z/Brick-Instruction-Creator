export type PageNavigationAction = 'first' | 'prev' | 'next' | 'last';

export interface PageNavigationState {
  canGoFirst: boolean;
  canGoPrev: boolean;
  canGoNext: boolean;
  canGoLast: boolean;
}

/**
 * Computes enabled/disabled capabilities for the page navigation controls.
 *
 * - First and Previous are enabled whenever there are multiple pages and the
 *   current page is not the first page.
 * - Next and Last are enabled whenever there are multiple pages and the
 *   current page is not the last page.
 * - All controls are disabled when there are 0 or 1 pages.
 */
export function computePageNavigationState(
  pageIdx: number,
  pageCount: number,
): PageNavigationState {
  const count = Number.isFinite(pageCount) ? Math.max(0, Math.floor(pageCount)) : 0;
  if (count <= 1) {
    return {
      canGoFirst: false,
      canGoPrev: false,
      canGoNext: false,
      canGoLast: false,
    };
  }

  const rawIdx = Number.isFinite(pageIdx) ? Math.floor(pageIdx) : 0;
  const clampedIdx = Math.min(count - 1, Math.max(0, rawIdx));
  const canGoBack = clampedIdx > 0;
  const canGoForward = clampedIdx < count - 1;

  return {
    canGoFirst: canGoBack,
    canGoPrev: canGoBack,
    canGoNext: canGoForward,
    canGoLast: canGoForward,
  };
}

/**
 * Resolves the target page index for a page navigation action ('first', 'prev',
 * 'next', or 'last'), clamped to valid page bounds.
 */
export function resolvePageNavigationTarget(
  pageIdx: number,
  pageCount: number,
  action: PageNavigationAction,
): number {
  const count = Number.isFinite(pageCount) ? Math.max(0, Math.floor(pageCount)) : 0;
  if (count <= 1) return 0;

  const rawIdx = Number.isFinite(pageIdx) ? Math.floor(pageIdx) : 0;
  const clampedIdx = Math.min(count - 1, Math.max(0, rawIdx));

  switch (action) {
    case 'first':
      return 0;
    case 'prev':
      return Math.max(0, clampedIdx - 1);
    case 'next':
      return Math.min(count - 1, clampedIdx + 1);
    case 'last':
      return count - 1;
  }
}

export const PAGE_LABEL_SWIPE_LOCK_PX = 10;
export const PAGE_LABEL_SWIPE_TRIGGER_PX = 28;
export const PAGE_LABEL_SWIPE_DOMINANCE_RATIO = 1.25;
export const PAGE_LABEL_SWIPE_MAX_VISUAL_OFFSET_PX = 16;
export const PAGE_LABEL_SWIPE_BOUNDARY_OFFSET_PX = 4;

export type PageLabelSwipeLockDecision = 'lock' | 'abort' | 'pending';

/**
 * Decides whether an in-progress pointer drag on the bottom page label should
 * lock as a horizontal page swipe, abort (vertical intent), or keep waiting.
 */
export function shouldLockPageLabelSwipe(
  dx: number,
  dy: number,
): PageLabelSwipeLockDecision {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return 'abort';
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absY >= PAGE_LABEL_SWIPE_LOCK_PX && absY > absX) return 'abort';
  if (absX >= PAGE_LABEL_SWIPE_LOCK_PX && absX >= absY * PAGE_LABEL_SWIPE_DOMINANCE_RATIO) {
    return 'lock';
  }
  return 'pending';
}

/**
 * Resolves a completed horizontal swipe on the bottom page label to a page
 * navigation action:
 * - Swiping left (`dx < 0`) navigates to the next page (`'next'`).
 * - Swiping right (`dx > 0`) navigates to the previous page (`'prev'`).
 * - Returns `null` if movement is too short or predominantly vertical.
 */
export function resolvePageLabelSwipeAction(
  dx: number,
  dy: number,
): 'prev' | 'next' | null {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return null;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < PAGE_LABEL_SWIPE_TRIGGER_PX) return null;
  if (absX < absY * PAGE_LABEL_SWIPE_DOMINANCE_RATIO) return null;
  return dx < 0 ? 'next' : 'prev';
}

/**
 * Computes a subtle rubber-banded horizontal pixel offset for tactile visual
 * feedback while swiping the bottom page label, applying tighter resistance
 * when already at the first or last page boundary.
 */
export function computePageLabelSwipeVisualOffset(
  dx: number,
  canGoPrev: boolean,
  canGoNext: boolean,
): number {
  if (!Number.isFinite(dx) || dx === 0) return 0;
  const hasTarget = dx < 0 ? canGoNext : canGoPrev;
  const maxOffset = hasTarget
    ? PAGE_LABEL_SWIPE_MAX_VISUAL_OFFSET_PX
    : PAGE_LABEL_SWIPE_BOUNDARY_OFFSET_PX;
  const damp = hasTarget ? 48 : 36;
  const raw = Math.sign(dx) * maxOffset * (1 - Math.exp(-Math.abs(dx) / damp));
  return Math.round(raw * 10) / 10;
}

