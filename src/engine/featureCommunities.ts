import type { WorldBox } from './minifigPose';
import { edgeMateKey } from './structuralStability';

/**
 * Geometric structural community detector (weighted label propagation) operating
 * directly on the true-mating physical contact graph.
 *
 * Tightly interlocked features (walls, seats, columns, gearboxes, wings) share
 * multiple mechanical mates and co-planar alignment, converging onto a common
 * `featureId`, while narrow 1-2 stud bottlenecks separate distinct features.
 *
 * Pure CPU, O(E) per iteration (6 deterministic iterations), minimal memory
 * overhead (safe on mobile/iOS Safari).
 */
export function detectGeometricFeatureCommunities(
  scopeIndices: readonly number[],
  adj: readonly (readonly number[])[],
  boxes: readonly WorldBox[],
  edgeMateCounts?: ReadonlyMap<string, number> | null,
  iterations = 6,
): Map<number, number> {
  const labels = new Map<number, number>();
  if (scopeIndices.length === 0) return labels;

  const scopeSet = new Set<number>(scopeIndices);
  for (let i = 0; i < scopeIndices.length; i++) {
    labels.set(scopeIndices[i], scopeIndices[i]);
  }
  if (scopeIndices.length < 4) return labels;

  // Precompute symmetric edge weights: mechanical mate count * coplanarity/compactness boost
  const weightedAdj = new Map<number, Array<{ nb: number; w: number }>>();
  for (let i = 0; i < scopeIndices.length; i++) {
    const u = scopeIndices[i];
    const bu = boxes[u];
    const list: Array<{ nb: number; w: number }> = [];
    const nbs = adj[u] ?? [];
    for (let k = 0; k < nbs.length; k++) {
      const v = nbs[k];
      if (!scopeSet.has(v)) continue;
      const bv = boxes[v];
      const mates = Math.max(1, edgeMateCounts?.get(edgeMateKey(u, v)) ?? 1);
      let boost = 1.0;
      if (bu && bv) {
        // Co-planar vertical wall or same-elevation horizontal deck gets stronger cohesion
        const sameX = Math.abs(bu.center[0] - bv.center[0]) <= 6;
        const sameZ = Math.abs(bu.center[2] - bv.center[2]) <= 6;
        const sameY = Math.abs(bu.min[1] - bv.min[1]) <= 8;
        if (sameX || sameZ) boost *= 1.45;
        if (sameY) boost *= 1.25;
      }
      list.push({ nb: v, w: mates * boost });
    }
    weightedAdj.set(u, list);
  }

  // Deterministic bottom-up / index-ordered label propagation
  const ordered = [...scopeIndices].sort((a, b) => a - b);
  const weightSum = new Map<number, number>();

  for (let iter = 0; iter < iterations; iter++) {
    let changed = false;
    for (let i = 0; i < ordered.length; i++) {
      const u = ordered[i];
      const edges = weightedAdj.get(u);
      if (!edges || edges.length === 0) continue;

      weightSum.clear();
      const curLabel = labels.get(u)!;
      // Small self-inertia prevents oscillation on symmetric bottlenecks
      weightSum.set(curLabel, 0.5);

      for (let k = 0; k < edges.length; k++) {
        const { nb, w } = edges[k];
        const lbl = labels.get(nb)!;
        weightSum.set(lbl, (weightSum.get(lbl) ?? 0) + w);
      }

      let bestLabel = curLabel;
      let bestWeight = -1;
      for (const [lbl, w] of weightSum.entries()) {
        if (w > bestWeight + 1e-6 || (Math.abs(w - bestWeight) <= 1e-6 && lbl < bestLabel)) {
          bestWeight = w;
          bestLabel = lbl;
        }
      }
      if (bestLabel !== curLabel) {
        labels.set(u, bestLabel);
        changed = true;
      }
    }
    if (!changed) break;
  }

  return labels;
}
