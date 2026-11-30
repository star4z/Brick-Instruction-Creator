import { describe, expect, it } from 'vitest';
import {
  applyPlayFeaturePoseToParts,
  buildPlayFeatureArrowSvg,
  buildProjectedPlayFeatureArrowSvg,
  collectPlayFeatureModelInputs,
  computePlayFeatureGridLayout,
  detectExternalCouplingInterface,
  detectPlayFeaturePanels,
  projectPlayFeatureArrow2D,
  type PlayFeaturePartInput,
} from '../playFeatures';

function makeBox(cx: number, cy: number, cz: number, sx = 20, sy = 20, sz = 20) {
  return {
    min: [cx - sx / 2, cy - sy / 2, cz - sz / 2] as const,
    max: [cx + sx / 2, cy + sy / 2, cz + sz / 2] as const,
    center: [cx, cy, cz] as const,
  };
}

// Simple orthographic column-major MVP mapping [-100..100] -> [-1..1]
const ORTHO_MVP = new Float32Array([
  0.01, 0, 0, 0,
  0, 0.01, 0, 0,
  0, 0, -0.01, 0,
  0, 0, 0, 1,
]);

describe('Play Features Phase 1 — Kinematic Detection, Pose Deltas & 3D-Projected Arrows', () => {
  it('uses exact hingePoses metadata when available to produce 3D-anchored hinge arrows and gentle pose deltas', () => {
    const parts: PlayFeaturePartInput[] = [
      { id: 'base', partId: '3001', title: 'Brick 2x4', x: 0, y: 0, z: 0, box: makeBox(0, 0, 0, 80, 24, 40) },
      { id: 'h1', partId: '3937', title: 'Hinge Brick 1x2', x: 20, y: 24, z: 20, box: makeBox(20, 24, 20, 20, 24, 20) },
    ];
    const panels = detectPlayFeaturePanels(parts, [], {
      hingePoses: [
        {
          id: 'hinge_0',
          partIds: ['h1'],
          pivot: [20, 12, 10],
          axis: [1, 0, 0],
          tangent: [0, 0, 1],
          angleDeg: 30,
          radius: 36,
        },
      ],
    });
    const hingePanel = panels.find((p) => p.kind === 'hinge');
    expect(hingePanel).toBeDefined();
    expect(hingePanel!.partIds).toEqual(['h1']);
    expect(hingePanel!.arrow3d?.kind).toBe('hinge');
    expect(hingePanel!.poseTransform?.type).toBe('rotate');
    if (hingePanel!.poseTransform?.type === 'rotate') {
      expect(hingePanel!.poseTransform.pivot).toEqual([20, 12, 10]);
      expect(Math.abs(hingePanel!.poseTransform.angleDeg)).toBeGreaterThan(0);
    }
  });

  it('detects detachable uppermost modular section with a +Y lift pose delta and gap-centered 3D arrow', () => {
    const parts: PlayFeaturePartInput[] = [
      { id: 'floor1', partId: '3020', title: 'Plate 2x4', x: 0, y: 0, z: 0, box: makeBox(0, 0, 0, 80, 8, 80), chapterId: 'ch_base' },
      { id: 'wall1', partId: '3001', title: 'Brick 2x4', x: 0, y: 20, z: 0, box: makeBox(0, 20, 0, 80, 32, 80), chapterId: 'ch_base' },
      { id: 'roof1', partId: '3031', title: 'Plate 4x4', x: 0, y: 48, z: 0, box: makeBox(0, 48, 0, 80, 12, 80), chapterId: 'ch_roof' },
    ];
    const panels = detectPlayFeaturePanels(parts, [
      { id: 'ch_base', kind: 'submodel', name: 'Base', partIds: ['floor1', 'wall1'] },
      { id: 'ch_roof', kind: 'submodel', name: 'Roof', partIds: ['roof1'] },
    ]);
    const detach = panels.find((p) => p.kind === 'detach');
    expect(detach).toBeDefined();
    expect(detach!.partIds).toEqual(['roof1']);
    expect(detach!.poseTransform?.type).toBe('translate');
    if (detach!.poseTransform?.type === 'translate') {
      expect(detach!.poseTransform.offset[1]).toBeGreaterThanOrEqual(28);
    }
    expect(detach!.arrow3d?.kind).toBe('detach');
    expect(detach!.arrow3d?.axis).toEqual([0, 1, 0]);
  });

  it('physically detects unoccupied exterior inter-model couplers and rejects blocked interior connectors', () => {
    const parts: PlayFeaturePartInput[] = [
      { id: 'body', partId: '3001', title: 'Brick 2x4', x: 0, y: 0, z: 0, box: makeBox(0, 0, 0, 80, 24, 160) },
      { id: 'coupler_front', partId: '2920', title: 'Train Buffer Beam with Magnet Coupler', x: 0, y: 0, z: 86, box: makeBox(0, 0, 86, 40, 16, 12) },
    ];
    const iface = detectExternalCouplingInterface(parts);
    expect(iface).not.toBeNull();
    expect(iface!.connectorKind).toBe('coupler');
    expect(iface!.outwardNormal).toEqual([0, 0, 1]);
    expect(iface!.partIds).toContain('coupler_front');

    const panels = detectPlayFeaturePanels(parts);
    const couplePanel = panels.find((p) => p.kind === 'couple');
    expect(couplePanel).toBeDefined();
    expect(couplePanel!.externalInterface?.outwardNormal).toEqual([0, 0, 1]);
    expect(couplePanel!.arrow3d?.kind).toBe('couple');
    expect(buildPlayFeatureArrowSvg('couple')).toContain('#facc15');

    // Interior Technic brick completely surrounded by walls is NOT an exterior coupling interface
    const blockedParts: PlayFeaturePartInput[] = [
      { id: 'wall_l', partId: '3001', title: 'Brick 2x4', x: -80, y: 0, z: 0, box: makeBox(-80, 0, 0, 20, 24, 160) },
      { id: 'wall_r', partId: '3001', title: 'Brick 2x4', x: 80, y: 0, z: 0, box: makeBox(80, 0, 0, 20, 24, 160) },
      { id: 'wall_f', partId: '3001', title: 'Brick 2x4', x: 0, y: 0, z: 80, box: makeBox(0, 0, 80, 160, 24, 20) },
      { id: 'wall_b', partId: '3001', title: 'Brick 2x4', x: 0, y: 0, z: -80, box: makeBox(0, 0, -80, 160, 24, 20) },
      { id: 'inner_tech', partId: '3700', title: 'Technic Brick 1x2 with Hole', x: 0, y: 0, z: 0, box: makeBox(0, 0, 0, 20, 24, 40) },
    ];
    expect(detectExternalCouplingInterface(blockedParts)).toBeNull();
  });

  it('applies rigid-body translate & rotate pose transforms non-destructively (including nested children & companionParts)', () => {
    const baseParts = [
      { id: 'a', x: 0, y: 0, z: 0, m: [1, 0, 0, 0, 1, 0, 0, 0, 1] },
      {
        id: 'b',
        x: 0,
        y: 10,
        z: 0,
        m: [1, 0, 0, 0, 1, 0, 0, 0, 1],
        children: [{ id: 'b_ch', x: 10, y: 10, z: 0, m: [1, 0, 0, 0, 1, 0, 0, 0, 1] }],
      },
    ];
    const companion = [{ id: 'comp_1', x: 0, y: 0, z: 120, m: [1, 0, 0, 0, 1, 0, 0, 0, 1] }];

    const lifted = applyPlayFeaturePoseToParts(baseParts, {
      partIds: ['b'],
      poseTransform: { type: 'translate', offset: [0, 40, 0] },
      companionParts: companion,
    });
    expect(lifted).toHaveLength(3);
    expect(lifted[0].y).toBe(0);
    expect(lifted[1].y).toBe(50);
    expect(lifted[1].children![0].y).toBe(50);
    expect(lifted[2].id).toBe('comp_1');
    // Original input must remain untouched
    expect(baseParts[1].y).toBe(10);
    expect(baseParts[1].children![0].y).toBe(10);

    // 90° rotation around Z at origin moves (10, 0, 0) -> (0, 10, 0)
    const rotated = applyPlayFeaturePoseToParts(
      [{ id: 'arm', x: 10, y: 0, z: 0, m: [1, 0, 0, 0, 1, 0, 0, 0, 1] }],
      {
        partIds: ['arm'],
        poseTransform: { type: 'rotate', pivot: [0, 0, 0], axis: [0, 0, 1], angleDeg: 90 },
      },
    );
    expect(rotated[0].x).toBeCloseTo(0, 4);
    expect(rotated[0].y).toBeCloseTo(10, 4);
    expect(rotated[0].z).toBeCloseTo(0, 4);
  });

  it('projects 3D motion arrows through camera MVP into clamped SVG vectors', () => {
    const detachProj = projectPlayFeatureArrow2D(
      { kind: 'detach', anchor: [0, 20, 0], axis: [0, 1, 0], spanLdu: 40 },
      ORTHO_MVP,
      0,
      0,
      400,
      300,
    );
    expect(detachProj).not.toBeNull();
    expect(detachProj!.headAtStart).toBe(true);
    expect(detachProj!.headAtEnd).toBe(true);
    const svg = buildProjectedPlayFeatureArrowSvg(detachProj!, 400, 300);
    expect(svg).toContain('viewBox="0 0 400 300"');
    expect(svg).toContain('#facc15');
    expect(svg).toContain('<polygon');

    const rotateProj = projectPlayFeatureArrow2D(
      { kind: 'rotate', anchor: [0, 0, 0], axis: [0, 0, 1], tangent: [1, 0, 0], spanLdu: 30 },
      ORTHO_MVP,
      0,
      0,
      400,
      300,
    );
    expect(rotateProj).not.toBeNull();
    expect(rotateProj!.points.length).toBeGreaterThan(10);
    expect(rotateProj!.headAtStart).toBe(false);
    expect(rotateProj!.headAtEnd).toBe(true);
  });

  it('computes balanced spread grid layouts for 1–4 panels in landscape and portrait', () => {
    const p3Portrait = computePlayFeatureGridLayout(3, false);
    expect(p3Portrait.cols).toBe(2);
    expect(p3Portrait.rows).toBe(2);
    expect(p3Portrait.slots[0].colSpan).toBe(2);
    expect(p3Portrait.slots[1].colSpan).toBe(1);
    expect(p3Portrait.slots[2].colSpan).toBe(1);

    const p4Land = computePlayFeatureGridLayout(4, true);
    expect(p4Land.cols).toBe(2);
    expect(p4Land.rows).toBe(2);
    expect(p4Land.slots).toHaveLength(4);
  });

  it('extracts part boxes, chapter partIds, and hingePoses via collectPlayFeatureModelInputs', () => {
    const model = {
      chapters: [
        {
          id: 'ch1',
          kind: 'submodel',
          name: 'Hatch',
          steps: [
            { id: 's1', parts: [{ id: 'p1', p: '3937', x: 0, y: 10, z: 0 }] },
            {
              id: 's2',
              isHingePoseStep: true,
              parts: [],
              hingePose: {
                id: 'hp1',
                partIds: ['p1'],
                angleDeg: 25,
                indicators: [{ pivot: [0, 0, 0], axis: [1, 0, 0], startDir: [0, 1, 0], radius: 30 }],
              },
            },
          ],
        },
      ],
    };
    const allParts = [{ id: 'p1', p: '3937', x: 0, y: 10, z: 0 }];
    const inputs = collectPlayFeatureModelInputs(
      model,
      allParts,
      () => ({ name: 'Hinge Brick' }),
      () => makeBox(0, 10, 0),
    );
    expect(inputs.parts[0].chapterId).toBe('ch1');
    expect(inputs.parts[0].box?.center).toEqual([0, 10, 0]);
    expect(inputs.chapters[0].partIds).toEqual(['p1']);
    expect(inputs.hingePoses).toHaveLength(1);
    expect(inputs.hingePoses[0].pivot).toEqual([0, 0, 0]);
  });
});
