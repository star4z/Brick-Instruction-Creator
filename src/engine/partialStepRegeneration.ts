/**
 * Pure engine helpers for Partial / Subsection Step Regeneration:
 * - Detecting manually edited steps (structural edits + overrides + notes)
 * - Resolving edited-step conflict policies (stop_before_first, preserve_edited, overwrite)
 * - Computing effective contiguous regeneration spans
 * - Remapping Step Layout Groups after span step counts change
 * - Generating conditional destructive-action notices
 */

import {
  summarizeStepOverrides,
  type DestructiveNotice,
  type StepOverrideWithPartsLike,
} from './destructiveActions';
import {
  type StepLayoutGroup,
} from './pageLayout';
import { stepSetToRangeSpans, type StepRangeSpan } from './stepNumbering';

export type EditedStepPolicy = 'stop_before_first' | 'preserve_edited' | 'overwrite';

export interface PartialRegenStepLike {
  id: string;
  num?: number;
  manuallyEdited?: boolean;
  defaultPartOffsets?: Readonly<Record<string, any>> | null;
  parts?: ReadonlyArray<any>;
}

export interface EditedStepMatch {
  absNum: number;
  stepId: string;
  reasons: string[];
}

export interface SelectedStepEditAnalysis {
  selectedSpans: StepRangeSpan[];
  selectedCount: number;
  editedStepsInSelection: EditedStepMatch[];
  firstEditedAbsNum: number | null;
  hasStepsBeforeFirstEdit: boolean;
  hasStepsAfterAnyEdit: boolean;
  hasUneditedSteps: boolean;
  defaultPolicy: EditedStepPolicy;
}

export interface EditedStepPolicyOption {
  id: EditedStepPolicy;
  label: string;
  description: string;
}

export interface SpanStepCountChange {
  /** 1-based original start step (in pre-regeneration numbering). */
  origStart: number;
  /** 1-based original end step (in pre-regeneration numbering). */
  origEnd: number;
  /** Number of new steps that replaced [origStart..origEnd]. */
  newCount: number;
}

/**
 * Returns true if a step has been manually edited by the user (merged, split,
 * moved parts, custom callout, camera/nudge/break override, or step note).
 */
export function isStepManuallyEdited(
  step: PartialRegenStepLike | null | undefined,
  overrides?: Readonly<Record<string, StepOverrideWithPartsLike>> | null,
  stepInserts?: Readonly<Record<string, ReadonlyArray<unknown>>> | null,
): boolean {
  if (!step || !step.id) return false;
  if (step.manuallyEdited) return true;
  if (step.id.includes('_s_') || step.id.includes('_step_split_')) return true;
  const ins = stepInserts?.[step.id];
  const insLen = Array.isArray(ins) ? ins.length : 0;
  if (insLen > 0) return true;
  const ov = overrides?.[step.id];
  if (ov) {
    if ((ov as any).bagBreak) return true;
    const summary = summarizeStepOverrides(ov, insLen, false, step.defaultPartOffsets);
    if (summary.hasAny) return true;
  }
  return false;
}

/**
 * Returns human-readable edit reasons for a step (used in tooltips/notices).
 */
export function describeStepEditReasons(
  step: PartialRegenStepLike | null | undefined,
  overrides?: Readonly<Record<string, StepOverrideWithPartsLike>> | null,
  stepInserts?: Readonly<Record<string, ReadonlyArray<unknown>>> | null,
): string[] {
  if (!step || !step.id) return [];
  const reasons: string[] = [];
  if (step.manuallyEdited || step.id.includes('_s_') || step.id.includes('_step_split_')) {
    reasons.push('edited parts');
  }
  const ins = stepInserts?.[step.id];
  const insLen = Array.isArray(ins) ? ins.length : 0;
  const ov = overrides?.[step.id];
  const summary = summarizeStepOverrides(ov, insLen, false, step.defaultPartOffsets);
  for (const lbl of summary.labels) {
    if (!reasons.includes(lbl)) reasons.push(lbl);
  }
  if ((ov as any)?.bagBreak && !reasons.includes('bag start')) {
    reasons.push('bag start');
  }
  return reasons;
}

