import {
  DEFAULT_STUDIO_CAMERA,
  STUDIO_CORNERS,
  computeStudioRotationCue,
  type OccluderBox,
  type StudioCameraPose,
  type StudioCornerId,
  type StudioRotationCue,
} from './minifigCamera';
import type { Vec3, WorldBox } from './minifigPose';
import { isTechnicPlatePart } from './pliProportional';
import {
  STEP_VISIBILITY_DEADBAND,
  UNDERSIDE_TOP_OCCLUSION_THRESHOLD,
  buildViewOccluderProjections,
  evaluateStepOcclusionVisibility,
  evaluateStepVisibilityWithProj,
  isStrictUndersidePlacement,
} from './stepCamera';

export interface DynamicPartDescriptor {
  index: number;
  partId: string;
  colorId: number;
  sku: string;
  role: string;
  box: WorldBox;
  layerY: number;
  isCladding: boolean;
  /** Optional 3x3 world rotation matrix for non-axis-aligned / diagonal pattern detection. */
  m?: readonly number[];
  /** Optional geometric feature community ID for soft build continuity. */
  featureId?: number;
  /** Optional human-readable part name / LDraw description for counterpart disambiguation. */
  partName?: string;
  /** Optional catalog shape hint (e.g. 'technic_plate', 'technic_brick', 'round'). */
  shape?: string;
}

export type RepeatPatternKind = 'structured' | 'scattered';

export interface StickyCameraResult extends StudioCameraPose {
  cue: StudioRotationCue;
  changed: boolean;
}

export interface DynamicStepSelectionOptions {
  anchor: number;
  parts: readonly DynamicPartDescriptor[];
  /**
   * Returns all currently remaining part indices that satisfy the caller's
   * structural/physical eligibility rules (layer tolerance, vertical prereqs,
   * connectivity, cladding readiness, duplicate-submodel exclusions, etc.).
   */
  getEligibleCandidates: (placedInStep: ReadonlySet<number>) => number[];
  modelBounds: WorldBox;
  builtBounds: WorldBox | null;
  activeCam: StudioCameraPose;
  isFirstStep: boolean;
  totalPartsInScope: number;
  isSubmodel?: boolean;
  /**
   * Optional set of Step 1 co-planar floor-plane partners that sit directly
   * underneath an immediate upper bridging piece touching `anchor` so Step 2
   * does not awkwardly overhang `anchor`.
   */
  coPlanarFloorPartners?: ReadonlySet<number>;
  /**
   * Optional set of unplaced, ungrounded lower structural support pieces sitting
   * directly underneath an overhanging `anchor` on Steps 2+ so the bridging piece
   * and its lower support are combined into the same step instead of leaving an
   * overhang on Step N and tucking a lower plate underneath on Step N+1.
   */
  overhangSupportPartners?: ReadonlySet<number>;
  /**
   * Optional set of ready part indices that are currently occluded behind already-built
   * structure from `activeCam` while clearly visible from another top corner. Prevents
   * mixing front-visible parts and occluded back-side parts into the same step.
   */
  cameraOccludedSet?: ReadonlySet<number>;
  /** Optional step pacing preset controlling per-step cognitive budget and part limits. */
  pacing?: StepGenPacing;
  /** When true, widens horizontal spread within the active layer for layer-by-layer building. */
  layerByLayer?: boolean;
  /** Optional 2D principal axes (OBB) of the reference bounds for non-axis-aligned builds. */
  principalAxes2D?: PrincipalAxes2D | null;
}

export type StepGenMethod = 'auto' | 'layer_by_layer' | 'keep';
export type StepGenPacing = 'detailed' | 'standard' | 'compact';

export interface StepGenerationOptions {
  method: StepGenMethod;
  pacing: StepGenPacing;
}

export interface StepPacingBudget {
  cognitiveBudget: number;
  maxUniqueSkus: number;
  maxTotalParts: number;
  preferredRunChunk: number;
  firstStepMaxParts: number;
}

export const STEP_COGNITIVE_BUDGET = 8.0;
export const MAX_UNIQUE_SKUS_PER_STEP = 8;
export const MAX_TOTAL_PARTS_PER_STEP = 12;
export const PREFERRED_RUN_CHUNK = 10;
export const FIRST_STEP_MAX_PARTS = 3;

export function normalizeStepGenMethod(raw: unknown): StepGenMethod {
  if (raw === 'layer_by_layer' || raw === 'keep') return raw;
  return 'auto';
}

export function normalizeStepGenPacing(raw: unknown): StepGenPacing {
  if (raw === 'detailed' || raw === 'compact') return raw;
  return 'standard';
}

export function resolveStepPacingBudget(pacing?: StepGenPacing | null): StepPacingBudget {
  if (pacing === 'detailed') {
    return {
      cognitiveBudget: 4.5,
      maxUniqueSkus: 4,
      maxTotalParts: 6,
      preferredRunChunk: 6,
      firstStepMaxParts: 2,
    };
  }
  if (pacing === 'compact') {
    return {
      cognitiveBudget: 13.5,
      maxUniqueSkus: 12,
      maxTotalParts: 20,
      preferredRunChunk: 14,
      firstStepMaxParts: 4,
    };
  }
  return {
    cognitiveBudget: STEP_COGNITIVE_BUDGET,
    maxUniqueSkus: MAX_UNIQUE_SKUS_PER_STEP,
    maxTotalParts: MAX_TOTAL_PARTS_PER_STEP,
    preferredRunChunk: PREFERRED_RUN_CHUNK,
    firstStepMaxParts: FIRST_STEP_MAX_PARTS,
  };
}

const CORNER_LOOKUP = new Map<StudioCornerId, { az: number; dirX: number; dirZ: number }>(
  STUDIO_CORNERS.map((c) => {
    const rad = (c.az * Math.PI) / 180;
    return [c.id, { az: c.az, dirX: Math.sin(rad), dirZ: Math.cos(rad) }];
  }),
);

export function computeBoundsFromBoxes(boxes: readonly WorldBox[]): WorldBox {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const b of boxes) {
    if (b.min[0] < min[0]) min[0] = b.min[0];
    if (b.min[1] < min[1]) min[1] = b.min[1];
    if (b.min[2] < min[2]) min[2] = b.min[2];
    if (b.max[0] > max[0]) max[0] = b.max[0];
    if (b.max[1] > max[1]) max[1] = b.max[1];
    if (b.max[2] > max[2]) max[2] = b.max[2];
  }
  if (!Number.isFinite(min[0])) {
    return { min: [0, 0, 0], max: [0, 0, 0], center: [0, 0, 0] };
  }
  return {
    min,
    max,
    center: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2],
  };
}

export function expandBoundsWithBox(bounds: WorldBox | null, box: WorldBox): WorldBox {
  if (!bounds) {
    return {
      min: [...box.min] as Vec3,
      max: [...box.max] as Vec3,
      center: [...box.center] as Vec3,
    };
  }
  const min: Vec3 = [
    Math.min(bounds.min[0], box.min[0]),
    Math.min(bounds.min[1], box.min[1]),
    Math.min(bounds.min[2], box.min[2]),
  ];
  const max: Vec3 = [
    Math.max(bounds.max[0], box.max[0]),
    Math.max(bounds.max[1], box.max[1]),
    Math.max(bounds.max[2], box.max[2]),
  ];
  return {
    min,
    max,
    center: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2],
  };
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Horizontal alignment of `box` toward `corner`'s orthographic eye relative to `refBounds`.
 * Positive values mean the part sits on the half/corner closest to that camera;
 * negative values mean it sits on the far/away side.
 */
export function cornerAlignmentDot(
  box: WorldBox,
  corner: StudioCornerId,
  refBounds: WorldBox,
): number {
  const info = CORNER_LOOKUP.get(corner) ?? CORNER_LOOKUP.get('front_right')!;
  const halfX = Math.max(20, (refBounds.max[0] - refBounds.min[0]) * 0.5);
  const halfZ = Math.max(20, (refBounds.max[2] - refBounds.min[2]) * 0.5);
  const nx = clamp((box.center[0] - refBounds.center[0]) / halfX, -1.5, 1.5);
  const nz = clamp((box.center[2] - refBounds.center[2]) / halfZ, -1.5, 1.5);
  return nx * info.dirX + nz * info.dirZ;
}

/**
 * Coarse camera-facing zone bucket for frontier ordering:
 * 0 = on the camera-facing corner/half (build first to avoid unnecessary rotations)
 * 1 = near center / neutral
 * 2 = on the far side away from the active camera
 */
export function cameraCornerBucket(
  box: WorldBox,
  corner: StudioCornerId,
  refBounds: WorldBox,
): 0 | 1 | 2 {
  const spanX = refBounds.max[0] - refBounds.min[0];
  const spanZ = refBounds.max[2] - refBounds.min[2];
  if (Math.max(spanX, spanZ) < 60) return 0;
  const dot = cornerAlignmentDot(box, corner, refBounds);
  if (dot >= -0.05) return 0;
  if (dot >= -0.35) return 1;
  return 2;
}

/**
 * Splits large uniform runs evenly across steps so e.g. 16 identical bricks in a
 * row become 8 + 8 instead of 12 + 4.
 */
export function computeEvenRunTarget(
  runSize: number,
  maxSingleStep = MAX_TOTAL_PARTS_PER_STEP,
  preferredChunk = PREFERRED_RUN_CHUNK,
): number {
  if (runSize <= 0) return 0;
  if (runSize <= maxSingleStep) return runSize;
  const chunks = Math.max(2, Math.ceil(runSize / preferredChunk));
  return Math.ceil(runSize / chunks);
}

/**
 * Maximum center-to-center horizontal distance (LDU) for a readable axis-aligned pair
 * (~9 studs separation, covering 6-to-10-stud vehicles/sections, off-center flanking pairs,
 * and inner-core pairs on wider builds while keeping wide opposite exterior walls separated).
 */
export const COMPACT_PAIR_MAX_DIST_LDU = 180;

export interface PrincipalAxes2D {
  /** Primary unit eigenvector in XZ plane. */
  e1x: number;
  e1z: number;
  /** Half-extent along primary axis (LDU). */
  half1: number;
  /** Secondary orthogonal unit eigenvector in XZ plane. */
  e2x: number;
  e2z: number;
  /** Half-extent along secondary axis (LDU). */
  half2: number;
  /** Center along world X and Z. */
  cx: number;
  cz: number;
}

/**
 * Computes 2D PCA principal axes (oriented bounding frame in XZ) for a set of
 * part boxes so diagonal/45° models are analyzed along their true length/width
 * axes instead of inflated world X/Z AABBs.
 */
export function computePrincipalAxes2D(boxes: readonly WorldBox[]): PrincipalAxes2D | null {
  if (boxes.length < 3) return null;
  let meanX = 0, meanZ = 0;
  for (let i = 0; i < boxes.length; i++) {
    meanX += boxes[i].center[0];
    meanZ += boxes[i].center[2];
  }
  meanX /= boxes.length;
  meanZ /= boxes.length;

  let cxx = 0, czz = 0, cxz = 0;
  for (let i = 0; i < boxes.length; i++) {
    const dx = boxes[i].center[0] - meanX;
    const dz = boxes[i].center[2] - meanZ;
    cxx += dx * dx;
    czz += dz * dz;
    cxz += dx * dz;
  }

  let e1x = 1, e1z = 0;
  if (Math.abs(cxz) > 1e-4 || Math.abs(cxx - czz) > 1e-4) {
    const theta = 0.5 * Math.atan2(2 * cxz, cxx - czz);
    e1x = Math.cos(theta);
    e1z = Math.sin(theta);
  }
  const e2x = -e1z;
  const e2z = e1x;

  let min1 = Infinity, max1 = -Infinity;
  let min2 = Infinity, max2 = -Infinity;
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    const lo1 = (e1x >= 0 ? b.min[0] : b.max[0]) * e1x + (e1z >= 0 ? b.min[2] : b.max[2]) * e1z;
    const hi1 = (e1x >= 0 ? b.max[0] : b.min[0]) * e1x + (e1z >= 0 ? b.max[2] : b.min[2]) * e1z;
    const lo2 = (e2x >= 0 ? b.min[0] : b.max[0]) * e2x + (e2z >= 0 ? b.min[2] : b.max[2]) * e2z;
    const hi2 = (e2x >= 0 ? b.max[0] : b.min[0]) * e2x + (e2z >= 0 ? b.max[2] : b.min[2]) * e2z;
    if (lo1 < min1) min1 = lo1;
    if (hi1 > max1) max1 = hi1;
    if (lo2 < min2) min2 = lo2;
    if (hi2 > max2) max2 = hi2;
  }

  const mid1 = (min1 + max1) * 0.5;
  const mid2 = (min2 + max2) * 0.5;
  return {
    e1x,
    e1z,
    half1: Math.max(10, (max1 - min1) * 0.5),
    e2x,
    e2z,
    half2: Math.max(10, (max2 - min2) * 0.5),
    cx: mid1 * e1x + mid2 * e2x,
    cz: mid1 * e1z + mid2 * e2z,
  };
}

