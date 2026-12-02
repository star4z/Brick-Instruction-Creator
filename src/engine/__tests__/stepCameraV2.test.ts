import { describe, expect, it } from 'vitest';
import type { WorldBox } from '../minifigPose';
import type { OccluderBox } from '../minifigCamera';
import {
  HIGH_ANGLE_TOP_ELEVATION,
  STEP_CAMERA_FRAMING_MARGIN,
  computeStepOrthoFrustum,
  evaluateStepOcclusionVisibility,
  optimizeStudioStepCameraSequence,
  smoothStepFramingSequence,
} from '../stepCamera';

function makeBox(minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number): WorldBox {
  return {
    min: [minX, minY, minZ],
    max: [maxX, maxY, maxZ],
    center: [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5],
  };
}

describe('Phase 2 — Sub-Box & Intra-Step Occlusion, High-Angle Cavity Views, Framing Smoothing & PLI Fallback', () => {
  it('avoids false occlusion through concave arch cutouts when subBoxes are provided', () => {
    // Arch outer AABB spans [-60..60, 0..80, 20..40], but its solid geometry is only two side pillars + top lintel
    const archOuter = makeBox(-60, 0, 20, 60, 80, 40);
    const archSubs = [
      makeBox(-60, 0, 20, -40, 80, 40), // left pillar
      makeBox(40, 0, 20, 60, 80, 40),   // right pillar
      makeBox(-60, 64, 20, 60, 80, 40), // top lintel
    ];
    // Brick sitting directly behind the open center archway
    const innerBrick = makeBox(-10, 0, -10, 10, 24, 10);

    const coarseVis = evaluateStepOcclusionVisibility([innerBrick], [archOuter], 0, 15).visibility;
    const subBoxOcc: OccluderBox = { box: archOuter, subBoxes: archSubs };
    const subBoxVis = evaluateStepOcclusionVisibility([innerBrick], [subBoxOcc], 0, 15).visibility;

    expect(coarseVis).toBeLessThan(0.5);
    expect(subBoxVis).toBeGreaterThan(0.85);
  });

  it('detects intra-step occlusion when a foreground brick hides a sibling brick placed in the same step', () => {
    const frontWall = makeBox(-40, 0, 20, 40, 64, 40);
    const hiddenDetail = makeBox(-10, 0, -20, 10, 16, 0);

    // Viewing from front (az = 0, el = 20): frontWall sits directly in front of hiddenDetail
    const visFront = evaluateStepOcclusionVisibility([frontWall, hiddenDetail], [], 0, 20);
    // Viewing from back (az = 180, el = 20): hiddenDetail is in front and completely clear
    const visBack = evaluateStepOcclusionVisibility([frontWall, hiddenDetail], [], 180, 20);

    expect(visFront.minVisibility).toBeLessThan(0.4);
    expect(visBack.minVisibility).toBeGreaterThan(0.8);
  });

  it('unlocks special-case High-Angle (58°) view when all 4 standard 30° views are occluded inside a walled room', () => {
    // 4 walls (72 LDU = 3 bricks tall) enclosing a room around [-80..80, 0..72, -80..80]
    // At 30° elevation, ray clears only ~35 LDU at distance 60 (blocked by 72 LDU wall);
    // at 58° elevation, ray clears ~96 LDU at distance 60 (sees straight onto the floor tile!).
    const walls = [
      makeBox(-80, 0, 60, 80, 72, 80),   // front wall
      makeBox(-80, 0, -80, 80, 72, -60), // back wall
      makeBox(60, 0, -60, 80, 72, 60),   // right wall
      makeBox(-80, 0, -60, -60, 72, 60), // left wall
    ];
    const builtBounds = makeBox(-80, 0, -80, 80, 72, 80);
    const floorTile = makeBox(-10, 0, -10, 10, 8, 10);

    const chosen = optimizeStudioStepCameraSequence([
      {
        stepBoxes: [floorTile],
        occludersBefore: walls,
        occluderCountBefore: walls.length,
        builtBoundsBefore: builtBounds,
      },
    ]);

    expect(chosen[0].side).toBe('top');
    expect(chosen[0].el).toBe(HIGH_ANGLE_TOP_ELEVATION);
    expect(chosen[0].visibility).toBeGreaterThan(0.7);
  });

  it('smooths consecutive auto-zoom steps with readability hysteresis and pan deadzone', () => {
    const fullCenter: [number, number, number] = [0, 40, 0];
    const inputs = [
      // Step 0: barely overflows (1.02x < 1.04 hysteresis enter threshold) -> stays full-model
      {
        focusMode: 'auto',
        hasPrevParts: true,
        fullCenter,
        fullRadius: 420,
        newCenter: [100, 40, 100] as [number, number, number],
        newRadius: 30,
        readableTarget: { maxHalfW: 300, maxHalfH: 200, fullHalfW: 306, fullHalfH: 180, newHalfW: 30, newHalfH: 30 },
      },
      // Step 1: clearly exceeds readable budget (1.5x) -> zooms in around [100, 40, 100]
      {
        focusMode: 'auto',
        hasPrevParts: true,
        fullCenter,
        fullRadius: 450,
        newCenter: [100, 40, 100] as [number, number, number],
        newRadius: 30,
        readableTarget: { maxHalfW: 300, maxHalfH: 200, fullHalfW: 450, fullHalfH: 260, newHalfW: 30, newHalfH: 30 },
      },
      // Step 2: nearby new parts [130, 40, 110] stay inside 70% deadzone -> zero pan/scale jump!
      {
        focusMode: 'auto',
        hasPrevParts: true,
        fullCenter,
        fullRadius: 450,
        newCenter: [130, 40, 110] as [number, number, number],
        newRadius: 32,
        readableTarget: { maxHalfW: 300, maxHalfH: 200, fullHalfW: 450, fullHalfH: 260, newHalfW: 32, newHalfH: 32 },
      },
    ];

    const smoothed = smoothStepFramingSequence(inputs);
    expect(smoothed[0].isZoomedIn).toBe(false);
    expect(smoothed[1].isZoomedIn).toBe(true);
    expect(smoothed[2].isZoomedIn).toBe(true);
    expect(smoothed[2].center).toEqual(smoothed[1].center);
    expect(smoothed[2].radius).toBe(smoothed[1].radius);
  });

  it('uses bounded 12% zoom-out fallback in computeStepOrthoFrustum when shift headroom alone cannot clear PLI', () => {
    // Tight square model filling almost the whole viewport with a small top-left PLI
    const slab = [makeBox(-100, -100, -100, 100, 100, 100)];
    const bounds = { minX: -100, maxX: 100, minY: -100, maxY: 100, minZ: -100, maxZ: 100 };

    const baseNoPli = computeStepOrthoFrustum(bounds, 180, 180, 0, 0, 1.0, 1.0, STEP_CAMERA_FRAMING_MARGIN, {
      partBoxes: slab,
      origin: [0, 0, 0],
    });
    const withSmallPli = computeStepOrthoFrustum(bounds, 180, 180, 0, 0, 1.0, 1.0, STEP_CAMERA_FRAMING_MARGIN, {
      partBoxes: slab,
      origin: [0, 0, 0],
      pliObstacle: { widthFrac: 0.14, heightFrac: 0.10 },
    });

    expect(withSmallPli.pliCleared).toBe(true);
    expect(withSmallPli.orthoHalfW).toBeGreaterThanOrEqual(baseNoPli.orthoHalfW);
    expect(withSmallPli.orthoHalfW).toBeLessThanOrEqual(baseNoPli.orthoHalfW * 1.13);
  });
});
