import { describe, expect, it } from 'vitest';
import {
  DEFAULT_STUDIO_CAMERA,
  type StudioCameraPose,
} from '../minifigCamera';
import type { WorldBox } from '../minifigPose';
import {
  areAmbiguousSameColorCounterparts,
  areOnOppositeWalls,
  cameraCornerBucket,
  chooseStickyStepCamera,
  classifySameSkuPattern,
  compareFrontierCandidates,
  computeBoundsFromBoxes,
  computeEvenRunTarget,
  computeSameStepVerticalCoverage,
  computeTallPartDeferredLayerY,
  createGroundedPrereqChecker,
  expandBoundsWithBox,
  findCameraOccludedBackSideParts,
  findComponentBridgingCandidates,
  findCoPlanarFloorFoundation,
  findOverhangSupportPartners,
  hasAvoidableOverhang,
  isCandidateConnectedForStep,
  mergeSinglePartFirstStep,
  selectDynamicStepIndices,
  shouldInlineSimpleSubmodel,
  wouldCauseSameStepVerticalOcclusion,
  type DynamicPartDescriptor,
} from '../dynamicStepSizer';

function makeBox(cx: number, cy: number, cz: number, sx = 20, sy = 24, sz = 20): WorldBox {
  return {
    min: [cx - sx / 2, cy - sy / 2, cz - sz / 2],
    max: [cx + sx / 2, cy + sy / 2, cz + sz / 2],
    center: [cx, cy, cz],
  };
}

function makePart(
  index: number,
  partId: string,
  colorId: number,
  box: WorldBox,
  role = 'structural',
  isCladding = false,
): DynamicPartDescriptor {
  return {
    index,
    partId,
    colorId,
    sku: `${partId}|${colorId}`,
    role,
    box,
    layerY: box.min[1],
    isCladding,
  };
}

