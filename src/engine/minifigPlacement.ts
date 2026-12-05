import type { WorldBox } from './minifigPose';

export type MinifigPlacementMode = 'beginning' | 'section_start' | 'before_placement';

export const DEFAULT_MINIFIG_PLACEMENT: MinifigPlacementMode = 'section_start';

/**
 * Distinct preview color used for standalone Minifigures chapters in Step Generation's
 * 3D Section Colors view (when built together at the beginning of the manual).
 * Chosen to remain distinct from all 8 `SECTION_PREVIEW_PALETTE` hues and `JOIN_PREVIEW_COLOR`.
 */
export const MINIFIG_PREVIEW_COLOR = '#84cc16';

export function normalizeMinifigPlacementMode(raw: unknown): MinifigPlacementMode {
  if (raw === 'beginning' || raw === 'section_start' || raw === 'before_placement') {
    return raw;
  }
  return DEFAULT_MINIFIG_PLACEMENT;
}

export interface MinifigPlacementOption {
  id: MinifigPlacementMode;
  label: string;
  description: string;
}

export const MINIFIG_PLACEMENT_OPTIONS: readonly MinifigPlacementOption[] = [
  {
    id: 'beginning',
    label: 'At Beginning',
    description: 'Build all minifigures together at the start of the manual',
  },
  {
    id: 'section_start',
    label: 'Bag / Section',
    description: 'Build each minifigure at the start of the bag or major submodel it belongs to',
  },
  {
    id: 'before_placement',
    label: 'Before Placing',
    description: 'Build each minifigure right before the step that places it in the model',
  },
];

export interface MinifigHostCandidate {
  id: string;
  partIndices: number[];
  /** Detachable roofs/caps are deprioritized so interior figures assign to their floor/body section. */
  isCap?: boolean;
}

export interface MinifigPlacementTarget {
  id: string;
  worldBox: WorldBox;
}

function boxGapDistance(a: WorldBox, b: WorldBox): number {
  const gx = Math.max(0, a.min[0] - b.max[0], b.min[0] - a.max[0]);
  const gy = Math.max(0, a.min[1] - b.max[1], b.min[1] - a.max[1]);
  const gz = Math.max(0, a.min[2] - b.max[2], b.min[2] - a.max[2]);
  return Math.hypot(gx, gy, gz);
}

function isSpanningBaseplateBox(b: WorldBox): boolean {
  const spanX = b.max[0] - b.min[0];
  const spanY = b.max[1] - b.min[1];
  const spanZ = b.max[2] - b.min[2];
  return spanX >= 240 && spanZ >= 240 && spanY <= 16;
}

export interface MinMaxBoxLike {
  min: ReadonlyArray<number>;
  max: ReadonlyArray<number>;
}

/**
 * Returns the subset of `candidatePartIndices` whose top surface directly supports
 * `mfBox` from below (XZ footprint overlap + top face near the figure's feet `mfBox.min[1]`).
 * Uses `+Y = up` world bounding boxes matching `modelParser.ts`.
 */
export function findDirectVerticalSupportIndices(
  mfBox: MinMaxBoxLike,
  candidatePartIndices: ReadonlyArray<number>,
  boxes: ReadonlyArray<MinMaxBoxLike>,
): number[] {
  const out: number[] = [];
  for (const pi of candidatePartIndices) {
    const b = boxes[pi];
    if (!b) continue;
    const ovX = Math.min(mfBox.max[0] + 4, b.max[0]) - Math.max(mfBox.min[0] - 4, b.min[0]);
    const ovZ = Math.min(mfBox.max[2] + 4, b.max[2]) - Math.max(mfBox.min[2] - 4, b.min[2]);
    if (ovX > 2 && ovZ > 2 && b.max[1] <= mfBox.min[1] + 16 && b.max[1] >= mfBox.min[1] - 24) {
      out.push(pi);
    }
  }
  return out;
}

/**
 * Geometrically assigns each minifigure to the host section / bag / major submodel it
 * physically belongs to. Uses a baseplate-aware proximity + local brick density score so
 * shared ground baseplates do not pull every standing minifigure into Bag 1 / Section 1.
 *
 * Detachable roofs/caps are deprioritized for interior/nearby figures, EXCEPT when a
 * minifigure physically stands directly on top of a cap with no non-cap support underneath.
 */
