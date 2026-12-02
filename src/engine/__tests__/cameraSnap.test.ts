import { describe, expect, it } from 'vitest';
import {
  buildSymmetricSnapAzimuths,
  clampOrbitElevation,
  clampStepCameraPan,
  computeSnappedPartDepthDelta,
  computeSnappedPartDragDelta,
  findCanonicalCornerForAzimuth,
  foldAzimuthToBaseQuadrant,
  getCameraSnapToggleFeedbackMessage,
  hasCustomStepCameraPan,
  normalizeAzimuthDeg,
  resolveCanonicalHeroSnapTargets,
  resolveCanonicalStepSnapTargets,
  shortestAngleDeltaDeg,
  shouldShowCameraSnapToggleToast,
  snapCameraAngles,
  snapPartOffsetLdu,
  snapPartTiltDeg,
  stepCanonicalAzimuth,
} from '../cameraSnap';
import { buildCanonicalViewsForBaseAzimuth } from '../stepCamera';
import { computeCameraBasis, createDefaultCompleteMeta, createDefaultCoverMeta } from '../../cover/coverLayout';

describe('cameraSnap', () => {
  it('normalizes azimuth angles into [0, 360)', () => {
    expect(normalizeAzimuthDeg(0)).toBe(0);
    expect(normalizeAzimuthDeg(-38)).toBe(322);
    expect(normalizeAzimuthDeg(398)).toBe(38);
    expect(normalizeAzimuthDeg(720)).toBe(0);
  });

  it('folds any quadrant azimuth back to its canonical first-quadrant base angle', () => {
    expect(foldAzimuthToBaseQuadrant(38)).toBe(38);
    expect(foldAzimuthToBaseQuadrant(142)).toBe(38);
    expect(foldAzimuthToBaseQuadrant(218)).toBe(38);
    expect(foldAzimuthToBaseQuadrant(322)).toBe(38);
    expect(foldAzimuthToBaseQuadrant(60)).toBe(60);
    expect(foldAzimuthToBaseQuadrant(120)).toBe(60);
    expect(foldAzimuthToBaseQuadrant(240)).toBe(60);
    expect(foldAzimuthToBaseQuadrant(300)).toBe(60);
    expect(buildSymmetricSnapAzimuths(60)).toEqual([60, 120, 240, 300]);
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

  it('always snaps on release to the nearest canonical 3/4 corner and nearest Top/Bottom perspective', () => {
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

  it('resolves layout-aligned canonical step snap targets matching buildCanonicalViewsForBaseAzimuth', () => {
    const elongatedBase = 60;
    const expectedCanonical = buildCanonicalViewsForBaseAzimuth(elongatedBase).slice(0, 4).map((v) => v.az);
    expect(expectedCanonical).toEqual([60, 120, 240, 300]);

    // Step with explicit canonicalBaseAz (set by optimizeManualStepCameras)
    const fromBase = resolveCanonicalStepSnapTargets({ canonicalBaseAz: 60, az: 240, el: 30 });
    expect(fromBase.snapAzimuths).toEqual(expectedCanonical);
    expect(fromBase.topElevation).toBe(30);
    expect(fromBase.bottomElevation).toBe(-30);

    // Snapping near 115° lands on canonical 120° (not 142°)
    expect(snapCameraAngles(115, 22, {
      enabled: true,
      snapAzimuths: fromBase.snapAzimuths,
      topElevation: fromBase.topElevation,
      bottomElevation: fromBase.bottomElevation,
    })).toEqual({
      az: 120,
      el: 30,
      side: 'top',
      snappedAz: true,
      snappedEl: true,
    });

    // Legacy step without canonicalBaseAz recovers layout-aligned canonical views by folding step.az
    const fromLegacyAz = resolveCanonicalStepSnapTargets({ az: 156, el: -30 });
    expect(fromLegacyAz.snapAzimuths).toEqual([24, 156, 204, 336]);

    // Hinge pose step with explicit canonicalBaseAz ignores its side-profile az and uses sequence canonical views
    const fromHinge = resolveCanonicalStepSnapTargets({
      isHingePoseStep: true,
      canonicalBaseAz: 54,
      az: 90,
      el: 12,
    });
    expect(fromHinge.snapAzimuths).toEqual([54, 126, 234, 306]);

    // Standalone minifigure step preserves its portrait elevation and symmetric 3/4 azimuths
    const fromMinifig = resolveCanonicalStepSnapTargets({
      isStandaloneFigure: true,
      az: 26,
      el: 16,
    });
    expect(fromMinifig).toEqual({
      snapAzimuths: [26, 154, 206, 334],
      topElevation: 16,
      bottomElevation: -16,
      baseAz: 26,
    });
  });

  it('resolves canonical hero snap targets matching Cover and Build Complete defaults', () => {
    const coverDef = createDefaultCoverMeta();
    const coverTargets = resolveCanonicalHeroSnapTargets(coverDef.az, coverDef.el);
    expect(coverTargets).toEqual({
      snapAzimuths: [34, 146, 214, 326],
      topElevation: 18,
      bottomElevation: -18,
      baseAz: 34,
    });
    expect(snapCameraAngles(37, 22, {
      enabled: true,
      snapAzimuths: coverTargets.snapAzimuths,
      topElevation: coverTargets.topElevation,
      bottomElevation: coverTargets.bottomElevation,
    })).toEqual({
      az: coverDef.az,
      el: coverDef.el,
      side: 'top',
      snappedAz: true,
      snappedEl: true,
    });

    const completeDef = createDefaultCompleteMeta();
    const completeTargets = resolveCanonicalHeroSnapTargets(completeDef.az, completeDef.el);
    expect(completeTargets).toEqual({
      snapAzimuths: [45, 135, 225, 315],
      topElevation: 28,
      bottomElevation: -28,
      baseAz: 45,
    });
    expect(snapCameraAngles(310, 25, {
      enabled: true,
      snapAzimuths: completeTargets.snapAzimuths,
      topElevation: completeTargets.topElevation,
      bottomElevation: completeTargets.bottomElevation,
    })).toEqual({
      az: completeDef.az,
      el: completeDef.el,
      side: 'top',
      snappedAz: true,
      snappedEl: true,
    });
  });

  it('matches canonical corner IDs and steps cleanly across custom canonical azimuth tables', () => {
    const az60 = [60, 120, 240, 300] as const;
    expect(findCanonicalCornerForAzimuth(60, az60)).toBe('front_right');
    expect(findCanonicalCornerForAzimuth(120, az60)).toBe('back_right');
    expect(findCanonicalCornerForAzimuth(240, az60)).toBe('back_left');
    expect(findCanonicalCornerForAzimuth(300, az60)).toBe('front_left');
    expect(findCanonicalCornerForAzimuth(180, az60)).toBeNull();

    // Stepping cycles through the exact canonical views (not +90° off-grid)
    expect(stepCanonicalAzimuth(38, 1)).toBe(142);
    expect(stepCanonicalAzimuth(142, 1)).toBe(218);
    expect(stepCanonicalAzimuth(218, 1)).toBe(322);
    expect(stepCanonicalAzimuth(322, 1)).toBe(38);
    expect(stepCanonicalAzimuth(38, -1)).toBe(322);

    expect(stepCanonicalAzimuth(60, 1, az60)).toBe(120);
    expect(stepCanonicalAzimuth(120, 1, az60)).toBe(240);
    expect(stepCanonicalAzimuth(240, -1, az60)).toBe(120);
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

  it('builds mobile snap toggle toast feedback and restricts it to mobile/touch viewports', () => {
    expect(getCameraSnapToggleFeedbackMessage(true)).toBe('Snapping on.');
    expect(getCameraSnapToggleFeedbackMessage(false)).toBe('Snapping off.');

    expect(shouldShowCameraSnapToggleToast(390, true)).toBe(true);
    expect(shouldShowCameraSnapToggleToast(390, false)).toBe(true);
    expect(shouldShowCameraSnapToggleToast(639, false)).toBe(true);
    expect(shouldShowCameraSnapToggleToast(844, true)).toBe(true);
    expect(shouldShowCameraSnapToggleToast(640, false)).toBe(false);
    expect(shouldShowCameraSnapToggleToast(1280, false)).toBe(false);
  });
});
