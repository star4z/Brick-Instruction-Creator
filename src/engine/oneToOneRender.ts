/**
 * Pure 3D orthographic orientation math for true-scale `1:1` Ruler Card renders.
 *
 * Maps individual parts (axles, bars, standard liftarms, Technic bricks) and
 * coaxial 2-part assemblies (axle + liftarm/gear/bush/collar) into a canonical
 * camera-space frame where:
 *   - `+X` is the part/axle longitudinal length axis (strictly horizontal, zero foreshortening).
 *   - `+Y` is vertical in the 1:1 card.
 *   - `+Z` points directly toward the orthographic camera (`az = 0, el = 0`).
 *
 * Because any aesthetic roll angle (`theta`) is applied strictly around the `+X`
 * longitudinal axis, X-coordinates are mathematically invariant (`x' = x`), so the
 * physical `1:1` length along X and any coaxial offset along the axle remain 100% exact.
 */

import type { LengthGuideKind } from './lengthBadges';

export type Mat3 = [
  number, number, number,
  number, number, number,
  number, number, number,
];

export type Vec3 = [number, number, number];

export interface RigidTransform {
  /** 3x3 row-major orthonormal rotation matrix (`det = +1`). */
  rot: Mat3;
  /** World-space pivot subtracted before applying `rot`. */
  pivot: Vec3;
}

export interface PartPlacementLike {
  x: number;
  y: number;
  z: number;
  m: readonly number[];
  box?: {
    min: readonly [number, number, number];
    max: readonly [number, number, number];
    center: readonly [number, number, number];
  };
}

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function len3(v: Vec3): number {
  return Math.hypot(v[0], v[1], v[2]);
}

function norm3(v: Vec3, fallback: Vec3 = [1, 0, 0]): Vec3 {
  const l = len3(v);
  if (!Number.isFinite(l) || l < 1e-6) return fallback;
  return [v[0] / l, v[1] / l, v[2] / l];
}

export function mulMat3(a: readonly number[], b: readonly number[]): Mat3 {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
    a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
    a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
    a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
    a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
    a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
    a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ];
}

export function mulMat3Vec3(m: readonly number[], v: Vec3): Vec3 {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}

function rotXMat3(deg: number): Mat3 {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [
    1, 0, 0,
    0, c, -s,
    0, s, c,
  ];
}

/**
 * Builds a right-handed (`det = +1`) row-major rotation matrix whose rows are
 * the orthonormal basis vectors `(rowX, rowY, rowZ)` mapping world vectors into
 * canonical 1:1 camera space (`+X` right, `+Y` up, `+Z` toward camera).
 */
function buildBasisRowsMat3(xAxis: Vec3, yAxis: Vec3): Mat3 {
  const rx = norm3(xAxis, [1, 0, 0]);
  // Gram-Schmidt orthogonalize yAxis against rx
  const proj = dot3(yAxis, rx);
  let ryRaw: Vec3 = [
    yAxis[0] - proj * rx[0],
    yAxis[1] - proj * rx[1],
    yAxis[2] - proj * rx[2],
  ];
  if (len3(ryRaw) < 1e-4) {
    // Pick a stable perpendicular vector
    const alt: Vec3 = Math.abs(rx[1]) < 0.85 ? [0, 1, 0] : [1, 0, 0];
    const p2 = dot3(alt, rx);
    ryRaw = [alt[0] - p2 * rx[0], alt[1] - p2 * rx[1], alt[2] - p2 * rx[2]];
  }
  const ry = norm3(ryRaw, [0, 1, 0]);
  const rz = norm3(cross3(rx, ry), [0, 0, 1]);
  return [
    rx[0], rx[1], rx[2],
    ry[0], ry[1], ry[2],
    rz[0], rz[1], rz[2],
  ];
}

