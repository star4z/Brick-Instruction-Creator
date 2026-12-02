import { describe, expect, it } from 'vitest';
import type { WorldBox } from '../minifigPose';
import {
  countTrueMechanicalMates,
  createSweptInsertionGuards,
  transformLocalConnectorsToWorld,
} from '../partContact';
import {
  computeGroundSupportHull2D,
  distanceOutsideHull2D,
  edgeMateKey,
  evaluatePlacementStability,
  findUnstableFrontierParts,
} from '../structuralStability';
import {
  areOnOppositeWalls,
  classifySameSkuPattern,
  computePrincipalAxes2D,
} from '../dynamicStepSizer';
import { computeStep1ConnectionFacingCost } from '../stepCamera';

function box(minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number): WorldBox {
  return {
    min: [minX, minY, minZ],
    max: [maxX, maxY, maxZ],
    center: [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5],
  };
}

describe('Phase 1 — True Mating, Swept Insertion, Stability & Non-Axis-Aligned Patterns', () => {
  it('detects flush non-mating side contact vs true stud-to-anti-stud mating', () => {
    const wallBox = box(0, 0, 0, 20, 24, 60);
    const tileBox = box(20, 0, 10, 40, 8, 30);

    const wallConn = transformLocalConnectorsToWorld(
      {
        studs: [[0, 24, 0, 0, 1, 0]],
        antiStuds: [[0, 0, 0, 0, -1, 0]],
      },
      [10, 0, 30],
      [1, 0, 0, 0, 1, 0, 0, 0, 1],
    );
    const tileConn = transformLocalConnectorsToWorld(
      {
        antiStuds: [[0, 0, 0, 0, -1, 0]],
      },
      [30, 0, 20],
      [1, 0, 0, 0, 1, 0, 0, 0, 1],
    );

    const sideRes = countTrueMechanicalMates(wallConn, tileConn, wallBox, tileBox);
    expect(sideRes.mates).toBe(0);
    expect(sideRes.isFlushNonMating).toBe(true);

    // Now place a plate directly on top of the wall's stud
    const topPlateBox = box(0, 24, 20, 20, 32, 40);
    const topPlateConn = transformLocalConnectorsToWorld(
      { antiStuds: [[0, 0, 0, 0, -1, 0]] },
      [10, 24, 30],
      [1, 0, 0, 0, 1, 0, 0, 0, 1],
    );
    const topRes = countTrueMechanicalMates(wallConn, topPlateConn, wallBox, topPlateBox);
    expect(topRes.mates).toBeGreaterThanOrEqual(1);
    expect(topRes.isFlushNonMating).toBe(false);
  });

  it('blocks closing a roof/lintel over a grounded interior part via swept-volume collision', () => {
    // Part 0: floor baseplate (placed)
    // Part 1: interior brick resting on floor (unplaced, touches 0)
    // Part 2: tall side wall resting on floor (placed)
    // Part 3: roof slab spanning over Part 1 (unplaced, touches 2)
    const boxes = [
      box(0, 0, 0, 100, 8, 60),
      box(20, 8, 20, 40, 32, 40),
      box(0, 8, 0, 20, 40, 60),
      box(0, 40, 0, 60, 48, 60),
    ];
    const adj = [
      [1, 2],
      [0],
      [0, 3],
      [2],
    ];
    const roles = ['structural', 'brick', 'structural', 'structural'];
    const belowMap = [[], [0], [0], [2]];

    const guards = createSweptInsertionGuards(boxes, adj, roles, belowMap, [0, 1, 2, 3]);
    expect(guards.blocksInsertionOf.get(3)).toContain(1);

    const placedBefore = new Set([0, 2]);
    const remaining = new Set([1, 3]);
    expect(guards.isBlocked(3, placedBefore, new Set(), remaining)).toBe(true);
    expect(guards.isBlocked(1, placedBefore, new Set(), remaining)).toBe(false);
  });

  it('flags heavy single-stud cantilever and tip-over placements in structuralStability', () => {
    // Part 0: compact 2x2 base on ground [0..40, 0..24, 0..40]
    // Part 1: heavy 2x12 beam cantilevered far out [20..260, 24..48, 0..40] held by 1 mate
    // Part 2: stable 2x2 brick directly centered on base [0..40, 24..48, 0..40]
    const boxes = [
      box(0, 0, 0, 40, 24, 40),
      box(20, 24, 0, 260, 48, 40),
      box(0, 24, 0, 40, 48, 40),
    ];
    const adj = [[1, 2], [0], [0]];
    const mates = new Map<string, number>([
      [edgeMateKey(0, 1), 1],
      [edgeMateKey(0, 2), 4],
    ]);
    const placed = new Set([0]);

    const hull = computeGroundSupportHull2D(placed, boxes, 0);
    expect(distanceOutsideHull2D(20, 20, hull)).toBe(0);
    expect(distanceOutsideHull2D(140, 20, hull)).toBeGreaterThan(90);

    const cantRes = evaluatePlacementStability(1, placed, boxes, adj, mates);
    expect(cantRes.isUnstableCantilever).toBe(true);
    expect(cantRes.wouldTipAssembly).toBe(true);

    const stableRes = evaluatePlacementStability(2, placed, boxes, adj, mates);
    expect(stableRes.isUnstableCantilever).toBe(false);
    expect(stableRes.wouldTipAssembly).toBe(false);

    const unstableSet = findUnstableFrontierParts([1, 2], placed, boxes, adj, mates);
    expect(unstableSet.has(1)).toBe(true);
    expect(unstableSet.has(2)).toBe(false);
  });

  it('recognizes 45-degree diagonal rows and rotated pairs without axis-aligned bias', () => {
    const modelBounds = box(-200, 0, -200, 200, 80, 200);
    const b0 = box(-10, 0, -10, 10, 24, 10);
    const b1 = box(10, 0, 10, 30, 24, 30);
    const b2 = box(30, 0, 30, 50, 24, 50);

    // 3rd brick continuing a 45-degree diagonal row at uniform pitch
    expect(classifySameSkuPattern(b2, [b0, b1], modelBounds)).toBe('structured');

    // Rotated 45-degree pair using local rotation matrix
    const c = Math.SQRT1_2;
    const rot45 = [c, 0, -c, 0, 1, 0, c, 0, c];
    expect(classifySameSkuPattern(b1, [b0], modelBounds, rot45)).toBe('structured');

    // 2D PCA principal axes for a diagonal wall
    const diagBoxes = [
      box(-120, 0, -120, -100, 24, -100),
      box(-60, 0, -60, -40, 24, -40),
      box(0, 0, 0, 20, 24, 20),
      box(60, 0, 60, 80, 24, 80),
      box(120, 0, 120, 140, 24, 140),
    ];
    const axes = computePrincipalAxes2D(diagBoxes);
    expect(axes).not.toBeNull();
    // Opposite ends along the diagonal principal axis
    expect(areOnOppositeWalls(diagBoxes[0], diagBoxes[4], modelBounds, false, axes)).toBe(true);

    // Step 1 diagonal overhang connection facing cost
    const lower = box(0, 0, 0, 40, 8, 40);
    const upperDiag = box(20, 8, 20, 80, 16, 80); // overhangs toward (+X, +Z) = az 45°
    const costBlocked = computeStep1ConnectionFacingCost([lower, upperDiag], 45, false);
    const costFacing = computeStep1ConnectionFacingCost([lower, upperDiag], 225, false);
    expect(costFacing).toBeLessThan(costBlocked);
  });
});