/**
 * Prevents a single step from mixing opposite exterior walls of a sizeable build,
 * unless the pair is a compact structured same-SKU pair (separation <= COMPACT_PAIR_MAX_DIST_LDU)
 * where both sides remain easy to read in a single frame.
 *
 * When `principalAxes` is supplied, tests along the build's true 2D PCA principal
 * axes so diagonal/45° models are handled identically to axis-aligned builds.
 */
export function areOnOppositeWalls(
  anchorBox: WorldBox,
  candBox: WorldBox,
  refBounds: WorldBox,
  allowCompactPair = false,
  principalAxes?: PrincipalAxes2D | null,
): boolean {
  if (principalAxes) {
    const checkAxis = (ex: number, ez: number, half: number): boolean => {
      if (half * 2 < 80 || half <= 0) return false;
      const aProj = ((anchorBox.center[0] - principalAxes.cx) * ex + (anchorBox.center[2] - principalAxes.cz) * ez) / half;
      const bProj = ((candBox.center[0] - principalAxes.cx) * ex + (candBox.center[2] - principalAxes.cz) * ez) / half;
      if (Math.abs(aProj) >= 0.45 && Math.abs(bProj) >= 0.45 && aProj * bProj < -0.25) {
        const pairDist = Math.abs(aProj - bProj) * half;
        if (!(allowCompactPair && pairDist <= COMPACT_PAIR_MAX_DIST_LDU)) return true;
      }
      return false;
    };
    return (
      checkAxis(principalAxes.e1x, principalAxes.e1z, principalAxes.half1) ||
      checkAxis(principalAxes.e2x, principalAxes.e2z, principalAxes.half2)
    );
  }

  const spanX = refBounds.max[0] - refBounds.min[0];
  const spanZ = refBounds.max[2] - refBounds.min[2];
  const halfX = spanX * 0.5;
  const halfZ = spanZ * 0.5;

  if (spanX >= 80 && halfX > 0) {
    const ax = (anchorBox.center[0] - refBounds.center[0]) / halfX;
    const bx = (candBox.center[0] - refBounds.center[0]) / halfX;
    if (Math.abs(ax) >= 0.45 && Math.abs(bx) >= 0.45 && ax * bx < -0.25) {
      const pairDistX = Math.abs(anchorBox.center[0] - candBox.center[0]);
      if (!(allowCompactPair && pairDistX <= COMPACT_PAIR_MAX_DIST_LDU)) return true;
    }
  }
  if (spanZ >= 80 && halfZ > 0) {
    const az = (anchorBox.center[2] - refBounds.center[2]) / halfZ;
    const bz = (candBox.center[2] - refBounds.center[2]) / halfZ;
    if (Math.abs(az) >= 0.45 && Math.abs(bz) >= 0.45 && az * bz < -0.25) {
      const pairDistZ = Math.abs(anchorBox.center[2] - candBox.center[2]);
      if (!(allowCompactPair && pairDistZ <= COMPACT_PAIR_MAX_DIST_LDU)) return true;
    }
  }
  return false;
}

function hasMatchingFootprint(a: WorldBox, b: WorldBox): boolean {
  const wA = a.max[0] - a.min[0];
  const dA = a.max[2] - a.min[2];
  const wB = b.max[0] - b.min[0];
  const dB = b.max[2] - b.min[2];
  return (
    (Math.abs(wA - wB) <= 2.5 && Math.abs(dA - dB) <= 2.5) ||
    (Math.abs(wA - dB) <= 2.5 && Math.abs(dA - wB) <= 2.5)
  );
}

function axisGap(minA: number, maxA: number, minB: number, maxB: number): number {
  return Math.max(0, minA - maxB, minB - maxA);
}

/**
 * Determines whether adding `candBox` of the same SKU to `existingBoxes` extends
 * a structured/repeatable pattern (linear row at any angle, uniform grid, circular
 * arc chord, or aligned pair) vs. a scattered/irregular placement.
 */
export function classifySameSkuPattern(
  candBox: WorldBox,
  existingBoxes: readonly WorldBox[],
  _modelBounds: WorldBox,
  candRotM?: readonly number[],
): RepeatPatternKind {
  if (existingBoxes.length === 0) return 'structured';

  const candW = Math.max(12, candBox.max[0] - candBox.min[0]);
  const candD = Math.max(12, candBox.max[2] - candBox.min[2]);
  const sameLevel = existingBoxes.filter((b) => Math.abs(b.center[1] - candBox.center[1]) <= 6);

  // 1. Linear row along X (same Z within stud-alignment tolerance, adjacent or matching uniform X pitch)
  const sameZ = sameLevel.filter((b) => Math.abs(b.center[2] - candBox.center[2]) <= 3);
  if (sameZ.length > 0) {
    let minGapX = Infinity;
    for (const b of sameZ) {
      const g = axisGap(candBox.min[0], candBox.max[0], b.min[0], b.max[0]);
      if (g < minGapX) minGapX = g;
    }
    // Directly touching or within 1 stud gap in a straight line
    if (minGapX <= Math.max(22, candW * 0.6)) return 'structured';

    // Matching uniform pitch established by >=2 existing bricks in this X row
    if (sameZ.length >= 2) {
      const xs = sameZ.map((b) => b.center[0]).sort((a, b) => a - b);
      const pitches: number[] = [];
      for (let i = 1; i < xs.length; i++) {
        const d = xs[i] - xs[i - 1];
        if (d > 4) pitches.push(d);
      }
      if (pitches.length > 0) {
        const refPitch = pitches[0];
        const isUniformRow = pitches.every((p) => Math.abs(p - refPitch) <= 3);
        if (isUniformRow) {
          const distLo = Math.abs(xs[0] - candBox.center[0] - refPitch);
          const distHi = Math.abs(candBox.center[0] - xs[xs.length - 1] - refPitch);
          if (distLo <= 3.5 || distHi <= 3.5) return 'structured';
        }
      }
    }
  }

  // 2. Linear row along Z (same X within stud-alignment tolerance, adjacent or matching uniform Z pitch)
  const sameX = sameLevel.filter((b) => Math.abs(b.center[0] - candBox.center[0]) <= 3);
  if (sameX.length > 0) {
    let minGapZ = Infinity;
    for (const b of sameX) {
      const g = axisGap(candBox.min[2], candBox.max[2], b.min[2], b.max[2]);
      if (g < minGapZ) minGapZ = g;
    }
    if (minGapZ <= Math.max(22, candD * 0.6)) return 'structured';

    if (sameX.length >= 2) {
      const zs = sameX.map((b) => b.center[2]).sort((a, b) => a - b);
      const pitches: number[] = [];
      for (let i = 1; i < zs.length; i++) {
        const d = zs[i] - zs[i - 1];
        if (d > 4) pitches.push(d);
      }
      if (pitches.length > 0) {
        const refPitch = pitches[0];
        const isUniformRow = pitches.every((p) => Math.abs(p - refPitch) <= 3);
        if (isUniformRow) {
          const distLo = Math.abs(zs[0] - candBox.center[2] - refPitch);
          const distHi = Math.abs(candBox.center[2] - zs[zs.length - 1] - refPitch);
          if (distLo <= 3.5 || distHi <= 3.5) return 'structured';
        }
      }
    }
  }

  // 3. Regular 2D grid / 4-corner alignment (matches BOTH an existing X column and an existing Z row)
  if (sameLevel.length >= 2) {
    const matchX = sameLevel.find((b) => Math.abs(b.center[0] - candBox.center[0]) <= 3);
    const matchZ = sameLevel.find((b) => Math.abs(b.center[2] - candBox.center[2]) <= 3);
    if (matchX && matchZ && matchX !== matchZ) {
      const dx = Math.abs(candBox.center[0] - matchZ.center[0]);
      const dz = Math.abs(candBox.center[2] - matchX.center[2]);
      if (dx <= COMPACT_PAIR_MAX_DIST_LDU && dz <= COMPACT_PAIR_MAX_DIST_LDU) return 'structured';
    }
  }

  // 4. Compact stud-aligned pair (no global centerline / mirror-symmetry assumption required):
  //    Two identical matching-footprint pieces at the same elevation, tightly aligned on one
  //    horizontal axis (<= 1.5 LDU) and separated within COMPACT_PAIR_MAX_DIST_LDU.
  //    Restricted to forming a 2-piece pair along that axis (existingBoxes <= 2) so irregular
  //    3+ piece scattered greebling still requires uniform pitch (Rules 1-2).
  if (existingBoxes.length <= 2) {
    if (sameZ.length === 1) {
      const b = sameZ[0];
      const dx = Math.abs(candBox.center[0] - b.center[0]);
      if (
        Math.abs(candBox.center[2] - b.center[2]) <= 1.5 &&
        dx >= 12 &&
        dx <= COMPACT_PAIR_MAX_DIST_LDU &&
        hasMatchingFootprint(candBox, b)
      ) {
        return 'structured';
      }
    }
    if (sameX.length === 1) {
      const b = sameX[0];
      const dz = Math.abs(candBox.center[2] - b.center[2]);
      if (
        Math.abs(candBox.center[0] - b.center[0]) <= 1.5 &&
        dz >= 12 &&
        dz <= COMPACT_PAIR_MAX_DIST_LDU &&
        hasMatchingFootprint(candBox, b)
      ) {
        return 'structured';
      }
    }
  }

  // 5. General non-axis-aligned / diagonal / rotated pattern detection:
  //    Supports 45° walls, angled wings, and circular towers without assuming global X/Z alignment.
  if (sameLevel.length >= 2) {
    // 5a. Arbitrary-angle collinear row with adjacent spacing or uniform pitch
    const p0 = sameLevel[0].center;
    let farIdx = 1;
    let farDist = -1;
    for (let i = 1; i < sameLevel.length; i++) {
      const d = Math.hypot(sameLevel[i].center[0] - p0[0], sameLevel[i].center[2] - p0[2]);
      if (d > farDist) {
        farDist = d;
        farIdx = i;
      }
    }
    if (farDist > 4) {
      const ux = (sameLevel[farIdx].center[0] - p0[0]) / farDist;
      const uz = (sameLevel[farIdx].center[2] - p0[2]) / farDist;
      const allCollinear = sameLevel.every((b) => {
        const dx = b.center[0] - p0[0];
        const dz = b.center[2] - p0[2];
        return Math.abs(dx * -uz + dz * ux) <= 3.5;
      });
      if (allCollinear) {
        const cdx = candBox.center[0] - p0[0];
        const cdz = candBox.center[2] - p0[2];
        const candPerp = Math.abs(cdx * -uz + cdz * ux);
        if (candPerp <= 3.5) {
          const projs = sameLevel.map((b) => (b.center[0] - p0[0]) * ux + (b.center[2] - p0[2]) * uz).sort((a, b) => a - b);
          const candProj = cdx * ux + cdz * uz;
          const pitches: number[] = [];
          for (let i = 1; i < projs.length; i++) {
            const d = projs[i] - projs[i - 1];
            if (d > 4) pitches.push(d);
          }
          if (pitches.length > 0) {
            const refPitch = pitches[0];
            const isUniform = pitches.every((p) => Math.abs(p - refPitch) <= 3.5);
            if (isUniform) {
              const distLo = Math.abs(projs[0] - candProj - refPitch);
              const distHi = Math.abs(candProj - projs[projs.length - 1] - refPitch);
              if (distLo <= 4.0 || distHi <= 4.0) return 'structured';
            }
          }
        }
      }
    }
  } else if (sameLevel.length === 1 && candRotM && candRotM.length >= 9) {
    // 5b. Rotated local-axis aligned pair (e.g. two 45°-rotated bricks along a diagonal wall)
    const b = sameLevel[0];
    const axX = candRotM[0], axZ = candRotM[6];
    const azX = candRotM[2], azZ = candRotM[8];
    const isRotated = Math.abs(axX) < 0.96 && Math.abs(axZ) < 0.96;
    if (isRotated) {
      const dx = candBox.center[0] - b.center[0];
      const dz = candBox.center[2] - b.center[2];
      const dist = Math.hypot(dx, dz);
      const lenX = Math.hypot(axX, axZ);
      const lenZ = Math.hypot(azX, azZ);
      if (dist >= 12 && dist <= COMPACT_PAIR_MAX_DIST_LDU) {
        if (lenX > 0.5) {
          const perp = Math.abs((dx * -axZ + dz * axX) / lenX);
          if (perp <= 2.5 && hasMatchingFootprint(candBox, b)) return 'structured';
        }
        if (lenZ > 0.5) {
          const perp = Math.abs((dx * -azZ + dz * azX) / lenZ);
          if (perp <= 2.5 && hasMatchingFootprint(candBox, b)) return 'structured';
        }
      }
    }
  }

  return 'scattered';
}

