import { describe, expect, it } from 'vitest';
import { analyzeSnotAppendages, type SnotAppendagePartInput } from '../snotAppendage';
import { buildPhysicalVerticalPrereqMap } from '../partContact';
import {
  compareFrontierCandidates,
  computeBoundsFromBoxes,
  createGroundedPrereqChecker,
  expandBoundsWithBox,
  isCandidateConnectedForStep,
  selectDynamicStepIndices,
  type DynamicPartDescriptor,
} from '../dynamicStepSizer';
import { DEFAULT_STUDIO_CAMERA } from '../minifigCamera';
import type { WorldBox } from '../minifigPose';

const R_ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
// Local +Y rotated to +Z (sideways SNOT)
const R_SNOT_Z = [1, 0, 0, 0, 0, -1, 0, 1, 0];

function makeBox(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): WorldBox {
  return {
    min: [x0, y0, z0],
    max: [x1, y1, z1],
    center: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
  };
}

function addUndirectedEdge(adj: number[][], a: number, b: number) {
  if (!adj[a].includes(b)) adj[a].push(b);
  if (!adj[b].includes(a)) adj[b].push(a);
}

/**
 * Runs the same bottom-up frontier + dynamic step sizer loop used in modelParser.ts
 * with SNOT appendage deferral enabled, returning the step-by-step part index history.
 */
function simulateSteps(
  parts: SnotAppendagePartInput[],
  adj: number[][],
): number[][] {
  const boxes = parts.map((p) => p.box);
  const roles = parts.map((p) => p.role);
  const claddingFlags = parts.map((p) => Boolean(p.isCladding));
  const { belowMap } = buildPhysicalVerticalPrereqMap(boxes, adj, roles, claddingFlags);
  const snotPlan = analyzeSnotAppendages(parts, adj, belowMap);
  for (const [capIdx, supIdx] of snotPlan.overheadCapPrereqPairs) {
    if (!belowMap[capIdx].includes(supIdx)) belowMap[capIdx].push(supIdx);
  }

  const layerY = parts.map((p) => p.box.min[1]);
  for (const [idx, effY] of snotPlan.deferredLayerY.entries()) {
    if (effY > layerY[idx]) layerY[idx] = effY;
  }

  const descriptors: DynamicPartDescriptor[] = parts.map((p, i) => ({
    index: i,
    partId: p.partId ?? `p${i}`,
    colorId: 0,
    sku: `${p.partId ?? `p${i}`}|0`,
    role: p.role,
    box: p.box,
    layerY: layerY[i],
    isCladding: Boolean(p.isCladding),
  }));

  const modelBounds = computeBoundsFromBoxes(boxes);
  let builtBounds: WorldBox | null = null;
  const activeCam = { ...DEFAULT_STUDIO_CAMERA };
  const placed = new Set<number>();
  const remaining = new Set<number>(parts.map((_, i) => i));
  const history: number[][] = [];

  while (remaining.size > 0) {
    const placedBeforeStep = new Set(placed);
    const isPrereqGrounded = placedBeforeStep.size > 0
      ? createGroundedPrereqChecker(adj, belowMap, placedBeforeStep, remaining)
      : null;

    let frontier: number[];
    if (placed.size === 0) {
      const pool = Array.from(remaining).filter(
        (i) => !claddingFlags[i] && !snotPlan.deferredLayerY.has(i) && !belowMap[i].some((u) => remaining.has(u)),
      );
      const base = pool.length > 0 ? pool : Array.from(remaining);
      base.sort((a, b) => layerY[a] - layerY[b]);
      frontier = base;
    } else {
      const rawFrontier = Array.from(remaining).filter((i) => adj[i].some((nb) => placedBeforeStep.has(nb)));
      const unblocked = rawFrontier.filter(
        (i) =>
          !snotPlan.isWaitingForAnchors(i, placedBeforeStep, remaining) &&
          !belowMap[i].some((u) => remaining.has(u) && isPrereqGrounded!(u)),
      );
      frontier = unblocked.length > 0 ? unblocked : rawFrontier;
      if (frontier.length === 0) {
        frontier = Array.from(remaining).sort((a, b) => layerY[a] - layerY[b]);
      }
      const skuCounts = new Map<string, number>();
      for (const idx of frontier) {
        skuCounts.set(descriptors[idx].sku, (skuCounts.get(descriptors[idx].sku) ?? 0) + 1);
      }
      frontier.sort((a, b) =>
        compareFrontierCandidates(descriptors[a], descriptors[b], activeCam.corner, builtBounds ?? modelBounds, skuCounts),
      );
    }

    const anchor = frontier[0];
    const anchorY = layerY[anchor];
    const anchorConnectedToPrev = placedBeforeStep.size > 0 && adj[anchor].some((nb) => placedBeforeStep.has(nb));
    const stepIdx = selectDynamicStepIndices({
      anchor,
      parts: descriptors,
      getEligibleCandidates: (placedInStep) => {
        const supportSet = placedBeforeStep.size > 0 ? placedBeforeStep : placedInStep;
        return Array.from(remaining).filter((i) => {
          if (placedInStep.has(i)) return false;
          if (snotPlan.isWaitingForAnchors(i, supportSet, remaining)) return false;
          if (Math.abs(layerY[i] - anchorY) > 12) return false;
          if (placedBeforeStep.size > 0) {
            if (belowMap[i].some((u) => !placedBeforeStep.has(u) && isPrereqGrounded!(u))) return false;
          } else {
            if (belowMap[i].length > 0) return false;
          }
          return isCandidateConnectedForStep(i, anchorConnectedToPrev, adj, placedBeforeStep, placedInStep);
        });
      },
      modelBounds,
      builtBounds,
      activeCam,
      isFirstStep: history.length === 0,
      totalPartsInScope: parts.length,
      isSubmodel: false,
    });

    if (placedBeforeStep.size > 0) {
      for (const pi of stepIdx) {
        expect(adj[pi].some((nb) => placedBeforeStep.has(nb))).toBe(true);
      }
    }
    history.push(stepIdx);
    for (const pi of stepIdx) {
      remaining.delete(pi);
      placed.add(pi);
      builtBounds = expandBoundsWithBox(builtBounds, boxes[pi]);
    }
  }

  return history;
}

