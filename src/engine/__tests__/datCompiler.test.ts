import { describe, expect, it } from 'vitest';
import {
  STUD_INNER_COLOR_FLAG,
  STUD_SIDE_COLOR_FLAG,
  compileDatEntry,
  computeMeshHeadedShaftDir,
  isDirectRgbColor,
  normalizeDatRef,
  type DatEntrySource,
} from '../datCompiler';
import {
  collectReferencedTexmapNames,
  extractBase64FromPeTexInfoLine,
  extractTexmapTextureNamesFromLines,
  hashTextureBase64,
  normalizeTextureName,
  textureStore,
} from '../textureStore';
import {
  convertStudioDatLinesToLDraw,
  isUnconvertedStudioDatLines,
} from '../../data/bricklinkColors';

function makeTriangles(count: number, cx: number, cy: number, cz: number, color = 16): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const ox = cx + (i % 7) * 0.05;
    const oy = cy + Math.floor(i / 7) * 0.01;
    out.push(
      `3 ${color} ${ox} ${oy} ${cz} ${ox + 1} ${oy} ${cz} ${ox} ${oy + 1} ${cz + 0.5}`,
    );
  }
  return out;
}

function makeEdges(count: number, cx: number, cy: number, cz: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(`2 24 ${cx} ${cy + i * 0.01} ${cz} ${cx + 1} ${cy + i * 0.01} ${cz}`);
  }
  return out;
}

function hasVertexNearX(tris: Float32Array, targetX: number, tol = 2.5): boolean {
  for (let i = 0; i < tris.length; i += 3) {
    if (Math.abs(tris[i] - targetX) <= tol) return true;
  }
  return false;
}

