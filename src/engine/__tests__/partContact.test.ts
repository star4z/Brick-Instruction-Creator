import { describe, expect, it } from 'vitest';
import { compileDatEntry, type DatEntrySource } from '../datCompiler';
import {
  DEFAULT_STUDIO_CAMERA,
  type StudioCameraPose,
} from '../minifigCamera';
import type { Mat3, WorldBox } from '../minifigPose';
import {
  compareFrontierCandidates,
  computeBoundsFromBoxes,
  createGroundedPrereqChecker,
  expandBoundsWithBox,
  isCandidateConnectedForStep,
  selectDynamicStepIndices,
  type DynamicPartDescriptor,
} from '../dynamicStepSizer';
import {
  boxesPhysicallyTouchBasic,
  buildLocalSubBoxes,
  buildPhysicalVerticalPrereqMap,
  canFlushSidewaysConnect,
  classifySidewaysCapability,
  createHorizontalFastenerGuards,
  createVerticalRodHostGuards,
  createVerticalSandwichGuards,
  minSubBoxGap,
  partsPhysicallyTouch,
  transformLocalBox6ToWorld,
  type LocalBox6,
} from '../partContact';

const R_ID: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const R_180_Y: Mat3 = [-1, 0, 0, 0, 1, 0, 0, 0, -1];
const R_90_Y: Mat3 = [0, 0, 1, 0, 1, 0, -1, 0, 0];

/** Emits LDraw type-4 quad lines for an axis-aligned solid box in Y-up coords converted to LDraw Y-down/Z-flipped. */
function ldrawBoxQuads(
  minX: number, minY: number, minZ: number,
  maxX: number, maxY: number, maxZ: number,
): string[] {
  // Convert desired Y-up (x, y, z) -> LDraw (x, -y, -z)
  const x0 = minX, x1 = maxX;
  const y0 = -maxY, y1 = -minY;
  const z0 = -maxZ, z1 = -minZ;
  return [
    // Top & bottom
    `4 16 ${x0} ${y0} ${z0} ${x1} ${y0} ${z0} ${x1} ${y0} ${z1} ${x0} ${y0} ${z1}`,
    `4 16 ${x0} ${y1} ${z1} ${x1} ${y1} ${z1} ${x1} ${y1} ${z0} ${x0} ${y1} ${z0}`,
    // Front & back
    `4 16 ${x0} ${y0} ${z0} ${x0} ${y1} ${z0} ${x1} ${y1} ${z0} ${x1} ${y0} ${z0}`,
    `4 16 ${x1} ${y0} ${z1} ${x1} ${y1} ${z1} ${x0} ${y1} ${z1} ${x0} ${y0} ${z1}`,
    // Left & right
    `4 16 ${x0} ${y0} ${z1} ${x0} ${y1} ${z1} ${x0} ${y1} ${z0} ${x0} ${y0} ${z0}`,
    `4 16 ${x1} ${y0} ${z0} ${x1} ${y1} ${z0} ${x1} ${y1} ${z1} ${x1} ${y0} ${z1}`,
  ];
}

function makeWorldBox(
  minX: number, minY: number, minZ: number,
  maxX: number, maxY: number, maxZ: number,
): WorldBox {
  return {
    min: [minX, minY, minZ],
    max: [maxX, maxY, maxZ],
    center: [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2],
  };
}

function compileLines(key: string, lines: string[]) {
  const src: DatEntrySource = { key, lines };
  return compileDatEntry(src, () => null);
}