/**
 * Identifies candidate part indices that are genuinely occluded behind already-built
 * structure from `activeCam` while clearly visible from another canonical top corner
 * (i.e. back-side / far-side pieces that should wait until the model rotates around
 * instead of being attached blindly behind walls).
 */
export function findCameraOccludedBackSideParts(
  candidateIndices: readonly number[],
  boxes: readonly WorldBox[],
  builtOccluders: ReadonlyArray<WorldBox | OccluderBox>,
  activeCam: StudioCameraPose,
): Set<number> {
  const occluded = new Set<number>();
  if (builtOccluders.length < 3 || candidateIndices.length === 0 || activeCam.side === 'bottom') {
    return occluded;
  }

  const activeProj = buildViewOccluderProjections(builtOccluders, activeCam.az, activeCam.el);
  const altAngles = [
    (activeCam.az + 90) % 360,
    (activeCam.az + 180) % 360,
    (activeCam.az + 270) % 360,
  ];
  let altProjs: Array<{ az: number; proj: ReturnType<typeof buildViewOccluderProjections> }> | null = null;

  for (let i = 0; i < candidateIndices.length; i++) {
    const idx = candidateIndices[i];
    const b = boxes[idx];
    if (!b) continue;
    const curVis = evaluateStepVisibilityWithProj(
      [b],
      activeProj,
      builtOccluders.length,
      activeCam.az,
      activeCam.el,
    ).visibility;
    if (curVis >= 0.62) continue;

    if (!altProjs) {
      altProjs = altAngles.map((az) => ({
        az,
        proj: buildViewOccluderProjections(builtOccluders, az, activeCam.el),
      }));
    }
    let bestOtherVis = 0;
    for (let j = 0; j < altProjs.length; j++) {
      const v = evaluateStepVisibilityWithProj(
        [b],
        altProjs[j].proj,
        builtOccluders.length,
        altProjs[j].az,
        activeCam.el,
      ).visibility;
      if (v > bestOtherVis) bestOtherVis = v;
    }
    if (bestOtherVis >= Math.max(0.75, curVis + 0.22)) {
      occluded.add(idx);
    }
  }

  return occluded;
}

/**
 * Frontier ordering comparator that preserves strict bottom-up layering and
 * wheel-last ordering while preferring the currently camera-facing corner/side
 * within the same vertical build band (minimizing unnecessary camera rotations).
 */
export function findComponentBridgingCandidates(
  frontier: readonly number[],
  placedBeforeStep: ReadonlySet<number>,
  adjacency: readonly (readonly number[])[],
): ReadonlySet<number> | undefined {
  if (placedBeforeStep.size < 2 || frontier.length === 0) return undefined;

  const compId = new Map<number, number>();
  let nextComp = 0;
  for (const start of placedBeforeStep) {
    if (compId.has(start)) continue;
    const cid = nextComp++;
    const queue: number[] = [start];
    compId.set(start, cid);
    for (let head = 0; head < queue.length; head++) {
      const cur = queue[head];
      for (const nb of adjacency[cur] ?? []) {
        if (placedBeforeStep.has(nb) && !compId.has(nb)) {
          compId.set(nb, cid);
          queue.push(nb);
        }
      }
    }
  }

  if (nextComp < 2) return undefined;

  let maxTouched = 0;
  const counts = new Map<number, number>();
  for (const idx of frontier) {
    const touched = new Set<number>();
    for (const nb of adjacency[idx] ?? []) {
      const cid = compId.get(nb);
      if (cid !== undefined) touched.add(cid);
    }
    if (touched.size >= 2) {
      counts.set(idx, touched.size);
      if (touched.size > maxTouched) maxTouched = touched.size;
    }
  }

  if (maxTouched < 2) return undefined;

  const best = new Set<number>();
  for (const [idx, count] of counts) {
    if (count === maxTouched) best.add(idx);
  }
  return best;
}

/**
 * Defers tall upright wall-spanning parts (doors, tall windows, tall wall panels, tall pillars
 * with height >= 48 LDU = 2+ bricks) until surrounding walls reach one brick below their top
 * (`max[1] - 24`), or until their lowest direct physical dependent needs them.
 *
 * Building around doorway/window openings first keeps the interior and rear walls completely
 * unobstructed during lower layers, then drops the tall part cleanly into its slot right
 * before any lintel or upper course bridges over its top.
 */
export function computeTallPartDeferredLayerY(
  boxes: readonly WorldBox[],
  adj: readonly (readonly number[])[],
  belowMap: readonly (readonly number[])[],
  claddingFlags: readonly boolean[],
  existingLayerY: readonly number[],
  scopeIndices?: readonly number[],
): Map<number, number> {
  const TALL_HEIGHT_MIN_LDU = 48;
  const deferred = new Map<number, number>();
  const indices = scopeIndices ?? boxes.map((_, i) => i);
  const scopeSet = scopeIndices ? new Set<number>(scopeIndices) : null;

  // Build reverse belowMap (vertical dependents resting on top of part i)
  const aboveMap = new Map<number, number[]>();
  for (const u of indices) {
    const belows = belowMap[u];
    if (!belows) continue;
    for (const sup of belows) {
      if (scopeSet && !scopeSet.has(sup)) continue;
      let list = aboveMap.get(sup);
      if (!list) {
        list = [];
        aboveMap.set(sup, list);
      }
      list.push(u);
    }
  }

  for (const i of indices) {
    if (claddingFlags[i]) continue;
    const b = boxes[i];
    if (!b) continue;
    const height = b.max[1] - b.min[1];
    if (height < TALL_HEIGHT_MIN_LDU) continue;

    let targetY = b.max[1] - 24;

    // Never defer past any part that rests directly on top of this tall part
    const above = aboveMap.get(i);
    if (above) {
      for (const u of above) {
        const bu = boxes[u];
        if (bu) targetY = Math.min(targetY, bu.min[1] - 8);
      }
    }

    // Never defer past a shorter laterally attached fixture whose only support is this tall part
    const nbs = adj[i] || [];
    for (const u of nbs) {
      if (scopeSet && !scopeSet.has(u)) continue;
      const bu = boxes[u];
      if (!bu) continue;
      if (bu.max[1] - bu.min[1] >= TALL_HEIGHT_MIN_LDU) continue;
      if (bu.min[1] <= b.min[1] + 4) continue;
      const uBelows = belowMap[u] || [];
      const hasIndependentLowerSupport = uBelows.some(
        (sup) => sup !== i && (!scopeSet || scopeSet.has(sup)),
      );
      if (!hasIndependentLowerSupport) {
        targetY = Math.min(targetY, bu.min[1]);
      }
    }

    if (targetY > existingLayerY[i] + 4) {
      deferred.set(i, targetY);
    }
  }

  return deferred;
}

export function compareFrontierCandidates(
  a: DynamicPartDescriptor,
  b: DynamicPartDescriptor,
  activeCorner: StudioCornerId,
  refBounds: WorldBox,
  sameSkuBandCounts?: ReadonlyMap<string, number>,
  avoidableOverhangSet?: ReadonlySet<number>,
  cameraOccludedSet?: ReadonlySet<number>,
  bridgingCandidatesSet?: ReadonlySet<number>,
  unstableSet?: ReadonlySet<number>,
  activeFeatureId?: number | null,
): number {
  const wa = a.role === 'wheel' ? 1 : 0;
  const wb = b.role === 'wheel' ? 1 : 0;
  if (wa !== wb) return wa - wb;

  // When placedBeforeStep currently has multiple disconnected components (e.g. a
  // Step 1 co-planar floor pair), immediately prioritize frontier pieces that
  // physically bridge those components together into a single connected assembly.
  if (bridgingCandidatesSet && bridgingCandidatesSet.size > 0) {
    const brA = bridgingCandidatesSet.has(a.index) ? 1 : 0;
    const brB = bridgingCandidatesSet.has(b.index) ? 1 : 0;
    if (brA !== brB) return brB - brA;
  }

  // Coarse vertical band (16 LDU = 2 plates) keeps strict bottom-up construction
  // while letting camera-facing side finish cleanly before turning to the far side.
  // Camera-occluded back-side parts defer by up to 3 bands (48 LDU = 2 bricks) so
  // clearly visible front-side work finishes first and occluded back-side pieces
  // batch together for a clean model rotation.
  const occA = cameraOccludedSet?.has(a.index) ? 1 : 0;
  const occB = cameraOccludedSet?.has(b.index) ? 1 : 0;
  const bandA = Math.round(a.layerY / 16) + occA * 3;
  const bandB = Math.round(b.layerY / 16) + occB * 3;
  if (bandA !== bandB) return bandA - bandB;
  if (occA !== occB) return occA - occB;

  // Place low bricks/plates on this floor before towering panels/windows (>=48 LDU)
  // so tall foreground walls never prematurely hide interior or back-side pieces.
  const tallA = a.box.max[1] - a.box.min[1] >= 48 ? 1 : 0;
  const tallB = b.box.max[1] - b.box.min[1] >= 48 ? 1 : 0;
  if (tallA !== tallB) return tallA - tallB;

  // Prefer solidly supported pieces before avoidably overhanging pieces that still
  // have unplaced lower support sitting directly underneath them.
  if (avoidableOverhangSet) {
    const ovA = avoidableOverhangSet.has(a.index) ? 1 : 0;
    const ovB = avoidableOverhangSet.has(b.index) ? 1 : 0;
    if (ovA !== ovB) return ovA - ovB;
  }

  // Prefer statically stable placements before heavy cantilevers or tip-over pieces.
  if (unstableSet && unstableSet.size > 0) {
    const unA = unstableSet.has(a.index) ? 1 : 0;
    const unB = unstableSet.has(b.index) ? 1 : 0;
    if (unA !== unB) return unA - unB;
  }

  const bucketA = cameraCornerBucket(a.box, activeCorner, refBounds);
  const bucketB = cameraCornerBucket(b.box, activeCorner, refBounds);
  if (bucketA !== bucketB) return bucketA - bucketB;

  // Soft geometric feature continuity: finish the active structural community in
  // this layer band before jumping to an unrelated feature at the same elevation.
  if (typeof activeFeatureId === 'number') {
    const featA = a.featureId === activeFeatureId ? 1 : 0;
    const featB = b.featureId === activeFeatureId ? 1 : 0;
    if (featA !== featB) return featB - featA;
  }

  if (a.isCladding !== b.isCladding) return a.isCladding ? 1 : -1;

  const fineA = Math.round(a.layerY / 8);
  const fineB = Math.round(b.layerY / 8);
  if (fineA !== fineB) return fineA - fineB;

  // Slightly favor starting on a SKU that has multiple ready pieces in this band
  // so repeated pieces group naturally together.
  if (sameSkuBandCounts) {
    const cntA = sameSkuBandCounts.get(a.sku) ?? 1;
    const cntB = sameSkuBandCounts.get(b.sku) ?? 1;
    const multiA = cntA >= 2 ? 1 : 0;
    const multiB = cntB >= 2 ? 1 : 0;
    if (multiA !== multiB) return multiB - multiA;
  }

  const dotBucketA = Math.round(cornerAlignmentDot(a.box, activeCorner, refBounds) * 6);
  const dotBucketB = Math.round(cornerAlignmentDot(b.box, activeCorner, refBounds) * 6);
  if (dotBucketA !== dotBucketB) return dotBucketB - dotBucketA;

  return a.partId.localeCompare(b.partId);
}