export function assignMinifigsToHostSections(
  minifigs: ReadonlyArray<MinifigPlacementTarget>,
  sections: ReadonlyArray<MinifigHostCandidate>,
  boxes: ReadonlyArray<WorldBox>,
): Map<string, string> {
  const result = new Map<string, string>();
  if (minifigs.length === 0 || sections.length === 0) return result;

  const nonCapSections = sections.filter((s) => !s.isCap && s.partIndices.length > 0);
  const capSections = sections.filter((s) => s.isCap && s.partIndices.length > 0);
  const candidates = nonCapSections.length > 0
    ? nonCapSections
    : sections.filter((s) => s.partIndices.length > 0);
  if (candidates.length === 0) return result;

  for (const mf of minifigs) {
    // Physical cap-top check: if a minifigure stands directly on top of a detachable cap
    // and is NOT directly supported from below by any non-cap section, assign it to that cap.
    if (capSections.length > 0 && nonCapSections.length > 0) {
      const hasNonCapSupport = nonCapSections.some(
        (sec) => findDirectVerticalSupportIndices(mf.worldBox, sec.partIndices, boxes).length > 0,
      );
      if (!hasNonCapSupport) {
        let bestCapId: string | null = null;
        let bestCapDist = Infinity;
        for (const capSec of capSections) {
          const sup = findDirectVerticalSupportIndices(mf.worldBox, capSec.partIndices, boxes);
          if (sup.length === 0) continue;
          let minD = Infinity;
          for (const pi of sup) {
            const b = boxes[pi];
            if (!b) continue;
            const d = boxGapDistance(mf.worldBox, b);
            if (d < minD) minD = d;
          }
          if (minD < bestCapDist) {
            bestCapDist = minD;
            bestCapId = capSec.id;
          }
        }
        if (bestCapId !== null) {
          result.set(mf.id, bestCapId);
          continue;
        }
      }
    }

    let bestId = candidates[0].id;
    let bestMinNonBase = Infinity;
    let bestNearbyScore = -1;
    let bestMinAny = Infinity;

    for (const sec of candidates) {
      let minNonBase = Infinity;
      let minAny = Infinity;
      let nearbyScore = 0;

      for (const pi of sec.partIndices) {
        const b = boxes[pi];
        if (!b) continue;
        const d = boxGapDistance(mf.worldBox, b);
        if (d < minAny) minAny = d;
        if (!isSpanningBaseplateBox(b)) {
          if (d < minNonBase) minNonBase = d;
          if (d <= 120) {
            nearbyScore += 1 / (1 + d / 20);
          }
        }
      }

      const curHasNonBase = Number.isFinite(minNonBase);
      const bestHasNonBase = Number.isFinite(bestMinNonBase);

      let isBetter = false;
      if (curHasNonBase && !bestHasNonBase) {
        isBetter = true;
      } else if (curHasNonBase && bestHasNonBase) {
        // If one section is clearly closer (> 16 LDU gap), pick it; otherwise break ties by
        // denser surrounding non-baseplate structure (e.g. walls, seat, doorway next to figure).
        if (minNonBase + 16 < bestMinNonBase) {
          isBetter = true;
        } else if (Math.abs(minNonBase - bestMinNonBase) <= 16) {
          if (nearbyScore > bestNearbyScore + 1e-6) {
            isBetter = true;
          } else if (Math.abs(nearbyScore - bestNearbyScore) <= 1e-6 && minNonBase < bestMinNonBase) {
            isBetter = true;
          }
        }
      } else if (!curHasNonBase && !bestHasNonBase) {
        if (minAny < bestMinAny) isBetter = true;
      }

      if (isBetter) {
        bestId = sec.id;
        bestMinNonBase = minNonBase;
        bestNearbyScore = nearbyScore;
        bestMinAny = minAny;
      }
    }

    result.set(mf.id, bestId);
  }

  return result;
}

export interface PlacementStepLike {
  id: string;
  isStandaloneFigure?: boolean;
  isMinifigBuildStep?: boolean;
  isMinifigPoseStep?: boolean;
  minifigId?: string;
  minifigOrder?: number;
  minifigHostSectionId?: string;
  attachedMinifig?: { id: string } | null;
}

export interface PlacementChapterLike<S extends PlacementStepLike = PlacementStepLike> {
  id: string;
  name: string;
  kind: string;
  sectionId?: string;
  /** Enclosing section ID when a nested/repeated submodel chapter is emitted before its parent section's first chunk. */
  ownerSectionId?: string;
  isSectionModule?: boolean;
  isSectionContinuation?: boolean;
  steps: S[];
}

