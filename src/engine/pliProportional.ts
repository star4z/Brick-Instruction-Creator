/**
 * Proportional Inline Parts List (PLI) Sizing Engine
 *
 * Pure TypeScript module (zero DOM/WebGL dependencies) shared across:
 * - Thumbnail renderer (`src/studioRuntime.ts`)
 * - Live Studio DOM page renderer (`src/runtime/pageRenderer.ts`)
 * - High-DPI Canvas/PDF exporter (`src/runtime/pdfExporter.ts`)
 * - Interactive 3D HTML exporter (`src/export/interactiveHtmlExporter.ts`)
 *
 * Uses true orthographic projected geometry at the canonical PLI camera angle
 * (az=32°, el=22°) so every part in a step's inline parts list renders at a
 * shared physical scale (pixels per LDU), matching official LEGO manuals.
 */

import { computeCameraBasis, computeTightCameraBounds } from '../cover/coverLayout';

export const PLI_THUMB_AZ = 32;
export const PLI_THUMB_EL = 22;
/**
 * Steeper elevation angle for flat Technic plates with top-face through-holes
 * (e.g. 32001 2×6, 3709b 2×4, 3738 2×8, 4263/4262/4442/2719 1×N).
 *
 * Physically: at the standard 22° elevation, the 4 LDU front stud row projects
 * 4 / tan(22°) ≈ 9.9 LDU rearward and visually occludes the centerline holes
 * (which sit only ~5–10 LDU behind the front studs). Raising elevation to 44°
 * reduces stud occlusion to 4 / tan(44°) ≈ 4.1 LDU so every hole is open and
 * unmistakable — matching official LEGO PLI & Parts List thumbnails (e.g. 75192
 * Millennium Falcon p. 29 Step 26 & p. 492 Parts List).
 */
export const PLI_TECHNIC_PLATE_THUMB_EL = 44;
export const PLI_THUMB_MARGIN_FACTOR = 1.07;

export interface PartThumbCameraInfo {
  id?: string;
  name?: string;
  shape?: string;
}

export interface PartThumbCamera {
  az: number;
  el: number;
}

/**
 * Canonical LDraw/BrickLink design IDs for flat Technic plates with top-face
 * pin/axle holes (normalized lowercase, without `.dat` or `bl_` prefixes).
 */
const TECHNIC_PLATE_DESIGN_IDS = new Set<string>([
  '2719',   // Technic Plate 1 x 10 with Holes
  '3709',   // Technic Plate 2 x 4 with Holes (legacy)
  '3709a',  // Technic Plate 2 x 4 with Holes (type A)
  '3709b',  // Technic Plate 2 x 4 with Holes
  '370926', // Technic Plate 2 x 4 Black (obsolete LDraw alias)
  '3738',   // Technic Plate 2 x 8 with Holes
  '4262',   // Technic Plate 1 x 6 with Holes
  '4263',   // Technic Plate 1 x 4 with Holes
  '4442',   // Technic Plate 1 x 8 with Holes
  '6543',   // Technic Plate 4 x 6 with 4 Position Gear Shift Gate
  '6631',   // Technic Plate 2 x 6 with 2 Position Gear Shift Gate
  '32001',  // Technic Plate 2 x 6 with Holes
]);

/**
 * Returns true if the part is a flat Technic plate whose top-face holes benefit
 * from a steeper thumbnail elevation angle so studs do not occlude the holes.
 */
export function isTechnicPlatePart(info: PartThumbCameraInfo | null | undefined): boolean {
  if (!info) return false;
  if (info.shape === 'technic_plate') return true;

  if (info.id) {
    const norm = String(info.id)
      .trim()
      .toLowerCase()
      .replace(/^.*[\\/]/, '')
      .replace(/\.dat$/i, '')
      .replace(/^bl_/, '');
    if (TECHNIC_PLATE_DESIGN_IDS.has(norm)) return true;
    // Handle decorated/stickered variants (e.g. 6543d01, 6543pb01)
    const baseDigits = norm.match(/^(\d{4,6})(?:[a-z]\d+|pb\d+|p\d+|d\d+)$/)?.[1];
    if (baseDigits && TECHNIC_PLATE_DESIGN_IDS.has(baseDigits)) return true;
  }

  if (info.name && /\btechnic[,\s]+plate\b/i.test(info.name)) {
    return true;
  }

  return false;
}

/**
 * Resolves the canonical orthographic thumbnail camera `(az, el)` for a part.
 * Flat Technic plates receive a steeper elevation (`PLI_TECHNIC_PLATE_THUMB_EL`)
 * while preserving the caller's azimuth so PLI, Parts List, and Bricks Library
 * thumbnails stay visually consistent.
 */
