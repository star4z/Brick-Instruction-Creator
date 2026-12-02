import { STUD_SIDE_COLOR_FLAG } from './datCompiler';

/**
 * Pure geometric concave-cavity ambient occlusion for compiled LDraw part meshes.
 *
 * Uses a winding-independent two-sided hemisphere test (`min(occ(+n), occ(-n))`)
 * accelerated by a uniform 3D voxel grid + 3D DDA traversal:
 * - Exterior surfaces (brick tops, walls, tiles, plates, slopes, outer cylinder walls,
 *   flat lids, handles, rims) have at least one hemisphere open to the sky -> AO = 0.
 * - Recessed hollow cavities (interior walls & floors of bins, cups, buckets, barrels,
 *   Technic pin holes, open tubes, and brick undersides) are occluded on both sides
 *   (plastic wall thickness on one side, opposing cavity wall on the visible side) -> AO > 0.
 *
 * Returns a per-vertex `Uint8Array` (0..255) only when at least one cavity vertex is
 * detected, or `undefined` for solid/convex parts (zero memory overhead).
 */

const OCC_THRESHOLD = 0.42; // <= 2/5 rays hit -> strictly 0 (preserves flat exterior colors & shallow L-corners)
const OCC_FULL = 0.80;
const MAX_MISSES_BEFORE_ABORT = 3; // If 3 of 5 rays escape, hit fraction <= 2/5 <= OCC_THRESHOLD
const MAX_TRIS_FOR_CAVITY_AO = 6000;

// 5 symmetric hemisphere ray directions in local tangent frame (tu, tv, tn):
// 1 center normal ray (0°) + 4 cardinal cone rays (~52°).
const HEMI_RAY_COUNT = 5;
const HEMI_WU = new Float32Array([0, 0.78801075, -0.78801075, 0, 0]);
const HEMI_WV = new Float32Array([0, 0, 0, 0.78801075, -0.78801075]);
const HEMI_WN = new Float32Array([1, 0.61566148, 0.61566148, 0.61566148, 0.61566148]);

interface TriBvh {
  nodeMinX: Float32Array;
  nodeMinY: Float32Array;
  nodeMinZ: Float32Array;
  nodeMaxX: Float32Array;
  nodeMaxY: Float32Array;
  nodeMaxZ: Float32Array;
  nodeLeft: Int32Array;
  nodeRight: Int32Array;
  nodeCount: Int32Array; // > 0 => leaf (nodeLeft = start in triOrder, nodeCount = count); 0 => internal
  triOrder: Int32Array;
  // Precomputed per-triangle vertices and edges for fast Möller–Trumbore
  v0x: Float32Array;
  v0y: Float32Array;
  v0z: Float32Array;
  e1x: Float32Array;
  e1y: Float32Array;
  e1z: Float32Array;
  e2x: Float32Array;
  e2y: Float32Array;
  e2z: Float32Array;
  stack: Int32Array;
}

const BVH_LEAF_SIZE = 8;

