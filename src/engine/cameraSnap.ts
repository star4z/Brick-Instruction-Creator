/**
 * Pure camera snapping (on release), part offset snapping, and 3D step camera pan utilities.
 *
 * When Snap is enabled, releasing a 3D orbit drag snaps cleanly to the nearest
 * canonical Top/Bottom perspective and the nearest of the four canonical
 * 3/4 viewing angles for the active step or hero page.
 */

import type { StudioCornerId } from './minifigCamera';
import {
  buildCanonicalViewsForBaseAzimuth,
  CANONICAL_STUDIO_VIEWS,
} from './stepCamera';

const CANONICAL_CORNER_IDS: readonly StudioCornerId[] = [
  'front_right',
  'back_right',
  'back_left',
  'front_left',
];

export const STANDARD_SNAP_AZIMUTHS: readonly number[] = CANONICAL_STUDIO_VIEWS
  .slice(0, 4)
  .map((v) => v.az);
export const STEP_TOP_ELEVATION = 30;
export const STEP_BOTTOM_ELEVATION = -30;
export const HERO_TOP_ELEVATION = 24;
export const HERO_BOTTOM_ELEVATION = -24;

export const MAX_STEP_CAMERA_PAN = 1.5;

export const CAMERA_SNAP_TOOLTIP =
  'Snap camera to canonical 3/4 views on release, and snap parts to world axes, studs (20 LDU), and 15° tilt while dragging';

export interface CameraSnapOptions {
  enabled?: boolean;
  snapAzimuths?: readonly number[];
  topElevation?: number;
  bottomElevation?: number;
  minElevation?: number;
  maxElevation?: number;
}

export interface CameraSnapResult {
  az: number;
  el: number;
  side: 'top' | 'bottom';
  snappedAz: boolean;
  snappedEl: boolean;
}

export interface CanonicalSnapTargets {
  snapAzimuths: readonly number[];
  topElevation: number;
  bottomElevation: number;
  baseAz: number;
}

export interface CanonicalSnapStepLike {
  canonicalBaseAz?: number | null;
  az?: number | null;
  el?: number | null;
  isStandaloneFigure?: boolean;
  isMinifigPoseStep?: boolean;
  isHingePoseStep?: boolean;
}

/** Normalizes any angle in degrees into [0, 360). */
export function normalizeAzimuthDeg(deg: number): number {
  if (!Number.isFinite(deg)) return 38;
  return ((deg % 360) + 360) % 360;
}

/** Folds any azimuth in degrees into its symmetric first-quadrant base angle in [0, 90]. */
export function foldAzimuthToBaseQuadrant(deg: number): number {
  const norm = normalizeAzimuthDeg(deg);
  if (norm <= 90) return norm;
  if (norm <= 180) return 180 - norm;
  if (norm <= 270) return norm - 180;
  return 360 - norm;
}

/** Builds the 4 symmetric 3/4 azimuths `[theta, 180-theta, 180+theta, 360-theta]` for `baseAzDeg`. */
export function buildSymmetricSnapAzimuths(baseAzDeg: number): readonly [number, number, number, number] {
  const theta = Math.round(Math.max(1, Math.min(89, Number.isFinite(baseAzDeg) ? baseAzDeg : 38)));
  return [
    normalizeAzimuthDeg(theta),
    normalizeAzimuthDeg(180 - theta),
    normalizeAzimuthDeg(180 + theta),
    normalizeAzimuthDeg(360 - theta),
  ];
}

/**
 * Resolves the canonical Top/Bottom snap targets for a build step, matching the
 * exact layout-aligned canonical 3/4 views chosen by `optimizeStudioStepCameraSequence`
 * (or the minifigure portrait camera for standalone/pose minifigure steps).
 */
