import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MINIFIG_PLACEMENT,
  MINIFIG_PREVIEW_COLOR,
  applyMinifigPlacementToChapters,
  assignMinifigsToHostSections,
  findDirectVerticalSupportIndices,
  normalizeMinifigPlacementMode,
  resolveMinifigPreviewAssignments,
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
  it('accepts valid modes and defaults to section_start (Bag / Section)', () => {
    expect(DEFAULT_MINIFIG_PLACEMENT).toBe('section_start');
    expect(normalizeMinifigPlacementMode('beginning')).toBe('beginning');
    expect(normalizeMinifigPlacementMode('section_start')).toBe('section_start');
    expect(normalizeMinifigPlacementMode('before_placement')).toBe('before_placement');
    expect(normalizeMinifigPlacementMode('invalid')).toBe('section_start');
    expect(normalizeMinifigPlacementMode(undefined)).toBe('section_start');
    expect(normalizeMinifigPlacementMode(null)).toBe('section_start');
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

  it('deprioritizes detachable roofs/caps for interior figures but assigns figures standing on top of a cap to that cap', () => {
    const boxes: WorldBox[] = [
      // 0: Floor/seat in Body section
      makeBox(0, 0, 0, 120, 24, 120),
      // 1: Removable roof cap right above the interior minifig's head
      makeBox(0, 104, 0, 120, 120, 120),
    ];

    const minifigs = [
      // Interior driver standing on floor beneath the removable roof
      { id: 'mf_driver', worldBox: makeBox(40, 24, 40, 70, 104, 70) },
      // Rooftop worker standing directly on top of the removable roof cap
      { id: 'mf_rooftop', worldBox: makeBox(40, 120, 40, 70, 200, 70) },
    ];

    const sections = [
      { id: 'sec_roof', partIndices: [1], isCap: true },
      { id: 'sec_body', partIndices: [0], isCap: false },
    ];

    expect(findDirectVerticalSupportIndices(minifigs[0].worldBox, [0, 1], boxes)).toEqual([0]);
    expect(findDirectVerticalSupportIndices(minifigs[1].worldBox, [0, 1], boxes)).toEqual([1]);

    const map = assignMinifigsToHostSections(minifigs, sections, boxes);
    expect(map.get('mf_driver')).toBe('sec_body');
    expect(map.get('mf_rooftop')).toBe('sec_roof');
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

describe('resolveMinifigPreviewAssignments', () => {
  const boxes: WorldBox[] = [
    // 0: Car 1 body (x = -200..-40)
    makeBox(-200, 0, -40, -40, 120, 40),
    // 1: Car 1 removable roof right above driver 1
    makeBox(-200, 120, -40, -40, 140, 40),
    // 2: Car 2 body (x = 40..200)
    makeBox(40, 0, -40, 200, 120, 40),
    // 3: Center articulated join bogie (x = -30..30)
    makeBox(-30, 0, -30, 30, 40, 30),
    // 4: Driver 1 seated inside Car 1 (head near Car 1 roof!)
    makeBox(-140, 20, -15, -110, 118, 15),
    // 5: Passenger 2 seated inside Car 2
    makeBox(100, 20, -15, 130, 112, 15),
  ];

  const renderedGroups = [
    { id: 'car1_0', indices: [0], color: '#2563eb', offset: [-100, 0, 0] as const, isCap: false, isJoin: false },
    { id: 'roof1_0', indices: [1], color: '#f97316', offset: [-100, 120, 0] as const, isCap: true, isJoin: false },
    { id: 'car2_0', indices: [2], color: '#10b981', offset: [100, 0, 0] as const, isCap: false, isJoin: false },
    { id: 'join_0', indices: [3], color: '#e11d48', offset: [0, 0, 0] as const, isCap: false, isJoin: true },
  ];

  const minifigGroups = [
    { indices: [4] },
    { indices: [5] },
  ];

  it('colors all minifigures with standalone MINIFIG_PREVIEW_COLOR in beginning mode while keeping host explode offsets', () => {
    const out = resolveMinifigPreviewAssignments(minifigGroups, renderedGroups, boxes, 'beginning');
    expect(out).toHaveLength(2);
    expect(out[0]).toEqual({
      groupIndex: 0,
      hostGroupId: 'car1_0',
      color: MINIFIG_PREVIEW_COLOR,
      offset: [-100, 0, 0],
    });
    expect(out[1]).toEqual({
      groupIndex: 1,
      hostGroupId: 'car2_0',
      color: MINIFIG_PREVIEW_COLOR,
      offset: [100, 0, 0],
    });
  });

  it('matches each minifigure color to its non-cap host section in section_start and before_placement modes', () => {
    for (const mode of ['section_start', 'before_placement'] as const) {
      const out = resolveMinifigPreviewAssignments(minifigGroups, renderedGroups, boxes, mode);
      expect(out[0].hostGroupId).toBe('car1_0');
      expect(out[0].color).toBe('#2563eb');
      expect(out[0].offset).toEqual([-100, 0, 0]);
      expect(out[1].hostGroupId).toBe('car2_0');
      expect(out[1].color).toBe('#10b981');
      expect(out[1].offset).toEqual([100, 0, 0]);
    }
  });

  it('handles Single Continuous Build (empty renderedGroups): standalone color for beginning, singleBuildColor otherwise', () => {
    const atStart = resolveMinifigPreviewAssignments(minifigGroups, [], boxes, 'beginning', {
      singleBuildColor: '#2563eb',
    });
    expect(atStart.map((a) => a.color)).toEqual([MINIFIG_PREVIEW_COLOR, MINIFIG_PREVIEW_COLOR]);
    expect(atStart.map((a) => a.offset)).toEqual([[0, 0, 0], [0, 0, 0]]);

    const inline = resolveMinifigPreviewAssignments(minifigGroups, [], boxes, 'before_placement', {
      singleBuildColor: '#2563eb',
    });
    expect(inline.map((a) => a.color)).toEqual(['#2563eb', '#2563eb']);
  });

  it('skips 1-part freestanding props as hosts so nearby exterior minifigures match their multi-part section', () => {
    const sceneBoxes: WorldBox[] = [
      // 0, 1: Multi-part rear car body
      makeBox(40, 0, -40, 200, 40, 40),
      makeBox(40, 40, -40, 200, 120, 40),
      // 2: 1-part freestanding trash can right next to exterior minifigure
      makeBox(225, 0, -10, 245, 40, 10),
      // 3: Exterior minifigure standing next to the trash can & rear car
      makeBox(210, 0, -15, 224, 80, 15),
    ];
    const groups = [
      { id: 'rear_0', indices: [0, 1], color: '#10b981', offset: [100, 0, 0] as const, isCap: false, isJoin: false },
      { id: 'trash_0', indices: [2], color: '#06b6d4', offset: [140, 0, 20] as const, isCap: false, isJoin: false },
    ];
    const out = resolveMinifigPreviewAssignments([{ indices: [3] }], groups, sceneBoxes, 'section_start');
    expect(out[0].hostGroupId).toBe('rear_0');
    expect(out[0].color).toBe('#10b981');
  });
});

describe('applyMinifigPlacementToChapters with ownerSectionId', () => {
  it('places minifigures before nested sub-assemblies emitted at the start of their host section', () => {
    const chapters: PlacementChapterLike[] = [
      {
        id: 'ach_1',
        name: 'Minifigures',
        kind: 'minifigure',
        sectionId: 'sec_minifigs',
        steps: [makeMfStep('mf_s1', 'mf_1', 0, 'subsec_mod_1')],
      },
      {
        id: 'subch_nested',
        name: 'Sub-Assembly',
        kind: 'submodel',
        sectionId: 'subsec_nested_1',
        ownerSectionId: 'subsec_mod_1',
        steps: [makeBrickStep('n_s1')],
      },
      {
        id: 'subch_mod1',
        name: 'Section 1',
        kind: 'submodel',
        isSectionModule: true,
        sectionId: 'subsec_mod_1',
        steps: [makeBrickStep('m1_s1')],
      },
    ];

    const out = applyMinifigPlacementToChapters(chapters, 'section_start');
    expect(out.map((c) => c.id)).toEqual(['ach_minifigs_sec1', 'subch_nested', 'subch_mod1']);
  });
});

describe('modular_chapters per-section minifigure placement (modelParser integration)', () => {
  it('adds each section minifigure to the model immediately after its own section rather than deferring to later sections', async () => {
    const { createModelParser } = await import('../../runtime/modelParser');
    const { PARTS_CATALOG, normId, getPartIdFallbacks } = await import('../../runtime/catalog');

    const resolvePart = (pid: string) => {
      const k = normId(pid);
      if (PARTS_CATALOG[k]) return PARTS_CATALOG[k];
      for (const fb of getPartIdFallbacks(k)) {
        if (PARTS_CATALOG[fb]) return PARTS_CATALOG[fb];
      }
      return { name: k, sx: 1, sz: 1, h: 24, studs: true, shape: 'brick', cat: 'Brick' };
    };

    const state: { minifigPlacement?: string } = {};
    const mp = createModelParser({
      clearMinifigDiagramCaches: () => {},
      compileEmbeddedDat: () => null,
      compositePartDefs: new Map(),
      computePageFrameDimensions: () => ({ wIn: 11, hIn: 8.5 }),
      embeddedDatCompiled: new Map(),
      embeddedDatRaw: new Map(),
      embeddedDatTitles: new Map(),
      movedToAliases: new Map(),
      overviewThumbCache: { bumpEpoch: () => {}, clear: () => {} },
      pliThumbCache: new Map(),
      resolvePart,
      state,
      submodelThumbCache: new Map(),
      userLibRaw: new Map(),
    });

    // Two adjacent connected modular rooms (Left Room x=-80..0, Right Room x=0..80),
    // each with its own standing minifigure inside, plus a detachable tiled roof cap over Left Room.
    const ldr = [
      '0 Title: Two Modular Rooms',
      '0 Name: two-rooms.ldr',
      // Left Room (parts 0..3): floor plate + wall bricks
      '1 72 -40 0 0 1 0 0 0 1 0 0 0 1 3031.dat',
      '1 4 -60 -24 0 1 0 0 0 1 0 0 0 1 3001.dat',
      '1 4 -60 -48 0 1 0 0 0 1 0 0 0 1 3001.dat',
      '1 4 -60 -72 0 1 0 0 0 1 0 0 0 1 3001.dat',
      // Right Room (parts 4..7): floor plate touching Left Room at x=0 + wall bricks
      '1 72 40 0 0 1 0 0 0 1 0 0 0 1 3031.dat',
      '1 1 60 -24 0 1 0 0 0 1 0 0 0 1 3001.dat',
      '1 1 60 -48 0 1 0 0 0 1 0 0 0 1 3001.dat',
      '1 1 60 -72 0 1 0 0 0 1 0 0 0 1 3001.dat',
      // Left Room Roof Cap (parts 8..9): removable roof above Left Room
      '1 71 -40 -96 0 1 0 0 0 1 0 0 0 1 3031.dat',
      '1 71 -40 -104 0 1 0 0 0 1 0 0 0 1 3068b.dat',
      // Minifigure 1 inside Left Room (x = -30)
      '1 1 -30 -36 0 1 0 0 0 1 0 0 0 1 970c00.dat',
      '1 4 -30 -68 0 1 0 0 0 1 0 0 0 1 973c01.dat',
      '1 14 -30 -92 0 1 0 0 0 1 0 0 0 1 3626c.dat',
      // Minifigure 2 inside Right Room (x = 30)
      '1 2 30 -36 0 1 0 0 0 1 0 0 0 1 970c00.dat',
      '1 14 30 -68 0 1 0 0 0 1 0 0 0 1 973c01.dat',
      '1 14 30 -92 0 1 0 0 0 1 0 0 0 1 3626c.dat',
    ].join('\n');

    const parsed = mp.parseImportedModel(ldr, null, 'two-rooms.ldr');
    const subdivisionPlan = {
      id: 'prop_test_mod',
      strategy: 'structural_modules',
      outputMode: 'modular_chapters',
      title: 'Two Rooms',
      sections: [
        { id: 'sec_left', name: 'Left Room', role: 'module', partIndices: [0, 1, 2, 3] },
        { id: 'sec_right', name: 'Right Room', role: 'module', partIndices: [4, 5, 6, 7] },
        { id: 'sec_left_roof', name: 'Left Roof', role: 'module', isDetachableCap: true, partIndices: [8, 9] },
      ],
    };

    // Default (undefined -> section_start) must build & place mf_1 in Left Room BEFORE Right Room starts!
    const manual = mp.buildManualFromParsed(parsed, 'auto', subdivisionPlan);
    const events: string[] = [];
    for (const ch of manual.chapters || []) {
      if (ch.isSectionModule && !ch.isSectionContinuation) {
        events.push(`BUILD_SEC:${ch.name}`);
      }
      for (const st of ch.steps || []) {
        if (st.isMinifigBuildStep) events.push(`BUILD_MF:${st.minifigId}`);
        if (st.attachedSubmodel?.isSectionAttach) events.push(`ATTACH_SEC:${st.attachedSubmodel.name}`);
        if (st.attachedMinifig) events.push(`PLACE_MF:${st.attachedMinifig.id}`);
      }
    }

    const idxBuildMf1 = events.indexOf('BUILD_MF:mf_1');
    const idxBuildLeft = events.indexOf('BUILD_SEC:Left Room');
    const idxAttachLeft = events.indexOf('ATTACH_SEC:Left Room');
    const idxPlaceMf1 = events.indexOf('PLACE_MF:mf_1');
    const idxBuildMf2 = events.indexOf('BUILD_MF:mf_2');
    const idxBuildRight = events.indexOf('BUILD_SEC:Right Room');
    const idxAttachRight = events.indexOf('ATTACH_SEC:Right Room');
    const idxPlaceMf2 = events.indexOf('PLACE_MF:mf_2');
    const idxAttachRoof = events.indexOf('ATTACH_SEC:Left Roof');

    expect(idxBuildMf1).toBeGreaterThanOrEqual(0);
    expect(idxBuildMf1).toBeLessThan(idxBuildLeft);
    expect(idxBuildLeft).toBeLessThan(idxAttachLeft);
    // Crucial invariant: mf_1 is placed right after Left Room is attached, BEFORE Right Room or mf_2!
    expect(idxAttachLeft).toBeLessThan(idxPlaceMf1);
    expect(idxPlaceMf1).toBeLessThan(idxBuildMf2);
    expect(idxBuildMf2).toBeLessThan(idxBuildRight);
    expect(idxBuildRight).toBeLessThan(idxAttachRight);
    // Crucial invariant: mf_2 is placed right after Right Room is attached, BEFORE Left Roof snaps on!
    expect(idxAttachRight).toBeLessThan(idxPlaceMf2);
    expect(idxPlaceMf2).toBeLessThan(idxAttachRoof);
  });
});