function buildTriBvh(tris: Float32Array): TriBvh | null {
  const triCount = (tris.length / 9) | 0;
  if (triCount < 8) return null;

  const v0x = new Float32Array(triCount);
  const v0y = new Float32Array(triCount);
  const v0z = new Float32Array(triCount);
  const e1x = new Float32Array(triCount);
  const e1y = new Float32Array(triCount);
  const e1z = new Float32Array(triCount);
  const e2x = new Float32Array(triCount);
  const e2y = new Float32Array(triCount);
  const e2z = new Float32Array(triCount);

  const tMinX = new Float32Array(triCount);
  const tMinY = new Float32Array(triCount);
  const tMinZ = new Float32Array(triCount);
  const tMaxX = new Float32Array(triCount);
  const tMaxY = new Float32Array(triCount);
  const tMaxZ = new Float32Array(triCount);
  const tCenX = new Float32Array(triCount);
  const tCenY = new Float32Array(triCount);
  const tCenZ = new Float32Array(triCount);
  const triOrder = new Int32Array(triCount);

  for (let t = 0; t < triCount; t++) {
    triOrder[t] = t;
    const i = t * 9;
    const ax = tris[i], ay = tris[i + 1], az = tris[i + 2];
    const bx = tris[i + 3], by = tris[i + 4], bz = tris[i + 5];
    const cx = tris[i + 6], cy = tris[i + 7], cz = tris[i + 8];
    v0x[t] = ax; v0y[t] = ay; v0z[t] = az;
    e1x[t] = bx - ax; e1y[t] = by - ay; e1z[t] = bz - az;
    e2x[t] = cx - ax; e2y[t] = cy - ay; e2z[t] = cz - az;

    tMinX[t] = ax < bx ? (ax < cx ? ax : cx) : (bx < cx ? bx : cx);
    tMaxX[t] = ax > bx ? (ax > cx ? ax : cx) : (bx > cx ? bx : cx);
    tMinY[t] = ay < by ? (ay < cy ? ay : cy) : (by < cy ? by : cy);
    tMaxY[t] = ay > by ? (ay > cy ? ay : cy) : (by > cy ? by : cy);
    tMinZ[t] = az < bz ? (az < cz ? az : cz) : (bz < cz ? bz : cz);
    tMaxZ[t] = az > bz ? (az > cz ? az : cz) : (bz > cz ? bz : cz);
    tCenX[t] = (ax + bx + cx) * (1 / 3);
    tCenY[t] = (ay + by + cy) * (1 / 3);
    tCenZ[t] = (az + bz + cz) * (1 / 3);
  }

  const maxNodes = Math.max(4, triCount * 2 + 2);
  const nodeMinX = new Float32Array(maxNodes);
  const nodeMinY = new Float32Array(maxNodes);
  const nodeMinZ = new Float32Array(maxNodes);
  const nodeMaxX = new Float32Array(maxNodes);
  const nodeMaxY = new Float32Array(maxNodes);
  const nodeMaxZ = new Float32Array(maxNodes);
  const nodeLeft = new Int32Array(maxNodes);
  const nodeRight = new Int32Array(maxNodes);
  const nodeCount = new Int32Array(maxNodes);
  let nextNode = 0;

  const buildNode = (start: number, end: number): number => {
    const nid = nextNode++;
    let mnX = Infinity, mnY = Infinity, mnZ = Infinity;
    let mxX = -Infinity, mxY = -Infinity, mxZ = -Infinity;
    let cMnX = Infinity, cMnY = Infinity, cMnZ = Infinity;
    let cMxX = -Infinity, cMxY = -Infinity, cMxZ = -Infinity;
    for (let i = start; i < end; i++) {
      const t = triOrder[i];
      if (tMinX[t] < mnX) mnX = tMinX[t];
      if (tMinY[t] < mnY) mnY = tMinY[t];
      if (tMinZ[t] < mnZ) mnZ = tMinZ[t];
      if (tMaxX[t] > mxX) mxX = tMaxX[t];
      if (tMaxY[t] > mxY) mxY = tMaxY[t];
      if (tMaxZ[t] > mxZ) mxZ = tMaxZ[t];
      const cx = tCenX[t], cy = tCenY[t], cz = tCenZ[t];
      if (cx < cMnX) cMnX = cx;
      if (cy < cMnY) cMnY = cy;
      if (cz < cMnZ) cMnZ = cz;
      if (cx > cMxX) cMxX = cx;
      if (cy > cMxY) cMxY = cy;
      if (cz > cMxZ) cMxZ = cz;
    }
    nodeMinX[nid] = mnX; nodeMinY[nid] = mnY; nodeMinZ[nid] = mnZ;
    nodeMaxX[nid] = mxX; nodeMaxY[nid] = mxY; nodeMaxZ[nid] = mxZ;

    const count = end - start;
    if (count <= BVH_LEAF_SIZE) {
      nodeLeft[nid] = start;
      nodeCount[nid] = count;
      return nid;
    }

    const spanX = cMxX - cMnX;
    const spanY = cMxY - cMnY;
    const spanZ = cMxZ - cMnZ;
    let cenArr: Float32Array;
    let midVal: number;
    if (spanX >= spanY && spanX >= spanZ) {
      cenArr = tCenX;
      midVal = (cMnX + cMxX) * 0.5;
    } else if (spanY >= spanZ) {
      cenArr = tCenY;
      midVal = (cMnY + cMxY) * 0.5;
    } else {
      cenArr = tCenZ;
      midVal = (cMnZ + cMxZ) * 0.5;
    }

    let split = start;
    for (let i = start; i < end; i++) {
      if (cenArr[triOrder[i]] < midVal) {
        const tmp = triOrder[split];
        triOrder[split] = triOrder[i];
        triOrder[i] = tmp;
        split++;
      }
    }
    if (split === start || split === end) {
      split = (start + end) >> 1;
    }

    nodeCount[nid] = 0;
    nodeLeft[nid] = buildNode(start, split);
    nodeRight[nid] = buildNode(split, end);
    return nid;
  };

  buildNode(0, triCount);

  return {
    nodeMinX, nodeMinY, nodeMinZ,
    nodeMaxX, nodeMaxY, nodeMaxZ,
    nodeLeft, nodeRight, nodeCount,
    triOrder,
    v0x, v0y, v0z,
    e1x, e1y, e1z,
    e2x, e2y, e2z,
    stack: new Int32Array(128),
  };
}

