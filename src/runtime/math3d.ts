import { computePreviewResolutionScale } from '../engine/stepRenderResolution';

export type Vec3 = [number, number, number];
export type Mat3 = [
  number, number, number,
  number, number, number,
  number, number, number,
];

export const R_ID: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

export function mat3Mul(a: readonly number[], b: readonly number[]): Mat3 {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ];
}

export function m3v(m: readonly number[], x: number, y: number, z: number): Vec3 {
  return [
    m[0] * x + m[1] * y + m[2] * z,
    m[3] * x + m[4] * y + m[5] * z,
    m[6] * x + m[7] * y + m[8] * z,
  ];
}

export function xformPt(
  p: readonly number[],
  m: readonly number[],
  ox: number,
  oy: number,
  oz: number,
  hingeRad = 0,
): Vec3 {
  let x = p[0];
  let y = p[1];
  let z = p[2];
  if (hingeRad) {
    const c = Math.cos(hingeRad);
    const s = Math.sin(hingeRad);
    const ny = y * c - z * s;
    const nz = y * s + z * c;
    y = ny;
    z = nz;
  }
  return [
    m[0] * x + m[1] * y + m[2] * z + ox,
    m[3] * x + m[4] * y + m[5] * z + oy,
    m[6] * x + m[7] * y + m[8] * z + oz,
  ];
}

export function xformNorm(n: readonly number[], m: readonly number[], hingeRad = 0): Vec3 {
  let x = n[0];
  let y = n[1];
  let z = n[2];
  if (hingeRad) {
    const c = Math.cos(hingeRad);
    const s = Math.sin(hingeRad);
    const ny = y * c - z * s;
    const nz = y * s + z * c;
    y = ny;
    z = nz;
  }
  // Inverse-transpose (cofactor) of 3x3 matrix m handles reflections & non-uniform scaling accurately
  const c00 = m[4] * m[8] - m[5] * m[7];
  const c01 = -(m[3] * m[8] - m[5] * m[6]);
  const c02 = m[3] * m[7] - m[4] * m[6];
  const c10 = -(m[1] * m[8] - m[2] * m[7]);
  const c11 = m[0] * m[8] - m[2] * m[6];
  const c12 = -(m[0] * m[7] - m[1] * m[6]);
  const c20 = m[1] * m[5] - m[2] * m[4];
  const c21 = -(m[0] * m[5] - m[2] * m[3]);
  const c22 = m[0] * m[4] - m[1] * m[3];
  const det = m[0] * c00 + m[1] * c01 + m[2] * c02;
  const sign = det < 0 ? -1 : 1;
  const rx = (c00 * x + c01 * y + c02 * z) * sign;
  const ry = (c10 * x + c11 * y + c12 * z) * sign;
  const rz = (c20 * x + c21 * y + c22 * z) * sign;
  const l = Math.hypot(rx, ry, rz) || 1;
  return [rx / l, ry / l, rz / l];
}

export function hexToRgb255(hex: string, fadeMix = 0): [number, number, number] {
  const n = parseInt((hex || '#999999').replace('#', ''), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return [
    Math.round(r * (1 - fadeMix) + 218 * fadeMix),
    Math.round(g * (1 - fadeMix) + 222 * fadeMix),
    Math.round(b * (1 - fadeMix) + 228 * fadeMix),
  ];
}

export function lookAtMat4(
  eye: readonly number[],
  target: readonly number[],
  up: readonly number[],
): Float32Array {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  const zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl;
  zy /= zl;
  zz /= zl;
  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  const xl = Math.hypot(xx, xy, xz) || 1;
  xx /= xl;
  xy /= xl;
  xz /= xl;
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;
  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ]);
}

export function orthoMat4(
  l: number,
  r: number,
  b: number,
  t: number,
  n: number,
  f: number,
): Float32Array {
  return new Float32Array([
    2 / (r - l), 0, 0, 0,
    0, 2 / (t - b), 0, 0,
    0, 0, -2 / (f - n), 0,
    -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1,
  ]);
}