/**
 * Builds a memoized check for whether an unplaced prerequisite part `u` is
 * physically grounded in `placed` (either directly touching a placed part, or
 * resting atop a chain of unplaced `belowMap` prerequisites that reaches `placed`).
 *
 * Why: Blocking an upper bridge/floor on an unplaced lower part `u` is only
 * valid when `u` can itself be placed while connected to `placed`. If `u` is
 * NOT connected to `placed` (e.g., underside plates beneath an unplaced train
 * floor, or a second separate baseplate), blocking the bridge would force `u`
 * to be placed detached/floating before the bridge. Letting the bridge attach
 * to `placed` first immediately connects `u` to the model for the next step.
 */
export function createGroundedPrereqChecker(
  adjacency: readonly (readonly number[])[],
  belowMap: readonly (readonly number[])[],
  placed: ReadonlySet<number>,
  remaining: ReadonlySet<number>,
): (partIdx: number) => boolean {
  const memo = new Map<number, boolean>();
  const visiting = new Set<number>();

  const isGrounded = (u: number): boolean => {
    if (!remaining.has(u)) return false;
    const cached = memo.get(u);
    if (cached !== undefined) return cached;
    if (visiting.has(u)) return false; // Defensive cycle guard
    visiting.add(u);

    let grounded = false;
    for (const nb of adjacency[u] ?? []) {
      if (placed.has(nb)) {
        grounded = true;
        break;
      }
    }
    if (!grounded) {
      for (const lower of belowMap[u] ?? []) {
        if (remaining.has(lower) && isGrounded(lower)) {
          grounded = true;
          break;
        }
      }
    }

    visiting.delete(u);
    memo.set(u, grounded);
    return grounded;
  };

  return isGrounded;
}

/**
 * Enforces strict step connectivity so disconnected pieces are never grouped
 * into the same step:
 *
 * - On Step 1 (`placedBeforeStep.size === 0`): every added piece must
 *   physically touch at least one piece already chosen for this step
 *   (`placedInStep`), so Step 1 forms a single connected assembly.
 * - On Steps 2+ when `anchor` connects to `placedBeforeStep` (normal build):
 *   every added piece must also physically connect to `placedBeforeStep`, so
 *   every piece in the step snaps directly onto the already-built model.
 * - On Steps 2+ when `anchor` does NOT connect to `placedBeforeStep` (only
 *   reached in fallback for genuinely disconnected model islands): every added
 *   piece must physically touch `placedInStep` (staying strictly inside
 *   `anchor`'s own connected island) and must NOT touch `placedBeforeStep`.
 */
export function isCandidateConnectedForStep(
  candIdx: number,
  anchorConnectedToPrev: boolean,
  adjacency: readonly (readonly number[])[],
  placedBeforeStep: ReadonlySet<number>,
  placedInStep: ReadonlySet<number>,
): boolean {
  const nbs = adjacency[candIdx] ?? [];
  if (placedBeforeStep.size === 0) {
    return nbs.some((nb) => placedInStep.has(nb));
  }
  if (anchorConnectedToPrev) {
    return nbs.some((nb) => placedBeforeStep.has(nb));
  }
  // Disconnected-island fallback: only grow anchor's own connected island
  let touchesStep = false;
  for (const nb of nbs) {
    if (placedBeforeStep.has(nb)) return false;
    if (placedInStep.has(nb)) touchesStep = true;
  }
  return touchesStep;
}

function areBoxesEdgeAdjacent(a: WorldBox, b: WorldBox): boolean {
  const ovX = Math.min(a.max[0], b.max[0]) - Math.max(a.min[0], b.min[0]);
  const ovZ = Math.min(a.max[2], b.max[2]) - Math.max(a.min[2], b.min[2]);
  const gapX = Math.max(0, Math.max(a.min[0], b.min[0]) - Math.min(a.max[0], b.max[0]));
  const gapZ = Math.max(0, Math.max(a.min[2], b.min[2]) - Math.min(a.max[2], b.max[2]));
  return (ovX >= 3.0 && gapZ <= 2.0) || (ovZ >= 3.0 && gapX <= 2.0);
}

/**
 * Identifies the minimal co-planar floor-plane partner(s) of Step 1's `anchor`
 * that sit directly underneath a SINGLE immediate Step 2 upper bridging piece
 * `U` (`U ∈ adj[anchor]`) which would otherwise awkwardly overhang `anchor`
 * (< 55% footprint supported by `anchor` alone).
 *
 * Physical / manual-craft invariants:
 * - Never lays out loose disconnected pieces on Step 1 when `anchor` already has
 *   a well-supported connected upper structural piece (`>= 55%` on `anchor`) that
 *   can attach cleanly without overhanging.
 * - Never unions partners across multiple different bridges — all returned
 *   partners sit directly underneath ONE unblocked Step 2 bridge `U` so every
 *   piece placed in Step 1 is guaranteed to be connected together in Step 2.
 * - Strongly prefers limiting Step 1 to **2 pieces total** (`anchor` + 1
 *   co-planar partner), falling back to at most 2 partners (3 pieces total)
 *   only when no single partner can support any immediate bridge without
 *   avoidable overhang.
 */
export function findCoPlanarFloorFoundation(
  anchor: number,
  scopeRemaining: ReadonlySet<number>,
  boxes: readonly WorldBox[],
  adjacency: readonly (readonly number[])[],
  roles: readonly string[],
  claddingFlags: readonly boolean[],
  belowMap: readonly (readonly number[])[],
  isExcluded?: (idx: number) => boolean,
): Set<number> {
  const empty = new Set<number>();
  const ba = boxes[anchor];
  if (!ba) return empty;
  const anchorRole = roles[anchor];
  if (
    anchorRole === 'wheel' ||
    anchorRole === 'pin' ||
    anchorRole === 'figure' ||
    anchorRole === 'wheel_holder' ||
    claddingFlags[anchor]
  ) {
    return empty;
  }

  let baseFloorY = Infinity;
  for (const i of scopeRemaining) {
    const r = roles[i];
    if (r === 'wheel' || r === 'pin' || r === 'figure' || claddingFlags[i]) continue;
    const b = boxes[i];
    if (b && b.min[1] < baseFloorY) baseFloorY = b.min[1];
  }
  if (!Number.isFinite(baseFloorY) || ba.min[1] > baseFloorY + 4.5) {
    return empty;
  }

  const MAX_DISCONNECTED_PARTNERS = 2;

  interface BridgeCandidate {
    bridge: number;
    partners: number[];
    isComplete: boolean;
    allEdgeAdjacent: boolean;
    combinedSupport: number;
  }

  const candidates: BridgeCandidate[] = [];

  for (const u of adjacency[anchor] ?? []) {
    if (!scopeRemaining.has(u) || isExcluded?.(u)) continue;
    const ur = roles[u];
    if (ur === 'wheel' || ur === 'pin' || ur === 'figure' || claddingFlags[u]) continue;
    const bu = boxes[u];
    if (!bu) continue;
    // U must sit directly on top of anchor
    if (bu.min[1] < ba.max[1] - 4.5 || bu.min[1] > ba.max[1] + 4.5) continue;
    if (bu.center[1] <= ba.center[1] + 2.0) continue;

    const ovX = Math.min(bu.max[0], ba.max[0]) - Math.max(bu.min[0], ba.min[0]);
    const ovZ = Math.min(bu.max[2], ba.max[2]) - Math.max(bu.min[2], ba.min[2]);
    if (ovX < 3.0 || ovZ < 3.0) continue;

    const uArea = Math.max(1, (bu.max[0] - bu.min[0]) * (bu.max[2] - bu.min[2]));
    const anchorSupportRatio = (ovX * ovZ) / uArea;

    // If anchor already has a well-supported unblocked upper piece (>= 55%), Step 1
    // does not need to lay out disconnected loose pieces on the table at all.
    if (anchorSupportRatio >= 0.55) {
      const hasOtherPrereqs = (belowMap[u] ?? []).some(
        (b) => b !== anchor && scopeRemaining.has(b) && !isExcluded?.(b),
      );
      if (!hasOtherPrereqs) {
        return empty;
      }
      continue;
    }

    const underU: Array<{ idx: number; supportRatio: number; edgeAdjacent: boolean }> = [];
    const underUSet = new Set<number>();

    for (const q of adjacency[u] ?? []) {
      if (q === anchor || !scopeRemaining.has(q) || isExcluded?.(q)) continue;
      const qr = roles[q];
      if (qr === 'wheel' || qr === 'pin' || qr === 'figure' || qr === 'wheel_holder' || claddingFlags[q]) continue;
      if ((belowMap[q] ?? []).some((b) => scopeRemaining.has(b) && !isExcluded?.(b))) continue;
      const bq = boxes[q];
      if (!bq) continue;
      // Strictly co-planar with anchor (same table plane & same top contact plane)
      if (Math.abs(bq.min[1] - ba.min[1]) > 1.5) continue;
      if (Math.abs(bq.max[1] - ba.max[1]) > 1.5) continue;

      const qOvX = Math.min(bu.max[0], bq.max[0]) - Math.max(bu.min[0], bq.min[0]);
      const qOvZ = Math.min(bu.max[2], bq.max[2]) - Math.max(bu.min[2], bq.min[2]);
      if (qOvX < 3.0 || qOvZ < 3.0) continue;

      underUSet.add(q);
      underU.push({
        idx: q,
        supportRatio: (qOvX * qOvZ) / uArea,
        edgeAdjacent: areBoxesEdgeAdjacent(ba, bq),
      });
    }

    if (underU.length === 0) continue;

    // Ensure U has no unplaced non-coplanar prerequisites that would prevent U
    // from being placed immediately in Step 2.
    const blockedByOtherPrereq = (belowMap[u] ?? []).some(
      (b) => b !== anchor && !underUSet.has(b) && scopeRemaining.has(b) && !isExcluded?.(b),
    );
    if (blockedByOtherPrereq) continue;

    // Prefer a single partner (2 pieces total in Step 1) whenever possible:
    // 1. If U has exactly 1 co-planar partner, take it directly.
    // 2. If U has 2+ co-planar partners, check if a single edge-adjacent partner
    //    already brings U to >= 55% support (eliminating avoidable overhang with just 2 pieces).
    if (underU.length === 1) {
      const p = underU[0];
      candidates.push({
        bridge: u,
        partners: [p.idx],
        isComplete: true,
        allEdgeAdjacent: p.edgeAdjacent,
        combinedSupport: anchorSupportRatio + p.supportRatio,
      });
      continue;
    }

    const sufficientSingle = underU
      .filter((p) => p.edgeAdjacent && anchorSupportRatio + p.supportRatio >= 0.55)
      .sort((a, b) => b.supportRatio - a.supportRatio || a.idx - b.idx);

    if (sufficientSingle.length > 0) {
      const p = sufficientSingle[0];
      candidates.push({
        bridge: u,
        partners: [p.idx],
        isComplete: false,
        allEdgeAdjacent: true,
        combinedSupport: anchorSupportRatio + p.supportRatio,
      });
      continue;
    }

    // Fallback when no single edge-adjacent partner reaches 55% for this bridge:
    // pick the smallest subset (at most MAX_DISCONNECTED_PARTNERS = 2 -> 3 pieces total)
    // under this single bridge U that brings U to >= 55% support.
    const sorted = underU
      .slice()
      .sort(
        (a, b) =>
          (b.edgeAdjacent ? 1 : 0) - (a.edgeAdjacent ? 1 : 0) ||
          b.supportRatio - a.supportRatio ||
          a.idx - b.idx,
      );
    const picked: typeof underU = [];
    let support = anchorSupportRatio;
    for (const p of sorted) {
      if (picked.length >= MAX_DISCONNECTED_PARTNERS) break;
      picked.push(p);
      support += p.supportRatio;
      if (support >= 0.55) break;
    }
    if (picked.length > 0 && (support >= 0.55 || picked.length === underU.length)) {
      candidates.push({
        bridge: u,
        partners: picked.map((p) => p.idx),
        isComplete: picked.length === underU.length,
        allEdgeAdjacent: picked.every((p) => p.edgeAdjacent),
        combinedSupport: support,
      });
    }
  }

  if (candidates.length === 0) return empty;

  candidates.sort((a, b) => {
    // 1. Strongly prefer 1 partner (2 pieces total in Step 1)
    if (a.partners.length !== b.partners.length) return a.partners.length - b.partners.length;
    // 2. Prefer a bridge whose floor support is 100% complete in Step 1
    if (a.isComplete !== b.isComplete) return a.isComplete ? -1 : 1;
    // 3. Prefer edge-adjacent partners touching anchor cleanly on the table
    if (a.allEdgeAdjacent !== b.allEdgeAdjacent) return a.allEdgeAdjacent ? -1 : 1;
    // 4. Prefer stronger total support for the Step 2 bridge
    if (Math.abs(a.combinedSupport - b.combinedSupport) > 0.02) {
      return b.combinedSupport - a.combinedSupport;
    }
    return a.bridge - b.bridge;
  });

  return new Set(candidates[0].partners);
}

