import type { WorldBox } from './minifigPose';

export interface Point2D {
  x: number;
  z: number;
}

export interface PlacementStabilityResult {
  /** True when the candidate's cantilever bending moment exceeds its engaged clutch torque. */
  isUnstableCantilever: boolean;
  /** True when adding the candidate shifts the assembly's CoM outside its ground support polygon. */
  wouldTipAssembly: boolean;
  /** Ratio of cantilever bending moment to clutch capacity (> 1.0 = overloaded). */
  cantileverRatio: number;
  /** Distance (LDU) the combined CoM projects outside the ground support hull (0 = inside). */
  tipOverflowLdu: number;
}

/** 1x1 plate volume (20 x 8 x 20 LDU) as unit mass reference. */
const UNIT_PLATE_VOLUME = 3200;
/**
 * Maximum sustainable cantilever bending moment per engaged stud/pin mate
 * (in unit-plate-mass * LDU). Tuned so a 1x4 plate held by 1 stud (~240) is fine,
 * while a heavy 2x10 brick/beam cantilevered off 1 edge stud (~2400+) is flagged.
 */
const CLUTCH_MOMENT_PER_MATE = 720;
/** Table-contact vertical tolerance above the current lowest placed Y. */
const GROUND_PLANE_TOL_LDU = 4.5;
/** Small CoM overhang margin (LDU) beyond the ground hull before flagging tip-over. */
const TIP_MARGIN_LDU = 8.0;

/**
 * Estimates relative part mass from its tight solid volume (sub-boxes if available,
 * otherwise outer AABB) in 1x1 plate units.
 */
export function estimatePartMass(
  box: WorldBox,
  subBoxes?: readonly WorldBox[] | null,
): number {
  const list = subBoxes && subBoxes.length > 1 ? subBoxes : [box];
  let vol = 0;
  for (let i = 0; i < list.length; i++) {
    const b = list[i];
    const dx = Math.max(0, b.max[0] - b.min[0]);
    const dy = Math.max(0, b.max[1] - b.min[1]);
    const dz = Math.max(0, b.max[2] - b.min[2]);
    vol += dx * dy * dz;
  }
  return Math.max(0.25, vol / UNIT_PLATE_VOLUME);
}

function cross2D(o: Point2D, a: Point2D, b: Point2D): number {
  return (a.x - o.x) * (b.z - o.z) - (a.z - o.z) * (b.x - o.x);
}

/**
 * Computes the 2D convex hull (CCW order) of a set of XZ points using Andrew's
 * monotone chain algorithm in O(K log K).
 */
