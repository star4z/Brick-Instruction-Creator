import { describe, expect, it } from 'vitest';
import type { WorldBox } from '../minifigPose';
import { optimizeStudioStepCameraSequence } from '../stepCamera';
import {
  analyzeUndersideAssembly,
  buildInvertedVerticalPrereqMap,
  collectCapInnerAttachments,
  detectHangingSubassembly,
  expandTechnicAttachingPartners,
  isHangingFromPlaced,
  isLooseHoleBearing,
  isStrictDeckUndersidePart,
  isTechnicMechanismPart,
  planTwoSidedMechanismSteps,
  type UndersidePartInput,
} from '../undersideAssembly';

function makeBox(
  minX: number,
  minY: number,
  minZ: number,
  maxX: number,
  maxY: number,
  maxZ: number,
): WorldBox {
  return {
    min: [minX, minY, minZ],
    max: [maxX, maxY, maxZ],
    center: [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2],
  };
}

function makePart(
  index: number,
  partId: string,
  partName: string,
  box: WorldBox,
  opts: Partial<UndersidePartInput> = {},
): UndersidePartInput {
  return {
    index,
    partId,
    partName,
    role: opts.role ?? 'structural',
    shape: opts.shape,
    hasStuds: opts.hasStuds ?? true,
    box,
    isCladding: opts.isCladding ?? false,
  };
}

function link(adj: number[][], a: number, b: number): void {
  if (!adj[a].includes(b)) adj[a].push(b);
  if (!adj[b].includes(a)) adj[b].push(a);
}