/**
 * Analyzes which selected steps have manual edits and determines which conflict
 * policies apply.
 * `allSteps` is 0-indexed where `allSteps[absNum - 1]` corresponds to 1-based step `absNum`.
 */
export function analyzeSelectedStepEdits(
  allSteps: ReadonlyArray<PartialRegenStepLike>,
  selectedSteps: ReadonlySet<number>,
  overrides?: Readonly<Record<string, StepOverrideWithPartsLike>> | null,
  stepInserts?: Readonly<Record<string, ReadonlyArray<unknown>>> | null,
): SelectedStepEditAnalysis {
  const maxStep = allSteps.length;
  const validSelected = new Set<number>();
  for (const n of selectedSteps) {
    if (typeof n === 'number' && Number.isFinite(n)) {
      const r = Math.round(n);
      if (r >= 1 && r <= maxStep) validSelected.add(r);
    }
  }

  const selectedSpans = stepSetToRangeSpans(validSelected, Math.max(1, maxStep));
  const sortedSelected = Array.from(validSelected).sort((a, b) => a - b);
  const editedStepsInSelection: EditedStepMatch[] = [];

  for (const absNum of sortedSelected) {
    const step = allSteps[absNum - 1];
    if (isStepManuallyEdited(step, overrides, stepInserts)) {
      editedStepsInSelection.push({
        absNum,
        stepId: step.id,
        reasons: describeStepEditReasons(step, overrides, stepInserts),
      });
    }
  }

  const firstEditedAbsNum = editedStepsInSelection.length > 0 ? editedStepsInSelection[0].absNum : null;
  const editedSet = new Set<number>(editedStepsInSelection.map((e) => e.absNum));
  const hasUneditedSteps = sortedSelected.some((n) => !editedSet.has(n));
  const hasStepsBeforeFirstEdit = firstEditedAbsNum !== null
    && sortedSelected.some((n) => n < firstEditedAbsNum);
  const hasStepsAfterAnyEdit = firstEditedAbsNum !== null
    && sortedSelected.some((n) => n > firstEditedAbsNum && !editedSet.has(n));

  let defaultPolicy: EditedStepPolicy = 'overwrite';
  if (editedStepsInSelection.length > 0) {
    if (hasStepsBeforeFirstEdit) {
      defaultPolicy = 'stop_before_first';
    } else if (hasStepsAfterAnyEdit) {
      defaultPolicy = 'preserve_edited';
    } else {
      defaultPolicy = 'overwrite';
    }
  }

  return {
    selectedSpans,
    selectedCount: validSelected.size,
    editedStepsInSelection,
    firstEditedAbsNum,
    hasStepsBeforeFirstEdit,
    hasStepsAfterAnyEdit,
    hasUneditedSteps,
    defaultPolicy,
  };
}

/**
 * Returns the UI policy options applicable for the current selection analysis.
 * Returns an empty array when there are no edited steps in the selection or
 * when every selected step is edited (so only Overwrite is possible).
 */
export function computeEditedStepPolicyOptions(
  analysis: SelectedStepEditAnalysis,
): EditedStepPolicyOption[] {
  if (analysis.editedStepsInSelection.length === 0 || !analysis.hasUneditedSteps) {
    return [];
  }
  const opts: EditedStepPolicyOption[] = [];
  if (analysis.hasStepsBeforeFirstEdit && analysis.firstEditedAbsNum !== null) {
    opts.push({
      id: 'stop_before_first',
      label: `Stop before #${analysis.firstEditedAbsNum}`,
      description: `Only regenerate steps before edited Step #${analysis.firstEditedAbsNum}, leaving Step #${analysis.firstEditedAbsNum} and everything after untouched.`,
    });
  }
  if (analysis.hasStepsAfterAnyEdit) {
    opts.push({
      id: 'preserve_edited',
      label: 'Keep Edited',
      description: 'Keep edited steps intact and regenerate only the unedited steps around them.',
    });
  }
  opts.push({
    id: 'overwrite',
    label: 'Overwrite',
    description: 'Regenerate all selected steps, replacing any manual edits inside the selection.',
  });
  return opts;
}