function rayHitsAnyTri(
  bvh: TriBvh,
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  skipTri: number,
  tMin: number,
  tMax: number,
): boolean {
  const {
    nodeMinX, nodeMinY, nodeMinZ,
    nodeMaxX, nodeMaxY, nodeMaxZ,
    nodeLeft, nodeRight, nodeCount,
    triOrder,
    v0x, v0y, v0z,
    e1x, e1y, e1z,
    e2x, e2y, e2z,
    stack,
  } = bvh;

  const invDx = dx !== 0 ? 1 / dx : 1e30;
  const invDy = dy !== 0 ? 1 / dy : 1e30;
  const invDz = dz !== 0 ? 1 / dz : 1e30;

  // Test root AABB
  {
    const tx1 = (nodeMinX[0] - ox) * invDx;
    const tx2 = (nodeMaxX[0] - ox) * invDx;
    let tEnter = tx1 < tx2 ? tx1 : tx2;
    let tExit = tx1 > tx2 ? tx1 : tx2;
    const ty1 = (nodeMinY[0] - oy) * invDy;
    const ty2 = (nodeMaxY[0] - oy) * invDy;
    const tyMin = ty1 < ty2 ? ty1 : ty2;
    const tyMax = ty1 > ty2 ? ty1 : ty2;
    if (tyMin > tEnter) tEnter = tyMin;
    if (tyMax < tExit) tExit = tyMax;
    if (tExit < tEnter || tExit < tMin || tEnter > tMax) return false;
    const tz1 = (nodeMinZ[0] - oz) * invDz;
    const tz2 = (nodeMaxZ[0] - oz) * invDz;
    const tzMin = tz1 < tz2 ? tz1 : tz2;
    const tzMax = tz1 > tz2 ? tz1 : tz2;
    if (tzMin > tEnter) tEnter = tzMin;
    if (tzMax < tExit) tExit = tzMax;
    if (tExit < tEnter || tExit < tMin || tEnter > tMax) return false;
  }

  let sp = 0;
  stack[sp++] = 0;

  while (sp > 0) {
    const nid = stack[--sp];
    const count = nodeCount[nid];
    if (count > 0) {
      const start = nodeLeft[nid];
      const end = start + count;
      for (let k = start; k < end; k++) {
        const t = triOrder[k];
        if (t === skipTri) continue;

        // Möller–Trumbore ray-triangle intersection (double-sided)
        const e1xi = e1x[t], e1yi = e1y[t], e1zi = e1z[t];
        const e2xi = e2x[t], e2yi = e2y[t], e2zi = e2z[t];
        const px = dy * e2zi - dz * e2yi;
        const py = dz * e2xi - dx * e2zi;
        const pz = dx * e2yi - dy * e2xi;
        const det = e1xi * px + e1yi * py + e1zi * pz;
        if (det > -1e-7 && det < 1e-7) continue;
        const invDet = 1 / det;

        const tx = ox - v0x[t];
        const ty = oy - v0y[t];
        const tz = oz - v0z[t];
        const u = (tx * px + ty * py + tz * pz) * invDet;
        if (u < -1e-5 || u > 1 + 1e-5) continue;

        const qx = ty * e1zi - tz * e1yi;
        const qy = tz * e1xi - tx * e1zi;
        const qz = tx * e1yi - ty * e1xi;
        const v = (dx * qx + dy * qy + dz * qz) * invDet;
        if (v < -1e-5 || u + v > 1 + 1e-5) continue;

        const dist = (e2xi * qx + e2yi * qy + e2zi * qz) * invDet;
        if (dist >= tMin && dist <= tMax) return true;
      }
    } else {
      const left = nodeLeft[nid];
      const right = nodeRight[nid];

      let dL = Infinity;
      {
        const tx1 = (nodeMinX[left] - ox) * invDx;
        const tx2 = (nodeMaxX[left] - ox) * invDx;
        let tEnter = tx1 < tx2 ? tx1 : tx2;
        let tExit = tx1 > tx2 ? tx1 : tx2;
        const ty1 = (nodeMinY[left] - oy) * invDy;
        const ty2 = (nodeMaxY[left] - oy) * invDy;
        const tyMin = ty1 < ty2 ? ty1 : ty2;
        const tyMax = ty1 > ty2 ? ty1 : ty2;
        if (tyMin > tEnter) tEnter = tyMin;
        if (tyMax < tExit) tExit = tyMax;
        if (tExit >= tEnter && tExit >= tMin && tEnter <= tMax) {
          const tz1 = (nodeMinZ[left] - oz) * invDz;
          const tz2 = (nodeMaxZ[left] - oz) * invDz;
          const tzMin = tz1 < tz2 ? tz1 : tz2;
          const tzMax = tz1 > tz2 ? tz1 : tz2;
          if (tzMin > tEnter) tEnter = tzMin;
          if (tzMax < tExit) tExit = tzMax;
          if (tExit >= tEnter && tExit >= tMin && tEnter <= tMax) dL = tEnter;
        }
      }

      let dR = Infinity;
      {
        const tx1 = (nodeMinX[right] - ox) * invDx;
        const tx2 = (nodeMaxX[right] - ox) * invDx;
        let tEnter = tx1 < tx2 ? tx1 : tx2;
        let tExit = tx1 > tx2 ? tx1 : tx2;
        const ty1 = (nodeMinY[right] - oy) * invDy;
        const ty2 = (nodeMaxY[right] - oy) * invDy;
        const tyMin = ty1 < ty2 ? ty1 : ty2;
        const tyMax = ty1 > ty2 ? ty1 : ty2;
        if (tyMin > tEnter) tEnter = tyMin;
        if (tyMax < tExit) tExit = tyMax;
        if (tExit >= tEnter && tExit >= tMin && tEnter <= tMax) {
          const tz1 = (nodeMinZ[right] - oz) * invDz;
          const tz2 = (nodeMaxZ[right] - oz) * invDz;
          const tzMin = tz1 < tz2 ? tz1 : tz2;
          const tzMax = tz1 > tz2 ? tz1 : tz2;
          if (tzMin > tEnter) tEnter = tzMin;
          if (tzMax < tExit) tExit = tzMax;
          if (tExit >= tEnter && tExit >= tMin && tEnter <= tMax) dR = tEnter;
        }
      }

      if (dL < dR) {
        if (dR < Infinity) stack[sp++] = right;
        if (dL < Infinity) stack[sp++] = left;
      } else {
        if (dL < Infinity) stack[sp++] = left;
        if (dR < Infinity) stack[sp++] = right;
      }
    }
  }
  return false;
}

