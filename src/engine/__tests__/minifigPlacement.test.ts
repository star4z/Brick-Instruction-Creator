import { describe, expect, it } from 'vitest';
import {
  applyMinifigPlacementToChapters,
  assignMinifigsToHostSections,
  normalizeMinifigPlacementMode,
  type PlacementChapterLike,
  type PlacementStepLike,
} from '../minifigPlacement';
import type { WorldBox } from '../minifigPose';

function makeBox(minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number): WorldBox {
  return {
    min: [minX, minY, minZ],
    max: [maxX, maxY, maxZ],
    center: [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2],
  };
}

function makeMfStep(id: string, mfId: string, order: number, hostSectionId?: string): PlacementStepLike {
  return {
    id,
    isStandaloneFigure: true,
    isMinifigBuildStep: true,
    minifigId: mfId,
    minifigOrder: order,
    ...(hostSectionId ? { minifigHostSectionId: hostSectionId } : {}),
  };
}

function makeBrickStep(id: string): PlacementStepLike {
  return { id };
}

function makePlaceStep(id: string, mfId: string): PlacementStepLike {
  return { id, attachedMinifig: { id: mfId } };
}

describe('normalizeMinifigPlacementMode', () => {
  it('accepts valid modes and falls back to beginning', () => {
    expect(normalizeMinifigPlacementMode('beginning')).toBe('beginning');
    expect(normalizeMinifigPlacementMode('section_start')).toBe('section_start');
    expect(normalizeMinifigPlacementMode('before_placement')).toBe('before_placement');
    expect(normalizeMinifigPlacementMode('invalid')).toBe('beginning');
    expect(normalizeMinifigPlacementMode(undefined)).toBe('beginning');
    expect(normalizeMinifigPlacementMode(null)).toBe('beginning');
  });
});

describe('assignMinifigsToHostSections', () => {
  it('ignores shared spanning baseplates so minifigures assign to their adjacent building/bag', () => {
    const boxes: WorldBox[] = [
      // 0: large 32x32 baseplate (640x8x640) in Bag 1
      makeBox(0, 0, 0, 640, 8, 640),
      // 1: Building A wall in Bag 1 (left side, x=20..120)
      makeBox(20, 8, 100, 120, 120, 200),
      // 2: Building B wall in Bag 2 (right side, x=480..580)
      makeBox(480, 8, 100, 580, 120, 200),
      // 3: Building B doorway in Bag 2
      makeBox(460, 8, 120, 480, 80, 180),
    ];

    const minifigs = [
      // mf_1 stands on the baseplate right next to Building A
      { id: 'mf_1', worldBox: makeBox(125, 8, 130, 155, 88, 160) },
      // mf_2 stands on the SAME baseplate right next to Building B
      { id: 'mf_2', worldBox: makeBox(430, 8, 130, 460, 88, 160) },
    ];

    const sections = [
      { id: 'bag_1', partIndices: [0, 1] },
      { id: 'bag_2', partIndices: [2, 3] },
    ];

    const map = assignMinifigsToHostSections(minifigs, sections, boxes);
    expect(map.get('mf_1')).toBe('bag_1');
    expect(map.get('mf_2')).toBe('bag_2');
  });

  it('deprioritizes detachable roofs/caps so interior minifigures assign to their body section', () => {
    const boxes: WorldBox[] = [
      // 0: Floor/seat in Body section
      makeBox(0, 0, 0, 120, 24, 120),
      // 1: Removable roof cap right above the minifig's head
      makeBox(0, 104, 0, 120, 120, 120),
    ];

    const minifigs = [
      { id: 'mf_driver', worldBox: makeBox(40, 24, 40, 70, 104, 70) },
    ];

    const sections = [
      { id: 'sec_roof', partIndices: [1], isCap: true },
      { id: 'sec_body', partIndices: [0], isCap: false },
    ];

    const map = assignMinifigsToHostSections(minifigs, sections, boxes);
    expect(map.get('mf_driver')).toBe('sec_body');
  });
});