/**
 * Resolves the effective set of 1-based step numbers and contiguous spans to
 * regenerate after applying `policy`.
 */
export function resolveEffectiveRegenerationSpans(
  allSteps: ReadonlyArray<PartialRegenStepLike>,
  selectedSteps: ReadonlySet<number>,
  policy: EditedStepPolicy,
  overrides?: Readonly<Record<string, StepOverrideWithPartsLike>> | null,
  stepInserts?: Readonly<Record<string, ReadonlyArray<unknown>>> | null,
): {
  effectiveSteps: Set<number>;
  effectiveSpans: StepRangeSpan[];
  preservedEditedSteps: EditedStepMatch[];
  overwrittenEditedSteps: EditedStepMatch[];
} {
  const analysis = analyzeSelectedStepEdits(allSteps, selectedSteps, overrides, stepInserts);
  const maxStep = Math.max(1, allSteps.length);
  const editedSet = new Set<number>(analysis.editedStepsInSelection.map((e) => e.absNum));
  const effectiveSteps = new Set<number>();

  for (const n of selectedSteps) {
    if (typeof n !== 'number' || !Number.isFinite(n)) continue;
    const r = Math.round(n);
    if (r < 1 || r > allSteps.length) continue;

    if (policy === 'stop_before_first' && analysis.firstEditedAbsNum !== null) {
      if (r < analysis.firstEditedAbsNum) effectiveSteps.add(r);
    } else if (policy === 'preserve_edited') {
      if (!editedSet.has(r)) effectiveSteps.add(r);
    } else {
      effectiveSteps.add(r);
    }
  }

  const effectiveSpans = stepSetToRangeSpans(effectiveSteps, maxStep);
  const overwrittenEditedSteps = analysis.editedStepsInSelection.filter((e) => effectiveSteps.has(e.absNum));
  const preservedEditedSteps = analysis.editedStepsInSelection.filter((e) => !effectiveSteps.has(e.absNum));

  return {
    effectiveSteps,
    effectiveSpans,
    preservedEditedSteps,
    overwrittenEditedSteps,
  };
}

/**
 * Builds an inline destructive-action notice for partial regeneration.
 * Only warns when edited steps inside the selection will actually be overwritten.
 */
export function getPartialRegenDestructiveNotice(input: {
  overwrittenEditedSteps: ReadonlyArray<EditedStepMatch>;
  isKeepStepsAction?: boolean;
}): DestructiveNotice | null {
  const count = input.overwrittenEditedSteps.length;
  if (count === 0) return null;
  const nums = input.overwrittenEditedSteps.slice(0, 3).map((e) => `#${e.absNum}`);
  const listStr = count <= 3
    ? nums.join(', ')
    : `${nums.join(', ')} and ${count - 3} more`;
  const verb = input.isKeepStepsAction ? 'Applying existing file steps' : 'Regenerating';
  return {
    tone: 'neutral',
    message: `${verb} will overwrite manual edits on ${count === 1 ? `Step ${listStr}` : `${count} steps (${listStr})`}. You can undo this afterwards.`,
    undoable: true,
  };
}

/**
 * Remaps Step Layout Group absolute step ranges after one or more spans changed
 * step counts during partial regeneration.
 *
 * `spanChanges` must be sorted ascending by `origStart` and non-overlapping.
 */