describe('undersideAssembly — general deck-first & upside-down underside physics', () => {
  it('classifies thin round-hole tiles as loose hole bearings and Technic axles/beams/bushes as mechanisms', () => {
    const roundTile = makePart(0, '15535', 'Tile, Round 2 x 2 with Hole', makeBox(-20, 25, -20, 20, 33, 20), {
      shape: 'round_hole',
      hasStuds: false,
    });
    const normalPlate = makePart(1, '3032', 'Plate 4 x 6', makeBox(-40, 73, -60, 40, 81, 60));
    const techPlate = makePart(2, '32001', 'Technic Plate 2 x 6 with 5 Holes', makeBox(-60, 73, -20, 60, 81, 20), {
      shape: 'technic_plate',
      hasStuds: true,
    });
    const axle = makePart(3, '4519', 'Technic, Axle 3L', makeBox(-4, 25, -4, 4, 85, 4), {
      role: 'axle',
      hasStuds: false,
    });
    const liftarm = makePart(4, '2825', 'Technic, Liftarm, Modified Stud Connector Thin 1 x 4', makeBox(-8, 35, -8, 8, 43, 60), {
      hasStuds: false,
    });
    const bush = makePart(5, '3713', 'Technic Bush', makeBox(-8, 55, -8, 8, 71, 8), {
      hasStuds: false,
    });

    expect(isLooseHoleBearing(roundTile)).toBe(true);
    expect(isLooseHoleBearing(normalPlate)).toBe(false);
    expect(isTechnicMechanismPart(axle)).toBe(true);
    expect(isTechnicMechanismPart(liftarm)).toBe(true);
    expect(isTechnicMechanismPart(bush)).toBe(true);
    expect(isTechnicMechanismPart(techPlate)).toBe(false);
    expect(isTechnicMechanismPart(normalPlate)).toBe(false);
  });

  it('returns hasSuspendedUnderside=false for a normal building resting on a full-span ground baseplate', () => {
    const parts: UndersidePartInput[] = [];
    const adj: number[][] = [];
    const add = (p: Omit<UndersidePartInput, 'index'>) => {
      const idx = parts.length;
      parts.push({ ...p, index: idx });
      adj.push([]);
      return idx;
    };

    // Full-span ground baseplate at Y = 0..8 spanning Z = -200..+200
    const baseA = add({ partId: '3032', partName: 'Plate 4 x 6', role: 'structural', hasStuds: true, box: makeBox(-60, 0, -200, 60, 8, 0), isCladding: false });
    const baseB = add({ partId: '3032', partName: 'Plate 4 x 6', role: 'structural', hasStuds: true, box: makeBox(-60, 0, 0, 60, 8, 200), isCladding: false });
    link(adj, baseA, baseB);

    // 24 wall bricks stacked above the baseplate
    for (let k = 0; k < 24; k++) {
      const z0 = -180 + (k % 12) * 30;
      const y0 = 8 + Math.floor(k / 12) * 24;
      const idx = add({
        partId: '3004',
        partName: 'Brick 1 x 2',
        role: 'structural',
        hasStuds: true,
        box: makeBox(-50, y0, z0, -30, y0 + 24, z0 + 28),
        isCladding: false,
      });
      link(adj, idx, z0 < 0 ? baseA : baseB);
    }

    const plan = analyzeUndersideAssembly(parts, adj);
    expect(plan.hasSuspendedUnderside).toBe(false);
  });

  it('detects a Primary Structural Deck above isolated suspended underside pockets and extracts captured Technic axle mechanisms', () => {
    const parts: UndersidePartInput[] = [];
    const adj: number[][] = [];
    const add = (
      partId: string,
      partName: string,
      box: WorldBox,
      opts: Partial<UndersidePartInput> = {},
    ) => {
      const idx = parts.length;
      parts.push(makePart(idx, partId, partName, box, opts));
      adj.push([]);
      return idx;
    };

    // Primary Structural Deck at Y = 72..80 spanning Z = -300..+260 (560 LDU long)
    const deckIndices: number[] = [];
    const deck0 = add('32001', 'Technic Plate 2 x 6 with 5 Holes', makeBox(-60, 72, -300, 60, 80, -260), {
      shape: 'technic_plate',
    });
    deckIndices.push(deck0);
    for (let k = 0; k < 6; k++) {
      const z0 = -260 + k * 85;
      const d = add('3032', 'Plate 4 x 6', makeBox(-60, 72, z0, 60, 80, z0 + 86));
      link(adj, deckIndices[deckIndices.length - 1], d);
      deckIndices.push(d);
    }

    // Upper body walls above deck (Y = 80..152)
    for (let k = 0; k < 10; k++) {
      const z0 = -240 + k * 48;
      const w = add('3005', 'Brick 1 x 1', makeBox(-50, 80, z0, -30, 152, z0 + 20));
      link(adj, w, deckIndices[Math.min(deckIndices.length - 1, 1 + Math.floor(k / 2))]);
    }

    // Suspended Underside Pocket 1 (front hanging housing at Z = -300..-220, Y = 16..72)
    const upperBrickL = add('3665', 'Slope, Inverted 45 2 x 1', makeBox(-50, 48, -290, -30, 72, -250));
    const upperBrickR = add('3665', 'Slope, Inverted 45 2 x 1', makeBox(30, 48, -290, 50, 72, -250));
    const midBrick = add('2456', 'Brick 2 x 6', makeBox(-60, 24, -270, 60, 48, -230));
    const capPlate = add('32059', 'Wedge, Plate 4 x 6 Cut Corners', makeBox(-60, 16, -300, 60, 24, -230));
    const roundHoleTile = add('15535', 'Tile, Round 2 x 2 with Hole', makeBox(-20, 24, -300, 20, 32, -260), {
      shape: 'round_hole',
      hasStuds: false,
    });
    const innerTile = add('2431', 'Tile 1 x 4', makeBox(-40, 24, -260, 40, 32, -240), {
      hasStuds: false,
    });

    // Captured Technic axle mechanism penetrating deck0 down into roundHoleTile
    const vAxle = add('4519', 'Technic, Axle 3L', makeBox(-4, 25, -284, 4, 84, -276), {
      role: 'axle',
      hasStuds: false,
    });
    const beam = add('2825', 'Technic, Liftarm, Modified Stud Connector Thin 1 x 4', makeBox(-8, 36, -340, 8, 44, -272), {
      hasStuds: false,
    });
    const bush = add('3713', 'Technic Bush', makeBox(-8, 52, -288, 8, 68, -272), {
      hasStuds: false,
    });

    link(adj, deck0, upperBrickL);
    link(adj, deck0, upperBrickR);
    link(adj, upperBrickL, midBrick);
    link(adj, upperBrickR, midBrick);
    link(adj, midBrick, capPlate);
    link(adj, capPlate, roundHoleTile);
    link(adj, capPlate, innerTile);
    link(adj, deck0, vAxle);
    link(adj, roundHoleTile, vAxle);
    link(adj, vAxle, beam);
    link(adj, vAxle, bush);

    const plan = analyzeUndersideAssembly(parts, adj);
    expect(plan.hasSuspendedUnderside).toBe(true);
    expect(plan.deckMinY).toBe(72);
    expect(plan.deckPartIndices).toContain(deck0);

    // Pocket 1 contains the pre-built 3-part Technic mechanism (vAxle, beam, bush)
    expect(plan.pockets.length).toBe(1);
    expect(plan.mechanisms.length).toBe(1);
    expect(new Set(plan.mechanisms[0].partIndices)).toEqual(new Set([vAxle, beam, bush]));

    // Inverted-gravity prereqs: upperBrickL/R -> midBrick -> capPlate
    const placedAfterDeckAndMech = new Set([...plan.deckPartIndices, vAxle, beam, bush]);
    const boxes = parts.map((p) => p.box);
    const roles = parts.map((p) => p.role);
    const cladding = parts.map((p) => p.isCladding);
    const aboveMap = buildInvertedVerticalPrereqMap(
      boxes,
      adj,
      roles,
      cladding,
      plan.pockets[0].structuralIndices,
      placedAfterDeckAndMech,
    );
    expect(aboveMap[midBrick]).toContain(upperBrickL);
    expect(aboveMap[midBrick]).toContain(upperBrickR);
    expect(aboveMap[capPlate]).toContain(midBrick);
    expect(aboveMap[capPlate]).toContain(roundHoleTile);

    // Inner-face cap attachments co-attach with capPlate when upside down
    const pocketRem = new Set([capPlate, roundHoleTile, innerTile]);
    const extras = collectCapInnerAttachments([capPlate], pocketRem, boxes, adj, roles);
    expect(new Set(extras)).toEqual(new Set([roundHoleTile, innerTile]));
  });

  it('locks upside-down underside steps to side=bottom and emits flip_vertical cues on entry and exit', () => {
    const deckBox = makeBox(-60, 72, -100, 60, 80, 100);
    const mechBox = makeBox(-8, 25, -80, 8, 84, -40);
    const capBox = makeBox(-60, 16, -100, 60, 24, -20);
    const wallBox = makeBox(-50, 80, -80, -30, 104, 80);

    const choices = optimizeStudioStepCameraSequence([
      {
        stepBoxes: [deckBox],
        occludersBefore: [],
        builtBoundsBefore: null,
      },
      {
        stepBoxes: [mechBox],
        occludersBefore: [deckBox],
        builtBoundsBefore: deckBox,
        forceSide: 'bottom',
      },
      {
        stepBoxes: [capBox],
        occludersBefore: [deckBox, mechBox],
        builtBoundsBefore: makeBox(-60, 25, -100, 60, 84, 100),
        forceSide: 'bottom',
      },
      {
        stepBoxes: [wallBox],
        occludersBefore: [deckBox, mechBox, capBox],
        builtBoundsBefore: makeBox(-60, 16, -100, 60, 84, 100),
      },
    ]);

    expect(choices[0].side).toBe('top');
    expect(choices[1].side).toBe('bottom');
    expect(choices[1].cue).toBe('flip_vertical');
    expect(choices[2].side).toBe('bottom');
    expect(choices[2].cue).toBe('none');
    expect(choices[3].side).toBe('top');
    expect(choices[3].cue).toBe('flip_vertical');
  });

  it('promotes cohesive multi-part underside housings and wheel assemblies into pre-built sub-modules and detects strict deck-underside plates', () => {
    const parts: UndersidePartInput[] = [];
    const adj: number[][] = [];
    const add = (
      partId: string,
      partName: string,
      box: WorldBox,
      opts: Partial<UndersidePartInput> = {},
    ) => {
      const idx = parts.length;
      parts.push(makePart(idx, partId, partName, box, opts));
      adj.push([]);
      return idx;
    };

    // Wide Primary Structural Deck at Y = 72..80 spanning Z = -320..+320 (640 LDU)
    const deck: number[] = [];
    for (let k = 0; k < 8; k++) {
      const z0 = -320 + k * 80;
      const d = add('3032', 'Plate 4 x 6', makeBox(-60, 72, z0, 60, 80, z0 + 82));
      if (deck.length > 0) link(adj, deck[deck.length - 1], d);
      deck.push(d);
    }
    // Upper walls so total model height >= 40
    for (let k = 0; k < 8; k++) {
      const z0 = -280 + k * 70;
      const w = add('3005', 'Brick 1 x 1', makeBox(-50, 80, z0, -30, 140, z0 + 20));
      link(adj, w, deck[k]);
    }

    // Pocket 1: Cohesive 5-part gray front underside housing (multi-layer, height = 56 >= 14)
    const hTopL = add('3665', 'Slope Inverted', makeBox(-50, 48, -310, -30, 72, -260));
    const hTopR = add('3665', 'Slope Inverted', makeBox(30, 48, -310, 50, 72, -260));
    const hMid = add('3009', 'Brick 1 x 6', makeBox(-60, 24, -300, 60, 48, -260));
    const hCap = add('3032', 'Plate 4 x 6', makeBox(-60, 16, -310, 60, 24, -250));
    const hRetainer = add('15535', 'Tile, Round 2 x 2 with Hole', makeBox(-20, 24, -295, 20, 32, -265), {
      shape: 'round_hole',
      hasStuds: false,
    });
    link(adj, deck[0], hTopL);
    link(adj, deck[0], hTopR);
    link(adj, hTopL, hMid);
    link(adj, hTopR, hMid);
    link(adj, hMid, hCap);
    link(adj, hCap, hRetainer);

    // Pocket 2: Cohesive 5-part wheeled underside assembly under center deck
    const bogieFrame = add('2878', 'Train Wheel Holder', makeBox(-40, 40, -40, 40, 72, 40), {
      role: 'wheel_holder',
    });
    const w1 = add('55423', 'Train Wheel', makeBox(-50, 16, -30, -36, 48, -10), { role: 'wheel', hasStuds: false });
    const w2 = add('55423', 'Train Wheel', makeBox(36, 16, -30, 50, 48, -10), { role: 'wheel', hasStuds: false });
    const w3 = add('55423', 'Train Wheel', makeBox(-50, 16, 10, -36, 48, 30), { role: 'wheel', hasStuds: false });
    const w4 = add('55423', 'Train Wheel', makeBox(36, 16, 10, 50, 48, 30), { role: 'wheel', hasStuds: false });
    link(adj, deck[4], bogieFrame);
    link(adj, bogieFrame, w1);
    link(adj, bogieFrame, w2);
    link(adj, bogieFrame, w3);
    link(adj, bogieFrame, w4);

    const plan = analyzeUndersideAssembly(parts, adj);
    expect(plan.hasSuspendedUnderside).toBe(true);
    expect(plan.subassemblies.length).toBe(2);
    const names = plan.subassemblies.map((s) => s.name).sort();
    expect(names).toEqual(['Underside Module', 'Wheel Assembly']);

    // Every part of Pocket 1 (including the 15535 loose hole retainer!) and Pocket 2 is cleanly promoted
    const modSub = plan.subassemblies.find((s) => s.name === 'Underside Module')!;
    expect(new Set(modSub.partIndices)).toEqual(new Set([hTopL, hTopR, hMid, hCap, hRetainer]));
    const wheelSub = plan.subassemblies.find((s) => s.name === 'Wheel Assembly')!;
    expect(new Set(wheelSub.partIndices)).toEqual(new Set([bogieFrame, w1, w2, w3, w4]));

    // Strict deck-underside check: a plate tucked strictly under an already-placed spanning plate returns true,
    // while a plate sitting on top of the deck returns false.
    const boxes = parts.map((p) => p.box);
    const placedDeck = new Set(deck);
    expect(isStrictDeckUndersidePart(hTopL, boxes, adj, placedDeck)).toBe(true);
    expect(isStrictDeckUndersidePart(8, boxes, adj, placedDeck)).toBe(false);
  });

  it('captures the first brick layer directly beneath a deck whose Y sits off an 8-LDU grid multiple (with 4 LDU top studs)', () => {
    const parts: UndersidePartInput[] = [];
    const adj: number[][] = [];
    const add = (
      partId: string,
      partName: string,
      box: WorldBox,
      opts: Partial<UndersidePartInput> = {},
    ): number => {
      const index = parts.length;
      parts.push({
        index,
        partId,
        partName,
        role: opts.role ?? 'structural',
        box,
        isCladding: false,
        hasStuds: opts.hasStuds ?? true,
        shape: opts.shape,
      });
      adj.push([]);
      return index;
    };

    // Deck plates sitting at Y=[73.003..85.003] (1.003 LDU above the 72 quantized bucket!)
    const deck: number[] = [];
    for (let k = 0; k < 8; k++) {
      const z0 = -240 + k * 60;
      const d = add('3032', 'Plate 4x6', makeBox(-60, 73.003, z0, 60, 85.003, z0 + 60));
      deck.push(d);
      if (k > 0) link(adj, deck[k - 1], d);
    }
    // Upper walls above the deck so the deck sits in the lower 55% of model height and total parts >= 24
    for (let k = 0; k < 8; k++) {
      const z0 = -240 + k * 60;
      const wL = add('3001', 'Brick 2x4', makeBox(-60, 81.003, z0, -40, 157.003, z0 + 60));
      const wR = add('3001', 'Brick 2x4', makeBox(40, 81.003, z0, 60, 157.003, z0 + 60));
      link(adj, deck[k], wL);
      link(adj, deck[k], wR);
    }

    // Upper underside brick layer directly clutched to deck underside (Y=[49.003..77.003], maxY = 77.003 > 72 + 5.0!)
    const upperA = add('2357', 'Brick 2x2 Corner', makeBox(-40, 49.003, -240, 0, 77.003, -200));
    const upperB = add('2357', 'Brick 2x2 Corner', makeBox(0, 49.003, -240, 40, 77.003, -200));
    // Lower underside bricks & cap plate attached beneath upperA/upperB
    const midBrick = add('2456', 'Brick 2x6', makeBox(-60, 25.003, -240, 60, 53.003, -200));
    const capPlate = add('32059', 'Plate Modified 4x6', makeBox(-60, 17.003, -240, 60, 29.003, -180));
    link(adj, deck[0], upperA);
    link(adj, deck[0], upperB);
    link(adj, upperA, midBrick);
    link(adj, upperB, midBrick);
    link(adj, midBrick, capPlate);

    const plan = analyzeUndersideAssembly(parts, adj);
    expect(plan.hasSuspendedUnderside).toBe(true);
    // Both upper underside bricks MUST be included in the pocket & Underside Module (never missing!)
    expect(plan.allUndersideIndices.has(upperA)).toBe(true);
    expect(plan.allUndersideIndices.has(upperB)).toBe(true);
    expect(plan.subassemblies).toHaveLength(1);
    expect(new Set(plan.subassemblies[0].partIndices)).toEqual(
      new Set([upperA, upperB, midBrick, capPlate]),
    );
  });

  it('captures recessed underside turntable/socket connectors (e.g. 27448) whose snap collar reaches into a deck opening inside the underside sub-module', () => {
    const parts: UndersidePartInput[] = [];
    const adj: number[][] = [];
    const add = (
      partId: string,
      partName: string,
      box: WorldBox,
      extra: Partial<UndersidePartInput> = {},
    ): number => {
      const idx = parts.length;
      parts.push({
        index: idx,
        partId,
        partName,
        role: extra.role ?? 'structural',
        box,
        isCladding: false,
        hasStuds: extra.hasStuds ?? true,
        ...extra,
      });
      adj.push([]);
      return idx;
    };

    // 8-plate structural deck at non-integer Studio Y=[73.003..81.003] (quantizes to 72, testing exact deckFloorY!)
    const deck: number[] = [];
    for (let k = 0; k < 8; k++) {
      const z0 = -320 + k * 80;
      const pid = k === 4 ? '60474' : '3795';
      const pname = k === 4 ? 'Round Plate 4 x 4 with 2 x 2 Round Opening' : 'Plate 2 x 6';
      const idx = add(pid, pname, makeBox(-60, 73.003, z0, 60, 81.003, z0 + 80));
      deck.push(idx);
      if (k > 0) link(adj, deck[k - 1], idx);
    }
    // Upper body bricks above deck (enough parts for n >= 24)
    for (let k = 0; k < 10; k++) {
      const z0 = -300 + k * 60;
      const w = add('3004', 'Brick 1 x 2', makeBox(-50, 81.003, z0, -30, 129.003, z0 + 40));
      link(adj, w, deck[Math.min(7, Math.floor((z0 + 320) / 80))]);
    }

    // Wheeled underside sub-module under deck[4] (60474 round plate) topped by recessed 27448 turntable base:
    // 27448 base sits at Y=65.003 (below deckFloorY=73.003), while its raised circular snap ring extends
    // up into 60474's opening to Y=81.003 (above yCand+5=77!).
    const topPlate = add('3031', 'Plate 4 x 4', makeBox(-40, 57.003, 0, 40, 65.003, 80));
    const turntableBase = add('27448', 'Turntable Flat Base 2 x 2', makeBox(-20, 65.003, 20, 20, 81.003, 60), {
      hasStuds: false,
    });
    const holder = add('38339', 'Train Wheel Holder', makeBox(-40, 33.003, 0, 40, 57.003, 80), {
      role: 'wheel_holder',
    });
    const wheelL = add('38340', 'Train Wheel', makeBox(-50, 15, 20, -35, 45, 60), {
      role: 'wheel',
      hasStuds: false,
    });
    const wheelR = add('38340', 'Train Wheel', makeBox(35, 15, 20, 50, 45, 60), {
      role: 'wheel',
      hasStuds: false,
    });
    const topTileL = add('87079', 'Tile 2 x 4', makeBox(-40, 65.003, 0, 40, 73.003, 20), {
      hasStuds: false,
    });

    link(adj, deck[4], turntableBase);
    link(adj, turntableBase, topPlate);
    link(adj, topTileL, topPlate);
    link(adj, topPlate, holder);
    link(adj, holder, wheelL);
    link(adj, holder, wheelR);

    const plan = analyzeUndersideAssembly(parts, adj);
    expect(plan.hasSuspendedUnderside).toBe(true);
    expect(plan.deckPartIndices).toContain(deck[4]);
    expect(plan.deckPartIndices).not.toContain(turntableBase);
    expect(plan.allUndersideIndices.has(turntableBase)).toBe(true);

    const wheelSub = plan.subassemblies.find((s) => s.name === 'Wheel Assembly');
    expect(wheelSub).toBeDefined();
    expect(wheelSub!.partIndices).toContain(turntableBase);
    expect(new Set(wheelSub!.partIndices)).toEqual(
      new Set([topPlate, turntableBase, holder, wheelL, wheelR, topTileL]),
    );
  });

  it('collects standalone 1-part deck-attached underside pieces (e.g. inverted slopes) into deckUndersideIndices for floor placement prior to sub-modules', () => {
    const parts: UndersidePartInput[] = [];
    const adj: number[][] = [];
    const add = (
      partId: string,
      partName: string,
      box: WorldBox,
      extra: Partial<UndersidePartInput> = {},
    ): number => {
      const idx = parts.length;
      parts.push({
        index: idx,
        partId,
        partName,
        role: extra.role ?? 'structural',
        box,
        isCladding: false,
        hasStuds: extra.hasStuds ?? true,
        ...extra,
      });
      adj.push([]);
      return idx;
    };

    const deck: number[] = [];
    for (let k = 0; k < 8; k++) {
      const z0 = -240 + k * 60;
      const d = add('3032', 'Plate 4x6', makeBox(-60, 72, z0, 60, 84, z0 + 60));
      deck.push(d);
      if (k > 0) link(adj, deck[k - 1], d);
    }
    for (let k = 0; k < 8; k++) {
      const z0 = -240 + k * 60;
      const wL = add('3001', 'Brick 2x4', makeBox(-60, 80, z0, -40, 152, z0 + 60));
      const wR = add('3001', 'Brick 2x4', makeBox(40, 80, z0, 60, 152, z0 + 60));
      link(adj, deck[k], wL);
      link(adj, deck[k], wR);
    }

    // Cohesive 4-part underside sub-module under deck[0]
    const upperA = add('2357', 'Brick 2x2 Corner', makeBox(-40, 48, -220, 0, 76, -180));
    const upperB = add('2357', 'Brick 2x2 Corner', makeBox(0, 48, -220, 40, 76, -180));
    const midBrick = add('2456', 'Brick 2x6', makeBox(-60, 24, -220, 60, 52, -180));
    const capPlate = add('32059', 'Plate Modified 4x6', makeBox(-60, 16, -240, 60, 28, -180));
    link(adj, deck[0], upperA);
    link(adj, deck[0], upperB);
    link(adj, upperA, midBrick);
    link(adj, upperB, midBrick);
    link(adj, midBrick, capPlate);

    // Two standalone inverted 1x2 slopes clutching ONLY upward into the deck floor (not touching the sub-module!)
    const invSlopeL = add('3665', 'Slope Brick 45 2 x 1 Inverted', makeBox(-60, 48, -240, -40, 76, -200));
    const invSlopeR = add('3665', 'Slope Brick 45 2 x 1 Inverted', makeBox(40, 48, -240, 60, 76, -200));
    link(adj, deck[0], invSlopeL);
    link(adj, deck[0], invSlopeR);

    const plan = analyzeUndersideAssembly(parts, adj);
    expect(plan.hasSuspendedUnderside).toBe(true);
    expect(new Set(plan.deckUndersideIndices)).toEqual(new Set([invSlopeL, invSlopeR]));
    expect(plan.allUndersideIndices.has(invSlopeL)).toBe(true);
    expect(plan.allUndersideIndices.has(invSlopeR)).toBe(true);
    expect(plan.subassemblies).toHaveLength(1);
    expect(plan.subassemblies[0].partIndices).not.toContain(invSlopeL);
    expect(plan.subassemblies[0].partIndices).not.toContain(invSlopeR);
  });

  it('defers unretained headless vertical through-axles out of Step 1 into the retaining-collar step', () => {
    // 0: horizontal liftarm host (y = 60..70)
    // 1: upward-headed towball-axle (y = 40..90, head on top -> rests stably on liftarm by gravity)
    // 2: headless 5L vertical axle (y = 0..100, no head -> would fall straight out if placed in Step 1)
    // 3: black Technic bush on headless axle below liftarm (y = 20..40, spaced below liftarm)
    // 4: gray half-bush on towball shaft below liftarm (y = 50..60)
    const boxes: WorldBox[] = [
      makeBox(-40, 60, -8, 40, 70, 8),
      makeBox(-6, 40, -6, 6, 90, 6),
      makeBox(-34, 0, -4, -26, 100, 4),
      makeBox(-38, 20, -8, -22, 40, 8),
      makeBox(-8, 50, -8, 8, 60, 8),
    ];
    const adj: number[][] = [
      [1, 2, 4],
      [0, 4],
      [0, 3],
      [2],
      [0, 1],
    ];
    const roles = ['structural', 'axle', 'axle', 'structural', 'structural'];
    const headedShaftDirs: Array<readonly [number, number, number] | null> = [
      null,
      [0, 1, 0],
      null,
      null,
      null,
    ];

    const batches = planTwoSidedMechanismSteps(boxes, adj, roles, headedShaftDirs);
    expect(batches).not.toBeNull();
    expect(batches).toHaveLength(2);
    // Step 1: ONLY the host beam + gravity-stable headed towball-axle (no loose headless vertical axle!)
    expect(batches![0]).toEqual([0, 1]);
    // Step 2: deferred headless vertical axle + its retaining bush + towball half-bush
    expect(batches![1]).toEqual([2, 3, 4]);
  });

  it('keeps a headless vertical axle in Step 1 if it has an upper retaining part above the host beam', () => {
    // Same as above, plus 5: upper collar/beam resting above host beam on the axle (y = 70..86)
    const boxes: WorldBox[] = [
      makeBox(-40, 60, -8, 40, 70, 8),
      makeBox(-6, 40, -6, 6, 90, 6),
      makeBox(-34, 0, -4, -26, 100, 4),
      makeBox(-38, 20, -8, -22, 40, 8),
      makeBox(-8, 50, -8, 8, 60, 8),
      makeBox(-38, 70, -8, -22, 86, 8),
    ];
    const adj: number[][] = [
      [1, 2, 4, 5],
      [0, 4],
      [0, 3, 5],
      [2],
      [0, 1],
      [0, 2],
    ];
    const roles = ['structural', 'axle', 'axle', 'structural', 'structural', 'structural'];
    const headedShaftDirs: Array<readonly [number, number, number] | null> = [
      null,
      [0, 1, 0],
      null,
      null,
      null,
      null,
    ];

    const batches = planTwoSidedMechanismSteps(boxes, adj, roles, headedShaftDirs);
    expect(batches).not.toBeNull();
    expect(batches).toHaveLength(2);
    // Upper retainer present -> axle stays in Step 1 with its upper retainer
    expect(batches![0]).toEqual([0, 1, 2, 5]);
    expect(batches![1]).toEqual([3, 4]);
  });
});