export function resolveCanonicalStepSnapTargets(
  step: CanonicalSnapStepLike | null | undefined,
): CanonicalSnapTargets {
  if (step?.isStandaloneFigure || step?.isMinifigPoseStep) {
    const folded =
      typeof step.az === 'number' && Number.isFinite(step.az)
        ? foldAzimuthToBaseQuadrant(step.az)
        : 38;
    const baseAz = folded >= 10 && folded <= 80 ? Math.round(folded) : 38;
    const topEl =
      typeof step.el === 'number' && Number.isFinite(step.el) && Math.abs(step.el) >= 5
        ? Math.round(Math.abs(step.el))
        : STEP_TOP_ELEVATION;
    return {
      snapAzimuths: buildSymmetricSnapAzimuths(baseAz),
      topElevation: topEl,
      bottomElevation: -topEl,
      baseAz,
    };
  }

  if (typeof step?.canonicalBaseAz === 'number' && Number.isFinite(step.canonicalBaseAz)) {
    const views = buildCanonicalViewsForBaseAzimuth(step.canonicalBaseAz);
    return {
      snapAzimuths: views.slice(0, 4).map((v) => v.az),
      topElevation: STEP_TOP_ELEVATION,
      bottomElevation: STEP_BOTTOM_ELEVATION,
      baseAz: views[0].az,
    };
  }

  if (!step?.isHingePoseStep && typeof step?.az === 'number' && Number.isFinite(step.az)) {
    const folded = foldAzimuthToBaseQuadrant(step.az);
    if (folded >= 24 && folded <= 66) {
      const views = buildCanonicalViewsForBaseAzimuth(folded);
      return {
        snapAzimuths: views.slice(0, 4).map((v) => v.az),
        topElevation: STEP_TOP_ELEVATION,
        bottomElevation: STEP_BOTTOM_ELEVATION,
        baseAz: views[0].az,
      };
    }
  }

  return {
    snapAzimuths: STANDARD_SNAP_AZIMUTHS,
    topElevation: STEP_TOP_ELEVATION,
    bottomElevation: STEP_BOTTOM_ELEVATION,
    baseAz: STANDARD_SNAP_AZIMUTHS[0],
  };
}

/**
 * Resolves the canonical Top/Bottom snap targets for a hero page (Cover / Build Complete)
 * from its default canonical azimuth and elevation.
 */
export function resolveCanonicalHeroSnapTargets(
  defaultAzDeg: number,
  defaultElDeg: number,
): CanonicalSnapTargets {
  const folded = Math.round(foldAzimuthToBaseQuadrant(defaultAzDeg));
  const useFolded = Number.isFinite(defaultAzDeg) && folded >= 15 && folded <= 75;
  const baseAz = useFolded ? folded : STANDARD_SNAP_AZIMUTHS[0];
  const snapAzimuths = useFolded ? buildSymmetricSnapAzimuths(baseAz) : STANDARD_SNAP_AZIMUTHS;
  const topEl =
    Number.isFinite(defaultElDeg) && Math.abs(defaultElDeg) >= 5
      ? Math.round(Math.abs(defaultElDeg))
      : HERO_TOP_ELEVATION;
  return {
    snapAzimuths,
    topElevation: topEl,
    bottomElevation: -topEl,
    baseAz,
  };
}

/**
 * Matches an azimuth against a 4-corner canonical azimuth table
 * (`[front_right, back_right, back_left, front_left]`) within `toleranceDeg`.
 */
export function findCanonicalCornerForAzimuth(
  azDeg: number,
  snapAzimuths: readonly number[] = STANDARD_SNAP_AZIMUTHS,
  toleranceDeg = 14,
): StudioCornerId | null {
  if (!Number.isFinite(azDeg)) return null;
  const targets = snapAzimuths.length >= 4 ? snapAzimuths : STANDARD_SNAP_AZIMUTHS;
  const norm = normalizeAzimuthDeg(azDeg);
  let bestCorner: StudioCornerId | null = null;
  let bestDist = Infinity;
  for (let i = 0; i < CANONICAL_CORNER_IDS.length; i++) {
    const dist = Math.abs(shortestAngleDeltaDeg(norm, targets[i]));
    if (dist <= toleranceDeg && dist < bestDist) {
      bestDist = dist;
      bestCorner = CANONICAL_CORNER_IDS[i];
    }
  }
  return bestCorner;
}

/**
 * Steps `currentAz` to the next (`dir = 1`) or previous (`dir = -1`) canonical
 * azimuth in `snapAzimuths` (ordered `[front_right, back_right, back_left, front_left]`).
 */
export function stepCanonicalAzimuth(
  currentAz: number,
  dir: -1 | 1,
  snapAzimuths: readonly number[] = STANDARD_SNAP_AZIMUTHS,
): number {
  const targets = snapAzimuths.length > 0 ? snapAzimuths : STANDARD_SNAP_AZIMUTHS;
  const norm = normalizeAzimuthDeg(currentAz);
  let nearestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < targets.length; i++) {
    const dist = Math.abs(shortestAngleDeltaDeg(norm, targets[i]));
    if (dist < bestDist) {
      bestDist = dist;
      nearestIdx = i;
    }
  }
  const stepDir = dir < 0 ? -1 : 1;
  const nextIdx = (nearestIdx + stepDir + targets.length) % targets.length;
  return normalizeAzimuthDeg(Math.round(targets[nextIdx]));
}

