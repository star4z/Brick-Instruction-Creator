/* eslint-disable */
// Brick Instruction Works — Interactive WebGL Manual Studio Runtime
// Compiled & bundled locally by Vite for GitHub Pages and Neocities deployment.

import { createQuickPinchTracker, recordQuickPinchSample, shouldTriggerQuickPinchFit } from '../engine/stageGestures';
import { isBlankStageClickTarget, shouldResetModeOnBlankStageClick } from '../engine/stepToolbar';
import { getDocumentLinkConfirmDialog } from '../engine/destructiveActions';


export interface StageGesturesDeps {
  animateResetZoom: () => void;
  applyStageTransform: () => void;
  cancelStageZoomAnimation: () => void;
  getStageOrigin: () => any;
  isPanGestureEnabled: () => boolean;
  openConfirmActionDialog: (spec: any) => Promise<boolean>;
  setZoom: (...args: any[]) => void;
  state: any;
  getSuppressedBlankResetEvent: () => any;
  setSuppressedBlankResetEvent: (v: any) => void;
  switchStudioMode: (...args: any[]) => void;
}

export function initStageGestures(deps: StageGesturesDeps): void {
  const {
    animateResetZoom,
    applyStageTransform,
    cancelStageZoomAnimation,
    getStageOrigin,
    isPanGestureEnabled,
    openConfirmActionDialog,
    setZoom,
    state,
    switchStudioMode,
  } = deps;
// 10. STAGE GESTURES (Zero-Jitter Native Touch Pinch/Pan + Focal Wheel Zoom)
// =========================================================================
(function setupStageGestures() {
  const stage: any = document.getElementById('stageViewport');
  const pageFrame: any = document.getElementById('pageFrame');
  let modeTouch: any = null; // 'pan' | 'pinch' | 'pinch-fitted' | null
  let startZoom = 1, startPanX = 0, startPanY = 0;
  let startX = 0, startY = 0, startDist = 0, startMidX = 0, startMidY = 0;
  let lastTapTime = 0;
  let blankPress: any = null;
  let pinchTracker: any = null;

  // Desktop mouse wheel focal-point zoom
  stage.addEventListener('wheel', (e: any) => {
    if (!state.model) return;
    blankPress = null;
    e.preventDefault();
    const factor = Math.exp(-e.deltaY * 0.0018);
    setZoom(state.zoom * factor, e.clientX, e.clientY);
  }, { passive: false });

  // Native synchronous Touch Events (iOS Safari samples both fingers on the exact same timestamp -> ZERO jitter!)
  stage.addEventListener('touchstart', (e: any) => {
    if (!state.model) return;
    if (e.target?.closest?.('a[href]')) return;
    const t = e.touches;
    if (t.length >= 2 && blankPress) {
      blankPress.multiTouch = true;
    }
    if (t.length === 2) {
      e.preventDefault();
      cancelStageZoomAnimation();
      lastTapTime = 0;
      modeTouch = 'pinch'; startZoom = state.zoom; startPanX = state.panX; startPanY = state.panY;
      startDist = Math.max(10, Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY));
      startMidX = (t[0].clientX + t[1].clientX) / 2;
      startMidY = (t[0].clientY + t[1].clientY) / 2;
      pinchTracker = createQuickPinchTracker(startDist, performance.now());
    } else if (t.length === 1 && isPanGestureEnabled()) {
      e.preventDefault();
      cancelStageZoomAnimation();
      const now = Date.now();
      if (now - lastTapTime < 280) { animateResetZoom(); modeTouch = null; lastTapTime = 0; return; }
      lastTapTime = now;
      modeTouch = 'pan'; startPanX = state.panX; startPanY = state.panY;
      startX = t[0].clientX; startY = t[0].clientY;
    }
  }, { passive: false });

  stage.addEventListener('touchmove', (e: any) => {
    if (!state.model || !modeTouch) return;
    const t = e.touches;
    if (modeTouch === 'pinch' && t.length >= 2) {
      e.preventDefault();
      const dist = Math.max(10, Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY));
      const midX = (t[0].clientX + t[1].clientX) / 2;
      const midY = (t[0].clientY + t[1].clientY) / 2;
      if (pinchTracker) {
        pinchTracker = recordQuickPinchSample(pinchTracker, dist, performance.now());
      }
      const nextZoom = Math.max(0.45, Math.min(4.5, startZoom * (dist / startDist)));
      const { cx, cy } = getStageOrigin();
      const ratio = nextZoom / startZoom;
      state.zoom = nextZoom;
      state.panX = (midX - cx) - ((startMidX - cx) - startPanX) * ratio;
      state.panY = (midY - cy) - ((startMidY - cy) - startPanY) * ratio;
      applyStageTransform();
    } else if (modeTouch === 'pan' && t.length === 1 && isPanGestureEnabled()) {
      e.preventDefault();
      if (Math.hypot(t[0].clientX - startX, t[0].clientY - startY) > 10) state.panX = startPanX + (t[0].clientX - startX);
      state.panY = startPanY + (t[0].clientY - startY);
      applyStageTransform();
    }
  }, { passive: false });

  const endTouch = (e: any) => {
    const t = e.touches;
    const isCancel = e.type === 'touchcancel';
    if (modeTouch === 'pinch' && t.length < 2) {
      const shouldFit = !isCancel && shouldTriggerQuickPinchFit(pinchTracker, performance.now());
      pinchTracker = null;
      if (shouldFit) {
        animateResetZoom();
        modeTouch = t.length > 0 ? 'pinch-fitted' : null;
        return;
      }
    }
    if (modeTouch === 'pinch-fitted') {
      if (t.length === 0 || isCancel) modeTouch = null;
      return;
    }
    if (isCancel) {
      pinchTracker = null;
      modeTouch = null;
      return;
    }
    if (t.length === 1 && isPanGestureEnabled()) {
      modeTouch = 'pan';
      startPanX = state.panX; startPanY = state.panY;
      startX = t[0].clientX; startY = t[0].clientY;
    } else if (t.length === 0) {
      pinchTracker = null;
      modeTouch = null;
    }
  };
  stage.addEventListener('touchend', endTouch, { passive: true });
  stage.addEventListener('touchcancel', endTouch, { passive: true });

  // Desktop mouse drag panning (Pan mode or read-only pages)
  let mouseDragging = false;
  let mousePanMoved = false;
  stage.addEventListener('mousedown', (e: any) => {
    if (!state.model || !isPanGestureEnabled() || e.button !== 0) return;
    if (e.target?.closest?.('a[href]')) return;
    cancelStageZoomAnimation();
    mouseDragging = true;
    mousePanMoved = false;
    startPanX = state.panX; startPanY = state.panY;
    startX = e.clientX; startY = e.clientY;
  });
  window.addEventListener('mousemove', (e: any) => {
    if (!mouseDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!mousePanMoved) {
      if (Math.hypot(dx, dy) < 4) return;
      mousePanMoved = true;
      stage.classList.add('is-panning');
      window.getSelection?.()?.removeAllRanges?.();
    }
    state.panX = startPanX + dx;
    state.panY = startPanY + dy;
    applyStageTransform();
  });
  window.addEventListener('mouseup', () => {
    if (mousePanMoved) stage.classList.remove('is-panning');
    mouseDragging = false;
    mousePanMoved = false;
  });

  // Clicking/tapping blank proofing-table space outside #pageFrame switches editor mode back to Pan
  document.addEventListener('pointerdown', (e: any) => {
    if (blankPress && blankPress.isDown && e.pointerId !== blankPress.pointerId) {
      blankPress.multiTouch = true;
      return;
    }
    if (!isBlankStageClickTarget(e.target, stage, pageFrame)) {
      blankPress = null;
    }
  }, true);

  stage.addEventListener('pointerdown', (e: any) => {
    const dismissedTransientOverlay = deps.getSuppressedBlankResetEvent() === e;
    if (deps.getSuppressedBlankResetEvent()) deps.setSuppressedBlankResetEvent(null);
    if (!state.model || !isBlankStageClickTarget(e.target, stage, pageFrame)) return;
    if (blankPress && blankPress.isDown && e.pointerId !== blankPress.pointerId) {
      blankPress.multiTouch = true;
      return;
    }
    const isPrimaryButton = e.pointerType === 'mouse' ? e.button === 0 : e.isPrimary !== false;
    blankPress = {
      pointerId: e.pointerId,
      isDown: true,
      startX: e.clientX,
      startY: e.clientY,
      maxMovedPx: 0,
      isPrimaryButton,
      multiTouch: e.isPrimary === false,
      dismissedTransientOverlay,
    };
  });

  window.addEventListener('pointermove', (e: any) => {
    if (!blankPress || !blankPress.isDown || e.pointerId !== blankPress.pointerId) return;
    const dist = Math.hypot(e.clientX - blankPress.startX, e.clientY - blankPress.startY);
    if (dist > blankPress.maxMovedPx) blankPress.maxMovedPx = dist;
  });

  window.addEventListener('pointerup', (e: any) => {
    if (!blankPress || e.pointerId !== blankPress.pointerId) return;
    blankPress.isDown = false;
    const dist = Math.hypot(e.clientX - blankPress.startX, e.clientY - blankPress.startY);
    if (dist > blankPress.maxMovedPx) blankPress.maxMovedPx = dist;
  });

  window.addEventListener('pointercancel', (e: any) => {
    if (blankPress && e.pointerId === blankPress.pointerId) blankPress = null;
  });
  window.addEventListener('blur', () => { blankPress = null; });

  stage.addEventListener('click', (e: any) => {
    const press = blankPress;
    blankPress = null;
    if (!press) return;
    const movedPx = Math.max(
      press.maxMovedPx,
      Math.hypot(e.clientX - press.startX, e.clientY - press.startY),
    );
    const curPage = state.pages[state.pageIdx];
    if (shouldResetModeOnBlankStageClick({
      hasModel: Boolean(state.model),
      mode: state.mode,
      pageKind: curPage?.kind,
      startedInBlankSpace: true,
      endedInBlankSpace: isBlankStageClickTarget(e.target, stage, pageFrame),
      movedPx,
      isPrimaryButton: press.isPrimaryButton && e.button === 0,
      wasMultiTouch: press.multiTouch,
      dismissedTransientOverlay: press.dismissedTransientOverlay,
    })) {
      switchStudioMode('pan');
    }
  });

  // Confirm before opening any navigable link inside the rendered manual document (#pageFrame),
  // including the Brick Instruction Works attribution/QR links on the front & back covers.
  if (pageFrame) {
    const handleDocumentLinkClick = (e: any) => {
      if (e.type === 'auxclick' && e.button !== 1) return;
      const targetEl = e.target instanceof Element ? e.target : e.target?.parentElement;
      const link = targetEl?.closest?.('a[href]');
      if (!link || !pageFrame.contains(link)) return;
      const rawHref = (link.getAttribute('href') || '').trim();
      const linkTarget = (link.getAttribute('target') || '').trim();
      const opensInNewTab =
        linkTarget === '_blank' || e.type === 'auxclick' || e.metaKey || e.ctrlKey || e.shiftKey;
      const label =
        link.getAttribute('aria-label') ||
        link.getAttribute('title') ||
        link.textContent ||
        '';
      const spec = getDocumentLinkConfirmDialog({
        href: rawHref,
        label,
        opensInNewTab,
      });
      if (!spec) return;
      e.preventDefault();
      e.stopPropagation();
      const resolvedHref = link.href || rawHref;
      void openConfirmActionDialog(spec).then((confirmed: any) => {
        if (!confirmed) return;
        if (opensInNewTab) {
          window.open(resolvedHref, '_blank', 'noopener,noreferrer');
        } else {
          window.location.assign(resolvedHref);
        }
      });
    };
    pageFrame.addEventListener('click', handleDocumentLinkClick);
    pageFrame.addEventListener('auxclick', handleDocumentLinkClick);
  }
})();

// =========================================================================
}
