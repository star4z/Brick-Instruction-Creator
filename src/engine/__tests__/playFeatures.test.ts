import { describe, expect, it } from 'vitest';
import {
  applyPlayFeaturePoseToParts,
  buildPlayFeatureArrowSpec,
  buildPlayFeatureArrowSvg,
  buildProjectedPlayFeatureArrowSvg,
  collectPlayFeatureModelInputs,
  computePlayFeatureDividerLines,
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

  it('computes normalized hairline divider lines matching 1–4 panel layouts including hero-wide 3-panel landscape', () => {
    expect(computePlayFeatureDividerLines(computePlayFeatureGridLayout(1, true))).toEqual([]);
    expect(computePlayFeatureDividerLines(computePlayFeatureGridLayout(2, true))).toEqual([
      { x1: 0.5, y1: 0, x2: 0.5, y2: 1 },
    ]);
    expect(computePlayFeatureDividerLines(computePlayFeatureGridLayout(2, false))).toEqual([
      { x1: 0, y1: 0.5, x2: 1, y2: 0.5 },
    ]);
    expect(computePlayFeatureDividerLines(computePlayFeatureGridLayout(3, true))).toHaveLength(2);

    // 3-panel landscape with 1 full-model panel + 2 closeups -> wide bottom hero + 2 top closeups
    const hero3 = computePlayFeatureGridLayout(3, true, [
      { framing: 'closeup' },
      { framing: 'full' },
      { framing: 'closeup' },
    ]);
    expect(hero3.cols).toBe(2);
    expect(hero3.rows).toBe(2);
    expect(hero3.slots[1].colSpan).toBe(2);
    expect(hero3.slots[1].rowStart).toBe(2);
    const heroDivs = computePlayFeatureDividerLines(hero3);
    expect(heroDivs).toEqual([
      { x1: 0, y1: 0.48, x2: 1, y2: 0.48 },
      { x1: 0.5, y1: 0, x2: 0.5, y2: 0.48 },
    ]);

    expect(computePlayFeatureDividerLines(computePlayFeatureGridLayout(4, true))).toEqual([
      { x1: 0.5, y1: 0, x2: 0.5, y2: 1 },
      { x1: 0, y1: 0.5, x2: 1, y2: 0.5 },
    ]);
  });

  it('converts PlayFeatureArrow3D into native PlacementArrowSpec with double-headed segments, curved arcs, and viewRadius scaling', () => {
    const coupleSpec = buildPlayFeatureArrowSpec(
      { kind: 'couple', anchor: [0, 20, 120], axis: [0, 0, 1], spanLdu: 32, headAtStart: true, headAtEnd: true },
      95,
      [220, 38, 38],
    );
    expect(coupleSpec).not.toBeNull();
    expect(coupleSpec!.suppressPrimary).toBe(true);
    expect(coupleSpec!.extraSegments).toHaveLength(1);
    expect(coupleSpec!.extraSegments![0].doubleHeaded).toBe(true);
    expect(coupleSpec!.extraSegments![0].widthScale).toBeCloseTo(1.0, 2);

    const hingeSpec = buildPlayFeatureArrowSpec(
      {
        kind: 'hinge',
        anchor: [0, 200, 0],
        axis: [0, 1, 0],
        tangent: [1, 0, 0],
        spanLdu: 60,
        startAngleDeg: -40,
        endAngleDeg: 40,
        headAtStart: true,
        headAtEnd: true,
      },
      380,
      [22, 163, 74],
    );
    expect(hingeSpec).not.toBeNull();
    expect(hingeSpec!.curvedArcs).toHaveLength(1);
    expect(hingeSpec!.curvedArcs![0].headAtStart).toBe(true);
    expect(hingeSpec!.curvedArcs![0].headAtEnd).toBe(true);
    expect(hingeSpec!.curvedArcs![0].widthScale).toBeGreaterThan(3.0);

    // Style options are honored by fallback SVG renderer
    const customSvg = buildPlayFeatureArrowSvg('hinge', 32, { color: '#dc2626', outlines: false });
    expect(customSvg).toContain('#dc2626');
    expect(customSvg).not.toContain('#0f172a');
  });

  it('zooms in on localized movable parts (roof hinge) while keeping macro articulated joints in full-model view', () => {
    const parts: PlayFeaturePartInput[] = [];
    // Build an elongated two-section articulated vehicle along Z (-320..+320, width 80, height 120)
    // with a central turntable at z = 0, a shared lower bogie under z = 0, and a standing minifigure off to the side
    for (let i = 0; i < 16; i++) {
      const z = -300 + i * 18;
      parts.push({
        id: `front_${i}`,
        partId: '3001',
        title: 'Brick 2 x 4',
        x: 0,
        y: 60,
        z,
        box: makeBox(0, 60, z, 70, 80, 16),
      });
    }
    for (let i = 0; i < 16; i++) {
      const z = 30 + i * 18;
      parts.push({
        id: `back_${i}`,
        partId: '3001',
        title: 'Brick 2 x 4',
        x: 0,
        y: 60,
        z,
        box: makeBox(0, 60, z, 70, 80, 16),
      });
    }
    // Shared lower undercarriage spanning across z = 0 (below upperBodyMinY)
    parts.push({
      id: 'center_bogie',
      partId: '3028',
      title: 'Plate 6 x 12',
      x: 0,
      y: 12,
      z: 0,
      box: makeBox(0, 12, 0, 50, 12, 80),
    });
    // Vertical turntable pivot at z = 0
    parts.push({
      id: 'joint_pivot',
      partId: '3680',
      title: 'Turntable 2 x 2 Plate',
      x: 0,
      y: 28,
      z: 0,
      m: [1, 0, 0, 0, 1, 0, 0, 0, 1],
      box: makeBox(0, 28, 0, 40, 12, 40),
    });
    // Localized hinged mechanism on the roof (tilted 50° around X)
    parts.push({
      id: 'roof_base',
      partId: '92582',
      title: 'Hinge Plate 2 x 2 Locking',
      x: 0,
      y: 108,
      z: -160,
      m: [1, 0, 0, 0, 1, 0, 0, 0, 1],
      box: makeBox(0, 108, -160, 24, 8, 24),
    });
    parts.push({
      id: 'roof_arm',
      partId: '44302',
      title: 'Hinge Plate 1 x 2 Locking',
      x: 0,
      y: 126,
      z: -160,
      m: [1, 0, 0, 0, 0.643, -0.766, 0, 0.766, 0.643],
      box: makeBox(0, 126, -160, 20, 24, 20),
    });
    // Tilted minifigure arm sitting inside the cabin (must be excluded from mechanical hinges!)
    parts.push({
      id: 'mf_arm',
      partId: '3818',
      title: 'Minifig Arm Right',
      x: 0,
      y: 65,
      z: 0,
      m: [1, 0, 0, 0, 0.5, -0.866, 0, 0.866, 0.5],
      box: makeBox(0, 65, 0, 10, 18, 10),
      isMinifig: true,
    });
    // Standalone minifigure off to the side
    parts.push({
      id: 'mf_side',
      partId: '973',
      title: 'Minifig Torso',
      x: 160,
      y: 30,
      z: -240,
      box: makeBox(160, 30, -240, 24, 60, 16),
      isMinifig: true,
    });

    const panels = detectPlayFeaturePanels(parts);
    const hinge = panels.find((p) => p.kind === 'hinge');
    const joint = panels.find((p) => p.kind === 'rotate');

    expect(hinge).toBeDefined();
    expect(hinge!.partIds).toContain('roof_arm');
    expect(hinge!.partIds).not.toContain('mf_arm');
    expect(hinge!.framing).toBe('closeup');
    expect(hinge!.focusBox).toBeDefined();
    expect(hinge!.poseTransform?.type).toBe('rotate');
    expect(hinge!.animationMode).toBe('oscillate');

    expect(joint).toBeDefined();
    expect(joint!.label).toBe('Articulated Joint');
    expect(joint!.framing).toBe('full');
    expect(joint!.focusBox).toBeUndefined();
    expect(joint!.poseTransform?.type).toBe('rotate');
    expect(joint!.animationMode).toBe('oscillate');
  });

  it('rejects bottom-mounted submodels and freestanding ground props in pf_detach, and checks Technic pin-hole axis in pf_couple', () => {
    // 1. Technic Brick 1x1 with Hole on side wall (+X) whose LDraw local-Z hole runs along Z (NOT X) must NOT match side wall
    const wallParts: PlayFeaturePartInput[] = [
      { id: 'body_a', partId: '3001', title: 'Brick 2 x 4', x: 0, y: 20, z: -60, box: makeBox(0, 20, -60, 80, 40, 100) },
      { id: 'body_b', partId: '3001', title: 'Brick 2 x 4', x: 0, y: 20, z: 60, box: makeBox(0, 20, 60, 80, 40, 100) },
      {
        id: 'side_tech',
        partId: '6541',
        title: 'Technic Brick 1 x 1 with Hole',
        x: 40,
        y: 20,
        z: 0,
        m: [1, 0, 0, 0, 1, 0, 0, 0, 1], // Hole runs along world Z, NOT X!
        box: makeBox(40, 20, 0, 20, 24, 20),
      },
    ];
    expect(detectExternalCouplingInterface(wallParts)).toBeNull();

    // Rotate 90° around Y so local-Z hole points along world X -> now it IS a valid exterior pin port!
    wallParts[2].m = [0, 0, 1, 0, 1, 0, -1, 0, 0];
    const port = detectExternalCouplingInterface(wallParts);
    expect(port).not.toBeNull();
    expect(port!.connectorKind).toBe('technic_port');
    expect(port!.outwardNormal).toEqual([1, 0, 0]);

    // 2. Bottom-mounted undercarriage + freestanding ground prop should NOT be lifted vertically as detachable sections
    const modelParts: PlayFeaturePartInput[] = [];
    for (let i = 0; i < 20; i++) {
      modelParts.push({
        id: `hull_${i}`,
        partId: '3001',
        title: 'Brick 2 x 4',
        x: (i % 4) * 20 - 30,
        y: 50 + Math.floor(i / 4) * 16,
        z: 0,
        box: makeBox((i % 4) * 20 - 30, 50 + Math.floor(i / 4) * 16, 0, 20, 16, 60),
      });
    }
    const underParts: PlayFeaturePartInput[] = [
      { id: 'under_1', partId: '3020', title: 'Plate 2 x 4', x: 0, y: 10, z: 0, box: makeBox(0, 10, 0, 60, 12, 40) },
      { id: 'under_2', partId: '3020', title: 'Plate 2 x 4', x: 0, y: 20, z: 0, box: makeBox(0, 20, 0, 60, 12, 40) },
    ];
    const propParts: PlayFeaturePartInput[] = [
      { id: 'prop_1', partId: '3001', title: 'Brick 2 x 2', x: 220, y: 80, z: 0, box: makeBox(220, 80, 0, 20, 40, 20) },
      { id: 'prop_2', partId: '3001', title: 'Brick 2 x 2', x: 220, y: 110, z: 0, box: makeBox(220, 110, 0, 20, 20, 20) },
    ];
    const panels = detectPlayFeaturePanels([...modelParts, ...underParts, ...propParts], [
      { id: 'sub_under', kind: 'submodel', name: 'Undercarriage', partIds: ['under_1', 'under_2'] },
      { id: 'sub_prop', kind: 'submodel', name: 'Trash Can', partIds: ['prop_1', 'prop_2'] },
    ]);
    expect(panels.find((p) => p.kind === 'detach')).toBeUndefined();
  });
});