describe('analyzeSnotAppendages', () => {
  it('defers low-hanging front SNOT pieces and their attached window assembly until after the upright cab walls are built', () => {
    // 0: Floor plate (y = 0..8)
    // 1, 2: Front floor-level upright SNOT bricks 11211 (y = 8..32, z = 40..60)
    // 3, 4: Lower side walls (y = 8..32, z = -40..40)
    // 5, 6: Mid side walls (y = 32..64, z = -40..40)
    // 7, 8: Upper side walls (y = 64..96, z = -40..40)
    // 9, 10: Two black sideways pieces hanging DOWNWARD off front SNOT bricks (y = 0..24, z = 60..68)
    // 11: Sideways front window fascia attached to the two black pieces (y = 24..96, z = 60..68)
    const parts: SnotAppendagePartInput[] = [
      { index: 0, partId: '3035', partName: 'Plate 4 x 8', role: 'structural', m: R_ID, box: makeBox(-40, 0, -40, 40, 8, 60) },
      { index: 1, partId: '11211', partName: 'Brick Modified 1 x 2 with Studs on 1 Side', role: 'structural', m: R_ID, box: makeBox(-40, 8, 40, -10, 32, 60) },
      { index: 2, partId: '11211', partName: 'Brick Modified 1 x 2 with Studs on 1 Side', role: 'structural', m: R_ID, box: makeBox(10, 8, 40, 40, 32, 60) },
      { index: 3, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(-40, 8, -40, -20, 32, 40) },
      { index: 4, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(20, 8, -40, 40, 32, 40) },
      { index: 5, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(-40, 32, -40, -20, 64, 40) },
      { index: 6, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(20, 32, -40, 40, 64, 40) },
      { index: 7, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(-40, 64, -40, -20, 96, 40) },
      { index: 8, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(20, 64, -40, 40, 96, 40) },
      { index: 9, partId: '3023', partName: 'Plate 1 x 2', role: 'structural', m: R_SNOT_Z, box: makeBox(-40, 0, 60, -10, 24, 68) },
      { index: 10, partId: '3023', partName: 'Plate 1 x 2', role: 'structural', m: R_SNOT_Z, box: makeBox(10, 0, 60, 40, 24, 68) },
      { index: 11, partId: '60594', partName: 'Window 1 x 4 x 3', role: 'structural', m: R_SNOT_Z, box: makeBox(-40, 24, 60, 40, 96, 68) },
    ];

    const adj: number[][] = parts.map(() => []);
    addUndirectedEdge(adj, 0, 1);
    addUndirectedEdge(adj, 0, 2);
    addUndirectedEdge(adj, 0, 3);
    addUndirectedEdge(adj, 0, 4);
    addUndirectedEdge(adj, 3, 5);
    addUndirectedEdge(adj, 4, 6);
    addUndirectedEdge(adj, 5, 7);
    addUndirectedEdge(adj, 6, 8);
    // Horizontal SNOT stud connections from 11211 -> black hanging pieces -> window
    addUndirectedEdge(adj, 1, 9);
    addUndirectedEdge(adj, 2, 10);
    addUndirectedEdge(adj, 9, 11);
    addUndirectedEdge(adj, 10, 11);

    const history = simulateSteps(parts, adj);
    const stepOf = (idx: number) => history.findIndex((s) => s.includes(idx));

    // All upright side walls (3..8) must be placed BEFORE the front black SNOT pieces (9, 10) and window (11)!
    for (const wallIdx of [3, 4, 5, 6, 7, 8]) {
      expect(stepOf(wallIdx)).toBeLessThan(stepOf(9));
      expect(stepOf(wallIdx)).toBeLessThan(stepOf(10));
      expect(stepOf(wallIdx)).toBeLessThan(stepOf(11));
    }
    // And the two black pieces precede the window attached to them
    expect(stepOf(9)).toBeLessThan(stepOf(11));
    expect(stepOf(10)).toBeLessThan(stepOf(11));
  });

  it('handles mixed SNOT-rooted assemblies where an upright window rests on sideways SNOT pieces and meets an upright roof overhang without deadlocking', () => {
    // 0: Floor (y = 0..8)
    // 1: Front SNOT brick 11211 (y = 8..32)
    // 2, 3: Side walls lower (y = 8..48)
    // 4, 5: Side walls upper (y = 48..88)
    // 6: Black sideways SNOT mount hanging on front SNOT brick (y = 0..24, z = 60..72)
    // 7: UPRIGHT window resting solely on the black SNOT mount (y = 24..88, z = 60..72)
    // 8: Upright roof plate spanning side walls AND overhanging onto top of window (y = 88..96)
    const parts: SnotAppendagePartInput[] = [
      { index: 0, partId: '3035', partName: 'Plate 4 x 8', role: 'structural', m: R_ID, box: makeBox(-40, 0, -40, 40, 8, 60) },
      { index: 1, partId: '11211', partName: 'Brick Modified 1 x 2 with Studs on 1 Side', role: 'structural', m: R_ID, box: makeBox(-20, 8, 40, 20, 32, 60) },
      { index: 2, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(-40, 8, -40, -20, 48, 40) },
      { index: 3, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(20, 8, -40, 40, 48, 40) },
      { index: 4, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(-40, 48, -40, -20, 88, 40) },
      { index: 5, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(20, 48, -40, 40, 88, 40) },
      { index: 6, partId: '3023', partName: 'Plate 1 x 2', role: 'structural', m: R_SNOT_Z, box: makeBox(-20, 0, 60, 20, 24, 72) },
      { index: 7, partId: '60594', partName: 'Window 1 x 4 x 3', role: 'structural', m: R_ID, box: makeBox(-20, 24, 60, 20, 88, 72) },
      { index: 8, partId: '3032', partName: 'Plate 4 x 6', role: 'structural', m: R_ID, box: makeBox(-40, 88, -40, 40, 96, 72) },
    ];

    const adj: number[][] = parts.map(() => []);
    addUndirectedEdge(adj, 0, 1);
    addUndirectedEdge(adj, 0, 2);
    addUndirectedEdge(adj, 0, 3);
    addUndirectedEdge(adj, 2, 4);
    addUndirectedEdge(adj, 3, 5);
    addUndirectedEdge(adj, 1, 6);
    addUndirectedEdge(adj, 6, 7);
    addUndirectedEdge(adj, 4, 8);
    addUndirectedEdge(adj, 5, 8);
    addUndirectedEdge(adj, 7, 8);

    const history = simulateSteps(parts, adj);
    const stepOf = (idx: number) => history.findIndex((s) => s.includes(idx));

    // Side walls (2, 3, 4, 5) finish BEFORE the front SNOT mount (6) and window (7)
    for (const wallIdx of [2, 3, 4, 5]) {
      expect(stepOf(wallIdx)).toBeLessThan(stepOf(6));
      expect(stepOf(wallIdx)).toBeLessThan(stepOf(7));
    }
    // Front SNOT mount -> upright window -> roof overhang (zero deadlock!)
    expect(stepOf(6)).toBeLessThan(stepOf(7));
    expect(stepOf(7)).toBeLessThan(stepOf(8));
  });

  it('also defers upright brackets cantilevered horizontally off front SNOT bricks', () => {
    // 0: Floor, 1: Front SNOT brick 11211, 2..5: Side walls up to y = 80
    // 6: Upright Bracket 99780 clutched horizontally onto front studs of 11211 (y = 0..24, z = 60..72)
    // 7: Upright window sitting on top of the cantilevered bracket (y = 24..80, z = 60..72)
    const parts: SnotAppendagePartInput[] = [
      { index: 0, partId: '3035', partName: 'Plate 4 x 8', role: 'structural', m: R_ID, box: makeBox(-40, 0, -40, 40, 8, 60) },
      { index: 1, partId: '11211', partName: 'Brick Modified 1 x 2 with Studs on 1 Side', role: 'structural', m: R_ID, box: makeBox(-20, 8, 40, 20, 32, 60) },
      { index: 2, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(-40, 8, -40, -20, 44, 40) },
      { index: 3, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(20, 8, -40, 40, 44, 40) },
      { index: 4, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(-40, 44, -40, -20, 80, 40) },
      { index: 5, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(20, 44, -40, 40, 80, 40) },
      { index: 6, partId: '99780', partName: 'Bracket 1 x 2 - 1 x 2 Inverted', role: 'structural', m: R_ID, box: makeBox(-20, 0, 60, 20, 24, 72) },
      { index: 7, partId: '60594', partName: 'Window 1 x 4 x 3', role: 'structural', m: R_ID, box: makeBox(-20, 24, 60, 20, 80, 72) },
    ];

    const adj: number[][] = parts.map(() => []);
    addUndirectedEdge(adj, 0, 1);
    addUndirectedEdge(adj, 0, 2);
    addUndirectedEdge(adj, 0, 3);
    addUndirectedEdge(adj, 2, 4);
    addUndirectedEdge(adj, 3, 5);
    addUndirectedEdge(adj, 1, 6);
    addUndirectedEdge(adj, 6, 7);

    const history = simulateSteps(parts, adj);
    const stepOf = (idx: number) => history.findIndex((s) => s.includes(idx));

    for (const wallIdx of [2, 3, 4, 5]) {
      expect(stepOf(wallIdx)).toBeLessThan(stepOf(6));
      expect(stepOf(wallIdx)).toBeLessThan(stepOf(7));
    }
    expect(stepOf(6)).toBeLessThan(stepOf(7));
  });

  it('waits for both lower and upper SNOT anchors when an appendage attaches at multiple heights', () => {
    const parts: SnotAppendagePartInput[] = [
      { index: 0, partId: '3035', partName: 'Plate 4 x 8', role: 'structural', m: R_ID, box: makeBox(-40, 0, -40, 40, 8, 60) },
      { index: 1, partId: '11211', partName: 'Brick Modified 1 x 2 with Studs on 1 Side', role: 'structural', m: R_ID, box: makeBox(-20, 8, 40, 20, 32, 60) },
      { index: 2, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(-20, 32, 40, 20, 56, 60) },
      { index: 3, partId: '11211', partName: 'Brick Modified 1 x 2 with Studs on 1 Side', role: 'structural', m: R_ID, box: makeBox(-20, 56, 40, 20, 80, 60) },
      { index: 4, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(-40, 8, -40, -20, 32, 40) },
      { index: 5, partId: '3023', partName: 'Plate 1 x 2', role: 'structural', m: R_SNOT_Z, box: makeBox(-20, 8, 60, 20, 80, 68) },
    ];

    const adj: number[][] = parts.map(() => []);
    addUndirectedEdge(adj, 0, 1);
    addUndirectedEdge(adj, 0, 4);
    addUndirectedEdge(adj, 1, 2);
    addUndirectedEdge(adj, 2, 3);
    addUndirectedEdge(adj, 1, 5);
    addUndirectedEdge(adj, 3, 5);

    const { belowMap } = buildPhysicalVerticalPrereqMap(parts.map((p) => p.box), adj, parts.map((p) => p.role), parts.map(() => false));
    const plan = analyzeSnotAppendages(parts, adj, belowMap);

    // Before upper SNOT brick (3) is placed, part 5 must wait for anchors
    expect(plan.isWaitingForAnchors(5, new Set([0, 1, 4]), new Set([2, 3, 5]))).toBe(true);
    // Once both lower (1) and upper (3) anchors are placed, part 5 is ready
    expect(plan.isWaitingForAnchors(5, new Set([0, 1, 2, 3, 4]), new Set([5]))).toBe(false);
  });

  it('does not defer predominantly sideways-built models or structural bridges between two major upright cores', () => {
    // Predominantly sideways model (4 sideways, 2 upright) -> empty plan
    const sidewaysModel: SnotAppendagePartInput[] = [
      { index: 0, role: 'structural', m: R_ID, box: makeBox(0, 0, 0, 20, 24, 20) },
      { index: 1, role: 'structural', m: R_ID, box: makeBox(0, 24, 0, 20, 48, 20) },
      { index: 2, role: 'structural', m: R_SNOT_Z, box: makeBox(0, 0, 20, 20, 24, 28) },
      { index: 3, role: 'structural', m: R_SNOT_Z, box: makeBox(0, 0, 28, 20, 24, 36) },
      { index: 4, role: 'structural', m: R_SNOT_Z, box: makeBox(0, 0, 36, 20, 24, 44) },
      { index: 5, role: 'structural', m: R_SNOT_Z, box: makeBox(0, 0, 44, 20, 24, 52) },
    ];
    const adj1: number[][] = sidewaysModel.map(() => []);
    for (let i = 0; i < 5; i++) addUndirectedEdge(adj1, i, i + 1);
    const plan1 = analyzeSnotAppendages(sidewaysModel, adj1, sidewaysModel.map(() => []));
    expect(plan1.clusters).toHaveLength(0);

    // Two large upright towers (4 bricks each) bridged by a single sideways plate -> NOT deferred
    const bridgedModel: SnotAppendagePartInput[] = [
      // Tower A (0..3)
      { index: 0, role: 'structural', m: R_ID, box: makeBox(0, 0, 0, 20, 24, 20) },
      { index: 1, role: 'structural', m: R_ID, box: makeBox(0, 24, 0, 20, 48, 20) },
      { index: 2, role: 'structural', m: R_ID, box: makeBox(0, 48, 0, 20, 72, 20) },
      { index: 3, role: 'structural', m: R_ID, box: makeBox(0, 72, 0, 20, 96, 20) },
      // Tower B (4..7)
      { index: 4, role: 'structural', m: R_ID, box: makeBox(40, 0, 0, 60, 24, 20) },
      { index: 5, role: 'structural', m: R_ID, box: makeBox(40, 24, 0, 60, 48, 20) },
      { index: 6, role: 'structural', m: R_ID, box: makeBox(40, 48, 0, 60, 72, 20) },
      { index: 7, role: 'structural', m: R_ID, box: makeBox(40, 72, 0, 60, 96, 20) },
      // Sideways bridge (8) linking Tower A and Tower B
      { index: 8, role: 'structural', m: R_SNOT_Z, box: makeBox(20, 24, 0, 40, 48, 8) },
    ];
    const adj2: number[][] = bridgedModel.map(() => []);
    addUndirectedEdge(adj2, 0, 1);
    addUndirectedEdge(adj2, 1, 2);
    addUndirectedEdge(adj2, 2, 3);
    addUndirectedEdge(adj2, 4, 5);
    addUndirectedEdge(adj2, 5, 6);
    addUndirectedEdge(adj2, 6, 7);
    addUndirectedEdge(adj2, 1, 8);
    addUndirectedEdge(adj2, 5, 8);
    const plan2 = analyzeSnotAppendages(bridgedModel, adj2, bridgedModel.map(() => []));
    expect(plan2.clusters).toHaveLength(0);
  });

  it('waits for flush-backing ordinary upright wall bricks behind a sideways tile before attaching the tile', () => {
    // Local +Y rotated to -X (front face inward toward -X, hollow back face toward +X wall)
    const R_SNOT_NEG_X = [0, -1, 0, 0, 0, -1, 1, 0, 0];

    // 0: Floor plate (x=0..60, y=0..8, z=0..160)
    // 1: Lower wall under SNOT brick (x=40..60, y=8..32, z=0..80)
    // 2: Lower window frame under ordinary wall brick (x=40..60, y=8..32, z=80..160)
    // 3: Upper SNOT brick 11211 with side studs facing -X (x=40..60, y=32..56, z=0..80)
    // 4: Adjacent ordinary upright brick 3010 with NO side studs (x=40..60, y=32..56, z=80..160)
    // 5: Interior seat touching the smooth FRONT face of the tile (x=12..32, y=32..56, z=40..120)
    // 6: Sideways 1x6 tile (x=32..40, y=36..56, z=40..160) — clutched to SNOT brick (3) only,
    //    with its overhanging half (z=80..160) sitting flush against ordinary brick (4)
    const parts: SnotAppendagePartInput[] = [
      { index: 0, partId: '3034', partName: 'Plate 2 x 8', role: 'structural', m: R_ID, box: makeBox(0, 0, 0, 60, 8, 160) },
      { index: 1, partId: '3010', partName: 'Brick 1 x 4', role: 'structural', m: R_ID, box: makeBox(40, 8, 0, 60, 32, 80) },
      { index: 2, partId: '60594', partName: 'Window Frame', role: 'structural', m: R_ID, box: makeBox(40, 8, 80, 60, 32, 160) },
      { index: 3, partId: '11211', partName: 'Brick 1 x 2 with 2 Studs on 1 Side', shape: 'snot1', role: 'structural', m: R_ID, box: makeBox(40, 32, 0, 60, 56, 80) },
      { index: 4, partId: '3010', partName: 'Brick 1 x 4', role: 'structural', m: R_ID, box: makeBox(40, 32, 80, 60, 56, 160) },
      { index: 5, partId: '3001', partName: 'Brick 2 x 4', role: 'structural', m: R_ID, box: makeBox(12, 32, 40, 32, 56, 120) },
      { index: 6, partId: '6636', partName: 'Tile 1 x 6', role: 'structural', m: R_SNOT_NEG_X, box: makeBox(32, 36, 40, 40, 56, 160), isCladding: true },
    ];
    const adj: number[][] = parts.map(() => []);
    addUndirectedEdge(adj, 0, 1);
    addUndirectedEdge(adj, 0, 2);
    addUndirectedEdge(adj, 0, 5);
    addUndirectedEdge(adj, 1, 3);
    addUndirectedEdge(adj, 2, 4);
    // Tile (6) only physically clutches SNOT brick (3) — NOT ordinary brick (4) or front seat (5)
    addUndirectedEdge(adj, 3, 6);

    const { belowMap } = buildPhysicalVerticalPrereqMap(
      parts.map((p) => p.box),
      adj,
      parts.map((p) => p.role),
      parts.map((p) => Boolean(p.isCladding)),
    );
    const plan = analyzeSnotAppendages(parts, adj, belowMap);
    const anchors = plan.prereqAnchorsByPart.get(6) ?? [];

    // Both the SNOT brick (3) AND the flush-backing ordinary wall brick (4) must be prerequisites
    expect(anchors).toContain(3);
    expect(anchors).toContain(4);
    // Front-facing interior part (5) must NOT block the tile
    expect(anchors).not.toContain(5);

    // Before ordinary brick (4) is placed, tile (6) must wait
    expect(plan.isWaitingForAnchors(6, new Set([0, 1, 2, 3, 5]), new Set([4, 6]))).toBe(true);
    // Once both SNOT brick (3) and flush-backing brick (4) are placed, tile (6) is ready
    expect(plan.isWaitingForAnchors(6, new Set([0, 1, 2, 3, 4]), new Set([5, 6]))).toBe(false);

    // End-to-end simulation places ordinary brick (4) strictly before sideways tile (6)
    const history = simulateSteps(parts, adj);
    const stepOf = (idx: number) => history.findIndex((s) => s.includes(idx));
    expect(stepOf(4)).toBeLessThan(stepOf(6));
    expect(stepOf(3)).toBeLessThan(stepOf(6));
  });

  it('keeps flush-backing prerequisites cycle-free when an overhead cap rests on top of a sideways tile', () => {
    const R_SNOT_NEG_X = [0, -1, 0, 0, 0, -1, 1, 0, 0];
    // 0: Floor, 1: Lower wall, 2: Lower wall 2, 3: SNOT brick, 4: Ordinary wall brick behind tile,
    // 5: Sideways tile, 6: Overhead roof cap resting on top of wall + tile
    const parts: SnotAppendagePartInput[] = [
      { index: 0, partId: '3034', partName: 'Plate 2 x 8', role: 'structural', m: R_ID, box: makeBox(0, 0, 0, 60, 8, 160) },
      { index: 1, partId: '3010', partName: 'Brick 1 x 4', role: 'structural', m: R_ID, box: makeBox(40, 8, 0, 60, 32, 80) },
      { index: 2, partId: '3010', partName: 'Brick 1 x 4', role: 'structural', m: R_ID, box: makeBox(40, 8, 80, 60, 32, 160) },
      { index: 3, partId: '11211', partName: 'Brick 1 x 2 with 2 Studs on 1 Side', shape: 'snot1', role: 'structural', m: R_ID, box: makeBox(40, 32, 0, 60, 56, 80) },
      { index: 4, partId: '3010', partName: 'Brick 1 x 4', role: 'structural', m: R_ID, box: makeBox(40, 32, 80, 60, 56, 160) },
      { index: 5, partId: '6636', partName: 'Tile 1 x 6', role: 'structural', m: R_SNOT_NEG_X, box: makeBox(32, 36, 40, 40, 56, 160), isCladding: true },
      { index: 6, partId: '3034', partName: 'Plate 2 x 8', role: 'structural', m: R_ID, box: makeBox(32, 56, 40, 60, 64, 160) },
    ];
    const adj: number[][] = parts.map(() => []);
    addUndirectedEdge(adj, 0, 1);
    addUndirectedEdge(adj, 0, 2);
    addUndirectedEdge(adj, 1, 3);
    addUndirectedEdge(adj, 2, 4);
    addUndirectedEdge(adj, 3, 5);
    addUndirectedEdge(adj, 3, 6);
    addUndirectedEdge(adj, 4, 6);
    addUndirectedEdge(adj, 5, 6);

    const history = simulateSteps(parts, adj);
    const stepOf = (idx: number) => history.findIndex((s) => s.includes(idx));
    // Wall bricks (3, 4) -> Sideways tile (5) -> Overhead roof cap (6)
    expect(stepOf(3)).toBeLessThan(stepOf(5));
    expect(stepOf(4)).toBeLessThan(stepOf(5));
    expect(stepOf(5)).toBeLessThan(stepOf(6));
  });
});