export function isStandaloneMinifigBuildStep(
  step: PlacementStepLike | null | undefined,
  chapterKind?: string,
): boolean {
  if (!step || step.isMinifigPoseStep) return false;
  return Boolean(step.isMinifigBuildStep || (step.isStandaloneFigure && (!chapterKind || chapterKind === 'minifigure' || Boolean(step.minifigId))));
}

/**
 * Pure, deterministic, and reversible chapter reorganization for minifigure build steps.
 * Preserves every step's `id` so per-step camera/layout/break overrides survive mode switches.
 */
export function applyMinifigPlacementToChapters<
  S extends PlacementStepLike,
  C extends PlacementChapterLike<S>,
>(
  chapters: ReadonlyArray<C>,
  rawMode: unknown,
): C[] {
  const mode = normalizeMinifigPlacementMode(rawMode);

  // 1. Extract all minifigure build steps from wherever they currently live
  const extracted: Array<{ step: S; seenIdx: number }> = [];
  const remainingChapters: C[] = [];
  let seenSeq = 0;

  for (const ch of chapters) {
    const keptSteps: S[] = [];
    for (const step of ch.steps || []) {
      if (isStandaloneMinifigBuildStep(step, ch.kind)) {
        extracted.push({ step, seenIdx: seenSeq++ });
      } else {
        keptSteps.push(step);
      }
    }
    if (keptSteps.length > 0) {
      remainingChapters.push({ ...ch, steps: keptSteps });
    }
  }

  if (extracted.length === 0) {
    return chapters.map((ch) => ({ ...ch, steps: [...(ch.steps || [])] }));
  }

  // Restore canonical minifigure ordering across reversible mode switches
  extracted.sort((a, b) => {
    const oa = typeof a.step.minifigOrder === 'number' ? a.step.minifigOrder : a.seenIdx;
    const ob = typeof b.step.minifigOrder === 'number' ? b.step.minifigOrder : b.seenIdx;
    return oa - ob || a.seenIdx - b.seenIdx;
  });
  const mfSteps = extracted.map((e) => e.step);

  const makeMinifigChapter = (steps: S[], idSuffix: string): C => ({
    id: idSuffix ? `ach_minifigs_${idSuffix}` : 'ach_minifigs',
    name: steps.length === 1 ? 'Minifigure' : 'Minifigures',
    kind: 'minifigure',
    sectionId: idSuffix ? `sec_minifigs_${idSuffix}` : 'sec_minifigs',
    steps,
  } as unknown as C);

  // Minifigure-only model: always emit as a single Minifigure(s) chapter
  if (remainingChapters.length === 0) {
    return [makeMinifigChapter(mfSteps, '')];
  }

  // Mode 1: All minifigures together at the beginning of the manual
  if (mode === 'beginning') {
    return [makeMinifigChapter(mfSteps, ''), ...remainingChapters];
  }

  // Mode 2: Build each minifigure right before the step that places it in the model.
  // Treat consecutive minifigure placements as a single group so all of their minifigure
  // build steps appear together before their placements (MF1, MF2, MF3 -> place MF1, MF2, MF3)
  // rather than alternating build/place one-by-one and splitting pages unnecessarily.
  if (mode === 'before_placement') {
    const mfById = new Map<string, S>();
    for (const s of mfSteps) {
      if (s.minifigId) mfById.set(s.minifigId, s);
    }
    const placedMfIds = new Set<string>();

    const outChapters = remainingChapters.map((ch) => {
      const nextSteps: S[] = [];
      let i = 0;
      while (i < ch.steps.length) {
        if (ch.steps[i].attachedMinifig?.id) {
          const buildBatch: S[] = [];
          const placeBatch: S[] = [];
          while (i < ch.steps.length && ch.steps[i].attachedMinifig?.id) {
            const s = ch.steps[i];
            const attId = s.attachedMinifig!.id;
            if (mfById.has(attId) && !placedMfIds.has(attId)) {
              buildBatch.push(mfById.get(attId)!);
              placedMfIds.add(attId);
            }
            placeBatch.push(s);
            i++;
          }
          nextSteps.push(...buildBatch, ...placeBatch);
        } else {
          nextSteps.push(ch.steps[i]);
          i++;
        }
      }
      return { ...ch, steps: nextSteps };
    });

    const unmatched = mfSteps.filter((s) => !s.minifigId || !placedMfIds.has(s.minifigId));
    if (unmatched.length > 0) {
      return [makeMinifigChapter(unmatched, 'unmatched'), ...outChapters];
    }
    return outChapters;
  }

  // Mode 3: Build each minifigure at the beginning of the bag or major submodel/section it is used in
  const hasBags = remainingChapters.some((ch) => ch.kind === 'bag');
  if (hasBags) {
    // Map each minifigure to the bag chapter that places it (or matches its host section)
    const mfIdToBagIdx = new Map<string, number>();
    let firstBagIdx = -1;
    remainingChapters.forEach((ch, idx) => {
      if (ch.kind === 'bag' && firstBagIdx < 0) firstBagIdx = idx;
      if (ch.kind !== 'bag') return;
      for (const s of ch.steps) {
        if (s.attachedMinifig?.id && !mfIdToBagIdx.has(s.attachedMinifig.id)) {
          mfIdToBagIdx.set(s.attachedMinifig.id, idx);
        }
      }
    });

    const bagLeadingMfs = new Map<number, S[]>();
    const unmatched: S[] = [];
    for (const mf of mfSteps) {
      let targetIdx = mf.minifigId !== undefined ? mfIdToBagIdx.get(mf.minifigId) : undefined;
      if (targetIdx === undefined && mf.minifigHostSectionId) {
        const byHost = remainingChapters.findIndex(
          (ch) => ch.kind === 'bag' && (ch.id === mf.minifigHostSectionId || ch.sectionId === mf.minifigHostSectionId),
        );
        if (byHost >= 0) targetIdx = byHost;
      }
      if (targetIdx === undefined && firstBagIdx >= 0) {
        targetIdx = firstBagIdx;
      }
      if (targetIdx !== undefined && targetIdx >= 0) {
        const list = bagLeadingMfs.get(targetIdx) || [];
        list.push(mf);
        bagLeadingMfs.set(targetIdx, list);
      } else {
        unmatched.push(mf);
      }
    }

    const outChapters = remainingChapters.map((ch, idx) => {
      const lead = bagLeadingMfs.get(idx);
      if (!lead || lead.length === 0) return ch;
      return { ...ch, steps: [...lead, ...ch.steps] };
    });

    if (unmatched.length > 0) {
      return [makeMinifigChapter(unmatched, 'unmatched'), ...outChapters];
    }
    return outChapters;
  }

  // Modular sections (`isSectionModule`) or multi-section `main` chapters:
  // Find the first chapter index for each sectionId
  const firstChapterBySectionId = new Map<string, number>();
  remainingChapters.forEach((ch, idx) => {
    const secId = ch.sectionId || ch.id;
    if (!firstChapterBySectionId.has(secId) && !ch.isSectionContinuation) {
      firstChapterBySectionId.set(secId, idx);
    }
    if (ch.ownerSectionId && !firstChapterBySectionId.has(ch.ownerSectionId)) {
      firstChapterBySectionId.set(ch.ownerSectionId, idx);
    }
  });
  // Also map each attachedMinifig id to the first chapter of the section containing its placement step
  const mfIdToPlacementSectionStart = new Map<string, number>();
  remainingChapters.forEach((ch, idx) => {
    const secId = ch.sectionId || ch.id;
    const startIdx = firstChapterBySectionId.get(secId) ?? idx;
    for (const s of ch.steps) {
      if (s.attachedMinifig?.id && !mfIdToPlacementSectionStart.has(s.attachedMinifig.id)) {
        mfIdToPlacementSectionStart.set(s.attachedMinifig.id, startIdx);
      }
    }
  });

  const beforeChapterIdx = new Map<number, S[]>();
  const unmatched: S[] = [];
  for (const mf of mfSteps) {
    let targetIdx: number | undefined;
    if (mf.minifigHostSectionId && firstChapterBySectionId.has(mf.minifigHostSectionId)) {
      targetIdx = firstChapterBySectionId.get(mf.minifigHostSectionId);
    }
    if (targetIdx === undefined && mf.minifigId && mfIdToPlacementSectionStart.has(mf.minifigId)) {
      targetIdx = mfIdToPlacementSectionStart.get(mf.minifigId);
    }
    if (targetIdx !== undefined) {
      const list = beforeChapterIdx.get(targetIdx) || [];
      list.push(mf);
      beforeChapterIdx.set(targetIdx, list);
    } else {
      unmatched.push(mf);
    }
  }

  const out: C[] = [];
  if (unmatched.length > 0) {
    out.push(makeMinifigChapter(unmatched, 'unmatched'));
  }
  remainingChapters.forEach((ch, idx) => {
    const group = beforeChapterIdx.get(idx);
    if (group && group.length > 0) {
      out.push(makeMinifigChapter(group, `sec${idx + 1}`));
    }
    out.push(ch);
  });

  return out;
}