function measureHemisphereOcclusion(
  bvh: TriBvh,
  px: number,
  py: number,
  pz: number,
  nx: number,
  ny: number,
  nz: number,
  ux: number,
  uy: number,
  uz: number,
  vx: number,
  vy: number,
  vz: number,
  skipTri: number,
  tMax: number,
): number {
  const ox = px + nx * 0.12;
  const oy = py + ny * 0.12;
  const oz = pz + nz * 0.12;
  let hits = 0;
  let misses = 0;
  for (let r = 0; r < HEMI_RAY_COUNT; r++) {
    const wu = HEMI_WU[r];
    const wv = HEMI_WV[r];
    const wn = HEMI_WN[r];
    const dx = ux * wu + vx * wv + nx * wn;
    const dy = uy * wu + vy * wv + ny * wn;
    const dz = uz * wu + vz * wv + nz * wn;
    if (rayHitsAnyTri(bvh, ox, oy, oz, dx, dy, dz, skipTri, 0.08, tMax)) {
      hits++;
    } else {
      misses++;
      if (misses >= MAX_MISSES_BEFORE_ABORT) return 0;
    }
  }
  return hits / HEMI_RAY_COUNT;
}

/**
 * Computes per-vertex concave-cavity ambient occlusion (0..255) for a compiled LDraw mesh.
 * Smoothly averages occlusion across vertices sharing a position and similar normal so
 * triangulated curved shells (like hollow cylinder walls) shade seamlessly while sharp
 * rim creases remain crisp.
 */
