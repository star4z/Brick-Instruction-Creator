import { describe, expect, it } from 'vitest';
import {
  detectArticulatedClipSubassembly,
  isCompactArticulatedMountPart,
  isWeakClipOrHingePart,
  type ArticulatedPartInput,
} from '../articulatedSubassembly';
import type { WorldBox } from '../minifigPose';

function makeBox(cx: number, cy: number, cz: number, sx: number, sy: number, sz: number): WorldBox {
  return {
    min: [cx - sx / 2, cy - sy / 2, cz - sz / 2],
    max: [cx + sx / 2, cy + sy / 2, cz + sz / 2],
    center: [cx, cy, cz],
  };
}

function makePart(
  index: number,
  partId: string,
  partName: string,
  box: WorldBox,
  extra?: Partial<ArticulatedPartInput>,
): ArticulatedPartInput {
  return {
    index,
    partId,
    partName,
    role: 'structural',
    box,
    ...extra,
  };
}

describe('articulatedSubassembly', () => {
  it('classifies bar clips and geared click-lock hinges as weak articulated connectors', () => {
    const clipPlate = makePart(0, '60470b', 'Plate 1 x 2 with 2 Clips Horizontal', makeBox(0, 4, 0, 40, 8, 20), {
      hasClip: true,
    });
    const clickHinge = makePart(1, '44302a', 'Hinge Plate 1 x 2 Locking with Dual Finger', makeBox(0, 4, 0, 40, 8, 20), {
      hasClickHinge: true,
    });
    const normalPlate = makePart(2, '3023', 'Plate 1 x 2', makeBox(0, 4, 0, 40, 8, 20));
    const handlePlate = makePart(3, '48336', 'Plate 1 x 2 with Handle Type 2', makeBox(0, 4, 0, 40, 8, 20));

    expect(isWeakClipOrHingePart(clipPlate)).toBe(true);
    expect(isWeakClipOrHingePart(clickHinge)).toBe(true);
    expect(isWeakClipOrHingePart(normalPlate)).toBe(false);
    expect(isCompactArticulatedMountPart(handlePlate)).toBe(true);
    expect(isCompactArticulatedMountPart(normalPlate)).toBe(false);
  });

  it('extracts a roof-mounted pantograph / articulated antenna built from clips and geared click-hinges as one submodel', () => {
    // 0: Roof plate (already placed)
    // 1: Base click-hinge plate on roof (root)
    // 2: Upright geared click-hinge arm
    // 3: Upper clip plate
    // 4: Curved collector bow clipped onto upper arm
    // 5: Separate gray grille tile on roof (unplaced sibling, not connected to pantograph)
    const parts: ArticulatedPartInput[] = [
      makePart(0, '3031', 'Plate 4 x 4', makeBox(0, 4, 0, 80, 8, 80)),
      makePart(1, '44301b', 'Hinge Plate 1 x 2 Locking', makeBox(0, 12, 0, 40, 8, 20), { hasClickHinge: true }),
      makePart(2, '44302a', 'Hinge Plate 1 x 2 Locking Dual Finger', makeBox(0, 32, 0, 20, 40, 20), {
        hasClickHinge: true,
        hasClip: true,
      }),
      makePart(3, '60470b', 'Plate 1 x 2 with 2 Clips', makeBox(0, 56, 0, 40, 8, 20), { hasClip: true }),
      makePart(4, '40378', 'Curved Collector Bow', makeBox(0, 64, 0, 60, 8, 20)),
      makePart(5, '2412b', 'Tile 1 x 2 Grille', makeBox(-30, 12, 0, 20, 8, 40)),
    ];
    const adj: number[][] = [
      [1, 5],
      [0, 2],
      [1, 3],
      [2, 4],
      [3],
      [0],
    ];
    const placed = new Set<number>([0]);
    const remaining = new Set<number>([1, 2, 3, 4, 5]);

    const sub = detectArticulatedClipSubassembly(1, parts, adj, placed, remaining);
    expect(sub).toEqual([1, 2, 3, 4]);

    // Unrelated roof tile must not trigger extraction
    expect(detectArticulatedClipSubassembly(5, parts, adj, placed, remaining)).toBeNull();
  });

  it('extracts a 2-footed articulated assembly anchored by two compact base mounts on the same deck', () => {
    // 0: Deck plate (placed)
    // 1, 2: Two compact bar-handle base mounts on deck (roots)
    // 3, 4: Two upright clip arms
    // 5: Top crossbar with clip
    const parts: ArticulatedPartInput[] = [
      makePart(0, '3032', 'Plate 4 x 6', makeBox(0, 4, 0, 120, 8, 80)),
      makePart(1, '48336', 'Plate 1 x 2 with Handle', makeBox(-20, 12, 0, 20, 8, 40)),
      makePart(2, '48336', 'Plate 1 x 2 with Handle', makeBox(20, 12, 0, 20, 8, 40)),
      makePart(3, '60470b', 'Plate 1 x 2 with 2 Clips', makeBox(-20, 32, 0, 20, 32, 20), { hasClip: true }),
      makePart(4, '60470b', 'Plate 1 x 2 with 2 Clips', makeBox(20, 32, 0, 20, 32, 20), { hasClip: true }),
      makePart(5, '63868', 'Plate 1 x 2 with Clip Horizontal', makeBox(0, 52, 0, 60, 8, 20), { hasClip: true }),
    ];
    const adj: number[][] = [
      [1, 2],
      [0, 3],
      [0, 4],
      [1, 5],
      [2, 5],
      [3, 4],
    ];
    const placed = new Set<number>([0]);
    const remaining = new Set<number>([1, 2, 3, 4, 5]);

    const sub = detectArticulatedClipSubassembly(1, parts, adj, placed, remaining);
    expect(sub).toEqual([1, 2, 3, 4, 5]);
  });

  it('does NOT extract a simple 2-part clip + tool accessory on a wall', () => {
    const parts: ArticulatedPartInput[] = [
      makePart(0, '3001', 'Brick 2 x 4', makeBox(0, 12, 0, 80, 24, 40)),
      makePart(1, '61252', 'Plate 1 x 1 with Clip Horizontal', makeBox(0, 28, 0, 20, 8, 20), { hasClip: true }),
      makePart(2, '3837', 'Minifig Shovel', makeBox(0, 28, -24, 12, 48, 8)),
    ];
    const adj: number[][] = [[1], [0, 2], [1]];
    const placed = new Set<number>([0]);
    const remaining = new Set<number>([1, 2]);

    expect(detectArticulatedClipSubassembly(1, parts, adj, placed, remaining)).toBeNull();
  });

  it('does NOT extract a rigid brick stack sitting on a single hinge base (no internal weak joints)', () => {
    const parts: ArticulatedPartInput[] = [
      makePart(0, '3031', 'Plate 4 x 4', makeBox(0, 4, 0, 80, 8, 80)),
      makePart(1, '44301b', 'Hinge Plate 1 x 2 Locking', makeBox(0, 12, 0, 40, 8, 20), { hasClickHinge: true }),
      makePart(2, '3004', 'Brick 1 x 2', makeBox(0, 28, 0, 40, 24, 20)),
      makePart(3, '3069b', 'Tile 1 x 2', makeBox(0, 44, 0, 40, 8, 20)),
    ];
    const adj: number[][] = [[1], [0, 2], [1, 3], [2]];
    const placed = new Set<number>([0]);
    const remaining = new Set<number>([1, 2, 3]);

    expect(detectArticulatedClipSubassembly(1, parts, adj, placed, remaining)).toBeNull();
  });

  it('aborts if an upper part re-anchors to the already-placed main body or is blocked from above', () => {
    // Re-anchored upper part touching placed part 0
    const parts: ArticulatedPartInput[] = [
      makePart(0, '3031', 'Plate 4 x 4', makeBox(0, 4, 0, 80, 8, 80)),
      makePart(1, '44301b', 'Hinge Plate 1 x 2 Locking', makeBox(0, 12, 0, 40, 8, 20), { hasClickHinge: true }),
      makePart(2, '44302a', 'Hinge Plate 1 x 2 Locking Dual Finger', makeBox(0, 32, 0, 20, 40, 20), { hasClickHinge: true }),
      makePart(3, '3001', 'Brick 2 x 4 Bridge', makeBox(0, 52, 0, 80, 24, 40)),
    ];
    const adjReanchored: number[][] = [
      [1, 3],
      [0, 2],
      [1, 3],
      [0, 2],
    ];
    expect(
      detectArticulatedClipSubassembly(1, parts, adjReanchored, new Set([0]), new Set([1, 2, 3])),
    ).toBeNull();

    // Overhead already-placed roof blocking downward attachment
    const partsBlocked: ArticulatedPartInput[] = [
      makePart(0, '3031', 'Floor Plate', makeBox(0, 4, 0, 80, 8, 80)),
      makePart(1, '44301b', 'Hinge Plate 1 x 2 Locking', makeBox(0, 12, 0, 40, 8, 20), { hasClickHinge: true }),
      makePart(2, '44302a', 'Hinge Plate 1 x 2 Locking Dual Finger', makeBox(0, 32, 0, 20, 40, 20), { hasClickHinge: true }),
      makePart(3, '60470b', 'Plate 1 x 2 with 2 Clips', makeBox(0, 56, 0, 40, 8, 20), { hasClip: true }),
      makePart(4, '3031', 'Overhead Roof', makeBox(0, 80, 0, 80, 8, 80)),
    ];
    const adjBlocked: number[][] = [[1], [0, 2], [1, 3], [2], []];
    expect(
      detectArticulatedClipSubassembly(1, partsBlocked, adjBlocked, new Set([0, 4]), new Set([1, 2, 3])),
    ).toBeNull();
  });
});
