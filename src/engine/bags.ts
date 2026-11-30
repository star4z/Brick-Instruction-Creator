import { isStepBreakContinuationSlice, type RuntimePageSlotLike } from './pageBreaks';

export interface BagOverrideLike {
  bagBreak?: boolean;
  pin?: boolean;
  [key: string]: unknown;
}

export interface BagWorldBoxLike {
  min: readonly [number, number, number];
  max: readonly [number, number, number];
  center?: readonly [number, number, number];
}

export interface BagPartLike {
  id?: string;
  p?: string;
  c?: number;
  [key: string]: unknown;
}

export interface BagStepLike {
  id: string;
  num: number;
  absNum?: number;
  parts?: ReadonlyArray<BagPartLike>;
  isStandaloneFigure?: boolean;
  isMinifigBuildStep?: boolean;
  isMinifigPoseStep?: boolean;
  placedInMain?: boolean;
  isHingePoseStep?: boolean;
  hingePose?: {
    partIds?: ReadonlyArray<string>;
    posedParts?: ReadonlyArray<BagPartLike>;
  } | null;
}

export interface BagChapterLike {
  id: string;
  kind?: string;
  name?: string;
  sectionId?: string;
  steps: ReadonlyArray<BagStepLike>;
}

export type BagResultMode = 'submodel' | 'addition';

export interface ComputedManualBag<TPart extends BagPartLike = BagPartLike> {
  /** 1-based bag number (`1, 2, ..., N`). */
  bagNumber: number;
  /** Human-readable bag label (e.g. `Bag 1`). */
  title: string;
  /** ID of the first step in this bag. */
  startStepId: string;
  /** ID of the last step in this bag. */
  endStepId: string;
  /** 1-based absolute step number of the first step in this bag. */
  stepStart: number;
  /** 1-based absolute step number of the last step in this bag. */
  stepEnd: number;
  /** Number of pieces added/built inside this bag. */
  partCount: number;
  /**
   * Whether this bag builds a self-contained submodel (`'submodel'`) or adds
   * parts onto an existing previously-built model (`'addition'`).
   */
  mode: BagResultMode;
  /**
   * Existing model parts from earlier bag(s) that this bag builds onto.
   * Always empty (`[]`) when `mode === 'submodel'`.
   */
  prevParts: TPart[];
  /** New parts built during this bag (rendered in the bag's primary scope). */
  newParts: TPart[];
  /** Complete result parts for this bag (`[...prevParts, ...newParts]`). */
  resultParts: TPart[];
}

export interface ManualBagsSummary<TPart extends BagPartLike = BagPartLike> {
  bags: ComputedManualBag<TPart>[];
  /** Maps the first step ID of each bag to its 1-based bag number. */
  bagStartByStepId: Map<string, number>;
  /** Maps every step ID in the manual to its 1-based bag number (when bags are active). */
  bagByStepId: Map<string, number>;
  /** True when bags come from explicit user `bagBreak` step markers rather than legacy bag chapters. */
  hasExplicitMarkers: boolean;
}

/**
 * Returns true when the given step (and optional page slot) has an explicit
 * bag-start marker (`bagBreak`) enabled. Continuation slices of a sequential
 * minifigure step never report a duplicate marker.
 */
export function hasStepBagBreak(
  overrides: Record<string, BagOverrideLike> | null | undefined,
  stepId: string | null | undefined,
  slot?: RuntimePageSlotLike | null,
): boolean {
  if (!stepId || !overrides) return false;
  if (isStepBreakContinuationSlice(slot)) return false;
  return Boolean(overrides[stepId]?.bagBreak);
}

/**
 * Counts unique live steps across all chapters that currently have an explicit
 * bag-start marker (`bagBreak`) enabled.
 */
export function countStepBagBreaks(
  chapters: ReadonlyArray<BagChapterLike> | null | undefined,
  overrides: Record<string, BagOverrideLike> | null | undefined,
): number {
  if (!chapters || !overrides) return 0;
  const markedIds = new Set<string>();
  for (const ch of chapters) {
    for (const step of ch.steps || []) {
      if (overrides[step.id]?.bagBreak) {
        markedIds.add(step.id);
      }
    }
  }
  return markedIds.size;
}

/**
 * Immutably toggles the per-step `bagBreak` override for `stepId` while preserving
 * all other overrides on that step and all other steps.
 */
export function toggleStepBagBreakOverride<T extends BagOverrideLike>(
  overrides: Record<string, T>,
  stepId: string,
): { overrides: Record<string, T>; bagBreak: boolean } {
  const prev = overrides[stepId] || ({} as T);
  const nextBagBreak = !Boolean(prev.bagBreak);
  const nextEntry = { ...prev } as T;
  if (nextBagBreak) {
    nextEntry.bagBreak = true;
  } else {
    delete nextEntry.bagBreak;
  }
  return {
    overrides: {
      ...overrides,
      [stepId]: nextEntry,
    },
    bagBreak: nextBagBreak,
  };
}