describe('dynamicStepSizer', () => {
  it('starts Step 1 gently with 1-3 foundation bricks even when many base bricks are available', () => {
    const parts: DynamicPartDescriptor[] = [];
    for (let i = 0; i < 10; i++) {
      parts.push(makePart(i, '3004', 4, makeBox(i * 20, 12, 0, 20, 24, 20)));
    }
    const modelBounds = computeBoundsFromBoxes(parts.map((p) => p.box));
    const step1 = selectDynamicStepIndices({
      anchor: 0,
      parts,
      getEligibleCandidates: (placed) =>
        parts.map((p) => p.index).filter((i) => !placed.has(i)),
      modelBounds,
      builtBounds: null,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: true,
      totalPartsInScope: parts.length,
    });

    expect(step1.length).toBeGreaterThanOrEqual(1);
    expect(step1.length).toBeLessThanOrEqual(3);
  });

  it('strongly favors identical pieces in a linear row over nearby unrelated singletons', () => {
    // 4 identical 1x2 red bricks in a straight row along X, plus 4 distinct nearby bricks
    const parts: DynamicPartDescriptor[] = [
      makePart(0, '3004', 4, makeBox(0, 36, 40)),
      makePart(1, '3004', 4, makeBox(20, 36, 40)),
      makePart(2, '3004', 4, makeBox(40, 36, 40)),
      makePart(3, '3004', 4, makeBox(60, 36, 40)),
      makePart(4, '3005', 1, makeBox(10, 36, 20)),
      makePart(5, '3023', 14, makeBox(30, 36, 20)),
      makePart(6, '3040', 2, makeBox(50, 36, 20)),
      makePart(7, '3069', 15, makeBox(20, 36, 60)),
    ];
    const modelBounds = computeBoundsFromBoxes(parts.map((p) => p.box));
    const builtBounds = makeBox(30, 12, 40, 120, 24, 80);

    const picked = selectDynamicStepIndices({
      anchor: 0,
      parts,
      getEligibleCandidates: (placed) =>
        parts.map((p) => p.index).filter((i) => !placed.has(i)),
      modelBounds,
      builtBounds,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: false,
      totalPartsInScope: 40,
    });

    // Must pick all 4 identical bricks first
    expect(picked.slice(0, 4).sort((a, b) => a - b)).toEqual([0, 1, 2, 3]);
    // Because 4 identical bricks already carry a mixed-after-repeat surcharge,
    // it should NOT dump all 4 unrelated singletons into the same step
    const uniqueSkus = new Set(picked.map((i) => parts[i].sku));
    expect(uniqueSkus.size).toBeLessThanOrEqual(3);
  });

  it('splits very large uniform rows into even balanced chunks (16 -> 8 + 8)', () => {
    expect(computeEvenRunTarget(8)).toBe(8);
    expect(computeEvenRunTarget(12)).toBe(12);
    expect(computeEvenRunTarget(16)).toBe(8);
    expect(computeEvenRunTarget(20)).toBe(10);
    expect(computeEvenRunTarget(24)).toBe(8);

    const parts: DynamicPartDescriptor[] = [];
    for (let i = 0; i < 16; i++) {
      parts.push(makePart(i, '3004', 71, makeBox(i * 20, 36, 40, 20, 24, 20)));
    }
    // Add an unrelated brick nearby to verify the split chunk stays homogeneous
    parts.push(makePart(16, '3005', 4, makeBox(0, 36, 20, 20, 24, 20)));

    const modelBounds = computeBoundsFromBoxes(parts.map((p) => p.box));
    const builtBounds = makeBox(150, 12, 40, 340, 24, 80);

    const chunk1 = selectDynamicStepIndices({
      anchor: 0,
      parts,
      getEligibleCandidates: (placed) =>
        parts.map((p) => p.index).filter((i) => !placed.has(i)),
      modelBounds,
      builtBounds,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: false,
      totalPartsInScope: 60,
    });

    expect(chunk1.length).toBe(8);
    expect(chunk1.every((i) => parts[i].sku === '3004|71')).toBe(true);
  });

  it('classifies linear rows, grids, and mirror pairs as structured vs irregular texture as scattered', () => {
    const modelBounds = makeBox(0, 40, 0, 120, 80, 120);
    const a = makeBox(-40, 36, 40);
    const rowNeighbor = makeBox(-20, 36, 40);
    const mirrorPartner = makeBox(40, 36, 40);
    const scattered = makeBox(13, 36, -17);

    expect(classifySameSkuPattern(rowNeighbor, [a], modelBounds)).toBe('structured');
    expect(classifySameSkuPattern(mirrorPartner, [a], modelBounds)).toBe('structured');
    expect(classifySameSkuPattern(scattered, [a], modelBounds)).toBe('scattered');
  });

  it('caps scattered castle-wall texture repeats smaller (3-5) than structured rows', () => {
    // 9 identical 1x1 masonry bricks sprinkled at irregular non-row offsets on the front-right side
    const coords: Array<[number, number]> = [
      [10, 10],
      [33, 27],
      [58, 12],
      [17, 49],
      [44, 62],
      [79, 38],
      [96, 17],
      [63, 81],
      [25, 92],
    ];
    const parts = coords.map(([x, z], i) =>
      makePart(i, '98283', 71, makeBox(x, 36, z, 20, 24, 20)),
    );
    const modelBounds = makeBox(0, 36, 0, 220, 72, 220);
    const builtBounds = makeBox(0, 12, 0, 220, 24, 220);

    const picked = selectDynamicStepIndices({
      anchor: 0,
      parts,
      getEligibleCandidates: (placed) =>
        parts.map((p) => p.index).filter((i) => !placed.has(i)),
      modelBounds,
      builtBounds,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: false,
      totalPartsInScope: 80,
    });

    expect(picked.length).toBeGreaterThanOrEqual(3);
    expect(picked.length).toBeLessThanOrEqual(5);
  });

  it('allows up to ~8 compact distinct simple singletons in one step under cognitive budget', () => {
    // 10 distinct compact 1x1 pieces clustered tightly on the front-right corner
    const parts: DynamicPartDescriptor[] = [];
    for (let i = 0; i < 10; i++) {
      const gx = (i % 5) * 16;
      const gz = Math.floor(i / 5) * 16;
      parts.push(makePart(i, `p${i}`, i + 1, makeBox(40 + gx, 36, 40 + gz, 16, 24, 16)));
    }
    const modelBounds = makeBox(0, 36, 0, 200, 72, 200);
    const builtBounds = makeBox(0, 12, 0, 200, 24, 200);

    const picked = selectDynamicStepIndices({
      anchor: 0,
      parts,
      getEligibleCandidates: (placed) =>
        parts.map((p) => p.index).filter((i) => !placed.has(i)),
      modelBounds,
      builtBounds,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: false,
      totalPartsInScope: 100,
    });

    expect(picked.length).toBeGreaterThanOrEqual(6);
    expect(picked.length).toBeLessThanOrEqual(8);
  });

  it('prevents mixing opposite exterior walls of a sizeable build in one step', () => {
    const modelBounds = makeBox(0, 48, 0, 240, 96, 240);
    const frontWall = makeBox(100, 48, 100);
    const backWall = makeBox(-100, 48, -100);
    expect(areOnOppositeWalls(frontWall, backWall, modelBounds)).toBe(true);

    const parts = [
      makePart(0, '3004', 4, frontWall),
      makePart(1, '3004', 4, makeBox(80, 48, 100)),
      makePart(2, '3004', 4, backWall),
    ];
    const picked = selectDynamicStepIndices({
      anchor: 0,
      parts,
      getEligibleCandidates: (placed) =>
        parts.map((p) => p.index).filter((i) => !placed.has(i)),
      modelBounds,
      builtBounds: modelBounds,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: false,
      totalPartsInScope: 50,
    });

    expect(picked).toContain(0);
    expect(picked).toContain(1);
    expect(picked).not.toContain(2);
  });

  it('orders frontier candidates on the camera-facing side before the far side within the same layer band', () => {
    const refBounds = makeBox(0, 24, 0, 200, 48, 200);
    const frontRightBrick = makePart(0, '3004', 4, makeBox(80, 36, 80));
    const backLeftBrick = makePart(1, '3004', 4, makeBox(-80, 36, -80));

    expect(cameraCornerBucket(frontRightBrick.box, 'front_right', refBounds)).toBe(0);
    expect(cameraCornerBucket(backLeftBrick.box, 'front_right', refBounds)).toBe(2);

    const sortedFromFrontRight = [backLeftBrick, frontRightBrick].sort((a, b) =>
      compareFrontierCandidates(a, b, 'front_right', refBounds),
    );
    expect(sortedFromFrontRight[0].index).toBe(0);

    const sortedFromBackLeft = [frontRightBrick, backLeftBrick].sort((a, b) =>
      compareFrontierCandidates(a, b, 'back_left', refBounds),
    );
    expect(sortedFromBackLeft[0].index).toBe(1);
  });

  it('keeps camera sticky on front/center placements and rotates only when pieces are on the far corner', () => {
    const builtBoxes: WorldBox[] = [
      makeBox(-60, 24, -60, 80, 48, 80),
      makeBox(60, 24, -60, 80, 48, 80),
      makeBox(-60, 24, 60, 80, 48, 80),
      makeBox(60, 24, 60, 80, 48, 80),
      makeBox(0, 72, 0, 120, 48, 120),
    ];
    const builtBounds = computeBoundsFromBoxes(builtBoxes);

    // 1. Front-right piece -> stays on front_right with cue 'none'
    const frontRes = chooseStickyStepCamera(
      [makeBox(80, 36, 80)],
      builtBoxes,
      builtBounds,
      DEFAULT_STUDIO_CAMERA,
    );
    expect(frontRes.corner).toBe('front_right');
    expect(frontRes.changed).toBe(false);
    expect(frontRes.cue).toBe('none');

    // 2. Center piece -> stays sticky on front_right
    const centerRes = chooseStickyStepCamera(
      [makeBox(0, 36, 0)],
      builtBoxes,
      builtBounds,
      DEFAULT_STUDIO_CAMERA,
    );
    expect(centerRes.corner).toBe('front_right');
    expect(centerRes.changed).toBe(false);

    // 3. Far back-left corner piece -> rotates to back_left with yaw_180 cue
    const backRes = chooseStickyStepCamera(
      [makeBox(-90, 36, -90)],
      builtBoxes,
      builtBounds,
      DEFAULT_STUDIO_CAMERA,
    );
    expect(backRes.side).toBe('top');
    expect(backRes.corner).toBe('back_left');
    expect(backRes.changed).toBe(true);
    expect(backRes.cue).toBe('yaw_180');

    // 4. Subsequent back-left piece stays sticky at back_left without spinning back!
    const nextBackCam: StudioCameraPose = {
      side: backRes.side,
      corner: backRes.corner,
      az: backRes.az,
      el: backRes.el,
    };
    const backStayRes = chooseStickyStepCamera(
      [makeBox(-70, 36, -80)],
      builtBoxes,
      builtBounds,
      nextBackCam,
    );
    expect(backStayRes.corner).toBe('back_left');
    expect(backStayRes.changed).toBe(false);
    expect(backStayRes.cue).toBe('none');
  });

  it('flips to bottom view for true underside placements and flips back to top afterward', () => {
    const builtBoxes: WorldBox[] = [
      makeBox(-40, 36, -40, 80, 24, 80),
      makeBox(40, 36, -40, 80, 24, 80),
      makeBox(-40, 36, 40, 80, 24, 80),
      makeBox(40, 36, 40, 80, 24, 80),
      makeBox(0, 60, 0, 120, 24, 120),
      makeBox(0, 84, 0, 120, 24, 120),
    ];
    const builtBounds = computeBoundsFromBoxes(builtBoxes);

    // Brick attached strictly underneath the built floor plate
    const underRes = chooseStickyStepCamera(
      [makeBox(20, 12, 20, 40, 24, 40)],
      builtBoxes,
      builtBounds,
      DEFAULT_STUDIO_CAMERA,
    );
    expect(underRes.side).toBe('bottom');
    expect(underRes.cue).toBe('flip_vertical');

    // Next step placed on top flips back to top view
    const backTopRes = chooseStickyStepCamera(
      [makeBox(20, 108, 20, 40, 24, 40)],
      builtBoxes,
      builtBounds,
      { side: underRes.side, corner: underRes.corner, az: underRes.az, el: underRes.el },
    );
    expect(backTopRes.side).toBe('top');
    expect(backTopRes.cue).toBe('flip_vertical');
  });

  it('never groups detached underside plates with a train bogie axle and waits until the bridging floor connects them', () => {
    // Reproduces a train motor/bogie with a vertical axle and 4x6 + 2x6 plates sitting
    // on either side underneath an unplaced long train floor:
    //   0: Train Motor (already built in Step 1)
    //   1: Vertical Technic Axle (touches Train Motor 0 and Train Floor 2)
    //   2: Train Floor (touches Motor 0, Axle 1, and underside plates 3..6)
    //   3: Front 4x6 Plate (touches ONLY Train Floor 2)
    //   4: Front 2x6 Plate (touches ONLY Train Floor 2)
    //   5: Rear 4x6 Plate (touches ONLY Train Floor 2)
    //   6: Rear 2x6 Plate (touches ONLY Train Floor 2)
    const parts: DynamicPartDescriptor[] = [
      makePart(0, '88011', 72, makeBox(0, 12, 0, 120, 24, 200), 'wheel_holder'),
      makePart(1, '3707', 72, makeBox(0, 52, 0, 8, 96, 8), 'axle'),
      makePart(2, '6584', 72, makeBox(0, 28, 0, 120, 8, 480), 'structural'),
      makePart(3, '3032', 72, makeBox(0, 12, 160, 120, 8, 80), 'structural'),
      makePart(4, '3795', 72, makeBox(0, 12, 220, 120, 8, 40), 'structural'),
      makePart(5, '3032', 72, makeBox(0, 12, -160, 120, 8, 80), 'structural'),
      makePart(6, '3795', 72, makeBox(0, 12, -220, 120, 8, 40), 'structural'),
    ];
    const adj: number[][] = [
      [1, 2],       // 0: motor
      [0, 2],       // 1: vertical axle
      [0, 1, 3, 4, 5, 6], // 2: train floor
      [2],          // 3: front 4x6
      [2],          // 4: front 2x6
      [2],          // 5: rear 4x6
      [2],          // 6: rear 2x6
    ];
    const belowMap: number[][] = [
      [],
      [],
      [0, 3, 4, 5, 6],
      [],
      [],
      [],
      [],
    ];

    const modelBounds = computeBoundsFromBoxes(parts.map((p) => p.box));
    const placed = new Set<number>([0]);
    const remaining = new Set<number>([1, 2, 3, 4, 5, 6]);
    let builtBounds = expandBoundsWithBox(null, parts[0].box);
    const activeCam = DEFAULT_STUDIO_CAMERA;
    const steps: number[][] = [];

    while (remaining.size > 0) {
      const placedBeforeStep = new Set(placed);
      const isGrounded = createGroundedPrereqChecker(adj, belowMap, placedBeforeStep, remaining);
      const rawFrontier = Array.from(remaining).filter((i) =>
        adj[i].some((nb) => placedBeforeStep.has(nb)),
      );
      const unblocked = rawFrontier.filter(
        (i) => !belowMap[i].some((u) => remaining.has(u) && isGrounded(u)),
      );
      const frontier = unblocked.length > 0 ? unblocked : rawFrontier;
      frontier.sort((a, b) =>
        compareFrontierCandidates(parts[a], parts[b], activeCam.corner, builtBounds),
      );

      const anchor = frontier[0];
      const anchorY = parts[anchor].layerY;
      const anchorConnectedToPrev = adj[anchor].some((nb) => placedBeforeStep.has(nb));
      const stepIndices = selectDynamicStepIndices({
        anchor,
        parts,
        getEligibleCandidates: (placedInStep) =>
          Array.from(remaining).filter((i) => {
            if (placedInStep.has(i)) return false;
            if (Math.abs(parts[i].layerY - anchorY) > 12) return false;
            if (belowMap[i].some((u) => !placedBeforeStep.has(u) && isGrounded(u))) return false;
            return isCandidateConnectedForStep(
              i,
              anchorConnectedToPrev,
              adj,
              placedBeforeStep,
              placedInStep,
            );
          }),
        modelBounds,
        builtBounds,
        activeCam,
        isFirstStep: false,
        totalPartsInScope: parts.length,
      });

      // Invariant: every single piece placed in Steps 2+ must directly touch placedBeforeStep!
      for (const idx of stepIndices) {
        expect(adj[idx].some((nb) => placedBeforeStep.has(nb))).toBe(true);
      }

      steps.push(stepIndices);
      for (const idx of stepIndices) {
        remaining.delete(idx);
        placed.add(idx);
        builtBounds = expandBoundsWithBox(builtBounds, parts[idx].box);
      }
    }

    const stepOf = (idx: number) => steps.findIndex((s) => s.includes(idx));
    // Vertical axle (1) must NOT share a step with any detached underside plate (3..6)
    for (const plateIdx of [3, 4, 5, 6]) {
      expect(stepOf(plateIdx)).not.toBe(stepOf(1));
      // Every underside plate must be placed strictly AFTER the train floor (2) connects it
      expect(stepOf(plateIdx)).toBeGreaterThan(stepOf(2));
    }
  });

  it('keeps grounded vertical prerequisites strict on an existing baseplate while unblocking detached baseplates until bridged', () => {
    // 0: Baseplate L (placed)
    // 1: Wall L1 (placed, on Baseplate L)
    // 2: Wall R1 (unplaced, on Baseplate L -> grounded!)
    // 3: Wall R2 (unplaced, on Wall R1 -> transitively grounded!)
    // 4: Roof Lintel (unplaced, bridges Wall L1 and Wall R2)
    // 5: Detached Baseplate R (unplaced, does NOT touch Baseplate L)
    // 6: Bridge Plate (unplaced, touches Baseplate L and sits above Detached Baseplate R)
    const adj: number[][] = [
      [1, 2, 6], // 0: Baseplate L
      [0, 4],    // 1: Wall L1
      [0, 3],    // 2: Wall R1
      [2, 4],    // 3: Wall R2
      [1, 3],    // 4: Roof Lintel
      [6],       // 5: Detached Baseplate R
      [0, 5],    // 6: Bridge Plate
    ];
    const belowMap: number[][] = [
      [],     // 0
      [0],    // 1
      [0],    // 2
      [2],    // 3
      [1, 3], // 4: needs 3 (which needs 2 on placed 0)
      [],     // 5: detached
      [0, 5], // 6: sits above placed 0 and detached 5
    ];

    const placed = new Set<number>([0, 1]);
    const remaining = new Set<number>([2, 3, 4, 5, 6]);
    const isGrounded = createGroundedPrereqChecker(adj, belowMap, placed, remaining);

    // Wall R1 (2) and Wall R2 (3) ARE grounded in placed Baseplate L -> Roof Lintel (4) stays blocked!
    expect(isGrounded(2)).toBe(true);
    expect(isGrounded(3)).toBe(true);
    expect(belowMap[4].some((u) => remaining.has(u) && isGrounded(u))).toBe(true);

    // Detached Baseplate R (5) is NOT grounded in placed -> Bridge Plate (6) is NOT deadlocked!
    expect(isGrounded(5)).toBe(false);
    expect(belowMap[6].some((u) => remaining.has(u) && isGrounded(u))).toBe(false);
  });

  it('enforces strict step connectivity on Step 1 and during disconnected-island fallback', () => {
    // Island A: 0 -- 1
    // Island B: 2 -- 3 (disconnected from Island A)
    // Island C: 4 (singleton disconnected from both)
    const adj: number[][] = [
      [1],
      [0],
      [3],
      [2],
      [],
    ];

    // Step 1 (nothing placed yet): anchor = 0
    const emptyPrev = new Set<number>();
    const step1 = new Set<number>([0]);
    expect(isCandidateConnectedForStep(1, false, adj, emptyPrev, step1)).toBe(true);
    expect(isCandidateConnectedForStep(2, false, adj, emptyPrev, step1)).toBe(false);
    expect(isCandidateConnectedForStep(4, false, adj, emptyPrev, step1)).toBe(false);

    // Disconnected-island fallback after Island A is placed: anchor = 2 (in Island B)
    const prevWithA = new Set<number>([0, 1]);
    const fallbackStep = new Set<number>([2]);
    // 3 connects to 2 in Island B -> allowed
    expect(isCandidateConnectedForStep(3, false, adj, prevWithA, fallbackStep)).toBe(true);
    // 4 is in separate Island C -> NEVER lumped with Island B
    expect(isCandidateConnectedForStep(4, false, adj, prevWithA, fallbackStep)).toBe(false);
  });

  it('limits co-planar floor foundation in Step 1 to 2 pieces bridged in Step 2 instead of laying out 4 loose plates', () => {
    // 2-layer staggered plate sandwich on a wide chassis (span >= 400 LDU):
    // Layer 0 (y = 0..8):
    //   0: 2x6 plate at rear (x=0..120, z=0..40)
    //   1: 1x10 plate along right edge (x=100..120, z=40..240)
    //   2: 4x4 plate in middle (x=20..100, z=40..120) — edge-adjacent to 0
    //   3: 1x10 plate along left edge (x=0..20, z=40..240)
    //   4: 4x4 round plate further forward (x=20..100, z=120..200) — NOT under U1/U2
    // Layer 1 (y = 8..16):
    //   5: 4x6 plate (x=0..80, z=0..120) — bridges 0, 2, 3 (0+2 already gives 67% >= 55%!)
    //   6: 2x6 plate (x=80..120, z=0..120) — bridges 0, 2, 1
    //   7: 2x2 plate (x=40..80, z=100..140) — sits on 2 and 4
    //   8: 4x6 plate (x=0..80, z=120..240) — bridges 3 and 4 (overhangs while 4 is unplaced!)
    const parts: DynamicPartDescriptor[] = [
      makePart(0, '3795', 4, makeBox(60, 4, 20, 120, 8, 40)),
      makePart(1, '4477', 4, makeBox(110, 4, 140, 20, 8, 200)),
      makePart(2, '3031', 72, makeBox(60, 4, 80, 80, 8, 80)),
      makePart(3, '4477', 4, makeBox(10, 4, 140, 20, 8, 200)),
      makePart(4, '60474', 14, makeBox(60, 4, 160, 80, 8, 80)),
      makePart(5, '3032', 4, makeBox(40, 12, 60, 80, 8, 120)),
      makePart(6, '3795', 4, makeBox(100, 12, 60, 40, 8, 120)),
      makePart(7, '3022', 4, makeBox(60, 12, 120, 40, 8, 40)),
      makePart(8, '3032', 4, makeBox(40, 12, 180, 80, 8, 120)),
    ];
    const boxes = parts.map((p) => p.box);
    const roles = parts.map((p) => p.role);
    const cladding = parts.map(() => false);
    const adj: number[][] = [
      [5, 6],       // 0: rear 2x6
      [6],          // 1: right 1x10
      [5, 6, 7],    // 2: middle 4x4
      [5, 8],       // 3: left 1x10
      [7, 8],       // 4: forward 4x4 round
      [0, 2, 3],    // 5: 4x6 bridge
      [0, 1, 2],    // 6: 2x6 bridge
      [2, 4],       // 7: 2x2 bridge
      [3, 4],       // 8: forward 4x6 bridge
    ];
    const belowMap: number[][] = parts.map(() => []);
    const remaining = new Set<number>(parts.map((p) => p.index));
    // Simulate a wide model (span 480 >= 400 so baseMaxSpread = 120)
    const wideModelBounds: WorldBox = {
      min: [0, 0, 0],
      max: [120, 80, 480],
      center: [60, 40, 240],
    };

    // Prefers a single edge-adjacent co-planar partner (2) -> 2 pieces total in Step 1
    const partners = findCoPlanarFloorFoundation(0, remaining, boxes, adj, roles, cladding, belowMap);
    expect(Array.from(partners)).toEqual([2]);
    expect(partners.has(4)).toBe(false);

    const step1 = selectDynamicStepIndices({
      anchor: 0,
      parts,
      getEligibleCandidates: (placedInStep) =>
        Array.from(remaining).filter((i) => {
          if (placedInStep.has(i)) return false;
          if (Math.abs(parts[i].layerY - parts[0].layerY) > 12) return false;
          if (partners.has(i)) return true;
          return isCandidateConnectedForStep(i, false, adj, new Set(), placedInStep);
        }),
      modelBounds: wideModelBounds,
      builtBounds: null,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: true,
      totalPartsInScope: 342,
      coPlanarFloorPartners: partners,
    });

    // Step 1 places ONLY 2 co-planar foundation plates ([0, 2]) on the table
    expect(step1.slice().sort((a, b) => a - b)).toEqual([0, 2]);

    // After Step 1, U1 (5) and U2 (6) both have >= 55% support (zero avoidable overhang)
    // and bridge both Step 1 components [0] and [2] immediately in Step 2!
    const placedAfter1 = new Set<number>(step1);
    const remAfter1 = new Set<number>([1, 3, 4, 5, 6, 7, 8]);
    expect(hasAvoidableOverhang(5, boxes, adj, placedAfter1, remAfter1, roles, cladding)).toBe(false);
    expect(hasAvoidableOverhang(6, boxes, adj, placedAfter1, remAfter1, roles, cladding)).toBe(false);
    expect(hasAvoidableOverhang(7, boxes, adj, placedAfter1, remAfter1, roles, cladding)).toBe(true);

    // Step 2 bridging candidates connect BOTH disconnected Step 1 pieces [0] and [2]
    const bridging = findComponentBridgingCandidates([5, 6, 7], placedAfter1, adj);
    expect(bridging).toBeDefined();
    expect(Array.from(bridging!).sort((a, b) => a - b)).toEqual([5, 6]);
    expect(bridging!.has(7)).toBe(false);

    const overhangSet = new Set<number>([7]);
    const builtBounds1 = computeBoundsFromBoxes(step1.map((i) => boxes[i]));
    expect(
      compareFrontierCandidates(parts[5], parts[7], DEFAULT_STUDIO_CAMERA.corner, builtBounds1, undefined, overhangSet, undefined, bridging),
    ).toBeLessThan(0);
  });

  it('never unions co-planar partners across multiple bridges and prefers a complete 2-piece Step 1 pair', () => {
    // Mirrors a 4-plate linear floor (like Front Section in IMG_0531):
    //   0: anchor red 2x6 (z=180..220)
    //   1: red 1x6 (z=220..240) — under U1 only
    //   2: red 2x6 w/ holes (z=240..280) — under U1 only (20 LDU gap from anchor!)
    //   3: black 4x4 (z=100..180) — under U2 only (edge-adjacent to anchor!)
    // Upper bridges:
    //   4: U1 red 4x6 (z=200..280) — sits on 0 (25%), 1 (25%), 2 (50%)
    //   5: U2 red 2x6 (z=160..200) — sits on 0 (50%) and 3 (33%) -> 1 partner, 100% complete!
    //   6: non-bridging 2x2 brick sitting only on 3 (same-SKU/corner bait for Step 2)
    const parts: DynamicPartDescriptor[] = [
      makePart(0, '3795', 4, makeBox(0, 4, 200, 120, 8, 40)),
      makePart(1, '3666', 4, makeBox(0, 4, 230, 120, 8, 20)),
      makePart(2, '32001', 4, makeBox(0, 4, 260, 120, 8, 40)),
      makePart(3, '3031', 0, makeBox(0, 4, 140, 80, 8, 80)),
      makePart(4, '3032', 4, makeBox(0, 12, 240, 120, 8, 80)),
      makePart(5, '3795', 4, makeBox(0, 12, 180, 120, 8, 40)),
      makePart(6, '3022', 0, makeBox(20, 12, 120, 40, 8, 40)),
    ];
    const boxes = parts.map((p) => p.box);
    const roles = parts.map((p) => p.role);
    const cladding = parts.map(() => false);
    const adj: number[][] = [
      [4, 5],       // 0: anchor
      [4],          // 1: 1x6
      [4],          // 2: 2x6 w/ holes
      [5, 6],       // 3: black 4x4
      [0, 1, 2],    // 4: U1 (4x6)
      [0, 3],       // 5: U2 (2x6)
      [3],          // 6: non-bridging plate on 3 only
    ];
    const belowMap: number[][] = [[], [], [], [], [0, 1, 2], [0, 3], [3]];
    const remaining = new Set<number>(parts.map((p) => p.index));

    // Must pick ONLY partner 3 (for single complete 2-piece bridge U2=5), never unioning 1, 2, and 3!
    const partners = findCoPlanarFloorFoundation(0, remaining, boxes, adj, roles, cladding, belowMap);
    expect(Array.from(partners)).toEqual([3]);

    // Step 2 must prioritize U2 (5) over non-bridging piece (6) even if (6) has higher SKU count
    const placedAfter1 = new Set<number>([0, 3]);
    const bridging = findComponentBridgingCandidates([4, 5, 6], placedAfter1, adj);
    expect(bridging).toBeDefined();
    expect(Array.from(bridging!)).toEqual([5]);

    const bounds = computeBoundsFromBoxes([boxes[0], boxes[3]]);
    const baitCounts = new Map<string, number>([['3022:0', 5], ['3795:4', 1]]);
    expect(
      compareFrontierCandidates(parts[5], parts[6], DEFAULT_STUDIO_CAMERA.corner, bounds, baitCounts, undefined, undefined, bridging),
    ).toBeLessThan(0);
  });

  it('skips disconnected Step 1 co-planar layout when anchor already has a well-supported connected upper piece', () => {
    // 0: large 4x6 floor plate
    // 1: adjacent 4x6 floor plate
    // 2: 2x4 brick sitting 100% on 0 (well-supported >= 55%!)
    // 3: 2x6 bridge sitting 33% on 0 and 67% on 1
    const boxes: WorldBox[] = [
      makeBox(0, 4, 0, 80, 8, 120),
      makeBox(80, 4, 0, 80, 8, 120),
      makeBox(-20, 20, 0, 40, 24, 80),
      makeBox(60, 12, 0, 120, 8, 40),
    ];
    const roles = ['structural', 'structural', 'structural', 'structural'];
    const cladding = [false, false, false, false];
    const adj: number[][] = [
      [2, 3],
      [3],
      [0],
      [0, 1],
    ];
    const belowMap: number[][] = [[], [], [0], [0, 1]];
    const remaining = new Set<number>([0, 1, 2, 3]);

    const partners = findCoPlanarFloorFoundation(0, remaining, boxes, adj, roles, cladding, belowMap);
    expect(partners.size).toBe(0);
  });

  it('falls back to at most 2 co-planar partners (3 pieces total) under a single bridge only when no 2-piece pair reaches 55% support', () => {
    // Four 1x6 strips (25% each) underneath a single 4x6 bridge:
    // anchor (0) + 1 partner = 50% < 55%, so fallback picks 2 partners (75% >= 55%, 3 pieces total)
    const boxes: WorldBox[] = [
      makeBox(0, 4, 10, 120, 8, 20),  // 0: anchor (z=0..20)
      makeBox(0, 4, 30, 120, 8, 20),  // 1: strip (z=20..40, edge-adjacent to 0)
      makeBox(0, 4, 50, 120, 8, 20),  // 2: strip (z=40..60)
      makeBox(0, 4, 70, 120, 8, 20),  // 3: strip (z=60..80)
      makeBox(0, 12, 40, 120, 8, 80), // 4: single 4x6 bridge spanning all 4 strips
    ];
    const roles = ['structural', 'structural', 'structural', 'structural', 'structural'];
    const cladding = [false, false, false, false, false];
    const adj: number[][] = [
      [4],
      [4],
      [4],
      [4],
      [0, 1, 2, 3],
    ];
    const belowMap: number[][] = [[], [], [], [], [0, 1, 2, 3]];
    const remaining = new Set<number>([0, 1, 2, 3, 4]);

    const partners = findCoPlanarFloorFoundation(0, remaining, boxes, adj, roles, cladding, belowMap);
    expect(partners.size).toBe(2);
    expect(partners.has(1)).toBe(true);
  });

  it('ignores non-coplanar suspended parts in findCoPlanarFloorFoundation and never flags intentional cantilevers', () => {
    // 0: Floor plate (y=0..8, 4x4)
    // 1: Hanging skirt (y=2..8, NOT co-planar — minY differs by 2 LDU > 1.5!)
    // 2: Spanning upper plate (y=8..16, 4x8) sitting on 0 and 1
    // 3: Intentional cantilever wingtip (y=8..16, 2x6) sitting 33% on 0 with NOTHING under its overhanging 67%
    const boxes: WorldBox[] = [
      makeBox(0, 4, 0, 80, 8, 80),     // 0: minY=0, maxY=8
      makeBox(80, 5, 0, 80, 6, 80),    // 1: minY=2, maxY=8 (suspended skirt)
      makeBox(40, 12, 0, 160, 8, 80),  // 2: minY=8, maxY=16
      makeBox(-60, 12, 0, 120, 8, 40), // 3: minY=8, maxY=16 (overhangs left into empty air)
    ];
    const roles = ['structural', 'structural', 'structural', 'structural'];
    const cladding = [false, false, false, false];
    const adj: number[][] = [
      [2, 3],
      [2],
      [0, 1],
      [0],
    ];
    const belowMap: number[][] = [[], [], [], []];
    const remaining = new Set<number>([0, 1, 2, 3]);

    // Suspended skirt (1) is NOT co-planar with floor (0) -> excluded
    const partners = findCoPlanarFloorFoundation(0, remaining, boxes, adj, roles, cladding, belowMap);
    expect(partners.size).toBe(0);

    // Wingtip (3) has NO unplaced lower support -> NOT an avoidable overhang!
    const placed = new Set<number>([0]);
    const remAfter = new Set<number>([1, 2, 3]);
    expect(hasAvoidableOverhang(3, boxes, adj, placed, remAfter, roles, cladding)).toBe(false);
    // Spanning plate (2) DOES have unplaced lower support (1) -> avoidable overhang!
    expect(hasAvoidableOverhang(2, boxes, adj, placed, remAfter, roles, cladding)).toBe(true);
  });

  it('groups compact mirror-symmetric pairs generically across elongated, 8-to-10-stud, winged, and asymmetric-protrusion models', () => {
    // 1. Elongated 6-stud-wide (120 LDU) by 27-stud-long (540 LDU) chassis: pairDist = 100
    const elongatedBounds = makeBox(0, 60, -30, 120, 120, 540);
    const slopeL = makePart(0, '3665', 72, makeBox(-50, 61, -265, 20, 24, 40));
    const slopeR = makePart(1, '3665', 72, makeBox(50, 61, -265, 20, 24, 40));
    expect(classifySameSkuPattern(slopeR.box, [slopeL.box], elongatedBounds)).toBe('structured');
    expect(
      selectDynamicStepIndices({
        anchor: 0,
        parts: [slopeL, slopeR],
        getEligibleCandidates: (placed) => [0, 1].filter((i) => !placed.has(i)),
        modelBounds: elongatedBounds,
        builtBounds: elongatedBounds,
        activeCam: DEFAULT_STUDIO_CAMERA,
        isFirstStep: false,
        totalPartsInScope: 20,
      }),
    ).toEqual([0, 1]);

    // 2. 10-stud-wide (200 LDU) elongated vehicle: pairDist = 180 (within COMPACT_MIRROR_MAX_DIST_LDU)
    const tenStudBounds = makeBox(0, 40, 0, 200, 80, 440);
    const fenderL = makePart(0, '3040', 4, makeBox(-90, 24, -120, 20, 24, 40));
    const fenderR = makePart(1, '3040', 4, makeBox(90, 24, -120, 20, 24, 40));
    expect(areOnOppositeWalls(fenderL.box, fenderR.box, tenStudBounds, true)).toBe(false);
    expect(
      selectDynamicStepIndices({
        anchor: 0,
        parts: [fenderL, fenderR],
        getEligibleCandidates: (placed) => [0, 1].filter((i) => !placed.has(i)),
        modelBounds: tenStudBounds,
        builtBounds: tenStudBounds,
        activeCam: DEFAULT_STUDIO_CAMERA,
        isFirstStep: false,
        totalPartsInScope: 40,
      }),
    ).toEqual([0, 1]);

    // 3. Wide winged starfighter (spanX = 360): inner cockpit pair at x = ±40 (pairDist = 80) still groups
    const wingedBounds = makeBox(0, 40, 0, 360, 80, 300);
    const cockpitL = makePart(0, '3665', 71, makeBox(-40, 24, 60, 20, 24, 40));
    const cockpitR = makePart(1, '3665', 71, makeBox(40, 24, 60, 20, 24, 40));
    expect(classifySameSkuPattern(cockpitR.box, [cockpitL.box], wingedBounds)).toBe('structured');

    // 4. Off-center flanking pair (e.g. twin pillars around a doorway at x = +30 and x = +110, NOT on centerline x = 0)
    const asymmetricBounds = makeBox(0, 40, 0, 320, 80, 240);
    const doorPillarL = makePart(0, '3665', 72, makeBox(30, 24, -60, 20, 24, 40));
    const doorPillarR = makePart(1, '3665', 72, makeBox(110, 24, -60, 20, 24, 40));
    expect(classifySameSkuPattern(doorPillarR.box, [doorPillarL.box], asymmetricBounds)).toBe('structured');
    expect(
      selectDynamicStepIndices({
        anchor: 0,
        parts: [doorPillarL, doorPillarR],
        getEligibleCandidates: (placed) => [0, 1].filter((i) => !placed.has(i)),
        modelBounds: asymmetricBounds,
        builtBounds: asymmetricBounds,
        activeCam: DEFAULT_STUDIO_CAMERA,
        isFirstStep: false,
        totalPartsInScope: 30,
      }),
    ).toEqual([0, 1]);

    // 5. Off-center 2x2 corner rectangle (all 4 corners group cleanly without centerline symmetry)
    const c1 = makeBox(20, 24, 20, 20, 24, 20);
    const c2 = makeBox(100, 24, 20, 20, 24, 20);
    const c3 = makeBox(20, 24, 100, 20, 24, 20);
    const c4 = makeBox(100, 24, 100, 20, 24, 20);
    expect(classifySameSkuPattern(c2, [c1], asymmetricBounds)).toBe('structured');
    expect(classifySameSkuPattern(c3, [c1, c2], asymmetricBounds)).toBe('structured');
    expect(classifySameSkuPattern(c4, [c1, c2, c3], asymmetricBounds)).toBe('structured');

    // 6. Non-uniform 3rd collinear piece is still classified as scattered
    const irregularThird = makeBox(150, 24, 20, 20, 24, 20);
    expect(classifySameSkuPattern(irregularThird, [c1, c2], asymmetricBounds)).toBe('scattered');

    // 7. Wide building (320 x 320): opposite exterior walls (pairDist = 300 > 180) remain separated
    const wideBounds = makeBox(0, 60, 0, 320, 120, 320);
    const wallL = makePart(0, '3665', 72, makeBox(-150, 12, 0, 20, 24, 40));
    const wallR = makePart(1, '3665', 72, makeBox(150, 12, 0, 20, 24, 40));
    expect(classifySameSkuPattern(wallR.box, [wallL.box], wideBounds)).toBe('scattered');
    expect(areOnOppositeWalls(wallL.box, wallR.box, wideBounds, true)).toBe(true);
  });

  it('combines an overhanging bridging plate with its ungrounded visible lower support plate in the same step', () => {
    // Already-built rear chassis:
    //   0: Rear lower 6x8 plate (x=0..120, y=0..8, z=0..160)
    // Remaining forward extension:
    //   1: Bridging upper 4x6 plate (x=0..120, y=8..16, z=100..180) — sits 75% on 0, overhangs 1 stud forward!
    //   2: Forward lower 4x6 plate (x=0..120, y=0..8, z=160..240) — ungrounded (butt-joint to 0),
    //      tucked 1 stud (25%) under 1 and extending 3 studs (75%) forward!
    //   3: Forward upper 2x6 plate (x=0..120, y=8..16, z=180..220) — sits on 2 only (must wait for next step)
    const parts: DynamicPartDescriptor[] = [
      makePart(0, '3036', 4, makeBox(60, 4, 80, 120, 8, 160)),
      makePart(1, '3032', 4, makeBox(60, 12, 140, 120, 8, 80)),
      makePart(2, '3032', 4, makeBox(60, 4, 200, 120, 8, 80)),
      makePart(3, '3795', 4, makeBox(60, 12, 200, 120, 8, 40)),
    ];
    const boxes = parts.map((p) => p.box);
    const roles = parts.map((p) => p.role);
    const cladding = parts.map(() => false);
    const adj: number[][] = [
      [1],       // 0: rear lower (no clutch to 2 — butt joint!)
      [0, 2],    // 1: upper bridge clutching 0 and 2
      [1, 3],    // 2: forward lower clutching 1 and 3
      [2],       // 3: forward upper clutching 2 only
    ];
    const belowMap: number[][] = [
      [],
      [0, 2],
      [],
      [2],
    ];
    const placedBeforeStep = new Set<number>([0]);
    const remaining = new Set<number>([1, 2, 3]);
    const modelBounds = computeBoundsFromBoxes(boxes);
    const builtBounds = computeBoundsFromBoxes([boxes[0]]);

    const partners = findOverhangSupportPartners(
      1,
      placedBeforeStep,
      remaining,
      boxes,
      adj,
      roles,
      cladding,
      belowMap,
    );
    expect(Array.from(partners)).toEqual([2]);

    const stepIndices = selectDynamicStepIndices({
      anchor: 1,
      parts,
      getEligibleCandidates: (placedInStep) =>
        Array.from(remaining).filter((i) => {
          if (placedInStep.has(i)) return false;
          const isOverhangPartner = partners.has(i);
          if (Math.abs(parts[i].layerY - parts[1].layerY) > (isOverhangPartner ? 24.5 : 12)) return false;
          if (isOverhangPartner) return true;
          return isCandidateConnectedForStep(i, true, adj, placedBeforeStep, placedInStep);
        }),
      modelBounds,
      builtBounds,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: false,
      totalPartsInScope: 20,
      overhangSupportPartners: partners,
    });

    // Bridging plate (1) and its lower support plate (2) combine in one step;
    // upper plate (3) stays for the following step.
    expect(stepIndices).toEqual([1, 2]);
  });

  it('defers an elevated hanging plate with unplaced upper bricks so detectHangingSubassembly builds them together first', () => {
    // 0: Grounded base at y=0..8
    // 1: Elevated deck at y=24..32
    // 2: Overhanging anchor plate at y=32..40 (x=20..100)
    // 3: Elevated hanging plate at y=24..32 (x=60..140) — suspended 24 LDU above ground
    // 4: Brick seated on top of hanging plate's exposed rim at y=32..56 (x=100..140)
    const boxes: WorldBox[] = [
      makeBox(0, 4, 0, 120, 8, 80),     // 0: ground base
      makeBox(0, 28, 0, 120, 8, 80),    // 1: elevated deck
      makeBox(60, 36, 0, 80, 8, 40),    // 2: overhanging red anchor plate
      makeBox(100, 28, 0, 80, 8, 80),   // 3: elevated hanging black plate
      makeBox(120, 44, 0, 40, 24, 40),  // 4: black brick on top of hanging plate
    ];
    const roles = ['structural', 'structural', 'structural', 'structural', 'structural'];
    const cladding = [false, false, false, false, false];
    const adj: number[][] = [
      [1],
      [0, 2],
      [1, 3],
      [2, 4],
      [3],
    ];
    const belowMap: number[][] = [[], [0], [1], [], [3]];
    const placedBeforeStep = new Set<number>([0, 1]);
    const remaining = new Set<number>([2, 3, 4]);

    const partners = findOverhangSupportPartners(
      2,
      placedBeforeStep,
      remaining,
      boxes,
      adj,
      roles,
      cladding,
      belowMap,
    );
    expect(Array.from(partners)).toEqual([]);
  });

  it('never pulls hidden underside attachments, grounded supports, or blocked lower pieces via findOverhangSupportPartners', () => {
    // 0: Placed rear deck plate (x=0..120, y=0..8, z=0..120)
    // 1: Bridging upper plate (x=0..120, y=8..16, z=80..160) — overhangs z=120..160
    // 2: Hidden 2x2 turntable tucked 100% under 1 (x=40..80, y=0..8, z=120..160) -> MUST NOT be pulled
    // 3: Mostly hidden 4x4 plate tucked 75% under 1 (x=20..100, y=0..8, z=120..173) -> MUST NOT be pulled
    // 4: Visible 4x6 plate tucked 50% under 1 (x=0..120, y=0..8, z=120..200) -> SHOULD be pulled
    // 5: Visible 4x6 plate that has an unplaced lower prereq (6) -> MUST NOT be pulled
    // 6: Unplaced lower brick underneath 5
    const boxes: WorldBox[] = [
      makeBox(60, 4, 60, 120, 8, 120),      // 0: placed deck
      makeBox(60, 12, 120, 120, 8, 80),     // 1: anchor bridge
      makeBox(60, 4, 140, 40, 8, 40),       // 2: hidden turntable (100% covered)
      makeBox(60, 4, 146.5, 80, 8, 53),     // 3: mostly hidden plate (~75% covered)
      makeBox(60, 4, 160, 120, 8, 80),      // 4: visible 50% protruding plate
      makeBox(60, 4, 160, 120, 8, 80),      // 5: visible plate blocked by lower prereq 6
      makeBox(60, -4, 160, 40, 8, 40),      // 6: unplaced lower prereq under 5
    ];
    const roles = ['structural', 'structural', 'structural', 'structural', 'structural', 'structural', 'structural'];
    const cladding = [false, false, false, false, false, false, false];
    const adj: number[][] = [
      [1],
      [0, 2, 3, 4, 5],
      [1],
      [1],
      [1],
      [1, 6],
      [5],
    ];
    const belowMap: number[][] = [
      [],
      [0, 2, 3, 4, 5],
      [],
      [],
      [],
      [6],
      [],
    ];
    const placedBeforeStep = new Set<number>([0]);
    const remaining = new Set<number>([1, 2, 3, 4, 5, 6]);

    const partners = findOverhangSupportPartners(
      1,
      placedBeforeStep,
      remaining,
      boxes,
      adj,
      roles,
      cladding,
      belowMap,
    );
    expect(Array.from(partners)).toEqual([4]);

    // Respects isExcluded callback (e.g. duplicate submodel / strict underside exclusion)
    const partnersExcluded = findOverhangSupportPartners(
      1,
      placedBeforeStep,
      remaining,
      boxes,
      adj,
      roles,
      cladding,
      belowMap,
      (idx) => idx === 4,
    );
    expect(partnersExcluded.size).toBe(0);
  });

  it('merges a redundant single-piece Step 1 into Step 2 and renumbers remaining steps cleanly', () => {
    // 3-piece submodel: Step 1 = 1 wheel holder, Step 2 = 2 wheels -> collapses to 1 step of 3 pieces
    const wheelHubSteps = mergeSinglePartFirstStep([
      { id: 'hub_s1', num: 1, side: 'top' as const, az: 38, el: 28, cue: 'none' as const, parts: ['holder'] },
      { id: 'hub_s2', num: 2, side: 'top' as const, az: 38, el: 28, cue: 'none' as const, parts: ['wheelL', 'wheelR'] },
    ]);
    expect(wheelHubSteps).toHaveLength(1);
    expect(wheelHubSteps[0].id).toBe('hub_s1');
    expect(wheelHubSteps[0].num).toBe(1);
    expect(wheelHubSteps[0].cue).toBe('none');
    expect(wheelHubSteps[0].parts).toEqual(['holder', 'wheelL', 'wheelR']);

    // Multi-step sequence: Step 1 = 1 base brick, Step 2 = 2 plates (with yaw cue), Step 3 = 2 tiles
    // -> Step 1 merges base+plates with cue='none' and Step 2 gets renumbered to 2
    const multiSteps = mergeSinglePartFirstStep([
      { id: 's1', num: 1, side: 'top' as const, az: 38, el: 28, cue: 'none' as const, parts: ['base'] },
      { id: 's2', num: 2, side: 'bottom' as const, az: 142, el: -30, cue: 'flip_vertical' as const, parts: ['p1', 'p2'] },
      { id: 's3', num: 3, side: 'top' as const, az: 38, el: 28, cue: 'flip_vertical' as const, parts: ['t1', 't2'] },
    ]);
    expect(multiSteps).toHaveLength(2);
    expect(multiSteps[0].id).toBe('s1');
    expect(multiSteps[0].num).toBe(1);
    expect(multiSteps[0].side).toBe('bottom');
    expect(multiSteps[0].az).toBe(142);
    expect(multiSteps[0].cue).toBe('none');
    expect(multiSteps[0].parts).toEqual(['base', 'p1', 'p2']);
    expect(multiSteps[1].num).toBe(2);
    expect(multiSteps[1].parts).toEqual(['t1', 't2']);

    // Does NOT merge when Step 1 already has 2+ pieces
    const alreadyMulti = mergeSinglePartFirstStep([
      { id: 'a1', num: 1, parts: ['b1', 'b2'] },
      { id: 'a2', num: 2, parts: ['b3'] },
    ]);
    expect(alreadyMulti).toHaveLength(2);

    // Merges when Step 2 attaches a non-section pre-built submodel (recording companionParts for PLI)
    const attachAfterOne = mergeSinglePartFirstStep([
      { id: 'b1', num: 1, cue: 'none' as const, parts: ['base'] },
      { id: 'b2', num: 2, cue: 'flip_vertical' as const, parts: ['sub1', 'sub2'], attachedSubmodel: { id: 'sub_a', name: 'Side Plate', repeatCount: 2 } },
      { id: 'b3', num: 3, cue: 'none' as const, parts: ['cap'] },
    ]);
    expect(attachAfterOne).toHaveLength(2);
    expect(attachAfterOne[0].id).toBe('b1');
    expect(attachAfterOne[0].num).toBe(1);
    expect(attachAfterOne[0].cue).toBe('none');
    expect(attachAfterOne[0].parts).toEqual(['base', 'sub1', 'sub2']);
    expect((attachAfterOne[0].attachedSubmodel as { companionParts?: unknown[] }).companionParts).toEqual(['base']);
    expect(attachAfterOne[1].num).toBe(2);

    // Merges when Step 2 attaches an inline subassembly callout
    const inlineAfterOne = mergeSinglePartFirstStep([
      { id: 'c1', num: 1, parts: ['base'] },
      { id: 'c2', num: 2, parts: ['i1', 'i2'], subassembly: { name: 'Wheel hub', repeatCount: 2 } },
      { id: 'c3', num: 3, parts: ['top'] },
    ]);
    expect(inlineAfterOne).toHaveLength(2);
    expect(inlineAfterOne[0].id).toBe('c1');
    expect(inlineAfterOne[0].num).toBe(1);
    expect(inlineAfterOne[0].parts).toEqual(['base', 'i1', 'i2']);
    expect(inlineAfterOne[0].subassembly).toEqual({ name: 'Wheel hub', repeatCount: 2 });
    expect(inlineAfterOne[1].num).toBe(2);

    // Does NOT merge when Step 2 is a full section attach, hinge pose, or minifig attach
    const sectionAttachAfterOne = mergeSinglePartFirstStep([
      { id: 'd1', num: 1, parts: ['base'] },
      { id: 'd2', num: 2, parts: ['s1', 's2'], attachedSubmodel: { id: 'sec_2', isSectionAttach: true } },
    ]);
    expect(sectionAttachAfterOne).toHaveLength(2);

    const minifigAfterOne = mergeSinglePartFirstStep([
      { id: 'e1', num: 1, parts: ['base'] },
      { id: 'e2', num: 2, parts: ['mf1'], attachedMinifig: { id: 'mf_1' } },
    ]);
    expect(minifigAfterOne).toHaveLength(2);
  });

  it('completes a compact 3-piece symmetric submodel (1 anchor + 2 identical partners) in 1 step', () => {
    // 1 central wheel holder (38339) + 2 symmetric wheels (38340) at opposite ends
    const parts: DynamicPartDescriptor[] = [
      makePart(0, '38339', 0, makeBox(0, 12, 0, 80, 24, 40), 'wheel_holder'),
      makePart(1, '38340', 0, makeBox(-50, 12, 0, 20, 32, 32), 'wheel'),
      makePart(2, '38340', 0, makeBox(50, 12, 0, 20, 32, 32), 'wheel'),
    ];
    const modelBounds = computeBoundsFromBoxes(parts.map((p) => p.box));

    for (const pacing of ['standard', 'detailed', 'compact'] as const) {
      const step1 = selectDynamicStepIndices({
        anchor: 0,
        parts,
        getEligibleCandidates: (placed) =>
          parts.map((p) => p.index).filter((i) => !placed.has(i)),
        modelBounds,
        builtBounds: null,
        activeCam: DEFAULT_STUDIO_CAMERA,
        isFirstStep: true,
        totalPartsInScope: parts.length,
        isSubmodel: true,
        pacing,
      });

      expect([...step1].sort((a, b) => a - b)).toEqual([0, 1, 2]);
    }
  });

  it('promotes compact 1..3-step submodels (2..8 parts, no nested chapters) to inline callouts', () => {
    const merged3 = mergeSinglePartFirstStep([
      { id: 'sub_s1', num: 1, parts: ['brick_1x3'] },
      { id: 'sub_s2', num: 2, parts: ['plate_1x2', 'plate_1x3'] },
    ]);
    expect(shouldInlineSimpleSubmodel(merged3, ['brick_1x3', 'plate_1x2', 'plate_1x3'])).toBe(true);

    // Promotes compact 2..3-step submodels (e.g. a 5-piece Technic coupler) to multi-step inline callouts
    expect(
      shouldInlineSimpleSubmodel(
        [
          { id: 's1', num: 1, parts: ['a', 'b', 'c'] },
          { id: 's2', num: 2, parts: ['d', 'e'] },
        ],
        ['a', 'b', 'c', 'd', 'e'],
      ),
    ).toBe(true);
    expect(
      shouldInlineSimpleSubmodel(
        [
          { id: 's1', num: 1, parts: ['a', 'b'] },
          { id: 's2', num: 2, parts: ['c', 'd'] },
          { id: 's3', num: 3, parts: ['e', 'f'] },
        ],
        ['a', 'b', 'c', 'd', 'e', 'f'],
      ),
    ).toBe(true);

    // Rejects 4+ step submodels
    expect(
      shouldInlineSimpleSubmodel(
        [
          { id: 's1', num: 1, parts: ['a'] },
          { id: 's2', num: 2, parts: ['b'] },
          { id: 's3', num: 3, parts: ['c'] },
          { id: 's4', num: 4, parts: ['d'] },
        ],
        ['a', 'b', 'c', 'd'],
      ),
    ).toBe(false);

    // Rejects > 8 parts even if 1 step
    expect(
      shouldInlineSimpleSubmodel(
        [{ id: 's1', num: 1, parts: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9'] }],
        ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9'],
      ),
    ).toBe(false);

    // Rejects submodels with nested sub-chapters
    expect(shouldInlineSimpleSubmodel(merged3, ['a', 'b', 'c'], [{ id: 'nested' }])).toBe(false);

    // Rejects submodels that themselves attach another submodel
    expect(
      shouldInlineSimpleSubmodel(
        [{ id: 's1', num: 1, parts: ['a', 'b', 'c'], attachedSubmodel: { id: 'other' } }],
        ['a', 'b', 'c'],
      ),
    ).toBe(false);
  });

  it('defers camera-occluded back-side parts behind front-visible parts and never mixes them into the same step', () => {
    // Tall foreground wall built along the camera-facing +X/+Z side (az=38, el=30)
    // Built occluders: floor + tall front wall at x=[20..60], y=[0..96], z=[-80..80]
    const builtBoxes: WorldBox[] = [
      makeBox(0, 4, 0, 140, 8, 180),        // floor
      makeBox(40, 48, 0, 40, 96, 160),      // tall camera-facing wall (+X)
      makeBox(0, 48, 70, 120, 96, 20),      // tall front-end wall (+Z)
    ];
    // Candidate 0: clearly visible front-side part on top/front of the +X wall (y=40..64)
    // Candidate 1: second clearly visible front-side part on +X wall (same SKU as 0)
    // Candidate 2: back-side part tucked BEHIND the tall front wall at x=-40, z=-40, y=16..40 (hidden from az=38, clear from az=218)
    // Candidate 3: back-side same-SKU part tucked behind the tall front wall at x=-40, z=-10, y=16..40
    const parts: DynamicPartDescriptor[] = [
      makePart(0, '60602', 47, makeBox(58, 52, -20, 6, 48, 32)),
      makePart(1, '60602', 47, makeBox(58, 52, 20, 6, 48, 32)),
      makePart(2, '60470', 0, makeBox(-45, 28, -40, 20, 16, 20)),
      makePart(3, '60602', 47, makeBox(-45, 28, -10, 6, 48, 32)),
    ];
    const boxes = parts.map((p) => p.box);
    const modelBounds = computeBoundsFromBoxes([...builtBoxes, ...boxes])!;

    const occluded = findCameraOccludedBackSideParts([0, 1, 2, 3], boxes, builtBoxes, DEFAULT_STUDIO_CAMERA);
    expect(occluded.has(0)).toBe(false);
    expect(occluded.has(1)).toBe(false);
    expect(occluded.has(2)).toBe(true);
    expect(occluded.has(3)).toBe(true);

    // Frontier ordering: even though back-side part (2) is at a slightly lower Y (y=20 vs y=28),
    // visible front-side part (0) sorts AHEAD of occluded back-side part (2) within the same 48-LDU story
    expect(
      compareFrontierCandidates(parts[0], parts[2], DEFAULT_STUDIO_CAMERA.corner, modelBounds, undefined, undefined, occluded),
    ).toBeLessThan(0);

    // Step selection visibility coherence: starting from visible anchor (0) groups visible peer (1)
    // and MUST NOT mix in occluded back-side parts (2 or 3, even though 3 has the same SKU!)
    const selected = selectDynamicStepIndices({
      anchor: 0,
      parts,
      getEligibleCandidates: (placed) => [0, 1, 2, 3].filter((i) => !placed.has(i)),
      modelBounds,
      builtBounds: modelBounds,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: false,
      totalPartsInScope: 30,
      cameraOccludedSet: occluded,
    });
    expect(selected).toContain(0);
    expect(selected).toContain(1);
    expect(selected).not.toContain(2);
    expect(selected).not.toContain(3);
  });

  it('absorbs 1–2 trailing adjacent structured same-SKU stragglers instead of leaving a lone tile for a later step (IMG_0501)', () => {
    // Mirrors Front Roof Step 12: 1x 4x4 plate + 2x 1x2 hinges + 8x contiguous 1x2 grille tiles
    // With cognitive budget 8.0, the main loop places 1 plate + 2 hinges + 7 grille tiles (spent ~7.6),
    // leaving 1 lone adjacent grille tile; straggler completion absorbs that 8th tile cleanly.
    const parts: DynamicPartDescriptor[] = [
      makePart(0, '3031', 0, makeBox(0, 12, 120, 80, 8, 80)),        // 1x black 4x4 plate (anchor, z=80..160)
      makePart(1, '3938', 0, makeBox(-20, 12, 170, 20, 8, 20)),      // 2x black 1x2 hinges (z=160..180)
      makePart(2, '3938', 0, makeBox(20, 12, 170, 20, 8, 20)),
      // 8x contiguous LBG 1x2 grille tiles (2 columns x 4 rows directly adjacent to the plate, z=0..80)
      ...Array.from({ length: 8 }, (_, k) =>
        makePart(3 + k, '2412b', 71, makeBox(k % 2 === 0 ? -20 : 20, 12, 70 - Math.floor(k / 2) * 20, 40, 8, 20)),
      ),
    ];
    const modelBounds = makeBox(0, 12, 100, 120, 32, 360);
    const builtBounds = makeBox(0, 4, 100, 120, 8, 360);

    const picked = selectDynamicStepIndices({
      anchor: 0,
      parts,
      getEligibleCandidates: (placedInStep) =>
        parts.map((p) => p.index).filter((i) => !placedInStep.has(i)),
      modelBounds,
      builtBounds,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: false,
      totalPartsInScope: 40,
    });

    const pickedGrilles = picked.filter((i) => parts[i].partId === '2412b');
    // All 8 contiguous grille tiles must be included together — never 7 + 1 orphan!
    expect(pickedGrilles).toHaveLength(8);
  });

  it('does not absorb remaining same-SKU pieces when 3+ remain (avoids bloating steps)', () => {
    // 1x anchor plate + 2x hinges + 11x contiguous grille tiles (mixed step hits budget with >= 3 grilles left)
    const parts: DynamicPartDescriptor[] = [
      makePart(0, '3031', 0, makeBox(0, 12, 120, 80, 8, 80)),
      makePart(1, '3938', 0, makeBox(-20, 12, 170, 20, 8, 20)),
      makePart(2, '3938', 0, makeBox(20, 12, 170, 20, 8, 20)),
      ...Array.from({ length: 11 }, (_, k) =>
        makePart(3 + k, '2412b', 71, makeBox(k % 2 === 0 ? -20 : 20, 12, 70 - Math.floor(k / 2) * 20, 40, 8, 20)),
      ),
    ];
    const modelBounds = makeBox(0, 12, 100, 120, 32, 360);
    const builtBounds = makeBox(0, 4, 100, 120, 8, 360);

    const picked = selectDynamicStepIndices({
      anchor: 0,
      parts,
      getEligibleCandidates: (placedInStep) =>
        parts.map((p) => p.index).filter((i) => !placedInStep.has(i)),
      modelBounds,
      builtBounds,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: false,
      totalPartsInScope: 40,
    });

    const pickedGrilles = picked.filter((i) => parts[i].partId === '2412b');
    // Since >= 3 grilles remain after budget cutoff, do not dump all 11 into the mixed step
    expect(pickedGrilles.length).toBeGreaterThanOrEqual(5);
    expect(pickedGrilles.length).toBeLessThanOrEqual(8);
  });

  it('defers tall doors and windows (>= 48 LDU) until surrounding walls reach their top or a dependent needs them', () => {
    // 0: baseplate (y=0..8)
    // 1: 5-brick-tall door (y=8..128, height=120)
    // 2: lintel resting on top of the door (y=128..152)
    // 3: normal Layer 1 wall brick (y=8..32, height=24)
    // 4: tall window (y=8..80, height=72) with a mid-height fixture (5) hanging solely off it at y=40..48
    const boxes: WorldBox[] = [
      makeBox(0, 4, 0, 160, 8, 160),
      makeBox(0, 68, 70, 40, 120, 20),
      makeBox(0, 140, 70, 80, 24, 20),
      makeBox(60, 20, 70, 40, 24, 20),
      makeBox(-60, 44, 70, 40, 72, 20),
      makeBox(-60, 44, 84, 20, 8, 8),
    ];
    const adj: number[][] = [
      [1, 3, 4],
      [0, 2],
      [1],
      [0],
      [0, 5],
      [4],
    ];
    const belowMap: number[][] = [
      [],
      [0],
      [1],
      [0],
      [0],
      [],
    ];
    const claddingFlags = [false, false, false, false, false, false];
    const existingLayerY = boxes.map((b) => b.min[1]);

    const deferred = computeTallPartDeferredLayerY(
      boxes,
      adj,
      belowMap,
      claddingFlags,
      existingLayerY,
    );

    // Door (1) defers from y=8 to y=104 (one brick below its top y=128, still before lintel at y=128)
    expect(deferred.get(1)).toBe(104);
    // Normal wall brick (3) is untouched
    expect(deferred.has(3)).toBe(false);
    // Tall window (4) is capped at y=40 because fixture (5) hangs solely off it at y=40
    expect(deferred.get(4)).toBe(40);
  });

  it('allows compact unobstructed opposite-wall bricks of different SKUs to build one layer together while keeping cladding separated', () => {
    // 8-stud-wide compact house (span = 160 <= COMPACT_PAIR_MAX_DIST_LDU = 180)
    const houseBounds = makeBox(0, 48, 0, 160, 96, 160);
    const frontBrick = makePart(0, '3004', 4, makeBox(60, 20, 60, 20, 24, 40));
    const backBrick = makePart(1, '3005', 4, makeBox(-60, 20, -60, 20, 24, 20));
    const picked = selectDynamicStepIndices({
      anchor: 0,
      parts: [frontBrick, backBrick],
      getEligibleCandidates: (placed) => [0, 1].filter((i) => !placed.has(i)),
      modelBounds: houseBounds,
      builtBounds: houseBounds,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: false,
      totalPartsInScope: 30,
    });
    expect(picked).toEqual([0, 1]);

    // Sideways cladding on opposite exterior walls still stays separated (opposite outward faces)
    const frontClad = { ...makePart(0, '3069b', 4, makeBox(70, 20, 0, 8, 24, 40)), isCladding: true };
    const backClad = { ...makePart(1, '3070b', 4, makeBox(-70, 20, 0, 8, 24, 20)), isCladding: true };
    const pickedClad = selectDynamicStepIndices({
      anchor: 0,
      parts: [frontClad, backClad],
      getEligibleCandidates: (placed) => [0, 1].filter((i) => !placed.has(i)),
      modelBounds: houseBounds,
      builtBounds: houseBounds,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: false,
      totalPartsInScope: 30,
    });
    expect(pickedClad).toEqual([0]);
  });

  it('prevents combining upper plates with an underlying splice plate in the same step when the upper plates completely cover it', () => {
    const modelBounds = makeBox(0, 20, 0, 240, 40, 120);
    // Two side-by-side 4x6 red plates at y=8..16 meeting along x=0
    const redPlateA = makePart(0, '3032', 4, makeBox(-40, 12, 0, 80, 8, 120));
    const redPlateB = makePart(1, '3032', 4, makeBox(40, 12, 0, 80, 8, 120));
    // Black 2x4 splice plate directly underneath the seam at y=0..8 (50% under A, 50% under B)
    const splicePlate = makePart(2, '3020', 0, makeBox(0, 4, 0, 40, 8, 80));

    // A alone covers 50% of the splice plate (visible), but A + B together cover 100% (hidden!)
    expect(computeSameStepVerticalCoverage(splicePlate.box, [redPlateA.box], 'top')).toBeCloseTo(0.5, 2);
    expect(computeSameStepVerticalCoverage(splicePlate.box, [redPlateA.box, redPlateB.box], 'top')).toBeCloseTo(1.0, 2);
    expect(wouldCauseSameStepVerticalOcclusion(redPlateB.box, [redPlateA.box, splicePlate.box], 'top')).toBe(true);
    expect(wouldCauseSameStepVerticalOcclusion(splicePlate.box, [redPlateA.box, redPlateB.box], 'top')).toBe(true);
    // From an upside-down ('bottom') camera, the splice plate is closest to the viewer so nothing covers it
    expect(wouldCauseSameStepVerticalOcclusion(redPlateB.box, [redPlateA.box, splicePlate.box], 'bottom')).toBe(false);

    // When anchor is redPlateA and splicePlate is pulled as an overhangSupportPartner,
    // selectDynamicStepIndices must NOT also pull redPlateB into the same step and hide splicePlate.
    const picked = selectDynamicStepIndices({
      anchor: 0,
      parts: [redPlateA, redPlateB, splicePlate],
      getEligibleCandidates: (placed) => [0, 1, 2].filter((i) => !placed.has(i)),
      modelBounds,
      builtBounds: modelBounds,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: false,
      totalPartsInScope: 40,
      overhangSupportPartners: new Set([2]),
    });
    expect(picked).toContain(0);
    expect(picked).toContain(2);
    expect(picked).not.toContain(1);
  });

  it('detects ambiguous same-color perforated vs solid counterparts across plates, round studs, bricks, and round tiles', () => {
    // 2x6 Technic plate vs 2x6 regular plate
    expect(areAmbiguousSameColorCounterparts(
      { partId: '32001', colorId: 4 },
      { partId: '3795', colorId: 4 },
    )).toBe(true);
    // Different colors are unambiguous
    expect(areAmbiguousSameColorCounterparts(
      { partId: '32001', colorId: 4 },
      { partId: '3795', colorId: 0 },
    )).toBe(false);
    // Different dimensions (2x6 Technic plate vs 1x6 regular plate) are unambiguous
    expect(areAmbiguousSameColorCounterparts(
      { partId: '32001', colorId: 4 },
      { partId: '3666', colorId: 4 },
    )).toBe(false);
    // Identical parts are unambiguous (placed as 2x)
    expect(areAmbiguousSameColorCounterparts(
      { partId: '32001', colorId: 4 },
      { partId: '32001.dat', colorId: 4 },
    )).toBe(false);

    // Other Technic plate sizes
    expect(areAmbiguousSameColorCounterparts(
      { partId: '3709b', colorId: 0 },
      { partId: '3020', colorId: 0 },
    )).toBe(true);
    expect(areAmbiguousSameColorCounterparts(
      { partId: '4262', colorId: 71 },
      { partId: '3666', colorId: 71 },
    )).toBe(true);

    // 1x1 round plate with open stud (hole in top) vs solid stud (no hole)
    expect(areAmbiguousSameColorCounterparts(
      { partId: '85861', colorId: 71 },
      { partId: '4073', colorId: 71 },
    )).toBe(true);
    expect(areAmbiguousSameColorCounterparts(
      { partId: '85861', colorId: 71 },
      { partId: '4073', colorId: 0 },
    )).toBe(false);

    // 1x4 Technic brick vs 1x4 regular brick
    expect(areAmbiguousSameColorCounterparts(
      { partId: '3701', colorId: 72 },
      { partId: '3010', colorId: 72 },
    )).toBe(true);

    // 2x2 round tile with hole vs 2x2 solid round tile
    expect(areAmbiguousSameColorCounterparts(
      { partId: '15535', colorId: 15 },
      { partId: '14769', colorId: 15 },
    )).toBe(true);

    // Generalized fallback via shape/name + matching AABB envelope for custom/unofficial parts
    const box2x6 = makeBox(0, 4, 0, 120, 8, 40);
    expect(areAmbiguousSameColorCounterparts(
      { partId: 'custom_tp', colorId: 4, shape: 'technic_plate', box: box2x6 },
      { partId: '3795', colorId: 4, box: box2x6 },
    )).toBe(true);
    expect(areAmbiguousSameColorCounterparts(
      { partId: 'custom_open_stud', colorId: 4, partName: 'Plate 1 x 1 Round with Hollow Stud' },
      { partId: 'custom_solid_stud', colorId: 4, partName: 'Plate 1 x 1 Round' },
    )).toBe(true);
  });

  it('never combines a Technic plate and its same-color non-Technic plate counterpart in the same step (IMG_0601)', () => {
    const modelBounds = makeBox(0, 20, 0, 260, 40, 120);
    const redPlate2x6 = makePart(0, '3795', 4, makeBox(-40, 4, 0, 120, 8, 40));
    const redPlate1x6 = makePart(1, '3666', 4, makeBox(0, 4, 30, 120, 8, 20));
    const redTechnic2x6 = makePart(2, '32001', 4, makeBox(40, 4, 0, 120, 8, 40));
    const blackTechnic2x6 = makePart(3, '32001', 0, makeBox(0, 4, -40, 120, 8, 40));

    const picked = selectDynamicStepIndices({
      anchor: 0,
      parts: [redPlate2x6, redPlate1x6, redTechnic2x6, blackTechnic2x6],
      getEligibleCandidates: (placed) => [0, 1, 2, 3].filter((i) => !placed.has(i)),
      modelBounds,
      builtBounds: modelBounds,
      activeCam: { ...DEFAULT_STUDIO_CAMERA, side: 'bottom', el: -30 },
      isFirstStep: false,
      totalPartsInScope: 40,
    });

    expect(picked).toContain(0);
    expect(picked).toContain(1); // 1x6 red plate is distinct from 2x6
    expect(picked).toContain(3); // black 2x6 Technic plate is a different color
    expect(picked).not.toContain(2); // red 2x6 Technic plate MUST be separated from red 2x6 plate
  });

  it('never combines 1x1 round plates with open studs and 1x1 round plates with solid studs of the same color in the same step', () => {
    const modelBounds = makeBox(0, 20, 0, 120, 40, 120);
    const openStud = makePart(0, '85861', 14, makeBox(0, 4, 0, 20, 8, 20));
    const solidStudSameColor = makePart(1, '4073', 14, makeBox(20, 4, 0, 20, 8, 20));
    const solidStudOtherColor = makePart(2, '4073', 4, makeBox(-20, 4, 0, 20, 8, 20));

    const picked = selectDynamicStepIndices({
      anchor: 0,
      parts: [openStud, solidStudSameColor, solidStudOtherColor],
      getEligibleCandidates: (placed) => [0, 1, 2].filter((i) => !placed.has(i)),
      modelBounds,
      builtBounds: modelBounds,
      activeCam: DEFAULT_STUDIO_CAMERA,
      isFirstStep: false,
      totalPartsInScope: 20,
    });

    expect(picked).toContain(0);
    expect(picked).toContain(2); // different color is fine
    expect(picked).not.toContain(1); // same-color 1x1 round stud without hole MUST be separated
  });

  it('prevents mergeSinglePartFirstStep from combining ambiguous same-color counterparts into Step 1', () => {
    const unmerged = mergeSinglePartFirstStep([
      { id: 's1', num: 1, parts: [{ p: '3795.dat', c: 4 }] },
      { id: 's2', num: 2, parts: [{ p: '32001.dat', c: 4 }, { p: '3020.dat', c: 0 }] },
    ]);
    expect(unmerged).toHaveLength(2);

    const mergedDiffColor = mergeSinglePartFirstStep([
      { id: 's1', num: 1, parts: [{ p: '3795.dat', c: 4 }] },
      { id: 's2', num: 2, parts: [{ p: '32001.dat', c: 0 }] },
    ]);
    expect(mergedDiffColor).toHaveLength(1);
    expect(mergedDiffColor[0].parts).toHaveLength(2);
  });
});