export function resolvePartThumbCamera(
  info: PartThumbCameraInfo | null | undefined,
  defaultAz = PLI_THUMB_AZ,
  defaultEl = PLI_THUMB_EL,
): PartThumbCamera {
  if (isTechnicPlatePart(info)) {
    return {
      az: defaultAz,
      el: Math.max(defaultEl, PLI_TECHNIC_PLATE_THUMB_EL),
    };
  }
  return { az: defaultAz, el: defaultEl };
}

/**
 * Nominal reference projected span (in LDU) corresponding to `1.0 × baseThumbPx`.
 * ~48 LDU is roughly a 2×2 plate / 1×2.5 brick, giving natural, legible sizes
 * across steps: 1×1 tiles look compact, 1×4 and 2×4 tiles look unmistakably larger.
 */
export const PLI_NOMINAL_REF_LDU = 48;

export interface PliPartProjection {
  /** Projected orthographic frustum width in LDU at the PLI camera angle. */
  projW: number;
  /** Projected orthographic frustum height in LDU at the PLI camera angle. */
  projH: number;
}

export interface PliThumbCanvasSpec {
  canvasW: number;
  canvasH: number;
  /** Exact orthographic frustum width in LDU spanned by `canvasW`. */
  frustumW: number;
  /** Exact orthographic frustum height in LDU spanned by `canvasH`. */
  frustumH: number;
}

export interface PliProportionalLayoutOptions {
  /** Base PLI thumbnail size in pixels (from pageTypography `pliThumb` / `pliThumbTight`). */
  baseThumbPx: number;
  /** When true, scale parts proportionally to their physical projected dimensions. */
  proportional: boolean;
  /** Maximum rendered thumbnail width in pixels (defaults to `baseThumbPx * 2.85`). */
  maxThumbW?: number;
  /** Maximum rendered thumbnail height in pixels (defaults to `baseThumbPx * 1.95`). */
  maxThumbH?: number;
  /** Minimum legible longest edge in pixels for tiny parts next to huge parts. */
  minLongestPx?: number;
}

export interface PliProportionalItemSize {
  width: number;
  height: number;
}

export interface PliProportionalLayoutResult {
  pxPerLdu: number;
  items: PliProportionalItemSize[];
  maxItemHeight: number;
}

/**
 * Geometric fallback: projects an axis-aligned bounding box (in studs/LDU) onto
 * the PLI camera's `(right, up)` plane when triangle buffers are unavailable.
 */
export function estimateBoxProjectedExtents(
  sxStuds: number,
  heightLdu: number,
  szStuds: number,
  azDeg = PLI_THUMB_AZ,
  elDeg = PLI_THUMB_EL,
  marginFactor = PLI_THUMB_MARGIN_FACTOR,
): PliPartProjection {
  const wx = Math.max(10, (Number(sxStuds) || 1) * 20);
  const wy = Math.max(4, Number(heightLdu) || 8);
  const wz = Math.max(10, (Number(szStuds) || 1) * 20);
  const { right, up } = computeCameraBasis(azDeg, elDeg);
  const spanX = Math.max(
    12,
    Math.abs(right[0]) * wx + Math.abs(right[1]) * wy + Math.abs(right[2]) * wz,
  );
  const spanY = Math.max(
    12,
    Math.abs(up[0]) * wx + Math.abs(up[1]) * wy + Math.abs(up[2]) * wz,
  );
  return {
    projW: spanX * marginFactor,
    projH: spanY * marginFactor,
  };
}

/**
 * Computes tight-fit aspect-matched canvas dimensions and exact orthographic frustum
 * extents `(frustumW, frustumH)` in LDU for rendering a single PLI part thumbnail.
 *
 * Guarantees `frustumW / frustumH === canvasW / canvasH` so displaying the rendered
 * PNG at `(frustumW * s, frustumH * s)` has zero letterbox padding and exact uniform
 * `s` pixels-per-LDU physical scale across all parts.
 */