/**
 * Immutably removes all per-step `bagBreak` markers while preserving every other
 * override (page breaks, camera angles, PLI offsets, part offsets, etc.).
 */
export function clearAllStepBagBreaks<T extends BagOverrideLike>(
  overrides: Record<string, T>,
): { overrides: Record<string, T>; clearedCount: number } {
  let clearedCount = 0;
  const next: Record<string, T> = { ...overrides };
  for (const sid of Object.keys(overrides)) {
    if (overrides[sid]?.bagBreak) {
      const nextEntry = { ...overrides[sid] } as T;
      delete nextEntry.bagBreak;
      next[sid] = nextEntry;
      clearedCount += 1;
    }
  }
  return { overrides: next, clearedCount };
}

/**
 * Builds a concise tooltip explaining what toggling a step's bag marker will do.
 */
export function getStepBagBreakTooltip(opts: {
  stepLabel: string;
  isBagStart: boolean;
  bagNumber?: number | null;
  slotIndex: number;
}): string {
  const { stepLabel, isBagStart, bagNumber, slotIndex } = opts;
  if (isBagStart) {
    const bagSuffix = bagNumber ? ` (Bag ${bagNumber})` : '';
    return `Remove bag start${bagSuffix} before ${stepLabel}`;
  }
  if (slotIndex > 0) {
    return `Start a new numbered bag at ${stepLabel} (begins on a new page)`;
  }
  return `Start a new numbered bag at ${stepLabel}`;
}

/**
 * Builds a clear toast notification after toggling a step's bag marker.
 */
export function getStepBagBreakFeedbackMessage(opts: {
  stepLabel: string;
  isBagStart: boolean;
  bagNumber?: number | null;
  movedToNewPage: boolean;
  targetPageNum?: number | null;
}): string {
  const { stepLabel, isBagStart, bagNumber, movedToNewPage, targetPageNum } = opts;
  if (!isBagStart) {
    return `Removed bag start before ${stepLabel}.`;
  }
  const bagLabel = bagNumber ? `Bag ${bagNumber}` : 'New bag';
  if (movedToNewPage && targetPageNum != null) {
    return `Marked ${bagLabel} — ${stepLabel} now starts Page ${targetPageNum}.`;
  }
  return `Marked ${bagLabel} starting at ${stepLabel}.`;
}

function boxesTouchWithinTolerance(
  a: BagWorldBoxLike,
  b: BagWorldBoxLike,
  tol: number,
): boolean {
  return (
    a.min[0] <= b.max[0] + tol &&
    a.max[0] >= b.min[0] - tol &&
    a.min[1] <= b.max[1] + tol &&
    a.max[1] >= b.min[1] - tol &&
    a.min[2] <= b.max[2] + tol &&
    a.max[2] >= b.min[2] - tol
  );
}

function getStepScopeKey(ch: BagChapterLike, step: BagStepLike): string {
  const sec = ch.sectionId || ch.id;
  if (ch.kind === 'submodel') return `submodel:${sec}`;
  if (step.isStandaloneFigure && !step.placedInMain) return `minifigure:${step.id}`;
  return `main:${sec}`;
}

interface FlatStepRef {
  ch: BagChapterLike;
  step: BagStepLike;
  absNum: number;
}

interface ComponentRecord<TPart extends BagPartLike> {
  parts: TPart[];
  boxes: BagWorldBoxLike[];
}

/**
 * Computes the manual's numbered bags and each bag's rendered result from
 * per-step `bagBreak` markers (falling back to `ch.kind === 'bag'` chapters
 * when no explicit markers are present).
 *
 * For each bag, physical/geometric connectivity (world AABB contact within
 * `contactToleranceLdu`) within the bag's coordinate scope determines whether:
 * - The bag **adds to an existing model** (`mode: 'addition'`): `prevParts`
 *   contains the touched earlier assembly component(s), `newParts` contains
 *   this bag's parts, and `resultParts` is their union.
 * - The bag is a **self-contained submodel** (`mode: 'submodel'`): `prevParts`
 *   is empty and `resultParts` contains only this bag's own parts.
 */