export interface MinifigPreviewGroupInput {
  indices: ReadonlyArray<number>;
}

export interface MinifigPreviewSectionGroup {
  id: string;
  indices: ReadonlyArray<number>;
  color: string;
  offset: readonly [number, number, number];
  isCap?: boolean;
  isJoin?: boolean;
}

export interface MinifigPreviewAssignment {
  groupIndex: number;
  hostGroupId: string | null;
  color: string;
  offset: readonly [number, number, number];
}

/**
 * Computes 3D preview section colors and exploded-view offsets for every minifigure group
 * so minifigures visually reflect WHERE in the manual they are built:
 * - `beginning`: all minifigures share their own standalone color (`MINIFIG_PREVIEW_COLOR`),
 *   matching the dedicated Minifigures chapter built at the start of the manual.
 * - `section_start` / `before_placement`: each minifigure matches the color of its host
 *   section (or `singleBuildColor` in Single Continuous Build), using baseplate-aware,
 *   cap-deprioritizing host matching (`assignMinifigsToHostSections`).
 *
 * In exploded view, each minifigure always rides with its host section offset so seated
 * drivers and passengers stay inside their car/room instead of floating in empty space.
 */
export function resolveMinifigPreviewAssignments(
  minifigGroups: ReadonlyArray<MinifigPreviewGroupInput>,
  renderedGroups: ReadonlyArray<MinifigPreviewSectionGroup>,
  boxes: ReadonlyArray<WorldBox>,
  rawPlacementMode: unknown,
  options?: {
    singleBuildColor?: string;
    standaloneMinifigColor?: string;
  },
): MinifigPreviewAssignment[] {
  if (minifigGroups.length === 0) return [];

  const mode = normalizeMinifigPlacementMode(rawPlacementMode);
  const singleBuildColor = options?.singleBuildColor || '#2563eb';
  const standaloneMinifigColor = options?.standaloneMinifigColor || MINIFIG_PREVIEW_COLOR;

  const targets: MinifigPlacementTarget[] = [];
  for (let gi = 0; gi < minifigGroups.length; gi++) {
    const mg = minifigGroups[gi];
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (const idx of mg.indices) {
      const b = boxes[idx];
      if (!b) continue;
      if (b.min[0] < minX) minX = b.min[0];
      if (b.max[0] > maxX) maxX = b.max[0];
      if (b.min[1] < minY) minY = b.min[1];
      if (b.max[1] > maxY) maxY = b.max[1];
      if (b.min[2] < minZ) minZ = b.min[2];
      if (b.max[2] > maxZ) maxZ = b.max[2];
    }
    if (!Number.isFinite(minX)) continue;
    targets.push({
      id: `mf_${gi}`,
      worldBox: {
        min: [minX, minY, minZ],
        max: [maxX, maxY, maxZ],
        center: [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5],
      },
    });
  }

  const nonJoinGroups = renderedGroups.filter((g) => !g.isJoin && g.indices.length > 0);
  const substantiveNonJoinGroups = nonJoinGroups.filter((g) => g.indices.length > 1);
  const hostCandidates: MinifigHostCandidate[] = (
    substantiveNonJoinGroups.length > 0
      ? substantiveNonJoinGroups
      : nonJoinGroups.length > 0
        ? nonJoinGroups
        : renderedGroups.filter((g) => g.indices.length > 0)
  ).map((g) => ({
    id: g.id,
    partIndices: Array.from(g.indices),
    isCap: Boolean(g.isCap),
  }));

  const hostMap =
    hostCandidates.length > 0
      ? assignMinifigsToHostSections(targets, hostCandidates, boxes)
      : new Map<string, string>();
  const groupById = new Map<string, MinifigPreviewSectionGroup>(
    renderedGroups.map((g) => [g.id, g]),
  );

  const zeroOffset: readonly [number, number, number] = [0, 0, 0];
  return minifigGroups.map((_mg, groupIndex) => {
    const hostGroupId = hostMap.get(`mf_${groupIndex}`) ?? null;
    const hostGroup = hostGroupId ? groupById.get(hostGroupId) ?? null : null;
    const offset = hostGroup ? hostGroup.offset : zeroOffset;
    const color =
      mode === 'beginning'
        ? standaloneMinifigColor
        : hostGroup
          ? hostGroup.color
          : singleBuildColor;
    return { groupIndex, hostGroupId, color, offset };
  });
}
