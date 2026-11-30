import { describe, expect, it } from 'vitest';
import {
  computePageLabelSwipeVisualOffset,
  computePageNavigationState,
  PAGE_LABEL_SWIPE_BOUNDARY_OFFSET_PX,
  PAGE_LABEL_SWIPE_MAX_VISUAL_OFFSET_PX,
  resolvePageLabelSwipeAction,
  resolvePageNavigationTarget,
  shouldLockPageLabelSwipe,
} from '../pageNavigation';

describe('pageNavigation', () => {
  it('disables all controls when there are 0 or 1 pages', () => {
    expect(computePageNavigationState(0, 0)).toEqual({
      canGoFirst: false,
      canGoPrev: false,
      canGoNext: false,
      canGoLast: false,
    });
    expect(computePageNavigationState(0, 1)).toEqual({
      canGoFirst: false,
      canGoPrev: false,
      canGoNext: false,
      canGoLast: false,
    });
    expect(resolvePageNavigationTarget(0, 0, 'first')).toBe(0);
    expect(resolvePageNavigationTarget(0, 0, 'last')).toBe(0);
    expect(resolvePageNavigationTarget(0, 1, 'next')).toBe(0);
    expect(resolvePageNavigationTarget(0, 1, 'last')).toBe(0);
  });

  it('disables first/prev and enables next/last on the first page', () => {
    expect(computePageNavigationState(0, 10)).toEqual({
      canGoFirst: false,
      canGoPrev: false,
      canGoNext: true,
      canGoLast: true,
    });
    expect(resolvePageNavigationTarget(0, 10, 'first')).toBe(0);
    expect(resolvePageNavigationTarget(0, 10, 'prev')).toBe(0);
    expect(resolvePageNavigationTarget(0, 10, 'next')).toBe(1);
    expect(resolvePageNavigationTarget(0, 10, 'last')).toBe(9);
  });

  it('enables all four controls on a middle page and resolves each target', () => {
    expect(computePageNavigationState(4, 10)).toEqual({
      canGoFirst: true,
      canGoPrev: true,
      canGoNext: true,
      canGoLast: true,
    });
    expect(resolvePageNavigationTarget(4, 10, 'first')).toBe(0);
    expect(resolvePageNavigationTarget(4, 10, 'prev')).toBe(3);
    expect(resolvePageNavigationTarget(4, 10, 'next')).toBe(5);
    expect(resolvePageNavigationTarget(4, 10, 'last')).toBe(9);
  });

  it('enables first/prev and disables next/last on the last page', () => {
    expect(computePageNavigationState(9, 10)).toEqual({
      canGoFirst: true,
      canGoPrev: true,
      canGoNext: false,
      canGoLast: false,
    });
    expect(resolvePageNavigationTarget(9, 10, 'first')).toBe(0);
    expect(resolvePageNavigationTarget(9, 10, 'prev')).toBe(8);
    expect(resolvePageNavigationTarget(9, 10, 'next')).toBe(9);
    expect(resolvePageNavigationTarget(9, 10, 'last')).toBe(9);
  });

  it('clamps out-of-range and non-finite inputs safely', () => {
    expect(computePageNavigationState(-3, 5)).toEqual({
      canGoFirst: false,
      canGoPrev: false,
      canGoNext: true,
      canGoLast: true,
    });
    expect(computePageNavigationState(99, 5)).toEqual({
      canGoFirst: true,
      canGoPrev: true,
      canGoNext: false,
      canGoLast: false,
    });
    expect(computePageNavigationState(Number.NaN, 5)).toEqual({
      canGoFirst: false,
      canGoPrev: false,
      canGoNext: true,
      canGoLast: true,
    });
    expect(resolvePageNavigationTarget(-3, 5, 'last')).toBe(4);
    expect(resolvePageNavigationTarget(99, 5, 'first')).toBe(0);
    expect(resolvePageNavigationTarget(Number.NaN, Number.NaN, 'last')).toBe(0);
  });

  describe('page label swipe gesture', () => {
    it('locks horizontal swipes, aborts vertical drags, and stays pending for tiny jitter', () => {
      expect(shouldLockPageLabelSwipe(4, 2)).toBe('pending');
      expect(shouldLockPageLabelSwipe(-9, 0)).toBe('pending');
      expect(shouldLockPageLabelSwipe(-12, 2)).toBe('lock');
      expect(shouldLockPageLabelSwipe(14, -4)).toBe('lock');
      expect(shouldLockPageLabelSwipe(3, 14)).toBe('abort');
      expect(shouldLockPageLabelSwipe(-5, -16)).toBe('abort');
      expect(shouldLockPageLabelSwipe(Number.NaN, 0)).toBe('abort');
    });

    it('resolves swipe left to next page and swipe right to previous page', () => {
      expect(resolvePageLabelSwipeAction(-36, 4)).toBe('next');
      expect(resolvePageLabelSwipeAction(36, -6)).toBe('prev');
      expect(resolvePageLabelSwipeAction(-28, 0)).toBe('next');
      expect(resolvePageLabelSwipeAction(28, 0)).toBe('prev');
    });

    it('ignores short taps and predominantly vertical or diagonal drags', () => {
      expect(resolvePageLabelSwipeAction(0, 0)).toBeNull();
      expect(resolvePageLabelSwipeAction(-20, 0)).toBeNull();
      expect(resolvePageLabelSwipeAction(24, 2)).toBeNull();
      expect(resolvePageLabelSwipeAction(-35, 35)).toBeNull();
      expect(resolvePageLabelSwipeAction(30, -28)).toBeNull();
      expect(resolvePageLabelSwipeAction(Number.NaN, 0)).toBeNull();
    });

    it('computes damped visual drag offset with stronger resistance at page boundaries', () => {
      expect(computePageLabelSwipeVisualOffset(0, true, true)).toBe(0);
      expect(computePageLabelSwipeVisualOffset(Number.NaN, true, true)).toBe(0);

      const leftOpen = computePageLabelSwipeVisualOffset(-60, true, true);
      const leftBlocked = computePageLabelSwipeVisualOffset(-60, true, false);
      expect(leftOpen).toBeLessThan(0);
      expect(Math.abs(leftOpen)).toBeLessThanOrEqual(PAGE_LABEL_SWIPE_MAX_VISUAL_OFFSET_PX);
      expect(leftBlocked).toBeLessThan(0);
      expect(Math.abs(leftBlocked)).toBeLessThanOrEqual(PAGE_LABEL_SWIPE_BOUNDARY_OFFSET_PX);
      expect(Math.abs(leftBlocked)).toBeLessThan(Math.abs(leftOpen));

      const rightOpen = computePageLabelSwipeVisualOffset(60, true, true);
      const rightBlocked = computePageLabelSwipeVisualOffset(60, false, true);
      expect(rightOpen).toBeGreaterThan(0);
      expect(rightBlocked).toBeGreaterThan(0);
      expect(rightBlocked).toBeLessThan(rightOpen);
    });
  });
});