/**
 * Computes the 3x3 rotation matrix that orients a single straight part into
 * canonical horizontal `1:1` view:
 *   - Longest local axis (`e2`) -> `+X` (horizontal)
 *   - Second-longest local axis (`e1`, e.g. liftarm width / brick height) -> `+Y` (vertical)
 *   - Shortest local axis (`e0`, e.g. liftarm hole axis) -> `+Z` (facing camera)
 *
 * For axles and bars, applies a gentle roll around `+X` so fluted cross-section
 * edges catch cel-shading highlights without altering the exact `1:1` horizontal length.
 */
export function computePart1to1Transform(
  localSizeLdu: readonly [number, number, number] | null | undefined,
  kind: LengthGuideKind,
): Mat3 {
  const ext: [number, number, number] = localSizeLdu
    ? [Math.abs(localSizeLdu[0]), Math.abs(localSizeLdu[1]), Math.abs(localSizeLdu[2])]
    : [80, 20, 16];

  const axes: Array<{ idx: 0 | 1 | 2; len: number; vec: Vec3 }> = [
    { idx: 0, len: ext[0], vec: [1, 0, 0] },
    { idx: 1, len: ext[1], vec: [0, 1, 0] },
    { idx: 2, len: ext[2], vec: [0, 0, 1] },
  ];
  // Sort descending by extent: [0] = longest (+X), [1] = middle (+Y), [2] = shortest (+Z)
  axes.sort((a, b) => b.len - a.len);

  const baseMat = buildBasisRowsMat3(axes[0].vec, axes[1].vec);
  // Axles render strictly dead-on (0° roll) so the '+' cross-section naturally shows
  // only the 2 crisp center horizontal ridge lines with clean 45° tapered ends (matching
  // official LEGO 1:1 axle callouts). Bars keep a subtle 15° roll for highlight depth.
  const rollDeg = kind === 'bar' ? 15 : 0;
  return rollDeg !== 0 ? mulMat3(rotXMat3(rollDeg), baseMat) : baseMat;
}

/**
 * Computes a rigid transform `(rot, pivot)` that orients a coaxial 2-part assembly
 * (`axlePart` + `collarPart`) for true-scale `1:1` orthographic rendering:
 *   - Axle longitudinal axis -> `+X` (strictly horizontal, exact 1:1 scale).
 *   - Collar's narrower perpendicular extent -> `+Y` (keeps the 1:1 card compact).
 *   - Collar's wider perpendicular extent -> `-Z` (extending away from camera).
 *   - Applies an adaptive roll `theta` around `+X` so the 3D shape of both the axle
 *     and the collar/liftarm is clearly visible while capping projected vertical height
 *     and keeping the horizontal `1:1` scale 100% invariant.
 */
