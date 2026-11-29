/**
 * Articulated Weak-Joint (Clip & Geared-Clip / Click-Lock Hinge) Sub-Assembly Detection.
 *
 * Official LEGO instruction manuals pre-build multi-part articulated assemblies connected
 * by mechanically weak bar-clips and geared click-lock hinges (e.g., roof pantographs,
 * articulated antennas, radar masts, folding cranes, mechanical arms) off-model as a
 * standalone submodel, and then attach the completed submodel as one unit.
 *
 * Physically, attempting to snap upper clip/click-hinge pieces onto an already-mounted
 * upright clip/hinge arm bends or pops the weak lower joints loose. Building the entire
 * articulated branch off-model lets the builder brace both halves firmly in their hands
 * while clicking the geared hinges and snapping the clips together.
 *
 * All rules are purely physical and graph-theoretic (zero model- or theme-specific heuristics).
 */

import type { WorldBox } from './minifigPose';

export interface ArticulatedPartInput {
  index: number;
  partId: string;
  partName: string;
  shape?: string;
  role: string;
  /** True when compiled LDraw `.dat` geometry contains clip or click-hinge-fork primitives. */
  hasClip?: boolean;
  /** True when compiled LDraw `.dat` geometry contains click-lock hinge (`clh*`) geared-clip primitives. */
  hasClickHinge?: boolean;
  box: WorldBox;
}

export interface ArticulatedSubassemblyOptions {
  /** Predicate returning true for indices already claimed by another submodel/hinge/inline system. */
  isExcluded?: (idx: number) => boolean;
  /** Maximum number of parts in a single extracted articulated subassembly (default: 20). */
  maxParts?: number;
}

const WEAK_CLIP_OR_HINGE_ID_RE =
  /^(?:bl_)?(?:44301|44302|44567|44568|44570|30383|30386|30552|30553|30554|60471|98285|98286|19954|2429|2430|4275|4276|60470|61252|15712|63868|92280|44861|4085|6019|2555|11090|48729|30241|60849)[a-z]?$/i;

const COMPACT_MOUNT_ID_RE =
  /^(?:bl_)?(?:48336|2540|60478|92690|30237|3839|26047|3937|3938|6134)[a-z]?$/i;

function normPartId(id: string): string {
  return String(id || '').trim().toLowerCase().replace(/\.dat$/i, '');
}

function horizMaxSpan(b: WorldBox): number {
  return Math.max(b.max[0] - b.min[0], b.max[2] - b.min[2]);
}

/**
 * Returns true when `part` is a mechanically weak articulated connector:
 * a bar clip or a geared clip (click-lock hinge).
 */
export function isWeakClipOrHingePart(part: ArticulatedPartInput): boolean {
  if (part.role === 'figure' || part.role === 'wheel' || part.role === 'wheel_holder') {
    return false;
  }
  if (part.hasClip || part.hasClickHinge) return true;
  if (part.shape === 'clip_h' || part.shape === 'clip_v') return true;
  const id = normPartId(part.partId);
  if (WEAK_CLIP_OR_HINGE_ID_RE.test(id)) return true;
  const name = (part.partName || '').toLowerCase();
  if (/\bclip\b/.test(name)) return true;
  if (/\b(?:click|lock(?:ing)?)\b.*\bhinge\b|\bhinge\b.*\b(?:click|lock(?:ing)?)\b/.test(name)) {
    return true;
  }
  return false;
}

/**
 * Returns true when `part` is a compact base foot/mount (weak clip/hinge or compact
 * bar/handle plate <= 48 LDU) that can anchor a free-standing articulated subassembly
 * onto a rigid deck or roof.
 */
export function isCompactArticulatedMountPart(part: ArticulatedPartInput): boolean {
  if (part.role === 'figure' || part.role === 'wheel' || part.role === 'wheel_holder') {
    return false;
  }
  if (horizMaxSpan(part.box) > 48.5) return false;
  if (isWeakClipOrHingePart(part)) return true;
  if (part.shape === 'bar') return true;
  const id = normPartId(part.partId);
  if (COMPACT_MOUNT_ID_RE.test(id)) return true;
  const name = (part.partName || '').toLowerCase();
  return /\b(?:bar|handle|holder|hinge|turntable)\b/.test(name);
}

/**
 * Detects a free-standing, multi-part articulated subassembly rooted at `anchor`
 * (connected by mechanically weak clips and/or geared click-lock hinges) that should be
 * pre-built off-model as a standalone submodel and attached as a single finished unit.
 *
 * Returns sorted part indices (`length >= 3`) including the compact base root(s) and all
 * upper articulated parts, or `null` when `anchor` does not root a qualifying weak-joint
 * subassembly.
 */