/** Signed shortest angular distance from `fromDeg` to `toDeg` in (-180, 180]. */
export function shortestAngleDeltaDeg(fromDeg: number, toDeg: number): number {
  const diff = ((toDeg - fromDeg + 540) % 360) - 180;
  return diff === -180 ? 180 : diff;
}

/** Clamps elevation into [minEl, maxEl], avoiding the degenerate 0° gimbal plane. */
export function clampOrbitElevation(
  elDeg: number,
  minEl = -75,
  maxEl = 75,
): number {
  if (!Number.isFinite(elDeg)) return STEP_TOP_ELEVATION;
  const clamped = Math.max(minEl, Math.min(maxEl, elDeg));
  if (Math.abs(clamped) < 2) {
    return clamped < 0 ? -2 : 2;
  }
  return clamped;
}

export interface OrbitDragDeltaOptions {
  azSensitivity?: number;
  elSensitivity?: number;
  minElevation?: number;
  maxElevation?: number;
  /**
   * True (default) for manual step & hero views where `el < 0` flips
   * `worldUp` to `[0, -1, 0]` (model flipped upside down on the table).
   * Crossing `el = 0°` shifts azimuth by +180° so the camera's screen-right
   * vector stays continuous (pure up-down flip with no 180° left-right swap),
   * and horizontal drag follows `upSign` so dragging right rotates the model
   * right on both top and underside views.
   */
  flipWorldUpOnUnderside?: boolean;
}

export interface OrbitDragDeltaResult {
  rawAz: number;
  rawEl: number;
  az: number;
  el: number;
}

/**
 * Applies a pointer drag delta `(dx, dy)` in CSS pixels to an orbit camera's
 * `(rawAz, rawEl)` angles while preserving left-right continuity across the
 * `el = 0°` top/underside flip boundary.
 */
export function applyOrbitDragDelta(
  rawAz: number,
  rawEl: number,
  dx: number,
  dy: number,
  opts: OrbitDragDeltaOptions = {},
): OrbitDragDeltaResult {
  const azSens = opts.azSensitivity ?? 0.7;
  const elSens = opts.elSensitivity ?? 0.5;
  const minEl = opts.minElevation ?? -75;
  const maxEl = opts.maxElevation ?? 75;
  const flipOnUnderside = opts.flipWorldUpOnUnderside !== false;

  const safeAz = Number.isFinite(rawAz) ? rawAz : 38;
  const safeEl = Number.isFinite(rawEl) ? rawEl : STEP_TOP_ELEVATION;
  const safeDx = Number.isFinite(dx) ? dx : 0;
  const safeDy = Number.isFinite(dy) ? dy : 0;

  const prevIsBottom = flipOnUnderside && safeEl < 0;
  const nextRawEl = Math.max(minEl, Math.min(maxEl, safeEl + safeDy * elSens));
  const nextIsBottom = flipOnUnderside && nextRawEl < 0;

  const upSign = prevIsBottom ? -1 : 1;
  const crossedHorizon = flipOnUnderside && prevIsBottom !== nextIsBottom;
  const nextRawAz = normalizeAzimuthDeg(
    safeAz - upSign * safeDx * azSens + (crossedHorizon ? 180 : 0),
  );
  const az = ((Math.round(nextRawAz) % 360) + 360) % 360;
  // Keep integer `el < 0` strictly synchronized with `nextRawEl < 0` so
  // `worldUp` never disagrees with the +180° azimuth compensation near 0°
  // (e.g. `Math.round(-0.3)` is `-0`, for which `-0 < 0` is false).
  const el = flipOnUnderside
    ? (nextIsBottom ? Math.min(-1, Math.round(nextRawEl)) : Math.max(0, Math.round(nextRawEl)))
    : Math.round(nextRawEl);

  return { rawAz: nextRawAz, rawEl: nextRawEl, az, el };
}

/**
 * Snaps `(rawAz, rawEl)` to the nearest canonical Top/Bottom perspective and
 * nearest canonical 3/4 azimuth. Intended to be applied on pointer release
 * while allowing completely free, smooth orbiting during the drag itself.
 */