export function computePliThumbCanvasSpec(
  triPos: Float32Array | readonly Float32Array[],
  origin: [number, number, number],
  maxCanvasPx = 420,
  minCanvasPx = 48,
  azDeg = PLI_THUMB_AZ,
  elDeg = PLI_THUMB_EL,
  marginFactor = PLI_THUMB_MARGIN_FACTOR,
): PliThumbCanvasSpec | null {
  const buffers: readonly Float32Array[] = triPos instanceof Float32Array ? [triPos] : triPos;
  if (!buffers || buffers.length === 0) return null;

  const { right, up } = computeCameraBasis(azDeg, elDeg);
  const [ox, oy, oz] = origin;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let bi = 0; bi < buffers.length; bi++) {
    const buf = buffers[bi];
    if (!buf || buf.length < 9) continue;
    for (let i = 0; i < buf.length; i += 3) {
      const dx = buf[i] - ox;
      const dy = buf[i + 1] - oy;
      const dz = buf[i + 2] - oz;
      const px = dx * right[0] + dy * right[1] + dz * right[2];
      const py = dx * up[0] + dy * up[1] + dz * up[2];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
  }

  if (!Number.isFinite(minX)) return null;

  const spanX = Math.max(12, maxX - minX);
  const spanY = Math.max(12, maxY - minY);
  const maxSpan = Math.max(spanX, spanY, 12);
  const safeMaxPx = Math.max(64, Math.round(maxCanvasPx));
  const safeMinPx = Math.max(16, Math.min(safeMaxPx, Math.round(minCanvasPx)));

  const canvasW = Math.max(safeMinPx, Math.min(safeMaxPx, Math.round((safeMaxPx * spanX) / maxSpan)));
  const canvasH = Math.max(safeMinPx, Math.min(safeMaxPx, Math.round((safeMaxPx * spanY) / maxSpan)));

  const tb = computeTightCameraBounds(buffers, origin, azDeg, elDeg, canvasW, canvasH, 1.0, marginFactor);
  if (!tb) return null;

  return {
    canvasW,
    canvasH,
    frustumW: tb.halfW * 2,
    frustumH: tb.halfH * 2,
  };
}

/**
 * Computes rendered pixel dimensions `(width, height)` for each item in an inline
 * step Parts List (PLI).
 *
 * When `proportional` is true, all items share a single `pxPerLdu` scale so every
 * stud and brick dimension is directly comparable by eye. The nominal scale is
 * consistent across steps and only shrinks uniformly when a step contains an
 * oversized piece that would exceed `maxThumbW` / `maxThumbH`. Tiny outliers only
 * receive a minimum legibility floor when paired with extreme giant parts.
 */
export function computeProportionalPliLayout(
  items: readonly PliPartProjection[],
  options: PliProportionalLayoutOptions,
): PliProportionalLayoutResult {
  const base = Math.max(14, Number(options.baseThumbPx) || 28);

  if (!items || items.length === 0) {
    return { pxPerLdu: 0, items: [], maxItemHeight: Math.round(base) };
  }

  if (!options.proportional) {
    const dim = Math.round(base);
    return {
      pxPerLdu: 0,
      items: items.map(() => ({ width: dim, height: dim })),
      maxItemHeight: dim,
    };
  }

  const maxWCap = Math.max(base, Number(options.maxThumbW) || Math.round(base * 2.85));
  const maxHCap = Math.max(base, Number(options.maxThumbH) || Math.round(base * 1.95));
  const minLongest = Math.max(10, Number(options.minLongestPx) || Math.max(12, Math.round(base * 0.42)));

  let pxPerLdu = base / PLI_NOMINAL_REF_LDU;
  let maxProjW = 0;
  let maxProjH = 0;

  for (let i = 0; i < items.length; i++) {
    const pw = Math.max(12, Number(items[i]?.projW) || 24);
    const ph = Math.max(12, Number(items[i]?.projH) || 24);
    if (pw > maxProjW) maxProjW = pw;
    if (ph > maxProjH) maxProjH = ph;
  }

  if (maxProjW > 0 && maxProjW * pxPerLdu > maxWCap) {
    pxPerLdu = maxWCap / maxProjW;
  }
  if (maxProjH > 0 && maxProjH * pxPerLdu > maxHCap) {
    pxPerLdu = maxHCap / maxProjH;
  }

  let maxItemHeight = 0;
  const resultItems: PliProportionalItemSize[] = items.map((it) => {
    const pw = Math.max(12, Number(it?.projW) || 24);
    const ph = Math.max(12, Number(it?.projH) || 24);
    let w = pw * pxPerLdu;
    let h = ph * pxPerLdu;
    const longest = Math.max(w, h);
    if (longest < minLongest && longest > 0) {
      const boost = minLongest / longest;
      w *= boost;
      h *= boost;
    }
    const width = Math.max(8, Math.round(w));
    const height = Math.max(8, Math.round(h));
    if (height > maxItemHeight) maxItemHeight = height;
    return { width, height };
  });

  return {
    pxPerLdu,
    items: resultItems,
    maxItemHeight: Math.max(Math.round(base * 0.5), maxItemHeight),
  };
}
