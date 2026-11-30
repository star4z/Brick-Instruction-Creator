import { describe, expect, it } from 'vitest';
import {
  clampOrbitElevation,
  clampStepCameraPan,
  hasCustomStepCameraPan,
  normalizeAzimuthDeg,
  shortestAngleDeltaDeg,
  snapCameraAngles,
} from '../cameraSnap';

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

  it('snaps azimuth to standard 90° isometric corners and elevation to Top/Bottom when enabled', () => {
    expect(snapCameraAngles(44, 26, { enabled: true })).toEqual({
      az: 38,
      el: 30,
      side: 'top',
      snappedAz: true,
      snappedEl: true,
    });

    expect(snapCameraAngles(135, -34, { enabled: true })).toEqual({
      az: 142,
      el: -30,
      side: 'bottom',
      snappedAz: true,
      snappedEl: true,
    });

    expect(snapCameraAngles(224, 35, { enabled: true })).toEqual({
      az: 218,
      el: 30,
      side: 'top',
      snappedAz: true,
      snappedEl: true,
    });

    expect(snapCameraAngles(316, -24, { enabled: true })).toEqual({
      az: 322,
      el: -30,
      side: 'bottom',
      snappedAz: true,
      snappedEl: true,
    });
  });

  it('releases cleanly outside the snap threshold', () => {
    expect(snapCameraAngles(90, 55, { enabled: true })).toEqual({
      az: 90,
      el: 55,
      side: 'top',
      snappedAz: false,
      snappedEl: false,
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