describe('Concave Sub-Box Collider & Zero-Floating Support Rules', () => {
  it('rejects false concave AABB overlap between T-shaped Train Wheel Holder and Bogie Side Plate while keeping real stud connections', () => {
    // T-shaped Train Wheel Holder (local Y-up):
    // - Wide wheel housing: x in [-80, -40], z in [-60, +60], y in [8, 36]
    // - Narrow lowered center deck: x in [-40, 0], z in [-20, +20], y in [8, 28]
    // Empty side cutouts: x in [-40, 0], z in [-60, -20] and [+20, +60]
    const wheelHolderLines = [
      ...ldrawBoxQuads(-80, 8, -60, -40, 36, 60),
      ...ldrawBoxQuads(-40, 8, -20, 0, 28, 20),
    ];
    const whCompiled = compileLines('wh_2878', wheelHolderLines)!;
    expect(whCompiled).not.toBeNull();
    expect(whCompiled.subBoxes).toBeDefined();
    expect(whCompiled.subBoxes!.length).toBeGreaterThan(1);

    // L-shaped Bogie Side Plate (local Y-up):
    // - 1x4 top stud flange: x in [-40, +40], z in [+20, +40], y in [24, 36]
    // - Hanging decorative outer skirt: x in [-40, +40], z in [+38, +60], y in [10, 32]
    const sidePlateLines = [
      ...ldrawBoxQuads(-40, 24, 20, 40, 36, 40),
      ...ldrawBoxQuads(-40, 10, 38, 40, 32, 60),
    ];
    const spCompiled = compileLines('sp_bogie', sidePlateLines)!;
    expect(spCompiled).not.toBeNull();
    expect(spCompiled.subBoxes).toBeDefined();

    // Place WH1 at origin (facing -X) and WH2 rotated 180° around Y (facing +X)
    const wh1Box = makeWorldBox(-80, 8, -60, 0, 36, 60);
    const wh1Subs = whCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_ID, 0, 0, 0));

    const wh2Box = makeWorldBox(0, 8, -60, 80, 36, 60);
    const wh2Subs = whCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_180_Y, 0, 0, 0));

    // Place SP1 (right side, +Z) and SP2 (left side, -Z via 180° Y rotation)
    const sp1Box = makeWorldBox(-40, 10, 20, 40, 36, 60);
    const sp1Subs = spCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_ID, 0, 0, 0));

    const sp2Box = makeWorldBox(-40, 10, -60, 40, 36, -20);
    const sp2Subs = spCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_180_Y, 0, 0, 0));

    // Center plate bridging WH1 and WH2 on their lowered center deck (y = 24..32)
    const pCenterBox = makeWorldBox(-40, 24, -20, 40, 32, 20);
    // Top spanning plate locking WH1, WH2, SP1, SP2 together from above (y = 32..40)
    const pTopBox = makeWorldBox(-60, 32, -60, 60, 40, 60);

    // 1. Neither Bogie Side Plate physically touches either Wheel Holder!
    expect(partsPhysicallyTouch(wh1Box, sp1Box, wh1Subs, sp1Subs, 'wheel_holder', 'structural', false, false)).toBe(false);
    expect(partsPhysicallyTouch(wh2Box, sp1Box, wh2Subs, sp1Subs, 'wheel_holder', 'structural', false, false)).toBe(false);
    expect(partsPhysicallyTouch(wh1Box, sp2Box, wh1Subs, sp2Subs, 'wheel_holder', 'structural', false, false)).toBe(false);
    expect(partsPhysicallyTouch(wh2Box, sp2Box, wh2Subs, sp2Subs, 'wheel_holder', 'structural', false, false)).toBe(false);

    // 2. Front & Rear Wheel Holders sitting nose-to-nose do NOT stick to each other without a bridging plate!
    expect(partsPhysicallyTouch(wh1Box, wh2Box, wh1Subs, wh2Subs, 'wheel_holder', 'wheel_holder', false, false)).toBe(false);

    // 3. Center plate genuinely connects to BOTH wheel holders, and NOT to the Bogie Side Plates!
    expect(partsPhysicallyTouch(wh1Box, pCenterBox, wh1Subs, null, 'wheel_holder', 'structural', false, false)).toBe(true);
    expect(partsPhysicallyTouch(wh2Box, pCenterBox, wh2Subs, null, 'wheel_holder', 'structural', false, false)).toBe(true);
    expect(partsPhysicallyTouch(sp1Box, pCenterBox, sp1Subs, null, 'structural', 'structural', false, false)).toBe(false);

    // 4. Top spanning plate genuinely connects to WH1, WH2, SP1, AND SP2!
    expect(partsPhysicallyTouch(wh1Box, pTopBox, wh1Subs, null, 'wheel_holder', 'structural', false, false)).toBe(true);
    expect(partsPhysicallyTouch(wh2Box, pTopBox, wh2Subs, null, 'wheel_holder', 'structural', false, false)).toBe(true);
    expect(partsPhysicallyTouch(sp1Box, pTopBox, sp1Subs, null, 'structural', 'structural', false, false)).toBe(true);
    expect(partsPhysicallyTouch(sp2Box, pTopBox, sp2Subs, null, 'structural', 'structural', false, false)).toBe(true);
  });

  it('orders Bogie Side Plates AFTER the spanning top plate so zero pieces ever float in any step', () => {
    const whCompiled = compileLines('wh_2878', [
      ...ldrawBoxQuads(-80, 8, -60, -40, 36, 60),
      ...ldrawBoxQuads(-40, 8, -20, 0, 28, 20),
    ])!;
    const spCompiled = compileLines('sp_bogie', [
      ...ldrawBoxQuads(-40, 24, 20, 40, 36, 40),
      ...ldrawBoxQuads(-40, 10, 38, 40, 32, 60),
    ])!;

    const names = ['WH1', 'WH2', 'SP1', 'SP2', 'P_center', 'P_top', 'W1', 'W2', 'W3', 'W4'];
    const roles = [
      'wheel_holder', 'wheel_holder',
      'structural', 'structural',
      'structural', 'structural',
      'wheel', 'wheel', 'wheel', 'wheel',
    ];
    const skus = ['2878|72', '2878|72', 'sp|0', 'sp|0', '3020|72', '3032|72', '55423|72', '55423|72', '55423|72', '55423|72'];
    const partIds = ['2878', '2878', 'sp', 'sp', '3020', '3032', '55423', '55423', '55423', '55423'];
    const boxes: WorldBox[] = [
      makeWorldBox(-80, 8, -60, 0, 36, 60),   // 0: WH1
      makeWorldBox(0, 8, -60, 80, 36, 60),    // 1: WH2
      makeWorldBox(-40, 10, 20, 40, 36, 60),  // 2: SP1 (Bogie Side Plate R)
      makeWorldBox(-40, 10, -60, 40, 36, -20),// 3: SP2 (Bogie Side Plate L)
      makeWorldBox(-40, 24, -20, 40, 32, 20), // 4: P_center
      makeWorldBox(-60, 32, -60, 60, 40, 60), // 5: P_top
      makeWorldBox(-70, 0, -56, -50, 20, -44),// 6: W1
      makeWorldBox(-70, 0, 44, -50, 20, 56),  // 7: W2
      makeWorldBox(50, 0, -56, 70, 20, -44),  // 8: W3
      makeWorldBox(50, 0, 44, 70, 20, 56),    // 9: W4
    ];
    const subBoxes: (WorldBox[] | null)[] = [
      whCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_ID, 0, 0, 0)),
      whCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_180_Y, 0, 0, 0)),
      spCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_ID, 0, 0, 0)),
      spCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_180_Y, 0, 0, 0)),
      null, null, null, null, null, null,
    ];
    const cladding = roles.map(() => false);
    const adj: number[][] = boxes.map(() => []);
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const scA = roles[i] === 'wheel';
        const scB = roles[j] === 'wheel';
        if (partsPhysicallyTouch(boxes[i], boxes[j], subBoxes[i], subBoxes[j], roles[i], roles[j], scA, scB)) {
          adj[i].push(j);
          adj[j].push(i);
        }
      }
    }

    // Verify true graph: SP1 & SP2 ONLY connect to P_top (index 5)
    expect(adj[2]).toEqual([5]);
    expect(adj[3]).toEqual([5]);

    const { belowMap } = buildPhysicalVerticalPrereqMap(boxes, adj, roles, cladding, undefined, subBoxes);
    // SP1 and SP2 are pure top-hung leaves -> must NOT block P_top!
    expect(belowMap[5]).not.toContain(2);
    expect(belowMap[5]).not.toContain(3);

    // Run exact submodel step loop and assert ZERO floating pieces in every step!
    const descriptors: DynamicPartDescriptor[] = boxes.map((box, index) => ({
      index,
      partId: partIds[index],
      colorId: 0,
      sku: skus[index],
      role: roles[index],
      box,
      layerY: box.min[1],
      isCladding: false,
    }));
    const modelBounds = computeBoundsFromBoxes(boxes);
    let builtBounds: WorldBox | null = null;
    const activeCam: StudioCameraPose = { ...DEFAULT_STUDIO_CAMERA };
    const placed = new Set<number>();
    const remaining = new Set<number>(boxes.map((_, i) => i));
    const stepHistory: number[][] = [];

    while (remaining.size > 0) {
      const placedBeforeStep = new Set(placed);
      let frontier: number[];
      if (placed.size === 0) {
        const pool = Array.from(remaining).filter((i) => roles[i] !== 'wheel' && !belowMap[i].some((u) => remaining.has(u)));
        pool.sort((a, b) => descriptors[a].layerY - descriptors[b].layerY);
        const minY = descriptors[pool[0]].layerY;
        const lowBand = pool.filter((i) => descriptors[i].layerY <= minY + 32);
        lowBand.sort((a, b) => {
          const sa = (roles[a] === 'structural' || roles[a] === 'wheel_holder' ? 50 : 0) + adj[a].length * 6 - (descriptors[a].layerY - minY) * 0.8;
          const sb = (roles[b] === 'structural' || roles[b] === 'wheel_holder' ? 50 : 0) + adj[b].length * 6 - (descriptors[b].layerY - minY) * 0.8;
          return sb - sa;
        });
        frontier = lowBand;
      } else {
        const rawFrontier = Array.from(remaining).filter((i) => adj[i].some((nb) => placedBeforeStep.has(nb)));
        const unblocked = rawFrontier.filter((i) => !belowMap[i].some((u) => remaining.has(u)));
        frontier = unblocked.length > 0 ? unblocked : rawFrontier;
        const skuCounts = new Map<string, number>();
        for (const idx of frontier) skuCounts.set(descriptors[idx].sku, (skuCounts.get(descriptors[idx].sku) ?? 0) + 1);
        frontier.sort((a, b) => compareFrontierCandidates(descriptors[a], descriptors[b], activeCam.corner, builtBounds ?? modelBounds, skuCounts));
      }

      const anchor = frontier[0];
      const anchorY = descriptors[anchor].layerY;
      const stepIdx = selectDynamicStepIndices({
        anchor,
        parts: descriptors,
        getEligibleCandidates: (placedInStep) =>
          Array.from(remaining).filter((i) => {
            if (placedInStep.has(i)) return false;
            if (Math.abs(descriptors[i].layerY - anchorY) > 12) return false;
            if (placedBeforeStep.size > 0) {
              if (belowMap[i].some((u) => !placedBeforeStep.has(u))) return false;
              return adj[i].some((nb) => placedBeforeStep.has(nb));
            }
            if (belowMap[i].length > 0) return false;
            return adj[i].some((nb) => placedInStep.has(nb));
          }),
        modelBounds,
        builtBounds,
        activeCam,
        isFirstStep: stepHistory.length === 0,
        totalPartsInScope: boxes.length,
        isSubmodel: true,
      });

      // INVARIANT: Every piece in Step > 1 MUST physically connect to at least one piece already built!
      if (placedBeforeStep.size > 0) {
        for (const pi of stepIdx) {
          const connected = adj[pi].some((nb) => placedBeforeStep.has(nb));
          expect(connected, `Part ${names[pi]} floated in step ${stepHistory.length + 1}`).toBe(true);
        }
      }
      stepHistory.push(stepIdx);
      for (const pi of stepIdx) {
        remaining.delete(pi);
        placed.add(pi);
        builtBounds = expandBoundsWithBox(builtBounds, boxes[pi]);
      }
    }

    const stepOf = (partIdx: number) => stepHistory.findIndex((s) => s.includes(partIdx));
    // P_top (5) MUST be placed strictly BEFORE both Bogie Side Plates (2, 3)!
    expect(stepOf(5)).toBeLessThan(stepOf(2));
    expect(stepOf(5)).toBeLessThan(stepOf(3));
    // Both identical Bogie Side Plates group cleanly into the same step!
    expect(stepOf(2)).toBe(stepOf(3));
  });

  it('preserves solid underside clutch for hollow bricks (both with skipped stud4 tubes and without)', () => {
    // Hollow 4x4 brick (x,z in [-40, +40], y in [-24, 0]): top face + 4 outer walls, NO bottom face
    const topWallLines = [
      // Top roof
      ...ldrawBoxQuads(-40, -4, -40, 40, 0, 40),
      // 4 outer walls (3.2 LDU thick)
      ...ldrawBoxQuads(-40, -24, -40, -36.8, -4, 40),
      ...ldrawBoxQuads(36.8, -24, -40, 40, -4, 40),
      ...ldrawBoxQuads(-36.8, -24, -40, 36.8, -4, -36.8),
      ...ldrawBoxQuads(-36.8, -24, 36.8, 36.8, -4, 40),
    ];
    const hollowNoStud4 = compileLines('hollow_4x4', topWallLines)!;
    const hollowWithStud4 = compileLines('hollow_4x4_s4', [
      ...topWallLines,
      '1 16 0 4 0 1 0 0 0 -5 0 0 0 1 stud4.dat',
    ])!;

    const upperBox = makeWorldBox(-40, 24, -40, 40, 48, 40);
    const upperSubsA = hollowNoStud4.subBoxes?.map((sb) => transformLocalBox6ToWorld(sb, R_ID, 0, 48, 0)) ?? null;
    const upperSubsB = hollowWithStud4.subBoxes?.map((sb) => transformLocalBox6ToWorld(sb, R_ID, 0, 48, 0)) ?? null;

    // 1x1 brick standing directly underneath the CENTER (0, 0) of the hollow 4x4 brick
    const center1x1Box = makeWorldBox(-10, 0, -10, 10, 28, 10);

    expect(partsPhysicallyTouch(upperBox, center1x1Box, upperSubsA, null, 'structural', 'structural', false, false)).toBe(true);
    expect(partsPhysicallyTouch(upperBox, center1x1Box, upperSubsB, null, 'structural', 'structural', false, false)).toBe(true);
  });

  it('rejects false overlap in empty cutout of L-shaped corner plate and open arch while preserving real contacts', () => {
    // 2x2 L-shaped corner plate (arms along [-20..20, -20..0] and [-20..0, 0..20]; cutout at [0..20, 0..20])
    const cornerCompiled = compileLines('corner_2420', [
      ...ldrawBoxQuads(-20, 0, -20, 20, 12, 0),
      ...ldrawBoxQuads(-20, 0, 0, 0, 12, 20),
    ])!;
    expect(cornerCompiled.subBoxes).toBeDefined();

    const cornerBox = makeWorldBox(-20, 0, -20, 20, 12, 20);
    const cornerSubs = cornerCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_ID, 0, 0, 0));

    // Unrelated 1x1 brick standing inside the empty [0..20, 0..20] corner cutout
    const notchBrick = makeWorldBox(0, 0, 0, 20, 28, 20);
    expect(partsPhysicallyTouch(cornerBox, notchBrick, cornerSubs, null, 'structural', 'structural', false, false)).toBe(false);

    // 1x1 brick stacked on top of the solid [-20..0, 0..20] arm
    const stackedBrick = makeWorldBox(-20, 8, 0, 0, 32, 20);
    expect(partsPhysicallyTouch(cornerBox, stackedBrick, cornerSubs, null, 'structural', 'structural', false, false)).toBe(true);

    // Arch (left pillar [-40..-20], right pillar [+20..+40], top bridge y in [32..48]; open doorway x in [-20..+20], y in [0..32])
    const archCompiled = compileLines('arch_3659', [
      ...ldrawBoxQuads(-40, 0, -10, -20, 32, 10),
      ...ldrawBoxQuads(20, 0, -10, 40, 32, 10),
      ...ldrawBoxQuads(-40, 32, -10, 40, 48, 10),
    ])!;
    expect(archCompiled.subBoxes).toBeDefined();

    const archBox = makeWorldBox(-40, 0, -10, 40, 48, 10);
    const archSubs = archCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_ID, 0, 0, 0));

    // Prop standing under the open arch (not touching pillars or ceiling)
    const propUnderArch = makeWorldBox(-10, 0, -10, 10, 24, 10);
    expect(partsPhysicallyTouch(archBox, propUnderArch, archSubs, null, 'structural', 'structural', false, false)).toBe(false);

    // Brick stacked on top of the arch
    const brickOnArch = makeWorldBox(-20, 44, -10, 20, 68, 10);
    expect(partsPhysicallyTouch(archBox, brickOnArch, archSubs, null, 'structural', 'structural', false, false)).toBe(true);

    // Rotated arch (90° around Y) still rejects prop standing under it
    const rotArchBox = makeWorldBox(-10, 0, -40, 10, 48, 40);
    const rotArchSubs = archCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_90_Y, 0, 0, 0));
    expect(partsPhysicallyTouch(rotArchBox, propUnderArch, rotArchSubs, null, 'structural', 'structural', false, false)).toBe(false);
  });

  it('keeps floor-supported interior parts in belowMap (no trapping) while excluding pure top-hung parts', () => {
    // 0: Floor plate (y = 0..8)
    // 1: Left wall (y = 8..32, sitting on floor)
    // 2: Interior seat/pillar (y = 8..32, sitting on floor)
    // 3: Roof plate (y = 32..40, sitting on left wall + interior seat + hanging skirt)
    // 4: Hanging exterior skirt (y = 12..32, ONLY connected to roof from above!)
    const boxes: WorldBox[] = [
      makeWorldBox(-40, 0, -20, 40, 8, 20),   // 0: Floor
      makeWorldBox(-40, 8, -20, -20, 32, 20), // 1: Left wall
      makeWorldBox(0, 8, -20, 20, 32, 20),    // 2: Interior pillar
      makeWorldBox(-40, 32, -20, 60, 40, 20), // 3: Roof
      makeWorldBox(40, 12, -20, 60, 32, 20),  // 4: Hanging skirt (only touches roof!)
    ];
    const roles = ['structural', 'structural', 'structural', 'structural', 'structural'];
    const cladding = [false, false, false, false, false];
    const adj: number[][] = [
      [1, 2],       // 0: Floor -> Left wall, Interior pillar
      [0, 3],       // 1: Left wall -> Floor, Roof
      [0, 3],       // 2: Interior pillar -> Floor, Roof
      [1, 2, 4],    // 3: Roof -> Left wall, Interior pillar, Hanging skirt
      [3],          // 4: Hanging skirt -> ONLY Roof!
    ];

    const { belowMap } = buildPhysicalVerticalPrereqMap(boxes, adj, roles, cladding);

    // Floor-supported wall (1) and interior pillar (2) MUST block Roof (3) so they are never trapped
    expect(belowMap[3]).toContain(1);
    expect(belowMap[3]).toContain(2);

    // Pure top-hung skirt (4) has NO lower support -> MUST NOT block Roof (3)
    expect(belowMap[3]).not.toContain(4);
  });

  it('prefers real vertical overlap over empty concave cutout air in minSubBoxGap', () => {
    const whSubBoxes: WorldBox[] = [
      makeWorldBox(-80, 8, -60, -40, 36, 60),
      makeWorldBox(-40, 8, -20, 0, 28, 20),
    ];
    const whOuter = makeWorldBox(-80, 8, -60, 0, 36, 60);
    const spBox = makeWorldBox(-38, 10, 22, 38, 36, 60); // 2 LDU clearance from WH1 faces
    const pTopBox = makeWorldBox(-60, 37, -60, 60, 45, 60); // 1 LDU vertical gap above SP1

    const toWh = minSubBoxGap(spBox, whOuter, null, whSubBoxes);
    const toTop = minSubBoxGap(spBox, pTopBox, null, null);

    expect(toWh.hasVerticalOverlap).toBe(false);
    expect(toTop.hasVerticalOverlap).toBe(true);
    expect(toTop.gap).toBeLessThan(toWh.gap);
  });

  it('orders Bogie Side Plates AFTER P_top even when no separate center plate exists (only top spanning plate)', () => {
    const whCompiled = compileLines('wh_2878', [
      ...ldrawBoxQuads(-80, 8, -60, -40, 36, 60),
      ...ldrawBoxQuads(-40, 8, -20, 0, 28, 20),
    ])!;
    const spCompiled = compileLines('sp_bogie', [
      ...ldrawBoxQuads(-40, 24, 20, 40, 36, 40),
      ...ldrawBoxQuads(-40, 10, 38, 40, 32, 60),
    ])!;

    // Only WH1, WH2, SP1, SP2, P_top, and 4 wheels (no P_center)
    const roles = ['wheel_holder', 'wheel_holder', 'structural', 'structural', 'structural', 'wheel', 'wheel', 'wheel', 'wheel'];
    const skus = ['2878|72', '2878|72', 'sp|0', 'sp|0', '3032|72', '55423|72', '55423|72', '55423|72', '55423|72'];
    const partIds = ['2878', '2878', 'sp', 'sp', '3032', '55423', '55423', '55423', '55423'];
    const boxes: WorldBox[] = [
      makeWorldBox(-80, 8, -60, 0, 36, 60),    // 0: WH1
      makeWorldBox(0, 8, -60, 80, 36, 60),     // 1: WH2
      makeWorldBox(-40, 10, 20, 40, 36, 60),   // 2: SP1
      makeWorldBox(-40, 10, -60, 40, 36, -20), // 3: SP2
      makeWorldBox(-60, 32, -60, 60, 40, 60),  // 4: P_top
      makeWorldBox(-70, 0, -56, -50, 20, -44), // 5: W1
      makeWorldBox(-70, 0, 44, -50, 20, 56),   // 6: W2
      makeWorldBox(50, 0, -56, 70, 20, -44),   // 7: W3
      makeWorldBox(50, 0, 44, 70, 20, 56),     // 8: W4
    ];
    const subBoxes: (WorldBox[] | null)[] = [
      whCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_ID, 0, 0, 0)),
      whCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_180_Y, 0, 0, 0)),
      spCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_ID, 0, 0, 0)),
      spCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_180_Y, 0, 0, 0)),
      null, null, null, null, null,
    ];
    const adj: number[][] = boxes.map(() => []);
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const scA = roles[i] === 'wheel';
        const scB = roles[j] === 'wheel';
        if (partsPhysicallyTouch(boxes[i], boxes[j], subBoxes[i], subBoxes[j], roles[i], roles[j], scA, scB)) {
          adj[i].push(j);
          adj[j].push(i);
        }
      }
    }
    const { belowMap } = buildPhysicalVerticalPrereqMap(boxes, adj, roles, roles.map(() => false), undefined, subBoxes);
    expect(belowMap[4]).toEqual([]); // Pure top-hung WH1, WH2, SP1, SP2 never block P_top!

    const descriptors: DynamicPartDescriptor[] = boxes.map((box, index) => ({
      index, partId: partIds[index], colorId: 0, sku: skus[index], role: roles[index],
      box, layerY: box.min[1], isCladding: false,
    }));
    const modelBounds = computeBoundsFromBoxes(boxes);
    let builtBounds: WorldBox | null = null;
    const activeCam: StudioCameraPose = { ...DEFAULT_STUDIO_CAMERA };
    const placed = new Set<number>();
    const remaining = new Set<number>(boxes.map((_, i) => i));
    const stepHistory: number[][] = [];

    while (remaining.size > 0) {
      const placedBeforeStep = new Set(placed);
      let frontier: number[];
      if (placed.size === 0) {
        const pool = Array.from(remaining).filter((i) => roles[i] !== 'wheel' && !belowMap[i].some((u) => remaining.has(u)));
        pool.sort((a, b) => descriptors[a].layerY - descriptors[b].layerY);
        const minY = descriptors[pool[0]].layerY;
        const lowBand = pool.filter((i) => descriptors[i].layerY <= minY + 32);
        lowBand.sort((a, b) => {
          const sa = (roles[a] === 'structural' || roles[a] === 'wheel_holder' ? 50 : 0) + adj[a].length * 6 - (descriptors[a].layerY - minY) * 0.8;
          const sb = (roles[b] === 'structural' || roles[b] === 'wheel_holder' ? 50 : 0) + adj[b].length * 6 - (descriptors[b].layerY - minY) * 0.8;
          return sb - sa;
        });
        frontier = lowBand;
      } else {
        const rawFrontier = Array.from(remaining).filter((i) => adj[i].some((nb) => placedBeforeStep.has(nb)));
        frontier = rawFrontier;
        const skuCounts = new Map<string, number>();
        for (const idx of frontier) skuCounts.set(descriptors[idx].sku, (skuCounts.get(descriptors[idx].sku) ?? 0) + 1);
        frontier.sort((a, b) => compareFrontierCandidates(descriptors[a], descriptors[b], activeCam.corner, builtBounds ?? modelBounds, skuCounts));
      }
      const anchor = frontier[0];
      const anchorY = descriptors[anchor].layerY;
      const stepIdx = selectDynamicStepIndices({
        anchor,
        parts: descriptors,
        getEligibleCandidates: (placedInStep) =>
          Array.from(remaining).filter((i) => {
            if (placedInStep.has(i)) return false;
            if (Math.abs(descriptors[i].layerY - anchorY) > 12) return false;
            return placedBeforeStep.size > 0
              ? adj[i].some((nb) => placedBeforeStep.has(nb))
              : adj[i].some((nb) => placedInStep.has(nb));
          }),
        modelBounds,
        builtBounds,
        activeCam,
        isFirstStep: stepHistory.length === 0,
        totalPartsInScope: boxes.length,
        isSubmodel: true,
      });
      if (placedBeforeStep.size > 0) {
        for (const pi of stepIdx) {
          expect(adj[pi].some((nb) => placedBeforeStep.has(nb))).toBe(true);
        }
      }
      stepHistory.push(stepIdx);
      for (const pi of stepIdx) {
        remaining.delete(pi);
        placed.add(pi);
        builtBounds = expandBoundsWithBox(builtBounds, boxes[pi]);
      }
    }

    const stepOf = (partIdx: number) => stepHistory.findIndex((s) => s.includes(partIdx));
    expect(stepOf(4)).toBeLessThan(stepOf(2));
    expect(stepOf(4)).toBeLessThan(stepOf(3));
    expect(stepOf(2)).toBe(stepOf(3));
  });

  it('collapses solid convex bricks (including studded 2x4 brick) cleanly for zero runtime overhead', () => {
    const brickCompiled = compileLines('solid_2x4', ldrawBoxQuads(-40, -24, -20, 40, 4, 20))!;
    expect(brickCompiled.subBoxes).toBeUndefined();

    // Standard LDraw 2x4 brick: box walls + top deck at y=0 + 8 studs + 3 stud4 tubes
    const studdedBrick = compileLines('ldraw_3001', [
      ...ldrawBoxQuads(-40, -24, -20, 40, 0, 20),
      '1 16 -30 0 -10 1 0 0 0 1 0 0 0 1 stud.dat',
      '1 16 -10 0 -10 1 0 0 0 1 0 0 0 1 stud.dat',
      '1 16 10 0 -10 1 0 0 0 1 0 0 0 1 stud.dat',
      '1 16 30 0 -10 1 0 0 0 1 0 0 0 1 stud.dat',
      '1 16 -30 0 10 1 0 0 0 1 0 0 0 1 stud.dat',
      '1 16 -10 0 10 1 0 0 0 1 0 0 0 1 stud.dat',
      '1 16 10 0 10 1 0 0 0 1 0 0 0 1 stud.dat',
      '1 16 30 0 10 1 0 0 0 1 0 0 0 1 stud.dat',
      '1 16 -20 4 0 1 0 0 0 -5 0 0 0 1 stud4.dat',
      '1 16 0 4 0 1 0 0 0 -5 0 0 0 1 stud4.dat',
      '1 16 20 4 0 1 0 0 0 -5 0 0 0 1 stud4.dat',
    ])!;
    expect(studdedBrick.subBoxes).toBeUndefined();

    // Direct call on empty/tiny mesh returns undefined cleanly
    expect(buildLocalSubBoxes(new Float32Array(0), [0, 0, 0], [20, 8, 20])).toBeUndefined();
    const extra: LocalBox6[] = [[-8, -24, -8, 8, 0, 8]];
    expect(buildLocalSubBoxes(brickCompiled.tris, brickCompiled.min, brickCompiled.max, extra)).toBeUndefined();
  });

  it('rejects flush side-wall grazing for wheel holders (38339/2878), side-by-side SNOT brackets (44728), and edge-to-edge sideways plates while keeping real SNOT & articulated contacts', () => {
    const wh38339Cap = classifySidewaysCapability({
      partId: '38339',
      partName: 'Train Wheel Bogie With Pin Slots without Wheelset',
      role: 'wheel_holder',
      isSideways: false,
      hasCompiledMesh: true,
    });
    const wh2878Cap = classifySidewaysCapability({
      partId: '2878',
      partName: 'Train Wheel Bogie Single Axle without Wheelset',
      role: 'wheel_holder',
      isSideways: false,
      hasCompiledMesh: true,
    });
    const compiledBracketCap = classifySidewaysCapability({
      partId: '44728',
      partName: 'Bracket 1 x 2 - 2 x 2',
      shape: 'bracket',
      role: 'structural',
      isSideways: false,
      hasCompiledMesh: true,
    });
    const synthBracketCap = classifySidewaysCapability({
      partId: '44728',
      partName: 'Bracket 1 x 2 - 2 x 2',
      shape: 'bracket',
      role: 'structural',
      isSideways: false,
      hasCompiledMesh: false,
    });
    const synthSnotCap = classifySidewaysCapability({
      partId: '4733',
      partName: 'SNOT Brick 1×1 (4 Sides)',
      shape: 'snot4',
      role: 'structural',
      isSideways: false,
      hasCompiledMesh: false,
    });
    const sidewaysPlateCap = classifySidewaysCapability({
      partId: '3710',
      partName: 'Plate 1 x 4',
      role: 'structural',
      isSideways: true,
      hasCompiledMesh: true,
    });
    const clipCap = classifySidewaysCapability({
      partId: '4085',
      partName: 'Plate 1 x 1 with Clip Vertical',
      shape: 'clip_v',
      role: 'structural',
      isSideways: false,
      hasCompiledMesh: true,
    });
    const barCap = classifySidewaysCapability({
      partId: '30374',
      partName: 'Bar 4L',
      shape: 'bar',
      role: 'detail',
      isSideways: true,
      hasCompiledMesh: true,
    });
    const couplerCap = classifySidewaysCapability({
      partId: '29085',
      partName: 'Train Buffer Beam with Closed Buffer Bottom for Sealed Magnet',
      role: 'structural',
      isSideways: false,
      hasCompiledMesh: true,
    });

    expect(wh38339Cap).toBe('none');
    expect(wh2878Cap).toBe('none');
    expect(compiledBracketCap).toBe('none');
    expect(synthBracketCap).toBe('snot_host_synth');
    expect(synthSnotCap).toBe('snot_host_synth');
    expect(sidewaysPlateCap).toBe('sideways_plate');
    expect(clipCap).toBe('articulated');
    expect(barCap).toBe('articulated');
    expect(couplerCap).toBe('articulated');

    // Flush (non-interlocking) pairs that MUST NOT connect:
    expect(canFlushSidewaysConnect(wh38339Cap, compiledBracketCap)).toBe(false);
    expect(canFlushSidewaysConnect(wh38339Cap, synthBracketCap)).toBe(false);
    expect(canFlushSidewaysConnect(compiledBracketCap, compiledBracketCap)).toBe(false);
    expect(canFlushSidewaysConnect(synthBracketCap, synthBracketCap)).toBe(false);
    expect(canFlushSidewaysConnect(sidewaysPlateCap, sidewaysPlateCap)).toBe(false);

    // Legitimate flush pairs that MUST connect:
    expect(canFlushSidewaysConnect(clipCap, barCap)).toBe(true);
    expect(canFlushSidewaysConnect(couplerCap, couplerCap)).toBe(true);
    expect(canFlushSidewaysConnect(synthSnotCap, sidewaysPlateCap)).toBe(true);
    expect(canFlushSidewaysConnect(synthBracketCap, sidewaysPlateCap)).toBe(true);
  });

  it('never places side-by-side SNOT brackets hanging in Step 1 next to a Train Wheel Bogie (38339) before the spanning top plate', () => {
    // Reproduces MUNI Metro LRV4 Front Half Step 1:
    // - WH1 (38339, x in [-80, 0]): wide housing [-80..-40, 8..36, -60..60], lowered center deck [-40..0, 8..28, -20..20]
    // - WH2 (38339, x in [80, 160]): mirrored at other end
    // - B_center (Brick 2x8, x in [-40, 120], y in [-16, 12], z in [-20, 20]): bridges WH1 & WH2 from underneath
    // - Br1 (44728, x in [-40, 0], z in [-64, -40]): L-bracket sitting flush next to WH1's wide housing (x=-40), outward studs at z=-64..-60
    // - Br2 (44728, x in [0, 40], z in [-64, -40]): second L-bracket sitting flush next to Br1 (x=0), outward studs at z=-64..-60
    // - P_side (sideways Plate 1x4, x in [-40, 40], y in [8, 28], z in [-68, -60]): snaps onto Br1 & Br2 outward 4 LDU SNOT studs!
    // - P_top (spanning Plate 6x8, x in [-60, 100], y in [32, 40], z in [-60, 60]): locks WH1, WH2, Br1, Br2 from above!
    const whCompiled = compileLines('wh_38339', [
      ...ldrawBoxQuads(-80, 8, -60, -40, 36, 60),
      ...ldrawBoxQuads(-40, 8, -20, 0, 28, 20),
    ])!;
    // L-shaped Bracket 1x2 - 2x2 (44728) with real 4 LDU outward studs on -Z face (z in [-64, -60])
    const brCompiled = compileLines('br_44728', [
      ...ldrawBoxQuads(-20, 28, -60, 20, 36, -40), // horizontal 1x2 top flange + top studs
      ...ldrawBoxQuads(-20, 8, -64, 20, 32, -56),  // vertical 2x2 wall + 4 LDU outward studs
    ])!;

    const names = ['WH1', 'WH2', 'B_center', 'Br1', 'Br2', 'P_side', 'P_top'];
    const roles = ['wheel_holder', 'wheel_holder', 'structural', 'structural', 'structural', 'structural', 'structural'];
    const partIds = ['38339', '38339', '3007', '44728', '44728', '3710', '3032'];
    const partNames = [
      'Train Wheel Bogie With Pin Slots without Wheelset',
      'Train Wheel Bogie With Pin Slots without Wheelset',
      'Brick 2 x 8',
      'Bracket 1 x 2 - 2 x 2',
      'Bracket 1 x 2 - 2 x 2',
      'Plate 1 x 4',
      'Plate 6 x 8',
    ];
    const isSideways = [false, false, false, false, false, true, false];
    const boxes: WorldBox[] = [
      makeWorldBox(-80, 8, -60, 0, 36, 60),    // 0: WH1
      makeWorldBox(80, 8, -60, 160, 36, 60),   // 1: WH2
      makeWorldBox(-40, -16, -20, 120, 12, 20),// 2: B_center
      makeWorldBox(-40, 8, -64, 0, 36, -40),   // 3: Br1 (flush with WH1 at x=-40)
      makeWorldBox(0, 8, -64, 40, 36, -40),    // 4: Br2 (flush with Br1 at x=0)
      makeWorldBox(-40, 8, -68, 40, 28, -60),  // 5: P_side (interlocks 4 LDU with Br1 & Br2 studs)
      makeWorldBox(-60, 32, -60, 100, 40, 60), // 6: P_top (spans WH1, WH2, Br1, Br2)
    ];
    const subBoxes: (WorldBox[] | null)[] = [
      whCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_ID, 0, 0, 0)),
      whCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_180_Y, 80, 0, 0)),
      null,
      brCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_ID, -20, 0, 0)),
      brCompiled.subBoxes!.map((sb) => transformLocalBox6ToWorld(sb, R_ID, 20, 0, 0)),
      null,
      null,
    ];
    const sideCaps = partIds.map((pid, i) =>
      classifySidewaysCapability({
        partId: pid,
        partName: partNames[i],
        role: roles[i],
        isSideways: isSideways[i],
        hasCompiledMesh: true,
      }),
    );

    const adj: number[][] = boxes.map(() => []);
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        if (partsPhysicallyTouch(boxes[i], boxes[j], subBoxes[i], subBoxes[j], roles[i], roles[j], sideCaps[i], sideCaps[j])) {
          adj[i].push(j);
          adj[j].push(i);
        }
      }
    }

    // Br1 MUST NOT touch WH1 (flush smooth wall) or Br2 (flush side-by-side)!
    expect(adj[3]).not.toContain(0);
    expect(adj[3]).not.toContain(4);
    // Br1 & Br2 MUST connect to P_side (real 4 LDU SNOT stud interlocking) AND P_top (vertical stacking)!
    expect(adj[3]).toContain(5);
    expect(adj[3]).toContain(6);
    expect(adj[4]).toContain(5);
    expect(adj[4]).toContain(6);

    const { belowMap } = buildPhysicalVerticalPrereqMap(boxes, adj, roles, roles.map(() => false), undefined, subBoxes);
    const descriptors: DynamicPartDescriptor[] = boxes.map((box, index) => ({
      index,
      partId: partIds[index],
      colorId: 0,
      sku: `${partIds[index]}|0`,
      role: roles[index],
      box,
      layerY: box.min[1],
      isCladding: false,
    }));
    const modelBounds = computeBoundsFromBoxes(boxes);
    let builtBounds: WorldBox | null = null;
    const activeCam: StudioCameraPose = { ...DEFAULT_STUDIO_CAMERA };
    const placed = new Set<number>();
    const remaining = new Set<number>(boxes.map((_, i) => i));
    const stepHistory: number[][] = [];

    while (remaining.size > 0) {
      const placedBeforeStep = new Set(placed);
      const isPrereqGrounded = placedBeforeStep.size > 0
        ? createGroundedPrereqChecker(adj, belowMap, placedBeforeStep, remaining)
        : null;
      let frontier: number[];
      if (placed.size === 0) {
        const pool = Array.from(remaining).filter((i) => roles[i] !== 'wheel' && !belowMap[i].some((u) => remaining.has(u)));
        pool.sort((a, b) => descriptors[a].layerY - descriptors[b].layerY);
        const minY = descriptors[pool[0]].layerY;
        const lowBand = pool.filter((i) => descriptors[i].layerY <= minY + 32);
        lowBand.sort((a, b) => {
          const sa = (roles[a] === 'structural' || roles[a] === 'wheel_holder' ? 50 : 0) + adj[a].length * 6 - (descriptors[a].layerY - minY) * 0.8;
          const sb = (roles[b] === 'structural' || roles[b] === 'wheel_holder' ? 50 : 0) + adj[b].length * 6 - (descriptors[b].layerY - minY) * 0.8;
          return sb - sa;
        });
        frontier = lowBand;
      } else {
        const rawFrontier = Array.from(remaining).filter((i) => adj[i].some((nb) => placedBeforeStep.has(nb)));
        const unblocked = rawFrontier.filter((i) => !belowMap[i].some((u) => remaining.has(u) && isPrereqGrounded!(u)));
        frontier = unblocked.length > 0 ? unblocked : rawFrontier;
        const skuCounts = new Map<string, number>();
        for (const idx of frontier) skuCounts.set(descriptors[idx].sku, (skuCounts.get(descriptors[idx].sku) ?? 0) + 1);
        frontier.sort((a, b) => compareFrontierCandidates(descriptors[a], descriptors[b], activeCam.corner, builtBounds ?? modelBounds, skuCounts));
      }

      const anchor = frontier[0];
      const anchorY = descriptors[anchor].layerY;
      const anchorConnectedToPrev = placedBeforeStep.size > 0 && adj[anchor].some((nb) => placedBeforeStep.has(nb));
      const stepIdx = selectDynamicStepIndices({
        anchor,
        parts: descriptors,
        getEligibleCandidates: (placedInStep) =>
          Array.from(remaining).filter((i) => {
            if (placedInStep.has(i)) return false;
            if (Math.abs(descriptors[i].layerY - anchorY) > 12) return false;
            if (placedBeforeStep.size > 0) {
              if (belowMap[i].some((u) => !placedBeforeStep.has(u) && isPrereqGrounded!(u))) return false;
            } else {
              if (belowMap[i].length > 0) return false;
            }
            return isCandidateConnectedForStep(i, anchorConnectedToPrev, adj, placedBeforeStep, placedInStep);
          }),
        modelBounds,
        builtBounds,
        activeCam,
        isFirstStep: stepHistory.length === 0,
        totalPartsInScope: boxes.length,
        isSubmodel: false,
      });

      if (placedBeforeStep.size > 0) {
        for (const pi of stepIdx) {
          expect(adj[pi].some((nb) => placedBeforeStep.has(nb)), `${names[pi]} floated in step ${stepHistory.length + 1}`).toBe(true);
        }
      }
      stepHistory.push(stepIdx);
      for (const pi of stepIdx) {
        remaining.delete(pi);
        placed.add(pi);
        builtBounds = expandBoundsWithBox(builtBounds, boxes[pi]);
      }
    }

    const stepOf = (idx: number) => stepHistory.findIndex((s) => s.includes(idx));
    // Step 1 must NOT contain either hanging SNOT bracket (Br1=3, Br2=4)!
    expect(stepHistory[0]).not.toContain(3);
    expect(stepHistory[0]).not.toContain(4);
    // Spanning top plate (P_top=6) MUST be placed strictly BEFORE Br1, Br2, and P_side!
    expect(stepOf(6)).toBeLessThan(stepOf(3));
    expect(stepOf(6)).toBeLessThan(stepOf(4));
    expect(stepOf(3)).toBeLessThan(stepOf(5));
    expect(stepOf(4)).toBeLessThan(stepOf(5));
  });

  it('rejects false floor-plate grazing for horizontal Technic pins while keeping genuine 3-axis hole interlocking', () => {
    // Deck plate with studs rising to y = 4
    const deckPlate = makeWorldBox(-40, -8, -40, 40, 4, 40);
    // Two 1x1 Technic bricks (6541) sitting on the deck at y = [0..28] along Z
    const technicA = makeWorldBox(-10, 0, -20, 10, 28, 0);
    const technicB = makeWorldBox(-10, 0, 0, 10, 28, 20);
    // Horizontal Technic pin (2780) centered at hole height y = 14, collar radius 8 -> y in [6..22]
    // Notice the 2.0 LDU air gap above deckPlate studs (6 - 4 = 2.0 <= 2.8)!
    const pin2780 = makeWorldBox(-8, 6, -20, 8, 22, 20);

    expect(partsPhysicallyTouch(pin2780, deckPlate, null, null, 'pin', 'structural', 'articulated', 'none')).toBe(false);
    expect(partsPhysicallyTouch(pin2780, technicA, null, null, 'pin', 'structural', 'articulated', 'none')).toBe(true);
    expect(partsPhysicallyTouch(pin2780, technicB, null, null, 'pin', 'structural', 'articulated', 'none')).toBe(true);
  });

  it('orders both vertically-seated Technic bricks BEFORE their joining horizontal pin and keeps one axial entrance open until the pin slides in', () => {
    // Exact sandwich: [backCap 1x2] | [technicA 6541] ==(pin2780)== [technicB 6541] | [frontCap 1x2]
    // all sitting atop a deck plate.
    const boxes: WorldBox[] = [
      makeWorldBox(-40, -8, -50, 40, 4, 50),  // 0: deckPlate (y <= 4)
      makeWorldBox(-10, 0, -20, 10, 28, 0),   // 1: technicA (LBG 6541)
      makeWorldBox(-10, 0, 0, 10, 28, 20),    // 2: technicB (Black 6541)
      makeWorldBox(-8, 6, -20, 8, 22, 20),    // 3: pin2780 (horizontal along Z)
      makeWorldBox(-20, 0, -40, 20, 28, -20), // 4: backCap (LBG 1x2 blocking -Z end)
      makeWorldBox(-20, 0, 20, 20, 28, 40),   // 5: frontCap (Black 1x2 blocking +Z end)
    ];
    const roles = ['structural', 'structural', 'structural', 'pin', 'structural', 'structural'];
    const sideCaps: Array<'none' | 'articulated'> = ['none', 'none', 'none', 'articulated', 'none', 'none'];
    const cladding = boxes.map(() => false);
    const partIds = ['3034', '6541', '6541', '2780', '3004', '3004'];
    const colors = [72, 71, 0, 0, 71, 0];

    const adj: number[][] = boxes.map(() => []);
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        if (partsPhysicallyTouch(boxes[i], boxes[j], null, null, roles[i], roles[j], sideCaps[i], sideCaps[j])) {
          adj[i].push(j);
          adj[j].push(i);
        }
      }
    }

    // Pin (3) connects ONLY to technicA (1) and technicB (2) — never to deckPlate (0) or end caps (4, 5)
    expect([...adj[3]].sort((a, b) => a - b)).toEqual([1, 2]);

    const { belowMap } = buildPhysicalVerticalPrereqMap(boxes, adj, roles, cladding);
    const fastenerGuards = createHorizontalFastenerGuards(boxes, adj, roles, belowMap);
    const descriptors: DynamicPartDescriptor[] = boxes.map((box, i) => ({
      index: i,
      partId: partIds[i],
      colorId: colors[i],
      sku: `${partIds[i]}|${colors[i]}`,
      role: roles[i],
      box,
      layerY: box.min[1],
      isCladding: false,
    }));

    const modelBounds = computeBoundsFromBoxes(boxes);
    let builtBounds: WorldBox | null = null;
    const activeCam: StudioCameraPose = { ...DEFAULT_STUDIO_CAMERA };
    const placed = new Set<number>();
    const remaining = new Set<number>(boxes.map((_, i) => i));
    const stepHistory: number[][] = [];

    while (remaining.size > 0) {
      const placedBeforeStep = new Set(placed);
      const isPrereqGrounded = placedBeforeStep.size > 0
        ? createGroundedPrereqChecker(adj, belowMap, placedBeforeStep, remaining)
        : null;
      let frontier: number[];
      if (placed.size === 0) {
        frontier = Array.from(remaining)
          .filter((i) => roles[i] !== 'pin' && belowMap[i].length === 0)
          .sort((a, b) => boxes[a].min[1] - boxes[b].min[1]);
      } else {
        const rawFrontier = Array.from(remaining).filter((i) => adj[i].some((nb) => placedBeforeStep.has(nb)));
        const emptyStepSet = new Set<number>();
        const baseUnblocked = rawFrontier.filter((i) => !belowMap[i].some((u) => remaining.has(u) && isPrereqGrounded!(u)));
        const fastenerUnblocked = baseUnblocked.filter((i) => !fastenerGuards.isBlocked(i, placedBeforeStep, emptyStepSet, remaining));
        frontier = fastenerUnblocked.length > 0 ? fastenerUnblocked : (baseUnblocked.length > 0 ? baseUnblocked : rawFrontier);
        const refBounds = builtBounds ?? modelBounds;
        frontier.sort((a, b) => compareFrontierCandidates(descriptors[a], descriptors[b], activeCam.corner, refBounds));
      }

      const anchor = frontier[0];
      const anchorY = boxes[anchor].min[1];
      const anchorConnectedToPrev = placedBeforeStep.size > 0 && adj[anchor].some((nb) => placedBeforeStep.has(nb));
      const stepIdx = selectDynamicStepIndices({
        anchor,
        parts: descriptors,
        getEligibleCandidates: (placedInStep) =>
          Array.from(remaining).filter((i) => {
            if (placedInStep.has(i)) return false;
            if (Math.abs(boxes[i].min[1] - anchorY) > 12) return false;
            if (fastenerGuards.isBlocked(i, placedBeforeStep, placedInStep, remaining)) return false;
            if (placedBeforeStep.size > 0) {
              if (belowMap[i].some((u) => !placedBeforeStep.has(u) && isPrereqGrounded!(u))) return false;
            } else {
              if (belowMap[i].length > 0) return false;
            }
            return isCandidateConnectedForStep(i, anchorConnectedToPrev, adj, placedBeforeStep, placedInStep);
          }),
        modelBounds,
        builtBounds,
        activeCam,
        isFirstStep: stepHistory.length === 0,
        totalPartsInScope: boxes.length,
        isSubmodel: false,
      });

      stepHistory.push(stepIdx);
      for (const pi of stepIdx) {
        remaining.delete(pi);
        placed.add(pi);
        builtBounds = expandBoundsWithBox(builtBounds, boxes[pi]);
      }
    }

    const stepOf = (idx: number) => stepHistory.findIndex((s) => s.includes(idx));
    // Pin (3) MUST be placed strictly AFTER BOTH technicA (1) AND technicB (2) —
    // never in the same step as its host brick, and never forcing technicB to drop through a protruding pin!
    expect(stepOf(1)).toBeLessThan(stepOf(3));
    expect(stepOf(2)).toBeLessThan(stepOf(3));
    // At least one axial end cap (backCap=4 or frontCap=5) MUST be placed strictly AFTER pin (3)
    // so the pin always has an open hole entrance to slide into!
    expect(Math.max(stepOf(4), stepOf(5))).toBeGreaterThan(stepOf(3));
  });

  it('orders pin -> cantilevered 1x1 Technic brick -> adjacent blocking 1x2 brick in separate steps', () => {
    // Wall Technic brick (1) sits on wallBase (0). A horizontal pin (2) protrudes from (1)
    // along +Z into a cantilevered 1x1 Technic brick 6541 (3) with open air underneath.
    // A 1x2 brick 3004 (4) sits on couplerPlate (5) directly in front of (3) at z in [20..40],
    // blocking (3)'s only horizontal approach corridor onto pin (2).
    const boxes: WorldBox[] = [
      makeWorldBox(-40, -8, -40, 40, 4, 0),    // 0: wallBase (under wall only, z <= 0)
      makeWorldBox(-10, 0, -20, 10, 28, 0),    // 1: wallTechnic (6541, vertically seated)
      makeWorldBox(-8, 6, -20, 8, 22, 20),     // 2: pin (horizontal along Z)
      makeWorldBox(-10, 0, 0, 10, 28, 20),     // 3: cantilevered6541 (no studs below!)
      makeWorldBox(-30, 0, 20, 10, 28, 40),    // 4: frontBrick1x2 (3004, blocks +Z approach of 3!)
      makeWorldBox(-40, -8, 20, 10, 4, 40),    // 5: frontCouplerPlate (supports 4, connected to 0 via bridge)
      makeWorldBox(-40, -8, -40, -20, 4, 40),  // 6: sideBridgePlate (connects wallBase 0 and frontCouplerPlate 5)
    ];
    const roles = ['structural', 'structural', 'pin', 'structural', 'structural', 'structural', 'structural'];
    const sideCaps: Array<'none' | 'articulated'> = ['none', 'none', 'articulated', 'none', 'none', 'none', 'none'];
    const cladding = boxes.map(() => false);
    const partIds = ['3034', '6541', '3673', '6541', '3004', '3023', '3020'];
    const colors = [71, 71, 71, 0, 0, 0, 71];

    const adj: number[][] = boxes.map(() => []);
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        if (partsPhysicallyTouch(boxes[i], boxes[j], null, null, roles[i], roles[j], sideCaps[i], sideCaps[j])) {
          adj[i].push(j);
          adj[j].push(i);
        }
      }
    }

    const { belowMap } = buildPhysicalVerticalPrereqMap(boxes, adj, roles, cladding);
    const fastenerGuards = createHorizontalFastenerGuards(boxes, adj, roles, belowMap);
    const descriptors: DynamicPartDescriptor[] = boxes.map((box, i) => ({
      index: i,
      partId: partIds[i],
      colorId: colors[i],
      sku: `${partIds[i]}|${colors[i]}`,
      role: roles[i],
      box,
      layerY: box.min[1],
      isCladding: false,
    }));

    const modelBounds = computeBoundsFromBoxes(boxes);
    let builtBounds: WorldBox | null = null;
    const activeCam: StudioCameraPose = { ...DEFAULT_STUDIO_CAMERA };
    const placed = new Set<number>();
    const remaining = new Set<number>(boxes.map((_, i) => i));
    const stepHistory: number[][] = [];

    while (remaining.size > 0) {
      const placedBeforeStep = new Set(placed);
      const isPrereqGrounded = placedBeforeStep.size > 0
        ? createGroundedPrereqChecker(adj, belowMap, placedBeforeStep, remaining)
        : null;
      let frontier: number[];
      if (placed.size === 0) {
        frontier = Array.from(remaining)
          .filter((i) => roles[i] !== 'pin' && belowMap[i].length === 0)
          .sort((a, b) => boxes[a].min[1] - boxes[b].min[1]);
      } else {
        const rawFrontier = Array.from(remaining).filter((i) => adj[i].some((nb) => placedBeforeStep.has(nb)));
        const emptyStepSet = new Set<number>();
        const baseUnblocked = rawFrontier.filter((i) => !belowMap[i].some((u) => remaining.has(u) && isPrereqGrounded!(u)));
        const fastenerUnblocked = baseUnblocked.filter((i) => !fastenerGuards.isBlocked(i, placedBeforeStep, emptyStepSet, remaining));
        frontier = fastenerUnblocked.length > 0 ? fastenerUnblocked : (baseUnblocked.length > 0 ? baseUnblocked : rawFrontier);
        const refBounds = builtBounds ?? modelBounds;
        frontier.sort((a, b) => compareFrontierCandidates(descriptors[a], descriptors[b], activeCam.corner, refBounds));
      }

      const anchor = frontier[0];
      const anchorY = boxes[anchor].min[1];
      const anchorConnectedToPrev = placedBeforeStep.size > 0 && adj[anchor].some((nb) => placedBeforeStep.has(nb));
      const stepIdx = selectDynamicStepIndices({
        anchor,
        parts: descriptors,
        getEligibleCandidates: (placedInStep) =>
          Array.from(remaining).filter((i) => {
            if (placedInStep.has(i)) return false;
            if (Math.abs(boxes[i].min[1] - anchorY) > 12) return false;
            if (fastenerGuards.isBlocked(i, placedBeforeStep, placedInStep, remaining)) return false;
            if (placedBeforeStep.size > 0) {
              if (belowMap[i].some((u) => !placedBeforeStep.has(u) && isPrereqGrounded!(u))) return false;
            } else {
              if (belowMap[i].length > 0) return false;
            }
            return isCandidateConnectedForStep(i, anchorConnectedToPrev, adj, placedBeforeStep, placedInStep);
          }),
        modelBounds,
        builtBounds,
        activeCam,
        isFirstStep: stepHistory.length === 0,
        totalPartsInScope: boxes.length,
        isSubmodel: false,
      });

      stepHistory.push(stepIdx);
      for (const pi of stepIdx) {
        remaining.delete(pi);
        placed.add(pi);
        builtBounds = expandBoundsWithBox(builtBounds, boxes[pi]);
      }
    }

    const stepOf = (idx: number) => stepHistory.findIndex((s) => s.includes(idx));
    // Wall (1) -> Pin (2) -> Cantilevered 1x1 Technic brick (3) -> Front blocking 1x2 brick (4)
    expect(stepOf(1)).toBeLessThan(stepOf(2));
    expect(stepOf(2)).toBeLessThan(stepOf(3));
    expect(stepOf(3)).toBeLessThan(stepOf(4));
  });

  it('rejects structural stud-clutch contact on smooth studless tile tops while allowing minifigures, studded undersides, and through-axles', () => {
    const floorPlate = makeWorldBox(-40, 0, -40, 40, 12, 40);
    const smoothTile = makeWorldBox(-20, 8, -20, 20, 16, 20);
    const brickAboveTile = makeWorldBox(-20, 16, -20, 20, 40, 20);
    const minifigOnTile = makeWorldBox(-15, 16, -10, 15, 44, 10);
    const vertAxleThroughTile = makeWorldBox(-4, 0, -4, 4, 48, 4);

    // Floor plate (studded) -> smoothTile: valid clutch on the tile's underside
    expect(
      boxesPhysicallyTouchBasic(floorPlate, smoothTile, 'structural', 'structural', 'none', 'none', false, true),
    ).toBe(true);

    // smoothTile (smooth top, zero studs) -> brickAboveTile: NOT a structural clutch connection
    expect(
      boxesPhysicallyTouchBasic(smoothTile, brickAboveTile, 'structural', 'structural', 'none', 'none', true, false),
    ).toBe(false);

    // smoothTile -> minifigure standing loosely on top: allowed
    expect(
      boxesPhysicallyTouchBasic(smoothTile, minifigOnTile, 'structural', 'figure', 'none', 'none', true, false),
    ).toBe(true);

    // smoothTile (round tile with hole) <-> vertical axle passing through it (3-axis interlocking): allowed
    expect(
      boxesPhysicallyTouchBasic(smoothTile, vertAxleThroughTile, 'structural', 'axle', 'none', 'articulated', true, false),
    ).toBe(true);

    // In buildPhysicalVerticalPrereqMap: a floor-supported tile still sits in roof's belowMap (never trapped),
    // while a brick whose ONLY lower neighbor is a smooth tile does NOT treat the tile as lower stud support.
    const boxes: WorldBox[] = [
      floorPlate,                                // 0: studded floor
      smoothTile,                                // 1: smooth tile on floor
      makeWorldBox(-20, 16, -20, 20, 32, 20),    // 2: loose brick resting only on smooth tile
      makeWorldBox(-40, 32, -40, 40, 44, 40),    // 3: spanning roof above tile & brick
    ];
    const adj: number[][] = [
      [1],    // 0: floor -> tile
      [0, 2], // 1: tile -> floor, (fallback edge to brick)
      [1, 3], // 2: brick -> tile, roof
      [2],    // 3: roof -> brick
    ];
    const roles = ['structural', 'structural', 'structural', 'structural'];
    const cladding = [false, false, false, false];
    const smoothTopFlags = [false, true, false, false];
    const { belowMap } = buildPhysicalVerticalPrereqMap(boxes, adj, roles, cladding, undefined, null, smoothTopFlags);

    // Tile (1) is supported by studded floor (0) so it blocks Roof (3)
    expect(belowMap[3]).toContain(1);
    // Brick (2) only has smooth tile (1) below it, so smooth tile does NOT count as structural lower support
    expect(belowMap[3]).not.toContain(2);
  });

  it('rejects vertical clutch over a partial-stud slope ramp (e.g. 3665 inverted slope hovering above 3040) while preserving real stud & bottom-foot clutch', () => {
    // 3040 45° slope 1x2 spanning X=[-10..10], Y=[8..36], Z=[-30..10] with ONLY 1 top stud on its back half at (0, 32, 0)
    const slope3040 = makeWorldBox(-10, 8, -30, 10, 36, 10);
    const slope3040Studs: [number, number, number][] = [[0, 32, 0]];

    // Front 3665 inverted 45° slope hovering above 3040's studless front ramp (Z=[-50..-10], narrowed 1x1 bottom foot at Z=[-30..-10])
    const frontInv3665 = makeWorldBox(-10, 32, -50, 10, 60, -10);
    const frontInv3665Foot = makeWorldBox(-10, 32, -30, 10, 36, -10);

    // 3004 1x2 brick sitting directly on 3040's real back stud at Z=0
    const brick3004 = makeWorldBox(-10, 32, -10, 10, 60, 30);

    // Rear 3665 inverted slope whose narrowed 1x1 bottom foot sits over a full-stud 1x6 brick (studs at Z=10, 30, 50)
    const brick2456 = makeWorldBox(-10, 8, 10, 10, 36, 70);
    const brick2456Studs: [number, number, number][] = [[0, 32, 20], [0, 32, 40], [0, 32, 60]];
    const rearInv3665 = makeWorldBox(-10, 32, 10, 10, 60, 50);
    const rearInv3665Foot = makeWorldBox(-10, 32, 10, 10, 36, 30);

    // Front inverted slope over studless front ramp of 3040 -> ZERO engaged studs -> MUST NOT connect
    expect(
      partsPhysicallyTouch(
        slope3040, frontInv3665,
        null, null,
        'structural', 'structural',
        'none', 'none',
        false, false,
        slope3040Studs, null,
        null, frontInv3665Foot,
      ),
    ).toBe(false);

    // 1x2 brick engaging 3040's real back stud -> MUST connect
    expect(
      partsPhysicallyTouch(
        slope3040, brick3004,
        null, null,
        'structural', 'structural',
        'none', 'none',
        false, false,
        slope3040Studs, null,
        null, null,
      ),
    ).toBe(true);

    // Rear inverted slope whose narrowed bottom foot sits squarely on 2456's stud at Z=20 -> MUST connect
    expect(
      partsPhysicallyTouch(
        brick2456, rearInv3665,
        null, null,
        'structural', 'structural',
        'none', 'none',
        false, false,
        brick2456Studs, null,
        null, rearInv3665Foot,
      ),
    ).toBe(true);

    // Inverted slope compiled from LDraw geometry produces a tight narrowed bottomBox
    const invSlopeCompiled = compileLines('inv_slope_3665', [
      // Narrow 1x1 bottom foot at y=0..20 (LDraw +Y down -> GL y=-24..-4), X=[-10..10], Z=[-10..10]
      ...ldrawBoxQuads(-10, 0, -10, 10, 20, 10),
      // Wide 1x2 top lip at y=20..24 (GL y=-4..0), X=[-10..10], Z=[-10..30]
      ...ldrawBoxQuads(-10, 20, -10, 10, 24, 30),
    ])!;
    expect(invSlopeCompiled.bottomBox).toBeDefined();
    // Bottom Z span is 20 LDU (1 stud), narrower than full 40 LDU outer AABB
    expect(invSlopeCompiled.bottomBox![5] - invSlopeCompiled.bottomBox![2]).toBeCloseTo(20, 1);
  });
});