export function computeMeshCavityOcclusion(
  tris: Float32Array,
  norms: Float32Array,
  triCols: Int32Array | null,
  min: [number, number, number],
  max: [number, number, number],
): Uint8Array | undefined {
  const triCount = (tris.length / 9) | 0;
  if (triCount < 8 || triCount > MAX_TRIS_FOR_CAVITY_AO) return undefined;

  const diag = Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
  if (diag < 2) return undefined;
  const tMax = diag * 1.05;

  const bvh = buildTriBvh(tris);
  if (!bvh) return undefined;

  const vertCount = triCount * 3;
  const rawAo = new Float32Array(vertCount);
  let anyOccluded = false;

  for (let t = 0; t < triCount; t++) {
    if (triCols && triCols[t] === STUD_SIDE_COLOR_FLAG) continue;
    const i = t * 9;
    const ax = tris[i], ay = tris[i + 1], az = tris[i + 2];
    const bx = tris[i + 3], by = tris[i + 4], bz = tris[i + 5];
    const cx = tris[i + 6], cy = tris[i + 7], cz = tris[i + 8];

    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
    let fnx = e1y * e2z - e1z * e2y;
    let fny = e1z * e2x - e1x * e2z;
    let fnz = e1x * e2y - e1y * e2x;
    const fl = Math.hypot(fnx, fny, fnz);
    if (fl < 1e-6) continue;
    fnx /= fl; fny /= fl; fnz /= fl;

    // Tangent basis perpendicular to face normal
    let ux: number, uy: number, uz: number;
    if (Math.abs(fny) < 0.9) {
      ux = fnz; uy = 0; uz = -fnx;
    } else {
      ux = 0; uy = -fnz; uz = fny;
    }
    const ul = Math.hypot(ux, uy, uz) || 1;
    ux /= ul; uy /= ul; uz /= ul;
    const vx = fny * uz - fnz * uy;
    const vy = fnz * ux - fnx * uz;
    const vz = fnx * uy - fny * ux;

    // Tessellated triangles (<= 12 LDU edge: curved shells, minifigure limbs, hinge teeth)
    // sample once at the centroid (3x fewer rays, strictly interior). Large flat faces
    // (> 12 LDU edge, e.g. brick/plate top decks underneath studs) sample per-corner inset
    // so studs sitting over the centroid don't shadow exterior corners.
    const e3x = cx - bx, e3y = cy - by, e3z = cz - bz;
    const maxEdge2 = Math.max(
      e1x * e1x + e1y * e1y + e1z * e1z,
      e2x * e2x + e2y * e2y + e2z * e2z,
      e3x * e3x + e3y * e3y + e3z * e3z,
    );
    const midX = (ax + bx + cx) * (1 / 3);
    const midY = (ay + by + cy) * (1 / 3);
    const midZ = (az + bz + cz) * (1 / 3);
    const vBase = t * 3;

    if (maxEdge2 <= 144) {
      const occPos = measureHemisphereOcclusion(
        bvh, midX, midY, midZ, fnx, fny, fnz, ux, uy, uz, vx, vy, vz, t, tMax,
      );
      if (occPos <= OCC_THRESHOLD) continue;

      const occNeg = measureHemisphereOcclusion(
        bvh, midX, midY, midZ, -fnx, -fny, -fnz, ux, uy, uz, -vx, -vy, -vz, t, tMax,
      );
      if (occNeg <= OCC_THRESHOLD) continue;

      const occ = occPos < occNeg ? occPos : occNeg;
      const normAo = Math.min(1, (occ - OCC_THRESHOLD) / (OCC_FULL - OCC_THRESHOLD));
      rawAo[vBase] = normAo;
      rawAo[vBase + 1] = normAo;
      rawAo[vBase + 2] = normAo;
      if (normAo > 0.02) anyOccluded = true;
    } else {
      for (let k = 0; k < 3; k++) {
        const px0 = k === 0 ? ax : k === 1 ? bx : cx;
        const py0 = k === 0 ? ay : k === 1 ? by : cy;
        const pz0 = k === 0 ? az : k === 1 ? bz : cz;
        const toCx = midX - px0;
        const toCy = midY - py0;
        const toCz = midZ - pz0;
        const toCLen = Math.hypot(toCx, toCy, toCz);
        const inset = toCLen > 1e-5 ? Math.min(0.65, toCLen * 0.28) / toCLen : 0;
        const sx = px0 + toCx * inset;
        const sy = py0 + toCy * inset;
        const sz = pz0 + toCz * inset;

        const occPos = measureHemisphereOcclusion(
          bvh, sx, sy, sz, fnx, fny, fnz, ux, uy, uz, vx, vy, vz, t, tMax,
        );
        if (occPos <= OCC_THRESHOLD) continue;

        const occNeg = measureHemisphereOcclusion(
          bvh, sx, sy, sz, -fnx, -fny, -fnz, ux, uy, uz, -vx, -vy, -vz, t, tMax,
        );
        if (occNeg <= OCC_THRESHOLD) continue;

        const occ = occPos < occNeg ? occPos : occNeg;
        const normAo = Math.min(1, (occ - OCC_THRESHOLD) / (OCC_FULL - OCC_THRESHOLD));
        rawAo[vBase + k] = normAo;
        if (normAo > 0.02) anyOccluded = true;
      }
    }
  }

  if (!anyOccluded) return undefined;

  // Smooth cavity AO across shared vertices with aligned normals (no bleeding across sharp rim creases).
  const groupSum = new Map<string, number>();
  const groupCnt = new Map<string, number>();
  const vertKeys: string[] = new Array(vertCount);
  for (let v = 0; v < vertCount; v++) {
    const pi = v * 3;
    const qx = Math.round(tris[pi] * 20) + 0;
    const qy = Math.round(tris[pi + 1] * 20) + 0;
    const qz = Math.round(tris[pi + 2] * 20) + 0;
    // Quantize smooth normal (sign-invariant via canonical orientation so inverted/mixed winding matches)
    let nx = norms[pi], ny = norms[pi + 1], nz = norms[pi + 2];
    if (nx < -1e-3 || (Math.abs(nx) <= 1e-3 && (ny < -1e-3 || (Math.abs(ny) <= 1e-3 && nz < 0)))) {
      nx = -nx; ny = -ny; nz = -nz;
    }
    const qnx = Math.round(nx * 4) + 0;
    const qny = Math.round(ny * 4) + 0;
    const qnz = Math.round(nz * 4) + 0;
    const key = `${qx},${qy},${qz}|${qnx},${qny},${qnz}`;
    vertKeys[v] = key;
    groupSum.set(key, (groupSum.get(key) ?? 0) + rawAo[v]);
    groupCnt.set(key, (groupCnt.get(key) ?? 0) + 1);
  }

  const out = new Uint8Array(vertCount);
  let hasNonZero = false;
  for (let v = 0; v < vertCount; v++) {
    const key = vertKeys[v];
    const avg = (groupSum.get(key) ?? 0) / (groupCnt.get(key) ?? 1);
    const b = Math.round(Math.max(0, Math.min(1, avg)) * 255);
    out[v] = b;
    if (b > 0) hasNonZero = true;
  }
  return hasNonZero ? out : undefined;
}