/**
 * Identifies unplaced, ungrounded lower structural support pieces sitting
 * directly underneath an overhanging `anchor` on Steps 2+ so the bridging piece
 * and its lower support are combined into the same step instead of leaving an
 * overhang on Step N and forcing a lower plate to be tucked underneath on
 * Step N+1.
 *
 * Guards against pulling genuine hidden underside attachments (such as bogie
 * turntables or underside reinforcement tucked strictly beneath a deck):
 * - Only considers structural pieces (not wheels, pins, figures, wheel holders,
 *   or cladding) with compact height (<= 24 LDU) and no unplaced lower prereqs.
 * - Requires the lower piece to be disconnected from `placedBeforeStep` (if it
 *   already touched `placedBeforeStep`, normal bottom-up ordering places it
 *   before `anchor` anyway).
 * - Requires the lower piece to extend visibly beyond `anchor` and
 *   `placedBeforeStep` (< 60% covered by `anchor`, < 65% total overhead cover)
 *   so hidden underside attachments remain deferred to flipped underside steps.
 */
export function findOverhangSupportPartners(
  anchor: number,
  placedBeforeStep: ReadonlySet<number>,
  scopeRemaining: ReadonlySet<number>,
  boxes: readonly WorldBox[],
  adjacency: readonly (readonly number[])[],
  roles: readonly string[],
  claddingFlags: readonly boolean[],
  belowMap: readonly (readonly number[])[],
  isExcluded?: (idx: number) => boolean,
): Set<number> {
  const partners = new Set<number>();
  if (placedBeforeStep.size === 0) return partners;
  const ba = boxes[anchor];
  if (!ba) return partners;
  const anchorRole = roles[anchor];
  if (
    anchorRole === 'wheel' ||
    anchorRole === 'pin' ||
    anchorRole === 'figure' ||
    anchorRole === 'wheel_holder' ||
    claddingFlags[anchor]
  ) {
    return partners;
  }
  if (!(adjacency[anchor] ?? []).some((nb) => placedBeforeStep.has(nb))) {
    return partners;
  }

  for (const q of adjacency[anchor] ?? []) {
    if (q === anchor || !scopeRemaining.has(q) || placedBeforeStep.has(q)) continue;
    if (isExcluded?.(q)) continue;
    const qr = roles[q];
    if (
      qr === 'wheel' ||
      qr === 'pin' ||
      qr === 'figure' ||
      qr === 'wheel_holder' ||
      claddingFlags[q]
    ) {
      continue;
    }
    const bq = boxes[q];
    if (!bq) continue;
    // Compact plate or single-brick height only; never pull in tall walls/panels
    if (bq.max[1] - bq.min[1] > 24.5) continue;
    // Must sit directly underneath anchor
    if (bq.max[1] < ba.min[1] - 4.5 || bq.max[1] > ba.min[1] + 4.5) continue;
    if (bq.center[1] >= ba.center[1] - 2.0) continue;

    const ovX = Math.min(ba.max[0], bq.max[0]) - Math.max(ba.min[0], bq.min[0]);
    const ovZ = Math.min(ba.max[2], bq.max[2]) - Math.max(ba.min[2], bq.min[2]);
    if (ovX < 3.0 || ovZ < 3.0) continue;

    // Must NOT already touch placedBeforeStep (grounded lower supports are placed before anchor)
    if ((adjacency[q] ?? []).some((nb) => placedBeforeStep.has(nb))) continue;

    // Must have no unplaced non-excluded lower prerequisites in scopeRemaining
    if (
      (belowMap[q] ?? []).some(
        (u) => scopeRemaining.has(u) && !placedBeforeStep.has(u) && !isExcluded?.(u),
      )
    ) {
      continue;
    }

    // Must extend visibly beyond anchor & placedBeforeStep (not a hidden underside attachment)
    const qArea = Math.max(1, (bq.max[0] - bq.min[0]) * (bq.max[2] - bq.min[2]));
    const anchorCoverArea = ovX * ovZ;
    if (anchorCoverArea / qArea >= 0.6) continue;

    let totalCoverArea = anchorCoverArea;
    for (const pIdx of placedBeforeStep) {
      const bp = boxes[pIdx];
      if (!bp) continue;
      if (bp.min[1] < bq.max[1] - 4.5 || bp.min[1] > bq.max[1] + 24) continue;
      if (bp.center[1] <= bq.center[1] + 2.0) continue;
      const pOvX = Math.min(bp.max[0], bq.max[0]) - Math.max(bp.min[0], bq.min[0]);
      const pOvZ = Math.min(bp.max[2], bq.max[2]) - Math.max(bp.min[2], bq.min[2]);
      if (pOvX > 2 && pOvZ > 2) {
        totalCoverArea += pOvX * pOvZ;
      }
    }
    if (totalCoverArea / qArea >= 0.65) continue;

    partners.add(q);
  }

  return partners;
}

const SAME_STEP_VERTICAL_OCCLUSION_LIMIT = 0.65;

/**
 * Computes the fraction [0, 1] of `targetBox`'s horizontal (XZ) footprint covered by
 * boxes in `coverBoxes` that sit directly over it along the camera-facing vertical
 * direction (`side === 'bottom'` checks coverage from below; otherwise from above).
 * Uses a 4x4 stratified XZ sample grid so multiple adjacent/overlapping cover plates
 * never double-count area.
 */
export function computeSameStepVerticalCoverage(
  targetBox: WorldBox,
  coverBoxes: readonly WorldBox[],
  side: 'top' | 'bottom' = 'top',
): number {
  const minX = targetBox.min[0];
  const maxX = targetBox.max[0];
  const minZ = targetBox.min[2];
  const maxZ = targetBox.max[2];
  const spanX = maxX - minX;
  const spanZ = maxZ - minZ;
  if (spanX < 1 || spanZ < 1) return 0;

  const occluders: WorldBox[] = [];
  for (const cb of coverBoxes) {
    if (cb === targetBox) continue;
    const isOver =
      side === 'bottom'
        ? cb.max[1] <= targetBox.min[1] + 4.5 && cb.center[1] < targetBox.center[1] - 2.0
        : cb.min[1] >= targetBox.max[1] - 4.5 && cb.center[1] > targetBox.center[1] + 2.0;
    if (!isOver) continue;
    const ovX = Math.min(cb.max[0], maxX) - Math.max(cb.min[0], minX);
    const ovZ = Math.min(cb.max[2], maxZ) - Math.max(cb.min[2], minZ);
    if (ovX > 1 && ovZ > 1) {
      occluders.push(cb);
    }
  }
  if (occluders.length === 0) return 0;

  const N = 4;
  let covered = 0;
  for (let ix = 0; ix < N; ix++) {
    const sx = minX + ((ix + 0.5) / N) * spanX;
    for (let iz = 0; iz < N; iz++) {
      const sz = minZ + ((iz + 0.5) / N) * spanZ;
      for (const cb of occluders) {
        if (
          sx >= cb.min[0] - 0.25 &&
          sx <= cb.max[0] + 0.25 &&
          sz >= cb.min[2] - 0.25 &&
          sz <= cb.max[2] + 0.25
        ) {
          covered++;
          break;
        }
      }
    }
  }
  return covered / (N * N);
}

/**
 * Returns true if adding `candBox` to a step containing `stepBoxes` would leave either
 * `candBox` or any existing box in `stepBoxes` heavily hidden (>= 65% covered) along the
 * camera's vertical viewing direction (`top` or `bottom`).
 */
export function wouldCauseSameStepVerticalOcclusion(
  candBox: WorldBox,
  stepBoxes: readonly WorldBox[],
  side: 'top' | 'bottom' = 'top',
): boolean {
  if (stepBoxes.length === 0) return false;
  if (computeSameStepVerticalCoverage(candBox, stepBoxes, side) >= SAME_STEP_VERTICAL_OCCLUSION_LIMIT) {
    return true;
  }
  let withCand: WorldBox[] | null = null;
  for (const existing of stepBoxes) {
    const candOverExisting =
      side === 'bottom'
        ? candBox.max[1] <= existing.min[1] + 4.5 && candBox.center[1] < existing.center[1] - 2.0
        : candBox.min[1] >= existing.max[1] - 4.5 && candBox.center[1] > existing.center[1] + 2.0;
    if (!candOverExisting) continue;
    const ovX = Math.min(candBox.max[0], existing.max[0]) - Math.max(candBox.min[0], existing.min[0]);
    const ovZ = Math.min(candBox.max[2], existing.max[2]) - Math.max(candBox.min[2], existing.min[2]);
    if (ovX <= 1 || ovZ <= 1) continue;
    if (!withCand) withCand = [...stepBoxes, candBox];
    if (computeSameStepVerticalCoverage(existing, withCand, side) >= SAME_STEP_VERTICAL_OCCLUSION_LIMIT) {
      return true;
    }
  }
  return false;
}

/**
 * Returns true when placing `idx` right now would leave it significantly overhanging
 * (< 50% of its horizontal footprint supported by `placedBeforeStep`, and < 65% of
 * its total underlying support placed) WHILE unplaced lower support parts still exist
 * directly underneath `idx` in `remaining`.
 *
 * Intentional cantilevers (wings, spoilers, eaves with nothing underneath them) have
 * zero unplaced underlying support and return `false`.
 */