export function computeCoaxial1to1Transform(
  axlePart: PartPlacementLike,
  collarPart: PartPlacementLike,
  axleLocalSizeLdu?: readonly [number, number, number] | null,
): RigidTransform {
  // 1. Determine axle longitudinal unit vector `u` in world space
  let u: Vec3 = [1, 0, 0];
  if (axleLocalSizeLdu) {
    const e0 = Math.abs(axleLocalSizeLdu[0]);
    const e1 = Math.abs(axleLocalSizeLdu[1]);
    const e2 = Math.abs(axleLocalSizeLdu[2]);
    const localLong: Vec3 =
      e0 >= e1 && e0 >= e2 ? [1, 0, 0] : e1 >= e0 && e1 >= e2 ? [0, 1, 0] : [0, 0, 1];
    u = norm3(mulMat3Vec3(axlePart.m, localLong), [1, 0, 0]);
  } else if (axlePart.box) {
    const sx = axlePart.box.max[0] - axlePart.box.min[0];
    const sy = axlePart.box.max[1] - axlePart.box.min[1];
    const sz = axlePart.box.max[2] - axlePart.box.min[2];
    u = sx >= sy && sx >= sz ? [1, 0, 0] : sy >= sx && sy >= sz ? [0, 1, 0] : [0, 0, 1];
  }

  // Prefer canonical direction so the axle points right (+X / +Z / -Y) consistently
  if (u[0] < -0.5 || (Math.abs(u[0]) <= 0.5 && u[2] < -0.5)) {
    u = [-u[0], -u[1], -u[2]];
  }

  // 2. Find collar's perpendicular principal directions (v = narrower -> +Y, w = wider -> -Z)
  const collarCols: Vec3[] = [
    norm3([collarPart.m[0], collarPart.m[3], collarPart.m[6]], [1, 0, 0]),
    norm3([collarPart.m[1], collarPart.m[4], collarPart.m[7]], [0, 1, 0]),
    norm3([collarPart.m[2], collarPart.m[5], collarPart.m[8]], [0, 0, 1]),
  ];

  // Estimate collar extents along perpendicular candidate axes using collarPart.box if available
  const perpCandidates: Array<{ dir: Vec3; span: number }> = [];
  for (const c of collarCols) {
    const projU = dot3(c, u);
    const perp: Vec3 = [c[0] - projU * u[0], c[1] - projU * u[1], c[2] - projU * u[2]];
    const pl = len3(perp);
    if (pl < 0.35) continue;
    const dir = norm3(perp);
    let span = 20;
    if (collarPart.box) {
      const dx = collarPart.box.max[0] - collarPart.box.min[0];
      const dy = collarPart.box.max[1] - collarPart.box.min[1];
      const dz = collarPart.box.max[2] - collarPart.box.min[2];
      span = Math.abs(dir[0]) * dx + Math.abs(dir[1]) * dy + Math.abs(dir[2]) * dz;
    }
    perpCandidates.push({ dir, span });
  }

  perpCandidates.sort((a, b) => a.span - b.span);
  let yAxis: Vec3;
  let extentV = 20;
  let extentW = 20;

  if (perpCandidates.length >= 2) {
    yAxis = perpCandidates[0].dir;
    extentV = perpCandidates[0].span;
    extentW = perpCandidates[perpCandidates.length - 1].span;
  } else if (perpCandidates.length === 1) {
    yAxis = perpCandidates[0].dir;
    extentV = perpCandidates[0].span;
    extentW = perpCandidates[0].span;
  } else {
    const alt: Vec3 = Math.abs(u[1]) < 0.85 ? [0, 1, 0] : [0, 0, 1];
    yAxis = alt;
  }

  // Build base orthonormal matrix mapping u -> +X, yAxis -> +Y, cross(u, yAxis) -> +Z
  const baseMat = buildBasisRowsMat3(u, yAxis);

  // Adaptive roll around +X: 22 deg for compact collars, clamped for long liftarms
  // so projected vertical height stays compact (<= ~46 LDU) while still showing 3D depth.
  let rollDeg = 22;
  if (extentW > 44) {
    const maxExtraY = Math.max(8, 44 - extentV);
    const clampedRad = Math.atan2(maxExtraY, extentW);
    rollDeg = Math.max(10, Math.min(22, (clampedRad * 180) / Math.PI));
  }

  const rot = mulMat3(rotXMat3(rollDeg), baseMat);

  // Center pivot on the axle's world center
  const pivot: Vec3 = axlePart.box
    ? [axlePart.box.center[0], axlePart.box.center[1], axlePart.box.center[2]]
    : [axlePart.x, axlePart.y, axlePart.z];

  return { rot, pivot };
}

/**
 * Applies a `RigidTransform` to a part placement, returning a shallow clone with
 * transformed `(x, y, z)` and `m` ready for `buildMeshBuffers`.
 */
export function applyRigidTransformToPart<T extends PartPlacementLike>(
  part: T,
  xf: RigidTransform,
): T {
  const rel: Vec3 = [
    part.x - xf.pivot[0],
    part.y - xf.pivot[1],
    part.z - xf.pivot[2],
  ];
  const pos = mulMat3Vec3(xf.rot, rel);
  const m = mulMat3(xf.rot, part.m);
  return {
    ...part,
    x: pos[0],
    y: pos[1],
    z: pos[2],
    m,
  };
}