describe('Hanging brick & non-anchoring upper stack submodel extraction', () => {
  it('extracts a cantilevered hanging plate plus non-anchoring bricks stacked on its exposed studs', () => {
    // 0: Already-placed grey deck floor plate (x=-40..40, y=8..16, z=-80..0)
    // 1: Hanging black round plate tucked 1 stud under the front of deck 0 (x=-40..40, y=0..8, z=-20..60)
    //    -> 25% covered from above by deck 0, 75% protruding forward with exposed top studs
    // 2: Left curved brick resting ONLY on top of hanging plate 1 (x=-40..-20, y=8..32, z=20..60)
    // 3: Right curved brick resting ONLY on top of hanging plate 1 (x=20..40, y=8..32, z=20..60)
    // 4: Top round plate resting on deck 0 (x=-20..20, y=16..24, z=-40..0) -> touches placed deck 0!
    const boxes: WorldBox[] = [
      makeBox(-40, 8, -80, 40, 16, 0),
      makeBox(-40, 0, -20, 40, 8, 60),
      makeBox(-40, 8, 20, -20, 32, 60),
      makeBox(20, 8, 20, 40, 32, 60),
      makeBox(-20, 16, -40, 20, 24, 0),
    ];
    const adj: number[][] = Array.from({ length: boxes.length }, () => []);
    link(adj, 0, 1);
    link(adj, 1, 2);
    link(adj, 1, 3);
    link(adj, 0, 4);

    const placed = new Set<number>([0]);
    const remaining = new Set<number>([1, 2, 3, 4]);
    const roles = boxes.map(() => 'structural');
    const cladding = boxes.map(() => false);

    expect(isHangingFromPlaced(1, boxes, adj, placed, roles, cladding)).toBe(true);
    expect(isHangingFromPlaced(4, boxes, adj, placed, roles, cladding)).toBe(false);

    const sub = detectHangingSubassembly(1, boxes, adj, placed, remaining, roles, cladding);
    expect(sub).toEqual([1, 2, 3]);
  });

  it('includes transitive multi-layer non-anchoring parts above a hanging brick and stops before an anchoring cap', () => {
    // 0: Already-placed deck floor (x=-40..40, y=8..16, z=-80..0)
    // 1: Hanging plate under front of deck 0 (x=-40..40, y=0..8, z=-20..60)
    // 2: Non-anchoring lower brick on 1 (x=-20..20, y=8..32, z=20..60)
    // 3: Non-anchoring upper tile/plate on 2 (x=-20..20, y=32..40, z=40..60)
    // 4: Unplaced grounded wall brick on deck 0 (x=-20..20, y=16..40, z=-40..0)
    // 5: Anchoring roof plate bridging 2 (hanging stack) and 4 (grounded wall) (x=-20..20, y=40..48, z=-20..40)
    const boxes: WorldBox[] = [
      makeBox(-40, 8, -80, 40, 16, 0),
      makeBox(-40, 0, -20, 40, 8, 60),
      makeBox(-20, 8, 20, 20, 32, 60),
      makeBox(-20, 32, 40, 20, 40, 60),
      makeBox(-20, 16, -40, 20, 40, 0),
      makeBox(-20, 40, -20, 20, 48, 40),
    ];
    const adj: number[][] = Array.from({ length: boxes.length }, () => []);
    link(adj, 0, 1);
    link(adj, 1, 2);
    link(adj, 2, 3);
    link(adj, 0, 4);
    link(adj, 2, 5);
    link(adj, 4, 5);

    const placed = new Set<number>([0]);
    const remaining = new Set<number>([1, 2, 3, 4, 5]);
    const sub = detectHangingSubassembly(1, boxes, adj, placed, remaining);
    // Includes hanging plate 1 + non-anchoring stack 2, 3; excludes grounded wall 4 and anchoring roof 5!
    expect(sub).toEqual([1, 2, 3]);
  });

  it('does NOT extract a submodel when the only piece on top anchors the hanging brick to a non-hanging part', () => {
    // 0: Already-placed deck plate (x=-40..40, y=8..16, z=-80..0)
    // 1: Hanging plate under front of 0 (x=-40..40, y=0..8, z=-20..40)
    // 2: Anchoring plate sitting on BOTH hanging plate 1 AND placed deck 0 (x=-20..20, y=16..24, z=-20..40)
    const boxes: WorldBox[] = [
      makeBox(-40, 8, -80, 40, 16, 0),
      makeBox(-40, 0, -20, 40, 8, 40),
      makeBox(-20, 16, -20, 20, 24, 40),
    ];
    const adj: number[][] = Array.from({ length: boxes.length }, () => []);
    link(adj, 0, 1);
    link(adj, 1, 2);
    link(adj, 0, 2);

    const placed = new Set<number>([0]);
    const remaining = new Set<number>([1, 2]);
    expect(detectHangingSubassembly(1, boxes, adj, placed, remaining)).toBeNull();
  });

  it('pulls in a peer hanging brick when a non-anchoring upper plate bridges two hanging bricks', () => {
    // 0: Already-placed deck (x=-60..60, y=8..16, z=-80..0)
    // 1: Left hanging plate under 0 (x=-60..-20, y=0..8, z=-20..40)
    // 2: Right hanging plate under 0 (x=20..60, y=0..8, z=-20..40)
    // 3: Bridging plate sitting ONLY on hanging plates 1 and 2 (x=-60..60, y=8..16, z=20..40)
    const boxes: WorldBox[] = [
      makeBox(-60, 8, -80, 60, 16, 0),
      makeBox(-60, 0, -20, -20, 8, 40),
      makeBox(20, 0, -20, 60, 8, 40),
      makeBox(-60, 8, 20, 60, 16, 40),
    ];
    const adj: number[][] = Array.from({ length: boxes.length }, () => []);
    link(adj, 0, 1);
    link(adj, 0, 2);
    link(adj, 1, 3);
    link(adj, 2, 3);

    const placed = new Set<number>([0]);
    const remaining = new Set<number>([1, 2, 3]);
    expect(detectHangingSubassembly(1, boxes, adj, placed, remaining)).toEqual([1, 2, 3]);
  });

  it('rejects upper parts blocked from below by an already-placed part (preserving collision-free upward attachment)', () => {
    // 0: Already-placed upper deck (x=-40..40, y=8..16, z=-80..0)
    // 1: Already-placed lower bumper directly beneath z=20..60 (x=-40..40, y=-16..-8, z=20..60)
    // 2: Hanging plate under 0 (x=-40..40, y=0..8, z=-20..60)
    // 3: Brick on top of 2 above bumper 1 (x=-20..20, y=8..24, z=20..60)
    const boxes: WorldBox[] = [
      makeBox(-40, 8, -80, 40, 16, 0),
      makeBox(-40, -16, 20, 40, -8, 60),
      makeBox(-40, 0, -20, 40, 8, 60),
      makeBox(-20, 8, 20, 20, 24, 60),
    ];
    const adj: number[][] = Array.from({ length: boxes.length }, () => []);
    link(adj, 0, 2);
    link(adj, 2, 3);

    const placed = new Set<number>([0, 1]);
    const remaining = new Set<number>([2, 3]);
    expect(detectHangingSubassembly(2, boxes, adj, placed, remaining)).toBeNull();
  });

  it('includes a sideways SNOT tile attached purely to a non-anchoring brick on top of a hanging plate', () => {
    // 0: Placed deck (x=-40..40, y=8..16, z=-80..0)
    // 1: Hanging plate (x=-40..40, y=0..8, z=-20..40)
    // 2: SNOT brick on 1 (x=-20..20, y=8..32, z=20..40)
    // 3: Front tile clipped to +Z face of 2 (x=-20..20, y=8..32, z=40..48)
    const boxes: WorldBox[] = [
      makeBox(-40, 8, -80, 40, 16, 0),
      makeBox(-40, 0, -20, 40, 8, 40),
      makeBox(-20, 8, 20, 20, 32, 40),
      makeBox(-20, 8, 40, 20, 32, 48),
    ];
    const adj: number[][] = Array.from({ length: boxes.length }, () => []);
    link(adj, 0, 1);
    link(adj, 1, 2);
    link(adj, 2, 3);

    const placed = new Set<number>([0]);
    const remaining = new Set<number>([1, 2, 3]);
    expect(detectHangingSubassembly(1, boxes, adj, placed, remaining)).toEqual([1, 2, 3]);
  });

  it('returns null for a hanging brick with no upper parts and respects excluded indices', () => {
    const boxes: WorldBox[] = [
      makeBox(-40, 8, -80, 40, 16, 0),
      makeBox(-40, 0, -20, 40, 8, 40),
      makeBox(-20, 8, 20, 20, 24, 40),
    ];
    const adj: number[][] = [[1], [0, 2], [1]];
    const placed = new Set<number>([0]);

    // No upper part remaining -> null
    expect(detectHangingSubassembly(1, boxes, adj, placed, new Set<number>([1]))).toBeNull();
    // Upper part excluded by another submodel -> null
    expect(
      detectHangingSubassembly(1, boxes, adj, placed, new Set<number>([1, 2]), null, null, {
        isExcluded: (idx) => idx === 2,
      }),
    ).toBeNull();
  });

  it('collects a lower hanging base plate and bridged peer hanging roots into a single standalone hanging submodel', () => {
    // 0: Overhanging top anchor plate (already placed) at Y=[56..64], X=[20..100]
    // 1: Hanging corner brick A under top anchor at Y=[32..56], X=[60..100], Z=[-20..0]
    // 2: Hanging corner brick B under top anchor at Y=[32..56], X=[60..100], Z=[0..20]
    // 3: Unsupported lower round plate hanging below bricks A & B at Y=[24..32], X=[60..140], Z=[-40..40]
    const boxes: WorldBox[] = [
      makeBox(20, 56, -20, 100, 64, 20),
      makeBox(60, 32, -20, 100, 56, 0),
      makeBox(60, 32, 0, 100, 56, 20),
      makeBox(60, 24, -40, 140, 32, 40),
    ];
    const adj: number[][] = [
      [1, 2],
      [0, 3],
      [0, 3],
      [1, 2],
    ];
    const placed = new Set<number>([0]);
    const remaining = new Set<number>([1, 2, 3]);
    expect(detectHangingSubassembly(1, boxes, adj, placed, remaining)).toEqual([1, 2, 3]);
  });

  it('co-places upper retaining half-bush washer with downward-headed vertical shaft so towball never hangs unretained', () => {
    // 0: 1x4 thin liftarm at Y=[16..24]
    // 1: downward-headed towball axle (ball at bottom Y=[0..16], shaft Y=[16..32], hd=[0, -1, 0])
    // 2: upper half-bush washer at Y=[24..32]
    const boxes: WorldBox[] = [
      makeBox(-10, 16, -40, 10, 24, 40),
      makeBox(-8, 0, -8, 8, 32, 8),
      makeBox(-8, 24, -8, 8, 32, 8),
    ];
    const adj: number[][] = [
      [1],
      [0, 2],
      [1],
    ];
    const roles = ['structural', 'axle', 'detail'];
    const headedDirs: (readonly [number, number, number] | null)[] = [null, [0, -1, 0], null];
    const looseFlags = [true, false, true];

    const expanded = expandTechnicAttachingPartners(
      [0, 1],
      new Set<number>(),
      new Set<number>([0, 1, 2]),
      boxes,
      adj,
      roles,
      headedDirs,
      looseFlags,
    );
    expect(expanded).toContain(0);
    expect(expanded).toContain(1);
    expect(expanded).toContain(2);
  });

  it('co-places attaching 2L axle when studless thin liftarms stack face-to-face so liftarms never float loose', () => {
    // 0: 1x4 thin liftarm at Y=[16..24]
    // 1: 1x2 thin liftarm #1 directly underneath at Y=[8..16]
    // 2: 2L vertical axle piercing both 0 and 1 at Y=[0..24]
    // 3: 1x2 thin liftarm #2 at Y=[0..8]
    const boxes: WorldBox[] = [
      makeBox(-10, 16, -40, 10, 24, 40),
      makeBox(-10, 8, 20, 10, 16, 60),
      makeBox(-5, 0, 25, 5, 24, 35),
      makeBox(-10, 0, 20, 10, 8, 60),
    ];
    const adj: number[][] = [
      [1, 2],
      [0, 2, 3],
      [0, 1, 3],
      [1, 2],
    ];
    const roles = ['structural', 'structural', 'axle', 'structural'];
    const headedDirs: (readonly [number, number, number] | null)[] = [null, null, null, null];
    const looseFlags = [true, true, false, true];

    // Step 1 tries to place 1x4 liftarm (0) + 1x2 liftarm #1 (1) without the 2L axle (2)
    const expanded = expandTechnicAttachingPartners(
      [0, 1],
      new Set<number>(),
      new Set<number>([0, 1, 2, 3]),
      boxes,
      adj,
      roles,
      headedDirs,
      looseFlags,
    );
    expect(expanded).toContain(0);
    expect(expanded).toContain(1);
    expect(expanded).toContain(2);
  });
});






