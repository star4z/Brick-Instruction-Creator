import { describe, expect, it } from 'vitest';
import {
  clampOrbitElevation,
  clampStepCameraPan,
  computeSnappedPartDepthDelta,
  computeSnappedPartDragDelta,
  hasCustomStepCameraPan,
  normalizeAzimuthDeg,
  shortestAngleDeltaDeg,
  snapCameraAngles,
  snapPartOffsetLdu,
  snapPartTiltDeg,
} from '../cameraSnap';
import { computeCameraBasis } from '../../cover/coverLayout';

describe('cameraSnap', () => {
  it('normalizes azimuth angles into [0, 360)', () => {
    expect(normalizeAzimuthDeg(0)).toBe(0);
    expect(normalizeAzimuthDeg(-38)).toBe(322);
    expect(normalizeAzimuthDeg(398)).toBe(38);
    expect(normalizeAzimuthDeg(720)).toBe(0);
  });

  it('computes shortest signed angular delta across 0/360 seam', () => {
    expect(shortestAngleDeltaDeg(355, 5)).toBe(10);
    expect(shortestAngleDeltaDeg(5, 355)).toBe(-10);
    expect(shortestAngleDeltaDeg(38, 142)).toBe(104);
  });

  it('clamps orbit elevation away from 0° deadband', () => {
    expect(clampOrbitElevation(0.5)).toBe(2);
    expect(clampOrbitElevation(-0.5)).toBe(-2);
    expect(clampOrbitElevation(95)).toBe(75);
    expect(clampOrbitElevation(-95)).toBe(-75);
  });

  it('always snaps on release to the nearest 90° isometric corner and nearest Top/Bottom perspective', () => {
    // Near 38° / Top
    expect(snapCameraAngles(80, 62, { enabled: true })).toEqual({
      az: 38,
      el: 30,
      side: 'top',
      snappedAz: true,
      snappedEl: true,
    });

    // Past midpoint toward 142° / Bottom
    expect(snapCameraAngles(100, -5, { enabled: true })).toEqual({
      az: 142,
      el: -30,
      side: 'bottom',
      snappedAz: true,
      snappedEl: true,
    });

    // Near 218° / Top
    expect(snapCameraAngles(240, 12, { enabled: true })).toEqual({
      az: 218,
      el: 30,
      side: 'top',
      snappedAz: true,
      snappedEl: true,
    });

    // Across 0° seam nearest 322° / Bottom
    expect(snapCameraAngles(355, -60, { enabled: true })).toEqual({
      az: 322,
      el: -30,
      side: 'bottom',
      snappedAz: true,
      snappedEl: true,
    });
  });

  it('returns unsnapped rounded angles when snapping is disabled', () => {
    expect(snapCameraAngles(44.2, 26.7, { enabled: false })).toEqual({
      az: 44,
      el: 27,
      side: 'top',
      snappedAz: false,
      snappedEl: false,
    });
  });

  it('snaps part offsets to stud increments and tilt to 15° increments', () => {
    expect(snapPartOffsetLdu(14)).toBe(20);
    expect(snapPartOffsetLdu(-9)).toBe(0);
    expect(snapPartOffsetLdu(-31)).toBe(-40);
    expect(snapPartTiltDeg(22)).toBe(15);
    expect(snapPartTiltDeg(-38)).toBe(-45);
    expect(snapPartTiltDeg(4)).toBe(0);
  });

  it('snaps part dragging cleanly to world Y/X/Z axes and 1-stud increments in isometric views', () => {
    const basis = computeCameraBasis(38, 30);
    // Straight upward screen drag should snap purely along +Y (zero X/Z drift)
    const liftUp = computeSnappedPartDragDelta({
      totalDx: 4,
      totalDy: -50,
      lduPerPx: 1,
      right: basis.right,
      up: basis.up,
      snapEnabled: true,
    });
    expect(liftUp.axis).toBe('y');
    expect(liftUp.dx).toBe(0);
    expect(liftUp.dz).toBe(0);
    expect(liftUp.dy).toBeGreaterThan(0);
    expect(liftUp.dy % 20).toBe(0);

    // Dragging along the projected +X axis snaps purely along X in 20 LDU steps
    const dragAlongX = computeSnappedPartDragDelta({
      totalDx: basis.right[0] * 40,
      totalDy: -basis.up[0] * 40,
      lduPerPx: 1,
      right: basis.right,
      up: basis.up,
      snapEnabled: true,
    });
    expect(dragAlongX.axis).toBe('x');
    expect(dragAlongX.dy).toBe(0);
    expect(dragAlongX.dz).toBe(0);
    expect(dragAlongX.dx).toBe(40);

    // Depth drag snaps to the dominant world axis along camera forward
    const depthSnap = computeSnappedPartDepthDelta({
      depthLdu: 35,
      forward: basis.forward,
      snapEnabled: true,
    });
    expect(['x', 'y', 'z']).toContain(depthSnap.axis);
    expect(depthSnap.dx % 20).toBe(0);
    expect(depthSnap.dy % 20).toBe(0);
    expect(depthSnap.dz % 20).toBe(0);

    // When snapping is disabled, drag moves freely in camera plane without axis lock
    const freeDrag = computeSnappedPartDragDelta({
      totalDx: 15,
      totalDy: -25,
      lduPerPx: 1,
      right: basis.right,
      up: basis.up,
      snapEnabled: false,
    });
    expect(freeDrag.axis).toBe('free');
    expect(Math.abs(freeDrag.dx)).toBeGreaterThan(0);
    expect(Math.abs(freeDrag.dy)).toBeGreaterThan(0);
  });

  it('clamps and detects custom 3D step camera pan offsets', () => {
    expect(clampStepCameraPan(0.0002)).toBe(0);
    expect(clampStepCameraPan(0.45678)).toBe(0.457);
    expect(clampStepCameraPan(3.2)).toBe(1.5);
    expect(clampStepCameraPan(-4.1)).toBe(-1.5);
    expect(hasCustomStepCameraPan(null)).toBe(false);
    expect(hasCustomStepCameraPan({ camPanX: 0, camPanY: 0 })).toBe(false);
    expect(hasCustomStepCameraPan({ camPanX: 0.25 })).toBe(true);
    expect(hasCustomStepCameraPan({ camPanY: -0.15 })).toBe(true);
  });
});