export function hasAvoidableOverhang(
  idx: number,
  boxes: readonly WorldBox[],
  adjacency: readonly (readonly number[])[],
  placedBeforeStep: ReadonlySet<number>,
  remaining: ReadonlySet<number>,
  roles: readonly string[],
  claddingFlags: readonly boolean[],
): boolean {
  const b = boxes[idx];
  if (!b || placedBeforeStep.size === 0) return false;
  const area = Math.max(1, (b.max[0] - b.min[0]) * (b.max[2] - b.min[2]));
  let placedSupportArea = 0;
  let unplacedSupportArea = 0;

  for (const nb of adjacency[idx] ?? []) {
    const r = roles[nb];
    if (r === 'wheel' || r === 'pin' || r === 'figure' || claddingFlags[nb]) continue;
    const bn = boxes[nb];
    if (!bn) continue;
    // Must sit directly underneath idx
    if (bn.max[1] < b.min[1] - 4.5 || bn.max[1] > b.min[1] + 4.5) continue;
    if (bn.center[1] >= b.center[1] - 2.0) continue;

    const ovX = Math.min(b.max[0], bn.max[0]) - Math.max(b.min[0], bn.min[0]);
    const ovZ = Math.min(b.max[2], bn.max[2]) - Math.max(b.min[2], bn.min[2]);
    if (ovX < 3.0 || ovZ < 3.0) continue;

    const ovArea = ovX * ovZ;
    if (placedBeforeStep.has(nb)) {
      placedSupportArea += ovArea;
    } else if (remaining.has(nb)) {
      unplacedSupportArea += ovArea;
    }
  }

  if (unplacedSupportArea <= 4) return false;
  const placedRatio = placedSupportArea / area;
  const coveredShare = placedSupportArea / (placedSupportArea + unplacedSupportArea);
  return placedRatio < 0.55 && coveredShare < 0.65;
}

/**
 * Estimates the contiguous/structured run size of `anchor.sku` currently ready
 * in the same layer & camera-facing zone so large uniform runs can be split evenly.
 */
function estimateReadyStructuredRunSize(
  anchor: DynamicPartDescriptor,
  initialCandidates: readonly number[],
  parts: readonly DynamicPartDescriptor[],
  modelBounds: WorldBox,
  refBounds: WorldBox,
  maxSpread: number,
): number {
  const anchorBox = anchor.box;
  const maxStructuredDist = Math.max(maxSpread * 1.45, COMPACT_PAIR_MAX_DIST_LDU);
  const sameSku = initialCandidates.filter((i) => {
    const p = parts[i];
    if (p.sku !== anchor.sku) return false;
    if (areOnOppositeWalls(anchorBox, p.box, refBounds, true)) return false;
    const d = Math.hypot(
      p.box.center[0] - anchorBox.center[0],
      p.box.center[1] - anchorBox.center[1],
      p.box.center[2] - anchorBox.center[2],
    );
    return d <= maxStructuredDist;
  });

  const accepted: WorldBox[] = [anchorBox];
  const pool = new Set(sameSku);
  let progressed = true;
  while (progressed) {
    progressed = false;
    for (const idx of Array.from(pool)) {
      const box = parts[idx].box;
      if (classifySameSkuPattern(box, accepted, modelBounds) === 'structured') {
        accepted.push(box);
        pool.delete(idx);
        progressed = true;
      }
    }
  }
  return accepted.length;
}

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

/**
 * Returns true if adding `candidate` to a step that already contains `stepIndices`
 * would combine visually ambiguous same-color counterparts in the same step.
 */
export function wouldIntroduceAmbiguousCounterpart(
  candidate: AmbiguousCounterpartInfo,
  stepIndices: readonly number[],
  parts: readonly AmbiguousCounterpartInfo[],
): boolean {
  for (const sIdx of stepIndices) {
    const existing = parts[sIdx];
    if (existing && areAmbiguousSameColorCounterparts(candidate, existing)) {
      return true;
    }
  }
  return false;
}

/**
 * Dynamic cognitive-budget step selector.
 *
 * Replaces static Few / Balanced / Many limits with:
 * - Cognitive budget (~8.0 units): up to ~8 compact unique pieces when simple,
 *   or up to 10-12 pieces when identical pieces form a structured row/grid/pair.
 * - Strong preference for grouping identical pieces together before mixing types.
 * - Even chunk splitting for large uniform runs (e.g. 16 -> 8 + 8).
 * - Tighter caps (~3-5) for scattered/irregular identical texture pieces.
 * - Gentle Step 1 anchor sizing (1-3 bricks) for clean manual openings.
 * - Spatial face/footprint guards so every step reads cleanly in one frame.
 */