describe('compileDatEntry — minifigure torso & sibling-fair budgeting', () => {
  it('compiles BOTH right and left hands on high-detail Studio torso assemblies exceeding 2,000 triangles', () => {
    // Reproduces the exact Studio model2.ldr bug where torso + right arm + left arm + right hand
    // crossed the old 18,000-float (2,000-tri) cap, causing the 2nd 3820.dat (left hand) to vanish.
    const db = new Map<string, DatEntrySource>([
      [
        '973',
        {
          key: '973',
          lines: [...makeTriangles(500, 0, 16, 0), ...makeEdges(250, 0, 16, 0)],
        },
      ],
      [
        '3818',
        {
          key: '3818',
          lines: [...makeTriangles(700, 0, 10, 0), ...makeEdges(250, 0, 10, 0)],
        },
      ],
      [
        '3819',
        {
          key: '3819',
          lines: [...makeTriangles(700, 0, 10, 0), ...makeEdges(250, 0, 10, 0)],
        },
      ],
      [
        '3820',
        {
          key: '3820',
          lines: [...makeTriangles(400, 0, 0, 0), ...makeEdges(200, 0, 0, 0)],
        },
      ],
    ]);

    const torsoAsm: DatEntrySource = {
      key: '973c01',
      lines: [
        '1 16 0 0 0 1 0 0 0 1 0 0 0 1 973.dat',
        '1 16 -15.552 9 0 0.985 -0.17 0 0.17 0.985 0 0 0 1 3818.dat',
        '1 16 15.552 9 0 0.985 0.17 0 -0.17 0.985 0 0 0 1 3819.dat',
        '1 14 -23.6904 26.774 -9.8982 1 0 0 0 1 0 0 0 1 3820.dat',
        '1 14 23.6904 26.774 -9.8982 1 0 0 0 1 0 0 0 1 3820.dat',
      ],
    };

    const mesh = compileDatEntry(torsoAsm, (ref) => db.get(normalizeDatRef(ref)));
    expect(mesh).not.toBeNull();
    // All 500 + 700 + 700 + 400 + 400 = 2,700 triangles must compile without truncation
    expect(mesh!.tris.length).toBe(2700 * 9);
    // Both right hand (-23.69) and left hand (+23.69) must be present!
    expect(hasVertexNearX(mesh!.tris, -23.69, 2)).toBe(true);
    expect(hasVertexNearX(mesh!.tris, 23.69, 2)).toBe(true);
    // Both hands must also retain outline edges
    expect(hasVertexNearX(mesh!.edges, -23.69, 2)).toBe(true);
    expect(hasVertexNearX(mesh!.edges, 23.69, 2)).toBe(true);
    // Yellow hand sub-color (14) must be preserved
    expect(mesh!.triCols).not.toBeNull();
    expect(Array.from(mesh!.triCols!).filter((c) => c === 14).length).toBe(800);
  });

  it('preserves torso sides, both arms, and both hands even on ultra-dense printed torsos', () => {
    // Reproduces Step 7 (dense printed jacket with >35,000 print triangles) where direct print
    // geometry previously starved s/973s01.dat, both arms, and both hands.
    const db = new Map<string, DatEntrySource>([
      [
        's/973s01',
        {
          key: 's/973s01',
          lines: makeTriangles(120, 19, 16, 0, 16),
        },
      ],
      [
        'bl_973pb9999',
        {
          key: 'bl_973pb9999',
          lines: [
            // Massive direct print decal placed BEFORE the torso sides subpart
            ...makeTriangles(35000, 0, 16, -10, 3),
            '1 16 0 0 0 1 0 0 0 1 0 0 0 1 s/973s01.dat',
          ],
        },
      ],
      ['3818', { key: '3818', lines: makeTriangles(300, 0, 10, 0) }],
      ['3819', { key: '3819', lines: makeTriangles(300, 0, 10, 0) }],
      ['3820', { key: '3820', lines: makeTriangles(250, 0, 0, 0) }],
    ]);

    const printedTorsoAsm: DatEntrySource = {
      key: 'bl_973pb9999c01',
      lines: [
        '1 16 0 0 0 1 0 0 0 1 0 0 0 1 bl_973pb9999.dat',
        '1 16 -15.552 9 0 1 0 0 0 1 0 0 0 1 3818.dat',
        '1 16 15.552 9 0 1 0 0 0 1 0 0 0 1 3819.dat',
        '1 14 -23.69 26.77 -9.9 1 0 0 0 1 0 0 0 1 3820.dat',
        '1 14 23.69 26.77 -9.9 1 0 0 0 1 0 0 0 1 3820.dat',
      ],
    };

    const mesh = compileDatEntry(printedTorsoAsm, (ref) => db.get(normalizeDatRef(ref)));
    expect(mesh).not.toBeNull();
    // Torso sides (x=+19), both arms (x=±15.55), and BOTH hands (x=±23.69) must all exist!
    expect(hasVertexNearX(mesh!.tris, 19, 1.5)).toBe(true);
    expect(hasVertexNearX(mesh!.tris, -15.55, 1.5)).toBe(true);
    expect(hasVertexNearX(mesh!.tris, 15.55, 1.5)).toBe(true);
    expect(hasVertexNearX(mesh!.tris, -23.69, 1.5)).toBe(true);
    expect(hasVertexNearX(mesh!.tris, 23.69, 1.5)).toBe(true);
    // Both yellow hands compiled in full (250 + 250 = 500 yellow triangles)
    expect(Array.from(mesh!.triCols!).filter((c) => c === 14).length).toBe(500);
  });

  it('synthesizes ndis primitives (including 4-4ndis and fractional 1-8ndis) with smooth 48-segment resolution', () => {
    const part44: DatEntrySource = {
      key: 'ndis_test',
      lines: [
        '1\t16\t0\t0\t0\t5\t0\t0\t0\t1\t0\t0\t0\t5\t4-4ndis.dat',
      ],
    };
    const mesh44 = compileDatEntry(part44, () => null);
    expect(mesh44).not.toBeNull();
    // High-resolution 48-segment LDraw circle: 4 quadrants * 12 segments = 48 triangles
    expect(mesh44!.tris.length).toBe(48 * 9);
    expect(mesh44!.min[0]).toBeCloseTo(-5, 3);
    expect(mesh44!.max[0]).toBeCloseTo(5, 3);

    const part18: DatEntrySource = {
      key: 'ndis_1_8_test',
      lines: ['1 16 0 0 0 1 0 0 0 1 0 0 0 1 1-8ndis.dat'],
    };
    const mesh18 = compileDatEntry(part18, () => null);
    expect(mesh18).not.toBeNull();
    // 1/8th circle = 6 segments at 7.5° steps
    expect(mesh18!.tris.length).toBe(6 * 9);
  });

  it('preserves all 4 front forehead & chin torus bevels on high-poly printed minifigure heads even when torus .dat files are absent', () => {
    const lines: string[] = ['0 Minifig Head with Detailed Sunglasses Print'];
    for (let i = 0; i < 2400; i++) {
      const x0 = -4 + (i % 40) * 0.2;
      const y0 = 6 + Math.floor(i / 40) * 0.15;
      lines.push(`3 1 ${x0} ${y0} -13 ${x0 + 0.18} ${y0} -13 ${x0 + 0.09} ${y0 + 0.12} -13`);
    }
    lines.push(
      '1 16 0 4 0 0 0 -8 0 -6.4 0 -8 0 0 t04o6250.dat',
      '1 16 0 4 0 8 0 0 0 -6.4 0 0 0 -8 t04o6250.dat',
      '1 16 0 17 0 0 0 8 0 6.4 0 -8 0 0 t04o6250.dat',
      '1 16 0 17 0 -8 0 0 0 6.4 0 0 0 -8 t04o6250.dat',
    );

    const mesh = compileDatEntry({ key: '3626cp_test', lines }, () => null);
    expect(mesh).not.toBeNull();
    // 2,400 face tris + 4 * 32 torus tris = 2,528 tris
    expect(mesh!.tris.length).toBe(2528 * 9);
    expect(mesh!.min[0]).toBeCloseTo(-13, 1);
    expect(mesh!.max[0]).toBeCloseTo(13, 1);
    expect(mesh!.min[1]).toBeCloseTo(-21, 1);
    expect(mesh!.max[1]).toBeCloseTo(0, 1);
    expect(mesh!.max[2]).toBeCloseTo(13, 1);
  });

  it('synthesizes missing t08o6250, t16o6250, cone, rinN, and box5 fallback primitives', () => {
    const t08 = compileDatEntry({ key: 't08', lines: ['1 16 0 0 0 1 0 0 0 1 0 0 0 1 t08o6250.dat'] }, () => null);
    const t16 = compileDatEntry({ key: 't16', lines: ['1 16 0 0 0 1 0 0 0 1 0 0 0 1 t16o6250.dat'] }, () => null);
    const rin3 = compileDatEntry({ key: 'rin3', lines: ['1 16 0 0 0 1 0 0 0 1 0 0 0 1 1-16rin3.dat'] }, () => null);
    const cone = compileDatEntry({ key: 'con0', lines: ['1 16 0 0 0 1 0 0 0 1 0 0 0 1 1-4con0.dat'] }, () => null);
    const box5 = compileDatEntry({ key: 'box5', lines: ['1 16 0 0 0 1 0 0 0 1 0 0 0 1 box5.dat'] }, () => null);

    expect(t08!.tris.length / 9).toBe(16);
    expect(t16!.tris.length / 9).toBe(8);
    expect(rin3!.tris.length / 9).toBe(6);
    expect(cone!.tris.length / 9).toBe(4);
    expect(box5!.tris.length / 9).toBe(10);
  });

  it('prefers !TEXMAP FALLBACK geometry when present and unwraps 0 !: lines when FALLBACK is absent', () => {
    const withFallback = compileDatEntry(
      {
        key: 'tex_fb',
        lines: [
          '0 !TEXMAP START PLANAR 0 0 0 1 0 0 0 1 0 face.png',
          '0 !: 3 16 0 0 0 10 0 0 0 10 0',
          '0 !TEXMAP FALLBACK',
          '3 1 0 0 0 5 0 0 0 5 0',
          '3 4 5 0 0 10 0 0 5 5 0',
          '0 !TEXMAP END',
        ],
      },
      () => null,
    );
    expect(withFallback!.tris.length / 9).toBe(2);
    expect(Array.from(withFallback!.triCols!)).toEqual([1, 4]);

    const withoutFallback = compileDatEntry(
      {
        key: 'tex_only',
        lines: [
          '0 !TEXMAP START PLANAR 0 0 0 1 0 0 0 1 0 face.png',
          '0 !: 4 16 0 0 0 10 0 0 10 10 0 0 10 0',
          '0 !TEXMAP END',
        ],
      },
      () => null,
    );
    expect(withoutFallback!.tris.length / 9).toBe(2);
  });

  it('triangulates concave quads safely without folding over', () => {
    // Concave at vertex b (1, 1): diagonal (a, c) lies outside, diagonal (b, d) lies inside
    const mesh = compileDatEntry(
      { key: 'concave_quad', lines: ['4 1 0 0 0 1 1 0 4 0 0 1 4 0'] },
      () => null,
    );
    expect(mesh).not.toBeNull();
    expect(mesh!.tris.length / 9).toBe(2);
    // Both triangle normals must agree in orientation
    const n1z = mesh!.norms[2];
    const n2z = mesh!.norms[9 + 2];
    expect(n1z * n2z).toBeGreaterThan(0.99);
  });

  it('compiles 2736 Technic Axle Towball with a continuous solid axle shaft (no floating axleend X)', () => {
    // Reproduces the bug where SKIPPED_UNDERSIDE_RE dropped axlehol8/axlehol2/axlehol9,
    // erasing the 17-LDU cross-axle shaft and leaving axleend.dat floating in mid-air at x=17.
    const towball2736: DatEntrySource = {
      key: '2736',
      lines: [
        '1 16 0 0 0 0 1 0 1 0 0 0 0 1 axlehol2.dat',
        '1 16 0 0 0 0 1 0 1 0 0 0 0 1 axlehol9.dat',
        '1 16 17 0 0 0 1 0 1 0 0 0 0 1 axlehol2.dat',
        '1 16 17 0 0 0 1 0 1 0 0 0 0 1 axlehol9.dat',
        '1 16 0 0 0 0 17 0 1 0 0 0 0 1 axlehol8.dat',
        '1 16 17 0 0 0 -1 0 1 0 0 0 0 -1 axleend.dat',
        '1 16 0 0 0 0 -2 0 8 0 0 0 0 -8 4-4cylc.dat',
      ],
    };

    const countShaftSpanningTris = (tris: Float32Array): number => {
      let spanning = 0;
      for (let i = 0; i < tris.length; i += 9) {
        const xs = [tris[i], tris[i + 3], tris[i + 6]];
        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);
        if (minX <= 0.1 && maxX >= 16.9) spanning++;
      }
      return spanning;
    };

    // Case 1: Official subfiles present in library (axlehol8 uses 4x box2-9p + 8 outer quads)
    const db = new Map<string, DatEntrySource>([
      [
        'box2-9p',
        {
          key: 'box2-9p',
          lines: [
            '2 24 1 1 1 -1 1 1',
            '2 24 1 -1 1 -1 -1 1',
            '2 24 1 1 -1 -1 1 -1',
            '4 16 1 1 1 1 1 -1 -1 1 -1 -1 1 1',
            '4 16 1 1 1 -1 1 1 -1 -1 1 1 -1 1',
          ],
        },
      ],
      [
        'axlehol8',
        {
          key: 'axlehol8',
          lines: [
            '1 16 3.80115 .5 3.80115 0 -1.80115 0 .5 0 0 0 0 -1.80115 box2-9p.dat',
            '1 16 -3.80115 .5 3.80115 0 1.80115 0 .5 0 0 0 0 -1.80115 box2-9p.dat',
            '1 16 -3.80115 .5 -3.80115 0 1.80115 0 .5 0 0 0 0 1.80115 box2-9p.dat',
            '1 16 3.80115 .5 -3.80115 0 -1.80115 0 .5 0 0 0 0 1.80115 box2-9p.dat',
            '4 16 5.6023 1 2 5.6023 0 2 6 0 0 6 1 0',
            '4 16 2 1 5.6023 0 1 6 0 0 6 2 0 5.6023',
            '4 16 -2 1 5.6023 -2 0 5.6023 0 0 6 0 1 6',
            '4 16 -5.6023 1 2 -6 1 0 -6 0 0 -5.6023 0 2',
            '4 16 -5.6023 1 -2 -5.6023 0 -2 -6 0 0 -6 1 0',
            '4 16 2 1 -5.6023 2 0 -5.6023 0 0 -6 0 1 -6',
            '4 16 -2 1 -5.6023 0 1 -6 0 0 -6 -2 0 -5.6023',
            '4 16 5.6023 1 -2 6 1 0 6 0 0 5.6023 0 -2',
          ],
        },
      ],
      [
        'axleend',
        {
          key: 'axleend',
          lines: [
            '4 16 6 0 0 5.602 0 2 2 0 2 0 0 0',
            '4 16 -6 0 0 0 0 0 -2 0 2 -5.602 0 2',
            '4 16 6 0 0 0 0 0 2 0 -2 5.602 0 -2',
            '4 16 -6 0 0 -5.602 0 -2 -2 0 -2 0 0 0',
            '4 16 0 0 6 0 0 0 2 0 2 2 0 5.602',
            '4 16 0 0 6 -2 0 5.602 -2 0 2 0 0 0',
            '4 16 0 0 -6 2 0 -5.602 2 0 -2 0 0 0',
            '4 16 0 0 -6 0 0 0 -2 0 -2 -2 0 -5.602',
          ],
        },
      ],
    ]);

    const meshWithLib = compileDatEntry(towball2736, (ref) => db.get(normalizeDatRef(ref)));
    expect(meshWithLib).not.toBeNull();
    // 16 shaft quads * 2 tris = 32 triangles spanning the full 0..17 LDU axle shaft
    expect(countShaftSpanningTris(meshWithLib!.tris)).toBe(32);
    expect(hasVertexNearX(meshWithLib!.edges, 17, 0.1)).toBe(true);

    // Case 2: Procedural fallback when axlehol8/axlehol2/axlehol9/axleend are absent from library
    const meshFallback = compileDatEntry(towball2736, () => null);
    expect(meshFallback).not.toBeNull();
    expect(countShaftSpanningTris(meshFallback!.tris)).toBe(32);
    expect(hasVertexNearX(meshFallback!.edges, 0, 0.1)).toBe(true);
    expect(hasVertexNearX(meshFallback!.edges, 17, 0.1)).toBe(true);
    expect(meshFallback!.max[0]).toBeCloseTo(17, 2);

    // Case 3: axlehol8 present, box2-9p missing -> box2-9p fallback fills all 8 inner shaft walls
    const dbNoBox2 = new Map(db);
    dbNoBox2.delete('box2-9p');
    const meshNoBox2 = compileDatEntry(towball2736, (ref) => dbNoBox2.get(normalizeDatRef(ref)));
    expect(meshNoBox2).not.toBeNull();
    expect(countShaftSpanningTris(meshNoBox2!.tris)).toBe(32);
  });

  it('keeps beamhole/npeghole/stud10 visible and synthesizes underside stud3/stud4 anti-studs locally', () => {
    const db = new Map<string, DatEntrySource>([
      ['beamhole', { key: 'beamhole', lines: makeTriangles(2, 10, 0, 0) }],
      ['npeghole', { key: 'npeghole', lines: makeTriangles(2, 20, 0, 0) }],
      ['stud10', { key: 'stud10', lines: makeTriangles(2, 30, 0, 0) }],
      ['stud3', { key: 'stud3', lines: makeTriangles(2, 40, 0, 0) }],
      ['stud4', { key: 'stud4', lines: makeTriangles(2, 50, 0, 0) }],
    ]);

    const mesh = compileDatEntry(
      {
        key: 'skip_check',
        lines: [
          '1 16 0 0 0 1 0 0 0 1 0 0 0 1 beamhole.dat',
          '1 16 0 0 0 1 0 0 0 1 0 0 0 1 npeghole.dat',
          '1 16 0 0 0 1 0 0 0 1 0 0 0 1 stud10.dat',
          '1 16 0 0 0 1 0 0 0 1 0 0 0 1 stud3.dat',
          '1 16 0 0 0 1 0 0 0 1 0 0 0 1 stud4.dat',
        ],
      },
      (ref) => db.get(normalizeDatRef(ref)),
    );
    expect(mesh).not.toBeNull();
    expect(hasVertexNearX(mesh!.tris, 10, 1.5)).toBe(true);
    expect(hasVertexNearX(mesh!.tris, 20, 1.5)).toBe(true);
    expect(hasVertexNearX(mesh!.tris, 30, 1.5)).toBe(true);
    // stud3/stud4 are synthesized at origin (r=4.0 / r=8.0) rather than walking external db stubs at x=40/50
    expect(hasVertexNearX(mesh!.tris, 40, 1.5)).toBe(false);
    expect(hasVertexNearX(mesh!.tris, 50, 1.5)).toBe(false);
    expect(hasVertexNearX(mesh!.tris, 8.0, 0.25)).toBe(true);
    expect(hasVertexNearX(mesh!.tris, 4.0, 0.25)).toBe(true);
  });

  it('compiles BrickLink Studio dual-sided minifigure heads with PE_TEX_PATH 1/2 and PE_TEX_INFO base64 PNG decals', () => {
    const frontPngB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const backPngB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

    const db = new Map<string, DatEntrySource>([
      [
        's/bl_3626pb3997_0',
        {
          key: 's/bl_3626pb3997_0',
          lines: [
            '0 BFC CERTIFY CCW',
            '3 16 -12.6 -5 -1 12.6 -5 -1 0 -22 -1',
          ],
        },
      ],
      [
        's/bl_3626pb3997_1',
        {
          key: 's/bl_3626pb3997_1',
          lines: [
            '0 BFC CERTIFY CCW',
            '3 16 12.8 -5 0 0 -5 -12.8 0 -22 -12.8 0.99 0.18 0.50 0.18 0.50 0.88',
            '3 16 -12.8 -5 0 0 -22 -12.8 0 -5 -12.8 0.01 0.18 0.50 0.88 0.50 0.18',
          ],
        },
      ],
      [
        's/bl_3626pb3997_2',
        {
          key: 's/bl_3626pb3997_2',
          lines: [
            '0 BFC CERTIFY CCW',
            '3 16 -12.7 -5 0 0 -5 12.7 0 -22 12.7 0.99 0.18 0.50 0.18 0.50 0.88',
          ],
        },
      ],
    ]);

    const headPart: DatEntrySource = {
      key: 'bl_3626pb3997',
      lines: [
        '0 Minifigure, Head Dual Sided',
        '0 Name: bl_3626pb3997.dat',
        '0 BL_Item_No 3626pb3997',
        '0 BFC CERTIFY CCW',
        '0 PE_TEX_PATH 1',
        `0 PE_TEX_INFO ${frontPngB64}`,
        '0 PE_TEX_PATH 2',
        `0 PE_TEX_INFO ${backPngB64}`,
        '1 16 0 0 0 1 0 0 0 1 0 0 0 1 s/bl_3626pb3997_0.dat',
        '1 16 0 0 0 1 0 0 0 1 0 0 0 1 s/bl_3626pb3997_1.dat',
        '1 16 0 0 0 1 0 0 0 1 0 0 0 1 s/bl_3626pb3997_2.dat',
      ],
    };

    const mesh = compileDatEntry(headPart, (ref) => db.get(normalizeDatRef(ref)));
    expect(mesh).not.toBeNull();
    // Base untextured head mesh (_0) has 1 triangle
    expect(mesh!.tris.length / 9).toBe(1);
    // Front (_1) and Back (_2) face decals compile into 2 distinct textured batches
    expect(mesh!.texBatches).toBeDefined();
    expect(mesh!.texBatches!.length).toBe(2);

    const frontBatch = mesh!.texBatches!.find((b) => b.base64Png === frontPngB64);
    const backBatch = mesh!.texBatches!.find((b) => b.base64Png === backPngB64);
    expect(frontBatch).toBeDefined();
    expect(backBatch).toBeDefined();
    expect(frontBatch!.tris.length / 9).toBe(2);
    expect(frontBatch!.uvs.length).toBe(2 * 6);
    expect(frontBatch!.uvs[0]).toBeCloseTo(0.99, 3);
    expect(frontBatch!.uvs[1]).toBeCloseTo(0.18, 3);
    expect(frontBatch!.uvs[5]).toBeCloseTo(0.88, 3);
    expect(backBatch!.tris.length / 9).toBe(1);
    // Bounds include both front (+Z) and back (-Z) textured shells
    expect(mesh!.max[2]).toBeCloseTo(12.8, 1);
    expect(mesh!.min[2]).toBeCloseTo(-12.7, 1);
  });

  it('supports PE_TEX_PATH -1 with explicit quad UVs and preserves UVs across concave quad triangulation', () => {
    const pngB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const part: DatEntrySource = {
      key: 'quad_uv_test',
      lines: [
        '0 PE_TEX_PATH -1',
        `0 PE_TEX_INFO ${pngB64}`,
        // Concave quad at b=(1,1) with explicit UVs (0,0), (0.25,0.25), (1,0), (0.25,1)
        '4 16 0 0 0 1 1 0 4 0 0 1 4 0 0 0 0.25 0.25 1 0 0.25 1',
      ],
    };

    const mesh = compileDatEntry(part, () => null);
    expect(mesh).not.toBeNull();
    expect(mesh!.tris.length).toBe(0);
    expect(mesh!.texBatches?.length).toBe(1);
    const tb = mesh!.texBatches![0];
    expect(tb.tris.length / 9).toBe(2);
    expect(tb.uvs.length).toBe(12);
    // All UVs must remain within [0, 1]
    for (let i = 0; i < tb.uvs.length; i++) {
      expect(tb.uvs[i]).toBeGreaterThanOrEqual(0);
      expect(tb.uvs[i]).toBeLessThanOrEqual(1);
    }
  });

  it('supports Studio PE_TEX_INFO 16-float planar box projection on un-UV-mapped subfiles', () => {
    const pngB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const db = new Map<string, DatEntrySource>([
      [
        'tile_base',
        {
          key: 'tile_base',
          lines: [
            // Top face at y=0 spanning x=-10..10, z=-10..10
            '4 16 -10 0 -10 10 0 -10 10 0 10 -10 0 10',
            // Bottom face at y=8 (outside projection box y in [-2, 2])
            '4 16 -10 8 -10 10 8 -10 10 8 10 -10 8 10',
          ],
        },
      ],
    ]);
    const part: DatEntrySource = {
      key: 'bl_3070bpb001',
      lines: [
        '0 PE_TEX_PATH 0',
        `0 PE_TEX_INFO 0 0 0 20 0 0 0 4 0 0 0 20 -10 -10 10 10 ${pngB64}`,
        '1 16 0 0 0 1 0 0 0 1 0 0 0 1 tile_base.dat',
      ],
    };

    const mesh = compileDatEntry(part, (ref) => db.get(normalizeDatRef(ref)));
    expect(mesh).not.toBeNull();
    // Top face (2 tris) projected into texBatch; bottom face (2 tris) stays untextured
    expect(mesh!.texBatches?.length).toBe(1);
    expect(mesh!.texBatches![0].tris.length / 9).toBe(2);
    expect(mesh!.tris.length / 9).toBe(2);
  });

  it('projects LDraw !TEXMAP START PLANAR UVs when texture is resolved and falls back otherwise', () => {
    const part: DatEntrySource = {
      key: '3626cpx0_test',
      lines: [
        '0 !TEXMAP START PLANAR -13 0 10 13 0 10 -13 21 10 3626cpx0a.png',
        '0 !: 4 16 -13 0 -13 13 0 -13 13 21 -13 -13 21 -13',
        '0 !TEXMAP FALLBACK',
        '3 0 -4 8 -13 4 8 -13 0 12 -13',
        '0 !TEXMAP END',
      ],
    };

    // With texture available -> uses !TEXMAP geometry with projected UVs (top-left -> u=0,v=1; bottom-right -> u=1,v=0)
    const withTex = compileDatEntry(part, () => null, {
      lookupTexture: (name) => (name === '3626cpx0a.png' ? { texKey: 'tex_cpx0a' } : null),
    });
    expect(withTex).not.toBeNull();
    expect(withTex!.texBatches?.length).toBe(1);
    expect(withTex!.texBatches![0].texKey).toBe('tex_cpx0a');
    expect(withTex!.texBatches![0].tris.length / 9).toBe(2);
    // Vertex 0 is (-13, 0, -13) -> u=0, v=1 (top-left in OpenGL UV space)
    expect(withTex!.texBatches![0].uvs[0]).toBeCloseTo(0, 4);
    expect(withTex!.texBatches![0].uvs[1]).toBeCloseTo(1, 4);

    // Without texture -> keeps FALLBACK polygon (1 black triangle)
    const withoutTex = compileDatEntry(part, () => null);
    expect(withoutTex).not.toBeNull();
    expect(withoutTex!.texBatches).toBeUndefined();
    expect(withoutTex!.tris.length / 9).toBe(1);
    expect(Array.from(withoutTex!.triCols!)).toEqual([0]);
  });

  it('preserves direct RGB 0x2RRGGBB colors in Int32Array triCols and never confuses negative IDs with direct RGB', () => {
    const part: DatEntrySource = {
      key: 'direct_rgb_face',
      lines: ['3 0x2FF8844 0 0 -13 5 0 -13 0 5 -13'],
    };
    const mesh = compileDatEntry(part, () => null);
    expect(mesh).not.toBeNull();
    expect(mesh!.triCols).toBeInstanceOf(Int32Array);
    expect(mesh!.triCols![0]).toBe(0x2ff8844);

    expect(isDirectRgbColor(0x2000000)).toBe(true);
    expect(isDirectRgbColor(0x2ff8844)).toBe(true);
    expect(isDirectRgbColor(0x2ffffff)).toBe(true);
    expect(isDirectRgbColor(-1)).toBe(false);
    expect(isDirectRgbColor(-2)).toBe(false);
    expect(isDirectRgbColor(0)).toBe(false);
    expect(isDirectRgbColor(15)).toBe(false);
    expect(isDirectRgbColor(16)).toBe(false);
    expect(isDirectRgbColor(0x3000000)).toBe(false);
  });

  it('treats BrickLink Studio model2.ldr -1/-2 color codes as inherited main color (16) instead of leaking white', () => {
    const pngB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const subfile: DatEntrySource = {
      key: 's/sub_panel',
      lines: [
        '3 -1 0 0 0 10 0 0 0 10 0',
        '4 -1 0 0 0 10 0 0 10 0 10 0 0 10',
      ],
    };
    const studioBrick: DatEntrySource = {
      key: 'studio_brick_3001',
      lines: [
        '0 Brick 2 x 4',
        '0 IsSubModel False',
        '1 -1 0 0 0 1 0 0 0 1 0 0 0 1 s/sub_panel.dat',
        '3 -1 0 24 0 20 24 0 0 24 20',
        '4 -2 0 0 0 20 0 0 20 24 0 0 24 0',
        '0 PE_TEX_PATH -1',
        `0 PE_TEX_INFO ${pngB64}`,
        '4 -1 0 0 20 20 0 20 20 24 20 0 24 20 0 1 1 1 1 0 0 0',
      ],
    };

    const mesh = compileDatEntry(studioBrick, (ref) => (ref === 's/sub_panel' ? subfile : null));
    expect(mesh).not.toBeNull();
    // All polygons inherit main brick color (16) -> no sub-color override array allocated!
    expect(mesh!.triCols).toBeNull();
    expect(mesh!.texBatches?.length).toBe(1);
    expect(mesh!.texBatches![0].triCols).toBeNull();

    // Nested subfile placed with an explicit sub-color (Red = 4) must pass 4 down to -1 polygons
    const redAccentPart: DatEntrySource = {
      key: 'studio_red_accent',
      lines: ['1 4 0 0 0 1 0 0 0 1 0 0 0 1 s/sub_panel.dat'],
    };
    const accentMesh = compileDatEntry(redAccentPart, (ref) => (ref === 's/sub_panel' ? subfile : null));
    expect(accentMesh).not.toBeNull();
    expect(accentMesh!.triCols).toBeInstanceOf(Int32Array);
    expect(Array.from(accentMesh!.triCols!)).toEqual([4, 4, 4]);
  });

  it('translates BrickLink Studio model2.ldr color IDs inside embedded .dat assemblies and geometry prints', () => {
    // Regression: in Studio .io model2.ldr, 973pb4787c01.dat uses BrickLink color IDs:
    //   71 (Magenta) right arm, 36 (Bright Green) left arm, 3 (Yellow) hands.
    // Reading them as LDraw IDs rendered them as Light Bluish Gray (71), Trans-Red (36, clear!),
    // and Dark Turquoise (3).
    const part973 = { key: '973pb4787', lines: ['3 -1 0 0 0 10 0 0 0 10 0'] };
    const part982 = { key: '982', lines: ['3 -1 0 0 0 10 0 0 0 10 0'] };
    const part981 = { key: '981', lines: ['3 -1 0 0 0 10 0 0 0 10 0'] };
    const part983 = { key: '983', lines: ['3 -1 0 0 0 10 0 0 0 10 0'] };
    const studioTorsoLines = [
      '0 Torso Jacket / Bright Green Arm Left / Magenta Arm Right / Yellow Hands',
      '0 Name: 973pb4787c01',
      '0 IsSubModel False',
      '0 BL_Item_No 973pb4787c01',
      '0 IsAssembly True',
      '1 -1 0 0 0 1 0 0 0 1 0 0 0 1 973pb4787.dat',
      '1 71 -15 0 0 1 0 0 0 1 0 0 0 1 982.dat',
      '1 36 15 0 0 1 0 0 0 1 0 0 0 1 981.dat',
      '1 3 -20 10 0 1 0 0 0 1 0 0 0 1 983.dat',
      '1 3 20 10 0 1 0 0 0 1 0 0 0 1 983.dat',
    ];
    const lookup = (ref: string): DatEntrySource | null => {
      if (ref === '973pb4787') return part973;
      if (ref === '982') return part982;
      if (ref === '981') return part981;
      if (ref === '983') return part983;
      return null;
    };

    // 1. Raw unconverted model2.ldr lines (e.g. restored from saved IndexedDB library) auto-convert
    expect(isUnconvertedStudioDatLines(studioTorsoLines)).toBe(true);
    const rawMesh = compileDatEntry({ key: '973pb4787c01', lines: studioTorsoLines }, lookup);
    expect(rawMesh).not.toBeNull();
    // Inherited torso = 16, Right arm = 26 (Magenta), Left arm = 10 (Bright Green), Hands = 14 (Yellow)
    expect(Array.from(rawMesh!.triCols!)).toEqual([16, 26, 10, 14, 14]);

    // 2. Pre-converted lines (via convertStudioDatLinesToLDraw on .io import) produce identical LDraw
    //    colors and are idempotent (never double-converted, e.g. BL 1 -> LDraw 15 must NOT become 41!)
    const convertedOnce = convertStudioDatLinesToLDraw(studioTorsoLines);
    expect(isUnconvertedStudioDatLines(convertedOnce)).toBe(false);
    const convertedTwice = convertStudioDatLinesToLDraw(convertedOnce);
    expect(convertedTwice).toEqual(convertedOnce);
    const preConvertedMesh = compileDatEntry({ key: '973pb4787c01', lines: convertedOnce }, lookup);
    expect(Array.from(preConvertedMesh!.triCols!)).toEqual([16, 26, 10, 14, 14]);

    // 3. Geometry-printed head from model2.ldr: BL 11 (Black), BL 1 (White), BL 88 (Reddish Brown)
    const studioHeadLines = [
      '0 Minifigure, Head Glasses',
      '0 IsSubModel False',
      '0 BL_Item_No 3626pb1507',
      '3 11 0 0 0 5 0 0 0 5 0',
      '3 1 5 0 0 10 0 0 5 5 0',
      '3 88 10 0 0 15 0 0 10 5 0',
    ];
    const headMesh = compileDatEntry({ key: '3626pb1507', lines: studioHeadLines }, () => null);
    expect(Array.from(headMesh!.triCols!)).toEqual([0, 15, 70]);

    // 4. Standard LDraw .dat files without Studio markers must keep native LDraw colors untouched
    const nativeLDrawLines = [
      '0 Standard LDraw Part',
      '3 36 0 0 0 5 0 0 0 5 0', // LDraw 36 = Trans-Red
      '3 71 5 0 0 10 0 0 5 5 0', // LDraw 71 = Light Bluish Gray
      '3 3 10 0 0 15 0 0 10 5 0', // LDraw 3 = Dark Turquoise
    ];
    expect(isUnconvertedStudioDatLines(nativeLDrawLines)).toBe(false);
    const nativeMesh = compileDatEntry({ key: 'native_part', lines: nativeLDrawLines }, () => null);
    expect(Array.from(nativeMesh!.triCols!)).toEqual([36, 71, 3]);
  });
});