describe('createVerticalSandwichGuards — Vertical Entrapment Prevention', () => {
  function buildAdj(boxes: WorldBox[], roles: string[]): number[][] {
    const adj: number[][] = boxes.map(() => []);
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        if (partsPhysicallyTouch(boxes[i], boxes[j], null, null, roles[i], roles[j], false, false)) {
          adj[i].push(j);
          adj[j].push(i);
        }
      }
    }
    return adj;
  }

  it('prevents trapping a front 1x6 brick between overhanging side walls (already placed above) and a lower bottom plate', () => {
    // Reproduces the exact Underside Module geometry:
    // 0: P_back (upper-back plate, y=24..32, x=-60..60, z=-60..-20)
    // 1: SideL_upper (left overhanging wall, y=32..56, x=-60..-40, z=-60..60) -> sits on P_back AND overhangs front B4!
    // 2: SideL_lower (left hanging leg, y=8..32, x=-60..-40, z=-20..40) -> hangs under SideL_upper, touches P3!
    // 3: SideR_upper (right overhanging wall, y=32..56, x=40..60, z=-60..60)
    // 4: SideR_lower (right hanging leg, y=8..32, x=40..60, z=-20..40)
    // 5: P3 (bottom 4x6 plate, y=0..8, x=-60..60, z=-20..60) -> sits under SideL_lower, SideR_lower, AND B4!
    // 6: B4 (front 1x6 brick, y=8..32, x=-60..60, z=40..60) -> sits on P3 AND under front overhangs of SideL_upper & SideR_upper!
    const boxes: WorldBox[] = [
      makeWorldBox(-60, 24, -60, 60, 32, -20),  // 0: P_back
      makeWorldBox(-60, 32, -60, -40, 56, 60),  // 1: SideL_upper
      makeWorldBox(-60, 8, -20, -40, 32, 40),   // 2: SideL_lower
      makeWorldBox(40, 32, -60, 60, 56, 60),    // 3: SideR_upper
      makeWorldBox(40, 8, -20, 60, 32, 40),     // 4: SideR_lower
      makeWorldBox(-60, 0, -20, 60, 8, 60),     // 5: P3 (bottom plate)
      makeWorldBox(-60, 8, 40, 60, 32, 60),     // 6: B4 (front 1x6 brick)
    ];
    const roles = boxes.map(() => 'structural');
    const cladding = boxes.map(() => false);
    const adj = buildAdj(boxes, roles);
    const guards = createVerticalSandwichGuards(boxes, adj, roles, cladding);

    // After Step 1 (P_back) and Step 2 (SideL + SideR), P3 and B4 are remaining:
    const placedBeforeStep = new Set([0, 1, 2, 3, 4]);
    const remaining = new Set([5, 6]);
    const emptyStep = new Set<number>();

    // B4 already has placed overhangs (SideL_upper, SideR_upper) directly above it
    expect(guards.hasPlacedAbove(6, placedBeforeStep, remaining)).toBe(true);
    // Placing P3 BEFORE B4 would trap B4 in a closed vertical sandwich -> MUST be blocked!
    expect(guards.isBlocked(5, placedBeforeStep, emptyStep, remaining)).toBe(true);
    // Placing B4 now (pressing up under SideL_upper & SideR_upper) is completely buildable!
    expect(guards.isBlocked(6, placedBeforeStep, emptyStep, remaining)).toBe(false);

    // P3 must also NOT be bundled in the exact same step as B4
    expect(guards.isBlocked(5, placedBeforeStep, new Set([6]), remaining)).toBe(true);

    // Once B4 is placed in Step 3, P3 is unblocked in Step 4!
    const placedAfterB4 = new Set([0, 1, 2, 3, 4, 6]);
    const remAfterB4 = new Set([5]);
    expect(guards.isBlocked(5, placedAfterB4, emptyStep, remAfterB4)).toBe(false);
  });

  it('prevents bottom-up vertical entrapment (sealing a roof over an unplaced brick sitting on a placed floor)', () => {
    // 0: Floor F (y=0..8, x=-40..40, z=-20..20)
    // 1: Left wall W (y=8..32, x=-40..-20, z=-20..20)
    // 2: Middle brick M (y=8..32, x=0..20, z=-20..20)
    // 3: Roof R (y=32..40, x=-40..40, z=-20..20) -> spans W and M
    const boxes: WorldBox[] = [
      makeWorldBox(-40, 0, -20, 40, 8, 20),
      makeWorldBox(-40, 8, -20, -20, 32, 20),
      makeWorldBox(0, 8, -20, 20, 32, 20),
      makeWorldBox(-40, 32, -20, 40, 40, 20),
    ];
    const roles = boxes.map(() => 'structural');
    const cladding = boxes.map(() => false);
    const adj = buildAdj(boxes, roles);
    const guards = createVerticalSandwichGuards(boxes, adj, roles, cladding);

    // F and W are placed; M and R are remaining
    const placed = new Set([0, 1]);
    const remaining = new Set([2, 3]);
    expect(guards.isBlocked(3, placed, new Set(), remaining)).toBe(true);
    expect(guards.isBlocked(2, placed, new Set(), remaining)).toBe(false);
  });

  it('handles multi-layer transitive vertical stacks in both bottom-up and top-down directions', () => {
    // Solid 4-layer stack: 0 (c, y=0..8) < 1 (b, y=8..32) < 2 (x, y=32..56) < 3 (a, y=56..64)
    const boxes: WorldBox[] = [
      makeWorldBox(-20, 0, -20, 20, 8, 20),
      makeWorldBox(-20, 8, -20, 20, 32, 20),
      makeWorldBox(-20, 32, -20, 20, 56, 20),
      makeWorldBox(-20, 56, -20, 20, 64, 20),
    ];
    const roles = boxes.map(() => 'structural');
    const cladding = boxes.map(() => false);
    const adj = buildAdj(boxes, roles);
    const guards = createVerticalSandwichGuards(boxes, adj, roles, cladding);

    // Bottom-up: c placed -> a is blocked until b and x are placed
    expect(guards.isBlocked(3, new Set([0]), new Set(), new Set([1, 2, 3]))).toBe(true);
    // Top-down: a placed -> c is blocked until x and b are placed, and b hasPlacedAbove === true
    expect(guards.hasPlacedAbove(1, new Set([3]), new Set([0, 1, 2]))).toBe(true);
    expect(guards.isBlocked(0, new Set([3]), new Set(), new Set([0, 1, 2]))).toBe(true);
    expect(guards.isBlocked(2, new Set([3]), new Set(), new Set([0, 1, 2]))).toBe(false);
  });

  it('blocks atomic multi-part subassemblies that would trap an external unplaced brick', () => {
    // 0: Floor F (y=0..8)
    // 1: External brick X (y=8..32) sitting on F
    // 2, 3: Side subassembly with lower leg (y=8..32) and upper overhang (y=32..40) covering X
    const boxes: WorldBox[] = [
      makeWorldBox(-40, 0, -20, 40, 8, 20),
      makeWorldBox(0, 8, -20, 20, 32, 20),
      makeWorldBox(-40, 8, -20, -20, 32, 20),
      makeWorldBox(-40, 32, -20, 20, 40, 20),
    ];
    const roles = boxes.map(() => 'structural');
    const cladding = boxes.map(() => false);
    const adj = buildAdj(boxes, roles);
    const guards = createVerticalSandwichGuards(boxes, adj, roles, cladding);

    // Floor F placed; attaching subassembly [2, 3] before X traps X between F and 3!
    expect(guards.isGroupBlocked([2, 3], new Set([0]), new Set([1, 2, 3]))).toBe(true);
    // Once X is placed, attaching [2, 3] is clear
    expect(guards.isGroupBlocked([2, 3], new Set([0, 1]), new Set([2, 3]))).toBe(false);
  });

  it('does not falsely block pure top-hung underside parts or parts resting on smooth studless tiles', () => {
    // 0: Smooth tile floor (y=0..8)
    // 1: Left pillar (y=8..32, x=-40..-20)
    // 2: Loose drawer brick on smooth tile (y=8..32, x=0..20)
    // 3: Roof (y=32..40, x=-40..40)
    // 4: Pure top-hung hanging part under roof (y=8..32, x=20..40) with nothing beneath it
    const boxes: WorldBox[] = [
      makeWorldBox(-40, 0, -20, 20, 8, 20),
      makeWorldBox(-40, 8, -20, -20, 32, 20),
      makeWorldBox(0, 8, -20, 20, 32, 20),
      makeWorldBox(-40, 32, -20, 40, 40, 20),
      makeWorldBox(20, 8, -20, 40, 32, 20),
    ];
    const roles = boxes.map(() => 'structural');
    const cladding = boxes.map(() => false);
    const smoothTop = [true, false, false, false, false];
    const adj = buildAdj(boxes, roles);
    const guards = createVerticalSandwichGuards(boxes, adj, roles, cladding, undefined, null, smoothTop);

    // Neither the loose brick on smooth tile (2) nor the pure top-hung part (4) blocks Roof (3)
    expect(guards.isBlocked(3, new Set([0, 1]), new Set(), new Set([2, 3, 4]))).toBe(false);
  });
});

