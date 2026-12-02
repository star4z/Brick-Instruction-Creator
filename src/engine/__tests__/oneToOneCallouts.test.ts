import { describe, expect, it } from 'vitest';
import {
  build1to1RulerCardSvg,
  classifyPartLengthBadge,
  collectStep1to1RulerRows,
  computeRulerCardLayout,
  detectCoaxialPositionCallout,
  type CoaxialPartSnapshot,
} from '../lengthBadges';
import {
  applyRigidTransformToPart,
  computeCoaxial1to1Transform,
  computePart1to1Transform,
  mulMat3Vec3,
} from '../oneToOneRender';

function det3(m: readonly number[]): number {
  return (
    m[0] * (m[4] * m[8] - m[5] * m[7]) -
    m[1] * (m[3] * m[8] - m[5] * m[6]) +
    m[2] * (m[3] * m[7] - m[4] * m[6])
  );
}

describe('1:1 Callouts: non-standard liftarm exclusion, mechanical-stop coaxial logic, and 3D model rendering', () => {
  it('excludes modified / non-standard liftarms by title and cross-section geometry while keeping standard straight liftarms', () => {
    // Non-standard liftarms (e.g. 2825 with perpendicular stud connector/boss)
    expect(classifyPartLengthBadge('Technic, Liftarm, Modified Stud Connector Thin 1 x 4', '2825')).toBeNull();
    expect(classifyPartLengthBadge('Technic Beam 1 x 4 Thin with Stud Connector', '2825')).toBeNull();
    expect(classifyPartLengthBadge('Technic Liftarm 1 x 4 Thin with Boss')).toBeNull();
    expect(classifyPartLengthBadge('Technic Liftarm 1 x 3 with Perpendicular Pin')).toBeNull();
    // Even if title omits "Modified", oversized cross-section (> 17.5 x 21.5 LDU) is rejected geometrically
    expect(classifyPartLengthBadge('Technic Liftarm 1 x 4 Thin', '992825', [18, 26, 80])).toBeNull();

    // Standard flat straight liftarms & Technic bricks still pass
    expect(classifyPartLengthBadge('Technic Liftarm 1 x 5 Thick', '32316', [16, 20, 100])).toMatchObject({
      lengthL: 5,
      label: '5',
      shape: 'square',
      kind: 'liftarm',
    });
    expect(classifyPartLengthBadge('Technic, Liftarm Thin 1 x 4 - Axle Holes', '32449', [8, 20, 80])).toMatchObject({
      lengthL: 4,
      label: '4',
      shape: 'square',
      kind: 'liftarm',
    });
    expect(classifyPartLengthBadge('Technic Brick 1 x 7 with Holes', '3894', [20, 28, 140])).toMatchObject({
      lengthL: 7,
      label: '7',
      shape: 'square',
      kind: 'technic_brick',
    });
  });

  it('emits a coaxial position callout when a liftarm is placed partway along an axle in Step 1, and suppresses the bush callout in Step 2 when it abuts that liftarm', () => {
    // Step 1: 3L vertical axle (y = -60..0) pierced through end hole of a 4L liftarm (z = -10..70, y = -28..-10)
    const axle3: CoaxialPartSnapshot = {
      id: 'axle_3',
      title: 'Technic Axle 3',
      colorHex: '#facc15',
      box: { min: [-6, -60, -6], max: [6, 0, 6], center: [0, -30, 0] },
    };
    const liftarm2825: CoaxialPartSnapshot = {
      id: 'liftarm_1',
      title: 'Technic, Liftarm, Modified Stud Connector Thin 1 x 4',
      colorHex: '#1b2a34',
      box: { min: [-9, -28, -9], max: [9, -10, 70], center: [0, -19, 30.5] },
    };

    const step1Coax = detectCoaxialPositionCallout([axle3, liftarm2825], []);
    expect(step1Coax).not.toBeNull();
    expect(step1Coax!.axlePartId).toBe('axle_3');
    expect(step1Coax!.collarPartId).toBe('liftarm_1');
    expect(step1Coax!.collarKind).toBe('liftarm');
    expect(step1Coax!.axleLengthL).toBe(3);

    // Step 2: 1L bush (y = -47.4..-27.4) slides onto the same 3L axle flush against liftarm_1 (gap ~0.6 LDU)
    const bush1L: CoaxialPartSnapshot = {
      id: 'bush_1',
      title: 'Technic Bush',
      colorHex: '#1b2a34',
      box: { min: [-8, -47.4, -8], max: [8, -27.4, 8], center: [0, -37.4, 0] },
    };
    const step2Coax = detectCoaxialPositionCallout([bush1L], [axle3, liftarm2825]);
    expect(step2Coax).toBeNull();

    // If a bush is instead floating partway along a longer axle with NO abutting prevPart, it still emits a callout
    const longAxle: CoaxialPartSnapshot = {
      id: 'axle_6',
      title: 'Technic Axle 6',
      colorHex: '#1b2a34',
      box: { min: [-6, -120, -6], max: [6, 0, 6], center: [0, -60, 0] },
    };
    const floatingBush: CoaxialPartSnapshot = {
      id: 'bush_float',
      title: 'Technic Bush',
      colorHex: '#9ea3a8',
      box: { min: [-8, -95, -8], max: [8, -75, 8], center: [0, -85, 0] },
    };
    const floatCoax = detectCoaxialPositionCallout([floatingBush], [longAxle, liftarm2825]);
    expect(floatCoax).not.toBeNull();
    expect(floatCoax!.collarPartId).toBe('bush_float');
  });

  it('orients single parts and coaxial assemblies with exact 1:1 horizontal X scale and right-handed determinant', () => {
    const axleRot = computePart1to1Transform([12, 60, 12], 'axle');
    expect(det3(axleRot)).toBeCloseTo(1, 5);
    // Longest local axis (Y = 60 LDU) maps to +/-X with zero foreshortening
    const mappedEnd = mulMat3Vec3(axleRot, [0, 30, 0]);
    expect(Math.abs(mappedEnd[0])).toBeCloseTo(30, 4);

    const liftarmRot = computePart1to1Transform([16, 20, 100], 'liftarm');
    expect(det3(liftarmRot)).toBeCloseTo(1, 5);
    const mappedBeamEnd = mulMat3Vec3(liftarmRot, [0, 0, 50]);
    expect(Math.abs(mappedBeamEnd[0])).toBeCloseTo(50, 4);

    // Coaxial assembly: vertical 3L axle + perpendicular 4L liftarm
    const axlePart = {
      x: 0,
      y: -30,
      z: 0,
      m: [0, -1, 0, -1, 0, 0, 0, 0, -1], // local X -> world -Y
      box: { min: [-6, -60, -6] as const, max: [6, 0, 6] as const, center: [0, -30, 0] as const },
    };
    const collarPart = {
      x: 0,
      y: -18,
      z: 0,
      m: [-1, 0, 0, 0, -1, 0, 0, 0, 1],
      box: { min: [-9, -28, -9] as const, max: [9, -10, 70] as const, center: [0, -19, 30.5] as const },
    };
    const xf = computeCoaxial1to1Transform(axlePart, collarPart, [60, 12, 12]);
    expect(det3(xf.rot)).toBeCloseTo(1, 5);

    const tAxle = applyRigidTransformToPart(axlePart, xf);
    const tCollar = applyRigidTransformToPart(collarPart, xf);
    // Axle center maps to origin; collar offset along axle (12 LDU in Y) maps to exact 12 LDU along X
    expect(tAxle.x).toBeCloseTo(0, 4);
    expect(Math.abs(tCollar.x - tAxle.x)).toBeCloseTo(12, 4);
  });

  it('embeds 3D rendered images directly in build1to1RulerCardSvg at exact 1:1 physical dimensions', () => {
    const axle3 = classifyPartLengthBadge('Technic Axle 3', '4519')!;
    const fakePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const rows = collectStep1to1RulerRows([
      {
        badge: axle3,
        colorHex: '#facc15',
        partId: '4519',
        colorId: 14,
        render3d: {
          dataUrl: fakePng,
          widthMm: 26,
          heightMm: 7.5,
        },
      },
    ]);

    const pxPerMm = 3.78;
    const layout = computeRulerCardLayout(rows, pxPerMm);
    expect(layout.rows[0].barW).toBe(Math.round(26 * pxPerMm));
    expect(layout.rows[0].barH).toBe(Math.round(7.5 * pxPerMm));

    const svg = build1to1RulerCardSvg(rows, pxPerMm);
    expect(svg).toContain(`<image href="${fakePng}"`);
    // Should NOT fall back to the basic 2D silhouette lines
    expect(svg).not.toContain('stroke-width="0.9"');
  });
});
