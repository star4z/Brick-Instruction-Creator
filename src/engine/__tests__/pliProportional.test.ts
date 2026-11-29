import { describe, expect, it } from 'vitest';
import {
  computePliThumbCanvasSpec,
  computeProportionalPliLayout,
  estimateBoxProjectedExtents,
  PLI_NOMINAL_REF_LDU,
} from '../pliProportional';
import { DEFAULT_THEME_STYLE_OPTIONS, normalizeThemeStyleOptions } from '../../themes/customThemes';

function makeBoxTriangles(sx: number, sy: number, sz: number): Float32Array {
  // 8 corners of a box centered at origin -> pack as triangles so projection bounds match exact box
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  return new Float32Array([
    -hx, -hy, -hz,   hx, -hy, -hz,   hx,  hy, -hz,
    -hx, -hy, -hz,   hx,  hy, -hz,  -hx,  hy, -hz,
    -hx, -hy,  hz,   hx, -hy,  hz,   hx,  hy,  hz,
    -hx, -hy,  hz,   hx,  hy,  hz,  -hx,  hy,  hz,
  ]);
}

describe('Proportional Inline PLI Sizing', () => {
  it('defaults proportionalPli to true in theme style options', () => {
    expect(DEFAULT_THEME_STYLE_OPTIONS.proportionalPli).toBe(true);
    expect(normalizeThemeStyleOptions({}).proportionalPli).toBe(true);
    expect(normalizeThemeStyleOptions({ proportionalPli: false }).proportionalPli).toBe(false);
  });

  it('computes exact aspect-matched canvas & frustum dimensions from 3D geometry', () => {
    const tile1x1 = computePliThumbCanvasSpec(makeBoxTriangles(20, 8, 20), [0, 0, 0]);
    const tile1x4 = computePliThumbCanvasSpec(makeBoxTriangles(80, 8, 20), [0, 0, 0]);
    const tile2x4 = computePliThumbCanvasSpec(makeBoxTriangles(80, 8, 40), [0, 0, 0]);

    expect(tile1x1).not.toBeNull();
    expect(tile1x4).not.toBeNull();
    expect(tile2x4).not.toBeNull();

    // Aspect ratio of frustum MUST match canvas aspect ratio (zero letterbox distortion)
    expect(tile1x1!.frustumW / tile1x1!.frustumH).toBeCloseTo(tile1x1!.canvasW / tile1x1!.canvasH, 3);
    expect(tile1x4!.frustumW / tile1x4!.frustumH).toBeCloseTo(tile1x4!.canvasW / tile1x4!.canvasH, 3);
    expect(tile2x4!.frustumW / tile2x4!.frustumH).toBeCloseTo(tile2x4!.canvasW / tile2x4!.canvasH, 3);

    // Physical projected hierarchy: 1x1 < 1x4 < 2x4 in both width and height
    expect(tile1x4!.frustumW).toBeGreaterThan(tile1x1!.frustumW * 2.5);
    expect(tile2x4!.frustumW).toBeGreaterThan(tile1x4!.frustumW);
    expect(tile2x4!.frustumH).toBeGreaterThan(tile1x4!.frustumH);
  });

  it('scales 1x1 round tile, 1x4 tile, and 2x4 tile at the exact same physical px/LDU', () => {
    const p1x1 = estimateBoxProjectedExtents(1, 8, 1);
    const p1x4 = estimateBoxProjectedExtents(4, 8, 1);
    const p2x4 = estimateBoxProjectedExtents(4, 8, 2);

    const layout = computeProportionalPliLayout([p1x1, p1x4, p2x4], {
      baseThumbPx: 33,
      proportional: true,
    });

    expect(layout.pxPerLdu).toBeCloseTo(33 / PLI_NOMINAL_REF_LDU, 5);
    const [d1x1, d1x4, d2x4] = layout.items;

    // 2x4 tile is unmistakably larger than 1x1 round tile (>3x wider, >=2x taller)
    expect(d2x4.width).toBeGreaterThan(d1x1.width * 3.0);
    expect(d2x4.height).toBeGreaterThanOrEqual(d1x1.height * 2.0);
    // 2x4 tile is visibly wider and deeper than 1x4 tile
    expect(d2x4.width).toBeGreaterThan(d1x4.width);
    expect(d2x4.height).toBeGreaterThan(d1x4.height);
    // All three share the same px/LDU ratio within rounding
    expect(d1x4.width / p1x4.projW).toBeCloseTo(d2x4.width / p2x4.projW, 1);
  });

  it('handles official-style mixed step (1x6 tile, 2x4 plate, 2x2 plate, 4x4 L-brick) cleanly without distortion', () => {
    const p1x6 = estimateBoxProjectedExtents(6, 8, 1);
    const p2x4 = estimateBoxProjectedExtents(4, 8, 2);
    const p2x2 = estimateBoxProjectedExtents(2, 8, 2);
    const p4x4 = estimateBoxProjectedExtents(4, 24, 4);

    const layout = computeProportionalPliLayout([p1x6, p2x4, p2x2, p4x4], {
      baseThumbPx: 33,
      proportional: true,
    });

    const [d1x6, d2x4, d2x2, d4x4] = layout.items;
    expect(d1x6.width).toBeGreaterThan(d2x4.width);
    expect(d2x4.width).toBeGreaterThan(d2x2.width);
    expect(d4x4.height).toBeGreaterThan(d2x4.height);
    expect(d2x4.width / d2x2.width).toBeGreaterThan(1.45);
  });

  it('caps huge parts and keeps tiny parts legible when a 16x16 baseplate shares a step with a 1x1 tile', () => {
    const p1x1 = estimateBoxProjectedExtents(1, 8, 1);
    const p16x16 = estimateBoxProjectedExtents(16, 8, 16);

    const layout = computeProportionalPliLayout([p1x1, p16x16], {
      baseThumbPx: 33,
      proportional: true,
    });

    const [d1x1, d16x16] = layout.items;
    // Huge baseplate capped within maxThumbW (~94px)
    expect(d16x16.width).toBeLessThanOrEqual(Math.round(33 * 2.85) + 1);
    // Tiny 1x1 tile stays legible (>= 12px longest side) while still much smaller than baseplate
    expect(Math.max(d1x1.width, d1x1.height)).toBeGreaterThanOrEqual(12);
    expect(d16x16.width).toBeGreaterThan(d1x1.width * 4);
  });

  it('returns uniform square thumbnails when proportional is disabled', () => {
    const p1x1 = estimateBoxProjectedExtents(1, 8, 1);
    const p2x4 = estimateBoxProjectedExtents(4, 8, 2);

    const layout = computeProportionalPliLayout([p1x1, p2x4], {
      baseThumbPx: 33,
      proportional: false,
    });

    expect(layout.items).toEqual([
      { width: 33, height: 33 },
      { width: 33, height: 33 },
    ]);
  });
});
