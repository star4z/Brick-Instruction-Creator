import { describe, expect, it } from 'vitest';
import {
  analyzeSelectedStepEdits,
  computeEditedStepPolicyOptions,
  describeStepEditReasons,
  getPartialRegenDestructiveNotice,
  getStepCoordinateSpaceKey,
  isStepManuallyEdited,
  partitionSpansByCoordinateSpace,
  remapLayoutGroupsAfterPartialRegen,
  resolveEffectiveRegenerationSpans,
  type PartialRegenStepLike,
} from '../partialStepRegeneration';
import type { StepLayoutGroup } from '../pageLayout';

function makeSteps(count: number, editedNums: number[] = []): PartialRegenStepLike[] {
  const editedSet = new Set(editedNums);
  return Array.from({ length: count }, (_, idx) => ({
    id: `s_${idx + 1}`,
    num: idx + 1,
    manuallyEdited: editedSet.has(idx + 1) ? true : undefined,
  }));
}

describe('partialStepRegeneration', () => {
  it('detects manually edited steps from structural flag, split IDs, overrides, bag breaks, and notes', () => {
    expect(isStepManuallyEdited({ id: 's_1' })).toBe(false);
    expect(isStepManuallyEdited({ id: 's_2', manuallyEdited: true })).toBe(true);
    expect(isStepManuallyEdited({ id: 's_3_s_abc' })).toBe(true);
    expect(isStepManuallyEdited({ id: 's_4' }, { s_4: { az: 45 } })).toBe(true);
    expect(isStepManuallyEdited({ id: 's_5' }, { s_5: { pin: true } })).toBe(true);
    expect(isStepManuallyEdited({ id: 's_6' }, { s_6: { bagBreak: true } as any })).toBe(true);
    expect(isStepManuallyEdited({ id: 's_7' }, {}, { s_7: [{ id: 'n1', text: 'Note' }] })).toBe(true);

    const reasons = describeStepEditReasons(
      { id: 's_8', manuallyEdited: true },
      { s_8: { pin: true, az: 30 } },
      { s_8: [{ id: 'n1' }] },
    );
    expect(reasons).toContain('edited parts');
    expect(reasons).toContain('page break');
    expect(reasons).toContain('custom camera');
  });

  it('analyzes edited steps inside a selected range and defaults to stop_before_first when unedited steps precede the edit', () => {
    // User merged step 4 & 5, then selects new step 5..60; step 45 was edited 30 pages later
    const steps = makeSteps(60, [4, 45]);
    const selected = new Set<number>();
    for (let i = 5; i <= 60; i++) selected.add(i);

    const analysis = analyzeSelectedStepEdits(steps, selected);
    expect(analysis.selectedCount).toBe(56);
    expect(analysis.editedStepsInSelection.map((e) => e.absNum)).toEqual([45]);
    expect(analysis.firstEditedAbsNum).toBe(45);
    expect(analysis.hasStepsBeforeFirstEdit).toBe(true);
    expect(analysis.hasStepsAfterAnyEdit).toBe(true);
    expect(analysis.defaultPolicy).toBe('stop_before_first');

    const opts = computeEditedStepPolicyOptions(analysis);
    expect(opts.map((o) => o.id)).toEqual(['stop_before_first', 'preserve_edited', 'overwrite']);
    expect(opts[0].label).toBe('Stop before #45');
  });

  it('resolves effective spans for stop_before_first, preserve_edited, and overwrite policies', () => {
    const steps = makeSteps(60, [4, 45]);
    const selected = new Set<number>();
    for (let i = 5; i <= 60; i++) selected.add(i);

    const stopRes = resolveEffectiveRegenerationSpans(steps, selected, 'stop_before_first');
    expect(stopRes.effectiveSpans).toEqual([{ start: 5, end: 44 }]);
    expect(stopRes.overwrittenEditedSteps).toHaveLength(0);
    expect(stopRes.preservedEditedSteps.map((e) => e.absNum)).toEqual([45]);

    const keepRes = resolveEffectiveRegenerationSpans(steps, selected, 'preserve_edited');
    expect(keepRes.effectiveSpans).toEqual([
      { start: 5, end: 44 },
      { start: 46, end: 60 },
    ]);
    expect(keepRes.overwrittenEditedSteps).toHaveLength(0);
    expect(keepRes.preservedEditedSteps.map((e) => e.absNum)).toEqual([45]);

    const overwriteRes = resolveEffectiveRegenerationSpans(steps, selected, 'overwrite');
    expect(overwriteRes.effectiveSpans).toEqual([{ start: 5, end: 60 }]);
    expect(overwriteRes.overwrittenEditedSteps.map((e) => e.absNum)).toEqual([45]);
    expect(overwriteRes.preservedEditedSteps).toHaveLength(0);
  });

  it('handles multiple edited steps and selections starting on an edited step', () => {
    const steps = makeSteps(20, [5, 12]);
    const selected = new Set<number>([5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
    const analysis = analyzeSelectedStepEdits(steps, selected);
    expect(analysis.hasStepsBeforeFirstEdit).toBe(false);
    expect(analysis.hasStepsAfterAnyEdit).toBe(true);
    expect(analysis.defaultPolicy).toBe('preserve_edited');

    const opts = computeEditedStepPolicyOptions(analysis);
    expect(opts.map((o) => o.id)).toEqual(['preserve_edited', 'overwrite']);

    const keepRes = resolveEffectiveRegenerationSpans(steps, selected, 'preserve_edited');
    expect(keepRes.effectiveSpans).toEqual([
      { start: 6, end: 11 },
      { start: 13, end: 14 },
    ]);
  });

  it('returns no policy choices when every selected step is edited, and emits a destructive notice', () => {
    const steps = makeSteps(10, [4, 5]);
    const selected = new Set<number>([4, 5]);
    const analysis = analyzeSelectedStepEdits(steps, selected);
    expect(analysis.hasUneditedSteps).toBe(false);
    expect(analysis.defaultPolicy).toBe('overwrite');
    expect(computeEditedStepPolicyOptions(analysis)).toEqual([]);

    const resolved = resolveEffectiveRegenerationSpans(steps, selected, 'overwrite');
    const notice = getPartialRegenDestructiveNotice({
      overwrittenEditedSteps: resolved.overwrittenEditedSteps,
    });
    expect(notice).not.toBeNull();
    expect(notice?.tone).toBe('neutral');
    expect(notice?.message).toContain('#4');
    expect(notice?.message).toContain('#5');
  });

  it('remaps Step Layout Group ranges after partial regeneration changes step counts', () => {
    const groups: StepLayoutGroup[] = [
      { id: 'g1', name: 'Early', startStepNum: 1, endStepNum: 3, stepRanges: [{ start: 1, end: 3 }], layout: { mode: 'grid', cols: 2, rows: 1 } as any },
      { id: 'g2', name: 'Late', startStepNum: 15, endStepNum: 20, stepRanges: [{ start: 15, end: 20 }], layout: { mode: 'grid', cols: 2, rows: 2 } as any },
    ];
    // Span 5..10 (6 steps) became 4 steps (delta = -2)
    const remapped = remapLayoutGroupsAfterPartialRegen(groups, [
      { origStart: 5, origEnd: 10, newCount: 4 },
    ]);
    expect(remapped[0].startStepNum).toBe(1);
    expect(remapped[0].endStepNum).toBe(3);
    expect(remapped[1].startStepNum).toBe(13);
    expect(remapped[1].endStepNum).toBe(18);
    expect(remapped[1].stepRanges).toEqual([{ start: 13, end: 18 }]);
  });

  it('partitions spans at submodel vs world chapter boundaries so main chapters are never absorbed into submodel chapters', () => {
    const subKey = getStepCoordinateSpaceKey({ id: 'sub1', kind: 'submodel', sectionId: 'sec_halves' });
    const worldKey = getStepCoordinateSpaceKey({ id: 'main1', kind: 'main' });
    expect(subKey).toBe('sub:sec_halves');
    expect(worldKey).toBe('world');

    // Steps 1..4 in submodel chapter, steps 5..8 in main/world chapter
    const spaceKeys = [subKey, subKey, subKey, subKey, worldKey, worldKey, worldKey, worldKey];
    const partitioned = partitionSpansByCoordinateSpace([{ start: 2, end: 8 }], spaceKeys);
    expect(partitioned).toEqual([
      { start: 2, end: 4, spaceKey: 'sub:sec_halves' },
      { start: 5, end: 8, spaceKey: 'world' },
    ]);
  });
});