export function detectArticulatedClipSubassembly(
  anchor: number,
  parts: readonly ArticulatedPartInput[],
  adj: readonly (readonly number[])[],
  placedSet: ReadonlySet<number>,
  remainingSet: ReadonlySet<number>,
  options?: ArticulatedSubassemblyOptions,
): number[] | null {
  if (!remainingSet.has(anchor) || placedSet.size === 0) return null;
  if (options?.isExcluded?.(anchor)) return null;

  const anchorPart = parts[anchor];
  if (!anchorPart) return null;
  if (horizMaxSpan(anchorPart.box) > 64.5) return null;
  if (!isWeakClipOrHingePart(anchorPart) && !isCompactArticulatedMountPart(anchorPart)) {
    return null;
  }

  const touchesPlaced = (idx: number): boolean =>
    (adj[idx] ?? []).some((nb) => placedSet.has(nb));

  if (!touchesPlaced(anchor)) return null;

  const maxParts = Math.max(3, options?.maxParts ?? 20);
  const anchorMinY = anchorPart.box.min[1];

  const isEligible = (idx: number): boolean => {
    if (!remainingSet.has(idx)) return false;
    if (options?.isExcluded?.(idx)) return false;
    const p = parts[idx];
    if (!p) return false;
    if (p.role === 'figure' || p.role === 'wheel' || p.role === 'wheel_holder') return false;
    return true;
  };

  // BFS across unplaced parts starting from `anchor`.
  // Any non-root part touching `placedSet` means the branch re-anchors to the main rigid body
  // (abort unless it is a compact co-planar peer mount foot, e.g. a 2-footed pantograph).
  const cluster = new Set<number>([anchor]);
  const roots = new Set<number>([anchor]);
  const queue: number[] = [anchor];
  let head = 0;

  while (head < queue.length) {
    const cur = queue[head++];
    for (const nb of adj[cur] ?? []) {
      if (placedSet.has(nb) || cluster.has(nb)) continue;
      if (!isEligible(nb)) {
        // Touches an excluded/claimed unplaced part (e.g. duplicate submodel or tilted windshield)
        if (remainingSet.has(nb)) return null;
        continue;
      }
      const nbPart = parts[nb];
      if (touchesPlaced(nb)) {
        const canBePeerRoot =
          roots.size < 4 &&
          cur !== anchor &&
          isCompactArticulatedMountPart(nbPart) &&
          Math.abs(nbPart.box.min[1] - anchorMinY) <= 12.0;
        if (!canBePeerRoot) return null;
        roots.add(nb);
      }
      cluster.add(nb);
      if (cluster.size > maxParts) return null;
      queue.push(nb);
    }
  }

  if (cluster.size < 3) return null;

  // Verify weak-joint density & internal articulation:
  // - At least 2 weak articulated connector parts (clips / geared click-lock hinges)
  // - At least 1 weak-joint part is a non-root (so articulation is inside the subassembly)
  // - Weak connectors make up at least 33% of the cluster (prevents extracting rigid walls)
  let weakCount = 0;
  let nonRootWeakCount = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const idx of cluster) {
    const p = parts[idx];
    if (isWeakClipOrHingePart(p)) {
      weakCount++;
      if (!roots.has(idx)) nonRootWeakCount++;
    }
    if (p.box.min[0] < minX) minX = p.box.min[0];
    if (p.box.max[0] > maxX) maxX = p.box.max[0];
    if (p.box.min[2] < minZ) minZ = p.box.min[2];
    if (p.box.max[2] > maxZ) maxZ = p.box.max[2];
  }

  if (weakCount < 2 || nonRootWeakCount < 1) return null;
  if (weakCount / cluster.size < 0.33) return null;
  if (Math.max(maxX - minX, maxZ - minZ) > 160.5) return null;

  // Ensure clear vertical attachment from above (no already-placed overhang directly above the cluster)
  for (const q of placedSet) {
    const bq = parts[q]?.box;
    if (!bq) continue;
    for (const idx of cluster) {
      const bp = parts[idx].box;
      if (bq.min[1] < bp.max[1] - 4.5) continue;
      const ovX = Math.min(bp.max[0], bq.max[0]) - Math.max(bp.min[0], bq.min[0]);
      const ovZ = Math.min(bp.max[2], bq.max[2]) - Math.max(bp.min[2], bq.min[2]);
      if (ovX > 2.0 && ovZ > 2.0) return null;
    }
  }

  return Array.from(cluster).sort((a, b) => a - b);
}