export function selectDynamicStepIndices(options: DynamicStepSelectionOptions): number[] {
  const {
    anchor,
    parts,
    getEligibleCandidates,
    modelBounds,
    builtBounds,
    activeCam,
    isFirstStep,
    totalPartsInScope,
    isSubmodel = false,
    coPlanarFloorPartners,
    overhangSupportPartners,
    cameraOccludedSet,
    pacing,
    layerByLayer = false,
    principalAxes2D,
  } = options;

  const anchorPart = parts[anchor];
  const anchorOccluded = Boolean(cameraOccludedSet && cameraOccludedSet.has(anchor));
  const refBounds = builtBounds ?? modelBounds;
  const modelHorizSpan = Math.max(
    modelBounds.max[0] - modelBounds.min[0],
    modelBounds.max[2] - modelBounds.min[2],
  );
  const pacingSpreadScale = pacing === 'detailed' ? 0.8 : pacing === 'compact' ? 1.35 : 1.0;
  const rawBaseMaxSpread = modelHorizSpan >= 400 ? 120 : (modelHorizSpan <= COMPACT_PAIR_MAX_DIST_LDU ? COMPACT_PAIR_MAX_DIST_LDU : 165);
  const baseMaxSpread = Math.round(rawBaseMaxSpread * pacingSpreadScale);
  const structuredMaxFootprint = Math.round(clamp(Math.max(160, modelHorizSpan * 0.55), 160, 260) * pacingSpreadScale);
  const mixedMaxFootprint = Math.round(
    (modelHorizSpan <= COMPACT_PAIR_MAX_DIST_LDU
      ? Math.max(120, modelHorizSpan)
      : clamp(Math.max(120, modelHorizSpan * 0.42), 120, 185)) * pacingSpreadScale,
  );

  const stepIndices: number[] = [anchor];
  const placedInStep = new Set<number>([anchor]);

  // Step 1 of a model or section starts gently (1-3 foundation bricks),
  // and tiny submodels (<= 6 parts) pace gently so they aren't dumped in 1 step.
  // When Step 1 lays out a co-planar floor foundation to be connected by a single
  // Step 2 bridge, keep it strictly scoped to anchor + its co-planar partner(s)
  // (preferring 2 pieces total, capped at 3).
  const pacingBudget = resolveStepPacingBudget(pacing);
  const hasCoPlanarFloor = isFirstStep && Boolean(coPlanarFloorPartners && coPlanarFloorPartners.size > 0);
  let budget = pacingBudget.cognitiveBudget;
  let maxParts = pacingBudget.maxTotalParts;
  let maxUnique = pacingBudget.maxUniqueSkus;
  if (isFirstStep) {
    if (hasCoPlanarFloor) {
      const targetFloorCount = Math.min(3, 1 + coPlanarFloorPartners!.size);
      budget = targetFloorCount + 0.2;
      maxParts = targetFloorCount;
      maxUnique = targetFloorCount;
    } else {
      const firstCap = totalPartsInScope <= 4 ? 2 : pacingBudget.firstStepMaxParts;
      budget = firstCap;
      maxParts = firstCap;
      maxUnique = firstCap;
    }
  } else if (isSubmodel && totalPartsInScope <= 6) {
    const gentleCap = Math.max(2, Math.ceil(totalPartsInScope / 2));
    budget = gentleCap;
    maxParts = gentleCap;
    maxUnique = gentleCap;
  }

  let spentBudget = 1.0; // Anchor part costs 1.0 cognitive unit
  const skuCounts = new Map<string, number>([[anchorPart.sku, 1]]);
  const skuBoxes = new Map<string, WorldBox[]>([[anchorPart.sku, [anchorPart.box]]]);
  const skuScatteredCounts = new Map<string, number>();

  let stepBounds: WorldBox = expandBoundsWithBox(null, anchorPart.box);
  let anchorRunTarget: number | null = null;
  let splittingLargeRun = false;

  if (!isFirstStep) {
    const rawInitialEligible = getEligibleCandidates(placedInStep);
    const initialEligible = cameraOccludedSet
      ? rawInitialEligible.filter((i) => cameraOccludedSet.has(i) === anchorOccluded)
      : rawInitialEligible;
    const readyRunSize = estimateReadyStructuredRunSize(
      anchorPart,
      initialEligible,
      parts,
      modelBounds,
      refBounds,
      layerByLayer ? baseMaxSpread * 2.2 : baseMaxSpread,
    );
    if (readyRunSize > pacingBudget.maxTotalParts) {
      anchorRunTarget = computeEvenRunTarget(readyRunSize, pacingBudget.maxTotalParts, pacingBudget.preferredRunChunk);
      splittingLargeRun = true;
    } else if (readyRunSize >= 2) {
      anchorRunTarget = readyRunSize;
    }
  }

  while (stepIndices.length < maxParts && spentBudget < budget - 0.05) {
    // If we are intentionally splitting a large uniform run (e.g. 16 -> 8 + 8),
    // finish cleanly at the even chunk boundary without tacking on unrelated parts.
    if (splittingLargeRun && anchorRunTarget !== null) {
      const curAnchorCount = skuCounts.get(anchorPart.sku) ?? 0;
      if (curAnchorCount >= anchorRunTarget) break;
    }

    const rawEligible = getEligibleCandidates(placedInStep);
    if (rawEligible.length === 0) break;

    const evaluated: Array<{
      idx: number;
      cost: number;
      score: number;
      isSameSku: boolean;
      pattern: RepeatPatternKind | null;
    }> = [];

    const maxRepeatInStep = Math.max(...skuCounts.values());

    for (const idx of rawEligible) {
      if (placedInStep.has(idx)) continue;
      const cand = parts[idx];
      const existingOfSku = skuBoxes.get(cand.sku);
      const isSameSku = Boolean(existingOfSku && existingOfSku.length > 0);
      const alreadyScattered = (skuScatteredCounts.get(cand.sku) ?? 0) >= 1;
      const pattern: RepeatPatternKind | null = isSameSku
        ? (alreadyScattered ? 'scattered' : classifySameSkuPattern(cand.box, existingOfSku!, modelBounds, cand.m))
        : null;
      const isCoPlanarPartner = Boolean(coPlanarFloorPartners && coPlanarFloorPartners.has(idx));
      const isOverhangPartner = Boolean(overhangSupportPartners && overhangSupportPartners.has(idx));
      const isStructuralPartner = isCoPlanarPartner || isOverhangPartner;

      // When Step 1 is laying out a co-planar floor foundation to be bridged in Step 2,
      // place ONLY the anchor and its exact co-planar partners so no unbridged loose
      // pieces or prematurely overhanging upper pieces are mixed into Step 1.
      if (hasCoPlanarFloor && !isCoPlanarPartner) {
        continue;
      }

      // When splitting a very large uniform run, keep the chunk purely homogeneous
      // (unless pulling a direct overhang-support partner for the anchor).
      if (splittingLargeRun && !isOverhangPartner && (!isSameSku || cand.sku !== anchorPart.sku || pattern !== 'structured')) {
        continue;
      }

      // Visibility-coherence guard: never mix clearly visible camera-facing parts with
      // camera-occluded back-side parts in the same step (keep back-side parts for their
      // own step so the camera can cleanly rotate around to show them unobstructed).
      if (!isStructuralPartner && cameraOccludedSet && cameraOccludedSet.has(idx) !== anchorOccluded) {
        continue;
      }

      // Same-step vertical visibility guard: never combine a lower part with upper part(s)
      // in the same step if the upper part(s) would cover/hide >= 65% of the lower part
      // (e.g. two side-by-side upper plates sealing over a splice plate underneath them).
      const stepBoxesSoFar = stepIndices.map((sIdx) => parts[sIdx].box);
      if (wouldCauseSameStepVerticalOcclusion(cand.box, stepBoxesSoFar, activeCam.side)) {
        continue;
      }

      // Same-color ambiguous counterpart guard: never combine a perforated/open-stud part
      // (e.g. Technic plate 2x6, 1x1 round plate with open stud) with its solid same-size,
      // same-color counterpart in the same step.
      if (wouldIntroduceAmbiguousCounterpart(cand, stepIndices, parts)) {
        continue;
      }

      // Opposite-wall spatial guard:
      // - Keep hard separation for wide builds (> COMPACT_PAIR_MAX_DIST_LDU = 9 studs),
      //   sideways/exterior cladding (opposite outward faces), and occluded parts.
      // - For compact/medium builds where both parts are upright and unobstructed from
      //   the active camera, allow layer-by-layer multi-wall building (with a soft
      //   same-wall preference in scoring below).
      const isConnectorOrSpecialRole = (role: string) =>
        role === 'pin' || role === 'axle' || role === 'wheel' || role === 'figure';
      const isCompactUnobstructedWall =
        !isFirstStep &&
        !anchorPart.isCladding &&
        !cand.isCladding &&
        !isConnectorOrSpecialRole(anchorPart.role) &&
        !isConnectorOrSpecialRole(cand.role) &&
        !anchorOccluded &&
        !(cameraOccludedSet && cameraOccludedSet.has(idx));
      const allowCompactPair = (isSameSku && pattern === 'structured') || isCompactUnobstructedWall;
      const onStrictOppositeWall = areOnOppositeWalls(anchorPart.box, cand.box, refBounds, false, principalAxes2D);
      if (!isStructuralPartner && areOnOppositeWalls(anchorPart.box, cand.box, refBounds, allowCompactPair, principalAxes2D)) {
        continue;
      }

      // Compute step footprint expansion check
      const nextBounds = expandBoundsWithBox(stepBounds, cand.box);
      const nextSpan = Math.max(
        nextBounds.max[0] - nextBounds.min[0],
        nextBounds.max[2] - nextBounds.min[2],
      );
      const footprintLimit = isSameSku && pattern === 'structured'
        ? structuredMaxFootprint
        : mixedMaxFootprint;

      // Allow adding a part that is itself very wide (e.g. long plate) as long as
      // distance from the current cluster center stays reasonable.
      const candSelfSpan = Math.max(
        cand.box.max[0] - cand.box.min[0],
        cand.box.max[2] - cand.box.min[2],
      );
      const effectiveFootprintLimit = Math.max(footprintLimit, candSelfSpan + 80);
      if (!isStructuralPartner && nextSpan > effectiveFootprintLimit) continue;

      const distToCluster = Math.hypot(
        cand.box.center[0] - stepBounds.center[0],
        cand.box.center[1] - stepBounds.center[1],
        cand.box.center[2] - stepBounds.center[2],
      );
      const maxCandDist = isSameSku && pattern === 'structured'
        ? Math.max(baseMaxSpread * 1.45, COMPACT_PAIR_MAX_DIST_LDU)
        : baseMaxSpread;
      if (!isStructuralPartner && distToCluster > maxCandDist) continue;

      // Cognitive cost calculation
      let cost: number;
      if (isOverhangPartner || isCoPlanarPartner) {
        // Direct structural partner (overhang-support partner clutching under anchor,
        // or Step 1 co-planar floor partner for the Step 2 bridge); keep cost low
        // so it always pairs with anchor in the same step.
        if (!isSameSku && skuCounts.size >= maxUnique) continue;
        cost = isSameSku ? 0.45 : 1.0;
      } else if (isSameSku) {
        if (pattern === 'structured') {
          if (
            anchorRunTarget !== null &&
            cand.sku === anchorPart.sku &&
            (skuCounts.get(cand.sku) ?? 0) >= anchorRunTarget
          ) {
            continue;
          }
          cost = 0.45;
        } else {
          // Scattered identical texture pieces (castle wall greebling, irregular studs):
          // cap around 3-5 total per step so the builder doesn't have to hunt everywhere.
          const curSkuTotal = skuCounts.get(cand.sku) ?? 0;
          const scatteredCap = distToCluster <= 65 ? 5 : 4;
          if (curSkuTotal >= scatteredCap) continue;
          const distPenalty = distToCluster > 65 ? ((distToCluster - 65) / 100) * 0.45 : 0;
          cost = 1.15 + distPenalty;
        }
      } else {
        // New distinct SKU
        if (skuCounts.size >= maxUnique) continue;
        // If we already built a clean structured run of >= 4 identical pieces,
        // avoid cluttering it with unrelated 1x pieces unless very tight.
        const switchSurcharge = maxRepeatInStep >= 4 ? 1.6 : maxRepeatInStep >= 2 ? 0.75 : 0;
        const spreadSurcharge = isCoPlanarPartner
          ? 0
          : distToCluster > 60
            ? ((distToCluster - 60) / 100) * 0.6
            : 0;
        cost = 1.0 + switchSurcharge + spreadSurcharge;
      }

      if (spentBudget + cost > budget + 1e-6) continue;

      // Priority scoring: strongly favor overhang-support partners & structured identical pieces first,
      // then scattered identical pieces, then same shape, then compact camera-side neighbors.
      let score = 0;
      if (isSameSku && pattern === 'structured') {
        score += 170;
      } else if (isSameSku) {
        score += 80;
      } else if (cand.partId === anchorPart.partId) {
        // Same part shape in another color (e.g. alternating stripe/checkerboard)
        const sameShapePattern = classifySameSkuPattern(cand.box, [anchorPart.box], modelBounds, cand.m);
        score += sameShapePattern === 'structured' ? 55 : 30;
      }
      if (cand.role === anchorPart.role) score += 15;
      if (typeof anchorPart.featureId === 'number' && cand.featureId === anchorPart.featureId) {
        score += 24;
      }
      if (onStrictOppositeWall && !isStructuralPartner && !(isSameSku && pattern === 'structured')) {
        score -= 28;
      }
      if (isCoPlanarPartner) score += 40;
      if (isOverhangPartner) score += 220;

      // Prefer extending closely from the existing cluster and same exact height
      let nearestDist = Infinity;
      for (const sIdx of stepIndices) {
        const sb = parts[sIdx].box;
        const d = Math.hypot(
          cand.box.center[0] - sb.center[0],
          cand.box.center[2] - sb.center[2],
        );
        if (d < nearestDist) nearestDist = d;
      }
      score -= nearestDist * 0.45;
      score -= Math.abs(cand.layerY - anchorPart.layerY) * 2.0;

      // Favor staying on the camera-facing corner/side
      score += cornerAlignmentDot(cand.box, activeCam.corner, refBounds) * 18;

      evaluated.push({ idx, cost, score, isSameSku, pattern });
    }

    if (evaluated.length === 0) break;

    evaluated.sort((a, b) => b.score - a.score || a.idx - b.idx);
    const chosen = evaluated[0];
    const chosenPart = parts[chosen.idx];

    stepIndices.push(chosen.idx);
    placedInStep.add(chosen.idx);
    spentBudget += chosen.cost;
    stepBounds = expandBoundsWithBox(stepBounds, chosenPart.box);

    skuCounts.set(chosenPart.sku, (skuCounts.get(chosenPart.sku) ?? 0) + 1);
    const list = skuBoxes.get(chosenPart.sku);
    if (list) list.push(chosenPart.box);
    else skuBoxes.set(chosenPart.sku, [chosenPart.box]);

    if (chosen.isSameSku && chosen.pattern === 'scattered') {
      skuScatteredCounts.set(
        chosenPart.sku,
        (skuScatteredCounts.get(chosenPart.sku) ?? 0) + 1,
      );
    }
  }

  // Trailing-straggler completion: if this step already placed a structured run/grid
  // of >= 2 identical pieces of a SKU (not an intentional large-run split) and only
  // 1–2 directly adjacent/structured pieces of that exact SKU remain eligible at the
  // same elevation to finish the contiguous group, absorb them with a modest grace
  // margin instead of stranding a lone orphan piece for a subsequent step.
  const isTinySubmodel = isSubmodel && totalPartsInScope <= 6;
  if (!isFirstStep && !splittingLargeRun && !isTinySubmodel) {
    const candidateSkus = Array.from(skuCounts.entries())
      .filter(([sku, count]) => count >= 2 && (skuScatteredCounts.get(sku) ?? 0) === 0)
      .sort((a, b) => b[1] - a[1]);

    for (const [sku] of candidateSkus) {
      const existingBoxes = skuBoxes.get(sku);
      if (!existingBoxes || existingBoxes.length < 2) continue;
      const refPartIdx = stepIndices.find((i) => parts[i].sku === sku);
      if (refPartIdx === undefined) continue;
      const refLayerY = parts[refPartIdx].layerY;

      const simPlaced = new Set<number>(placedInStep);
      const simCluster: WorldBox[] = [...existingBoxes];
      const stragglers: number[] = [];
      let tooManyRemaining = false;

      while (true) {
        const eligible = getEligibleCandidates(simPlaced);
        let addedAny = false;
        for (const idx of eligible) {
          if (simPlaced.has(idx)) continue;
          if (cameraOccludedSet && cameraOccludedSet.has(idx) !== cameraOccludedSet.has(anchor)) continue;
          const cand = parts[idx];
          if (cand.sku !== sku) continue;
          if (Math.abs(cand.layerY - refLayerY) > 4) continue;
          if (classifySameSkuPattern(cand.box, simCluster, modelBounds) !== 'structured') continue;
          const simStepBoxes = [...stepIndices, ...stragglers].map((sIdx) => parts[sIdx].box);
          if (wouldCauseSameStepVerticalOcclusion(cand.box, simStepBoxes, activeCam.side)) continue;

          const candSpan = Math.max(
            20,
            cand.box.max[0] - cand.box.min[0],
            cand.box.max[2] - cand.box.min[2],
          );
          const maxAdjGap = Math.max(22, candSpan * 0.6);
          let minGap = Infinity;
          for (const b of simCluster) {
            const gx = axisGap(cand.box.min[0], cand.box.max[0], b.min[0], b.max[0]);
            const gz = axisGap(cand.box.min[2], cand.box.max[2], b.min[2], b.max[2]);
            const g = Math.hypot(gx, gz);
            if (g < minGap) minGap = g;
          }
          if (minGap > maxAdjGap) continue;

          stragglers.push(idx);
          simPlaced.add(idx);
          simCluster.push(cand.box);
          addedAny = true;
          if (stragglers.length > 2) {
            tooManyRemaining = true;
            break;
          }
        }
        if (tooManyRemaining || !addedAny) break;
      }

      if (tooManyRemaining || stragglers.length === 0) continue;
      if (stepIndices.length + stragglers.length > maxParts + 2) continue;
      if (spentBudget + stragglers.length * 0.45 > budget + 1.0 + 1e-6) continue;

      let simBounds = stepBounds;
      let maxSelfSpan = 0;
      for (const idx of stragglers) {
        const b = parts[idx].box;
        simBounds = expandBoundsWithBox(simBounds, b);
        maxSelfSpan = Math.max(maxSelfSpan, b.max[0] - b.min[0], b.max[2] - b.min[2]);
      }
      const nextSpan = Math.max(
        simBounds.max[0] - simBounds.min[0],
        simBounds.max[2] - simBounds.min[2],
      );
      const graceFootprintLimit = Math.max(structuredMaxFootprint + 44, maxSelfSpan + 80);
      if (nextSpan > graceFootprintLimit) continue;

      for (const idx of stragglers) {
        const p = parts[idx];
        stepIndices.push(idx);
        placedInStep.add(idx);
        spentBudget += 0.45;
        stepBounds = expandBoundsWithBox(stepBounds, p.box);
        skuCounts.set(sku, (skuCounts.get(sku) ?? 0) + 1);
        existingBoxes.push(p.box);
      }
    }
  }

  return stepIndices;
}

function makeCornerPose(side: 'top' | 'bottom', corner: StudioCornerId): StudioCameraPose {
  const info = CORNER_LOOKUP.get(corner) ?? CORNER_LOOKUP.get('front_right')!;
  return {
    side,
    corner,
    az: info.az,
    el: side === 'bottom' ? -30 : 30,
  };
}

