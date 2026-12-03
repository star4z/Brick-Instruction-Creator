/**
 * Single source of truth for HARD step-composition constraints.
 *
 * Every pass that decides which parts share an assembly step (the dynamic step sizer,
 * cap-attachment pulls, Technic expansions, post-Viterbi small-step merges, first-step
 * merges, inline/hanging subassemblies, user merges, ...) must consult this module
 * instead of re-implementing a subset of the rules. To add a new rule, append it to
 * `STEP_PAIR_CONSTRAINTS`; it is then applied by the sizer, by the merge passes, and by
 * the final `enforceStepPartConstraints` safety net that runs over every emitted chapter.
 */
import type { WorldBox } from './minifigPose';
import { isTechnicPlatePart } from './pliProportional';

export interface AmbiguousCounterpartInfo {
  partId: string;
  colorId: number;
  box?: WorldBox;
  partName?: string;
  shape?: string;
}

type CounterpartFamily = 'plate' | 'round_plate' | 'round_brick' | 'round_tile' | 'brick';
type CounterpartVariant = 'solid' | 'perforated';

interface CounterpartClassification {
  family: CounterpartFamily;
  variant: CounterpartVariant;
  dimsKey?: string;
}

const PERFORATED_PLATE_DIMS: Record<string, string> = {
  '2444': '2x2',
  '2817': '2x2',
  '10247': '2x2',
  '3176': '2x3',
  '2719': '1x10',
  '3709': '2x4',
  '3709a': '2x4',
  '3709b': '2x4',
  '370926': '2x4',
  '3738': '2x8',
  '4262': '1x6',
  '4263': '1x4',
  '4442': '1x8',
  '6543': '4x6',
  '6631': '2x6',
  '32001': '2x6',
};

const SOLID_PLATE_DIMS: Record<string, string> = {
  '3024': '1x1',
  '3023': '1x2',
  '3623': '1x3',
  '3710': '1x4',
  '78329': '1x5',
  '3666': '1x6',
  '3460': '1x8',
  '4477': '1x10',
  '60479': '1x12',
  '3022': '2x2',
  '3021': '2x3',
  '3020': '2x4',
  '3795': '2x6',
  '3034': '2x8',
  '3832': '2x10',
  '2445': '2x12',
  '91988': '2x14',
  '4282': '2x16',
  '11212': '3x3',
  '3031': '4x4',
  '3032': '4x6',
  '3035': '4x8',
  '3030': '4x10',
  '3029': '4x12',
  '3958': '6x6',
  '3036': '6x8',
  '3033': '6x10',
  '3028': '6x12',
};

const OPEN_STUD_ROUND_PLATE_DIMS: Record<string, string> = {
  '85861': '1x1',
  '28626': '1x1',
};

const SOLID_STUD_ROUND_PLATE_DIMS: Record<string, string> = {
  '4073': '1x1',
  '6141': '1x1',
  '30057': '1x1',
  '34823': '1x1',
};

const OPEN_STUD_ROUND_BRICK_DIMS: Record<string, string> = {
  '3062': '1x1',
  '3062b': '1x1',
};

const SOLID_STUD_ROUND_BRICK_DIMS: Record<string, string> = {
  '3062a': '1x1',
};

const PERFORATED_ROUND_TILE_DIMS: Record<string, string> = {
  '15535': '2x2',
};

const SOLID_ROUND_TILE_DIMS: Record<string, string> = {
  '14769': '2x2',
  '4150': '2x2',
  '98138': '1x1',
};

const PERFORATED_BRICK_DIMS: Record<string, string> = {
  '6541': '1x1',
  '3700': '1x2',
  '32000': '1x2',
  '32064': '1x2',
  '3701': '1x4',
  '3894': '1x6',
  '3702': '1x8',
  '2730': '1x10',
  '3895': '1x12',
  '32018': '1x14',
  '3703': '1x16',
};

const SOLID_BRICK_DIMS: Record<string, string> = {
  '3005': '1x1',
  '3004': '1x2',
  '3622': '1x3',
  '3010': '1x4',
  '3009': '1x6',
  '3008': '1x8',
  '6111': '1x10',
  '6112': '1x12',
  '2465': '1x16',
  '3003': '2x2',
  '3002': '2x3',
  '3001': '2x4',
  '2456': '2x6',
  '3007': '2x8',
  '3006': '2x10',
};