export function snapCameraAngles(
  rawAz: number,
  rawEl: number,
  opts: CameraSnapOptions = {},
): CameraSnapResult {
  const enabled = opts.enabled !== false;
  const minEl = opts.minElevation ?? -75;
  const maxEl = opts.maxElevation ?? 75;
  const normAz = normalizeAzimuthDeg(rawAz);
  const clampedEl = clampOrbitElevation(rawEl, minEl, maxEl);

  if (!enabled) {
    const az = ((Math.round(normAz) % 360) + 360) % 360;
    const el = Math.round(clampedEl);
    return {
      az,
      el,
      side: el < 0 ? 'bottom' : 'top',
      snappedAz: false,
      snappedEl: false,
    };
  }

  const azTargets = opts.snapAzimuths && opts.snapAzimuths.length > 0
    ? opts.snapAzimuths
    : STANDARD_SNAP_AZIMUTHS;
  const topEl = opts.topElevation ?? STEP_TOP_ELEVATION;
  const bottomEl = opts.bottomElevation ?? STEP_BOTTOM_ELEVATION;

  let bestAzDist = Infinity;
  let bestAzTarget = normAz;
  for (const target of azTargets) {
    const dist = Math.abs(shortestAngleDeltaDeg(normAz, target));
    if (dist < bestAzDist) {
      bestAzDist = dist;
      bestAzTarget = normalizeAzimuthDeg(target);
    }
  }

  const bestElTarget = clampedEl < 0 ? bottomEl : topEl;
  const finalAz = ((Math.round(bestAzTarget) % 360) + 360) % 360;
  const finalEl = Math.round(bestElTarget);
  return {
    az: finalAz,
    el: finalEl,
    side: finalEl < 0 ? 'bottom' : 'top',
    snappedAz: true,
    snappedEl: true,
  };
}

/** Snaps a part translation offset in LDU to the nearest stud increment (default 20 LDU). */
export function snapPartOffsetLdu(val: number, stepLdu = 20): number {
  if (!Number.isFinite(val)) return 0;
  const snapped = Math.round(val / stepLdu) * stepLdu;
  return snapped === 0 ? 0 : snapped;
}

/** Snaps a part tilt angle in degrees to the nearest increment (default 15°). */
export function snapPartTiltDeg(deg: number, stepDeg = 15): number {
  if (!Number.isFinite(deg)) return 0;
  const snapped = Math.round(deg / stepDeg) * stepDeg;
  return snapped === 0 ? 0 : snapped;
}

export type PartSnapAxis = 'x' | 'y' | 'z' | 'free';

export interface SnappedPartDelta {
  dx: number;
  dy: number;
  dz: number;
  axis: PartSnapAxis;
}

/**
 * Computes a world-space part translation delta for a 2D screen drag.
 * When `snapEnabled` is true, locks movement to the visible world cardinal axis
 * (X, Y, or Z) best aligned with the drag direction and snaps the target offset
 * to `stepLdu` (default 20 LDU = 1 stud) live during the drag.
 */
export function computeSnappedPartDragDelta(params: {
  totalDx: number;
  totalDy: number;
  lduPerPx: number;
  right: readonly [number, number, number];
  up: readonly [number, number, number];
  snapEnabled?: boolean;
  stepLdu?: number;
  baseOffset?: { x: number; y: number; z: number } | null;
}): SnappedPartDelta {
  const { totalDx, totalDy, lduPerPx, right, up } = params;
  const rScale = totalDx * lduPerPx;
  const uScale = -totalDy * lduPerPx;

  if (params.snapEnabled === false) {
    return {
      dx: right[0] * rScale + up[0] * uScale,
      dy: right[1] * rScale + up[1] * uScale,
      dz: right[2] * rScale + up[2] * uScale,
      axis: 'free',
    };
  }

  const mag = Math.hypot(rScale, uScale);
  if (mag < 1e-6) {
    return { dx: 0, dy: 0, dz: 0, axis: 'free' };
  }

  const stepLdu = params.stepLdu ?? 20;
  const axes: ReadonlyArray<{ axis: 'x' | 'y' | 'z'; px: number; py: number; base: number }> = [
    { axis: 'x', px: right[0], py: up[0], base: params.baseOffset?.x ?? 0 },
    { axis: 'y', px: right[1], py: up[1], base: params.baseOffset?.y ?? 0 },
    { axis: 'z', px: right[2], py: up[2], base: params.baseOffset?.z ?? 0 },
  ];

  let best: { axis: 'x' | 'y' | 'z'; px: number; py: number; len: number; base: number } | null = null;
  let bestAlign = -1;
  for (const cand of axes) {
    const len = Math.hypot(cand.px, cand.py);
    if (len < 0.15) continue;
    const align = Math.abs((rScale * cand.px + uScale * cand.py) / (mag * len));
    if (align > bestAlign) {
      bestAlign = align;
      best = { ...cand, len };
    }
  }

  if (!best) {
    const rawX = right[0] * rScale + up[0] * uScale;
    const rawY = right[1] * rScale + up[1] * uScale;
    const rawZ = right[2] * rScale + up[2] * uScale;
    const bx = params.baseOffset?.x ?? 0;
    const by = params.baseOffset?.y ?? 0;
    const bz = params.baseOffset?.z ?? 0;
    return {
      dx: snapPartOffsetLdu(bx + rawX, stepLdu) - bx,
      dy: snapPartOffsetLdu(by + rawY, stepLdu) - by,
      dz: snapPartOffsetLdu(bz + rawZ, stepLdu) - bz,
      axis: 'free',
    };
  }

  const rawAxisLdu = (rScale * best.px + uScale * best.py) / (best.len * best.len);
  const snappedDelta = snapPartOffsetLdu(best.base + rawAxisLdu, stepLdu) - best.base;
  return {
    dx: best.axis === 'x' ? snappedDelta : 0,
    dy: best.axis === 'y' ? snappedDelta : 0,
    dz: best.axis === 'z' ? snappedDelta : 0,
    axis: best.axis,
  };
}