export function computeConvexHull2D(points: readonly Point2D[]): Point2D[] {
  if (points.length <= 2) return [...points];
  const sorted = [...points].sort((a, b) => (a.x !== b.x ? a.x - b.x : a.z - b.z));
  const lower: Point2D[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i];
    while (lower.length >= 2 && cross2D(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper: Point2D[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross2D(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

/**
 * Computes the 2D ground support polygon (convex hull of XZ footprints) for all
 * placed parts resting on the current ground plane (`minY <= groundY + tol`).
 */
export function computeGroundSupportHull2D(
  placedIndices: Iterable<number>,
  boxes: readonly WorldBox[],
  groundY: number,
): Point2D[] {
  const pts: Point2D[] = [];
  for (const idx of placedIndices) {
    const b = boxes[idx];
    if (!b) continue;
    if (b.min[1] <= groundY + GROUND_PLANE_TOL_LDU) {
      pts.push({ x: b.min[0], z: b.min[2] });
      pts.push({ x: b.max[0], z: b.min[2] });
      pts.push({ x: b.max[0], z: b.max[2] });
      pts.push({ x: b.min[0], z: b.max[2] });
    }
  }
  return computeConvexHull2D(pts);
}

/**
 * Returns the Euclidean distance (LDU) from `(px, pz)` to the outside of a CCW
 * 2D convex hull (`0` if inside or on the boundary).
 */
export function distanceOutsideHull2D(px: number, pz: number, hull: readonly Point2D[]): number {
  const n = hull.length;
  if (n === 0) return 0;
  if (n === 1) return Math.hypot(px - hull[0].x, pz - hull[0].z);
  if (n === 2) {
    const a = hull[0], b = hull[1];
    const abx = b.x - a.x, abz = b.z - a.z;
    const lenSq = abx * abx + abz * abz;
    if (lenSq < 1e-6) return Math.hypot(px - a.x, pz - a.z);
    const t = Math.max(0, Math.min(1, ((px - a.x) * abx + (pz - a.z) * abz) / lenSq));
    return Math.hypot(px - (a.x + abx * t), pz - (a.z + abz * t));
  }

  let inside = true;
  let minDist = Infinity;
  for (let i = 0; i < n; i++) {
    const a = hull[i];
    const b = hull[(i + 1) % n];
    const ex = b.x - a.x, ez = b.z - a.z;
    const cross = ex * (pz - a.z) - ez * (px - a.x);
    if (cross < -1e-6) inside = false;
    const lenSq = ex * ex + ez * ez;
    const t = lenSq > 1e-6 ? Math.max(0, Math.min(1, ((px - a.x) * ex + (pz - a.z) * ez) / lenSq)) : 0;
    const d = Math.hypot(px - (a.x + ex * t), pz - (a.z + ez * t));
    if (d < minDist) minDist = d;
  }
  return inside ? 0 : minDist;
}

export function edgeMateKey(a: number, b: number): string {
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

/**
 * Evaluates static equilibrium (CoM vs. ground support polygon) and cantilever
 * clutch-power ratio for adding `candIdx` to `placedSet`.
 */
export function evaluatePlacementStability(
  candIdx: number,
  placedSet: ReadonlySet<number>,
  boxes: readonly WorldBox[],
  adj: readonly (readonly number[])[],
  edgeMateCounts?: ReadonlyMap<string, number> | null,
  subBoxes?: readonly (readonly WorldBox[] | null)[] | null,
  precomputed?: {
    groundY: number;
    supportHull: readonly Point2D[];
    placedMass: number;
    placedComX: number;
    placedComZ: number;
  } | null,
): PlacementStabilityResult {
  const cb = boxes[candIdx];
  if (!cb || placedSet.size === 0) {
    return {
      isUnstableCantilever: false,
      wouldTipAssembly: false,
      cantileverRatio: 0,
      tipOverflowLdu: 0,
    };
  }

  let groundY = precomputed?.groundY ?? Infinity;
  let placedMass = precomputed?.placedMass ?? 0;
  let placedComX = precomputed?.placedComX ?? 0;
  let placedComZ = precomputed?.placedComZ ?? 0;
  let supportHull: readonly Point2D[] = precomputed?.supportHull ?? [];

  if (!precomputed) {
    let sumMX = 0, sumMZ = 0;
    for (const p of placedSet) {
      const pb = boxes[p];
      if (!pb) continue;
      if (pb.min[1] < groundY) groundY = pb.min[1];
      const m = estimatePartMass(pb, subBoxes?.[p]);
      placedMass += m;
      sumMX += m * pb.center[0];
      sumMZ += m * pb.center[2];
    }
    if (placedMass > 0) {
      placedComX = sumMX / placedMass;
      placedComZ = sumMZ / placedMass;
    }
    supportHull = computeGroundSupportHull2D(placedSet, boxes, groundY);
  }

  const candMass = estimatePartMass(cb, subBoxes?.[candIdx]);
  const candOnGround = cb.min[1] <= groundY + GROUND_PLANE_TOL_LDU;

  // 1. Cantilever clutch-power evaluation (skip if candidate rests directly on the table)
  let cantileverRatio = 0;
  if (!candOnGround) {
    let engagedMates = 0;
    let supMinX = Infinity, supMaxX = -Infinity;
    let supMinZ = Infinity, supMaxZ = -Infinity;
    const nbs = adj[candIdx] ?? [];
    for (let i = 0; i < nbs.length; i++) {
      const nb = nbs[i];
      if (!placedSet.has(nb)) continue;
      const nbBox = boxes[nb];
      if (!nbBox) continue;
      const mates = edgeMateCounts?.get(edgeMateKey(candIdx, nb)) ?? 1;
      engagedMates += Math.max(1, mates);
      const cx0 = Math.max(cb.min[0], nbBox.min[0]);
      const cx1 = Math.min(cb.max[0], nbBox.max[0]);
      const cz0 = Math.max(cb.min[2], nbBox.min[2]);
      const cz1 = Math.min(cb.max[2], nbBox.max[2]);
      const px0 = cx1 >= cx0 ? cx0 : nbBox.center[0];
      const px1 = cx1 >= cx0 ? cx1 : nbBox.center[0];
      const pz0 = cz1 >= cz0 ? cz0 : nbBox.center[2];
      const pz1 = cz1 >= cz0 ? cz1 : nbBox.center[2];
      if (px0 < supMinX) supMinX = px0;
      if (px1 > supMaxX) supMaxX = px1;
      if (pz0 < supMinZ) supMinZ = pz0;
      if (pz1 > supMaxZ) supMaxZ = pz1;
    }

    if (engagedMates > 0 && Number.isFinite(supMinX)) {
      // Shortest horizontal lever arm from candidate's CoM to the support contact rectangle
      const dx =
        cb.center[0] < supMinX
          ? supMinX - cb.center[0]
          : cb.center[0] > supMaxX
            ? cb.center[0] - supMaxX
            : 0;
      const dz =
        cb.center[2] < supMinZ
          ? supMinZ - cb.center[2]
          : cb.center[2] > supMaxZ
            ? cb.center[2] - supMaxZ
            : 0;
      const leverArm = Math.hypot(dx, dz);
      const candSpan = Math.max(cb.max[0] - cb.min[0], cb.max[2] - cb.min[2]);
      if (leverArm > 24 && candSpan >= 40) {
        const bendingMoment = candMass * leverArm;
        const clutchCapacity = engagedMates * CLUTCH_MOMENT_PER_MATE;
        cantileverRatio = bendingMoment / Math.max(1, clutchCapacity);
      }
    }
  }

  // 2. Static equilibrium (CoM vs. ground support hull)
  let tipOverflowLdu = 0;
  if (!candOnGround && placedMass > 0 && supportHull.length >= 2) {
    const totalMass = placedMass + candMass;
    const newComX = (placedMass * placedComX + candMass * cb.center[0]) / totalMass;
    const newComZ = (placedMass * placedComZ + candMass * cb.center[2]) / totalMass;
    const prevOverflow = distanceOutsideHull2D(placedComX, placedComZ, supportHull);
    const newOverflow = distanceOutsideHull2D(newComX, newComZ, supportHull);
    // Only flag when this placement actually worsens or creates tip-over beyond margin
    if (newOverflow > TIP_MARGIN_LDU && newOverflow > prevOverflow + 2.0) {
      tipOverflowLdu = newOverflow;
    }
  }

  return {
    isUnstableCantilever: cantileverRatio > 1.0,
    wouldTipAssembly: tipOverflowLdu > 0,
    cantileverRatio,
    tipOverflowLdu,
  };
}

/**
 * Evaluates all candidates in `frontier` once using shared precomputed ground hull
 * and CoM, returning the set of unstable candidates (heavy unsupported cantilevers
 * or tip-over placements).
 *
 * Returns an empty set if *every* frontier candidate is unstable (preventing deadlock).
 */
export function findUnstableFrontierParts(
  frontier: readonly number[],
  placedSet: ReadonlySet<number>,
  boxes: readonly WorldBox[],
  adj: readonly (readonly number[])[],
  edgeMateCounts?: ReadonlyMap<string, number> | null,
  subBoxes?: readonly (readonly WorldBox[] | null)[] | null,
): Set<number> {
  const unstable = new Set<number>();
  if (frontier.length < 2 || placedSet.size === 0) return unstable;

  let groundY = Infinity;
  let placedMass = 0;
  let sumMX = 0, sumMZ = 0;
  for (const p of placedSet) {
    const pb = boxes[p];
    if (!pb) continue;
    if (pb.min[1] < groundY) groundY = pb.min[1];
    const m = estimatePartMass(pb, subBoxes?.[p]);
    placedMass += m;
    sumMX += m * pb.center[0];
    sumMZ += m * pb.center[2];
  }
  if (!Number.isFinite(groundY) || placedMass <= 0) return unstable;

  const supportHull = computeGroundSupportHull2D(placedSet, boxes, groundY);
  const precomputed = {
    groundY,
    supportHull,
    placedMass,
    placedComX: sumMX / placedMass,
    placedComZ: sumMZ / placedMass,
  };

  for (let i = 0; i < frontier.length; i++) {
    const idx = frontier[i];
    const res = evaluatePlacementStability(
      idx,
      placedSet,
      boxes,
      adj,
      edgeMateCounts,
      subBoxes,
      precomputed,
    );
    if (res.isUnstableCantilever || res.wouldTipAssembly) {
      unstable.add(idx);
    }
  }

  // Never mark every candidate unstable (avoids stalling when only overhangs remain)
  if (unstable.size >= frontier.length) unstable.clear();
  return unstable;
}