describe('createVerticalRodHostGuards', () => {
  it('defers a vertical rod and parts hanging on it until ALL upper and lower clip bricks gripping the rod are placed', () => {
    // 0: Floor plate (y=0..8)
    // 1: Lower clip brick (y=8..32, structural, grips rod at y=8..32)
    // 2: Wall brick above lower clip (y=32..64, structural)
    // 3: Upper clip brick (y=64..72, structural, grips the same rod at y=64..72)
    // 4: Vertical 4L bar/rod (x=12..20, y=8..88, z=-4..4, role='detail')
    // 5: Hinged door hanging on the rod (x=14..22, y=10..86, z=4..64, role='detail')
    // 6: Door glass inside the hanging door (x=16..20, y=16..80, z=8..60, role='detail')
    const boxes: WorldBox[] = [
      makeWorldBox(-40, 0, -20, 40, 8, 80),     // 0: floor
      makeWorldBox(-10, 8, -10, 20, 32, 10),    // 1: lower clip brick
      makeWorldBox(-20, 32, -10, 0, 64, 10),    // 2: wall column supporting upper clip
      makeWorldBox(-20, 64, -10, 20, 72, 10),   // 3: upper clip brick
      makeWorldBox(12, 8, -4, 20, 88, 4),       // 4: vertical rod (Bar 4L)
      makeWorldBox(14, 10, 2, 22, 86, 62),      // 5: door hanging on rod
      makeWorldBox(16, 16, 8, 20, 80, 56),      // 6: door glass inside door
    ];
    const roles = ['structural', 'structural', 'structural', 'structural', 'detail', 'detail', 'detail'];
    const cladding = boxes.map(() => false);
    const adj: number[][] = [
      [1, 5],       // floor touches lower clip (and door bottom grazes near floor)
      [0, 2, 4],    // lower clip touches floor, wall, rod
      [1, 3],       // wall touches lower clip, upper clip
      [2, 4],       // upper clip touches wall, rod
      [1, 3, 5],    // rod touches lower clip, upper clip, door
      [0, 4, 6],    // door touches rod, glass (and grazes floor)
      [5],          // glass touches door
    ];
    const { belowMap } = buildPhysicalVerticalPrereqMap(boxes, adj, roles, cladding);
    const guards = createVerticalRodHostGuards(boxes, adj, roles, belowMap, undefined, cladding);

    // After floor (0) and lower clip (1) are placed, upper clip (3) is still unplaced:
    // -> rod (4), hanging door (5), and door glass (6) MUST all be blocked!
    const placedAfterLower = new Set([0, 1, 2]);
    const remainingAfterLower = new Set([3, 4, 5, 6]);
    expect(guards.isBlocked(3, placedAfterLower, remainingAfterLower)).toBe(false);
    expect(guards.isBlocked(4, placedAfterLower, remainingAfterLower)).toBe(true);
    expect(guards.isBlocked(5, placedAfterLower, remainingAfterLower)).toBe(true);
    expect(guards.isBlocked(6, placedAfterLower, remainingAfterLower)).toBe(true);

    // Group containing [rod, door, glass] is also blocked while upper clip (3) is unplaced
    expect(guards.isGroupBlocked([4, 5, 6], placedAfterLower, remainingAfterLower)).toBe(true);

    // Once upper clip (3) is also placed, rod (4), door (5), and door glass (6) all unblock!
    const placedAfterUpper = new Set([0, 1, 2, 3]);
    const remainingAfterUpper = new Set([4, 5, 6]);
    expect(guards.isBlocked(4, placedAfterUpper, remainingAfterUpper)).toBe(false);
    expect(guards.isBlocked(5, placedAfterUpper, remainingAfterUpper)).toBe(false);
    expect(guards.isBlocked(6, placedAfterUpper, remainingAfterUpper)).toBe(false);
    expect(guards.isGroupBlocked([4, 5, 6], placedAfterUpper, remainingAfterUpper)).toBe(false);
  });

  it('does not block a vertical rod held by only a single clip brick', () => {
    const boxes: WorldBox[] = [
      makeWorldBox(-20, 0, -20, 20, 8, 20),   // 0: floor
      makeWorldBox(-10, 8, -10, 20, 32, 10),  // 1: single clip brick
      makeWorldBox(12, 8, -4, 20, 88, 4),     // 2: vertical rod
    ];
    const roles = ['structural', 'structural', 'detail'];
    const cladding = [false, false, false];
    const adj: number[][] = [[1], [0, 2], [1]];
    const { belowMap } = buildPhysicalVerticalPrereqMap(boxes, adj, roles, cladding);
    const guards = createVerticalRodHostGuards(boxes, adj, roles, belowMap, undefined, cladding);

    expect(guards.isBlocked(2, new Set([0, 1]), new Set([2]))).toBe(false);
  });
});