/**
 * Computes a world-space part translation delta for depth dragging along camera `forward`.
 * When `snapEnabled` is true, locks to the world axis most aligned with `forward`
 * and snaps to `stepLdu` (default 20 LDU = 1 stud).
 */
export function computeSnappedPartDepthDelta(params: {
  depthLdu: number;
  forward: readonly [number, number, number];
  snapEnabled?: boolean;
  stepLdu?: number;
  baseOffset?: { x: number; y: number; z: number } | null;
}): SnappedPartDelta {
  const { depthLdu, forward } = params;
  if (params.snapEnabled === false) {
    return {
      dx: forward[0] * depthLdu,
      dy: forward[1] * depthLdu,
      dz: forward[2] * depthLdu,
      axis: 'free',
    };
  }
  if (Math.abs(depthLdu) < 1e-6) {
    return { dx: 0, dy: 0, dz: 0, axis: 'free' };
  }

  const stepLdu = params.stepLdu ?? 20;
  const axes: ReadonlyArray<{ axis: 'x' | 'y' | 'z'; comp: number; base: number }> = [
    { axis: 'x', comp: forward[0], base: params.baseOffset?.x ?? 0 },
    { axis: 'y', comp: forward[1], base: params.baseOffset?.y ?? 0 },
    { axis: 'z', comp: forward[2], base: params.baseOffset?.z ?? 0 },
  ];

  let best = axes[0];
  for (const cand of axes) {
    if (Math.abs(cand.comp) > Math.abs(best.comp)) best = cand;
  }

  const sign = best.comp < 0 ? -1 : 1;
  const denom = Math.max(0.35, Math.abs(best.comp));
  const rawAxisLdu = (depthLdu * sign) / denom;
  const snappedDelta = snapPartOffsetLdu(best.base + rawAxisLdu, stepLdu) - best.base;
  return {
    dx: best.axis === 'x' ? snappedDelta : 0,
    dy: best.axis === 'y' ? snappedDelta : 0,
    dz: best.axis === 'z' ? snappedDelta : 0,
    axis: best.axis,
  };
}

/** Clamps normalized 3D step camera pan offset into [-MAX_STEP_CAMERA_PAN, MAX_STEP_CAMERA_PAN]. */
export function clampStepCameraPan(val: number): number {
  if (!Number.isFinite(val)) return 0;
  const clamped = Math.max(-MAX_STEP_CAMERA_PAN, Math.min(MAX_STEP_CAMERA_PAN, val));
  return Math.abs(clamped) < 0.001 ? 0 : Math.round(clamped * 1000) / 1000;
}

export function hasCustomStepCameraPan(
  ov?: { camPanX?: number; camPanY?: number } | null,
): boolean {
  if (!ov) return false;
  return (
    (typeof ov.camPanX === 'number' && Math.abs(ov.camPanX) > 0.001) ||
    (typeof ov.camPanY === 'number' && Math.abs(ov.camPanY) > 0.001)
  );
}

/** Builds a concise toast confirmation when toggling Snap on mobile/touch viewports. */
export function getCameraSnapToggleFeedbackMessage(enabled: boolean): string {
  return enabled ? 'Snapping on.' : 'Snapping off.';
}

/** Shows the Snap toggle toast when the Snap button is icon-only (< 640px) or on coarse-pointer touch devices without hover tooltips. */
export function shouldShowCameraSnapToggleToast(
  viewportWidth: number,
  isCoarsePointer = false,
): boolean {
  return viewportWidth < 640 || isCoarsePointer;
}