function normalizeCounterpartPartId(raw: string): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^.*[\\/]/, '')
    .replace(/\.dat$/i, '')
    .replace(/^bl_/, '');
}

function extractStudDimsKeyFromName(name: string): string | undefined {
  const m = name.match(/\b(\d+)\s*[x×]\s*(\d+)\b/i);
  if (!m) return undefined;
  const a = Number(m[1]);
  const b = Number(m[2]);
  if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0) return undefined;
  return a <= b ? `${a}x${b}` : `${b}x${a}`;
}

function classifyCounterpartPart(info: AmbiguousCounterpartInfo): CounterpartClassification | null {
  const id = normalizeCounterpartPartId(info.partId);
  const name = (info.partName || '').trim();
  const shape = info.shape || '';

  // 1. Exact canonical LDraw / BrickLink design ID lookups
  if (id in PERFORATED_PLATE_DIMS) {
    return { family: 'plate', variant: 'perforated', dimsKey: PERFORATED_PLATE_DIMS[id] };
  }
  if (id in SOLID_PLATE_DIMS) {
    return { family: 'plate', variant: 'solid', dimsKey: SOLID_PLATE_DIMS[id] };
  }
  if (id in OPEN_STUD_ROUND_PLATE_DIMS) {
    return { family: 'round_plate', variant: 'perforated', dimsKey: OPEN_STUD_ROUND_PLATE_DIMS[id] };
  }
  if (id in SOLID_STUD_ROUND_PLATE_DIMS) {
    return { family: 'round_plate', variant: 'solid', dimsKey: SOLID_STUD_ROUND_PLATE_DIMS[id] };
  }
  if (id in OPEN_STUD_ROUND_BRICK_DIMS) {
    return { family: 'round_brick', variant: 'perforated', dimsKey: OPEN_STUD_ROUND_BRICK_DIMS[id] };
  }
  if (id in SOLID_STUD_ROUND_BRICK_DIMS) {
    return { family: 'round_brick', variant: 'solid', dimsKey: SOLID_STUD_ROUND_BRICK_DIMS[id] };
  }
  if (id in PERFORATED_ROUND_TILE_DIMS) {
    return { family: 'round_tile', variant: 'perforated', dimsKey: PERFORATED_ROUND_TILE_DIMS[id] };
  }
  if (id in SOLID_ROUND_TILE_DIMS) {
    return { family: 'round_tile', variant: 'solid', dimsKey: SOLID_ROUND_TILE_DIMS[id] };
  }
  if (id in PERFORATED_BRICK_DIMS) {
    return { family: 'brick', variant: 'perforated', dimsKey: PERFORATED_BRICK_DIMS[id] };
  }
  if (id in SOLID_BRICK_DIMS) {
    return { family: 'brick', variant: 'solid', dimsKey: SOLID_BRICK_DIMS[id] };
  }

  // 2. Generalized shape / LDraw description fallbacks for custom or unofficial parts
  const dimsKey = name ? extractStudDimsKeyFromName(name) : undefined;

  if (isTechnicPlatePart({ id, name, shape })) {
    return { family: 'plate', variant: 'perforated', dimsKey };
  }
  if (
    name &&
    /\bplate\b/i.test(name) &&
    !/\bround\b/i.test(name) &&
    !/\b(?:clip|bar|handle|bracket|hinge|rail|modified)\b/i.test(name) &&
    /\b(?:with|w\/)\s*(?:\d+\s*)?(?:pin\s*|axle\s*|technic\s*|center\s*|centre\s*)?holes?\b/i.test(name)
  ) {
    return { family: 'plate', variant: 'perforated', dimsKey };
  }
  if (name && /^plate\s+\d+\s*[x×]\s*\d+\s*$/i.test(name)) {
    return { family: 'plate', variant: 'solid', dimsKey };
  }

  if (name && /\b(?:round\s*plate|plate[,\s]+(?:\d+\s*[x×]\s*\d+\s+)?round)\b/i.test(name)) {
    if (/\b(?:open|hollow)\s*stud\b|\b(?:with|w\/)\s*(?:open|hollow|bar|pin)?\s*hole\b/i.test(name)) {
      return { family: 'round_plate', variant: 'perforated', dimsKey };
    }
    if (!/\b(?:axle|handle|bar|clip|eye|holder)\b/i.test(name)) {
      return { family: 'round_plate', variant: 'solid', dimsKey };
    }
  }

  if (name && /\b(?:round\s*brick|brick[,\s]+(?:\d+\s*[x×]\s*\d+\s+)?round)\b/i.test(name)) {
    if (/\b(?:open|hollow)\s*stud\b/i.test(name)) {
      return { family: 'round_brick', variant: 'perforated', dimsKey };
    }
    if (/\bsolid\s*stud\b/i.test(name)) {
      return { family: 'round_brick', variant: 'solid', dimsKey };
    }
  }

  if (name && /\b(?:round\s*tile|tile[,\s]+(?:\d+\s*[x×]\s*\d+\s+)?round)\b/i.test(name)) {
    if (/\b(?:with|w\/)\s*(?:center\s*|centre\s*|pin\s*)?hole\b/i.test(name)) {
      return { family: 'round_tile', variant: 'perforated', dimsKey };
    }
    if (!/\b(?:hole|pin|bar|stud|handle|clip)\b/i.test(name)) {
      return { family: 'round_tile', variant: 'solid', dimsKey };
    }
  }

  if (shape === 'technic_brick' || (name && /\btechnic[,\s]+brick\b/i.test(name))) {
    return { family: 'brick', variant: 'perforated', dimsKey };
  }
  if (name && /^brick\s+\d+\s*[x×]\s*\d+\s*$/i.test(name)) {
    return { family: 'brick', variant: 'solid', dimsKey };
  }

  return null;
}