export function remapLayoutGroupsAfterPartialRegen(
  layoutGroups: ReadonlyArray<StepLayoutGroup>,
  spanChanges: ReadonlyArray<SpanStepCountChange>,
): StepLayoutGroup[] {
  if (!Array.isArray(layoutGroups) || layoutGroups.length === 0) return [];
  if (!Array.isArray(spanChanges) || spanChanges.length === 0) {
    return layoutGroups.map((g) => ({ ...g }));
  }

  const sorted = [...spanChanges].sort((a, b) => a.origStart - b.origStart);

  const mapStep = (origStep: number, isEnd: boolean): number => {
    let shift = 0;
    for (const ch of sorted) {
      const oldCount = ch.origEnd - ch.origStart + 1;
      const delta = ch.newCount - oldCount;
      if (origStep > ch.origEnd) {
        shift += delta;
      } else if (origStep >= ch.origStart && origStep <= ch.origEnd) {
        // Endpoint fell inside a regenerated span: clamp to new span bounds
        const newStart = ch.origStart + shift;
        const newEnd = Math.max(newStart, newStart + ch.newCount - 1);
        return isEnd ? newEnd : newStart;
      } else {
        break;
      }
    }
    return Math.max(1, origStep + shift);
  };

  return layoutGroups.map((g) => {
    const rawRanges: StepRangeSpan[] = Array.isArray(g.stepRanges) && g.stepRanges.length > 0
      ? g.stepRanges
      : [{ start: g.startStepNum, end: g.endStepNum }];
    const nextRanges = rawRanges.map((r) => {
      const s = mapStep(r.start, false);
      const e = Math.max(s, mapStep(r.end, true));
      return { start: s, end: e };
    });
    return {
      ...g,
      startStepNum: nextRanges[0].start,
      endStepNum: nextRanges[nextRanges.length - 1].end,
      stepRanges: nextRanges,
    };
  });
}

export interface ChapterSpaceLike {
  id?: string;
  kind?: string;
  sectionId?: string;
}

/**
 * Returns the coordinate-space key for a chapter:
 * - Submodel chapters (`kind === 'submodel'`) live in their own canonical local
 *   coordinate frame (`sub:<sectionId || id>`).
 * - All main/module/bag/join chapters live in world space (`'world'`).
 */
export function getStepCoordinateSpaceKey(ch: ChapterSpaceLike | null | undefined): string {
  if (ch?.kind === 'submodel') {
    return `sub:${ch.sectionId || ch.id || 'submodel'}`;
  }
  return 'world';
}

/**
 * Partitions 1-based inclusive spans so that no span ever crosses between a
 * `submodel` chapter (canonical local coordinates) and a `world` chapter
 * (`main`/`module`/`bag`), or between two distinct submodels.
 *
 * This guarantees:
 * 1. Local submodel parts are never mixed with world-space parts.
 * 2. Main/world chapters are never absorbed into a `kind: 'submodel'` chapter
 *    (which would hide all parts from Parts List & Build Complete).
 */
export function partitionSpansByCoordinateSpace(
  spans: ReadonlyArray<StepRangeSpan>,
  stepSpaceKeys: ReadonlyArray<string>,
): Array<StepRangeSpan & { spaceKey: string }> {
  const maxStep = stepSpaceKeys.length;
  const out: Array<StepRangeSpan & { spaceKey: string }> = [];
  const sorted = [...spans]
    .filter((sp) => sp.start >= 1 && sp.end >= sp.start && sp.start <= maxStep)
    .map((sp) => ({ start: sp.start, end: Math.min(maxStep, sp.end) }))
    .sort((a, b) => a.start - b.start);

  for (const sp of sorted) {
    let curStart = sp.start;
    let curKey = stepSpaceKeys[sp.start - 1] || 'world';
    for (let a = sp.start + 1; a <= sp.end; a++) {
      const k = stepSpaceKeys[a - 1] || 'world';
      if (k !== curKey) {
        out.push({ start: curStart, end: a - 1, spaceKey: curKey });
        curStart = a;
        curKey = k;
      }
    }
    out.push({ start: curStart, end: sp.end, spaceKey: curKey });
  }
  return out;
}