describe('textureStore — embedded PNG deduplication and scanning', () => {
  it('deduplicates identical base64 PNGs, extracts PE_TEX_INFO lines, and resolves named textures', () => {
    textureStore.clearAll();
    const b64A = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const b64B = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

    expect(hashTextureBase64(b64A)).toBe(hashTextureBase64(b64A));
    expect(hashTextureBase64(b64A)).not.toBe(hashTextureBase64(b64B));

    expect(extractBase64FromPeTexInfoLine(`0 PE_TEX_INFO ${b64A}`)).toBe(b64A);
    expect(
      extractBase64FromPeTexInfoLine(`0 PE_TEX_INFO 0 0 0 1 0 0 0 1 0 0 0 1 -1 -1 1 1 ${b64B}`),
    ).toBe(b64B);

    const scanned = textureStore.scanDatLinesForTextures([
      '0 PE_TEX_PATH 1',
      `0 PE_TEX_INFO ${b64A}`,
      '0 PE_TEX_PATH 2',
      `0 PE_TEX_INFO ${b64A}`,
    ]);
    expect(scanned.length).toBe(2);
    expect(scanned[0]).toBe(scanned[1]);
    expect(textureStore.size).toBe(1);

    const namedKey = textureStore.registerBase64Texture(b64B, {
      name: 'ldraw/parts/textures/3626cpx0a.png',
      source: 'embedded',
    });
    expect(namedKey).not.toBeNull();
    expect(normalizeTextureName('ldraw\\parts\\textures\\3626cpx0a.png')).toBe('3626cpx0a.png');
    expect(textureStore.lookupByName('3626cpx0a.png')?.texKey).toBe(namedKey);
    textureStore.clearAll();
  });

  it('extracts and deduplicates PNG filenames from LDraw !TEXMAP START and NEXT directives', () => {
    const names = extractTexmapTextureNamesFromLines([
      '0 Minifig Head with !TEXMAP',
      '0 !TEXMAP START PLANAR -13 0 10 13 0 10 -13 21 10 3626cpx0a.png',
      '0 !: 1 16 0 0 0 1 0 0 0 1 0 0 0 1 s/3626cpx0s01.dat',
      '0 !TEXMAP NEXT CYLINDRICAL 0 0 0 0 -24 0 0 0 -10 180 "textures/3626cpx0b.png" GLOSSMAP g.png',
      '0 !TEXMAP START SPHERICAL 0 0 0 0 -10 0 0 0 -10 180 90 parts\\textures\\3626cpx0a.png',
      '0 !TEXMAP END',
    ]);
    expect(names).toEqual(['3626cpx0a.png', '3626cpx0b.png']);
  });

  it('collects only referenced !TEXMAP names across LDraw texts and ignores unreferenced zip images', () => {
    const empty = collectReferencedTexmapNames([
      '0 FILE model.ldr\n1 4 0 0 0 1 0 0 0 1 0 0 0 1 3001.dat\n',
      '0 FILE model2.ldr\n0 PE_TEX_PATH 1\n',
    ]);
    expect(empty.size).toBe(0);

    const refs = collectReferencedTexmapNames([
      '0 FILE model.ldr\n1 16 0 0 0 1 0 0 0 1 0 0 0 1 custom.dat\n',
      '0 FILE custom.dat\n0 !TEXMAP START PLANAR 0 0 0 10 0 0 0 10 0 "sub/decal_sign.png"\n0 !TEXMAP END\n',
    ]);
    expect(refs.has('sub/decal_sign.png')).toBe(true);
    expect(refs.has('decal_sign.png')).toBe(true);
    expect(refs.has('imageresource/2.png')).toBe(false);
    expect(refs.has('2.png')).toBe(false);
  });

  it('tracks pending embedded decal keys separately from unrelated library textures', () => {
    textureStore.clearAll();
    const embB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const libB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

    const embKey = textureStore.registerBase64Texture(embB64, { source: 'embedded' })!;
    const libKey = textureStore.registerBase64Texture(libB64, { name: '3626cpx0a.png', source: 'library' })!;

    expect(textureStore.getEmbeddedKeys()).toEqual([embKey]);
    expect(textureStore.getPendingEmbeddedKeys()).toEqual([embKey]);
    expect(textureStore.getPendingKeys([embKey, embKey, 'missing_key'])).toEqual([embKey]);
    expect(textureStore.getPendingKeys([libKey])).toEqual([libKey]);
    textureStore.clearAll();
  });
});