export function computeManualBags<TPart extends BagPartLike = BagPartLike>(
  chapters: ReadonlyArray<BagChapterLike> | null | undefined,
  overrides: Record<string, BagOverrideLike> | null | undefined,
  computePartBox: (part: TPart) => BagWorldBoxLike,
  opts?: { contactToleranceLdu?: number },
): ManualBagsSummary<TPart> {
  const bagStartByStepId = new Map<string, number>();
  const bagByStepId = new Map<string, number>();
  const empty: ManualBagsSummary<TPart> = {
    bags: [],
    bagStartByStepId,
    bagByStepId,
    hasExplicitMarkers: false,
  };
  if (!chapters || chapters.length === 0) return empty;

  const flat: FlatStepRef[] = [];
  let runningAbs = 0;
  for (const ch of chapters) {
    for (const step of ch.steps || []) {
      runningAbs += 1;
      flat.push({
        ch,
        step,
        absNum: typeof step.absNum === 'number' && step.absNum > 0 ? step.absNum : runningAbs,
      });
    }
  }
  if (flat.length === 0) return empty;

  // 1. Determine bag boundary indices into `flat`
  const explicitIndices: number[] = [];
  if (overrides) {
    for (let i = 0; i < flat.length; i++) {
      if (overrides[flat[i].step.id]?.bagBreak) {
        explicitIndices.push(i);
      }
    }
  }

  let startIndices: number[] = [];
  const hasExplicitMarkers = explicitIndices.length > 0;
  if (hasExplicitMarkers) {
    startIndices = explicitIndices[0] === 0 ? explicitIndices : [0, ...explicitIndices];
  } else {
    // Fallback: if the model was subdivided into `kind === 'bag'` chapters, use those boundaries.
    const bagChapterStarts: number[] = [];
    let cursor = 0;
    for (const ch of chapters) {
      const len = (ch.steps || []).length;
      if (len > 0 && ch.kind === 'bag') {
        bagChapterStarts.push(cursor);
      }
      cursor += len;
    }
    if (bagChapterStarts.length > 0) {
      startIndices = bagChapterStarts[0] === 0 ? bagChapterStarts : [0, ...bagChapterStarts];
    }
  }

  if (startIndices.length === 0) return empty;

  const tol = Number.isFinite(opts?.contactToleranceLdu) ? Math.max(0, opts!.contactToleranceLdu!) : 4;
  const scopeComponents = new Map<string, ComponentRecord<TPart>[]>();
  const bags: ComputedManualBag<TPart>[] = [];

  for (let bIdx = 0; bIdx < startIndices.length; bIdx++) {
    const startIdx = startIndices[bIdx];
    const endIdx = bIdx + 1 < startIndices.length ? startIndices[bIdx + 1] - 1 : flat.length - 1;
    const slice = flat.slice(startIdx, endIdx + 1);
    if (slice.length === 0) continue;

    const bagNumber = bags.length + 1;
    const firstRef = slice[0];
    const lastRef = slice[slice.length - 1];

    bagStartByStepId.set(firstRef.step.id, bagNumber);
    for (const ref of slice) {
      bagByStepId.set(ref.step.id, bagNumber);
    }

    // Collect hinge pose replacements applied during this bag
    const posedById = new Map<string, TPart>();
    for (const { step } of slice) {
      if (step.isHingePoseStep && Array.isArray(step.hingePose?.posedParts)) {
        for (const pp of step.hingePose.posedParts) {
          if (pp && typeof pp.id === 'string') {
            posedById.set(pp.id, pp as TPart);
          }
        }
      }
    }

    // Determine primary coordinate scope for this bag:
    // Prefer `main:*` if the bag has main-model build steps; else `submodel:*`; else standalone minifigure.
    const mainScopes = new Map<string, number>();
    const subScopes = new Map<string, number>();
    let hasMainBuild = false;
    let hasSubBuild = false;

    for (const { ch, step } of slice) {
      if (step.isMinifigPoseStep || step.isHingePoseStep) continue;
      const parts = step.parts || [];
      if (parts.length === 0) continue;
      if (step.isMinifigBuildStep && step.placedInMain) continue;
      const scope = getStepScopeKey(ch, step);
      if (scope.startsWith('main:')) {
        hasMainBuild = true;
        mainScopes.set(scope, (mainScopes.get(scope) || 0) + parts.length);
      } else if (scope.startsWith('submodel:')) {
        hasSubBuild = true;
        subScopes.set(scope, (subScopes.get(scope) || 0) + parts.length);
      }
    }

    let primaryScope: string | null = null;
    if (hasMainBuild) {
      let bestCount = -1;
      for (const [scope, count] of mainScopes.entries()) {
        if (count > bestCount) {
          bestCount = count;
          primaryScope = scope;
        }
      }
    } else if (hasSubBuild) {
      let bestCount = -1;
      for (const [scope, count] of subScopes.entries()) {
        if (count > bestCount) {
          bestCount = count;
          primaryScope = scope;
        }
      }
    }

    // Gather all built parts in this bag (for piece count) and parts in primaryScope (for 3D result)
    let totalBagPartCount = 0;
    const bagNewParts: TPart[] = [];
    const fallbackParts: TPart[] = [];

    for (const { ch, step } of slice) {
      if (step.isMinifigPoseStep || step.isHingePoseStep) continue;
      const rawParts = (step.parts || []) as TPart[];
      if (rawParts.length === 0) continue;
      if (step.isMinifigBuildStep && step.placedInMain) continue;

      const resolvedParts = posedById.size > 0
        ? rawParts.map((p) => (p.id && posedById.get(p.id)) || p)
        : rawParts;

      totalBagPartCount += resolvedParts.length;
      const scope = getStepScopeKey(ch, step);
      if (primaryScope) {
        if (scope === primaryScope) {
          bagNewParts.push(...resolvedParts);
        }
      } else {
        fallbackParts.push(...resolvedParts);
      }
    }

    // Apply any hinge pose replacements to previously recorded components
    if (posedById.size > 0) {
      for (const comps of scopeComponents.values()) {
        for (const comp of comps) {
          let updated = false;
          for (let pi = 0; pi < comp.parts.length; pi++) {
            const pid = comp.parts[pi]?.id;
            if (pid && posedById.has(pid)) {
              const repl = posedById.get(pid)!;
              comp.parts[pi] = repl;
              comp.boxes[pi] = computePartBox(repl);
              updated = true;
            }
          }
          void updated;
        }
      }
    }

    // Handle standalone minifigure-only bag (no primaryScope)
    if (!primaryScope) {
      let resultParts = fallbackParts;
      let prevParts: TPart[] = [];
      let mode: BagResultMode = 'submodel';

      // Edge case: a bag containing only a hinge pose step (no new parts)
      if (resultParts.length === 0 && posedById.size > 0) {
        for (const comps of scopeComponents.values()) {
          for (const comp of comps) {
            if (comp.parts.some((p) => p.id && posedById.has(p.id))) {
              prevParts = comp.parts.slice();
              resultParts = prevParts;
              mode = 'addition';
              break;
            }
          }
          if (resultParts.length > 0) break;
        }
      }

      bags.push({
        bagNumber,
        title: `Bag ${bagNumber}`,
        startStepId: firstRef.step.id,
        endStepId: lastRef.step.id,
        stepStart: firstRef.absNum,
        stepEnd: lastRef.absNum,
        partCount: totalBagPartCount,
        mode,
        prevParts,
        newParts: mode === 'submodel' ? resultParts : [],
        resultParts,
      });
      continue;
    }

    const bagNewBoxes = bagNewParts.map((p) => computePartBox(p));
    const existingComps = scopeComponents.get(primaryScope) || [];
    const touchedIndices: number[] = [];

    for (let ci = 0; ci < existingComps.length; ci++) {
      const comp = existingComps[ci];
      let touches = false;
      for (let bi = 0; bi < bagNewBoxes.length && !touches; bi++) {
        const nb = bagNewBoxes[bi];
        for (let pi = 0; pi < comp.boxes.length; pi++) {
          if (boxesTouchWithinTolerance(nb, comp.boxes[pi], tol)) {
            touches = true;
            break;
          }
        }
      }
      if (touches) {
        touchedIndices.push(ci);
      }
    }

    let mode: BagResultMode;
    let prevParts: TPart[];
    let resultParts: TPart[];

    if (touchedIndices.length === 0) {
      // Self-contained submodel: does not physically connect to any earlier assembly in this scope
      mode = 'submodel';
      prevParts = [];
      resultParts = bagNewParts.slice();
      existingComps.push({
        parts: bagNewParts.slice(),
        boxes: bagNewBoxes.slice(),
      });
      scopeComponents.set(primaryScope, existingComps);
    } else {
      // Adds onto existing model component(s): merge all touched components with this bag's parts
      mode = 'addition';
      prevParts = [];
      const mergedBoxes: BagWorldBoxLike[] = [];
      const touchedSet = new Set<number>(touchedIndices);
      const remainingComps: ComponentRecord<TPart>[] = [];

      for (let ci = 0; ci < existingComps.length; ci++) {
        const comp = existingComps[ci];
        if (touchedSet.has(ci)) {
          prevParts.push(...comp.parts);
          mergedBoxes.push(...comp.boxes);
        } else {
          remainingComps.push(comp);
        }
      }

      resultParts = [...prevParts, ...bagNewParts];
      remainingComps.push({
        parts: resultParts.slice(),
        boxes: [...mergedBoxes, ...bagNewBoxes],
      });
      scopeComponents.set(primaryScope, remainingComps);
    }

    bags.push({
      bagNumber,
      title: `Bag ${bagNumber}`,
      startStepId: firstRef.step.id,
      endStepId: lastRef.step.id,
      stepStart: firstRef.absNum,
      stepEnd: lastRef.absNum,
      partCount: totalBagPartCount,
      mode,
      prevParts,
      newParts: bagNewParts,
      resultParts,
    });
  }

  return {
    bags,
    bagStartByStepId,
    bagByStepId,
    hasExplicitMarkers,
  };
}