describe('axle_collar — shaft-only attachment and horizontal axle ordering', () => {
  it('prevents a Technic bush hovering over a baseplate or grazing a Technic brick from attaching without an axle', () => {
    const basePlate = makeWorldBox(-40, 0, -40, 40, 8, 40);
    const technicBrick = makeWorldBox(-20, 8, -40, 20, 32, -20);
    const horizontalAxle = makeWorldBox(-3, 19, -50, 3, 25, 30);
    // Bush hovering 1 LDU above baseplate studs and flush beside the Technic brick
    const bush = makeWorldBox(-9, 10, -55, 9, 28, -35);

    expect(
      partsPhysicallyTouch(basePlate, bush, null, null, 'structural', 'axle_collar', 'none', 'articulated'),
    ).toBe(false);
    expect(
      partsPhysicallyTouch(technicBrick, bush, null, null, 'structural', 'axle_collar', 'none', 'articulated'),
    ).toBe(false);
    expect(
      partsPhysicallyTouch(horizontalAxle, bush, null, null, 'axle', 'axle_collar', 'articulated', 'articulated'),
    ).toBe(true);

    const boxes = [basePlate, technicBrick, horizontalAxle, bush];
    const roles = ['structural', 'structural', 'axle', 'axle_collar'];
    const cladding = [false, false, false, false];
    const adj: number[][] = [
      [1],       // 0: basePlate -> technicBrick only
      [0, 2],    // 1: technicBrick -> basePlate, axle
      [1, 3],    // 2: axle -> technicBrick, bush
      [2],       // 3: bush -> axle only
    ];
    const { belowMap } = buildPhysicalVerticalPrereqMap(boxes, adj, roles, cladding);
    const guards = createHorizontalFastenerGuards(boxes, adj, roles, belowMap);

    // Once basePlate + technicBrick are placed, the axle is unblocked (never waits for the outer bush!)
    expect(guards.isBlocked(2, new Set([0, 1]), new Set(), new Set([2, 3]))).toBe(false);
  });
});