function boxesHaveSameNominalEnvelope(a: WorldBox, b: WorldBox, tolLdu = 6): boolean {
  const ea = [a.max[0] - a.min[0], a.max[1] - a.min[1], a.max[2] - a.min[2]].sort((x, y) => x - y);
  const eb = [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]].sort((x, y) => x - y);
  return (
    Math.abs(ea[0] - eb[0]) <= tolLdu &&
    Math.abs(ea[1] - eb[1]) <= tolLdu &&
    Math.abs(ea[2] - eb[2]) <= tolLdu
  );
}

/**
 * Returns true when two parts in the same color share the same outer envelope and base
 * form but differ only by a subtle perforation/hole feature (e.g. Technic plate 2×6 vs
 * standard plate 2×6, 1×1 round plate with open/hollow stud vs solid stud, Technic brick
 * vs standard brick of identical dimensions, or 2×2 round tile with hole vs solid).
 *
 * Placing such same-color counterparts together in the same step makes it visually
 * ambiguous which placement uses the perforated part and which uses the solid part
 * (especially from oblique or underside camera angles).
 */
export function areAmbiguousSameColorCounterparts(
  a: AmbiguousCounterpartInfo,
  b: AmbiguousCounterpartInfo,
): boolean {
  if (a.colorId !== b.colorId) return false;
  const idA = normalizeCounterpartPartId(a.partId);
  const idB = normalizeCounterpartPartId(b.partId);
  if (!idA || !idB || idA === idB) return false;

  const classA = classifyCounterpartPart(a);
  const classB = classifyCounterpartPart(b);
  if (!classA || !classB) return false;
  if (classA.family !== classB.family) return false;
  if (classA.variant === classB.variant) return false;

  if (classA.dimsKey && classB.dimsKey) {
    return classA.dimsKey === classB.dimsKey;
  }
  if (a.box && b.box) {
    return boxesHaveSameNominalEnvelope(a.box, b.box);
  }
  return false;
}

export interface StepPairConstraint {
  id: string;
  /** True when `a` and `b` must never be placed in the same assembly step. */
  conflicts: (a: AmbiguousCounterpartInfo, b: AmbiguousCounterpartInfo) => boolean;
}

/** Registry of hard pairwise "never in the same step" rules. Append new rules here. */
export const STEP_PAIR_CONSTRAINTS: readonly StepPairConstraint[] = [
  { id: 'ambiguous-same-color-counterpart', conflicts: areAmbiguousSameColorCounterparts },
];

