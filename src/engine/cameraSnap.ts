/**
 * Pure camera snapping and 3D step camera pan utilities.
 *
 * Snapping magnetically locks interactive 3D orbit drags onto the standard
 * Top / Bottom perspectives and the four 90° isometric viewing angles
 * (matching official manual conventions and CAMERA_ANGLE_PRESETS).
 */

import { CAMERA_ANGLE_PRESETS } from './stepToolbar';

export const STANDARD_SNAP_AZIMUTHS: readonly number[] = CAMERA_ANGLE_PRESETS.map((p) => p.az);
export const STEP_TOP_ELEVATION = 30;
export const STEP_BOTTOM_ELEVATION = -30;
export const HERO_TOP_ELEVATION = 24;
export const HERO_BOTTOM_ELEVATION = -24;

export const DEFAULT_AZ_SNAP_THRESHOLD_DEG = 12;
export const DEFAULT_EL_SNAP_THRESHOLD_DEG = 10;
export const MAX_STEP_CAMERA_PAN = 1.5;

export const CAMERA_SNAP_TOOLTIP =
  'Snap camera to Top, Bottom, and standard 90° isometric angles';

export interface CameraSnapOptions {
  enabled?: boolean;
  snapAzimuths?: readonly number[];
  topElevation?: number;
  bottomElevation?: number;
  minElevation?: number;
  maxElevation?: number;
  azThresholdDeg?: number;
  elThresholdDeg?: number;
}

export interface CameraSnapResult {
  az: number;
  el: number;
  side: 'top' | 'bottom';
  snappedAz: boolean;
  snappedEl: boolean;
}

/** Normalizes any angle in degrees into [0, 360). */
export function normalizeAzimuthDeg(deg: number): number {
  if (!Number.isFinite(deg)) return 38;
  return ((deg % 360) + 360) % 360;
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

/**
 * Applies optional magnetic snapping to raw orbit `(az, el)` angles.
 * Callers should track raw (unsnapped) angles during a drag and pass them here
 * so the camera snaps crisply onto canonical perspectives and releases cleanly
 * once the user drags past the threshold.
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
  const azThresh = opts.azThresholdDeg ?? DEFAULT_AZ_SNAP_THRESHOLD_DEG;
  const elThresh = opts.elThresholdDeg ?? DEFAULT_EL_SNAP_THRESHOLD_DEG;
  const topEl = opts.topElevation ?? STEP_TOP_ELEVATION;
  const bottomEl = opts.bottomElevation ?? STEP_BOTTOM_ELEVATION;

  let outAz = normAz;
  let snappedAz = false;
  let bestAzDist = Infinity;
  let bestAzTarget = normAz;
  for (const target of azTargets) {
    const dist = Math.abs(shortestAngleDeltaDeg(normAz, target));
    if (dist < bestAzDist) {
      bestAzDist = dist;
      bestAzTarget = normalizeAzimuthDeg(target);
    }
  }
  if (bestAzDist <= azThresh) {
    outAz = bestAzTarget;
    snappedAz = true;
  }

  let outEl = clampedEl;
  let snappedEl = false;
  const elTargets = [topEl, bottomEl];
  let bestElDist = Infinity;
  let bestElTarget = clampedEl;
  for (const target of elTargets) {
    const dist = Math.abs(clampedEl - target);
    if (dist < bestElDist) {
      bestElDist = dist;
      bestElTarget = target;
    }
  }
  if (bestElDist <= elThresh) {
    outEl = bestElTarget;
    snappedEl = true;
  }

  const finalAz = ((Math.round(outAz) % 360) + 360) % 360;
  const finalEl = Math.round(outEl);
  return {
    az: finalAz,
    el: finalEl,
    side: finalEl < 0 ? 'bottom' : 'top',
    snappedAz,
    snappedEl,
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