export function mulMat4(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

export function projectWorldToNdc(pt: readonly number[], mvp: Float32Array): Vec3 {
  const x = mvp[0] * pt[0] + mvp[4] * pt[1] + mvp[8] * pt[2] + mvp[12];
  const y = mvp[1] * pt[0] + mvp[5] * pt[1] + mvp[9] * pt[2] + mvp[13];
  const z = mvp[2] * pt[0] + mvp[6] * pt[1] + mvp[10] * pt[2] + mvp[14];
  const w = mvp[3] * pt[0] + mvp[7] * pt[1] + mvp[11] * pt[2] + mvp[15] || 1;
  return [x / w, y / w, z / w];
}

/** Compact growable Float32 buffer (eliminates large JS array spikes on iOS). */
export class FloatBuf {
  d: Float32Array;
  len: number;

  constructor(cap = 4096) {
    this.d = new Float32Array(cap);
    this.len = 0;
  }

  ensure(n: number): void {
    if (this.len + n <= this.d.length) return;
    let nc = Math.max(16, this.d.length * 2);
    while (nc < this.len + n) nc *= 2;
    const nd = new Float32Array(nc);
    nd.set(this.d.subarray(0, this.len));
    this.d = nd;
  }

  push3(a: number, b: number, c: number): void {
    this.ensure(3);
    const i = this.len;
    this.d[i] = a;
    this.d[i + 1] = b;
    this.d[i + 2] = c;
    this.len = i + 3;
  }

  push6(a0: number, a1: number, b0: number, b1: number, c0: number, c1: number): void {
    this.ensure(6);
    const i = this.len;
    const d = this.d;
    d[i] = a0;
    d[i + 1] = a1;
    d[i + 2] = b0;
    d[i + 3] = b1;
    d[i + 4] = c0;
    d[i + 5] = c1;
    this.len = i + 6;
  }

  push9(
    a0: number, a1: number, a2: number,
    b0: number, b1: number, b2: number,
    c0: number, c1: number, c2: number,
  ): void {
    this.ensure(9);
    const i = this.len;
    const d = this.d;
    d[i] = a0;
    d[i + 1] = a1;
    d[i + 2] = a2;
    d[i + 3] = b0;
    d[i + 4] = b1;
    d[i + 5] = b2;
    d[i + 6] = c0;
    d[i + 7] = c1;
    d[i + 8] = c2;
    this.len = i + 9;
  }

  slice(): Float32Array {
    return this.d.subarray(0, this.len);
  }

  release(): void {
    this.d = EMPTY_FLOAT32;
    this.len = 0;
  }
}

const EMPTY_FLOAT32 = new Float32Array(0);
const EMPTY_UINT8 = new Uint8Array(0);

/** Compact growable Uint8 buffer. */
export class ByteBuf {
  d: Uint8Array;
  len: number;

  constructor(cap = 4096) {
    this.d = new Uint8Array(cap);
    this.len = 0;
  }

  ensure(n: number): void {
    if (this.len + n <= this.d.length) return;
    let nc = Math.max(16, this.d.length * 2);
    while (nc < this.len + n) nc *= 2;
    const nd = new Uint8Array(nc);
    nd.set(this.d.subarray(0, this.len));
    this.d = nd;
  }

  push4(r: number, g: number, b: number, a: number): void {
    this.ensure(4);
    const i = this.len;
    this.d[i] = r;
    this.d[i + 1] = g;
    this.d[i + 2] = b;
    this.d[i + 3] = a;
    this.len = i + 4;
  }

  push12(r: number, g: number, b: number, a: number): void {
    this.ensure(12);
    const i = this.len;
    const d = this.d;
    d[i] = r;
    d[i + 1] = g;
    d[i + 2] = b;
    d[i + 3] = a;
    d[i + 4] = r;
    d[i + 5] = g;
    d[i + 6] = b;
    d[i + 7] = a;
    d[i + 8] = r;
    d[i + 9] = g;
    d[i + 10] = b;
    d[i + 11] = a;
    this.len = i + 12;
  }

  slice(): Uint8Array {
    return this.d.subarray(0, this.len);
  }

  release(): void {
    this.d = EMPTY_UINT8;
    this.len = 0;
  }
}

export function getPreviewResolutionScale(): number {
  const dpr = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
  return computePreviewResolutionScale(dpr, 1);
}

export interface PreviewLightDirs {
  key: Vec3;
  fill: Vec3;
  rim: Vec3;
}

export function computePreviewLightDirs(
  right: readonly number[],
  up: readonly number[],
  forward: readonly number[],
): PreviewLightDirs {
  const combine = (wr: number, wu: number, wf: number): Vec3 => {
    const x = right[0] * wr + up[0] * wu + forward[0] * wf;
    const y = right[1] * wr + up[1] * wu + forward[1] * wf;
    const z = right[2] * wr + up[2] * wu + forward[2] * wf;
    const len = Math.hypot(x, y, z) || 1;
    return [x / len, y / len, z / len];
  };
  return {
    // Primary warm studio key light (upper-front-right relative to camera)
    key: combine(0.64, 0.64, 0.42),
    // Secondary cool-neutral studio fill light (opposing front-left & slightly lower relative to camera)
    fill: combine(-0.74, 0.16, 0.66),
    // Back-rim catchlight strip (upper-back-left relative to camera)
    rim: combine(-0.30, 0.64, -0.70),
  };
}