/** True when any registered constraint forbids `a` and `b` sharing a step. */
export function partsConflictInStep(a: AmbiguousCounterpartInfo, b: AmbiguousCounterpartInfo): boolean {
  for (const c of STEP_PAIR_CONSTRAINTS) if (c.conflicts(a, b)) return true;
  return false;
}

/**
 * Returns true if adding `candidate` to a step that already contains `stepIndices`
 * would violate any registered step-composition constraint.
 */
export function wouldIntroduceAmbiguousCounterpart(
  candidate: AmbiguousCounterpartInfo,
  stepIndices: readonly number[],
  parts: readonly AmbiguousCounterpartInfo[],
): boolean {
  for (const sIdx of stepIndices) {
    const existing = parts[sIdx];
    if (existing && partsConflictInStep(candidate, existing)) return true;
  }
  return false;
}

/** True when any two parts in `infos` violate a registered constraint. */
export function findStepConstraintConflict(
  infos: readonly (AmbiguousCounterpartInfo | null)[],
): [number, number] | null {
  for (let i = 0; i < infos.length; i++) {
    const a = infos[i];
    if (!a) continue;
    for (let j = i + 1; j < infos.length; j++) {
      const b = infos[j];
      if (b && partsConflictInStep(a, b)) return [i, j];
    }
  }
  return null;
}

/** Stable first-fit partition of `items` into conflict-free groups (order preserved). */
export function partitionByStepConstraints<T>(
  items: readonly T[],
  getInfo: (item: T) => AmbiguousCounterpartInfo | null,
): T[][] {
  const groups: Array<{ items: T[]; infos: AmbiguousCounterpartInfo[] }> = [];
  for (const item of items) {
    const info = getInfo(item);
    let target = info
      ? groups.find((g) => !g.infos.some((o) => partsConflictInStep(info, o)))
      : groups[0];
    if (!target) {
      target = { items: [], infos: [] };
      groups.push(target);
    }
    target.items.push(item);
    if (info) target.infos.push(info);
  }
  return groups.map((g) => g.items);
}

interface EnforceableStep {
  id?: string;
  parts?: any[];
  attachedSubmodel?: unknown;
  attachedMinifig?: unknown;
  subassembly?: unknown;
  isHingePoseStep?: boolean;
  isMinifigPoseStep?: boolean;
  isStandaloneFigure?: boolean;
  isSubmodelFinal?: boolean;
  submodelRepeat?: number;
  [key: string]: any;
}

function isSplittablePlainStep(s: EnforceableStep): boolean {
  return Boolean(
    Array.isArray(s.parts) &&
      s.parts.length > 1 &&
      !s.attachedSubmodel &&
      !s.attachedMinifig &&
      !s.subassembly &&
      !s.isHingePoseStep &&
      !s.isMinifigPoseStep &&
      !s.isStandaloneFigure,
  );
}

/**
 * Final safety net: splits any plain multi-part step that violates a registered
 * constraint into consecutive conflict-free steps (camera/flags copied; the
 * submodel-final marker stays on the last piece). Returns the same array when nothing
 * had to change. Callers must renumber / re-optimize cameras when `changed` is true.
 */
export function enforceStepPartConstraints<S extends EnforceableStep>(
  steps: readonly S[],
  getInfo: (part: any) => AmbiguousCounterpartInfo | null,
): { steps: S[]; changed: boolean } {
  let changed = false;
  const out: S[] = [];
  for (const step of steps) {
    if (!isSplittablePlainStep(step)) {
      out.push(step);
      continue;
    }
    const infos = step.parts!.map((p) => (p && !(p.children && p.children.length) ? getInfo(p) : null));
    if (!findStepConstraintConflict(infos)) {
      out.push(step);
      continue;
    }
    const groups = partitionByStepConstraints(step.parts!, (p) =>
      p && !(p.children && p.children.length) ? getInfo(p) : null,
    );
    changed = true;
    groups.forEach((g, k) => {
      const last = k === groups.length - 1;
      out.push({
        ...step,
        id: k === 0 ? step.id : `${step.id}_c${k}`,
        parts: g,
        ...(last ? {} : { isSubmodelFinal: false, submodelRepeat: undefined }),
      });
    });
  }
  return { steps: out, changed };
}