function cornerYawSteps(a: StudioCornerId, b: StudioCornerId): number {
  const idxA = STUDIO_CORNERS.findIndex((c) => c.id === a);
  const idxB = STUDIO_CORNERS.findIndex((c) => c.id === b);
  if (idxA < 0 || idxB < 0) return 0;
  const diff = Math.abs(idxA - idxB);
  return Math.min(diff, 4 - diff);
}

/**
 * Occlusion-aware sticky camera-corner selector:
 * - Strongly prefers keeping `currentCam` (zero spinning while new bricks remain clearly visible).
 * - Uses exact orthographic ray-AABB visibility against `builtBoxes`, so open top layers,
 *   flat baseplates, and bottom-up walls never cause layer-by-layer spinning.
 * - Rotates to an unobstructed corner only when already-built structure genuinely occludes
 *   the newly placed pieces, or flips to `bottom` only when pieces sit strictly underneath
 *   close overhead structure and are hidden from top views.
 */
export function chooseStickyStepCamera(
  stepBoxes: readonly WorldBox[],
  builtBoxes: readonly WorldBox[],
  builtBounds: WorldBox | null,
  currentCam: StudioCameraPose = DEFAULT_STUDIO_CAMERA,
): StickyCameraResult {
  if (stepBoxes.length === 0 || !builtBounds || builtBoxes.length < 4) {
    return { ...currentCam, cue: 'none', changed: false };
  }

  const spanX = builtBounds.max[0] - builtBounds.min[0];
  const spanY = builtBounds.max[1] - builtBounds.min[1];
  const spanZ = builtBounds.max[2] - builtBounds.min[2];
  const horizSpan = Math.max(spanX, spanZ);

  // Tiny / flat early base: everything is immediately visible from the current angle
  if (horizSpan < 80 && spanY < 40) {
    return { ...currentCam, cue: 'none', changed: false };
  }

  const stepBox = computeBoundsFromBoxes(stepBoxes);
  const currentVis = evaluateStepOcclusionVisibility(
    stepBoxes,
    builtBoxes,
    currentCam.az,
    currentCam.el,
  ).visibility;

  // Evaluate all 4 top corners once for underside / rotation decisions
  const topScores = STUDIO_CORNERS.map((c) => ({
    corner: c.id,
    az: c.az,
    vis:
      currentCam.side === 'top' && currentCam.corner === c.id && Math.abs(currentCam.el - 30) < 1
        ? currentVis
        : evaluateStepOcclusionVisibility(stepBoxes, builtBoxes, c.az, 30).visibility,
    dot: cornerAlignmentDot(stepBox, c.id, builtBounds),
  }));
  const bestTopVis = Math.max(...topScores.map((s) => s.vis));

  // 1. Check strict underside / flip_vertical transitions
  const underside = isStrictUndersidePlacement(stepBoxes, builtBoxes, builtBounds);
  if (underside) {
    // Never flip upside down if the current top view already sees the bricks clearly
    if (currentCam.side === 'top' && (currentVis >= 0.62 || bestTopVis >= UNDERSIDE_TOP_OCCLUSION_THRESHOLD)) {
      // Fall through to normal top-corner logic below
    } else {
      const bottomScores = STUDIO_CORNERS.map((c) => ({
        corner: c.id,
        az: c.az,
        vis:
          currentCam.side === 'bottom' && currentCam.corner === c.id && Math.abs(currentCam.el + 30) < 1
            ? currentVis
            : evaluateStepOcclusionVisibility(stepBoxes, builtBoxes, c.az, -30).visibility,
        dot: cornerAlignmentDot(stepBox, c.id, builtBounds),
      }));
      const curBottom = bottomScores.find((s) => s.corner === currentCam.corner) ?? bottomScores[0];

      if (currentCam.side === 'bottom' && curBottom.vis >= STEP_VISIBILITY_DEADBAND) {
        return { ...currentCam, cue: 'none', changed: false };
      }

      let bestBottom = curBottom;
      let bestBottomScore = -Infinity;
      for (const s of bottomScores) {
        const yawSteps = cornerYawSteps(currentCam.corner, s.corner);
        const turnPen = yawSteps === 0 ? 0 : yawSteps === 1 ? 0.04 : 0.07;
        const sc = s.vis + s.dot * 0.08 - turnPen;
        if (sc > bestBottomScore) {
          bestBottomScore = sc;
          bestBottom = s;
        }
      }

      if (bestBottom.vis >= STEP_VISIBILITY_DEADBAND && bestBottom.vis - bestTopVis >= 0.3) {
        const targetCorner = curBottom.vis >= STEP_VISIBILITY_DEADBAND ? currentCam.corner : bestBottom.corner;
        const next = makeCornerPose('bottom', targetCorner);
        const cue = computeStudioRotationCue(currentCam, next);
        return { ...next, cue, changed: cue !== 'none' };
      }
      if (currentCam.side === 'bottom') {
        return { ...currentCam, cue: 'none', changed: false };
      }
    }
  }

  // If we were flipped upside-down and are now back on top / normal walls, flip back to top
  if (currentCam.side === 'bottom') {
    const curTop = topScores.find((s) => s.corner === currentCam.corner) ?? topScores[0];
    let targetCorner = currentCam.corner;
    if (curTop.vis < STEP_VISIBILITY_DEADBAND) {
      let bestTop = curTop;
      let bestScore = -Infinity;
      for (const s of topScores) {
        const yawSteps = cornerYawSteps(currentCam.corner, s.corner);
        const turnPen = yawSteps === 0 ? 0 : yawSteps === 1 ? 0.04 : 0.07;
        const sc = s.vis + s.dot * 0.08 - turnPen;
        if (sc > bestScore) {
          bestScore = sc;
          bestTop = s;
        }
      }
      if (bestTop.vis - curTop.vis >= 0.25) {
        targetCorner = bestTop.corner;
      }
    }
    const next = makeCornerPose('top', targetCorner);
    const cue = computeStudioRotationCue(currentCam, next);
    return { ...next, cue, changed: cue !== 'none' };
  }

  // 2. Normal top view: stay rock-steady whenever the current view already sees the bricks clearly!
  if (currentVis >= STEP_VISIBILITY_DEADBAND) {
    return { ...currentCam, cue: 'none', changed: false };
  }

  // Current view is genuinely occluded -> pick the clearest unobstructed top corner
  let best = topScores[0];
  let bestScore = -Infinity;
  for (const s of topScores) {
    const yawSteps = cornerYawSteps(currentCam.corner, s.corner);
    const turnPen = yawSteps === 0 ? 0 : yawSteps === 1 ? 0.04 : 0.07;
    const sc = s.vis + s.dot * 0.08 - turnPen;
    if (sc > bestScore) {
      bestScore = sc;
      best = s;
    }
  }

  if (
    best.corner !== currentCam.corner &&
    best.vis >= STEP_VISIBILITY_DEADBAND &&
    best.vis - currentVis >= 0.25
  ) {
    const next = makeCornerPose('top', best.corner);
    const cue = computeStudioRotationCue(currentCam, next);
    return { ...next, cue, changed: cue !== 'none' };
  }

  return { ...currentCam, cue: 'none', changed: false };
}

export interface FirstStepMergeCandidate {
  id: string;
  num?: number;
  side?: 'top' | 'bottom';
  corner?: StudioCornerId;
  az?: number;
  el?: number;
  cue?: StudioRotationCue;
  parts?: unknown[];
  attachedSubmodel?: unknown;
  subassembly?: unknown;
  isHingePoseStep?: boolean;
  isMinifigPoseStep?: boolean;
  isStandaloneFigure?: boolean;
  attachedMinifig?: unknown;
  minifigPrep?: unknown;
  isUpsideDownUndersideStep?: boolean;
  keepUpright?: boolean;
  defaultPartOffsets?: Record<string, unknown>;
}

function isPlainLoosePartsStep(step: FirstStepMergeCandidate | undefined): boolean {
  if (!step || !Array.isArray(step.parts) || step.parts.length === 0) return false;
  return !(
    step.attachedSubmodel ||
    step.subassembly ||
    step.isHingePoseStep ||
    step.isMinifigPoseStep ||
    step.isStandaloneFigure ||
    step.attachedMinifig ||
    step.minifigPrep
  );
}

function extractPartCounterpartInfo(raw: unknown): AmbiguousCounterpartInfo | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const partId =
    typeof obj.p === 'string'
      ? obj.p
      : typeof obj.partId === 'string'
        ? obj.partId
        : null;
  const colorId =
    typeof obj.c === 'number'
      ? obj.c
      : typeof obj.colorId === 'number'
        ? obj.colorId
        : null;
  if (!partId || colorId === null) return null;
  return {
    partId,
    colorId,
    partName: typeof obj.partName === 'string' ? obj.partName : typeof obj.name === 'string' ? obj.name : undefined,
    shape: typeof obj.shape === 'string' ? obj.shape : undefined,
  };
}

/**
 * Eliminates a redundant single-piece Step 1 when Step 2 attaches pieces directly
 * to it (matching official LEGO manual craft: Step 1 always joins at least two pieces
 * rather than showing a lone unattached brick on the table).
 *
 * Preserves Step 2's chosen camera/orientation (with `cue: 'none'` since it is now
 * Step 1) and keeps sequential `num` numbering intact when present.
 */
export function mergeSinglePartFirstStep<T extends FirstStepMergeCandidate>(steps: T[]): T[] {
  if (steps.length < 2) return steps;
  const first = steps[0];
  const second = steps[1];
  if (!isPlainLoosePartsStep(first) || (first.parts?.length ?? 0) !== 1) return steps;
  if (!isPlainLoosePartsStep(second)) return steps;

  const firstInfo = extractPartCounterpartInfo(first.parts?.[0]);
  if (firstInfo && Array.isArray(second.parts)) {
    for (const sp of second.parts) {
      const secondInfo = extractPartCounterpartInfo(sp);
      if (secondInfo && areAmbiguousSameColorCounterparts(firstInfo, secondInfo)) {
        return steps;
      }
    }
  }

  const mergedOffsets =
    first.defaultPartOffsets || second.defaultPartOffsets
      ? { ...(first.defaultPartOffsets ?? {}), ...(second.defaultPartOffsets ?? {}) }
      : undefined;

  const mergedFirst: T = {
    ...second,
    id: first.id,
    ...(typeof first.num === 'number' ? { num: first.num } : {}),
    cue: 'none',
    parts: [...(first.parts ?? []), ...(second.parts ?? [])],
    ...(mergedOffsets ? { defaultPartOffsets: mergedOffsets } : {}),
  };

  const baseNum = typeof first.num === 'number' ? first.num : null;
  const rest = steps.slice(2).map((s, idx) =>
    baseNum !== null && typeof s.num === 'number'
      ? ({ ...s, num: baseNum + 1 + idx } as T)
      : s,
  );
  return [mergedFirst, ...rest];
}

export const MAX_INLINE_SIMPLE_SUBMODEL_PARTS = 6;

/**
 * Returns true when a submodel is compact enough to render as an inline callout box
 * on the parent attachment step rather than occupying a dedicated submodel page:
 * - No nested sub-chapters
 * - 2..MAX_INLINE_SIMPLE_SUBMODEL_PARTS parts per canonical copy
 * - Builds in a single plain loose-parts step (naturally including 2-3 piece submodels
 *   once `mergeSinglePartFirstStep` eliminates any redundant 1-piece Step 1)
 */
export function shouldInlineSimpleSubmodel(
  steps: readonly FirstStepMergeCandidate[],
  canonicalParts: readonly unknown[],
  nestedSubChapters?: readonly unknown[] | null,
): boolean {
  if (Array.isArray(nestedSubChapters) && nestedSubChapters.length > 0) return false;
  if (canonicalParts.length < 2 || canonicalParts.length > MAX_INLINE_SIMPLE_SUBMODEL_PARTS) {
    return false;
  }
  if (steps.length !== 1) return false;
  const onlyStep = steps[0];
  if (!isPlainLoosePartsStep(onlyStep) || (onlyStep.parts?.length ?? 0) < 2) return false;
  return true;
}

