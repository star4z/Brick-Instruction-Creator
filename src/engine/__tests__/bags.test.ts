import { describe, expect, it } from 'vitest';
import {
  clearAllStepBagBreaks,
  computeManualBags,
  countStepBagBreaks,
  getStepBagBreakFeedbackMessage,
  getStepBagBreakTooltip,
  hasStepBagBreak,
  toggleStepBagBreakOverride,
  type BagChapterLike,
  type BagPartLike,
  type BagWorldBoxLike,
} from '../bags';
import { computeBuildRoadmapPages } from '../buildRoadmap';

interface TestPart extends BagPartLike {
  id: string;
  box: BagWorldBoxLike;
}

function makePart(
  id: string,
  min: [number, number, number],
  max: [number, number, number],
): TestPart {
  return {
    id,
    p: '3001.dat',
    c: 4,
    box: {
      min,
      max,
      center: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2],
    },
  };
}

const getBox = (p: TestPart) => p.box;

describe('Numbered Bags & Bag-Driven Build Roadmap', () => {
  it('toggles, counts, and clears per-step bagBreak overrides without disturbing other overrides', () => {
    const initial: Record<string, { pin?: boolean; bagBreak?: boolean; az?: number }> = {
      s1: { pin: true, az: 45 },
      s2: { az: 120 },
    };

    const on = toggleStepBagBreakOverride(initial, 's2');
    expect(on.bagBreak).toBe(true);
    expect(on.overrides.s2.bagBreak).toBe(true);
    expect(on.overrides.s2.az).toBe(120);
    expect(on.overrides.s1.pin).toBe(true);
    expect(initial.s2.bagBreak).toBeUndefined(); // immutable

    expect(hasStepBagBreak(on.overrides, 's2')).toBe(true);
    expect(
      hasStepBagBreak(on.overrides, 's2', {
        step: { id: 's2', num: 2 },
        minifigSeqSlice: { pageIdx: 1, pageCount: 2, start: 2, end: 4 },
      }),
    ).toBe(false);

    const chapters: BagChapterLike[] = [
      { id: 'c1', kind: 'main', steps: [{ id: 's1', num: 1 }, { id: 's2', num: 2 }] },
    ];
    expect(countStepBagBreaks(chapters, on.overrides)).toBe(1);

    const cleared = clearAllStepBagBreaks(on.overrides);
    expect(cleared.clearedCount).toBe(1);
    expect(cleared.overrides.s2.bagBreak).toBeUndefined();
    expect(cleared.overrides.s2.az).toBe(120);
    expect(cleared.overrides.s1.pin).toBe(true);

    const off = toggleStepBagBreakOverride(on.overrides, 's2');
    expect(off.bagBreak).toBe(false);
    expect(off.overrides.s2.bagBreak).toBeUndefined();
  });

  it('produces clear tooltips and toast feedback messages for bag markers', () => {
    expect(getStepBagBreakTooltip({ stepLabel: 'Step 4', isBagStart: false, slotIndex: 1 })).toContain('new page');
    expect(getStepBagBreakTooltip({ stepLabel: 'Step 4', isBagStart: true, bagNumber: 2, slotIndex: 0 })).toContain('Bag 2');
    expect(
      getStepBagBreakFeedbackMessage({
        stepLabel: 'Step 4',
        isBagStart: true,
        bagNumber: 2,
        movedToNewPage: true,
        targetPageNum: 5,
      }),
    ).toContain('Bag 2');
    expect(
      getStepBagBreakFeedbackMessage({
        stepLabel: 'Step 4',
        isBagStart: false,
        movedToNewPage: false,
      }),
    ).toContain('Removed bag start');
  });

  it('returns empty bags when no explicit bagBreak markers and no bag chapters exist', () => {
    const p1 = makePart('p1', [0, 0, 0], [40, 24, 40]);
    const chapters: BagChapterLike[] = [
      { id: 'main', kind: 'main', steps: [{ id: 's1', num: 1, parts: [p1] }] },
    ];
    const summary = computeManualBags(chapters, {}, getBox);
    expect(summary.bags).toHaveLength(0);
    expect(summary.bagStartByStepId.size).toBe(0);
  });

  it('implicitly creates Bag 1 when the first explicit bag marker is on a later step, and classifies addition vs self-contained submodel geometrically', () => {
    // Car chassis at x=0..80, y=0..24
    const carBase = makePart('car_base', [0, 0, 0], [80, 24, 40]);
    // Disconnected trailer at x=220..300, y=0..24 (gap = 140 LDU > 4 LDU)
    const trailerBase = makePart('trailer_base', [220, 0, 0], [300, 24, 40]);
    // Car roof sitting directly on top of car chassis at x=0..80, y=24..48 (gap = 0 LDU)
    const carRoof = makePart('car_roof', [0, 24, 0], [80, 48, 40]);
    // Tow hitch bridging car and trailer at x=80..220, y=0..16
    const towHitch = makePart('tow_hitch', [80, 0, 10], [220, 16, 30]);

    const chapters: BagChapterLike[] = [
      {
        id: 'main',
        kind: 'main',
        steps: [
          { id: 's1', num: 1, absNum: 1, parts: [carBase] },
          { id: 's2', num: 2, absNum: 2, parts: [trailerBase] },
          { id: 's3', num: 3, absNum: 3, parts: [carRoof] },
          { id: 's4', num: 4, absNum: 4, parts: [towHitch] },
        ],
      },
    ];

    // User marks Bag starts at s2, s3, s4 (leaving s1 unmarked -> implicit Bag 1)
    const overrides = {
      s2: { bagBreak: true },
      s3: { bagBreak: true },
      s4: { bagBreak: true },
    };

    const summary = computeManualBags(chapters, overrides, getBox);
    expect(summary.hasExplicitMarkers).toBe(true);
    expect(summary.bags).toHaveLength(4);

    // Bag 1: Car chassis (first bag -> self-contained)
    expect(summary.bags[0].bagNumber).toBe(1);
    expect(summary.bags[0].mode).toBe('submodel');
    expect(summary.bags[0].prevParts).toEqual([]);
    expect(summary.bags[0].newParts.map((p) => p.id)).toEqual(['car_base']);
    expect(summary.bags[0].resultParts.map((p) => p.id)).toEqual(['car_base']);

    // Bag 2: Trailer (disconnected from car -> self-contained submodel!)
    expect(summary.bags[1].bagNumber).toBe(2);
    expect(summary.bags[1].mode).toBe('submodel');
    expect(summary.bags[1].prevParts).toEqual([]);
    expect(summary.bags[1].newParts.map((p) => p.id)).toEqual(['trailer_base']);
    expect(summary.bags[1].resultParts.map((p) => p.id)).toEqual(['trailer_base']);

    // Bag 3: Car roof (touches car chassis, NOT trailer -> addition onto car ONLY!)
    expect(summary.bags[2].bagNumber).toBe(3);
    expect(summary.bags[2].mode).toBe('addition');
    expect(summary.bags[2].prevParts.map((p) => p.id)).toEqual(['car_base']);
    expect(summary.bags[2].newParts.map((p) => p.id)).toEqual(['car_roof']);
    expect(summary.bags[2].resultParts.map((p) => p.id)).toEqual(['car_base', 'car_roof']);

    // Bag 4: Tow hitch (touches BOTH car and trailer -> merges both assemblies!)
    expect(summary.bags[3].bagNumber).toBe(4);
    expect(summary.bags[3].mode).toBe('addition');
    expect(summary.bags[3].prevParts.map((p) => p.id)).toEqual(['trailer_base', 'car_base', 'car_roof']);
    expect(summary.bags[3].newParts.map((p) => p.id)).toEqual(['tow_hitch']);
    expect(summary.bags[3].resultParts.map((p) => p.id)).toEqual([
      'trailer_base',
      'car_base',
      'car_roof',
      'tow_hitch',
    ]);

    expect(summary.bagStartByStepId.get('s1')).toBe(1);
    expect(summary.bagStartByStepId.get('s2')).toBe(2);
    expect(summary.bagStartByStepId.get('s3')).toBe(3);
    expect(summary.bagStartByStepId.get('s4')).toBe(4);
  });

  it('keeps separate submodel chapters isolated as self-contained submodels even if local coordinates overlap origin', () => {
    const mainPart = makePart('main_1', [0, 0, 0], [40, 24, 40]);
    const subPart = makePart('sub_1', [0, 0, 0], [40, 24, 40]);

    const chapters: BagChapterLike[] = [
      { id: 'main', kind: 'main', steps: [{ id: 's1', num: 1, parts: [mainPart] }] },
      { id: 'sub_a', kind: 'submodel', steps: [{ id: 'sub_s1', num: 1, parts: [subPart] }] },
    ];

    const summary = computeManualBags(chapters, { sub_s1: { bagBreak: true } }, getBox);
    expect(summary.bags).toHaveLength(2);
    expect(summary.bags[1].mode).toBe('submodel');
    expect(summary.bags[1].prevParts).toEqual([]);
    expect(summary.bags[1].resultParts.map((p) => p.id)).toEqual(['sub_1']);
  });

  it('falls back to kind="bag" chapters when no explicit bagBreak markers exist', () => {
    const p1 = makePart('p1', [0, 0, 0], [40, 24, 40]);
    const p2 = makePart('p2', [0, 24, 0], [40, 48, 40]);
    const chapters: BagChapterLike[] = [
      { id: 'bag_1', kind: 'bag', sectionId: 'sec_1', name: 'Bag 1', steps: [{ id: 'b1_s1', num: 1, parts: [p1] }] },
      { id: 'bag_2', kind: 'bag', sectionId: 'sec_1', name: 'Bag 2', steps: [{ id: 'b2_s1', num: 2, parts: [p2] }] },
    ];

    const summary = computeManualBags(chapters, {}, getBox);
    expect(summary.hasExplicitMarkers).toBe(false);
    expect(summary.bags).toHaveLength(2);
    expect(summary.bags[0].mode).toBe('submodel');
    expect(summary.bags[1].mode).toBe('addition');
    expect(summary.bags[1].resultParts.map((p) => p.id)).toEqual(['p1', 'p2']);
  });

  it('paginates bag-driven roadmap pages starting from 1 bag', () => {
    expect(computeBuildRoadmapPages([], 6)).toEqual([]);
    const single = computeBuildRoadmapPages(
      [{ stageNumber: 1, bagNumber: 1, title: 'Bag 1', partCount: 12, stepStart: 1, stepEnd: 4 }],
      6,
    );
    expect(single).toHaveLength(1);
    expect(single[0].cols).toBe(1);
    expect(single[0].rows).toBe(1);
  });
});