describe('applyMinifigPlacementToChapters', () => {
  it('places minifigures at the start of each numbered bag in section_start mode', () => {
    const chapters: PlacementChapterLike[] = [
      {
        id: 'ach_1',
        name: 'Minifigures',
        kind: 'minifigure',
        sectionId: 'sec_minifigs',
        steps: [
          makeMfStep('mf_s1', 'mf_1', 0),
          makeMfStep('mf_s2', 'mf_2', 1),
          makeMfStep('mf_s3', 'mf_3', 2),
        ],
      },
      {
        id: 'bag_1',
        name: 'Bag 1',
        kind: 'bag',
        sectionId: 'sec_bags',
        steps: [makeBrickStep('b1_s1'), makePlaceStep('b1_p1', 'mf_1')],
      },
      {
        id: 'bag_2',
        name: 'Bag 2',
        kind: 'bag',
        sectionId: 'sec_bags',
        steps: [makeBrickStep('b2_s1'), makePlaceStep('b2_p2', 'mf_2'), makePlaceStep('b2_p3', 'mf_3')],
      },
    ];

    const bagStart = applyMinifigPlacementToChapters(chapters, 'section_start');
    expect(bagStart.map((c) => c.id)).toEqual(['bag_1', 'bag_2']);
    expect(bagStart[0].steps.map((s) => s.id)).toEqual(['mf_s1', 'b1_s1', 'b1_p1']);
    expect(bagStart[1].steps.map((s) => s.id)).toEqual(['mf_s2', 'mf_s3', 'b2_s1', 'b2_p2', 'b2_p3']);
  });

  it('places each minifigure directly before its placement step in before_placement mode', () => {
    const chapters: PlacementChapterLike[] = [
      {
        id: 'ach_1',
        name: 'Minifigures',
        kind: 'minifigure',
        sectionId: 'sec_minifigs',
        steps: [
          makeMfStep('mf_s1', 'mf_1', 0),
          makeMfStep('mf_s2', 'mf_2', 1),
        ],
      },
      {
        id: 'main_1',
        name: 'Main Build',
        kind: 'main',
        sectionId: 'sec_1',
        steps: [
          makeBrickStep('s1'),
          makePlaceStep('p1', 'mf_1'),
          makeBrickStep('s2'),
          makePlaceStep('p2', 'mf_2'),
        ],
      },
    ];

    const before = applyMinifigPlacementToChapters(chapters, 'before_placement');
    expect(before).toHaveLength(1);
    expect(before[0].steps.map((s) => s.id)).toEqual(['s1', 'mf_s1', 'p1', 's2', 'mf_s2', 'p2']);
  });

  it('batches consecutive minifigure build steps before consecutive placement steps in before_placement mode', () => {
    const chapters: PlacementChapterLike[] = [
      {
        id: 'ach_1',
        name: 'Minifigures',
        kind: 'minifigure',
        sectionId: 'sec_minifigs',
        steps: [
          makeMfStep('mf_s1', 'mf_1', 0),
          makeMfStep('mf_s2', 'mf_2', 1),
          makeMfStep('mf_s3', 'mf_3', 2),
          makeMfStep('mf_s4', 'mf_4', 3),
        ],
      },
      {
        id: 'main_1',
        name: 'Main Build',
        kind: 'main',
        sectionId: 'sec_1',
        steps: [
          makeBrickStep('s1'),
          makePlaceStep('p1', 'mf_1'),
          makePlaceStep('p2', 'mf_2'),
          makePlaceStep('p3', 'mf_3'),
          makeBrickStep('s2'),
          makePlaceStep('p4', 'mf_4'),
        ],
      },
    ];

    const before = applyMinifigPlacementToChapters(chapters, 'before_placement');
    expect(before).toHaveLength(1);
    expect(before[0].steps.map((s) => s.id)).toEqual([
      's1',
      'mf_s1',
      'mf_s2',
      'mf_s3',
      'p1',
      'p2',
      'p3',
      's2',
      'mf_s4',
      'p4',
    ]);
  });

  it('places minifigures before their host major submodel chapter in section_start mode', () => {
    const chapters: PlacementChapterLike[] = [
      {
        id: 'ach_1',
        name: 'Minifigures',
        kind: 'minifigure',
        sectionId: 'sec_minifigs',
        steps: [
          makeMfStep('mf_s1', 'mf_1', 0, 'subsec_mod_1'),
          makeMfStep('mf_s2', 'mf_2', 1, 'subsec_mod_2'),
        ],
      },
      {
        id: 'subch_1',
        name: 'Front Car',
        kind: 'submodel',
        isSectionModule: true,
        sectionId: 'subsec_mod_1',
        steps: [makeBrickStep('m1_s1')],
      },
      {
        id: 'subch_1_p2',
        name: 'Front Car',
        kind: 'submodel',
        isSectionModule: true,
        isSectionContinuation: true,
        sectionId: 'subsec_mod_1',
        steps: [makeBrickStep('m1_s2')],
      },
      {
        id: 'subch_2',
        name: 'Rear Car',
        kind: 'submodel',
        isSectionModule: true,
        sectionId: 'subsec_mod_2',
        steps: [makeBrickStep('m2_s1')],
      },
      {
        id: 'ach_connect',
        name: 'Connect Sections & Finish',
        kind: 'main',
        sectionId: 'sec_connect',
        steps: [makePlaceStep('j_p1', 'mf_1'), makePlaceStep('j_p2', 'mf_2')],
      },
    ];

    const secStart = applyMinifigPlacementToChapters(chapters, 'section_start');
    expect(secStart.map((c) => `${c.kind}:${c.steps.map((s) => s.id).join(',')}`)).toEqual([
      'minifigure:mf_s1',
      'submodel:m1_s1',
      'submodel:m1_s2',
      'minifigure:mf_s2',
      'submodel:m2_s1',
      'main:j_p1,j_p2',
    ]);
  });

  it('round-trips losslessly across beginning -> section_start -> before_placement -> beginning', () => {
    const initial: PlacementChapterLike[] = [
      {
        id: 'ach_minifigs',
        name: 'Minifigures',
        kind: 'minifigure',
        sectionId: 'sec_minifigs',
        steps: [
          makeMfStep('mf_s1', 'mf_1', 0, 'subsec_mod_2'),
          makeMfStep('mf_s2', 'mf_2', 1, 'subsec_mod_1'),
        ],
      },
      {
        id: 'sub_1',
        name: 'Section 1',
        kind: 'submodel',
        isSectionModule: true,
        sectionId: 'subsec_mod_1',
        steps: [makeBrickStep('s1')],
      },
      {
        id: 'sub_2',
        name: 'Section 2',
        kind: 'submodel',
        isSectionModule: true,
        sectionId: 'subsec_mod_2',
        steps: [makeBrickStep('s2')],
      },
      {
        id: 'conn',
        name: 'Connect Sections & Finish',
        kind: 'main',
        sectionId: 'sec_connect',
        steps: [makePlaceStep('p2', 'mf_2'), makePlaceStep('p1', 'mf_1')],
      },
    ];

    const step1 = applyMinifigPlacementToChapters(initial, 'section_start');
    const step2 = applyMinifigPlacementToChapters(step1, 'before_placement');
    expect(step2[2].steps.map((s) => s.id)).toEqual(['mf_s2', 'mf_s1', 'p2', 'p1']);
    const step3 = applyMinifigPlacementToChapters(step2, 'beginning');

    expect(step3[0].kind).toBe('minifigure');
    expect(step3[0].steps.map((s) => s.id)).toEqual(['mf_s1', 'mf_s2']);
    expect(step3.slice(1).map((c) => c.id)).toEqual(['sub_1', 'sub_2', 'conn']);
    expect(step3[3].steps.map((s) => s.id)).toEqual(['p2', 'p1']);
  });

  it('never drops minifigures on minifigure-only models', () => {
    const onlyMfs: PlacementChapterLike[] = [
      {
        id: 'ach_1',
        name: 'Minifigures',
        kind: 'minifigure',
        sectionId: 'sec_minifigs',
        steps: [makeMfStep('mf_s1', 'mf_1', 0), makeMfStep('mf_s2', 'mf_2', 1)],
      },
    ];
    for (const mode of ['beginning', 'section_start', 'before_placement'] as const) {
      const out = applyMinifigPlacementToChapters(onlyMfs, mode);
      expect(out).toHaveLength(1);
      expect(out[0].kind).toBe('minifigure');
      expect(out[0].steps.map((s) => s.id)).toEqual(['mf_s1', 'mf_s2']);
    }
  });
});
