import { describe, expect, it } from 'vitest';
import type { WorldBox } from '../minifigPose';
import { detectGeometricFeatureCommunities } from '../featureCommunities';
import { edgeMateKey } from '../structuralStability';

function makeBox(minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number): WorldBox {
  return {
    min: [minX, minY, minZ],
    max: [maxX, maxY, maxZ],
    center: [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5],
  };
}

describe('Phase 3 — Geometric Feature Community Detection', () => {
  it('clusters two densely mated structural modules separated by a single-stud bottleneck into distinct communities', () => {
    // Cluster A (indices 0,1,2): left wall at x=0, strongly mated (4 studs each)
    // Cluster B (indices 3,4,5): right wall at x=120, strongly mated (4 studs each)
    // Bridge: weak 1-stud connection between 2 and 3
    const boxes = [
      makeBox(0, 0, 0, 20, 24, 40),
      makeBox(0, 24, 0, 20, 48, 40),
      makeBox(0, 0, 40, 20, 24, 80),
      makeBox(120, 0, 0, 140, 24, 40),
      makeBox(120, 24, 0, 140, 48, 40),
      makeBox(120, 0, 40, 140, 24, 80),
    ];
    const adj = [
      [1, 2],
      [0, 2],
      [0, 1, 3],
      [2, 4, 5],
      [3, 5],
      [3, 4],
    ];
    const mates = new Map<string, number>([
      [edgeMateKey(0, 1), 4],
      [edgeMateKey(0, 2), 4],
      [edgeMateKey(1, 2), 4],
      [edgeMateKey(2, 3), 1],
      [edgeMateKey(3, 4), 4],
      [edgeMateKey(3, 5), 4],
      [edgeMateKey(4, 5), 4],
    ]);

    const communities = detectGeometricFeatureCommunities([0, 1, 2, 3, 4, 5], adj, boxes, mates);

    // Members within each wall share a community ID
    expect(communities.get(0)).toBe(communities.get(1));
    expect(communities.get(1)).toBe(communities.get(2));
    expect(communities.get(3)).toBe(communities.get(4));
    expect(communities.get(4)).toBe(communities.get(5));
    // And the two walls stay distinct across the 1-stud bottleneck
    expect(communities.get(0)).not.toBe(communities.get(3));
  });
});