describe('compileDatEntry — smooth circular studs & crease-angle vertex normals', () => {
  it('emits 24-sided circular studs (solid and hollow) for normal parts and adapts on huge baseplates', () => {
    const solidStud = compileDatEntry(
      { key: 'stud_solid', lines: ['1 16 0 0 0 1 0 0 0 1 0 0 0 1 stud.dat'] },
      () => null,
    );
    expect(solidStud).not.toBeNull();
    // 24 segments: 24 * 2 side tris (tagged STUD_SIDE_COLOR_FLAG) + 24 top cap tris = 72 tris, 48 rim edges, 24 vertical silhouette condEdges
    expect(solidStud!.tris.length / 9).toBe(72);
    expect(solidStud!.edges.length / 6).toBe(48);
    expect(solidStud!.condEdges?.length ?? 0).toBe(24 * 12);
    expect(Array.from(solidStud!.triCols!).filter((c) => c === STUD_SIDE_COLOR_FLAG).length).toBe(48);

    const hollowStud = compileDatEntry(
      { key: 'stud_hollow', lines: ['1 16 0 0 0 1 0 0 0 1 0 0 0 1 stud2.dat'] },
      () => null,
    );
    expect(hollowStud).not.toBeNull();
    // 24 segments: 24 * (2 outer + 2 top rim + 2 inner wall + 1 inner floor) = 168 tris, 72 rim edges (outer top + inner top + outer base), 24 silhouette condEdges
    expect(hollowStud!.tris.length / 9).toBe(168);
    expect(hollowStud!.edges.length / 6).toBe(72);
    expect(hollowStud!.condEdges?.length ?? 0).toBe(24 * 12);
    expect(Array.from(hollowStud!.triCols!).filter((c) => c === STUD_SIDE_COLOR_FLAG).length).toBe(48);
    expect(Array.from(hollowStud!.triCols!).filter((c) => c === STUD_INNER_COLOR_FLAG).length).toBe(72);

    // 16x16 baseplate (256 studs) steps down to 16 segments to stay well inside budgets
    const baseplateLines: string[] = [];
    for (let ix = 0; ix < 16; ix++) {
      for (let iz = 0; iz < 16; iz++) {
        baseplateLines.push(`1 16 ${ix * 20} 0 ${iz * 20} 1 0 0 0 1 0 0 0 1 stud.dat`);
      }
    }
    const baseplate = compileDatEntry({ key: 'baseplate_16x16', lines: baseplateLines }, () => null);
    expect(baseplate).not.toBeNull();
    expect(baseplate!.tris.length / 9).toBe(256 * 48);
  });

  it('renders 100% of studs on hierarchical stug-nested 32x32 and 48x48 baseplates and multi-rib 16x16 plates', () => {
    const stugDb = new Map<string, DatEntrySource>([
      [
        'stug-2x2',
        {
          key: 'stug-2x2',
          lines: [
            '1 16 -10 0 -10 1 0 0 0 1 0 0 0 1 stud.dat',
            '1 16 10 0 -10 1 0 0 0 1 0 0 0 1 stud.dat',
            '1 16 -10 0 10 1 0 0 0 1 0 0 0 1 stud.dat',
            '1 16 10 0 10 1 0 0 0 1 0 0 0 1 stud.dat',
          ],
        },
      ],
      [
        'stug-4x4',
        {
          key: 'stug-4x4',
          lines: [
            '1 16 -20 0 -20 1 0 0 0 1 0 0 0 1 stug-2x2.dat',
            '1 16 -20 0 20 1 0 0 0 1 0 0 0 1 stug-2x2.dat',
            '1 16 20 0 20 1 0 0 0 1 0 0 0 1 stug-2x2.dat',
            '1 16 20 0 -20 1 0 0 0 1 0 0 0 1 stug-2x2.dat',
          ],
        },
      ],
      [
        'stug-8x8',
        {
          key: 'stug-8x8',
          lines: [
            '1 16 -40 0 -40 1 0 0 0 1 0 0 0 1 stug-4x4.dat',
            '1 16 -40 0 40 1 0 0 0 1 0 0 0 1 stug-4x4.dat',
            '1 16 40 0 -40 1 0 0 0 1 0 0 0 1 stug-4x4.dat',
            '1 16 40 0 40 1 0 0 0 1 0 0 0 1 stug-4x4.dat',
          ],
        },
      ],
      ['stug8', { key: 'stug8', lines: ['1 16 0 0 0 1 0 0 0 1 0 0 0 1 stug-8x8.dat'] }],
      [
        'stug-16x16',
        {
          key: 'stug-16x16',
          lines: [
            '1 16 -80 0 -80 1 0 0 0 1 0 0 0 1 stug-8x8.dat',
            '1 16 -80 0 80 1 0 0 0 1 0 0 0 1 stug-8x8.dat',
            '1 16 80 0 -80 1 0 0 0 1 0 0 0 1 stug-8x8.dat',
            '1 16 80 0 80 1 0 0 0 1 0 0 0 1 stug-8x8.dat',
          ],
        },
      ],
      [
        's/rib_sub',
        {
          key: 's/rib_sub',
          lines: [
            '4 16 -10 4 -1 -10 4 1 10 4 1 10 4 -1',
            '1 16 -20 4 0 4 0 0 0 1 0 0 0 4 1-4edge.dat',
            '1 16 -20 4 0 4 0 0 0 4 0 0 0 4 1-4cyli.dat',
          ],
        },
      ],
    ]);
    const lookup = (ref: string) => stugDb.get(normalizeDatRef(ref)) ?? null;

    // 32x32 baseplate (3811 layout: 16 x stug8 = 1,024 studs -> 12 segments/stud)
    const bp32Lines: string[] = [];
    for (const x of [-240, -80, 80, 240]) {
      for (const z of [-240, -80, 80, 240]) {
        bp32Lines.push(`1 16 ${x} 0 ${z} 1 0 0 0 1 0 0 0 1 stug8.dat`);
      }
    }
    const bp32 = compileDatEntry({ key: '3811_hier', lines: bp32Lines }, lookup, { skipCavityAo: true });
    expect(bp32).not.toBeNull();
    expect(bp32!.studs?.length).toBe(1024);
    expect(bp32!.tris.length / 9).toBe(1024 * 36);
    expect(bp32!.edges.length / 6).toBe(1024 * 24);

    // 48x48 baseplate (4186 layout: 9 x stug-16x16 = 2,304 studs -> 8 segments/stud)
    const bp48Lines: string[] = [];
    for (const x of [-320, 0, 320]) {
      for (const z of [-320, 0, 320]) {
        bp48Lines.push(`1 16 ${x} 0 ${z} 1 0 0 0 1 0 0 0 1 stug-16x16.dat`);
      }
    }
    const bp48 = compileDatEntry({ key: '4186_hier', lines: bp48Lines }, lookup, { skipCavityAo: true });
    expect(bp48).not.toBeNull();
    expect(bp48!.studs?.length).toBe(2304);
    expect(bp48!.tris.length / 9).toBe(2304 * 24);
    expect(bp48!.edges.length / 6).toBe(2304 * 16);

    // 16x16 plate with 4 x stug8 followed by 112 small underside rib subfiles (91405 pattern):
    // small rib subfiles must never starve the earlier stug8 stud blocks.
    const plate16Lines: string[] = [
      '1 16 -80 0 -80 1 0 0 0 1 0 0 0 1 stug8.dat',
      '1 16 80 0 -80 1 0 0 0 1 0 0 0 1 stug8.dat',
      '1 16 -80 0 80 1 0 0 0 1 0 0 0 1 stug8.dat',
      '1 16 80 0 80 1 0 0 0 1 0 0 0 1 stug8.dat',
    ];
    for (let i = 0; i < 112; i++) {
      plate16Lines.push(`1 16 ${((i % 14) - 7) * 20} 4 ${(Math.floor(i / 14) - 4) * 20} 1 0 0 0 1 0 0 0 1 s/rib_sub.dat`);
    }
    const plate16 = compileDatEntry({ key: '91405_hier', lines: plate16Lines }, lookup, { skipCavityAo: true });
    expect(plate16).not.toBeNull();
    expect(plate16!.studs?.length).toBe(256);
    let topCapTris = 0;
    for (let i = 0; i < plate16!.tris.length; i += 9) {
      if (plate16!.tris[i + 1] > 3.9 && plate16!.tris[i + 4] > 3.9 && plate16!.tris[i + 7] > 3.9) {
        topCapTris++;
      }
    }
    expect(topCapTris).toBe(256 * 16);
  });

  it('synthesizes underside stud3/stud3a pins and hollow stud4/stud4a anti-stud tubes matching official LDraw y=-4..0 geometry', () => {
    // Official LDraw 1x2 plate (3023b): stud3 at y=4 scaled by -1 -> LDraw y=4..8 -> GL y=-8..-4
    const antiPin = compileDatEntry(
      { key: 'anti_pin', lines: ['1 16 0 4 0 1 0 0 0 -1 0 0 0 1 stud3.dat'] },
      () => null,
    );
    expect(antiPin).not.toBeNull();
    // 24 segments: 24 * (2 outer wall [STUD_SIDE_COLOR_FLAG] + 1 tip cap [16]) = 72 tris, 48 rim edges (tip + base), 24 silhouette condEdges
    expect(antiPin!.tris.length / 9).toBe(72);
    expect(antiPin!.edges.length / 6).toBe(48);
    expect(antiPin!.condEdges?.length ?? 0).toBe(24 * 12);
    expect(antiPin!.max[0]).toBeCloseTo(4.0, 2);
    expect(antiPin!.min[1]).toBeCloseTo(-8.0, 2);
    expect(antiPin!.max[1]).toBeCloseTo(-4.0, 2);
    expect(Array.from(antiPin!.triCols!).filter((c) => c === STUD_SIDE_COLOR_FLAG).length).toBe(48);
    expect(Array.from(antiPin!.triCols!).filter((c) => c === 16).length).toBe(24);

    // Official LDraw 1x2 brick (3004): stud3 at y=4 scaled by -5 -> LDraw y=4..24 -> GL y=-24..-4 (NEVER pokes above top y=0!)
    const brickPin = compileDatEntry(
      { key: 'brick_1x2_pin', lines: ['1 16 0 4 0 1 0 0 0 -5 0 0 0 1 stud3.dat'] },
      () => null,
    );
    expect(brickPin).not.toBeNull();
    expect(brickPin!.min[1]).toBeCloseTo(-24.0, 2);
    expect(brickPin!.max[1]).toBeCloseTo(-4.0, 2);
    expect(brickPin!.max[1]).toBeLessThan(0);

    // stud3a omits base rim edges at local y=0 (24 tip rim edges only) and tags outer wall with STUD_SIDE_COLOR_FLAG
    const antiPinNoBase = compileDatEntry(
      { key: 'anti_pin_a', lines: ['1 16 0 18 0 1 0 0 0 -1.5 0 0 0 1 stud3a.dat'] },
      () => null,
    );
    expect(antiPinNoBase).not.toBeNull();
    expect(antiPinNoBase!.edges.length / 6).toBe(24);
    expect(antiPinNoBase!.min[1]).toBeCloseTo(-24.0, 2);
    expect(antiPinNoBase!.max[1]).toBeCloseTo(-18.0, 2);
    expect(Array.from(antiPinNoBase!.triCols!).filter((c) => c === STUD_SIDE_COLOR_FLAG).length).toBe(48);

    // Official LDraw 2x4 brick (3001): stud4 at y=4 scaled by -5 -> LDraw y=4..24 -> GL y=-24..-4
    const antiTube = compileDatEntry(
      { key: 'anti_tube', lines: ['1 16 0 4 0 1 0 0 0 -5 0 0 0 1 stud4.dat'] },
      () => null,
    );
    expect(antiTube).not.toBeNull();
    // 24 segments: 24 * (2 outer [16] + 2 tip ring [16] + 2 inner wall [STUD_INNER_COLOR_FLAG]) = 144 tris
    // 96 rim edges (outer tip + outer base + inner tip + inner base), 48 silhouette condEdges (outer + inner)
    expect(antiTube!.tris.length / 9).toBe(144);
    expect(antiTube!.edges.length / 6).toBe(96);
    expect(antiTube!.condEdges?.length ?? 0).toBe(48 * 12);
    expect(antiTube!.max[0]).toBeCloseTo(8.0, 2);
    expect(antiTube!.min[1]).toBeCloseTo(-24.0, 2);
    expect(antiTube!.max[1]).toBeCloseTo(-4.0, 2);
    // Inner bore wall uses STUD_INNER_COLOR_FLAG (black in Part Outlines mode); outer wall & tip ring stay plastic color (16)
    expect(Array.from(antiTube!.triCols!).filter((c) => c === STUD_INNER_COLOR_FLAG).length).toBe(48);
    expect(Array.from(antiTube!.triCols!).filter((c) => c === 16).length).toBe(96);

    // stud4a omits base edges at y=0 (48 tip edges only: outer tip + inner tip)
    const antiTubeNoBase = compileDatEntry(
      { key: 'anti_tube_a', lines: ['1 16 0 4 0 1 0 0 0 -1 0 0 0 1 stud4a.dat'] },
      () => null,
    );
    expect(antiTubeNoBase).not.toBeNull();
    expect(antiTubeNoBase!.edges.length / 6).toBe(48);
    expect(antiTubeNoBase!.min[1]).toBeCloseTo(-8.0, 2);
    expect(antiTubeNoBase!.max[1]).toBeCloseTo(-4.0, 2);
    expect(Array.from(antiTubeNoBase!.triCols!).filter((c) => c === STUD_INNER_COLOR_FLAG).length).toBe(48);

    // Specialized stud4* subfile (e.g. stud4h): inner r=6 bore cylinder gets STUD_INNER_COLOR_FLAG; outer r=8 wall & tip ring stay 16
    const stud4hSub: DatEntrySource = {
      key: 'stud4h',
      lines: [
        '1 16 0 -4 0 6 0 0 0 8 0 0 0 6 4-4cyli.dat',
        '1 16 0 -4 0 8 0 0 0 4 0 0 0 8 4-4cyli.dat',
        '1 16 0 -4 0 2 0 0 0 1 0 0 0 2 4-4ring3.dat',
      ],
    };
    const stud4hPart = compileDatEntry(
      { key: 'part_stud4h', lines: ['1 16 0 4 0 1 0 0 0 -1 0 0 0 1 stud4h.dat'] },
      (ref) => (ref === 'stud4h' ? stud4hSub : null),
    );
    expect(stud4hPart).not.toBeNull();
    // 48-seg high-res synth: inner 4-4cyli = 96 tris tagged STUD_INNER_COLOR_FLAG; outer 4-4cyli (96) + 4-4ring3 (96) = 192 tris at 16
    expect(Array.from(stud4hPart!.triCols!).filter((c) => c === STUD_INNER_COLOR_FLAG).length).toBe(96);
    expect(Array.from(stud4hPart!.triCols!).filter((c) => c === 16).length).toBe(192);

    // Explicit non-16 subcolor on stud3/stud4 is preserved rather than overridden by sentinel flags
    const coloredAnti = compileDatEntry(
      {
        key: 'colored_anti',
        lines: [
          '1 4 0 4 0 1 0 0 0 -1 0 0 0 1 stud3.dat',
          '1 1 20 4 0 1 0 0 0 -1 0 0 0 1 stud4.dat',
        ],
      },
      () => null,
    );
    expect(coloredAnti).not.toBeNull();
    expect(Array.from(coloredAnti!.triCols!).every((c) => c === 4 || c === 1)).toBe(true);
  });

  it('computes smooth radial per-vertex normals on curved cylinders while keeping 90-degree top caps crisp', () => {
    const cyl = compileDatEntry(
      {
        key: 'round_cyl',
        lines: [
          '1 16 0 0 0 10 0 0 0 24 0 0 0 10 4-4cyli.dat',
          '1 16 0 0 0 10 0 0 0 1 0 0 0 10 4-4disc.dat',
          '1 16 0 0 0 10 0 0 0 1 0 0 0 10 4-4edge.dat',
        ],
      },
      () => null,
    );
    expect(cyl).not.toBeNull();
    const T = cyl!.tris;
    const N = cyl!.norms;
    let foundSmoothSideTri = false;
    let checkedCapTris = 0;

    for (let i = 0; i < T.length; i += 9) {
      const ay = T[i + 1], by = T[i + 4], cy = T[i + 7];
      const isCap = Math.abs(ay) < 1e-3 && Math.abs(by) < 1e-3 && Math.abs(cy) < 1e-3;
      if (isCap) {
        checkedCapTris++;
        // Top disc cap must stay strictly vertical (|ny| == 1), never tilted toward the side wall
        expect(Math.abs(N[i + 1])).toBeCloseTo(1, 3);
        expect(Math.abs(N[i + 4])).toBeCloseTo(1, 3);
        expect(Math.abs(N[i + 7])).toBeCloseTo(1, 3);
      } else {
        // Side wall triangles must have horizontal normals that vary across vertices along the arc
        expect(Math.abs(N[i + 1])).toBeLessThan(1e-3);
        const dotAB = N[i] * N[i + 3] + N[i + 1] * N[i + 4] + N[i + 2] * N[i + 5];
        const dotAC = N[i] * N[i + 6] + N[i + 1] * N[i + 7] + N[i + 2] * N[i + 8];
        if (dotAB < 0.995 || dotAC < 0.995) {
          foundSmoothSideTri = true;
        }
      }
    }
    expect(checkedCapTris).toBe(48);
    expect(foundSmoothSideTri).toBe(true);
    // 4-4cyli emits 48 vertical silhouette conditional lines
    expect(cyl!.condEdges?.length ?? 0).toBe(48 * 12);
  });

  it('upgrades standard 16-segment circular tiles/rings/arcs to 48 segments while preserving explicit 8/ primitives', () => {
    // Representative 2x2 round tile with hole primitives: top ring + 1/4 outer rim edge + 1/8 outer cylinder wall
    const roundTile = compileDatEntry(
      {
        key: 'round_tile_hole',
        lines: [
          '1 16 0 0 0 2 0 0 0 1 0 0 0 2 4-4ring9.dat',
          '1 16 0 0 0 20 0 0 0 1 0 0 0 20 1-4edge.dat',
          '1 16 0 0 0 20 0 0 0 7 0 0 0 20 1-8cyli.dat',
        ],
      },
      () => null,
    );
    expect(roundTile).not.toBeNull();
    // 4-4ring9 (48 quads = 96 tris) + 1-8cyli (6 quads = 12 tris) = 108 tris
    expect(roundTile!.tris.length / 9).toBe(108);
    // 1-4edge = 12 smooth segments (72 floats)
    expect(roundTile!.edges.length / 6).toBe(12);
    // 1-8cyli emits 5 interior vertical silhouette conditional edges
    expect(roundTile!.condEdges?.length ?? 0).toBe(5 * 12);

    // Explicit low-res 8/ primitive stays 8 segments (8 quads = 16 tris)
    const oct = compileDatEntry(
      { key: 'oct_cyli', lines: ['1 16 0 0 0 5 0 0 0 10 0 0 0 5 8/4-4cyli.dat'] },
      () => null,
    );
    expect(oct).not.toBeNull();
    expect(oct!.tris.length / 9).toBe(16);
  });

  it('emits top and bottom rim edges for LDraw cylo and cylc primitives (matching official LDraw spec) while keeping cyli rimless', () => {
    const cylo = compileDatEntry(
      { key: 'half_cylo', lines: ['1 16 0 0 0 6 0 0 0 10 0 0 0 6 2-4cylo.dat'] },
      () => null,
    );
    const cylc = compileDatEntry(
      { key: 'full_cylc', lines: ['1 16 0 0 0 6 0 0 0 10 0 0 0 6 4-4cylc.dat'] },
      () => null,
    );
    const cyli = compileDatEntry(
      { key: 'half_cyli', lines: ['1 16 0 0 0 6 0 0 0 10 0 0 0 6 2-4cyli.dat'] },
      () => null,
    );
    expect(cylo).not.toBeNull();
    expect(cylc).not.toBeNull();
    expect(cyli).not.toBeNull();
    // 2-4cylo (24 segments) emits 24 top + 24 bottom rim edges = 48 edges
    expect(cylo!.edges.length / 6).toBe(48);
    // 4-4cylc (48 segments) emits 48 top + 48 bottom rim edges = 96 edges
    expect(cylc!.edges.length / 6).toBe(96);
    // 2-4cyli emits no rim edges (only conditional silhouette lines)
    expect(cyli!.edges.length).toBe(0);
  });

  it('caps only the y=0 end of LDraw cylc primitives (leaving y=1 open for hollow containers like 92926)', () => {
    const countHorizontalCapTrisAtGlY = (tris: Float32Array, targetGlY: number): number => {
      let count = 0;
      for (let i = 0; i < tris.length; i += 9) {
        const y0 = tris[i + 1];
        const y1 = tris[i + 4];
        const y2 = tris[i + 7];
        if (
          Math.abs(y0 - targetGlY) < 1e-3 &&
          Math.abs(y1 - targetGlY) < 1e-3 &&
          Math.abs(y2 - targetGlY) < 1e-3
        ) {
          count++;
        }
      }
      return count;
    };

    // Standard orientation: y=0 (glY=0) is closed by 4-4disc, y=1 (glY=-10) is open
    const upright = compileDatEntry(
      { key: 'upright_cylc', lines: ['1 16 0 0 0 6 0 0 0 10 0 0 0 6 4-4cylc.dat'] },
      () => null,
    );
    expect(upright).not.toBeNull();
    // 48 side quads (96 tris) + 48 single-end cap tris = 144 tris
    expect(upright!.tris.length / 9).toBe(144);
    expect(countHorizontalCapTrisAtGlY(upright!.tris, 0)).toBe(48);
    expect(countHorizontalCapTrisAtGlY(upright!.tris, -10)).toBe(0);

    // Inverted hollow container cavity (matches official LDraw 92926 Rubbish Bin interior):
    // local y=0 maps to LDraw Y=40 (glY=-40, closed bottom floor) and local y=1 maps to
    // LDraw Y=0 (glY=0, open top rim).
    const invertedCavity = compileDatEntry(
      {
        key: 'hollow_bin_cavity',
        lines: [
          '0 BFC INVERTNEXT',
          '1 16 0 40 0 16.25 0 0 0 -40 0 0 0 -16.25 4-4cylc.dat',
        ],
      },
      () => null,
    );
    expect(invertedCavity).not.toBeNull();
    expect(countHorizontalCapTrisAtGlY(invertedCavity!.tris, -40)).toBe(48);
    expect(countHorizontalCapTrisAtGlY(invertedCavity!.tris, 0)).toBe(0);
  });

  it('preserves crisp creases across shallow LDraw type-2 hard edges (e.g. 18-degree slopes)', () => {
    // Flat horizontal quad (y = 0, x in [-10, 0]) meeting an 18° slope (x in [0, 10])
    // along the shared type-2 hard edge at x = 0, y = 0, z in [-10, 10].
    const slopeDrop = 10 * Math.tan((18 * Math.PI) / 180);
    const part = compileDatEntry(
      {
        key: 'shallow_slope',
        lines: [
          '4 16 -10 0 -10  0 0 -10  0 0 10  -10 0 10',
          `4 16 0 0 -10  10 ${slopeDrop} -10  10 ${slopeDrop} 10  0 0 10`,
          '2 24 0 0 -10  0 0 10',
        ],
      },
      () => null,
    );
    expect(part).not.toBeNull();
    const T = part!.tris;
    const N = part!.norms;
    // First 2 triangles belong to the flat horizontal quad: all vertex normals must stay pure vertical
    for (let t = 0; t < 2; t++) {
      for (let v = 0; v < 3; v++) {
        const idx = t * 9 + v * 3;
        expect(Math.abs(N[idx])).toBeLessThan(1e-4);
        expect(Math.abs(N[idx + 1])).toBeCloseTo(1, 4);
      }
    }
    // Next 2 triangles belong to the 18° slope: all vertex normals must stay tilted by ~18°
    const expectedSin18 = Math.sin((18 * Math.PI) / 180);
    for (let t = 2; t < 4; t++) {
      for (let v = 0; v < 3; v++) {
        const idx = t * 9 + v * 3;
        expect(Math.abs(N[idx])).toBeCloseTo(expectedSin18, 3);
      }
    }
    expect(T.length / 9).toBe(4);
  });

  it('tracks per-edge and per-conditional-edge subpart colors (edgeCols / condEdgeCols) for multi-color parts', () => {
    const subHand: DatEntrySource = {
      key: 's/hand_sub',
      lines: [
        '3 16 0 0 0  10 0 0  0 10 0',
        '2 24 0 0 0  10 0 0',
        '5 24 0 0 0  0 10 0  10 0 0  -10 0 0',
      ],
    };
    const multiColorPart: DatEntrySource = {
      key: 'multi_color_assembly',
      lines: [
        '3 16 0 0 0  20 0 0  0 20 0',
        '2 24 0 0 0  20 0 0',
        '5 24 0 0 0  0 20 0  20 0 0  -20 0 0',
        '1 14 20 0 0  1 0 0  0 1 0  0 0 1  s/hand_sub.dat',
      ],
    };
    const compiled = compileDatEntry(multiColorPart, (ref) => (ref === 's/hand_sub' ? subHand : null));
    expect(compiled).not.toBeNull();
    expect(compiled!.edgeCols).toBeInstanceOf(Int32Array);
    expect(Array.from(compiled!.edgeCols!)).toEqual([16, 14]);
    expect(compiled!.condEdgeCols).toBeInstanceOf(Int32Array);
    expect(Array.from(compiled!.condEdgeCols!)).toEqual([16, 14]);

    // Single-color parts inheriting 16 everywhere should not allocate edgeCols / condEdgeCols
    const singleColorPart: DatEntrySource = {
      key: 'single_color_brick',
      lines: [
        '3 16 0 0 0  20 0 0  0 20 0',
        '2 24 0 0 0  20 0 0',
        '5 24 0 0 0  0 20 0  20 0 0  -20 0 0',
      ],
    };
    const singleCompiled = compileDatEntry(singleColorPart, () => null);
    expect(singleCompiled).not.toBeNull();
    expect(singleCompiled!.edgeCols).toBeUndefined();
    expect(singleCompiled!.condEdgeCols).toBeUndefined();
  });

  it('synthesizes missing sharp crease edges and curved-surface conditional silhouette edges from triangle adjacency', () => {
    // A mesh with ZERO authored type-2 or type-5 lines:
    // 1) A flat quad split into two coplanar triangles (diagonal must NOT get an edge)
    // 2) A 90° sharp corner (must get a synthesized hard edge)
    // 3) A 20° smooth curved fold (must get a synthesized conditional silhouette edge)
    const sin20 = Math.sin((20 * Math.PI) / 180);
    const cos20 = Math.cos((20 * Math.PI) / 180);
    const bareMesh: DatEntrySource = {
      key: 'bare_curved_and_sharp',
      lines: [
        // Flat quad on y = 0 split diagonally: (0,0,0)-(10,0,0)-(10,0,10) and (0,0,0)-(10,0,10)-(0,0,10)
        '3 16 0 0 0  10 0 0  10 0 10',
        '3 16 0 0 0  10 0 10  0 0 10',
        // 90° vertical wall meeting at edge (0,0,0)-(0,0,10)
        '3 16 0 0 0  0 0 10  0 10 0',
        // 20° curved facet meeting at edge (10,0,0)-(10,0,10)
        `3 16 10 0 0  10 0 10  ${(10 + 10 * cos20).toFixed(4)} ${(10 * sin20).toFixed(4)} 5`,
      ],
    };
    const compiled = compileDatEntry(bareMesh, () => null);
    expect(compiled).not.toBeNull();
    // Exactly 1 hard crease edge (the 90° corner), NOT the coplanar diagonal
    expect(compiled!.edges.length / 6).toBe(1);
    // Exactly 1 conditional silhouette edge (the 20° curved fold), NOT the coplanar diagonal
    expect((compiled!.condEdges?.length ?? 0) / 12).toBe(1);
  });

  it('welds sub-0.02 LDU floating-point subpart mismatches symmetrically across mirrored +X/-X coordinates', () => {
    // Models Studio .io / LDraw 3-dec vs 4-dec seam offsets such as 14.436 vs 14.433 and 3.065 vs 3.064
    // that straddle Math.round(x * 100) boundaries asymmetrically between +X and -X arms.
    const makePair = (sign: 1 | -1): DatEntrySource => ({
      key: `weld_seam_${sign > 0 ? 'pos' : 'neg'}`,
      lines: [
        // Triangle 1 (outer curved shell)
        `3 16 ${(sign * 0.164).toFixed(3)} 22.436 3.065  ${(sign * 3.497).toFixed(3)} 14.436 3.065  ${(sign * 5.411).toFixed(3)} 14.436 2.570`,
        // Triangle 2 (adjacent inner face meeting at ~25° with a 0.0036 LDU offset at the bottom vertex)
        `3 16 ${(sign * 0.164).toFixed(3)} 22.436 3.065  ${(sign * 3.499).toFixed(3)} 14.433 3.065  ${(sign * 0.164).toFixed(3)} 14.436 1.500`,
      ],
    });
    const pos = compileDatEntry(makePair(1), () => null);
    const neg = compileDatEntry(makePair(-1), () => null);
    expect(pos).not.toBeNull();
    expect(neg).not.toBeNull();
    // Both mirrored versions must synthesize the exact same welded edge (never asymmetric!)
    const posCount = pos!.edges.length / 6 + (pos!.condEdges?.length ?? 0) / 12;
    const negCount = neg!.edges.length / 6 + (neg!.condEdges?.length ?? 0) / 12;
    expect(posCount).toBe(1);
    expect(negCount).toBe(1);
  });

  it('does not let duplicate overlapping triangles suppress creases or silhouette edges on shared edges', () => {
    const dupMesh: DatEntrySource = {
      key: 'dup_overlap_crease',
      lines: [
        // Exact duplicate triangle emitted twice on the same edge
        '3 16 0 0 0  10 0 0  5 0 10',
        '3 16 0 0 0  10 0 0  5 0 10',
        // 90° vertical wall meeting at edge (0,0,0)-(10,0,0)
        '3 16 0 0 0  10 0 0  5 10 0',
      ],
    };
    const compiled = compileDatEntry(dupMesh, () => null);
    expect(compiled).not.toBeNull();
    expect(compiled!.edges.length / 6).toBe(1);
  });

  it('bridges mismatched-tessellation curved seams (e.g., fine cylinder rim meeting coarse dome) with conditional edges', () => {
    // Coarse 16-seg chord along y = 0 from (0,0,0) to (2,0,0) extending upward (+Y) at 20° tilt
    // Fine 48-seg sub-chord along y = 0 from (0.6,0,0.08) to (1.4,0,0.08) extending downward (-Y)
    const fineMeetsCoarse: DatEntrySource = {
      key: 'mismatched_ring_seam',
      lines: [
        // Coarse dome triangle above the seam (tilted ~20° inward toward -Z)
        '3 16 0 0 0  2 0 0  1 3 -1.1',
        // Fine cylinder triangle below the seam (vertical along -Y, slightly bowed outward by 0.08 LDU)
        '3 16 0.6 0 0.08  1.4 0 0.08  1 -3 0.08',
      ],
    };
    const compiled = compileDatEntry(fineMeetsCoarse, () => null);
    expect(compiled).not.toBeNull();
    // Must bridge the fine sub-chord as a conditional silhouette edge (NOT a hard edge across the smooth curve)
    expect(compiled!.edges.length / 6).toBe(0);
    expect((compiled!.condEdges?.length ?? 0) / 12).toBeGreaterThanOrEqual(1);
  });

  it('extracts WebGL local positions and outward unit normals for top and rotated SNOT side studs while excluding anti-studs', () => {
    const snotBrick: DatEntrySource = {
      key: 'snot_brick_test',
      lines: [
        // Top stud at LDraw (0, 0, 0) pointing LDraw -Y => WebGL (0, 0, 0), dir (0, +1, 0)
        '1 16 0 0 0 1 0 0 0 1 0 0 0 1 stud.dat',
        // Side stud at LDraw (0, 12, -10) rotated +90° around X (local -Y -> LDraw -Z => WebGL +Z)
        '1 16 0 12 -10 1 0 0 0 0 -1 0 1 0 stud2.dat',
        // Underside anti-stud tube must NOT be recorded as an external stud
        '1 16 0 4 0 1 0 0 0 20 0 0 0 1 stud4.dat',
      ],
    };
    const compiled = compileDatEntry(snotBrick, () => null);
    expect(compiled).not.toBeNull();
    expect(compiled!.studs).toBeDefined();
    expect(compiled!.studs).toHaveLength(2);

    // Top stud
    expect(compiled!.studs![0][0]).toBeCloseTo(0, 4);
    expect(compiled!.studs![0][1]).toBeCloseTo(0, 4);
    expect(compiled!.studs![0][2]).toBeCloseTo(0, 4);
    expect(compiled!.studs![0][3]).toBeCloseTo(0, 4);
    expect(compiled!.studs![0][4]).toBeCloseTo(1, 4);
    expect(compiled!.studs![0][5]).toBeCloseTo(0, 4);

    // Side stud at WebGL (0, -12, +10), pointing WebGL +Z (0, 0, +1)
    expect(compiled!.studs![1][0]).toBeCloseTo(0, 4);
    expect(compiled!.studs![1][1]).toBeCloseTo(-12, 4);
    expect(compiled!.studs![1][2]).toBeCloseTo(10, 4);
    expect(compiled!.studs![1][3]).toBeCloseTo(0, 4);
    expect(compiled!.studs![1][4]).toBeCloseTo(0, 4);
    expect(compiled!.studs![1][5]).toBeCloseTo(1, 4);
  });

  it('normalizes Y-stretched LDraw stud primitives (inverted slopes like 3665/4287) to their 4 LDU mating base behind the stud tip', () => {
    const invertedSlope: DatEntrySource = {
      key: 'inverted_slope_3665_like',
      lines: [
        // Standard top stud at LDraw (0, 0, 0): base y=0, tip y=-4 => WebGL base (0, 0, 0), dir (0, +1, 0)
        '1 16 0 0 0 1 0 0 0 1 0 0 0 1 stud.dat',
        // Overhanging inverted-slope hollow stud (exact 3665a/s/3665as01 pattern: y=+4, sy=2 => tip at y=-4)
        '1 16 0 4 -20 1 0 0 0 2 0 0 0 1 stud2a.dat',
        // Deeply stretched hollow stud (exact 4287a pattern: y=+12, sy=4 => tip at y=-4)
        '1 16 0 12 -40 1 0 0 0 4 0 0 0 1 stud2a.dat',
        // Short decorative stud (sy=0.5, dLen=2 < 4) keeps its actual base rather than shifting backward
        '1 16 20 0 0 1 0 0 0 0.5 0 0 0 1 stud.dat',
      ],
    };
    const compiled = compileDatEntry(invertedSlope, () => null);
    expect(compiled).not.toBeNull();
    expect(compiled!.studs).toBeDefined();
    expect(compiled!.studs).toHaveLength(4);

    // 1. Normal stud: WebGL (0, 0, 0), dir (0, +1, 0)
    expect(compiled!.studs![0][0]).toBeCloseTo(0, 4);
    expect(compiled!.studs![0][1]).toBeCloseTo(0, 4);
    expect(compiled!.studs![0][2]).toBeCloseTo(0, 4);
    expect(compiled!.studs![0][3]).toBeCloseTo(0, 4);
    expect(compiled!.studs![0][4]).toBeCloseTo(1, 4);
    expect(compiled!.studs![0][5]).toBeCloseTo(0, 4);

    // 2. 3665 overhanging stud (LDraw y=+4, sy=2 -> tip WebGL y=+4 -> effective base WebGL y=0, z=+20)
    expect(compiled!.studs![1][0]).toBeCloseTo(0, 4);
    expect(compiled!.studs![1][1]).toBeCloseTo(0, 4);
    expect(compiled!.studs![1][2]).toBeCloseTo(20, 4);
    expect(compiled!.studs![1][3]).toBeCloseTo(0, 4);
    expect(compiled!.studs![1][4]).toBeCloseTo(1, 4);
    expect(compiled!.studs![1][5]).toBeCloseTo(0, 4);

    // 3. 4287a deeply stretched stud (LDraw y=+12, sy=4 -> tip WebGL y=+4 -> effective base WebGL y=0, z=+40)
    expect(compiled!.studs![2][0]).toBeCloseTo(0, 4);
    expect(compiled!.studs![2][1]).toBeCloseTo(0, 4);
    expect(compiled!.studs![2][2]).toBeCloseTo(40, 4);
    expect(compiled!.studs![2][3]).toBeCloseTo(0, 4);
    expect(compiled!.studs![2][4]).toBeCloseTo(1, 4);
    expect(compiled!.studs![2][5]).toBeCloseTo(0, 4);

    // 4. Short decorative stud stays at its unshifted base WebGL (20, 0, 0)
    expect(compiled!.studs![3][0]).toBeCloseTo(20, 4);
    expect(compiled!.studs![3][1]).toBeCloseTo(0, 4);
    expect(compiled!.studs![3][2]).toBeCloseTo(0, 4);
    expect(compiled!.studs![3][4]).toBeCloseTo(1, 4);
  });

  it('detects asymmetric headed shafts (towball/stop-axle) via 3D cross-section while ignoring symmetric axles and bricks', () => {
    // Towball-like shaft along X: narrow 12x12 shaft on +X (x=0..20), wide 16x16 ball on -X (x=-17..0)
    const headedTris = new Float32Array([
      // Wide head end (x=-17..-6, y/z in [-8, 8] -> span 16)
      -17, -8, -8, -17, 8, -8, -17, 8, 8,
      -10, -8, 8, -10, 8, 8, -10, -8, -8,
      // Narrow shaft end (x=8..20, y/z in [-6, 6] -> span 12)
      10, -6, -6, 10, 6, -6, 10, 6, 6,
      20, -6, 6, 20, 6, 6, 20, -6, -6,
    ]);
    expect(computeMeshHeadedShaftDir(headedTris, [-17, -8, -8], [20, 8, 8])).toEqual([-1, 0, 0]);

    // Symmetric plain axle (12x12 at both ends) -> null
    const symAxleTris = new Float32Array([
      -30, -6, -6, -30, 6, -6, -30, 6, 6,
      30, -6, -6, 30, 6, -6, 30, 6, 6,
    ]);
    expect(computeMeshHeadedShaftDir(symAxleTris, [-30, -6, -6], [30, 6, 6])).toBeNull();

    // Standard brick (40x24x80) -> null
    const brickTris = new Float32Array([
      -40, 0, -20, -40, 24, -20, -40, 24, 20,
      40, 0, -20, 40, 24, -20, 40, 24, 20,
    ]);
    expect(computeMeshHeadedShaftDir(brickTris, [-40, 0, -20], [40, 24, 20])).toBeNull();
  });

  it('extracts clip cavity centers, open-gap directions, and hasClickHinge from clip*, inline 5-8cylo, and clh* primitives', () => {
    const dummyGeo: DatEntrySource = {
      key: 'clip8',
      lines: ['3 16 0 -10 0  4 -6 0  -4 -6 0'],
    };
    const dummyClh4: DatEntrySource = {
      key: 'clh4',
      lines: ['3 16 0 0 0  4 0 4  -4 0 4'],
    };
    const topClipPart: DatEntrySource = {
      key: 'top_clip_test',
      lines: [
        '1 16 10 0 0 1 0 0 0 1 0 0 0 1 clip8.dat',
      ],
    };
    const compiledTop = compileDatEntry(topClipPart, (ref) => (ref === 'clip8' ? dummyGeo : null));
    expect(compiledTop).not.toBeNull();
    expect(compiledTop!.clips).toHaveLength(1);
    // clip8 has LDraw center (0, -6, 0), gap (0, -1, 0) => WebGL (10, +6, 0), gap (0, +1, 0)
    expect(compiledTop!.clips![0][0]).toBeCloseTo(10, 4);
    expect(compiledTop!.clips![0][1]).toBeCloseTo(6, 4);
    expect(compiledTop!.clips![0][2]).toBeCloseTo(0, 4);
    expect(compiledTop!.clips![0][3]).toBeCloseTo(0, 4);
    expect(compiledTop!.clips![0][4]).toBeCloseTo(1, 4);
    expect(compiledTop!.clips![0][5]).toBeCloseTo(0, 4);
    expect(compiledTop!.hasClickHinge).toBeUndefined();

    // Inline 5-8cylo C-clip bore (like 15712 Tile 1x1 with Clip)
    const inlineClipPart: DatEntrySource = {
      key: 'inline_c_clip_test',
      lines: [
        '1 16 0 -6 -4 3.69552 0 1.53073 -1.53073 0 3.69552 0 8 0 5-8cylo.dat',
      ],
    };
    const compiledInline = compileDatEntry(inlineClipPart, () => null);
    expect(compiledInline).not.toBeNull();
    expect(compiledInline!.clips).toHaveLength(1);
    expect(compiledInline!.clips![0][1]).toBeCloseTo(6, 3);
    expect(compiledInline!.clips![0][4]).toBeCloseTo(1, 3);

    // Dual-finger click-lock hinge (geared clip, like 44302a with mirrored clh4 halves deduplicated into 1 fork)
    const clickHingePart: DatEntrySource = {
      key: 'click_hinge_test',
      lines: [
        '1 16 26 2 0 0 0 1 0 1 0 1 0 0 clh4.dat',
        '1 16 26 2 0 0 0 1 0 1 0 -1 0 0 clh4.dat',
      ],
    };
    const compiledClh = compileDatEntry(clickHingePart, (ref) => (ref === 'clh4' ? dummyClh4 : null));
    expect(compiledClh).not.toBeNull();
    expect(compiledClh!.hasClickHinge).toBe(true);
    expect(compiledClh!.clips).toHaveLength(1);
    expect(compiledClh!.clips![0][0]).toBeCloseTo(30, 3);
    expect(compiledClh!.clips![0][3]).toBeCloseTo(1, 3);
  });
});
