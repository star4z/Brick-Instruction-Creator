/**
 * LEGO-authentic Automatic Placement Arrows & Offsets Engine.
 *
 * Official LEGO instructions do not outline/highlight every newly added piece.
 * Instead, they offset newly added pieces along their physical insertion axis
 * with crisp red placement arrow(s) whenever:
 *   1. It is the first step of a build sequence (with 2+ parts), showing how
 *      the initial parts connect together onto the base piece.
 *   2. On subsequent steps, an added piece could be hard to notice because it
 *      is laterally inserted (sideways pin/axle/beam/SNOT), partially occluded
 *      from the step's camera angle, camouflaged against a same/similar-color
 *      touching neighbor, or small relative to the existing assembly.
 *
 * All rules are purely physical/geometric/perceptual with zero model-specific
 * heuristics.
 */

import { cameraBasis } from './minifigCamera';

export interface PlacementAABB {
  min: [number, number, number];
  max: [number, number, number];
  center: [number, number, number];
}

export interface AutoPartOffset {
  x: number;
  y: number;
  z: number;
  tilt: number;
  arrow: boolean;
  /** Optional world-space landing point along the insertion axis (e.g. tip of a coaxial axle) so the arrowhead never clips inside an obstacle. */
  arrowTo?: [number, number, number];
  /** Optional contact-overlap box (matching the lifted part's thickness along the offset axis, clipped perpendicularly to the actual attaching stud/contact overlap). */
  arrowBox?: PlacementAABB;
  /** Optional through-hole alignment guide endpoint extending cleanly through the destination hole/beam. */
  throughGuideTo?: [number, number, number];
  /** Optional extra explicit arrow segments (e.g. coaxial Technic pin/axle-to-hole alignment arrows alongside stud arrows). */
  extraArrows?: PlacementArrowSegment[];
  /** When true, skip default box-derived stud arrows and render only `extraArrows` (e.g. pure pin-in-hole attachment with zero stud clutch). */
  suppressPrimaryArrow?: boolean;
  /** Optional perceptual contrast-adapted arrow hex color (e.g. green on red bricks). */
  arrowColorOverride?: string;
  /** True when this offset was triggered solely by same-color camouflage against touching earlier parts (can be skipped when earlier parts are faded). */
  colorCamouflageOnly?: boolean;
}

/** World-space external stud descriptor: [baseX, baseY, baseZ, dirX, dirY, dirZ] where dir is a unit outward stud normal. */
export type PlacementStud = readonly [number, number, number, number, number, number];

/** World-space clip / click-hinge-fork descriptor: [centerX, centerY, centerZ, gapDirX, gapDirY, gapDirZ] where gapDir points outward through the open clip mouth. */
export type PlacementClip = readonly [number, number, number, number, number, number];

export interface PlacementPartInput {
  id: string;
  box: PlacementAABB;
  rgb: [number, number, number];
  sku?: string;
  /** Optional world-space unit vector pointing from the part's underside (anti-studs) toward its top face (local +Y transformed by part.m). */
  localUp?: readonly [number, number, number];
  /** Optional world-space outward studs belonging to this part (from compiled .dat geometry). */
  studs?: ReadonlyArray<PlacementStud>;
  /** Optional world-space clip / click-hinge-fork descriptors belonging to this part (from compiled .dat geometry). */
  clips?: ReadonlyArray<PlacementClip>;
  /** Optional world-space unit vector pointing from narrow shaft toward wide head/ball/stop on asymmetric headed fasteners. */
  headedShaftDir?: readonly [number, number, number];
  /** Optional world-space tight convex sub-boxes for concave parts (e.g. L-brackets, arches, frames). */
  subBoxes?: ReadonlyArray<PlacementAABB>;
  /** Optional true when the part's top face (+Y) is smooth and studless (e.g. flat tiles), providing zero vertical stud clutch. */
  smoothTop?: boolean;
}

export interface PlacementStepInput {
  id: string;
  parts: PlacementPartInput[];
  camera: {
    az: number;
    el: number;
    side?: 'top' | 'bottom';
  };
  /** True for standalone minifigures, pose steps, section-attach steps, or steps with explicit structural offsets. */
  skip?: boolean;
}

export interface PlacementArrowSegment {
  from: [number, number, number];
  to: [number, number, number];
  /** True for a thin pass-through alignment guide line (no cone arrowhead, e.g. pin/beam through-hole guide). */
  isGuideLine?: boolean;
  /** True for razor-thin dual alignment projection lines on compact multi-contact brackets (matching 75192 p. 55 Step 76). */
  isPrecisionLine?: boolean;
  /** When true, render arrowheads at both `from` and `to` ends (e.g. bidirectional play-feature motion). */
  doubleHeaded?: boolean;
  /** Optional uniform scale multiplier for shaft/head thickness & length (default 1.0). */
  widthScale?: number;
  /** Optional contrast-adapted hex color override for this segment. */
  color?: string;
  /** Internal tag distinguishing dedicated coaxial/socket extraSegments from primary stud arrows. */
  isExtraConnector?: boolean;
}

export const DEFAULT_ARROW_COLOR = '#dc2626';
export const CONTRAST_ARROW_GREEN = '#16a34a';
export const CONTRAST_ARROW_BLUE = '#2563eb';

const CONTACT_EPS = 6;
const STUD_HEIGHT_LDU = 4.0;
const SUPPORT_GAP_MAX = 1.5;
const COLOR_NEIGHBOR_EPS = CONTACT_EPS;
const TOUCH_COLOR_EPS = 4;
const SAME_COLOR_DIST_THRESHOLD = 42;
const ARROW_CONTRAST_DIST_THRESHOLD = 75;
const MAX_FIRST_STEP_OFFSETS = 2;
const MAX_FIRST_STEP_LATERAL_OFFSETS = 3;
const MAX_SUBSEQUENT_STEP_OFFSETS = 2;
const MAX_SUBSEQUENT_STEP_LATERAL_OFFSETS = 4;

type Vec3 = [number, number, number];

function boxSize(b: PlacementAABB): Vec3 {
  return [
    Math.max(0.5, b.max[0] - b.min[0]),
    Math.max(0.5, b.max[1] - b.min[1]),
    Math.max(0.5, b.max[2] - b.min[2]),
  ];
}

function boxVolume(b: PlacementAABB): number {
  const s = boxSize(b);
  return s[0] * s[1] * s[2];
}

function boxDiag(b: PlacementAABB): number {
  const s = boxSize(b);
  return Math.hypot(s[0], s[1], s[2]);
}

function shiftBox(b: PlacementAABB, dx: number, dy: number, dz: number): PlacementAABB {
  return {
    min: [b.min[0] + dx, b.min[1] + dy, b.min[2] + dz],
    max: [b.max[0] + dx, b.max[1] + dy, b.max[2] + dz],
    center: [b.center[0] + dx, b.center[1] + dy, b.center[2] + dz],
  };
}

function expandBounds(acc: PlacementAABB | null, b: PlacementAABB): PlacementAABB {
  if (!acc) {
    return {
      min: [b.min[0], b.min[1], b.min[2]],
      max: [b.max[0], b.max[1], b.max[2]],
      center: [b.center[0], b.center[1], b.center[2]],
    };
  }
  const min: Vec3 = [
    Math.min(acc.min[0], b.min[0]),
    Math.min(acc.min[1], b.min[1]),
    Math.min(acc.min[2], b.min[2]),
  ];
  const max: Vec3 = [
    Math.max(acc.max[0], b.max[0]),
    Math.max(acc.max[1], b.max[1]),
    Math.max(acc.max[2], b.max[2]),
  ];
  return {
    min,
    max,
    center: [(min[0] + max[0]) * 0.5, (min[1] + max[1]) * 0.5, (min[2] + max[2]) * 0.5],
  };
}

function overlap1D(aMin: number, aMax: number, bMin: number, bMax: number): number {
  return Math.min(aMax, bMax) - Math.max(aMin, bMin);
}

function boxesIntersectStrict(a: PlacementAABB, b: PlacementAABB, margin = 1.5): boolean {
  return (
    a.min[0] < b.max[0] - margin &&
    a.max[0] > b.min[0] + margin &&
    a.min[1] < b.max[1] - margin &&
    a.max[1] > b.min[1] + margin &&
    a.min[2] < b.max[2] - margin &&
    a.max[2] > b.min[2] + margin
  );
}

function boxesWithinMargin(a: PlacementAABB, b: PlacementAABB, margin: number): boolean {
  return (
    a.min[0] <= b.max[0] + margin &&
    a.max[0] >= b.min[0] - margin &&
    a.min[1] <= b.max[1] + margin &&
    a.max[1] >= b.min[1] - margin &&
    a.min[2] <= b.max[2] + margin &&
    a.max[2] >= b.min[2] - margin
  );
}

/**
 * Redmean perceptual RGB distance (0..~765, normalized to 0..255 scale).
 * Same LEGO color = 0; very close shades (e.g. LBG vs Light Gray) ~20–35;
 * contrasting colors (tan vs light blue, red vs gray) > 85.
 */
export function perceptualRgbDistance(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
): number {
  const rMean = (a[0] + b[0]) * 0.5;
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  const weighted =
    (2 + rMean / 256) * dr * dr +
    4 * dg * dg +
    (2 + (255 - rMean) / 256) * db * db;
  return Math.sqrt(weighted / 9);
}

/** Orthographic ray-AABB intersection distance t > 0 (returns null if no hit). */
function rayIntersectsBox(origin: Vec3, dir: Vec3, box: PlacementAABB, eps = 0.5): number | null {
  let tMin = -Infinity;
  let tMax = Infinity;
  for (let k = 0; k < 3; k++) {
    const o = origin[k];
    const d = dir[k];
    const bMin = box.min[k] + eps;
    const bMax = box.max[k] - eps;
    if (bMin >= bMax) return null;
    if (Math.abs(d) < 1e-7) {
      if (o < bMin || o > bMax) return null;
    } else {
      let t1 = (bMin - o) / d;
      let t2 = (bMax - o) / d;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      if (t1 > tMin) tMin = t1;
      if (t2 < tMax) tMax = t2;
      if (tMin > tMax) return null;
    }
  }
  return tMax > 2 ? (tMin > 2 ? tMin : tMax) : null;
}

/**
 * Estimates what fraction of `box` is occluded by `occluders` along the
 * orthographic camera view ray `(az, el)` (0 = fully clear, 1 = fully hidden).
 */
function estimateCameraOcclusion(
  box: PlacementAABB,
  occluders: ReadonlyArray<PlacementPartInput>,
  azDeg: number,
  elDeg: number,
): number {
  if (occluders.length === 0) return 0;
  const az = (azDeg * Math.PI) / 180;
  const el = (elDeg * Math.PI) / 180;
  const viewDir: Vec3 = [
    Math.sin(az) * Math.cos(el),
    Math.sin(el),
    Math.cos(az) * Math.cos(el),
  ];

  // Sample center + 6 inset face-centers (7 rays total — fast and accurate)
  const s = boxSize(box);
  const c = box.center;
  const ix = Math.min(s[0] * 0.32, Math.max(0.5, s[0] * 0.5 - 2));
  const iy = Math.min(s[1] * 0.32, Math.max(0.5, s[1] * 0.5 - 1.5));
  const iz = Math.min(s[2] * 0.32, Math.max(0.5, s[2] * 0.5 - 2));
  const samples: Vec3[] = [
    c,
    [c[0] + ix, c[1], c[2]],
    [c[0] - ix, c[1], c[2]],
    [c[0], c[1] + iy, c[2]],
    [c[0], c[1] - iy, c[2]],
    [c[0], c[1], c[2] + iz],
    [c[0], c[1], c[2] - iz],
  ];

  let hits = 0;
  for (const pt of samples) {
    let blocked = false;
    for (let i = 0; i < occluders.length; i++) {
      const occBox = occluders[i].box;
      if (viewDir[1] > 0.05 && occBox.max[1] <= box.min[1] + CONTACT_EPS) continue;
      if (viewDir[1] < -0.05 && occBox.min[1] >= box.max[1] - CONTACT_EPS) continue;
      if (rayIntersectsBox(pt, viewDir, occBox) !== null) {
        blocked = true;
        break;
      }
    }
    if (blocked) hits++;
  }
  return hits / samples.length;
}

/**
 * Estimates what fraction of `targetBox` is occluded by a single `occluderBox`
 * along orthographic `viewDir` (0 = fully clear, 1 = fully hidden).
 * Uses a uniform 3×3×3 inset grid (27 rays) so elongated plates/beams are
 * sampled evenly across their full length rather than clustered at the center.
 */
function estimateBoxOcclusionBySingle(
  targetBox: PlacementAABB,
  occluderBox: PlacementAABB,
  viewDir: Vec3,
): number {
  const sx = targetBox.max[0] - targetBox.min[0];
  const sy = targetBox.max[1] - targetBox.min[1];
  const sz = targetBox.max[2] - targetBox.min[2];
  const fracs = [0.18, 0.5, 0.82] as const;
  let hits = 0;
  for (let ix = 0; ix < 3; ix++) {
    const x = targetBox.min[0] + sx * fracs[ix];
    for (let iy = 0; iy < 3; iy++) {
      const y = targetBox.min[1] + sy * fracs[iy];
      for (let iz = 0; iz < 3; iz++) {
        const z = targetBox.min[2] + sz * fracs[iz];
        if (rayIntersectsBox([x, y, z], viewDir, occluderBox) !== null) {
          hits++;
        }
      }
    }
  }
  return hits / 27;
}

interface ContactSummary {
  supportedFromBelow: boolean;
  supportedFromAbove: boolean;
  /** True when the piece passes vertically through a hole or sleeves coaxially around a vertical rod/axle. */
  verticalCoaxial: boolean;
  /** True when a verticalCoaxial part is enclosed below the host top and only protrudes downward (cannot pull +Y through roof). */
  verticalCoaxialTopBlocked: boolean;
  /** True when a verticalCoaxial part is enclosed above the host bottom and only protrudes upward (cannot pull -Y through floor). */
  verticalCoaxialBotBlocked: boolean;
  /** True when the piece passes horizontally through a side hole (e.g. Technic pin/axle inside a Technic brick). */
  horizontalCoaxial: boolean;
  /** True when `horizontalCoaxial` came from wrapping around an already-placed slender horizontal pin/rod/axle. */
  horizontalCoaxialFromRod?: boolean;
  /** Primary world horizontal insertion axis (0 = X, 2 = Z) when `horizontalCoaxial` is true. */
  horizontalCoaxialAxis: 0 | 2 | null;
  /** Exact reference part IDs that genuinely form a coaxial through-hole/shaft pair with this part. */
  coaxialHostIds: Set<string>;
  lateralCount: number;
  /** Outward lateral normal from contacting reference parts toward this part. */
  lateralNormal: Vec3 | null;
  /** Physical pull-off unit direction dictated by engaged studs (or SNOT/inverted localUp stud-face contact). */
  studPullDir: Vec3 | null;
  /** Physical pull-off unit direction dictated by engaged clips / click-hinge forks (so clips insert towards their open gap, never sideways). */
  clipPullDir: Vec3 | null;
  /** Reference part IDs engaging `part` via clips along `clipPullDir` (exempt from swept-cavity exit false collision). */
  clipHostIds: Set<string>;
  /** World-space base coordinates of engaged studs along `studPullDir` (empty when inferred without compiled studs). */
  engagedStudPoints: Vec3[];
  /** World-space target tip coordinates of engaged studs (stud top center for ref studs; receiving face for part's own studs). */
  engagedStudTips: Vec3[];
  touchingRefs: PlacementPartInput[];
  /** Directly touching refs (within 4 LDU with real contact area) used for color-camouflage checks. */
  colorTouchingRefs: PlacementPartInput[];
}

function snapCardinalOrUnit(dx: number, dy: number, dz: number): Vec3 {
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-6) return [0, 1, 0];
  const ux = dx / len;
  const uy = dy / len;
  const uz = dz / len;
  const ax = Math.abs(ux);
  const ay = Math.abs(uy);
  const az = Math.abs(uz);
  if (ax >= ay && ax >= az) {
    if (ax >= 0.94) return [ux >= 0 ? 1 : -1, 0, 0];
  } else if (ay >= ax && ay >= az) {
    if (ay >= 0.94) return [0, uy >= 0 ? 1 : -1, 0];
  } else if (az >= 0.94) {
    return [0, 0, uz >= 0 ? 1 : -1];
  }
  return [ux, uy, uz];
}

/**
 * Returns true when an external stud `[bx, by, bz, nx, ny, nz]` (base at `(bx,by,bz)`,
 * extending 4 LDU along unit outward normal `n`) physically engages `targetBox` through
 * `targetBox`'s entry face facing `-n`.
 */
function isStudEngagingBox(stud: PlacementStud, targetBox: PlacementAABB): boolean {
  const bx = stud[0], by = stud[1], bz = stud[2];
  const nx = stud[3], ny = stud[4], nz = stud[5];
  const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
  const maxComp = Math.max(ax, ay, az);

  if (maxComp >= 0.94) {
    const axis = ax >= ay && ax >= az ? 0 : (ay >= az ? 1 : 2);
    const sign = stud[3 + axis] >= 0 ? 1 : -1;
    const perpA = (axis + 1) % 3;
    const perpB = (axis + 2) % 3;
    // Stud center must sit strictly inside targetBox on both perpendicular axes (rejects grazing neighbor studs)
    if (stud[perpA] < targetBox.min[perpA] + 2 || stud[perpA] > targetBox.max[perpA] - 2) return false;
    if (stud[perpB] < targetBox.min[perpB] + 2 || stud[perpB] > targetBox.max[perpB] - 2) return false;
    const entryFace = sign > 0 ? targetBox.min[axis] : targetBox.max[axis];
    const exitFace = sign > 0 ? targetBox.max[axis] : targetBox.min[axis];
    const basePos = stud[axis];
    const faceDelta = (basePos - entryFace) * sign;
    const penetration = (exitFace - basePos) * sign;
    return faceDelta >= -2.5 && faceDelta <= 6.0 && penetration >= 3.5;
  }

  // General angled (non-cardinal SNOT) stud engagement test
  const inside = (x: number, y: number, z: number, pad: number): boolean =>
    x >= targetBox.min[0] - pad && x <= targetBox.max[0] + pad &&
    y >= targetBox.min[1] - pad && y <= targetBox.max[1] + pad &&
    z >= targetBox.min[2] - pad && z <= targetBox.max[2] + pad;
  const midIn = inside(bx + nx * 2, by + ny * 2, bz + nz * 2, 0.5);
  const tipIn = inside(bx + nx * 3.8, by + ny * 3.8, bz + nz * 3.8, 0.5);
  const centerAhead =
    (targetBox.center[0] - bx) * nx +
    (targetBox.center[1] - by) * ny +
    (targetBox.center[2] - bz) * nz;
  return midIn && tipIn && centerAhead >= 2.0;
}

/**
 * Concave-aware stud engagement test: when a target part has convex `subBoxes`
 * (e.g. an L-shaped bracket whose vertical skirt drops far below its horizontal
 * top flange), tests each convex sub-box so studs engaging the horizontal flange
 * are never missed by the outer AABB's dropped entry face.
 */
function isStudEngagingPart(stud: PlacementStud, target: PlacementPartInput): boolean {
  if (target.subBoxes && target.subBoxes.length > 0) {
    for (let i = 0; i < target.subBoxes.length; i++) {
      if (isStudEngagingBox(stud, target.subBoxes[i])) return true;
    }
    return false;
  }
  return isStudEngagingBox(stud, target.box);
}

interface EngagedStudSummary {
  pullDir: Vec3;
  count: number;
  studPoints: Vec3[];
  studTips: Vec3[];
}

function findEngagedStuds(
  part: PlacementPartInput,
  touchingRefs: ReadonlyArray<PlacementPartInput>,
): EngagedStudSummary | null {
  if (touchingRefs.length === 0) return null;

  type Bucket = {
    dir: Vec3;
    weight: number;
    count: number;
    points: Vec3[];
    tips: Vec3[];
    alignBonus: number;
  };
  const buckets = new Map<string, Bucket>();

  const addVote = (rawDir: Vec3, weight: number, point: Vec3, tip: Vec3, alignBonus: number) => {
    const dir = snapCardinalOrUnit(rawDir[0], rawDir[1], rawDir[2]);
    const key = `${Math.round(dir[0] * 20)},${Math.round(dir[1] * 20)},${Math.round(dir[2] * 20)}`;
    let b = buckets.get(key);
    if (!b) {
      b = { dir, weight: 0, count: 0, points: [], tips: [], alignBonus: 0 };
      buckets.set(key, b);
    }
    b.weight += weight;
    b.count += 1;
    b.alignBonus = Math.max(b.alignBonus, alignBonus);
    b.points.push(point);
    b.tips.push(tip);
  };

  // 1. Existing ref studs engaging `part` (pulling `part` off moves in +studNormal)
  for (let i = 0; i < touchingRefs.length; i++) {
    const ref = touchingRefs[i];
    if (!ref.studs || ref.studs.length === 0) continue;
    for (let j = 0; j < ref.studs.length; j++) {
      const st = ref.studs[j];
      if (!isStudEngagingPart(st, part)) continue;
      let weight = 1.0;
      let alignBonus = 0;
      if (part.localUp) {
        const align = st[3] * part.localUp[0] + st[4] * part.localUp[1] + st[5] * part.localUp[2];
        if (align <= -0.7) continue;
        if (align >= 0.7) {
          weight = 2.0;
          alignBonus = 1;
        } else {
          weight = 0.75;
        }
      }
      const basePt: Vec3 = [st[0], st[1], st[2]];
      const tipPt: Vec3 = [
        st[0] + st[3] * STUD_HEIGHT_LDU,
        st[1] + st[4] * STUD_HEIGHT_LDU,
        st[2] + st[5] * STUD_HEIGHT_LDU,
      ];
      addVote([st[3], st[4], st[5]], weight, basePt, tipPt, alignBonus);
    }
  }

  // 2. `part`'s own studs engaging an existing ref (pulling `part` off moves in -studNormal)
  if (part.studs && part.studs.length > 0) {
    for (let j = 0; j < part.studs.length; j++) {
      const st = part.studs[j];
      for (let i = 0; i < touchingRefs.length; i++) {
        const ref = touchingRefs[i];
        if (!isStudEngagingPart(st, ref)) continue;
        let weight = 1.0;
        let alignBonus = 0;
        if (ref.localUp) {
          const align = st[3] * ref.localUp[0] + st[4] * ref.localUp[1] + st[5] * ref.localUp[2];
          if (align <= -0.7) continue;
          if (align >= 0.7) {
            weight = 2.0;
            alignBonus = 1;
          } else {
            weight = 0.75;
          }
        }
        const basePt: Vec3 = [st[0], st[1], st[2]];
        addVote([-st[3], -st[4], -st[5]], weight, basePt, basePt, alignBonus);
        break;
      }
    }
  }

  let best: Bucket | null = null;
  for (const b of buckets.values()) {
    if (
      !best ||
      b.weight > best.weight + 1e-6 ||
      (Math.abs(b.weight - best.weight) <= 1e-6 &&
        (b.alignBonus > best.alignBonus || (b.alignBonus === best.alignBonus && b.count > best.count)))
    ) {
      best = b;
    }
  }
  if (!best) return null;
  return {
    pullDir: best.dir,
    count: best.count,
    studPoints: best.points,
    studTips: best.tips,
  };
}

const CLIP_ENGAGE_MARGIN = 4.5;

function isClipEngagingBox(clip: PlacementClip, box: PlacementAABB): boolean {
  const cx = clip[0];
  const cy = clip[1];
  const cz = clip[2];
  return (
    cx >= box.min[0] - CLIP_ENGAGE_MARGIN &&
    cx <= box.max[0] + CLIP_ENGAGE_MARGIN &&
    cy >= box.min[1] - CLIP_ENGAGE_MARGIN &&
    cy <= box.max[1] + CLIP_ENGAGE_MARGIN &&
    cz >= box.min[2] - CLIP_ENGAGE_MARGIN &&
    cz <= box.max[2] + CLIP_ENGAGE_MARGIN
  );
}

function isClipEngagingPart(clip: PlacementClip, target: PlacementPartInput): boolean {
  if (!isClipEngagingBox(clip, target.box)) return false;
  if (target.subBoxes && target.subBoxes.length > 0) {
    for (let i = 0; i < target.subBoxes.length; i++) {
      if (isClipEngagingBox(clip, target.subBoxes[i])) return true;
    }
    return false;
  }
  return true;
}

/**
 * Resolves the physical pull-off direction for bar-clip and click-hinge-fork connections.
 *
 * Physically, clips must be snapped onto bars/fingers **towards the clip gap** (perpendicular
 * to the bar axis, through the open mouth of the C-clip/fork), never slid sideways onto the bar:
 * - When `part` carries the clip (with open-gap direction `G`) engaging an existing `ref`,
 *   `part` moves along `+G` during insertion, so its pull-off direction is `-G`.
 * - When an existing `ref` carries the clip (with open-gap direction `G`) gripping `part`,
 *   `part` enters through `ref`'s open mouth along `-G`, so its pull-off direction is `+G`.
 */
function findEngagedClips(
  part: PlacementPartInput,
  touchingRefs: ReadonlyArray<PlacementPartInput>,
): { pullDir: Vec3; hostIds: Set<string> } | null {
  if (touchingRefs.length === 0) return null;

  type Bucket = { dir: Vec3; count: number; hostIds: Set<string> };
  const buckets = new Map<string, Bucket>();
  const addVote = (rawDir: Vec3, hostId: string) => {
    const dir = snapCardinalOrUnit(rawDir[0], rawDir[1], rawDir[2]);
    const key = `${Math.round(dir[0] * 20)},${Math.round(dir[1] * 20)},${Math.round(dir[2] * 20)}`;
    let b = buckets.get(key);
    if (!b) {
      b = { dir, count: 0, hostIds: new Set<string>() };
      buckets.set(key, b);
    }
    b.count += 1;
    b.hostIds.add(hostId);
  };

  // 1. `part`'s own clips engaging an existing ref: insert towards clip gap (+G) => pull off along -G
  if (part.clips && part.clips.length > 0) {
    for (let j = 0; j < part.clips.length; j++) {
      const cl = part.clips[j];
      for (let i = 0; i < touchingRefs.length; i++) {
        if (isClipEngagingPart(cl, touchingRefs[i])) {
          addVote([-cl[3], -cl[4], -cl[5]], touchingRefs[i].id);
          break;
        }
      }
    }
  }

  // 2. Existing ref's clips gripping `part`: enter through ref's open gap (-G) => pull off along +G
  for (let i = 0; i < touchingRefs.length; i++) {
    const ref = touchingRefs[i];
    if (!ref.clips || ref.clips.length === 0) continue;
    for (let j = 0; j < ref.clips.length; j++) {
      const cl = ref.clips[j];
      if (isClipEngagingPart(cl, part)) {
        addVote([cl[3], cl[4], cl[5]], ref.id);
      }
    }
  }

  let best: Bucket | null = null;
  for (const b of buckets.values()) {
    if (!best || b.count > best.count) best = b;
  }
  return best ? { pullDir: best.dir, hostIds: best.hostIds } : null;
}

/**
 * Fallback stud-axis inference for sideways (SNOT) or inverted parts when explicit
 * compiled stud primitives aren't available: checks whether a contacting reference
 * sits directly against the part's underside (-localUp) or top (+localUp) face.
 */
function findLocalUpStudDir(
  part: PlacementPartInput,
  touchingRefs: ReadonlyArray<PlacementPartInput>,
): Vec3 | null {
  if (!part.localUp || touchingRefs.length === 0) return null;
  const u = snapCardinalOrUnit(part.localUp[0], part.localUp[1], part.localUp[2]);
  if (u[1] >= 0.7) return null;

  const ax = Math.abs(u[0]), ay = Math.abs(u[1]), az = Math.abs(u[2]);
  if (Math.max(ax, ay, az) < 0.94) return null;
  const axis = ax >= ay && ax >= az ? 0 : (ay >= az ? 1 : 2);
  const sign = u[axis] >= 0 ? 1 : -1;
  const perpA = (axis + 1) % 3;
  const perpB = (axis + 2) % 3;
  const b = part.box;

  let undersideContacts = 0;
  let topContacts = 0;

  for (let i = 0; i < touchingRefs.length; i++) {
    const rb = touchingRefs[i].box;
    const ovA = overlap1D(b.min[perpA], b.max[perpA], rb.min[perpA], rb.max[perpA]);
    const ovB = overlap1D(b.min[perpB], b.max[perpB], rb.min[perpB], rb.max[perpB]);
    if (ovA <= 2 || ovB <= 2) continue;
    // Ignore refs that symmetrically enclose `part` along `axis` (e.g. beam surrounding a shaft)
    if (rb.min[axis] < b.min[axis] - 2 && rb.max[axis] > b.max[axis] + 2) continue;

    if (sign > 0) {
      if (rb.max[axis] >= b.min[axis] - CONTACT_EPS && rb.max[axis] <= b.min[axis] + CONTACT_EPS && rb.min[axis] < b.min[axis] + 2) {
        undersideContacts++;
      } else if (rb.min[axis] <= b.max[axis] + CONTACT_EPS && rb.min[axis] >= b.max[axis] - CONTACT_EPS && rb.max[axis] > b.max[axis] - 2) {
        topContacts++;
      }
    } else {
      if (rb.min[axis] <= b.max[axis] + CONTACT_EPS && rb.min[axis] >= b.max[axis] - CONTACT_EPS && rb.max[axis] > b.max[axis] - 2) {
        undersideContacts++;
      } else if (rb.max[axis] >= b.min[axis] - CONTACT_EPS && rb.max[axis] <= b.min[axis] + CONTACT_EPS && rb.min[axis] < b.min[axis] + 2) {
        topContacts++;
      }
    }
  }

  if (undersideContacts > 0 && undersideContacts >= topContacts) return u;
  if (topContacts > 0) return [-u[0], -u[1], -u[2]];
  return null;
}

function analyzeContacts(
  part: PlacementPartInput,
  refs: ReadonlyArray<PlacementPartInput>,
): ContactSummary {
  const b = part.box;
  const s = boxSize(b);
  let supportedFromBelow = false;
  let supportedFromAbove = false;
  let verticalCoaxial = false;
  let verticalCoaxialTopBlocked = false;
  let verticalCoaxialBotBlocked = false;
  let horizontalCoaxial = false;
  let horizontalCoaxialFromRod = false;
  let horizontalCoaxialAxis: 0 | 2 | null = null;
  const coaxialHostIds = new Set<string>();
  let lateralCount = 0;
  let latX = 0;
  let latZ = 0;
  const touchingRefs: PlacementPartInput[] = [];
  const colorTouchingRefs: PlacementPartInput[] = [];

  for (let i = 0; i < refs.length; i++) {
    const ref = refs[i];
    if (ref.id === part.id) continue;
    const rb = ref.box;
    if (!boxesWithinMargin(b, rb, COLOR_NEIGHBOR_EPS)) continue;
    touchingRefs.push(ref);

    const rs = boxSize(rb);
    const ovX = overlap1D(b.min[0], b.max[0], rb.min[0], rb.max[0]);
    const ovY = overlap1D(b.min[1], b.max[1], rb.min[1], rb.max[1]);
    const ovZ = overlap1D(b.min[2], b.max[2], rb.min[2], rb.max[2]);

    if (boxesWithinMargin(b, rb, TOUCH_COLOR_EPS)) {
      const solidAxes = (ovX >= 4 ? 1 : 0) + (ovY >= 4 ? 1 : 0) + (ovZ >= 4 ? 1 : 0);
      if (solidAxes >= 2) {
        colorTouchingRefs.push(ref);
      }
    }

    // Resting on top of ref or attached underneath ref (concave-aware via subBoxes so
    // L-shaped brackets register vertical flange support instead of false lateral nesting).
    const partSubs = part.subBoxes && part.subBoxes.length > 0 ? part.subBoxes : [b];
    const refSubs = ref.subBoxes && ref.subBoxes.length > 0 ? ref.subBoxes : [rb];
    let hasSubBoxDeepVerticalOverlap = false;
    for (let ps = 0; ps < partSubs.length; ps++) {
      const pb = partSubs[ps];
      for (let rsIdx = 0; rsIdx < refSubs.length; rsIdx++) {
        const rsb = refSubs[rsIdx];
        const sovX = overlap1D(pb.min[0], pb.max[0], rsb.min[0], rsb.max[0]);
        const sovZ = overlap1D(pb.min[2], pb.max[2], rsb.min[2], rsb.max[2]);
        if (sovX <= 1.5 || sovZ <= 1.5) continue;
        const sovY = overlap1D(pb.min[1], pb.max[1], rsb.min[1], rsb.max[1]);
        if (sovY > STUD_HEIGHT_LDU + 2.0) {
          hasSubBoxDeepVerticalOverlap = true;
        }
        if (sovX <= 2 || sovZ <= 2) continue;
        if (pb.min[1] >= rsb.max[1] - CONTACT_EPS && pb.min[1] <= rsb.max[1] + SUPPORT_GAP_MAX) {
          supportedFromBelow = true;
        }
        if (rsb.min[1] >= pb.max[1] - CONTACT_EPS && rsb.min[1] <= pb.max[1] + SUPPORT_GAP_MAX) {
          supportedFromAbove = true;
        }
      }
    }

    // Coaxial / through-hole penetration (overlapping in all 3 axes):
    // Distinguish vertical through-hole/sleeve insertions (±Y) from horizontal pin/axle insertions (±X/±Z).
    const nestedXZ = ovX > 1.5 && ovZ > 1.5;
    const coaxialXZ =
      ovX >= Math.min(s[0], rs[0]) * 0.72 &&
      ovZ >= Math.min(s[2], rs[2]) * 0.72;
    if (ovY > 3 && nestedXZ) {
      // Any brick, beam, ring, bush, half-bush, gear, or wheel threaded around a slender
      // protruding horizontal pin/rod/axle (along X or Z) MUST slide horizontally along
      // that pin/axle axis — NEVER lifted vertically through the pin. Evaluate this BEFORE
      // `verticalCoaxial` so vertically-tall 1×1 Technic bricks (6541, 20×28×20) wrapped
      // around a horizontal pin are never misclassified as vertical shafts!
      let matchedHorizRod = false;
      for (const hAxis of [0, 2] as const) {
        const pB = hAxis === 0 ? 2 : 0;
        const ovArr = [ovX, ovY, ovZ];
        const coaxialCross =
          ovArr[1] >= Math.min(s[1], rs[1]) * 0.72 &&
          ovArr[pB] >= Math.min(s[pB], rs[pB]) * 0.72;
        const partWrapsRef = s[1] >= rs[1] + 1 && s[pB] >= rs[pB] + 1;
        const refInsidePart =
          rb.min[1] >= b.min[1] - 1.5 &&
          rb.max[1] <= b.max[1] + 1.5 &&
          rb.min[pB] >= b.min[pB] - 1.5 &&
          rb.max[pB] <= b.max[pB] + 1.5;
        const refCrossMax = Math.max(rs[1], rs[pB]);
        const refHorizRod =
          coaxialCross &&
          partWrapsRef &&
          refInsidePart &&
          refCrossMax <= 18.5 &&
          rs[hAxis] >= refCrossMax * 1.4 &&
          (rb.max[hAxis] > b.max[hAxis] + 2 || rb.min[hAxis] < b.min[hAxis] - 2);
        if (refHorizRod) {
          horizontalCoaxial = true;
          horizontalCoaxialFromRod = true;
          horizontalCoaxialAxis = hAxis;
          coaxialHostIds.add(ref.id);
          matchedHorizRod = true;
          break;
        }
      }
      if (matchedHorizRod) continue;

      // Genuine vertical coaxial penetrations (axles/pins through holes, bushes/plates
      // sleeved on vertical rods, or open-top/bottom hinge U-slots) always overlap strictly
      // deeper than a standard 4 LDU LEGO stud (`ovY > 6.0`) against an actual solid sub-box.
      // Guarding with `deepVerticalOverlap` prevents ordinary studded bricks, slopes, and plates
      // resting on wider plates (4 LDU stud overlap) or inside concave pockets from being
      // misclassified as coaxial through-hole insertions.
      const deepVerticalOverlap = ovY > STUD_HEIGHT_LDU + 2.0 && hasSubBoxDeepVerticalOverlap;
      const partVertElongated = s[1] >= Math.max(s[0], s[2]) * 1.1;
      const partSlenderInsert = Math.max(s[0], s[2]) <= 22;
      const partStraddlesRef =
        (b.min[0] < rb.min[0] - 1 && b.max[0] > rb.max[0] + 1) ||
        (b.min[2] < rb.min[2] - 1 && b.max[2] > rb.max[2] + 1);
      const partHorizElongated = Math.max(s[0], s[2]) >= s[1] * 1.15;
      const partProtrudesTop = b.max[1] > rb.max[1] + 2;
      const partProtrudesBot = b.min[1] < rb.min[1] - 2;
      const partProtrudesVert = partProtrudesTop || partProtrudesBot;
      const refHorizWider = Math.max(rs[0], rs[2]) >= Math.max(s[0], s[2]) * 1.3;
      const partWrapsRefXZ = s[0] >= rs[0] + 1 && s[2] >= rs[2] + 1;
      const refInsidePartXZ =
        rb.min[0] >= b.min[0] - 1.5 &&
        rb.max[0] <= b.max[0] + 1.5 &&
        rb.min[2] >= b.min[2] - 1.5 &&
        rb.max[2] <= b.max[2] + 1.5;
      // Any ring, bush, half-bush, round-hole tile, or plate threaded around a slender protruding
      // vertical rod MUST slide vertically along ±Y (never sideways through the rod).
      const refVertRod =
        partWrapsRefXZ &&
        refInsidePartXZ &&
        rs[1] >= Math.max(rs[0], rs[2]) * 1.8 &&
        (rb.max[1] > b.max[1] + 2 || rb.min[1] < b.min[1] - 2);
      const hangsOffOneSide =
        (b.min[0] < rb.min[0] - 2 && b.max[0] < rb.max[0] - 2) ||
        (b.max[0] > rb.max[0] + 2 && b.min[0] > rb.min[0] + 2) ||
        (b.min[2] < rb.min[2] - 2 && b.max[2] < rb.max[2] - 2) ||
        (b.max[2] > rb.max[2] + 2 && b.min[2] > rb.min[2] + 2);
      const isSideMountedBelowTop = hangsOffOneSide && b.max[1] <= rb.max[1] + 2;
      const nestedInsideRefY = b.min[1] >= rb.min[1] + 1.5 && b.max[1] <= rb.max[1] - 1.5;
      const wideHorizAxis: 0 | 2 = s[0] >= s[2] ? 0 : 2;
      const thinHorizAxis: 0 | 2 = wideHorizAxis === 0 ? 2 : 0;
      const wideHoriz = s[wideHorizAxis];
      const thinHoriz = s[thinHorizAxis];
      // A flat vertical slab/pane (e.g. window glass, door, shutter, lattice panel) is
      // thin along its face normal (`thinHoriz`) while tall (`s[1]`) and wide (`wideHoriz`),
      // and sits contained inside the host frame along `wideHorizAxis` (between the frame's
      // solid vertical posts) and vertically inside the frame's top/bottom rails (`nestedInsideRefY`).
      // Check this BEFORE `verticalCoaxial` so tall narrow panes (e.g. 1×2×3 glass or shutters)
      // insert perpendicularly to their face (`thinHorizAxis`), never vertically through the top rail
      // or sideways through the vertical posts.
      const panelOrFrameWide =
        wideHoriz >= thinHoriz * 1.4 ||
        rs[wideHorizAxis] >= rs[thinHorizAxis] * 1.4;
      const isFlatVerticalPanel =
        nestedInsideRefY &&
        ovY >= s[1] * 0.72 &&
        s[1] >= thinHoriz * 1.5 &&
        panelOrFrameWide &&
        b.min[wideHorizAxis] >= rb.min[wideHorizAxis] - 1.5 &&
        b.max[wideHorizAxis] <= rb.max[wideHorizAxis] + 1.5;
      if (isFlatVerticalPanel) {
        horizontalCoaxial = true;
        horizontalCoaxialAxis = thinHorizAxis;
        coaxialHostIds.add(ref.id);
        continue;
      }

      if (deepVerticalOverlap && coaxialXZ && !isSideMountedBelowTop && ((partVertElongated && (partProtrudesVert || refHorizWider)) || ((partSlenderInsert || partStraddlesRef) && partProtrudesVert && refHorizWider) || refVertRod)) {
        verticalCoaxial = true;
        if (!refVertRod) {
          if (partProtrudesBot && !partProtrudesTop && b.max[1] < rb.max[1] - 2) {
            verticalCoaxialTopBlocked = true;
          }
          if (partProtrudesTop && !partProtrudesBot && b.min[1] > rb.min[1] + 2) {
            verticalCoaxialBotBlocked = true;
          }
        }
        coaxialHostIds.add(ref.id);
        continue;
      }

      // Horizontal pin/axle embedded coaxially inside a Technic brick/beam side hole:
      // MUST be vertically contained inside the host's Y span (`nestedInsideRefY`),
      // so stacked horizontal plates overlapping by 4 LDU of top/bottom studs are NEVER
      // misclassified as horizontal insertions!
      if (nestedInsideRefY && (partHorizElongated || ovY >= s[1] * 0.72)) {
        horizontalCoaxial = true;
        horizontalCoaxialAxis = wideHorizAxis;
        coaxialHostIds.add(ref.id);
        continue;
      }

      // Open-top / open-bottom vertical interlocking snaps (e.g. Hinge Brick Top 3938/6134
      // snapping straight down into Hinge Brick Base 3937's open top U-slot):
      // the part sits coaxially inside the host's XZ footprint (matching the host's slot span,
      // never a small brick resting in a much wider concave tray) while its top rises to/above
      // the host's top rim, so it physically inserts vertically from above (+Y), never sideways!
      const matchesHostFootprintXZ = ovX >= rs[0] * 0.5 && ovZ >= rs[2] * 0.5;
      const isTopEntryInterlock =
        deepVerticalOverlap &&
        coaxialXZ &&
        matchesHostFootprintXZ &&
        !hangsOffOneSide &&
        b.max[1] >= rb.max[1] - 1.5 &&
        b.min[1] >= rb.min[1] + 2.0 &&
        (!part.localUp || part.localUp[1] >= 0.7);
      if (isTopEntryInterlock) {
        supportedFromBelow = true;
        verticalCoaxial = true;
        verticalCoaxialBotBlocked = true;
        coaxialHostIds.add(ref.id);
        continue;
      }
      const isBottomEntryInterlock =
        deepVerticalOverlap &&
        coaxialXZ &&
        matchesHostFootprintXZ &&
        !hangsOffOneSide &&
        b.min[1] <= rb.min[1] + 1.5 &&
        b.max[1] <= rb.max[1] - 2.0 &&
        Boolean(part.localUp && part.localUp[1] <= -0.7);
      if (isBottomEntryInterlock) {
        supportedFromAbove = true;
        verticalCoaxial = true;
        verticalCoaxialTopBlocked = true;
        coaxialHostIds.add(ref.id);
        continue;
      }
    }

    // Lateral contact (shared Y band, touching or nested on ±X or ±Z)
    if (ovY > 3) {
      const touchPosX = ovZ > 2 && Math.abs(b.min[0] - rb.max[0]) <= CONTACT_EPS;
      const touchNegX = ovZ > 2 && Math.abs(rb.min[0] - b.max[0]) <= CONTACT_EPS;
      const touchPosZ = ovX > 2 && Math.abs(b.min[2] - rb.max[2]) <= CONTACT_EPS;
      const touchNegZ = ovX > 2 && Math.abs(rb.min[2] - b.max[2]) <= CONTACT_EPS;
      const nestedLateral = nestedXZ && ovY > STUD_HEIGHT_LDU + 2.0;
      if (touchPosX || touchNegX || touchPosZ || touchNegZ || nestedLateral) {
        // Two upright pieces sitting side-by-side on the same horizontal plane (flush bottoms
        // or flush tops) without horizontal interlocking/penetration (`!nestedLateral`) do NOT
        // attach sideways (e.g. a 4×4 plate placed next to a 2×6 plate). Genuine sideways stud
        // clutch (SNOT) is handled independently via `studPullDir`.
        const partSidewaysOriented = Boolean(part.localUp && Math.abs(part.localUp[1]) < 0.7);
        const refSidewaysOriented = Boolean(ref.localUp && Math.abs(ref.localUp[1]) < 0.7);
        const flushCoplanar =
          Math.abs(b.min[1] - rb.min[1]) <= 2 || Math.abs(b.max[1] - rb.max[1]) <= 2;
        const isPassiveSideBySide =
          !nestedLateral && !partSidewaysOriented && !refSidewaysOriented && flushCoplanar;
        if (!isPassiveSideBySide) {
          lateralCount++;
          if (touchPosX) latX += 1;
          else if (touchNegX) latX -= 1;
          else if (touchPosZ) latZ += 1;
          else if (touchNegZ) latZ -= 1;
          else {
            // Embedded horizontal pin/axle inside a side hole: normalize by ref half-extent
            const rbHalfX = Math.max(1, (rb.max[0] - rb.min[0]) * 0.5);
            const rbHalfZ = Math.max(1, (rb.max[2] - rb.min[2]) * 0.5);
            const nx = (b.center[0] - rb.center[0]) / rbHalfX;
            const nz = (b.center[2] - rb.center[2]) / rbHalfZ;
            if (Math.abs(nx) >= Math.abs(nz)) {
              latX += nx >= 0 ? 1 : -1;
            } else {
              latZ += nz >= 0 ? 1 : -1;
            }
          }
        }
      }
    }
  }

  let lateralNormal: Vec3 | null = null;
  if (lateralCount > 0 && (Math.abs(latX) > 0 || Math.abs(latZ) > 0)) {
    if (Math.abs(latX) >= Math.abs(latZ)) {
      lateralNormal = [latX >= 0 ? 1 : -1, 0, 0];
    } else {
      lateralNormal = [0, 0, latZ >= 0 ? 1 : -1];
    }
  }

  const engaged = findEngagedStuds(part, touchingRefs);
  const engagedClips = findEngagedClips(part, touchingRefs);
  const clipPullDir: Vec3 | null = engagedClips ? engagedClips.pullDir : null;
  const clipHostIds: Set<string> = engagedClips ? engagedClips.hostIds : new Set<string>();
  let studPullDir: Vec3 | null = engaged ? engaged.pullDir : null;
  const engagedStudPoints: Vec3[] = engaged ? engaged.studPoints : [];
  const engagedStudTips: Vec3[] = engaged ? engaged.studTips : [];
  if (!studPullDir && !clipPullDir && !verticalCoaxial && !horizontalCoaxial) {
    studPullDir = findLocalUpStudDir(part, touchingRefs);
  }

  return {
    supportedFromBelow,
    supportedFromAbove,
    verticalCoaxial,
    verticalCoaxialTopBlocked,
    verticalCoaxialBotBlocked,
    horizontalCoaxial,
    horizontalCoaxialFromRod,
    horizontalCoaxialAxis,
    coaxialHostIds,
    lateralCount,
    lateralNormal,
    studPullDir,
    clipPullDir,
    clipHostIds,
    engagedStudPoints,
    engagedStudTips,
    touchingRefs,
    colorTouchingRefs,
  };
}

const MIN_CORRIDOR_ARROW_GAP = 16;

function unionBox(a: PlacementAABB, b: PlacementAABB): PlacementAABB {
  const min: Vec3 = [
    Math.min(a.min[0], b.min[0]),
    Math.min(a.min[1], b.min[1]),
    Math.min(a.min[2], b.min[2]),
  ];
  const max: Vec3 = [
    Math.max(a.max[0], b.max[0]),
    Math.max(a.max[1], b.max[1]),
    Math.max(a.max[2], b.max[2]),
  ];
  return {
    min,
    max,
    center: [(min[0] + max[0]) * 0.5, (min[1] + max[1]) * 0.5, (min[2] + max[2]) * 0.5],
  };
}

interface ScreenRect2D {
  uMin: number;
  uMax: number;
  vMin: number;
  vMax: number;
}

/** Projects a 3D AABB into orthographic 2D camera screen coordinates `(u, v)`. */
function projectBoxToScreen2D(
  box: PlacementAABB,
  azDeg: number,
  elDeg: number,
): ScreenRect2D {
  const { right, up } = cameraBasis(azDeg, elDeg);
  const rx = right[0];
  const rz = right[2];
  const ux = up[0];
  const uy = up[1];
  const uz = up[2];

  let uMin = Infinity;
  let uMax = -Infinity;
  let vMin = Infinity;
  let vMax = -Infinity;
  for (let ix = 0; ix < 2; ix++) {
    const x = ix === 0 ? box.min[0] : box.max[0];
    for (let iy = 0; iy < 2; iy++) {
      const y = iy === 0 ? box.min[1] : box.max[1];
      for (let iz = 0; iz < 2; iz++) {
        const z = iz === 0 ? box.min[2] : box.max[2];
        const u = x * rx + z * rz;
        const v = x * ux + y * uy + z * uz;
        if (u < uMin) uMin = u;
        if (u > uMax) uMax = u;
        if (v < vMin) vMin = v;
        if (v > vMax) vMax = v;
      }
    }
  }
  return { uMin, uMax, vMin, vMax };
}

function screenRectsOverlap(a: ScreenRect2D, b: ScreenRect2D, pad = 6): boolean {
  return (
    a.uMin - pad < b.uMax &&
    a.uMax + pad > b.uMin &&
    a.vMin - pad < b.vMax &&
    a.vMax + pad > b.vMin
  );
}

/**
 * Computes the perpendicular overlap box between `partBox` and its contacting
 * supporting refs along `axis` (e.g. the exact XZ stud-overlap strip when one
 * plate overhangs another). Returns `null` if the part is fully supported with
 * no meaningful overhang shift.
 */
function computeContactArrowBox(
  partBox: PlacementAABB,
  touchingRefs: ReadonlyArray<PlacementPartInput>,
  axis: number,
  sign: number,
): PlacementAABB | null {
  if (touchingRefs.length === 0) return null;
  const perpA = (axis + 1) % 3;
  const perpB = (axis + 2) % 3;

  let minA = Infinity;
  let maxA = -Infinity;
  let minB = Infinity;
  let maxB = -Infinity;
  let found = false;

  for (let i = 0; i < touchingRefs.length; i++) {
    const rb = touchingRefs[i].box;
    // Check that ref is actually on the target/contacting side along `axis`
    const touchesAlong =
      sign > 0
        ? Math.abs(partBox.min[axis] - rb.max[axis]) <= CONTACT_EPS ||
          (rb.max[axis] > partBox.min[axis] - CONTACT_EPS && rb.min[axis] < partBox.max[axis] + CONTACT_EPS)
        : Math.abs(rb.min[axis] - partBox.max[axis]) <= CONTACT_EPS ||
          (rb.min[axis] < partBox.max[axis] + CONTACT_EPS && rb.max[axis] > partBox.min[axis] - CONTACT_EPS);
    if (!touchesAlong) continue;

    const loA = Math.max(partBox.min[perpA], rb.min[perpA]);
    const hiA = Math.min(partBox.max[perpA], rb.max[perpA]);
    const loB = Math.max(partBox.min[perpB], rb.min[perpB]);
    const hiB = Math.min(partBox.max[perpB], rb.max[perpB]);
    if (hiA - loA < 4 || hiB - loB < 4) continue;

    if (loA < minA) minA = loA;
    if (hiA > maxA) maxA = hiA;
    if (loB < minB) minB = loB;
    if (hiB > maxB) maxB = hiB;
    found = true;
  }

  if (!found) return null;

  const spanA = partBox.max[perpA] - partBox.min[perpA];
  const spanB = partBox.max[perpB] - partBox.min[perpB];
  const ovSpanA = maxA - minA;
  const ovSpanB = maxB - minB;
  // Only return a clipped contact box when there is an actual overhang (>= 6 LDU narrower on at least one axis)
  if (spanA - ovSpanA < 6 && spanB - ovSpanB < 6) return null;

  const mn: Vec3 = [partBox.min[0], partBox.min[1], partBox.min[2]];
  const mx: Vec3 = [partBox.max[0], partBox.max[1], partBox.max[2]];
  mn[perpA] = minA;
  mx[perpA] = maxA;
  mn[perpB] = minB;
  mx[perpB] = maxB;
  return {
    min: mn,
    max: mx,
    center: [(mn[0] + mx[0]) * 0.5, (mn[1] + mx[1]) * 0.5, (mn[2] + mx[2]) * 0.5],
  };
}

/**
 * Exact 2D horizontal ray-exit distance from `anchorXZ` toward the orthographic
 * camera (`azDeg`) to exit `box`'s XZ footprint. Used to guarantee a lifted
 * overhanging plate clears the camera's sightline to the attaching studs and arrows.
 */
function computeHorizontalFrontOverhangDist(
  box: PlacementAABB,
  anchor: Vec3,
  azDeg: number,
): number {
  const az = (azDeg * Math.PI) / 180;
  const vx = Math.sin(az);
  const vz = Math.cos(az);
  let tExit = Infinity;
  if (Math.abs(vx) > 1e-5) {
    const tx = vx > 0 ? (box.max[0] - anchor[0]) / vx : (box.min[0] - anchor[0]) / vx;
    if (tx >= 0 && tx < tExit) tExit = tx;
  }
  if (Math.abs(vz) > 1e-5) {
    const tz = vz > 0 ? (box.max[2] - anchor[2]) / vz : (box.min[2] - anchor[2]) / vz;
    if (tz >= 0 && tz < tExit) tExit = tz;
  }
  return Number.isFinite(tExit) ? Math.max(0, tExit) : 0;
}

function expandBoxMargin(b: PlacementAABB, margin: number): PlacementAABB {
  return {
    min: [b.min[0] - margin, b.min[1] - margin, b.min[2] - margin],
    max: [b.max[0] + margin, b.max[1] + margin, b.max[2] + margin],
    center: [b.center[0], b.center[1], b.center[2]],
  };
}

/**
 * Builds the swept withdrawal corridor strictly ahead of `box` along `(axis, sign)`
 * up to `mag` LDU so a brick can never teleport through a blocking sibling or wall.
 */
function buildSweptCorridorBox(
  box: PlacementAABB,
  axis: number,
  sign: number,
  mag: number,
): PlacementAABB {
  const min: Vec3 = [box.min[0], box.min[1], box.min[2]];
  const max: Vec3 = [box.max[0], box.max[1], box.max[2]];
  if (sign > 0) {
    min[axis] = box.max[axis];
    max[axis] = box.max[axis] + mag;
  } else {
    min[axis] = box.min[axis] - mag;
    max[axis] = box.min[axis];
  }
  return {
    min,
    max,
    center: [(min[0] + max[0]) * 0.5, (min[1] + max[1]) * 0.5, (min[2] + max[2]) * 0.5],
  };
}

function computeEngagedStudArrowBox(
  partBox: PlacementAABB,
  studPoints: ReadonlyArray<Vec3>,
  axis: number,
): PlacementAABB | null {
  if (studPoints.length === 0) return null;
  const perpA = (axis + 1) % 3;
  const perpB = (axis + 2) % 3;

  let minA = Infinity;
  let maxA = -Infinity;
  let minB = Infinity;
  let maxB = -Infinity;
  for (let i = 0; i < studPoints.length; i++) {
    const p = studPoints[i];
    if (p[perpA] < minA) minA = p[perpA];
    if (p[perpA] > maxA) maxA = p[perpA];
    if (p[perpB] < minB) minB = p[perpB];
    if (p[perpB] > maxB) maxB = p[perpB];
  }

  // Expand symmetrically by half a stud (10 LDU) around outermost engaged stud centers
  // without clamping against partBox edges so LDraw seam tolerances never skew stud centering.
  const loA = minA - 10;
  const hiA = maxA + 10;
  const loB = minB - 10;
  const hiB = maxB + 10;
  if (hiA - loA < 4 || hiB - loB < 4) return null;

  const spanA = partBox.max[perpA] - partBox.min[perpA];
  const spanB = partBox.max[perpB] - partBox.min[perpB];
  const centerA = (loA + hiA) * 0.5;
  const centerB = (loB + hiB) * 0.5;
  const centerShifted =
    Math.abs(centerA - partBox.center[perpA]) > 0.25 ||
    Math.abs(centerB - partBox.center[perpB]) > 0.25;
  if (!centerShifted && spanA - (hiA - loA) < 2 && spanB - (hiB - loB) < 2) return null;

  const mn: Vec3 = [partBox.min[0], partBox.min[1], partBox.min[2]];
  const mx: Vec3 = [partBox.max[0], partBox.max[1], partBox.max[2]];
  mn[perpA] = loA;
  mx[perpA] = hiA;
  mn[perpB] = loB;
  mx[perpB] = hiB;
  return {
    min: mn,
    max: mx,
    center: [(mn[0] + mx[0]) * 0.5, (mn[1] + mx[1]) * 0.5, (mn[2] + mx[2]) * 0.5],
  };
}

/**
 * Picks a clean, collision-free offset vector along the physical insertion axis.
 * - Guarantees a crisp open air gap past any coaxial obstacle tip (`arrowTo`).
 * - Rejects directions whose swept withdrawal corridor passes through a blocking
 *   sibling part or non-coaxial solid obstacle.
 * - Anchors arrows directly over the actual engaged studs or contact overlap (`arrowBox`).
 * - For vertical lifts, accounts for orthographic camera elevation so a wide
 *   overhanging plate never blocks the camera's view of its arrows or attaching studs.
 * - Returns `null` when every candidate direction is blocked/colliding so trapped
 *   bricks remain cleanly seated instead of colliding or clipping through neighbors.
 */
interface OffsetArrowVisibility {
  camDot: number;
  bestObsTipClear: boolean;
  bestObsArrowVis: number;
  bestTipClear: boolean;
  bestArrowVis: number;
}

/**
 * Evaluates orthographic camera visibility of a candidate offset's rendered
 * placement arrow(s) and attachment tip (`t = 0.92`) against scene obstacles
 * and the offset piece itself (`shiftedBox`).
 *
 * Prevents emitting offsets that push a piece away from the camera or behind
 * existing geometry where its attachment point and arrow are obscured.
 */
function evaluateOffsetArrowVisibility(
  arrowBaseBox: PlacementAABB,
  shiftedBox: PlacementAABB,
  offset: Vec3,
  arrowTo: Vec3 | null,
  visObstacles: ReadonlyArray<PlacementPartInput>,
  camera: { az: number; el: number },
): OffsetArrowVisibility {
  const mag = Math.hypot(offset[0], offset[1], offset[2]);
  const { viewDir } = cameraBasis(camera.az, camera.el);
  const camDot =
    mag > 1e-6
      ? (offset[0] * viewDir[0] + offset[1] * viewDir[1] + offset[2] * viewDir[2]) / mag
      : 0;

  const segs = computePlacementArrowSegments(arrowBaseBox, offset, arrowTo, null, camera.az);
  if (segs.length === 0) {
    return {
      camDot,
      bestObsTipClear: false,
      bestObsArrowVis: 0,
      bestTipClear: false,
      bestArrowVis: 0,
    };
  }

  const sampleTs = [0.08, 0.28, 0.5, 0.72, 0.92] as const;
  let bestObsTipClear = false;
  let bestObsArrowVis = 0;
  let bestTipClear = false;
  let bestArrowVis = 0;

  for (const seg of segs) {
    let obsClearCount = 0;
    let allClearCount = 0;
    let obsTipClear = true;
    let allTipClear = true;

    for (let si = 0; si < sampleTs.length; si++) {
      const t = sampleTs[si];
      const pt: Vec3 = [
        seg.from[0] + (seg.to[0] - seg.from[0]) * t,
        seg.from[1] + (seg.to[1] - seg.from[1]) * t,
        seg.from[2] + (seg.to[2] - seg.from[2]) * t,
      ];

      let obsBlocked = false;
      for (let i = 0; i < visObstacles.length; i++) {
        if (rayIntersectsBox(pt, viewDir, visObstacles[i].box) !== null) {
          obsBlocked = true;
          break;
        }
      }
      const selfBlocked =
        t >= 0.5 && rayIntersectsBox(pt, viewDir, shiftedBox) !== null;

      if (!obsBlocked) obsClearCount++;
      if (!obsBlocked && !selfBlocked) allClearCount++;
      if (si === sampleTs.length - 1) {
        obsTipClear = !obsBlocked;
        allTipClear = !obsBlocked && !selfBlocked;
      }
    }

    const obsVis = obsClearCount / sampleTs.length;
    const allVis = allClearCount / sampleTs.length;
    if (obsTipClear) bestObsTipClear = true;
    if (allTipClear) bestTipClear = true;
    if (obsVis > bestObsArrowVis) bestObsArrowVis = obsVis;
    if (allVis > bestArrowVis) bestArrowVis = allVis;
  }

  return {
    camDot,
    bestObsTipClear,
    bestObsArrowVis,
    bestTipClear,
    bestArrowVis,
  };
}

function resolveOffsetAlongAxis(
  part: PlacementPartInput,
  preferredDir: Vec3,
  fallbackDirs: ReadonlyArray<Vec3>,
  obstacles: ReadonlyArray<PlacementPartInput>,
  camera?: { az: number; el: number },
  touchingRefs: ReadonlyArray<PlacementPartInput> = [],
  siblingObstacles: ReadonlyArray<PlacementPartInput> = [],
  options: {
    preferShortestDir?: boolean;
    studPullDir?: Vec3 | null;
    engagedStudPoints?: ReadonlyArray<Vec3>;
    engagedStudTips?: ReadonlyArray<Vec3>;
    coaxialAxis?: 0 | 1 | 2 | null;
    coaxialHostIds?: ReadonlySet<string>;
    clipHostIds?: ReadonlySet<string>;
    /** Same-step sibling pieces (at their rendered positions) that the lifted piece must not hide from the camera. */
    visibleSiblings?: ReadonlyArray<PlacementPartInput & { baseBox?: PlacementAABB }>;
    coaxialSiblingIds?: ReadonlySet<string>;
  } = {},
): AutoPartOffset | null {
  const s = boxSize(part.box);
  const dirs: Vec3[] = [preferredDir, ...fallbackDirs];
  const studPullDir = options.studPullDir ?? null;
  const engagedStudPoints = options.engagedStudPoints ?? [];
  const engagedStudTips = options.engagedStudTips ?? [];
  const coaxialAxis = options.coaxialAxis ?? null;
  const coaxialHostIds = options.coaxialHostIds;
  const clipHostIds = options.clipHostIds;
  const visibleSiblings = options.visibleSiblings ?? [];
  const camViewDir: Vec3 | null = camera ? cameraBasis(camera.az, camera.el).viewDir : null;
  const sibBaseOcc: number[] =
    camViewDir && visibleSiblings.length > 0
      ? visibleSiblings.map((sib) => estimateBoxOcclusionBySingle(sib.baseBox ?? sib.box, part.box, camViewDir))
      : [];
  const coaxialSiblingIds = options.coaxialSiblingIds;

  const visObstacles: PlacementPartInput[] = [];
  if (camera) {
    for (let i = 0; i < obstacles.length; i++) {
      if (obstacles[i].id !== part.id) visObstacles.push(obstacles[i]);
    }
    for (let i = 0; i < siblingObstacles.length; i++) {
      if (siblingObstacles[i].id !== part.id) visObstacles.push(siblingObstacles[i]);
    }
  }
  let cachedSeatedVis: number | null = null;
  const getSeatedVis = (): number => {
    if (cachedSeatedVis === null) {
      cachedSeatedVis = camera
        ? 1 - estimateCameraOcclusion(part.box, visObstacles, camera.az, camera.el)
        : 1;
    }
    return cachedSeatedVis;
  };

  const isCoaxialHostAlongAxis = (obs: PlacementPartInput, axis: number): boolean => {
    // A bar sitting inside a C-clip or click-hinge fork overlaps its clip host's AABB
    // inside the open cavity; pulling out through the open clip gap is physically clear.
    if (clipHostIds && clipHostIds.has(obs.id)) return true;
    if (coaxialAxis !== axis || !coaxialHostIds || !coaxialHostIds.has(obs.id)) return false;
    // Require deep coaxial shaft/hole overlap (> 6 LDU), OR a thin horizontal panel/pane
    // whose thickness is contained inside its host frame along the horizontal insertion axis
    // (never a shallow 4 LDU vertical stud penetration).
    const ovAlong = overlap1D(part.box.min[axis], part.box.max[axis], obs.box.min[axis], obs.box.max[axis]);
    if (ovAlong > CONTACT_EPS + 1.5) return true;
    return axis !== 1 && ovAlong >= s[axis] * 0.72 && ovAlong > 1.5;
  };

  const computeBaseMag = (d: Vec3, arrowAnchor: Vec3): number => {
    const dimAlong = Math.abs(d[0]) * s[0] + Math.abs(d[1]) * s[1] + Math.abs(d[2]) * s[2];
    // Target ~20 LDU crisp visible arrow gap between lifted piece and seated destination
    let mag = Math.max(26, Math.min(48, dimAlong + 20));
    // For vertical lifts, ensure the lifted piece's front-bottom edge clears the camera's
    // sightline to the attaching studs & red arrows (exact orthographic optics).
    if (camera && Math.abs(d[1]) >= 0.5) {
      const absEl = Math.min(58, Math.max(8, Math.abs(camera.el)));
      const tFront = computeHorizontalFrontOverhangDist(part.box, arrowAnchor, camera.az);
      const sightlineLift = Math.ceil(tFront * Math.tan((absEl * Math.PI) / 180) + 20);
      mag = Math.max(mag, Math.min(68, sightlineLift));
    }
    return Math.round(mag);
  };

  let bestCandidate: { res: AutoPartOffset; mag: number; dirIdx: number } | null = null;

  for (let dirIdx = 0; dirIdx < dirs.length; dirIdx++) {
    const dir = dirs[dirIdx];
    const ax = Math.abs(dir[0]), ay = Math.abs(dir[1]), az = Math.abs(dir[2]);
    const axis = ax >= ay && ax >= az ? 0 : (ay >= az ? 1 : 2);
    const isCardinal = Math.max(ax, ay, az) >= 0.94;
    const sign = dir[axis] >= 0 ? 1 : -1;
    const perpA = (axis + 1) % 3;
    const perpB = (axis + 2) % 3;

    const alignsWithEngagedStuds =
      studPullDir !== null &&
      engagedStudPoints.length > 0 &&
      dir[0] * studPullDir[0] + dir[1] * studPullDir[1] + dir[2] * studPullDir[2] >= 0.94;

    const arrowBox = !isCardinal
      ? null
      : alignsWithEngagedStuds
        ? computeEngagedStudArrowBox(part.box, engagedStudPoints, axis)
        : computeContactArrowBox(part.box, touchingRefs, axis, sign);
    const arrowAnchor = arrowBox ? arrowBox.center : part.box.center;

    // Find any genuine coaxial through-hole/shaft host along the insertion path (e.g., vertical axle inside a bush
    // or Technic brick hole face around a horizontal pin). Solid stacked plates/bricks NEVER qualify!
    let corridorObsTip: number | null = null;
    if (isCardinal) {
      for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        if (obs.id === part.id) continue;
        if (!isCoaxialHostAlongAxis(obs, axis)) continue;
        const ob = obs.box;
        const ovA = overlap1D(part.box.min[perpA], part.box.max[perpA], ob.min[perpA], ob.max[perpA]);
        const ovB = overlap1D(part.box.min[perpB], part.box.max[perpB], ob.min[perpB], ob.max[perpB]);
        if (ovA <= 1.5 || ovB <= 1.5) continue;
        if (sign > 0) {
          if (ob.max[axis] > part.box.min[axis] + 1 && ob.min[axis] < part.box.max[axis] + 24) {
            if (corridorObsTip === null || ob.max[axis] > corridorObsTip) corridorObsTip = ob.max[axis];
          }
        } else {
          if (ob.min[axis] < part.box.max[axis] - 1 && ob.max[axis] > part.box.min[axis] - 24) {
            if (corridorObsTip === null || ob.min[axis] < corridorObsTip) corridorObsTip = ob.min[axis];
          }
        }
      }
    }

    // Also detect any non-coaxial solid obstacle nested inside a concave/forked/lipped part's
    // underside (e.g. a brick sitting inside a U-shaped wheel holder, arch, or hanging bracket)
    // so the arrowhead stops right on that obstacle's stud-top surface instead of burying inside it.
    let surfaceObsTip: number | null = null;
    if (isCardinal) {
      const targetBox = arrowBox || part.box;
      const defaultEntryFace = sign > 0 ? part.box.min[axis] : part.box.max[axis];
      const defaultTipAxis = defaultEntryFace + sign * STUD_HEIGHT_LDU;
      const partExitFace = sign > 0 ? part.box.max[axis] : part.box.min[axis];

      const tSpanA = Math.max(0.5, targetBox.max[perpA] - targetBox.min[perpA]);
      const tSpanB = Math.max(0.5, targetBox.max[perpB] - targetBox.min[perpB]);
      const hA = studAxisHalfOffset(tSpanA);
      const hB = studAxisHalfOffset(tSpanB);
      const probePts: Array<[number, number]> =
        hA > 0 || hB > 0
          ? [
              [targetBox.center[perpA] + hA, targetBox.center[perpB] + hB],
              [targetBox.center[perpA] - hA, targetBox.center[perpB] - hB],
              [targetBox.center[perpA] + hA, targetBox.center[perpB] - hB],
              [targetBox.center[perpA] - hA, targetBox.center[perpB] + hB],
            ]
          : [[targetBox.center[perpA], targetBox.center[perpB]]];

      for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        if (obs.id === part.id) continue;
        if (isCoaxialHostAlongAxis(obs, axis)) continue;
        const ob = obs.box;
        const obsFace = sign > 0 ? ob.max[axis] : ob.min[axis];
        if ((obsFace - defaultTipAxis) * sign <= 1.0) continue;
        if ((partExitFace - obsFace) * sign <= 2.0) continue;
        let hitsAnchor = false;
        for (let k = 0; k < probePts.length; k++) {
          const pa = probePts[k][0];
          const pb = probePts[k][1];
          if (
            pa >= ob.min[perpA] + 0.5 && pa <= ob.max[perpA] - 0.5 &&
            pb >= ob.min[perpB] + 0.5 && pb <= ob.max[perpB] - 0.5
          ) {
            hitsAnchor = true;
            break;
          }
        }
        if (!hitsAnchor) continue;
        if (surfaceObsTip === null || (obsFace - surfaceObsTip) * sign > 0) {
          surfaceObsTip = obsFace;
        }
      }
    }

    const baseMag = computeBaseMag(dir, arrowAnchor);
    let corridorBlockedDir = false;
    for (let extra = 0; extra <= 96; extra += 8) {
      const mag = baseMag + extra;
      const dx = Math.round(dir[0] * mag);
      const dy = Math.round(dir[1] * mag);
      const dz = Math.round(dir[2] * mag);
      const shifted = shiftBox(part.box, dx, dy, dz);
      const swept = unionBox(part.box, shifted);

      if (isCardinal) {
        const corridor = buildSweptCorridorBox(part.box, axis, sign, mag);

        // Reject this direction if ANY sibling part or non-coaxial solid obstacle sits inside
        // the swept withdrawal corridor ahead of `part` (prevents jumping through stacked plates/ceilings/walls).
        // Exception: coaxial siblings sliding off the same shaft along `coaxialAxis` stack cleanly in order.
        for (let i = 0; i < siblingObstacles.length; i++) {
          const obs = siblingObstacles[i];
          if (obs.id === part.id) continue;
          if (coaxialAxis === axis && coaxialSiblingIds && coaxialSiblingIds.size > 0) {
            const rawId = obs.id.startsWith('__shifted_') ? obs.id.slice('__shifted_'.length) : obs.id;
            if (coaxialSiblingIds.has(rawId)) continue;
          }
          const isLeading = (obs.box.center[axis] - part.box.center[axis]) * sign > 1.0;
          if (
            boxesIntersectStrict(corridor, obs.box, 1.5) ||
            (isLeading && boxesIntersectStrict(swept, obs.box, 2.0))
          ) {
            corridorBlockedDir = true;
            break;
          }
        }
        if (corridorBlockedDir) break;

        for (let i = 0; i < obstacles.length; i++) {
          const obs = obstacles[i];
          if (obs.id === part.id) continue;
          if (isCoaxialHostAlongAxis(obs, axis)) continue; // genuine coaxial pin/axle handled via corridorObsTip
          const isLeading = (obs.box.center[axis] - part.box.center[axis]) * sign > 1.0;
          if (
            boxesIntersectStrict(corridor, obs.box, 1.5) ||
            (isLeading && boxesIntersectStrict(swept, obs.box, 2.0))
          ) {
            corridorBlockedDir = true;
            break;
          }
        }
        if (corridorBlockedDir) break;
      }

      // Ensure crisp open air gap past any coaxial obstacle tip (e.g., bush lifted above axle tip)
      // or nested underside surface (e.g., brick inside a U-shaped arch/bracket/holder).
      const effectiveTip =
        corridorObsTip !== null && surfaceObsTip !== null
          ? ((corridorObsTip - surfaceObsTip) * sign >= 0 ? corridorObsTip : surfaceObsTip)
          : (corridorObsTip ?? surfaceObsTip);
      if (effectiveTip !== null) {
        const nearFace = sign > 0 ? shifted.min[axis] : shifted.max[axis];
        const gapToTip = sign > 0 ? nearFace - effectiveTip : effectiveTip - nearFace;
        if (gapToTip < MIN_CORRIDOR_ARROW_GAP) continue;
      }

      let collides = false;
      for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        if (obs.id === part.id) continue;
        if (boxesIntersectStrict(shifted, obs.box, 1.5)) {
          collides = true;
          break;
        }
        if (!isCardinal && !isCoaxialHostAlongAxis(obs, axis)) {
          const isLeading =
            (obs.box.center[0] - part.box.center[0]) * dir[0] +
            (obs.box.center[1] - part.box.center[1]) * dir[1] +
            (obs.box.center[2] - part.box.center[2]) * dir[2] > 1.0;
          for (const frac of [0.25, 0.5, 0.75]) {
            if (!isLeading && frac <= 0.25) continue;
            const mid = shiftBox(part.box, dx * frac, dy * frac, dz * frac);
            if (boxesIntersectStrict(mid, obs.box, 1.5)) {
              collides = true;
              break;
            }
          }
          if (collides) break;
        }
      }
      if (!collides) {
        for (let i = 0; i < siblingObstacles.length; i++) {
          const obs = siblingObstacles[i];
          if (obs.id === part.id) continue;
          const isShiftedCoaxialSib =
            coaxialAxis === axis &&
            coaxialSiblingIds &&
            obs.id.startsWith('__shifted_') &&
            coaxialSiblingIds.has(obs.id.slice('__shifted_'.length));
          if (isShiftedCoaxialSib ? boxesWithinMargin(shifted, obs.box, 8) : boxesIntersectStrict(shifted, obs.box, 1.5)) {
            collides = true;
            break;
          }
          if (!isCardinal) {
            const isLeading =
              (obs.box.center[0] - part.box.center[0]) * dir[0] +
              (obs.box.center[1] - part.box.center[1]) * dir[1] +
              (obs.box.center[2] - part.box.center[2]) * dir[2] > 1.0;
            for (const frac of [0.25, 0.5, 0.75]) {
              if (!isLeading && frac <= 0.25) continue;
              const mid = shiftBox(part.box, dx * frac, dy * frac, dz * frac);
              if (boxesIntersectStrict(mid, obs.box, 1.5)) {
                collides = true;
                break;
              }
            }
            if (collides) break;
          }
        }
      }
      if (!collides) {
        const res: AutoPartOffset = { x: dx, y: dy, z: dz, tilt: 0, arrow: true };
        if (arrowBox) res.arrowBox = arrowBox;
        // Stop the arrowhead cleanly at a coaxial obstacle tip (e.g. axle) OR at the exact
        // engaged stud top / nested supporting surface when the part's AABB hangs past the studs.
        const defaultEntryFace = sign > 0 ? part.box.min[axis] : part.box.max[axis];
        const defaultTipAxis = defaultEntryFace + sign * STUD_HEIGHT_LDU;
        let targetTipAxis: number | null = null;
        if (corridorObsTip !== null) {
          const pastCenter = sign > 0
            ? corridorObsTip - part.box.center[axis]
            : part.box.center[axis] - corridorObsTip;
          if (pastCenter > 2) {
            targetTipAxis = corridorObsTip + sign * 2;
          } else if ((corridorObsTip - defaultTipAxis) * sign > 1.0) {
            targetTipAxis = corridorObsTip;
          }
        }
        if (isCardinal && alignsWithEngagedStuds && engagedStudTips.length > 0) {
          let studTipAxis = sign > 0 ? -Infinity : Infinity;
          for (let i = 0; i < engagedStudTips.length; i++) {
            const v = engagedStudTips[i][axis];
            if (sign > 0 ? v > studTipAxis : v < studTipAxis) studTipAxis = v;
          }
          if ((studTipAxis - defaultTipAxis) * sign > 1.0) {
            if (targetTipAxis === null || (studTipAxis - targetTipAxis) * sign > 0) {
              targetTipAxis = studTipAxis;
            }
          }
        }
        if (surfaceObsTip !== null) {
          if (targetTipAxis === null || (surfaceObsTip - targetTipAxis) * sign > 0) {
            targetTipAxis = surfaceObsTip;
          }
        }
        if (targetTipAxis !== null) {
          const arrowTo: Vec3 = [arrowAnchor[0], arrowAnchor[1], arrowAnchor[2]];
          arrowTo[axis] = targetTipAxis;
          res.arrowTo = arrowTo;
        }

        // Orthographic visibility & clarity gate: never emit an offset whose attachment point
        // and placement arrow are obscured behind existing geometry (making the step less clear).
        if (camera && visObstacles.length > 0) {
          const vis = evaluateOffsetArrowVisibility(
            res.arrowBox ?? part.box,
            shifted,
            [dx, dy, dz],
            res.arrowTo ?? null,
            visObstacles,
            camera,
          );
          if (vis.camDot < -0.15) {
            // Pulling AWAY from the camera:
            const shiftedVis = 1 - estimateCameraOcclusion(shifted, visObstacles, camera.az, camera.el);
            const seatedVis = getSeatedVis();
            if (axis === 1) {
              // Vertical away-from-camera (-Y on top view or +Y on bottom view):
              // pushing a piece underneath an overhang is only helpful when the attachment
              // tip and arrow stay clearly visible and the piece isn't buried deeper.
              if (!vis.bestObsTipClear || vis.bestObsArrowVis < 0.6) {
                break;
              }
              if (shiftedVis < seatedVis - 0.08) {
                break;
              }
              if (!vis.bestTipClear || vis.bestArrowVis < 0.6) {
                continue;
              }
            } else {
              // Horizontal/lateral away-from-camera (e.g. a rear pin sliding out from a beam):
              // allow when the attachment tip is visible OR the piece pulls out into clear open
              // view with a mostly visible arrow shaft; reject when hidden behind a wall/deck.
              const tipAndShaftClear = vis.bestObsTipClear && vis.bestObsArrowVis >= 0.6;
              const pullsIntoOpenView =
                vis.bestObsArrowVis >= 0.55 &&
                shiftedVis >= 0.7 &&
                shiftedVis >= seatedVis - 0.05;
              if (!tipAndShaftClear && !pullsIntoOpenView) {
                continue;
              }
              if (!vis.bestTipClear && vis.bestArrowVis < 0.55) {
                continue;
              }
            }
          } else {
            // Moving perpendicular to or toward the camera:
            // If the offset piece itself hides an otherwise-visible attachment tip, lift slightly further.
            if (vis.bestObsTipClear && !vis.bestTipClear) {
              continue;
            }
            // If scene obstacles hide BOTH the attachment tip and most of the arrow shaft, only allow
            // the offset when it genuinely rescues a heavily hidden seated piece into open view
            // (continuing `extra` steps so lifting higher can clear a foreground wall).
            if (!vis.bestObsTipClear && vis.bestObsArrowVis < 0.45) {
              const seatedVis = getSeatedVis();
              const shiftedVis = 1 - estimateCameraOcclusion(shifted, visObstacles, camera.az, camera.el);
              if (seatedVis >= 0.45 || shiftedVis < seatedVis + 0.25) {
                continue;
              }
            }
          }
        }
        // Sibling non-occlusion gate: never let a lifted piece hide another newly added
        // piece in the same step behind it along the orthographic camera sightline.
        // Try lifting slightly further (up to a natural height cap) so the sibling behind
        // it sits cleanly in view; if it still hides a sibling, reject this direction.
        if (camViewDir && visibleSiblings.length > 0) {
          let hidesSibling = false;
          for (let i = 0; i < visibleSiblings.length; i++) {
            const occAfter = estimateBoxOcclusionBySingle(visibleSiblings[i].box, shifted, camViewDir);
            if (occAfter >= 0.18 && occAfter > sibBaseOcc[i] + 0.08) {
              hidesSibling = true;
              break;
            }
          }
          if (hidesSibling) {
            const siblingClearMaxMag = Math.max(68, baseMag + 24);
            if (mag < siblingClearMaxMag) {
              continue;
            }
            break;
          }
        }
        // Auto-detect pass-through alignment guide when a lateral pin/axle penetrates a perforated beam/frame
        // (never on clip or click-hinge-fork engagements, whose interlocking knuckles overlap shallowly)
        if (isCardinal && axis !== 1 && !(clipHostIds && clipHostIds.size > 0)) {
          const penetratingHostBoxes = obstacles
            .filter((o) => o.id !== part.id && boxesIntersectStrict(part.box, o.box, 1.5))
            .map((o) => o.box);
          if (penetratingHostBoxes.length > 0) {
            const guideTarget = detectThroughHoleGuideTarget(
              part.box,
              [dx, dy, dz],
              penetratingHostBoxes,
            );
            if (guideTarget) res.throughGuideTo = guideTarget;
          }
        }
        // Auto-detect coaxial Technic pin/axle-to-hole arrows in addition to stud arrows
        if (isCardinal && obstacles.length > 0) {
          const coaxial = detectCoaxialPinHoleArrows([part], obstacles, [dx, dy, dz]);
          if (coaxial.arrows.length > 0) {
            const primarySegs = computePlacementArrowSegments(
              res.arrowBox ?? part.box,
              [dx, dy, dz],
              res.arrowTo ?? null,
              res.throughGuideTo ?? null,
              camera?.az ?? 38,
            );
            const deduped = filterDistinctCoaxialArrows(coaxial.arrows, primarySegs, axis);
            if (deduped.length > 0) {
              res.extraArrows = deduped;
            }
          }
        }
        if (!options.preferShortestDir) {
          return res;
        }
        if (!bestCandidate || mag + 8 < bestCandidate.mag) {
          bestCandidate = { res, mag, dirIdx };
        }
        break;
      }
    }
  }

  return bestCandidate ? bestCandidate.res : null;
}

function chooseInsertionDirs(
  contacts: ContactSummary,
  cameraSide: 'top' | 'bottom',
  isLateralPrimary: boolean,
  cameraAzDeg = 38,
  headedShaftDir?: readonly [number, number, number],
): { preferred: Vec3; fallbacks: Vec3[]; preferShortestDir?: boolean } {
  const verticalDefault: Vec3 = cameraSide === 'bottom' ? [0, -1, 0] : [0, 1, 0];
  const verticalOpposite: Vec3 = cameraSide === 'bottom' ? [0, 1, 0] : [0, -1, 0];

  // Physical stud-clutch direction always takes top priority, EXCEPT when an already-placed
  // horizontal pin/axle penetrates the piece coaxially along a perpendicular axis (lifting
  // vertically off a stud through a horizontal pin is physically impossible).
  if (contacts.studPullDir) {
    const conflictsWithHorizCoaxial =
      Boolean(contacts.horizontalCoaxialFromRod) &&
      contacts.horizontalCoaxialAxis !== null &&
      Math.abs(contacts.studPullDir[contacts.horizontalCoaxialAxis]) < 0.85;
    if (!conflictsWithHorizCoaxial) {
      return {
        preferred: contacts.studPullDir,
        fallbacks: [],
      };
    }
  }

  // Physical clip / click-hinge-fork insertion direction: clips must snap towards
  // the open clip gap (perpendicular to the gripped bar), never slid sideways onto the bar.
  if (contacts.clipPullDir) {
    return {
      preferred: contacts.clipPullDir,
      fallbacks: [],
    };
  }

  if (contacts.verticalCoaxial) {
    // An asymmetric headed shaft/towball/stop-axle can ONLY be inserted from its wide-head side
    // (withdrawn along `headedShaftDir`), never forced head-first backwards through a narrow hole.
    if (headedShaftDir && Math.abs(headedShaftDir[1]) >= 0.85) {
      return {
        preferred: [0, headedShaftDir[1] >= 0 ? 1 : -1, 0],
        fallbacks: [],
      };
    }
    if (contacts.verticalCoaxialTopBlocked && !contacts.verticalCoaxialBotBlocked) {
      return {
        preferred: [0, -1, 0],
        fallbacks: [],
      };
    }
    if (contacts.verticalCoaxialBotBlocked && !contacts.verticalCoaxialTopBlocked) {
      return {
        preferred: [0, 1, 0],
        fallbacks: [],
      };
    }
    return {
      preferred: verticalDefault,
      fallbacks: [verticalOpposite],
    };
  }
  if (contacts.horizontalCoaxial && contacts.horizontalCoaxialAxis !== null) {
    const axis = contacts.horizontalCoaxialAxis;
    if (headedShaftDir && Math.abs(headedShaftDir[axis]) >= 0.85) {
      const headSign = headedShaftDir[axis] >= 0 ? 1 : -1;
      const headDir: Vec3 = axis === 0 ? [headSign, 0, 0] : [0, 0, headSign];
      return {
        preferred: headDir,
        fallbacks: [],
      };
    }
    const az = (cameraAzDeg * Math.PI) / 180;
    const camSign = (axis === 0 ? Math.sin(az) : Math.cos(az)) >= 0 ? 1 : -1;
    const pref: Vec3 = axis === 0 ? [camSign, 0, 0] : [0, 0, camSign];
    const opp: Vec3 = axis === 0 ? [-camSign, 0, 0] : [0, 0, -camSign];
    return {
      preferred: pref,
      fallbacks: [opp],
      preferShortestDir: true,
    };
  }
  if (isLateralPrimary && contacts.lateralNormal) {
    const lat = contacts.lateralNormal;
    return {
      preferred: lat,
      fallbacks: [],
    };
  }
  if (contacts.supportedFromAbove && !contacts.supportedFromBelow) {
    return {
      preferred: [0, -1, 0],
      fallbacks: contacts.lateralNormal ? [contacts.lateralNormal] : [],
    };
  }
  if (contacts.supportedFromBelow) {
    return {
      preferred: verticalDefault,
      fallbacks: contacts.lateralNormal ? [contacts.lateralNormal, verticalOpposite] : [verticalOpposite],
    };
  }
  if (contacts.lateralNormal) {
    return {
      preferred: contacts.lateralNormal,
      fallbacks: [verticalDefault, verticalOpposite],
    };
  }
  return {
    preferred: verticalDefault,
    fallbacks: [verticalOpposite],
  };
}

/**
 * Computes Step 1 offsets: keeps the physical base piece(s) grounded and
 * offsets independent attached piece(s) along their insertion axes with red arrows.
 * Never offsets two or more physically touching/stacked pieces together as a cluster.
 */
function computeFirstStepOffsets(
  step: PlacementStepInput,
): Record<string, AutoPartOffset> {
  const parts = step.parts;
  if (parts.length < 2) return {};

  const cameraSide = step.camera.side === 'bottom' ? 'bottom' : 'top';
  const isBottomView = cameraSide === 'bottom';

  // Identify which parts physically support another Step-1 part along the build axis
  // (from below when upright; from above when building upside-down)
  const supportCount = new Map<string, number>();
  const supportedByAnother = new Set<string>();
  for (let i = 0; i < parts.length; i++) {
    const a = parts[i];
    for (let j = 0; j < parts.length; j++) {
      if (i === j) continue;
      const b = parts[j];
      const ovX = overlap1D(a.box.min[0], a.box.max[0], b.box.min[0], b.box.max[0]);
      const ovZ = overlap1D(a.box.min[2], a.box.max[2], b.box.min[2], b.box.max[2]);
      const aSupportsB = isBottomView
        ? (ovX > 2 && ovZ > 2 && a.box.min[1] >= b.box.max[1] - CONTACT_EPS && a.box.min[1] <= b.box.max[1] + SUPPORT_GAP_MAX)
        : (ovX > 2 && ovZ > 2 && b.box.min[1] >= a.box.max[1] - CONTACT_EPS && b.box.min[1] <= a.box.max[1] + SUPPORT_GAP_MAX);
      if (aSupportsB) {
        supportCount.set(a.id, (supportCount.get(a.id) || 0) + 1);
        supportedByAnother.add(b.id);
      }
    }
  }

  let basePlaneY = isBottomView ? -Infinity : Infinity;
  for (const p of parts) {
    if (isBottomView) {
      if (p.box.max[1] > basePlaneY) basePlaneY = p.box.max[1];
    } else {
      if (p.box.min[1] < basePlaneY) basePlaneY = p.box.min[1];
    }
  }

  // Score each part for being the primary grounded base piece:
  // supporting other parts > central hub touching multiple Step-1 parts > structural host over slender vertical shafts > on base plane > largest volume
  const baseScores = parts.map((p) => {
    const s = boxSize(p.box);
    const vol = boxVolume(p.box);
    const sup = supportCount.get(p.id) || 0;
    let touchCount = 0;
    for (const other of parts) {
      if (other.id !== p.id && boxesWithinMargin(p.box, other.box, CONTACT_EPS)) touchCount++;
    }
    const isSlenderVertShaft =
      s[1] > Math.max(s[0], s[2]) * 1.35 && Math.max(s[0], s[2]) <= 22;
    const onGround = isSlenderVertShaft
      ? 0
      : isBottomView
        ? (Math.abs(p.box.max[1] - basePlaneY) <= CONTACT_EPS ? 1 : 0)
        : (Math.abs(p.box.min[1] - basePlaneY) <= CONTACT_EPS ? 1 : 0);
    const isSupported = supportedByAnother.has(p.id) ? 1 : 0;
    return {
      part: p,
      score:
        sup * 1_000_000 +
        (1 - isSupported) * 200_000 +
        touchCount * 120_000 +
        (isSlenderVertShaft ? -40_000 : 0) +
        onGround * 20_000 +
        vol,
    };
  });
  baseScores.sort((a, b) => b.score - a.score);

  const primaryBase = baseScores[0].part;
  const baseSet = new Set<string>([primaryBase.id]);

  // If there are stacked upper pieces AND multiple ground-layer base pieces that
  // each support upper pieces, keep all supporting ground pieces grounded.
  for (const entry of baseScores.slice(1)) {
    if ((supportCount.get(entry.part.id) || 0) > 0 && !supportedByAnother.has(entry.part.id)) {
      baseSet.add(entry.part.id);
    }
  }

  const baseParts = parts.filter((p) => baseSet.has(p.id));
  const attachedParts = parts.filter((p) => !baseSet.has(p.id));
  if (attachedParts.length === 0) return {};

  // Evaluate outermost, non-supporting pieces first (smaller volume as tie-breaker) so multi-layer
  // stacks keep lower layers grounded and lift only unblocked individual leaf piece(s).
  const orderedAttached = [...attachedParts].sort((a, b) => {
    const supDiff = (supportCount.get(a.id) || 0) - (supportCount.get(b.id) || 0);
    if (supDiff !== 0) return supDiff;
    const outerDiff = isBottomView
      ? a.box.min[1] - b.box.min[1]
      : b.box.max[1] - a.box.max[1];
    if (Math.abs(outerDiff) > 2) return outerDiff;
    return boxVolume(a.box) - boxVolume(b.box);
  });

  const out: Record<string, AutoPartOffset> = {};
  const acceptedParts: PlacementPartInput[] = [];
  const acceptedShiftedBoxes: PlacementAABB[] = [];
  const acceptedShiftedObstacles: PlacementPartInput[] = [];

  for (const p of orderedAttached) {
    if (acceptedParts.length >= MAX_FIRST_STEP_LATERAL_OFFSETS) break;
    // Never offset two physically touching bricks together as a floating cluster
    if (acceptedParts.some((acc) => boxesWithinMargin(p.box, acc.box, CONTACT_EPS))) continue;

    const seatedRefs = parts.filter((q) => q.id !== p.id && !out[q.id]);
    const contacts = analyzeContacts(p, seatedRefs);
    if (contacts.touchingRefs.length === 0) continue;

    // Pieces merely sitting side-by-side next to another piece on the same plane without
    // vertical support, stud clutch, coaxial interlock, or side-mounted attachment stay grounded.
    const hasPhysicalAttachment =
      contacts.supportedFromBelow ||
      contacts.supportedFromAbove ||
      contacts.verticalCoaxial ||
      contacts.horizontalCoaxial ||
      contacts.studPullDir !== null ||
      contacts.clipPullDir !== null ||
      contacts.lateralCount > 0;
    if (!hasPhysicalAttachment) continue;

    const isStudDrivenLateral = contacts.studPullDir !== null && Math.abs(contacts.studPullDir[1]) < 0.94;
    const isClipDrivenLateral = contacts.clipPullDir !== null && Math.abs(contacts.clipPullDir[1]) < 0.94;
    const isLateral =
      isStudDrivenLateral ||
      isClipDrivenLateral ||
      (contacts.clipPullDir === null && contacts.lateralCount > 0 && !contacts.supportedFromBelow && !contacts.supportedFromAbove);
    const isCoaxialOrLateral = isLateral || contacts.clipPullDir !== null || contacts.verticalCoaxial || contacts.horizontalCoaxial;
    const stepCap = isCoaxialOrLateral ? MAX_FIRST_STEP_LATERAL_OFFSETS : MAX_FIRST_STEP_OFFSETS;
    if (acceptedParts.length >= stepCap) continue;
    const { preferred, fallbacks, preferShortestDir } = chooseInsertionDirs(
      contacts,
      cameraSide,
      isLateral,
      step.camera.az,
      p.headedShaftDir,
    );
    const otherSiblings = parts.filter((q) => q.id !== p.id && !baseSet.has(q.id));
    const visibleSiblings: Array<PlacementPartInput & { baseBox?: PlacementAABB }> = [
      ...otherSiblings.filter((q) => !out[q.id]),
      ...acceptedShiftedBoxes.map((sb, idx) => ({
        id: `__vis_shifted_${acceptedParts[idx].id}`,
        box: sb,
        baseBox: acceptedParts[idx].box,
        rgb: acceptedParts[idx].rgb,
      })),
    ];
    const coaxialAxis: 0 | 1 | 2 | null = contacts.clipPullDir !== null
      ? null
      : contacts.verticalCoaxial
        ? 1
        : contacts.horizontalCoaxial
          ? contacts.horizontalCoaxialAxis
          : null;
    if (isAmbiguousDepthThroughShaft(p, coaxialAxis, contacts.coaxialHostIds, seatedRefs)) {
      continue;
    }
    const resolved = resolveOffsetAlongAxis(
      p,
      preferred,
      fallbacks,
      baseParts,
      step.camera,
      contacts.touchingRefs,
      [...otherSiblings, ...acceptedShiftedObstacles],
      {
        preferShortestDir,
        studPullDir: contacts.studPullDir,
        engagedStudPoints: contacts.engagedStudPoints,
        engagedStudTips: contacts.engagedStudTips,
        coaxialAxis,
        coaxialHostIds: contacts.coaxialHostIds,
        clipHostIds: contacts.clipHostIds,
        visibleSiblings,
      },
    );
    if (!resolved) continue;

    const shifted = shiftBox(p.box, resolved.x, resolved.y, resolved.z);
    if (acceptedShiftedBoxes.some((sb) => boxesWithinMargin(shifted, sb, CONTACT_EPS))) continue;

    out[p.id] = resolved;
    acceptedParts.push(p);
    acceptedShiftedBoxes.push(shifted);
    acceptedShiftedObstacles.push({
      id: `__shifted_${p.id}`,
      box: expandBoxMargin(shifted, CONTACT_EPS * 0.5),
      rgb: p.rgb,
    });
  }

  if (acceptedParts.length >= 2) {
    const peerEntries = acceptedParts.map((part, idx) => ({
      part,
      shiftedBox: acceptedShiftedBoxes[idx],
    }));
    harmonizePeerOffsetHeights(peerEntries, out, baseParts, parts);
  }
  return out;
}

interface NoticeabilityCandidate {
  part: PlacementPartInput;
  score: number;
  contacts: ContactSummary;
  isLateral: boolean;
  isCoaxialOrLateral: boolean;
  occlusion: number;
  colorCamouflageOnly: boolean;
  extraHosts?: PlacementPartInput[];
}

/**
 * Evaluates a subsequent step (`prevParts.length > 0`) and returns clean,
 * non-clipping, non-occluding offsets for individual pieces that need arrows.
 *
 * Strict anti-cluster & non-occlusion invariants:
 * - Only loose pieces that directly contact `prevParts` (or a grounded same-step
 *   host brick for a horizontally embedded pin on imported steps) are eligible.
 * - Never pulls a piece out from underneath a sibling in the same step that
 *   depends on it for support.
 * - Never offsets two or more physically touching pieces together as a floating
 *   cluster (checked in both seated and shifted positions).
 * - Projects shifted pieces + arrow corridors into 2D orthographic screen space
 *   to prevent nearby offset placements from crowding or occluding each other.
 * - Rejects any offset whose swept withdrawal corridor passes through a sibling
 *   piece or non-coaxial obstacle.
 */
interface CoplanarSiblingInfo {
  sameSkuClusterSize: Map<string, number>;
  interiorSiblingIds: Set<string>;
}

function isSamePieceKind(a: PlacementPartInput, b: PlacementPartInput): boolean {
  if (a.sku && b.sku) return a.sku === b.sku;
  if (perceptualRgbDistance(a.rgb, b.rgb) >= 10) return false;
  const sa = boxSize(a.box);
  const sb = boxSize(b.box);
  return (
    Math.abs(sa[1] - sb[1]) <= 2 &&
    Math.abs(Math.max(sa[0], sa[2]) - Math.max(sb[0], sb[2])) <= 2 &&
    Math.abs(Math.min(sa[0], sa[2]) - Math.min(sb[0], sb[2])) <= 2
  );
}

/**
 * Analyzes horizontal coplanar adjacency among parts added in the same step:
 *   - `sameSkuClusterSize`: size of each part's connected component of coplanar
 *     horizontally touching identical siblings (e.g. an 8-piece grid of 1×2 plates).
 *   - `interiorSiblingIds`: parts flanked on opposite horizontal sides (`-X`/`+X`
 *     or `-Z`/`+Z`) or surrounded on ≥ 3 cardinal sides by coplanar same-step siblings.
 */
function analyzeCoplanarSiblingClusters(
  parts: ReadonlyArray<PlacementPartInput>,
): CoplanarSiblingInfo {
  const sameSkuClusterSize = new Map<string, number>();
  const interiorSiblingIds = new Set<string>();
  const n = parts.length;
  if (n < 2) return { sameSkuClusterSize, interiorSiblingIds };

  const sameAdj: number[][] = Array.from({ length: n }, () => []);
  // Bitmask per part: 1 = -X, 2 = +X, 4 = -Z, 8 = +Z
  const touchedSides = new Uint8Array(n);

  for (let i = 0; i < n; i++) {
    const a = parts[i];
    const ab = a.box;
    for (let j = i + 1; j < n; j++) {
      const b = parts[j];
      const bb = b.box;
      const ovY = overlap1D(ab.min[1], ab.max[1], bb.min[1], bb.max[1]);
      if (ovY <= 3) continue;
      const coplanarY =
        Math.abs(ab.min[1] - bb.min[1]) <= 2.5 ||
        Math.abs(ab.max[1] - bb.max[1]) <= 2.5;
      if (!coplanarY) continue;

      const ovX = overlap1D(ab.min[0], ab.max[0], bb.min[0], bb.max[0]);
      const ovZ = overlap1D(ab.min[2], ab.max[2], bb.min[2], bb.max[2]);
      const aTouchesNegX = ovZ >= 6 && Math.abs(ab.min[0] - bb.max[0]) <= CONTACT_EPS;
      const aTouchesPosX = ovZ >= 6 && Math.abs(bb.min[0] - ab.max[0]) <= CONTACT_EPS;
      const aTouchesNegZ = ovX >= 6 && Math.abs(ab.min[2] - bb.max[2]) <= CONTACT_EPS;
      const aTouchesPosZ = ovX >= 6 && Math.abs(bb.min[2] - ab.max[2]) <= CONTACT_EPS;

      if (!(aTouchesNegX || aTouchesPosX || aTouchesNegZ || aTouchesPosZ)) continue;

      if (aTouchesNegX) {
        touchedSides[i] |= 1;
        touchedSides[j] |= 2;
      }
      if (aTouchesPosX) {
        touchedSides[i] |= 2;
        touchedSides[j] |= 1;
      }
      if (aTouchesNegZ) {
        touchedSides[i] |= 4;
        touchedSides[j] |= 8;
      }
      if (aTouchesPosZ) {
        touchedSides[i] |= 8;
        touchedSides[j] |= 4;
      }

      if (isSamePieceKind(a, b)) {
        sameAdj[i].push(j);
        sameAdj[j].push(i);
      }
    }
  }

  for (let i = 0; i < n; i++) {
    const mask = touchedSides[i];
    const flankedX = (mask & 3) === 3;
    const flankedZ = (mask & 12) === 12;
    const sideCount = (mask & 1 ? 1 : 0) + (mask & 2 ? 1 : 0) + (mask & 4 ? 1 : 0) + (mask & 8 ? 1 : 0);
    if (flankedX || flankedZ || sideCount >= 3) {
      interiorSiblingIds.add(parts[i].id);
    }
  }

  const visited = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (visited[i]) continue;
    const comp: number[] = [];
    const stack = [i];
    visited[i] = 1;
    while (stack.length > 0) {
      const u = stack.pop()!;
      comp.push(u);
      for (const v of sameAdj[u]) {
        if (!visited[v]) {
          visited[v] = 1;
          stack.push(v);
        }
      }
    }
    for (const u of comp) {
      sameSkuClusterSize.set(parts[u].id, comp.length);
    }
  }

  return { sameSkuClusterSize, interiorSiblingIds };
}

function computeSubsequentStepOffsets(
  step: PlacementStepInput,
  prevParts: ReadonlyArray<PlacementPartInput>,
  builtBounds: PlacementAABB | null,
  options?: { skipColorCamouflage?: boolean; cameraRotated?: boolean },
): Record<string, AutoPartOffset> {
  if (step.parts.length === 0 || prevParts.length === 0 || !builtBounds) return {};

  const cameraSide = step.camera.side === 'bottom' ? 'bottom' : 'top';
  const isBottomView = cameraSide === 'bottom';
  const builtDiag = Math.max(20, boxDiag(builtBounds));
  const coplanarInfo = analyzeCoplanarSiblingClusters(step.parts);

  // Defense-in-depth for steps (e.g. imported manual steps) where a horizontal pin/axle
  // is present in the same step as the brick it embeds into: keep the host brick grounded
  // so the pin slides cleanly horizontally into its hole instead of clipping through it.
  const sameStepPinnedHosts = new Set<string>();
  const sameStepHostByPin = new Map<string, PlacementPartInput[]>();
  if (step.parts.length >= 2) {
    for (const part of step.parts) {
      const sibContacts = analyzeContacts(part, step.parts);
      if (!sibContacts.horizontalCoaxial) continue;
      const pVol = boxVolume(part.box);
      const hosts = sibContacts.touchingRefs.filter((sib) => {
        if (sib.id === part.id) return false;
        const ovX = overlap1D(part.box.min[0], part.box.max[0], sib.box.min[0], sib.box.max[0]);
        const ovY = overlap1D(part.box.min[1], part.box.max[1], sib.box.min[1], sib.box.max[1]);
        const ovZ = overlap1D(part.box.min[2], part.box.max[2], sib.box.min[2], sib.box.max[2]);
        return ovX > 1.5 && ovY > 3 && ovZ > 1.5 && pVol < boxVolume(sib.box) * 0.7;
      });
      if (hosts.length > 0) {
        sameStepHostByPin.set(part.id, hosts);
        for (const h of hosts) sameStepPinnedHosts.add(h.id);
      }
    }
  }

  const contactsById = new Map<string, ContactSummary>();
  for (const part of step.parts) {
    const extraHosts = sameStepHostByPin.get(part.id);
    const refPool = extraHosts ? [...prevParts, ...extraHosts] : prevParts;
    contactsById.set(part.id, analyzeContacts(part, refPool));
  }

  // Detect same-step vertical through-shaft + opposite-side retaining collar pairs
  // (e.g. a headless vertical axle inserting from +Y through a prevParts host beam while
  // its retaining bush/collar threads on from -Y in the same step). Both move in opposite
  // directions along Y, so neither forms a floating cluster and both get clean opposing arrows.
  const oppositeCoaxialPartners = new Map<string, Set<string>>();
  const oppositeCoaxialCollarIds = new Set<string>();
  const ambiguousShaftCollarIds = new Set<string>();
  const linkOppositeCoaxial = (aId: string, bId: string) => {
    let sa = oppositeCoaxialPartners.get(aId);
    if (!sa) {
      sa = new Set<string>();
      oppositeCoaxialPartners.set(aId, sa);
    }
    sa.add(bId);
    let sb = oppositeCoaxialPartners.get(bId);
    if (!sb) {
      sb = new Set<string>();
      oppositeCoaxialPartners.set(bId, sb);
    }
    sb.add(aId);
  };
  if (step.parts.length >= 2) {
    for (const shaft of step.parts) {
      const sc = contactsById.get(shaft.id)!;
      if (
        !sc.verticalCoaxial ||
        sc.verticalCoaxialTopBlocked ||
        sc.verticalCoaxialBotBlocked ||
        sc.coaxialHostIds.size === 0
      ) {
        continue;
      }
      const ss = boxSize(shaft.box);
      if (ss[1] <= Math.max(ss[0], ss[2]) * 1.3) continue;
      const hostParts = prevParts.filter((p) => sc.coaxialHostIds.has(p.id));
      if (hostParts.length === 0) continue;
      const shaftIsAmbiguousDepth = isAmbiguousDepthThroughShaft(shaft, 1, sc.coaxialHostIds, hostParts);
      let hostMinY = Infinity;
      let hostMaxY = -Infinity;
      for (const h of hostParts) {
        if (h.box.min[1] < hostMinY) hostMinY = h.box.min[1];
        if (h.box.max[1] > hostMaxY) hostMaxY = h.box.max[1];
      }
      const shaftPullSign =
        shaft.headedShaftDir && Math.abs(shaft.headedShaftDir[1]) >= 0.85
          ? shaft.headedShaftDir[1] >= 0
            ? 1
            : -1
          : isBottomView
            ? -1
            : 1;
      for (const collar of step.parts) {
        if (collar.id === shaft.id) continue;
        const cs = boxSize(collar.box);
        if (cs[1] >= ss[1] * 0.7) continue;
        if (
          Math.abs(collar.box.center[0] - shaft.box.center[0]) > 6 ||
          Math.abs(collar.box.center[2] - shaft.box.center[2]) > 6
        ) {
          continue;
        }
        if (overlap1D(collar.box.min[1], collar.box.max[1], shaft.box.min[1], shaft.box.max[1]) <= 3.0) {
          continue;
        }
        if (shaftIsAmbiguousDepth) {
          ambiguousShaftCollarIds.add(collar.id);
          continue;
        }
        const isOppositeSide =
          shaftPullSign > 0
            ? collar.box.max[1] <= hostMinY + CONTACT_EPS
            : collar.box.min[1] >= hostMaxY - CONTACT_EPS;
        if (!isOppositeSide) continue;

        linkOppositeCoaxial(shaft.id, collar.id);
        oppositeCoaxialCollarIds.add(collar.id);
        const cc = contactsById.get(collar.id)!;
        cc.verticalCoaxial = true;
        if (shaftPullSign > 0) {
          cc.verticalCoaxialTopBlocked = true;
          cc.verticalCoaxialBotBlocked = false;
        } else {
          cc.verticalCoaxialBotBlocked = true;
          cc.verticalCoaxialTopBlocked = false;
        }
        for (const h of hostParts) {
          cc.coaxialHostIds.add(h.id);
          if (!cc.touchingRefs.some((r) => r.id === h.id)) {
            cc.touchingRefs.push(h);
          }
        }
      }
    }
  }

  const candidates: NoticeabilityCandidate[] = [];

  for (const part of step.parts) {
    if (sameStepPinnedHosts.has(part.id)) continue;

    const extraHosts = sameStepHostByPin.get(part.id);
    const contacts = contactsById.get(part.id)!;
    // Must directly attach to the already-built model (or a grounded same-step pin host);
    // pieces resting solely on another new piece in this step belong to an in-step stack,
    // and pieces merely sitting side-by-side on the same plane without clutch/interlock stay grounded.
    if (contacts.touchingRefs.length === 0) continue;
    const hasPhysicalAttachment =
      contacts.supportedFromBelow ||
      contacts.supportedFromAbove ||
      contacts.verticalCoaxial ||
      contacts.horizontalCoaxial ||
      contacts.studPullDir !== null ||
      contacts.lateralCount > 0;
    if (!hasPhysicalAttachment) continue;

    // Never pull `part` away if another sibling in this step touches `part` and has
    // no direct contact with `prevParts` (pulling `part` would leave that sibling floating),
    // unless `part` itself is a horizontal pin embedding into its grounded same-step host.
    if (!extraHosts) {
      let hasDependentSibling = false;
      let stackedOnSibling = false;
      for (const sib of step.parts) {
        if (sib.id === part.id) continue;
        if (oppositeCoaxialPartners.get(part.id)?.has(sib.id)) continue;
        if (!boxesWithinMargin(part.box, sib.box, CONTACT_EPS)) continue;
        const sibContacts = contactsById.get(sib.id)!;
        if (sibContacts.touchingRefs.length === 0) {
          hasDependentSibling = true;
          break;
        }
        // Check if `sib` vertically supports `part` along the build axis while `part` lacks
        // vertical support from `prevParts` on that same side (i.e. stacked onto a same-step brick).
        // Coaxial sleeves threaded onto the same vertical shaft are supported by the shaft, not stacked bricks.
        const ovX = overlap1D(part.box.min[0], part.box.max[0], sib.box.min[0], sib.box.max[0]);
        const ovZ = overlap1D(part.box.min[2], part.box.max[2], sib.box.min[2], sib.box.max[2]);
        if (!contacts.verticalCoaxial && ovX > 2 && ovZ > 2) {
          if (
            isBottomView &&
            !contacts.supportedFromAbove &&
            sib.box.min[1] >= part.box.max[1] - CONTACT_EPS &&
            sib.box.min[1] <= part.box.max[1] + SUPPORT_GAP_MAX
          ) {
            stackedOnSibling = true;
            break;
          }
          if (
            !isBottomView &&
            !contacts.supportedFromBelow &&
            part.box.min[1] >= sib.box.max[1] - CONTACT_EPS &&
            part.box.min[1] <= sib.box.max[1] + SUPPORT_GAP_MAX
          ) {
            stackedOnSibling = true;
            break;
          }
        }
      }
      if (hasDependentSibling || stackedOnSibling) continue;
    }

    const partCoaxialAxis: 0 | 1 | 2 | null = contacts.clipPullDir !== null
      ? null
      : contacts.verticalCoaxial
        ? 1
        : contacts.horizontalCoaxial
          ? contacts.horizontalCoaxialAxis
          : null;
    if (ambiguousShaftCollarIds.has(part.id)) {
      continue;
    }
    const hostPool = extraHosts ? [...prevParts, ...extraHosts] : prevParts;
    if (
      isAmbiguousDepthThroughShaft(part, partCoaxialAxis, contacts.coaxialHostIds, hostPool)
    ) {
      continue;
    }

    const s = boxSize(part.box);
    const diag = boxDiag(part.box);
    const vol = boxVolume(part.box);
    const relDiag = diag / builtDiag;
    const maxHoriz = Math.max(s[0], s[2]);
    const minHoriz = Math.min(s[0], s[2]);
    const height = s[1];

    const isStudDrivenVertical = contacts.studPullDir !== null && Math.abs(contacts.studPullDir[1]) >= 0.94;
    const isStudDrivenLateral = contacts.studPullDir !== null && Math.abs(contacts.studPullDir[1]) < 0.94;
    const isClipDrivenLateral = contacts.clipPullDir !== null && Math.abs(contacts.clipPullDir[1]) < 0.94;
    const isLateral =
      isStudDrivenLateral ||
      isClipDrivenLateral ||
      (!isStudDrivenVertical &&
        contacts.clipPullDir === null &&
        contacts.lateralCount > 0 &&
        !contacts.supportedFromBelow &&
        !contacts.supportedFromAbove);
    const isPureClipSnap = contacts.clipPullDir !== null && contacts.studPullDir === null;
    const isCoaxialOrLateral = isLateral || isPureClipSnap || contacts.verticalCoaxial || contacts.horizontalCoaxial;

    // 1. Lateral / horizontal insertion or coaxial through-hole/sleeve insertion (pins, axles, bushes, beams, SNOT)
    let nonColorScore = 0;
    if (isCoaxialOrLateral) {
      // Sideways and coaxial insertions are hard to read from an isometric view without an arrow
      nonColorScore += 3.5;
    }

    // 1b. Opposite-side vertical attachment (e.g. hanging a brick underneath an overhang
    //     while viewing from top, or capping from above while viewing from bottom).
    const isOppositeSideVertical =
      !isCoaxialOrLateral &&
      ((!isBottomView && contacts.supportedFromAbove && !contacts.supportedFromBelow) ||
        (isBottomView && contacts.supportedFromBelow && !contacts.supportedFromAbove));
    if (isOppositeSideVertical) {
      nonColorScore += 2.4;
    }

    // 2. Partial occlusion from the step's actual camera view
    const occlusion = estimateCameraOcclusion(part.box, prevParts, step.camera.az, step.camera.el);
    if (occlusion >= 0.18) {
      nonColorScore += 2.2 + occlusion * 2.0;
    }

    // 3. Color camouflage: low-profile plates/tiles (height <= 14 LDU), compact 1-stud-wide
    //    bricks (1x1 or 1x2) on a much larger build, or narrow wall bricks placed immediately
    //    after a camera rotation, when resting predominantly on a same-color supporting surface.
    let colorScore = 0;
    if (!options?.skipColorCamouflage && prevParts.length >= 4) {
      const isLowProfileModest =
        height <= 14 &&
        (minHoriz <= 22 || (minHoriz <= 44 && maxHoriz <= 84 && relDiag < 0.42));
      const isCompactBrickCamo =
        height <= 30 && minHoriz <= 22 && maxHoriz <= 44 && relDiag < 0.28;
      const isPostRotationBrickCamo =
        Boolean(options?.cameraRotated) &&
        height <= 30 &&
        minHoriz <= 22 &&
        maxHoriz <= 84 &&
        relDiag < 0.42;
      if (isLowProfileModest || isCompactBrickCamo || isPostRotationBrickCamo) {
        const partSubs = part.subBoxes && part.subBoxes.length > 0 ? part.subBoxes : [part.box];
        const checkSide = (side: 'below' | 'above'): { total: number; same: number; minDist: number } => {
          let total = 0;
          let same = 0;
          let minDist = Infinity;
          for (const ref of contacts.touchingRefs) {
            const refSubs = ref.subBoxes && ref.subBoxes.length > 0 ? ref.subBoxes : [ref.box];
            let refArea = 0;
            for (const pb of partSubs) {
              for (const rsb of refSubs) {
                const sovX = overlap1D(pb.min[0], pb.max[0], rsb.min[0], rsb.max[0]);
                const sovZ = overlap1D(pb.min[2], pb.max[2], rsb.min[2], rsb.max[2]);
                if (sovX <= 2 || sovZ <= 2) continue;
                const isSupport =
                  side === 'below'
                    ? pb.min[1] >= rsb.max[1] - CONTACT_EPS && pb.min[1] <= rsb.max[1] + SUPPORT_GAP_MAX
                    : rsb.min[1] >= pb.max[1] - CONTACT_EPS && rsb.min[1] <= pb.max[1] + SUPPORT_GAP_MAX;
                if (isSupport) refArea += sovX * sovZ;
              }
            }
            if (refArea <= 0) continue;
            total += refArea;
            const d = perceptualRgbDistance(part.rgb, ref.rgb);
            if (d < SAME_COLOR_DIST_THRESHOLD) {
              same += refArea;
              if (d < minDist) minDist = d;
            }
          }
          return { total, same, minDist };
        };
        const primary = checkSide(isBottomView ? 'above' : 'below');
        const sup = primary.total > 0 ? primary : checkSide(isBottomView ? 'below' : 'above');
        const footprintArea = s[0] * s[2];
        if (
          sup.total > 0 &&
          sup.same >= sup.total * 0.45 &&
          sup.same >= footprintArea * 0.35 &&
          sup.minDist < SAME_COLOR_DIST_THRESHOLD
        ) {
          colorScore += 1.8 + (1 - sup.minDist / SAME_COLOR_DIST_THRESHOLD) * 0.8;
        }
      }
    }

    // 4. Truly tiny detail (e.g. 1x1 plate/tile/stud/clip, NOT full-height 1x2 bricks) on a much larger model
    const isTinyPiece = maxHoriz <= 24 && height <= 18 && vol <= 8500;
    if (prevParts.length >= 4 && isTinyPiece && relDiag < 0.22) {
      nonColorScore += 1.6 + Math.max(0, 0.22 - relDiag) * 4.0;
    }

    // Never lift an interior non-coaxial piece out of the middle of coplanar same-step
    // siblings (flanked on opposite sides or surrounded on >= 3 sides), and never offset
    // pieces in a contrasting contiguous cluster of 3+ identical upright pieces — the
    // cluster's combined footprint is already visually clear without arrow clutter.
    if (!isCoaxialOrLateral && occlusion < 0.55) {
      if (coplanarInfo.interiorSiblingIds.has(part.id)) continue;
      if (colorScore === 0 && (coplanarInfo.sameSkuClusterSize.get(part.id) ?? 1) >= 3) continue;
    }

    const score = nonColorScore + colorScore;
    if (score >= 1.5) {
      const colorCamouflageOnly = colorScore > 0 && nonColorScore < 1.5;
      candidates.push({ part, score, contacts, isLateral, isCoaxialOrLateral, occlusion, colorCamouflageOnly, extraHosts });
    }
  }

  if (candidates.length === 0) return {};

  // Peer-group consistency (official manual craft):
  // Never cherry-pick a random subset of identical non-lateral, non-heavily-occluded parts
  // in the same step (e.g. floating 2 of 7 identical grille tiles or 1 of 2 identical hinges
  // while their identical twins sit flat). Lateral/coaxial insertions and heavily occluded
  // parts (>= 45% hidden) remain individually eligible.
  const HEAVY_OCCLUSION_THRESHOLD = 0.45;
  const candidateById = new Map<string, NoticeabilityCandidate>(candidates.map((c) => [c.part.id, c]));
  const stepPartsBySku = new Map<string, PlacementPartInput[]>();
  for (const part of step.parts) {
    if (!part.sku) continue;
    const peerKey = `${part.sku}|${part.rgb[0]},${part.rgb[1]},${part.rgb[2]}`;
    let group = stepPartsBySku.get(peerKey);
    if (!group) {
      group = [];
      stepPartsBySku.set(peerKey, group);
    }
    group.push(part);
  }
  const suppressedPeerIds = new Set<string>();
  for (const peers of stepPartsBySku.values()) {
    if (peers.length < 2) continue;
    const normalPeers = peers.filter((p) => {
      const cand = candidateById.get(p.id);
      return !cand || (!cand.isCoaxialOrLateral && cand.occlusion < HEAVY_OCCLUSION_THRESHOLD);
    });
    if (normalPeers.length < 2) continue;
    if (normalPeers.length > MAX_SUBSEQUENT_STEP_OFFSETS) {
      for (const p of normalPeers) suppressedPeerIds.add(p.id);
      continue;
    }
    // normalPeers.length === 2: suppress touching twins or asymmetric 1-of-2 candidates
    const [pA, pB] = normalPeers;
    if (
      boxesWithinMargin(pA.box, pB.box, CONTACT_EPS) ||
      !candidateById.has(pA.id) ||
      !candidateById.has(pB.id)
    ) {
      suppressedPeerIds.add(pA.id);
      suppressedPeerIds.add(pB.id);
    }
  }
  if (suppressedPeerIds.size > 0) {
    for (let i = candidates.length - 1; i >= 0; i--) {
      if (suppressedPeerIds.has(candidates[i].part.id)) {
        candidates.splice(i, 1);
      }
    }
    if (candidates.length === 0) return {};
  }

  // Sort highest noticeability need first (mandatory lateral/coaxial insertions lead;
  // through-shafts resolve before their opposite-side retaining collars)
  candidates.sort(
    (a, b) =>
      (b.isCoaxialOrLateral ? 1 : 0) - (a.isCoaxialOrLateral ? 1 : 0) ||
      (oppositeCoaxialCollarIds.has(a.part.id) ? 1 : 0) - (oppositeCoaxialCollarIds.has(b.part.id) ? 1 : 0) ||
      b.score - a.score,
  );

  const out: Record<string, AutoPartOffset> = {};
  const accepted: Array<{
    part: PlacementPartInput;
    shiftedBox: PlacementAABB;
    screenRect: ScreenRect2D;
    isCoaxialOrLateral: boolean;
  }> = [];
  const acceptedShiftedObstacles: PlacementPartInput[] = [];

  for (const c of candidates) {
    const cap = c.isCoaxialOrLateral
      ? MAX_SUBSEQUENT_STEP_LATERAL_OFFSETS
      : MAX_SUBSEQUENT_STEP_OFFSETS;
    if (accepted.length >= cap) continue;

    const coaxialAxis: 0 | 1 | 2 | null = c.contacts.clipPullDir !== null
      ? null
      : c.contacts.verticalCoaxial
        ? 1
        : c.contacts.horizontalCoaxial
          ? c.contacts.horizontalCoaxialAxis
          : null;
    const coaxialSiblingIds = new Set<string>();
    const oppPartners = oppositeCoaxialPartners.get(c.part.id);
    if (oppPartners) {
      for (const pid of oppPartners) coaxialSiblingIds.add(pid);
    }
    if (coaxialAxis !== null && c.contacts.coaxialHostIds.size > 0) {
      const perpA = (coaxialAxis + 1) % 3;
      const perpB = (coaxialAxis + 2) % 3;
      for (const other of candidates) {
        if (other.part.id === c.part.id) continue;
        const otherAxis: 0 | 1 | 2 | null = other.contacts.verticalCoaxial
          ? 1
          : other.contacts.horizontalCoaxial
            ? other.contacts.horizontalCoaxialAxis
            : null;
        if (otherAxis !== coaxialAxis) continue;
        // Two parts are only genuinely coaxial siblings (stacked on the same shaft/hole line)
        // when their projections overlap on BOTH axes perpendicular to `coaxialAxis`.
        // Side-by-side parts sharing a wide host are parallel peers, NEVER coaxial siblings.
        const ovPerpA = overlap1D(
          c.part.box.min[perpA],
          c.part.box.max[perpA],
          other.part.box.min[perpA],
          other.part.box.max[perpA],
        );
        const ovPerpB = overlap1D(
          c.part.box.min[perpB],
          c.part.box.max[perpB],
          other.part.box.min[perpB],
          other.part.box.max[perpB],
        );
        if (ovPerpA <= 2 || ovPerpB <= 2) continue;
        for (const hid of other.contacts.coaxialHostIds) {
          if (c.contacts.coaxialHostIds.has(hid)) {
            coaxialSiblingIds.add(other.part.id);
            break;
          }
        }
      }
    }

    // Never offset two or more physically touching bricks together as a floating cluster
    // (exception: coaxial sleeves threaded onto the same shaft stack cleanly along the shaft).
    if (accepted.some((acc) => !coaxialSiblingIds.has(acc.part.id) && boxesWithinMargin(c.part.box, acc.part.box, CONTACT_EPS))) {
      continue;
    }

    const extraHostIds = new Set((c.extraHosts ?? []).map((h) => h.id));
    const baseObstacles = c.extraHosts ? [...prevParts, ...c.extraHosts] : prevParts;
    const otherSiblings = step.parts.filter(
      (p) => p.id !== c.part.id && !extraHostIds.has(p.id) && !(oppPartners?.has(p.id) && Boolean(out[p.id])),
    );
    const visibleSiblings: Array<PlacementPartInput & { baseBox?: PlacementAABB }> = [
      ...otherSiblings.filter((p) => !out[p.id]),
      ...accepted.map((acc) => ({
        id: `__vis_shifted_${acc.part.id}`,
        box: acc.shiftedBox,
        baseBox: acc.part.box,
        rgb: acc.part.rgb,
      })),
    ];

    const { preferred, fallbacks, preferShortestDir } = chooseInsertionDirs(
      c.contacts,
      cameraSide,
      c.isLateral,
      step.camera.az,
      c.part.headedShaftDir,
    );
    const resolved = resolveOffsetAlongAxis(
      c.part,
      preferred,
      fallbacks,
      baseObstacles,
      step.camera,
      c.contacts.touchingRefs,
      [...otherSiblings, ...acceptedShiftedObstacles],
      {
        preferShortestDir,
        studPullDir: c.contacts.studPullDir,
        engagedStudPoints: c.contacts.engagedStudPoints,
        engagedStudTips: c.contacts.engagedStudTips,
        coaxialAxis,
        coaxialHostIds: c.contacts.coaxialHostIds,
        clipHostIds: c.contacts.clipHostIds,
        visibleSiblings,
        ...(coaxialSiblingIds.size > 0 ? { coaxialSiblingIds } : {}),
      },
    );
    if (!resolved) continue;

    const shiftedBox = shiftBox(c.part.box, resolved.x, resolved.y, resolved.z);
    if (accepted.some((acc) => boxesWithinMargin(shiftedBox, acc.shiftedBox, CONTACT_EPS))) {
      continue;
    }

    // Project shifted piece + its arrow corridor onto 2D orthographic screen plane
    // to prevent nearby offset placements from crowding or occluding each other.
    const liftedScreen = projectBoxToScreen2D(shiftedBox, step.camera.az, step.camera.el);
    const corridorScreen = projectBoxToScreen2D(
      unionBox(c.part.box, shiftedBox),
      step.camera.az,
      step.camera.el,
    );
    const { viewDir } = cameraBasis(step.camera.az, step.camera.el);
    let crowdsExisting = false;
    for (const acc of accepted) {
      if (!c.isCoaxialOrLateral) {
        if (screenRectsOverlap(corridorScreen, acc.screenRect, 6)) {
          crowdsExisting = true;
          break;
        }
      } else if (screenRectsOverlap(liftedScreen, acc.screenRect, 2)) {
        // For lateral/coaxial peers (e.g. adjacent tall window panes along the same wall),
        // axis-aligned 2D screen AABBs of tilted rectangles can overlap even with zero true
        // silhouette overlap; verify actual orthographic sightline occlusion before rejecting.
        const occNewByAcc = estimateBoxOcclusionBySingle(shiftedBox, acc.shiftedBox, viewDir);
        const occAccByNew = estimateBoxOcclusionBySingle(acc.shiftedBox, shiftedBox, viewDir);
        if (occNewByAcc >= 0.12 || occAccByNew >= 0.12) {
          crowdsExisting = true;
          break;
        }
      }
    }
    if (crowdsExisting) continue;

    if (c.colorCamouflageOnly) {
      resolved.colorCamouflageOnly = true;
    }
    out[c.part.id] = resolved;
    accepted.push({
      part: c.part,
      shiftedBox,
      screenRect: c.isCoaxialOrLateral ? liftedScreen : corridorScreen,
      isCoaxialOrLateral: c.isCoaxialOrLateral,
    });
    acceptedShiftedObstacles.push({
      id: `__shifted_${c.part.id}`,
      box: expandBoxMargin(shiftedBox, CONTACT_EPS * 0.5),
      rgb: c.part.rgb,
    });
  }

  if (accepted.length >= 2) {
    harmonizePeerOffsetHeights(accepted, out, prevParts, step.parts);
  }

  return out;
}

/**
 * Harmonizes offset magnitudes for parallel (non-coaxial) peer parts moving in the exact
 * same direction with matching thickness along that axis so side-by-side pieces align cleanly
 * instead of staggering at different heights. Truly coaxial siblings stacked along the same
 * shaft/hole line (overlapping on both perpendicular axes) are intentionally left staggered.
 */
function harmonizePeerOffsetHeights(
  accepted: Array<{ part: PlacementPartInput; shiftedBox: PlacementAABB }>,
  out: Record<string, AutoPartOffset>,
  prevParts: ReadonlyArray<PlacementPartInput>,
  stepParts: ReadonlyArray<PlacementPartInput>,
): void {
  const areCoaxialAlongDir = (a: PlacementAABB, b: PlacementAABB, dir: Vec3): boolean => {
    const ax = Math.abs(dir[0]);
    const ay = Math.abs(dir[1]);
    const az = Math.abs(dir[2]);
    if (Math.max(ax, ay, az) < 0.94) return false;
    const axis = ax >= ay && ax >= az ? 0 : (ay >= az ? 1 : 2);
    const perpA = (axis + 1) % 3;
    const perpB = (axis + 2) % 3;
    return (
      overlap1D(a.min[perpA], a.max[perpA], b.min[perpA], b.max[perpA]) > 2 &&
      overlap1D(a.min[perpB], a.max[perpB], b.min[perpB], b.max[perpB]) > 2
    );
  };

  for (let i = 0; i < accepted.length; i++) {
    const a = accepted[i];
    const oa = out[a.part.id];
    if (!oa) continue;
    const magA = Math.hypot(oa.x, oa.y, oa.z);
    if (magA < 6) continue;
    const dirA: Vec3 = [oa.x / magA, oa.y / magA, oa.z / magA];
    const sA = boxSize(a.part.box);
    const dimA = Math.abs(dirA[0]) * sA[0] + Math.abs(dirA[1]) * sA[1] + Math.abs(dirA[2]) * sA[2];
    let targetMag = magA;
    for (let j = 0; j < accepted.length; j++) {
      if (i === j) continue;
      const b = accepted[j];
      const ob = out[b.part.id];
      if (!ob) continue;
      const magB = Math.hypot(ob.x, ob.y, ob.z);
      if (magB <= targetMag + 1) continue;
      const dirB: Vec3 = [ob.x / magB, ob.y / magB, ob.z / magB];
      if (dirA[0] * dirB[0] + dirA[1] * dirB[1] + dirA[2] * dirB[2] < 0.98) continue;
      if (areCoaxialAlongDir(a.part.box, b.part.box, dirA)) continue;
      const sB = boxSize(b.part.box);
      const dimB = Math.abs(dirB[0]) * sB[0] + Math.abs(dirB[1]) * sB[1] + Math.abs(dirB[2]) * sB[2];
      if (Math.abs(dimA - dimB) > 4) continue;
      targetMag = magB;
    }
    if (targetMag > magA + 1) {
      const nx = Math.round(dirA[0] * targetMag);
      const ny = Math.round(dirA[1] * targetMag);
      const nz = Math.round(dirA[2] * targetMag);
      const candBox = shiftBox(a.part.box, nx, ny, nz);
      const swept = unionBox(a.part.box, candBox);
      const hitsPrev = prevParts.some((p) => boxesIntersectStrict(candBox, p.box, 1.5));
      const hitsSeatedSib = stepParts.some(
        (sp) => sp.id !== a.part.id && !out[sp.id] && boxesIntersectStrict(swept, sp.box, 1.5),
      );
      const hitsAcc = accepted.some(
        (acc) => acc.part.id !== a.part.id && boxesWithinMargin(candBox, acc.shiftedBox, CONTACT_EPS),
      );
      if (!hitsPrev && !hitsSeatedSib && !hitsAcc) {
        out[a.part.id] = { ...oa, x: nx, y: ny, z: nz };
        a.shiftedBox = candBox;
      }
    }
  }
}

/**
 * Filters a step's automatic placement offsets when same-color camouflage offsets
 * are suppressed (e.g. while Fade Earlier Parts is active).
 */
export function filterAutoPartOffsets<T extends { colorCamouflageOnly?: boolean }>(
  offsets: Record<string, T> | null | undefined,
  skipColorCamouflage: boolean,
): Record<string, T> | null {
  if (!offsets) return null;
  if (!skipColorCamouflage) return offsets;
  const out: Record<string, T> = {};
  let count = 0;
  for (const [id, off] of Object.entries(offsets)) {
    if (off && off.colorCamouflageOnly) continue;
    out[id] = off;
    count++;
  }
  return count > 0 ? out : null;
}

/**
 * Computes automatic LEGO-style placement offsets for every step in a single
 * continuous build sequence (a submodel chapter or a main/bag/join section).
 *
 * Returns a Map from `step.id` to `Record<partId, AutoPartOffset>`.
 * Steps with no auto offsets are omitted from the map.
 */
export function computeAutoPlacementOffsetsForSequence(
  steps: ReadonlyArray<PlacementStepInput>,
  options?: { skipColorCamouflage?: boolean },
): Map<string, Record<string, AutoPartOffset>> {
  const result = new Map<string, Record<string, AutoPartOffset>>();
  const prevParts: PlacementPartInput[] = [];
  let builtBounds: PlacementAABB | null = null;

  let prevCamera: PlacementStepInput['camera'] | null = null;

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    const azDiffRaw = prevCamera ? Math.abs((((step.camera.az - prevCamera.az) % 360) + 540) % 360 - 180) : 0;
    const cameraRotated = Boolean(
      prevCamera &&
      (azDiffRaw >= 15 || (step.camera.side ?? 'top') !== (prevCamera.side ?? 'top')),
    );
    if (!step.skip && step.parts.length > 0) {
      const offsets =
        prevParts.length === 0
          ? computeFirstStepOffsets(step)
          : computeSubsequentStepOffsets(step, prevParts, builtBounds, { ...options, cameraRotated });
      if (Object.keys(offsets).length > 0) {
        result.set(step.id, offsets);
      }
    }

    for (const p of step.parts) {
      prevParts.push(p);
      builtBounds = expandBounds(builtBounds, p.box);
    }
    prevCamera = step.camera;
  }

  return result;
}

export interface CoaxialPinHoleResult {
  arrows: PlacementArrowSegment[];
  /** Minimum offset magnitude along the insertion axis so every hole clears its axle tip cleanly. */
  requiredMag: number;
  /** World AABBs of stationary coaxial shafts/pins involved in these connections. */
  stationaryShaftBoxes: PlacementAABB[];
}

function isSlenderShaftAlongAxis(b: PlacementAABB, axis: number): boolean {
  const s = boxSize(b);
  const perpA = (axis + 1) % 3;
  const perpB = (axis + 2) % 3;
  const maxPerp = Math.max(s[perpA], s[perpB]);
  return maxPerp <= 16.5 && s[axis] >= 16 && s[axis] >= maxPerp * 1.4;
}

function hostWrapsShaftPerp(hostBox: PlacementAABB, shaftBox: PlacementAABB, axis: number): boolean {
  const hs = boxSize(hostBox);
  const ss = boxSize(shaftBox);
  const perpA = (axis + 1) % 3;
  const perpB = (axis + 2) % 3;
  if (Math.max(hs[perpA], hs[perpB]) < Math.max(ss[perpA], ss[perpB]) + 4) return false;
  return (
    shaftBox.center[perpA] >= hostBox.min[perpA] + 1.5 &&
    shaftBox.center[perpA] <= hostBox.max[perpA] - 1.5 &&
    shaftBox.center[perpB] >= hostBox.min[perpB] + 1.5 &&
    shaftBox.center[perpB] <= hostBox.max[perpB] - 1.5
  );
}

/**
 * Returns true when `part` is a headless (unstopped) slender shaft passing coaxially
 * through its host(s) along `coaxialAxis` and protruding strictly from BOTH ends of
 * the combined host span. Lifting such a shaft out of its hole with an insertion arrow
 * hides its seated insertion depth (neither end is flush and there is no head/stop),
 * so rendering it seated without an arrow makes the required depth immediately clear.
 */
function isAmbiguousDepthThroughShaft(
  part: PlacementPartInput,
  coaxialAxis: 0 | 1 | 2 | null,
  coaxialHostIds: ReadonlySet<string>,
  hostPool: ReadonlyArray<PlacementPartInput>,
): boolean {
  if (coaxialAxis === null || coaxialHostIds.size === 0) return false;
  // Asymmetric headed fasteners (towball pins, stop axles, headed pins) have a physical
  // stop collar/head that unambiguously determines insertion depth.
  if (part.headedShaftDir && Math.abs(part.headedShaftDir[coaxialAxis]) >= 0.85) {
    return false;
  }
  if (!isSlenderShaftAlongAxis(part.box, coaxialAxis)) return false;

  let hostMin = Infinity;
  let hostMax = -Infinity;
  let foundWrappingHost = false;
  for (let i = 0; i < hostPool.length; i++) {
    const h = hostPool[i];
    if (!coaxialHostIds.has(h.id)) continue;
    if (!hostWrapsShaftPerp(h.box, part.box, coaxialAxis)) continue;
    foundWrappingHost = true;
    if (h.box.min[coaxialAxis] < hostMin) hostMin = h.box.min[coaxialAxis];
    if (h.box.max[coaxialAxis] > hostMax) hostMax = h.box.max[coaxialAxis];
  }
  if (!foundWrappingHost) return false;

  const protrudeNeg = hostMin - part.box.min[coaxialAxis];
  const protrudePos = part.box.max[coaxialAxis] - hostMax;
  return protrudeNeg > 3.5 && protrudePos > 3.5;
}

/**
 * Purely geometric detector for coaxial Technic pin/axle-to-hole engagements between
 * `movingParts` (a single part or a rigid sub-module) and `stationaryParts` (`prevParts`)
 * along a cardinal offset vector `offset`.
 *
 * Returns dedicated arrow segments spanning cleanly along each shaft's centerline between
 * the protruding tip of the axle/pin and the top/entry face of the hole it enters,
 * pointing in the direction of assembly motion (`-offset`).
 */
export function detectCoaxialPinHoleArrows(
  movingParts: ReadonlyArray<PlacementPartInput>,
  stationaryParts: ReadonlyArray<PlacementPartInput>,
  offset: readonly [number, number, number],
  minGap = MIN_CORRIDOR_ARROW_GAP,
): CoaxialPinHoleResult {
  const mag = Math.hypot(offset[0], offset[1], offset[2]);
  if (mag < 6 || movingParts.length === 0 || stationaryParts.length === 0) {
    return { arrows: [], requiredMag: 0, stationaryShaftBoxes: [] };
  }
  const ux = offset[0] / mag;
  const uy = offset[1] / mag;
  const uz = offset[2] / mag;
  const ax = Math.abs(ux);
  const ay = Math.abs(uy);
  const az = Math.abs(uz);
  if (Math.max(ax, ay, az) < 0.94) {
    return { arrows: [], requiredMag: 0, stationaryShaftBoxes: [] };
  }
  const axis = ax >= ay && ax >= az ? 0 : (ay >= az ? 1 : 2);
  const sign = offset[axis] >= 0 ? 1 : -1;
  const perpA = (axis + 1) % 3;
  const perpB = (axis + 2) % 3;

  type ShaftEntry = {
    kind: 'stationary_shaft' | 'moving_shaft';
    cA: number;
    cB: number;
    /** Moving endpoint coordinate along `axis` BEFORE applying `offset[axis]`. */
    movingSeatedAxis: number;
    /** Stationary endpoint coordinate along `axis`. */
    stationaryAxis: number;
    shaftBox: PlacementAABB;
  };
  const byLine = new Map<string, ShaftEntry>();

  for (let i = 0; i < movingParts.length; i++) {
    const mp = movingParts[i];
    const mb = mp.box;
    for (let j = 0; j < stationaryParts.length; j++) {
      const sp = stationaryParts[j];
      if (sp.id === mp.id) continue;
      const sb = sp.box;
      const ovAlong = overlap1D(mb.min[axis], mb.max[axis], sb.min[axis], sb.max[axis]);
      if (ovAlong <= 4.5) continue;
      const ovA = overlap1D(mb.min[perpA], mb.max[perpA], sb.min[perpA], sb.max[perpA]);
      const ovB = overlap1D(mb.min[perpB], mb.max[perpB], sb.min[perpB], sb.max[perpB]);
      if (ovA <= 1.5 || ovB <= 1.5) continue;

      if (isSlenderShaftAlongAxis(sb, axis) && hostWrapsShaftPerp(mb, sb, axis)) {
        // Case A: stationary axle/pin enters a hole in moving part `mp`
        const axleTip = sign > 0 ? sb.max[axis] : sb.min[axis];
        const holeEntry = sign > 0 ? mb.min[axis] : mb.max[axis];
        const key = `S:${Math.round(sb.center[perpA] / 4)},${Math.round(sb.center[perpB] / 4)}`;
        const prev = byLine.get(key);
        if (!prev) {
          byLine.set(key, {
            kind: 'stationary_shaft',
            cA: sb.center[perpA],
            cB: sb.center[perpB],
            movingSeatedAxis: holeEntry,
            stationaryAxis: axleTip,
            shaftBox: sb,
          });
        } else {
          // Outermost hole entry face (first face the axle enters during insertion)
          if ((holeEntry - prev.movingSeatedAxis) * -sign > 0) {
            prev.movingSeatedAxis = holeEntry;
          }
          // Outermost protruding axle tip facing the lifted part
          if ((axleTip - prev.stationaryAxis) * sign > 0) {
            prev.stationaryAxis = axleTip;
            prev.shaftBox = sb;
          }
        }
      } else if (isSlenderShaftAlongAxis(mb, axis) && hostWrapsShaftPerp(sb, mb, axis)) {
        // Case B: moving axle/pin enters a hole in stationary part `sp`
        const holeEntry = sign > 0 ? sb.max[axis] : sb.min[axis];
        const axleTip = sign > 0 ? mb.min[axis] : mb.max[axis];
        const key = `M:${Math.round(mb.center[perpA] / 4)},${Math.round(mb.center[perpB] / 4)}`;
        const prev = byLine.get(key);
        if (!prev) {
          byLine.set(key, {
            kind: 'moving_shaft',
            cA: mb.center[perpA],
            cB: mb.center[perpB],
            movingSeatedAxis: axleTip,
            stationaryAxis: holeEntry,
            shaftBox: mb,
          });
        } else {
          // Outermost stationary hole entry face
          if ((holeEntry - prev.stationaryAxis) * sign > 0) {
            prev.stationaryAxis = holeEntry;
          }
          // Leading tip of the moving axle
          if ((axleTip - prev.movingSeatedAxis) * -sign > 0) {
            prev.movingSeatedAxis = axleTip;
          }
        }
      }
    }
  }

  const arrows: PlacementArrowSegment[] = [];
  const stationaryShaftBoxes: PlacementAABB[] = [];
  let requiredMag = 0;

  for (const entry of byLine.values()) {
    const req = minGap + (entry.stationaryAxis - entry.movingSeatedAxis) * sign;
    if (req > requiredMag) requiredMag = req;
    if (entry.kind === 'stationary_shaft') {
      stationaryShaftBoxes.push(entry.shaftBox);
    }

    const fromAxis = entry.movingSeatedAxis + offset[axis];
    const toAxis = entry.stationaryAxis;
    if ((fromAxis - toAxis) * sign < 6) continue;

    const from: Vec3 = [0, 0, 0];
    const to: Vec3 = [0, 0, 0];
    from[perpA] = entry.cA;
    from[perpB] = entry.cB;
    from[axis] = fromAxis;
    to[perpA] = entry.cA;
    to[perpB] = entry.cB;
    to[axis] = toAxis;
    arrows.push({ from, to });
  }

  return { arrows, requiredMag, stationaryShaftBoxes };
}

function filterDistinctCoaxialArrows(
  coaxialArrows: ReadonlyArray<PlacementArrowSegment>,
  primarySegs: ReadonlyArray<PlacementArrowSegment>,
  axis: number,
): PlacementArrowSegment[] {
  const perpA = (axis + 1) % 3;
  const perpB = (axis + 2) % 3;
  return coaxialArrows.filter((ca) => {
    for (let i = 0; i < primarySegs.length; i++) {
      const ps = primarySegs[i];
      if (ps.isGuideLine) continue;
      const d = Math.hypot(ps.to[perpA] - ca.to[perpA], ps.to[perpB] - ca.to[perpB]);
      if (d < 5) return false;
    }
    return true;
  });
}

export interface InterlockingSocketResult {
  arrows: PlacementArrowSegment[];
  requiredMag: number;
  leadPart: PlacementPartInput | null;
}

/**
 * Detects non-shaft 3-axis interlocking socket/turntable/snap-ring connections (such as a 2×2
 * turntable flat base `27448` snapping into a 4×4 round plate opening `60474`, or a pivot/socket
 * coupler) between a moving subassembly and stationary prior parts along `offset`.
 *
 * Emits a single centered placement arrow per socket directly from the lifted connector's
 * mating face to the stationary socket's entry center, and computes a camera-aware lift
 * clearance so wide subassemblies (like wheeled bogies or turrets) uncover the mating socket
 * cleanly—matching official LEGO manual conventions.
 */
export function detectInterlockingSocketArrows(
  movingParts: ReadonlyArray<PlacementPartInput>,
  stationaryParts: ReadonlyArray<PlacementPartInput>,
  offset: readonly [number, number, number],
  camera?: { az: number; el: number },
): InterlockingSocketResult {
  const mag = Math.hypot(offset[0], offset[1], offset[2]);
  if (mag < 6 || movingParts.length === 0 || stationaryParts.length === 0) {
    return { arrows: [], requiredMag: 0, leadPart: null };
  }
  const ux = offset[0] / mag;
  const uy = offset[1] / mag;
  const uz = offset[2] / mag;
  const ax = Math.abs(ux);
  const ay = Math.abs(uy);
  const az = Math.abs(uz);
  if (Math.max(ax, ay, az) < 0.94) {
    return { arrows: [], requiredMag: 0, leadPart: null };
  }
  const axis = ax >= ay && ax >= az ? 0 : (ay >= az ? 1 : 2);
  const sign = offset[axis] >= 0 ? 1 : -1;
  const perpA = (axis + 1) % 3;
  const perpB = (axis + 2) % 3;

  // Union bounding box of the whole moving subassembly for socket-clearing lift geometry
  let subUnion = movingParts[0].box;
  for (let i = 1; i < movingParts.length; i++) {
    subUnion = unionBox(subUnion, movingParts[i].box);
  }

  type SocketEntry = {
    cA: number;
    cB: number;
    movingSeatedAxis: number;
    stationaryAxis: number;
    socketRadius: number;
    movingPart: PlacementPartInput;
  };
  const bySocket = new Map<string, SocketEntry>();

  const hasOutwardStudAlong = (p: PlacementPartInput, dirAxis: number, dirSign: number): boolean => {
    if (!p.studs || p.studs.length === 0) return false;
    for (let k = 0; k < p.studs.length; k++) {
      if (p.studs[k][3 + dirAxis] * dirSign >= 0.7) return true;
    }
    return false;
  };

  for (let i = 0; i < movingParts.length; i++) {
    const mp = movingParts[i];
    const mb = mp.box;
    if (isSlenderShaftAlongAxis(mb, axis)) continue;
    const mSpanA = mb.max[perpA] - mb.min[perpA];
    const mSpanB = mb.max[perpB] - mb.min[perpB];
    if (Math.max(mSpanA, mSpanB) > 84) continue;
    const mpHasMatingStuds = hasOutwardStudAlong(mp, axis, -sign);

    for (let j = 0; j < stationaryParts.length; j++) {
      const sp = stationaryParts[j];
      if (sp.id === mp.id) continue;
      const sb = sp.box;
      if (isSlenderShaftAlongAxis(sb, axis)) continue;

      const ovAlong = overlap1D(mb.min[axis], mb.max[axis], sb.min[axis], sb.max[axis]);
      // Require genuine 3D interpenetration:
      // - Deep (> 4.5 LDU) non-shaft interlocks (e.g. tall turntable rings / sockets), OR
      // - Studless snap-collar interlocks (3.2..4.5 LDU, e.g. 27448 turntable flat base
      //   snapping 4 LDU into 60474 round plate opening) where neither part uses standard studs.
      if (ovAlong < 3.2) continue;
      if (ovAlong < 4.5) {
        if (mp.smoothTop || mpHasMatingStuds || hasOutwardStudAlong(sp, axis, sign)) continue;
      }
      const ovA = overlap1D(mb.min[perpA], mb.max[perpA], sb.min[perpA], sb.max[perpA]);
      const ovB = overlap1D(mb.min[perpB], mb.max[perpB], sb.min[perpB], sb.max[perpB]);
      if (ovA < 8.0 || ovB < 8.0 || ovA > 84 || ovB > 84) continue;

      // Connector approaches stationary socket from the `sign` side without poking past its far face
      if ((mb.center[axis] - sb.center[axis]) * sign < 1.0) continue;
      const leadingTip = sign > 0 ? mb.min[axis] : mb.max[axis];
      const farFace = sign > 0 ? sb.min[axis] : sb.max[axis];
      if ((leadingTip - farFace) * sign < -2.5) continue;

      // Guard against concave hollow arch AABB false overlaps when subBoxes are available
      if (mp.subBoxes && mp.subBoxes.length > 1) {
        const hitSub = mp.subBoxes.some((msb) =>
          overlap1D(msb.min[axis], msb.max[axis], sb.min[axis], sb.max[axis]) >= 3.2 &&
          overlap1D(msb.min[perpA], msb.max[perpA], sb.min[perpA], sb.max[perpA]) >= 4.0 &&
          overlap1D(msb.min[perpB], msb.max[perpB], sb.min[perpB], sb.max[perpB]) >= 4.0,
        );
        if (!hitSub) continue;
      }
      if (sp.subBoxes && sp.subBoxes.length > 1) {
        // Hollow-ring sockets (e.g. 60474 round plate w/ 2x2 center hole) have perimeter subBoxes
        // closely ringing the connector snap collar (within 2.5 LDU), whereas a big arch sits far away.
        const hitRing = sp.subBoxes.some((ssb) =>
          overlap1D(mb.min[axis], mb.max[axis], ssb.min[axis], ssb.max[axis]) >= 3.2 &&
          overlap1D(mb.min[perpA] - 2.5, mb.max[perpA] + 2.5, ssb.min[perpA], ssb.max[perpA]) > 0 &&
          overlap1D(mb.min[perpB] - 2.5, mb.max[perpB] + 2.5, ssb.min[perpB], ssb.max[perpB]) > 0,
        );
        if (!hitRing) continue;
      }

      const iMinA = Math.max(mb.min[perpA], sb.min[perpA]);
      const iMaxA = Math.min(mb.max[perpA], sb.max[perpA]);
      const iMinB = Math.max(mb.min[perpB], sb.min[perpB]);
      const iMaxB = Math.min(mb.max[perpB], sb.max[perpB]);
      const cA = (iMinA + iMaxA) * 0.5;
      const cB = (iMinB + iMaxB) * 0.5;
      const movingSeatedAxis = leadingTip;
      const stationaryAxis = sign > 0 ? sb.max[axis] : sb.min[axis];
      const socketRadius = Math.max(iMaxA - iMinA, iMaxB - iMinB) * 0.5;

      const key = `${Math.round(cA / 8)},${Math.round(cB / 8)}`;
      const prev = bySocket.get(key);
      if (!prev) {
        bySocket.set(key, { cA, cB, movingSeatedAxis, stationaryAxis, socketRadius, movingPart: mp });
      } else {
        if ((movingSeatedAxis - prev.movingSeatedAxis) * -sign > 0) {
          prev.movingSeatedAxis = movingSeatedAxis;
        }
        if ((stationaryAxis - prev.stationaryAxis) * sign > 0) {
          prev.stationaryAxis = stationaryAxis;
        }
      }
    }
  }

  if (bySocket.size === 0) {
    return { arrows: [], requiredMag: 0, leadPart: null };
  }

  const arrows: PlacementArrowSegment[] = [];
  let requiredMag = 0;
  let leadPart: PlacementPartInput | null = null;
  const azRad = ((camera?.az ?? 38) * Math.PI) / 180;
  const elRad = Math.abs(((camera?.el ?? 30) * Math.PI) / 180);
  const tanEl = Math.tan(Math.max(0.22, Math.min(0.95, elRad)));

  for (const entry of bySocket.values()) {
    if (!leadPart) leadPart = entry.movingPart;
    const engagementDepth = Math.max(0, (entry.stationaryAxis - entry.movingSeatedAxis) * sign);
    let clearAirGap = 36;
    if (axis === 1) {
      // Compute how far the lifted subassembly overhangs past the socket center toward the camera
      // so the mating socket plate and center hole remain unobstructed below the lifted subassembly.
      const camX = Math.sin(azRad);
      const camZ = Math.cos(azRad);
      const halfSpanX = Math.max(subUnion.max[0] - entry.cB, entry.cB - subUnion.min[0]);
      const halfSpanZ = Math.max(subUnion.max[2] - entry.cA, entry.cA - subUnion.min[2]);
      const nearOverhang = Math.abs(camX) * halfSpanX + Math.abs(camZ) * halfSpanZ;
      if (nearOverhang > entry.socketRadius + 10) {
        clearAirGap = Math.max(44, Math.min(80, nearOverhang * tanEl + 22));
      }
    } else {
      const subSpanA = subUnion.max[perpA] - subUnion.min[perpA];
      const subSpanB = subUnion.max[perpB] - subUnion.min[perpB];
      if (Math.max(subSpanA, subSpanB) > entry.socketRadius * 2 + 20) {
        clearAirGap = 56;
      }
    }
    const req = engagementDepth + clearAirGap;
    if (req > requiredMag) requiredMag = req;

    const fromAxis = entry.movingSeatedAxis + offset[axis];
    const toAxis = entry.stationaryAxis;
    if ((fromAxis - toAxis) * sign < 6) continue;

    const from: Vec3 = [0, 0, 0];
    const to: Vec3 = [0, 0, 0];
    from[perpA] = entry.cA;
    from[perpB] = entry.cB;
    from[axis] = fromAxis;
    to[perpA] = entry.cA;
    to[perpB] = entry.cB;
    to[axis] = toAxis;
    arrows.push({ from, to });
  }

  return { arrows, requiredMag, leadPart };
}

export interface SubassemblyAttachmentResult {
  offsets: Record<string, AutoPartOffset>;
  hasCoaxialPinHole: boolean;
  stationaryShaftBoxes: PlacementAABB[];
}

/**
 * Computes physically grounded offsets and arrows for attaching a pre-built multi-part
 * sub-module (e.g. an underside module) onto `prevParts` along cardinal pull-off direction `dir`.
 *
 * - Anchors stud arrows strictly to the actual engaged stud contact region across all
 *   sub-module parts (instead of an arbitrary centroid brick's full bounding box).
 * - Adds dedicated coaxial Technic pin/axle-to-hole arrow(s) spanning between the axle
 *   tip and the top/entry face of the hole it enters, enlarging the lift if needed so
 *   every hole clears its axle tip cleanly.
 * - Detects 3-axis interlocking turntable/socket connectors (e.g. 27448 → 60474) and
 *   emits a single centered connector arrow with socket-clearing lift instead of spurious
 *   arrows on passive smooth bearing tiles or non-connecting outer studs.
 */
export function computeSubassemblyAttachmentOffsets(
  subParts: ReadonlyArray<PlacementPartInput>,
  prevParts: ReadonlyArray<PlacementPartInput>,
  dir: readonly [number, number, number],
  baseMag = 44,
  camera?: { az: number; el: number },
): SubassemblyAttachmentResult {
  if (subParts.length === 0) {
    return { offsets: {}, hasCoaxialPinHole: false, stationaryShaftBoxes: [] };
  }
  const dirLen = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const ux = dir[0] / dirLen;
  const uy = dir[1] / dirLen;
  const uz = dir[2] / dirLen;
  const ax = Math.abs(ux);
  const ay = Math.abs(uy);
  const az = Math.abs(uz);
  const axis = ax >= ay && ax >= az ? 0 : (ay >= az ? 1 : 2);
  const sign = (axis === 0 ? ux : axis === 1 ? uy : uz) >= 0 ? 1 : -1;
  const perpA = (axis + 1) % 3;
  const perpB = (axis + 2) % 3;

  // 1. Check coaxial pin/axle-to-hole AND 3-axis interlocking socket/turntable connections
  //    and ensure sufficient clearance past any axle tip or wide socket-covering body
  const initialOff: Vec3 = [Math.round(ux * baseMag), Math.round(uy * baseMag), Math.round(uz * baseMag)];
  let coaxial = detectCoaxialPinHoleArrows(subParts, prevParts, initialOff);
  let socket = detectInterlockingSocketArrows(subParts, prevParts, initialOff, camera);
  let mag = baseMag;
  const neededMag = Math.max(coaxial.requiredMag, socket.requiredMag);
  const maxLift = socket.requiredMag > coaxial.requiredMag ? 88 : 72;
  if (neededMag > mag) {
    mag = Math.min(maxLift, Math.ceil(neededMag / 4) * 4);
    const expandedOff: Vec3 = [Math.round(ux * mag), Math.round(uy * mag), Math.round(uz * mag)];
    coaxial = detectCoaxialPinHoleArrows(subParts, prevParts, expandedOff);
    socket = detectInterlockingSocketArrows(subParts, prevParts, expandedOff, camera);
  }
  const dx = Math.round(ux * mag);
  const dy = Math.round(uy * mag);
  const dz = Math.round(uz * mag);

  // 2. Collect all engaged studs across the sub-module along `dir`
  const engagedStudPoints: Vec3[] = [];
  const engagedStudTips: Vec3[] = [];
  const engagedSubParts: PlacementPartInput[] = [];
  for (let i = 0; i < subParts.length; i++) {
    const sp = subParts[i];
    const touching = prevParts.filter((rp) => boxesWithinMargin(sp.box, rp.box, COLOR_NEIGHBOR_EPS));
    if (touching.length === 0) continue;
    const engaged = findEngagedStuds(sp, touching);
    if (!engaged) continue;
    const align = engaged.pullDir[0] * ux + engaged.pullDir[1] * uy + engaged.pullDir[2] * uz;
    if (align < 0.94) continue;
    engagedSubParts.push(sp);
    for (let k = 0; k < engaged.studPoints.length; k++) {
      engagedStudPoints.push(engaged.studPoints[k]);
      engagedStudTips.push(engaged.studTips[k]);
    }
  }

  let studArrowBox: PlacementAABB | null = null;
  let studArrowTo: Vec3 | null = null;
  let leadPart: PlacementPartInput | null = null;
  let hasStudContact = false;

  if (engagedStudPoints.length > 0 && engagedSubParts.length > 0) {
    hasStudContact = true;
    let unionEngaged = engagedSubParts[0].box;
    for (let i = 1; i < engagedSubParts.length; i++) {
      unionEngaged = unionBox(unionEngaged, engagedSubParts[i].box);
    }
    let minA = Infinity;
    let maxA = -Infinity;
    let minB = Infinity;
    let maxB = -Infinity;
    let tipAxis = sign > 0 ? -Infinity : Infinity;
    for (let i = 0; i < engagedStudPoints.length; i++) {
      const pt = engagedStudPoints[i];
      if (pt[perpA] < minA) minA = pt[perpA];
      if (pt[perpA] > maxA) maxA = pt[perpA];
      if (pt[perpB] < minB) minB = pt[perpB];
      if (pt[perpB] > maxB) maxB = pt[perpB];
      const tv = engagedStudTips[i][axis];
      if (sign > 0 ? tv > tipAxis : tv < tipAxis) tipAxis = tv;
    }
    const mn: Vec3 = [unionEngaged.min[0], unionEngaged.min[1], unionEngaged.min[2]];
    const mx: Vec3 = [unionEngaged.max[0], unionEngaged.max[1], unionEngaged.max[2]];
    mn[perpA] = minA - 10;
    mx[perpA] = maxA + 10;
    mn[perpB] = minB - 10;
    mx[perpB] = maxB + 10;
    studArrowBox = {
      min: mn,
      max: mx,
      center: [(mn[0] + mx[0]) * 0.5, (mn[1] + mx[1]) * 0.5, (mn[2] + mx[2]) * 0.5],
    };
    studArrowTo = [studArrowBox.center[0], studArrowBox.center[1], studArrowBox.center[2]];
    studArrowTo[axis] = tipAxis;

    // Pick the engaged sub-part closest to the engaged stud centroid as lead carrier
    let bestD = Infinity;
    for (const sp of engagedSubParts) {
      const d = Math.hypot(
        sp.box.center[perpA] - studArrowBox.center[perpA],
        sp.box.center[perpB] - studArrowBox.center[perpB],
      );
      if (d < bestD) {
        bestD = d;
        leadPart = sp;
      }
    }
  } else if (coaxial.arrows.length === 0 && socket.arrows.length === 0) {
    // Fallback when compiled studs aren't present and no coaxial/socket connector exists:
    // use only non-smooth sub-parts actually contacting `prevParts` along the mating face
    const matingParts: PlacementPartInput[] = [];
    const matingRefs: PlacementPartInput[] = [];
    const seenRefs = new Set<string>();
    for (const sp of subParts) {
      if (axis === 1 && sign < 0 && sp.smoothTop) continue;
      const sb = sp.box;
      let touchesMatingFace = false;
      for (const rp of prevParts) {
        if (axis === 1 && sign > 0 && rp.smoothTop) continue;
        const rb = rp.box;
        const ovA = overlap1D(sb.min[perpA], sb.max[perpA], rb.min[perpA], rb.max[perpA]);
        const ovB = overlap1D(sb.min[perpB], sb.max[perpB], rb.min[perpB], rb.max[perpB]);
        if (ovA <= 2 || ovB <= 2) continue;
        // Skip slender coaxial shafts (handled by coaxial pin/hole arrows)
        if (isSlenderShaftAlongAxis(rb, axis)) continue;
        const faceTouch =
          sign > 0
            ? sb.min[axis] >= rb.max[axis] - CONTACT_EPS && sb.min[axis] <= rb.max[axis] + SUPPORT_GAP_MAX
            : rb.min[axis] >= sb.max[axis] - CONTACT_EPS && rb.min[axis] <= sb.max[axis] + SUPPORT_GAP_MAX;
        if (faceTouch) {
          touchesMatingFace = true;
          if (!seenRefs.has(rp.id)) {
            seenRefs.add(rp.id);
            matingRefs.push(rp);
          }
        }
      }
      if (touchesMatingFace) matingParts.push(sp);
    }

    if (matingParts.length > 0) {
      hasStudContact = true;
      let unionMating = matingParts[0].box;
      for (let i = 1; i < matingParts.length; i++) {
        unionMating = unionBox(unionMating, matingParts[i].box);
      }
      studArrowBox = computeContactArrowBox(unionMating, matingRefs, axis, sign) ?? unionMating;
      leadPart = matingParts[0];
    }
  }

  // Prefer actual socket connector part as carrier when pure socket attachment
  if (!leadPart && socket.leadPart) {
    leadPart = socket.leadPart;
  }

  // Fallback lead part if pure coaxial or disconnected
  if (!leadPart) {
    let cx = 0;
    let cz = 0;
    for (const sp of subParts) {
      cx += sp.box.center[0];
      cz += sp.box.center[2];
    }
    cx /= subParts.length;
    cz /= subParts.length;
    let bestScore = Infinity;
    for (const sp of subParts) {
      const d = Math.hypot(sp.box.center[0] - cx, sp.box.center[2] - cz) - sp.box.max[1] * 0.25;
      if (d < bestScore) {
        bestScore = d;
        leadPart = sp;
      }
    }
    leadPart = leadPart ?? subParts[0];
  }

  const dedicatedArrows: PlacementArrowSegment[] = [...coaxial.arrows];
  if (socket.arrows.length > 0) {
    const distinctSockets = dedicatedArrows.length > 0
      ? filterDistinctCoaxialArrows(socket.arrows, dedicatedArrows, axis)
      : socket.arrows;
    dedicatedArrows.push(...distinctSockets);
  }

  const suppressPrimaryArrow = !hasStudContact && dedicatedArrows.length > 0;
  let extraArrows: PlacementArrowSegment[] | undefined;
  if (dedicatedArrows.length > 0) {
    if (suppressPrimaryArrow) {
      extraArrows = dedicatedArrows;
    } else {
      const primarySegs = computePlacementArrowSegments(
        studArrowBox ?? leadPart.box,
        [dx, dy, dz],
        studArrowTo,
        null,
        camera?.az ?? 38,
      );
      const deduped = filterDistinctCoaxialArrows(dedicatedArrows, primarySegs, axis);
      if (deduped.length > 0) {
        extraArrows = deduped;
      }
    }
  }

  const offsets: Record<string, AutoPartOffset> = {};
  for (const sp of subParts) {
    const isLead = sp.id === leadPart.id;
    const entry: AutoPartOffset = {
      x: dx,
      y: dy,
      z: dz,
      tilt: 0,
      arrow: isLead,
    };
    if (isLead) {
      if (studArrowBox && !suppressPrimaryArrow) entry.arrowBox = studArrowBox;
      if (studArrowTo && !suppressPrimaryArrow) entry.arrowTo = studArrowTo;
      if (extraArrows && extraArrows.length > 0) entry.extraArrows = extraArrows;
      if (suppressPrimaryArrow) entry.suppressPrimaryArrow = true;
    }
    offsets[sp.id] = entry;
  }

  return {
    offsets,
    hasCoaxialPinHole: coaxial.arrows.length > 0 || socket.arrows.length > 0,
    stationaryShaftBoxes: coaxial.stationaryShaftBoxes,
  };
}

/**
 * Computes half-distance from box center to the outermost stud centers along a
 * horizontal axis (1 stud pitch = 20 LDU). Returns 0 for single-stud or narrower spans.
 */
function studAxisHalfOffset(span: number): number {
  if (span < 32) return 0;
  const studCount = Math.max(2, Math.round(span / 20));
  return Math.min((studCount - 1) * 10, Math.max(0, span * 0.5 - 5));
}

/**
 * Computes crisp, non-clipping placement arrow segment(s) from an offset part
 * back toward its seated destination.
 *
 * On the horizontal plane (XZ), arrows align directly to the center of the stud
 * nearest to the camera and the stud furthest from the camera (based on
 * `cameraAzDeg`):
 *   - 1×1 (single stud): 1 arrow centered on that stud.
 *   - 1×N / N×1 (multi-stud along one horizontal axis): 2 arrows at the nearest
 *     and furthest stud centers along that axis.
 *   - M×N (more than 1 stud wide in both X and Z, e.g. 2×2, 2×4, 2×6, 4×4):
 *     2 arrows placed diagonally at the nearest corner stud and furthest corner
 *     stud relative to the camera.
 */
export function computePlacementArrowSegments(
  box: PlacementAABB,
  offset: readonly [number, number, number],
  arrowTo?: readonly [number, number, number] | null,
  throughGuideTo?: readonly [number, number, number] | null,
  cameraAzDeg = 38,
): PlacementArrowSegment[] {
  const ox = offset[0];
  const oy = offset[1];
  const oz = offset[2];
  const mag = Math.hypot(ox, oy, oz);
  if (mag < 6) return [];

  const ux = ox / mag;
  const uy = oy / mag;
  const uz = oz / mag;

  const s = boxSize(box);
  const halfAlong = 0.5 * (Math.abs(ux) * s[0] + Math.abs(uy) * s[1] + Math.abs(uz) * s[2]);

  // Start the arrow tail flush at the bottom of the lifted part's anti-stud (`mag - halfAlong`),
  // and terminate the arrowhead right at the top center of the target stud (`-halfAlong + 4 LDU`).
  // For upside-down attachments onto anti-studs (where the part's own 4 LDU studs
  // protrude at `-halfAlong`), `-halfAlong + 4` lands flush on the receiving underside face.
  const studTopDist = -halfAlong + STUD_HEIGHT_LDU;
  let fromDist = mag - halfAlong;
  let toDist = studTopDist;

  // If a coaxial obstacle tip (e.g. top of a vertical axle inside a bush) or an elevated
  // engaged stud tip (e.g. concave/U-shaped part or hanging bracket) was provided, terminate
  // cleanly at that tip. When the stud sits recessed inside the part's underside (`proj < halfAlong - 2`),
  // also lift `fromDist` to that lifted anti-stud bottom (`proj - 4 + mag`) so the arrow tail
  // connects directly to the lifted anti-stud instead of stopping short in mid-air.
  if (arrowTo) {
    const proj =
      (arrowTo[0] - box.center[0]) * ux +
      (arrowTo[1] - box.center[1]) * uy +
      (arrowTo[2] - box.center[2]) * uz;
    if (proj > toDist) {
      const candidateFrom = proj < halfAlong - 2
        ? Math.max(fromDist, proj - STUD_HEIGHT_LDU + mag)
        : fromDist;
      if (candidateFrom - proj >= 8) {
        toDist = proj;
        fromDist = candidateFrom;
      }
    }
  }

  if (fromDist - toDist < 6) {
    // Small manual nudge fallback: keep tip on the stud top whenever possible
    fromDist = Math.max(mag - halfAlong, toDist + 6.0);
  }

  // Primary movement axis
  const absU = [Math.abs(ux), Math.abs(uy), Math.abs(uz)];
  let primaryAxis = 1;
  if (absU[0] >= absU[1] && absU[0] >= absU[2]) primaryAxis = 0;
  else if (absU[2] >= absU[0] && absU[2] >= absU[1]) primaryAxis = 2;

  // Horizontal camera direction pointing FROM model TOWARD camera
  const azRad = (cameraAzDeg * Math.PI) / 180;
  const camX = Math.sin(azRad);
  const camZ = Math.cos(azRad);
  const sx = camX >= -1e-6 ? 1 : -1;
  const sz = camZ >= -1e-6 ? 1 : -1;

  // Anchor offsets [dx, dy, dz] relative to box.center
  let anchorOffsets: Vec3[];
  if (primaryAxis === 1) {
    // Vertical insertion: align on the horizontal XZ plane to the nearest and furthest stud centers,
    // unless that diagonal projects nearly collinearly in screen X (< 10 LDU, narrower than an arrowhead
    // — e.g. a 2x2 contact viewed near 45° azimuth), in which case use the wider left/right diagonal.
    const hx = studAxisHalfOffset(s[0]);
    const hz = studAxisHalfOffset(s[2]);
    if (hx > 0 && hz > 0) {
      const rxCam = Math.cos(azRad);
      const rzCam = -Math.sin(azRad);
      const sepNearFar = Math.abs(2 * (sx * hx * rxCam + sz * hz * rzCam));
      const sepLeftRight = Math.abs(2 * (sx * hx * rxCam - sz * hz * rzCam));
      if (sepNearFar < 10 && sepLeftRight > sepNearFar) {
        anchorOffsets = [
          [sx * hx, 0, -sz * hz],
          [-sx * hx, 0, sz * hz],
        ];
      } else {
        anchorOffsets = [
          [sx * hx, 0, sz * hz],
          [-sx * hx, 0, -sz * hz],
        ];
      }
    } else if (hx > 0 || hz > 0) {
      anchorOffsets = [
        [sx * hx, 0, sz * hz],
        [-sx * hx, 0, -sz * hz],
      ];
    } else {
      anchorOffsets = [[0, 0, 0]];
    }
  } else {
    // Lateral horizontal insertion (±X or ±Z): align on the perpendicular stud plane
    // (horizPerpAxis × Y) to the nearest and furthest stud centers (diagonal when > 1 stud in both axes).
    const horizPerpAxis = primaryAxis === 0 ? 2 : 0;
    const hPerp = studAxisHalfOffset(s[horizPerpAxis]);
    const hy = studAxisHalfOffset(s[1]);
    const sHoriz = horizPerpAxis === 0 ? sx : sz;
    if (hPerp > 0 || hy > 0) {
      const nearOff: Vec3 = [0, hy, 0];
      const farOff: Vec3 = [0, -hy, 0];
      nearOff[horizPerpAxis] = sHoriz * hPerp;
      farOff[horizPerpAxis] = -sHoriz * hPerp;
      anchorOffsets = [nearOff, farOff];
    } else {
      anchorOffsets = [[0, 0, 0]];
    }
  }

  const c = box.center;
  const segments: PlacementArrowSegment[] = anchorOffsets.map((off) => {
    const bx = c[0] + off[0];
    const by = c[1] + off[1];
    const bz = c[2] + off[2];
    return {
      from: [
        bx + ux * fromDist,
        by + uy * fromDist,
        bz + uz * fromDist,
      ],
      to: [
        bx + ux * toDist,
        by + uy * toDist,
        bz + uz * toDist,
      ],
    };
  });

  // Optional through-hole pass-through alignment guide (e.g., beam sliding onto multiple pins or pin through beam)
  if (throughGuideTo) {
    const projGuide =
      (throughGuideTo[0] - c[0]) * ux +
      (throughGuideTo[1] - c[1]) * uy +
      (throughGuideTo[2] - c[2]) * uz;
    if (toDist - projGuide >= 6) {
      for (const off of anchorOffsets) {
        const bx = c[0] + off[0];
        const by = c[1] + off[1];
        const bz = c[2] + off[2];
        segments.push({
          from: [
            bx + ux * toDist,
            by + uy * toDist,
            bz + uz * toDist,
          ],
          to: [
            bx + ux * projGuide,
            by + uy * projGuide,
            bz + uz * projGuide,
          ],
          isGuideLine: true,
        });
      }
    }
  }

  return segments;
}

export interface PlacementCurvedArrowSpec {
  center: [number, number, number];
  axis: [number, number, number];
  startDir: [number, number, number];
  radius: number;
  startAngleRad: number;
  endAngleRad: number;
  headAtStart?: boolean;
  headAtEnd?: boolean;
  widthScale?: number;
  color?: string;
}

export interface PlacementArrowSpec {
  box: PlacementAABB;
  offset: [number, number, number];
  arrowTo?: [number, number, number] | null;
  throughGuideTo?: [number, number, number] | null;
  /** Optional extra explicit arrow segments (e.g. coaxial Technic pin/axle-to-hole alignment arrows). */
  extraSegments?: ReadonlyArray<PlacementArrowSegment> | null;
  /** Optional curved 3D motion arcs (e.g. hinged/rotating play-feature arrows). */
  curvedArcs?: ReadonlyArray<PlacementCurvedArrowSpec> | null;
  /** When true, skip default box-derived stud arrows and render only `extraSegments` / `curvedArcs`. */
  suppressPrimary?: boolean;
  rgb: [number, number, number];
}

export interface ArrowOccluder {
  box: PlacementAABB;
  /** Start float index (inclusive, multiple of 9) in `occluderTriPos` (9 floats per triangle). */
  triStart?: number;
  /** End float index (exclusive, multiple of 9) in `occluderTriPos`. */
  triEnd?: number;
  /** Optional convex sub-boxes used when `occluderTriPos` is not available. */
  subBoxes?: ReadonlyArray<PlacementAABB>;
}

export interface PlacementArrowGeometryOptions {
  style?: 'flat' | '3d';
  outlines?: boolean;
  /** Optional rendered opaque scene occluders used to shorten arrows whose tip is hidden behind foreground bricks. */
  occluders?: ReadonlyArray<ArrowOccluder>;
  /** Shared world-space opaque triangle vertex buffer referenced by `occluders[i].triStart .. triEnd`. */
  occluderTriPos?: Float32Array;
}

export interface BuiltPlacementArrowGeometry {
  triPos: Float32Array;
  triNorm: Float32Array;
  triCol: Uint8Array;
  linePos: Float32Array;
  lineCol: Uint8Array;
}

const ARROW_OCCLUSION_T_MIN = 2.5;
const ARROW_MIN_SHORTENED_LEN = 9.0;
const ARROW_OCCLUDER_CLEARANCE = 1.5;
const ARROW_PARALLEL_DOT_MIN = 0.92;
const ARROW_MIN_PARALLEL_SCREEN_SEP = 11.5;
const ARROW_MIN_LONGITUDINAL_OVERLAP_FRAC = 0.35;

/**
 * Fast orthographic ray-AABB occlusion test: returns true when `box` intersects the ray
 * `origin + t * dir` at any distance `t > tMinThreshold` (ignoring grazing contact at the
 * landing surface while catching foreground bricks/plates/walls).
 */
function rayOccludedByBox(
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  box: PlacementAABB,
  tMinThreshold = ARROW_OCCLUSION_T_MIN,
): boolean {
  const eps = 0.25;
  let tMin = -Infinity;
  let tMax = Infinity;

  const bMinX = box.min[0] + eps;
  const bMaxX = box.max[0] - eps;
  if (bMinX >= bMaxX) return false;
  if (Math.abs(dx) < 1e-7) {
    if (ox < bMinX || ox > bMaxX) return false;
  } else {
    let t1 = (bMinX - ox) / dx;
    let t2 = (bMaxX - ox) / dx;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    if (t1 > tMin) tMin = t1;
    if (t2 < tMax) tMax = t2;
    if (tMin > tMax) return false;
  }

  const bMinY = box.min[1] + eps;
  const bMaxY = box.max[1] - eps;
  if (bMinY >= bMaxY) return false;
  if (Math.abs(dy) < 1e-7) {
    if (oy < bMinY || oy > bMaxY) return false;
  } else {
    let t1 = (bMinY - oy) / dy;
    let t2 = (bMaxY - oy) / dy;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    if (t1 > tMin) tMin = t1;
    if (t2 < tMax) tMax = t2;
    if (tMin > tMax) return false;
  }

  const bMinZ = box.min[2] + eps;
  const bMaxZ = box.max[2] - eps;
  if (bMinZ >= bMaxZ) return false;
  if (Math.abs(dz) < 1e-7) {
    if (oz < bMinZ || oz > bMaxZ) return false;
  } else {
    let t1 = (bMinZ - oz) / dz;
    let t2 = (bMaxZ - oz) / dz;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    if (t1 > tMin) tMin = t1;
    if (t2 < tMax) tMax = t2;
    if (tMin > tMax) return false;
  }

  return tMax > tMinThreshold;
}

/**
 * Exact two-sided Möller–Trumbore ray-triangle occlusion test against a slice of `triPos`.
 * Matches WebGL rendering (which disables backface culling for LDraw parts) so slopes,
 * arches, L-brackets, and cavities never suffer AABB false positives.
 */
function rayOccludedByTriangles(
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  triPos: Float32Array,
  triStart: number,
  triEnd: number,
  tMinThreshold = ARROW_OCCLUSION_T_MIN,
): boolean {
  for (let i = triStart; i + 8 < triEnd; i += 9) {
    const v0x = triPos[i], v0y = triPos[i + 1], v0z = triPos[i + 2];
    const e1x = triPos[i + 3] - v0x;
    const e1y = triPos[i + 4] - v0y;
    const e1z = triPos[i + 5] - v0z;
    const e2x = triPos[i + 6] - v0x;
    const e2y = triPos[i + 7] - v0y;
    const e2z = triPos[i + 8] - v0z;

    const px = dy * e2z - dz * e2y;
    const py = dz * e2x - dx * e2z;
    const pz = dx * e2y - dy * e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    if (Math.abs(det) < 1e-7) continue;

    const invDet = 1 / det;
    const tx = ox - v0x;
    const ty = oy - v0y;
    const tz = oz - v0z;
    const u = (tx * px + ty * py + tz * pz) * invDet;
    if (u < -1e-4 || u > 1 + 1e-4) continue;

    const qx = ty * e1z - tz * e1y;
    const qy = tz * e1x - tx * e1z;
    const qz = tx * e1y - ty * e1x;
    const v = (dx * qx + dy * qy + dz * qz) * invDet;
    if (v < -1e-4 || u + v > 1 + 1e-4) continue;

    const t = (e2x * qx + e2y * qy + e2z * qz) * invDet;
    if (t > tMinThreshold) return true;
  }
  return false;
}

function isPointOccludedByOccluders(
  px: number,
  py: number,
  pz: number,
  vx: number,
  vy: number,
  vz: number,
  occluders: ReadonlyArray<ArrowOccluder>,
  occluderTriPos?: Float32Array,
): boolean {
  for (let i = 0; i < occluders.length; i++) {
    const occ = occluders[i];
    if (!rayOccludedByBox(px, py, pz, vx, vy, vz, occ.box)) continue;
    if (
      occluderTriPos &&
      occ.triStart !== undefined &&
      occ.triEnd !== undefined &&
      occ.triEnd > occ.triStart &&
      occ.triEnd <= occluderTriPos.length
    ) {
      if (rayOccludedByTriangles(px, py, pz, vx, vy, vz, occluderTriPos, occ.triStart, occ.triEnd)) {
        return true;
      }
      continue;
    }
    if (occ.subBoxes && occ.subBoxes.length > 0) {
      for (let sb = 0; sb < occ.subBoxes.length; sb++) {
        if (rayOccludedByBox(px, py, pz, vx, vy, vz, occ.subBoxes[sb])) {
          return true;
        }
      }
      continue;
    }
    return true;
  }
  return false;
}

/**
 * Refines placement arrow segments for the active orthographic camera `(azDeg, elDeg)`
 * following official LEGO instruction manual conventions:
 *
 * 1. **Shorten to keep arrowhead visible**: When an arrow's arrowhead is occluded by
 *    foreground opaque geometry (e.g. dropping into a recessed pocket behind a wall or
 *    inserting laterally behind a front plate), retracts `to` along the insertion axis so
 *    the entire triangular arrowhead terminates cleanly in open view just before the
 *    occluding silhouette.
 * 2. **Remove arrows hidden behind other arrows**: When two nearly-parallel arrows overlap
 *    in 2D screen space (perpendicular separation narrower than arrowhead clearance and
 *    overlapping longitudinal spans — such as the rear diagonal arrow on a 2×2 hanging
 *    bracket), removes the behind/more-occluded arrow while preserving the clean front arrow
 *    (and never leaving an offset part with zero arrows).
 */
export function refinePlacementArrowSegmentsForCamera(
  specSegments: ReadonlyArray<ReadonlyArray<PlacementArrowSegment>>,
  azDeg: number,
  elDeg: number,
  occluders?: ReadonlyArray<ArrowOccluder>,
  occluderTriPos?: Float32Array,
): PlacementArrowSegment[][] {
  const { right, up, viewDir } = cameraBasis(azDeg, elDeg);
  const rx = right[0], ry = right[1], rz = right[2];
  const uxCam = up[0], uyCam = up[1], uzCam = up[2];
  const vx = viewDir[0], vy = viewDir[1], vz = viewDir[2];
  const hasOccluders = Boolean(occluders && occluders.length > 0);

  // Precompute projected 2D screen bounds & max depth for each occluder (O(N), zero per-arrow allocs)
  let occProj: Float32Array | null = null;
  if (hasOccluders && occluders) {
    occProj = new Float32Array(occluders.length * 5);
    for (let i = 0; i < occluders.length; i++) {
      const b = occluders[i].box;
      const cx = (b.min[0] + b.max[0]) * 0.5;
      const cy = (b.min[1] + b.max[1]) * 0.5;
      const cz = (b.min[2] + b.max[2]) * 0.5;
      const hx = Math.max(0, (b.max[0] - b.min[0]) * 0.5);
      const hy = Math.max(0, (b.max[1] - b.min[1]) * 0.5);
      const hz = Math.max(0, (b.max[2] - b.min[2]) * 0.5);

      const csx = cx * rx + cy * ry + cz * rz;
      const hsx = hx * Math.abs(rx) + hy * Math.abs(ry) + hz * Math.abs(rz);
      const csy = cx * uxCam + cy * uyCam + cz * uzCam;
      const hsy = hx * Math.abs(uxCam) + hy * Math.abs(uyCam) + hz * Math.abs(uzCam);
      const maxD = cx * vx + cy * vy + cz * vz + hx * Math.abs(vx) + hy * Math.abs(vy) + hz * Math.abs(vz);

      const base = i * 5;
      occProj[base] = csx - hsx;
      occProj[base + 1] = csx + hsx;
      occProj[base + 2] = csy - hsy;
      occProj[base + 3] = csy + hsy;
      occProj[base + 4] = maxD;
    }
  }

  interface ProcessedArrow {
    specIdx: number;
    groupKey: number;
    segIdx: number;
    origTo: Vec3;
    seg: PlacementArrowSegment;
    isGuide: boolean;
    tipClear: boolean;
    headVis: number;
    tailClear: boolean;
    completelyOccluded: boolean;
    midDepth: number;
    ws: number;
    ax2: number;
    ay2: number;
    bx2: number;
    by2: number;
    d2x: number;
    d2y: number;
    len2d: number;
    dropped: boolean;
  }

  const allItems: ProcessedArrow[] = [];
  const nearBuf: ArrowOccluder[] = [];

  for (let si = 0; si < specSegments.length; si++) {
    const segs = specSegments[si];
    for (let ki = 0; ki < segs.length; ki++) {
      const orig = segs[ki];
      const sPt = orig.from;
      const tPt = orig.to;
      const dx = tPt[0] - sPt[0];
      const dy = tPt[1] - sPt[1];
      const dz = tPt[2] - sPt[2];
      const len = Math.hypot(dx, dy, dz);
      const ws = Math.max(0.5, orig.widthScale ?? 1);
      const isGuide = Boolean(orig.isGuideLine);
      const groupKey = si * 2 + (orig.isExtraConnector ? 1 : 0);

      let outSeg: PlacementArrowSegment = orig;
      let tipClear = true;
      let headVis = 6;
      let tailClear = true;
      let completelyOccluded = false;

      if (!isGuide && !orig.doubleHeaded && len >= 4 && hasOccluders && occluders && occProj) {
        const udx = dx / len, udy = dy / len, udz = dz / len;
        let wx = vy * udz - vz * udy;
        let wy = vz * udx - vx * udz;
        let wz = vx * udy - vy * udx;
        const wl = Math.hypot(wx, wy, wz);
        if (wl < 1e-4) {
          wx = rx; wy = ry; wz = rz;
        } else {
          wx /= wl; wy /= wl; wz /= wl;
        }

        const pad = 4.6 * ws + 2.0;
        const sxA = sPt[0] * rx + sPt[1] * ry + sPt[2] * rz;
        const syA = sPt[0] * uxCam + sPt[1] * uyCam + sPt[2] * uzCam;
        const sxB = tPt[0] * rx + tPt[1] * ry + tPt[2] * rz;
        const syB = tPt[0] * uxCam + tPt[1] * uyCam + tPt[2] * uzCam;
        const minSx = Math.min(sxA, sxB) - pad;
        const maxSx = Math.max(sxA, sxB) + pad;
        const minSy = Math.min(syA, syB) - pad;
        const maxSy = Math.max(syA, syB) + pad;
        const minD = Math.min(
          sPt[0] * vx + sPt[1] * vy + sPt[2] * vz,
          tPt[0] * vx + tPt[1] * vy + tPt[2] * vz,
        );

        nearBuf.length = 0;
        for (let oi = 0; oi < occluders.length; oi++) {
          const base = oi * 5;
          if (occProj[base + 4] <= minD + ARROW_OCCLUSION_T_MIN) continue;
          if (occProj[base + 1] < minSx || occProj[base] > maxSx) continue;
          if (occProj[base + 3] < minSy || occProj[base + 2] > maxSy) continue;
          nearBuf.push(occluders[oi]);
        }

        if (nearBuf.length > 0) {
          const isClear = (px: number, py: number, pz: number): boolean =>
            !isPointOccludedByOccluders(px, py, pz, vx, vy, vz, nearBuf, occluderTriPos);

          const tailProbeDist = Math.min(1.5, len * 0.15);
          tailClear = isClear(
            sPt[0] + udx * tailProbeDist,
            sPt[1] + udy * tailProbeDist,
            sPt[2] + udz * tailProbeDist,
          );

          const evalHeadAt = (dist: number): { tipClear: boolean; headVis: number } => {
            const hLen = Math.min(9.5 * ws, dist * 0.44);
            const hHalfW = Math.min(4.6 * ws, Math.max(2.6 * ws, hLen * 0.62));
            const tipOk = isClear(sPt[0] + udx * dist, sPt[1] + udy * dist, sPt[2] + udz * dist);
            let vis = tipOk ? 1 : 0;

            const midD = dist - hLen * 0.5;
            const midCx = sPt[0] + udx * midD;
            const midCy = sPt[1] + udy * midD;
            const midCz = sPt[2] + udz * midD;
            const mw = hHalfW * 0.45;
            if (isClear(midCx - wx * mw, midCy - wy * mw, midCz - wz * mw)) vis++;
            if (isClear(midCx + wx * mw, midCy + wy * mw, midCz + wz * mw)) vis++;

            const baseD = dist - hLen * 0.92;
            const baseCx = sPt[0] + udx * baseD;
            const baseCy = sPt[1] + udy * baseD;
            const baseCz = sPt[2] + udz * baseD;
            const bw = hHalfW * 0.85;
            if (isClear(baseCx, baseCy, baseCz)) vis++;
            if (isClear(baseCx - wx * bw, baseCy - wy * bw, baseCz - wz * bw)) vis++;
            if (isClear(baseCx + wx * bw, baseCy + wy * bw, baseCz + wz * bw)) vis++;

            return { tipClear: tipOk, headVis: vis };
          };

          const atFull = evalHeadAt(len);
          tipClear = atFull.tipClear;
          headVis = atFull.headVis;

          const minLen = ARROW_MIN_SHORTENED_LEN * ws;
          if (atFull.headVis < 6 && len > minLen + 0.5) {
            const fullScore = (atFull.tipClear ? 10 : 0) + atFull.headVis;
            const step = Math.max(1.5, Math.min(3.0, (len - minLen) / 14));
            let foundFullDist = -1;
            let bestDist = -1;
            let bestScore = fullScore;
            let bestEval = atFull;

            for (let d = len - step; d >= minLen - 1e-4; d -= step) {
              const cd = d < minLen ? minLen : d;
              const ev = evalHeadAt(cd);
              if (ev.headVis === 6) {
                foundFullDist = cd;
                break;
              }
              const sc = (ev.tipClear ? 10 : 0) + ev.headVis;
              if (sc > bestScore) {
                bestScore = sc;
                bestDist = cd;
                bestEval = ev;
              }
              if (cd <= minLen) break;
            }

            const clearance = ARROW_OCCLUDER_CLEARANCE * ws;
            if (foundFullDist >= 0) {
              // Refine upward toward `len` in 0.5 LDU increments to keep maximum clean length
              const hi = Math.min(len, foundFullDist + step);
              let exactFull = foundFullDist;
              for (let d = hi - 0.5; d > foundFullDist + 0.25; d -= 0.5) {
                if (evalHeadAt(d).headVis === 6) {
                  exactFull = d;
                  break;
                }
              }
              const margined = Math.max(minLen, exactFull - clearance);
              const chosenDist = evalHeadAt(margined).headVis === 6 ? margined : exactFull;
              outSeg = {
                ...orig,
                to: [
                  sPt[0] + udx * chosenDist,
                  sPt[1] + udy * chosenDist,
                  sPt[2] + udz * chosenDist,
                ],
              };
              tipClear = true;
              headVis = 6;
            } else if (bestDist >= 0) {
              // Refine upward around best partial improvement
              const hi = Math.min(len, bestDist + step);
              let exactBest = bestDist;
              for (let d = hi - 0.5; d > bestDist + 0.25; d -= 0.5) {
                const ev = evalHeadAt(d);
                const sc = (ev.tipClear ? 10 : 0) + ev.headVis;
                if (sc >= bestScore) {
                  exactBest = d;
                  bestEval = ev;
                  break;
                }
              }
              const margined = Math.max(minLen, exactBest - clearance);
              const evMarg = evalHeadAt(margined);
              const scMarg = (evMarg.tipClear ? 10 : 0) + evMarg.headVis;
              const chosenDist = scMarg >= bestScore ? margined : exactBest;
              const chosenEval = scMarg >= bestScore ? evMarg : bestEval;
              outSeg = {
                ...orig,
                to: [
                  sPt[0] + udx * chosenDist,
                  sPt[1] + udy * chosenDist,
                  sPt[2] + udz * chosenDist,
                ],
              };
              tipClear = chosenEval.tipClear;
              headVis = chosenEval.headVis;
            } else {
              completelyOccluded = !atFull.tipClear && atFull.headVis <= 1;
            }
          } else if (!atFull.tipClear && atFull.headVis <= 1) {
            completelyOccluded = true;
          }
        }
      }

      const fPt = outSeg.from;
      const ePt = outSeg.to;
      const ax2 = fPt[0] * rx + fPt[1] * ry + fPt[2] * rz;
      const ay2 = fPt[0] * uxCam + fPt[1] * uyCam + fPt[2] * uzCam;
      const bx2 = ePt[0] * rx + ePt[1] * ry + ePt[2] * rz;
      const by2 = ePt[0] * uxCam + ePt[1] * uyCam + ePt[2] * uzCam;
      const len2d = Math.hypot(bx2 - ax2, by2 - ay2);
      const d2x = len2d > 1e-4 ? (bx2 - ax2) / len2d : 0;
      const d2y = len2d > 1e-4 ? (by2 - ay2) / len2d : 0;
      const midDepth =
        ((fPt[0] + ePt[0]) * 0.5) * vx +
        ((fPt[1] + ePt[1]) * 0.5) * vy +
        ((fPt[2] + ePt[2]) * 0.5) * vz;

      allItems.push({
        specIdx: si,
        groupKey,
        segIdx: ki,
        origTo: [tPt[0], tPt[1], tPt[2]],
        seg: outSeg,
        isGuide,
        tipClear,
        headVis,
        tailClear,
        completelyOccluded,
        midDepth,
        ws,
        ax2,
        ay2,
        bx2,
        by2,
        d2x,
        d2y,
        len2d,
        dropped: false,
      });
    }
  }

  // Pass 2: Within any connector group that has 2+ non-guide arrows, drop completely-occluded arrows
  // whenever at least one other arrow in that group is cleanly readable.
  const nonGuideByGroup = new Map<number, ProcessedArrow[]>();
  for (let i = 0; i < allItems.length; i++) {
    const it = allItems[i];
    if (it.isGuide) continue;
    let list = nonGuideByGroup.get(it.groupKey);
    if (!list) {
      list = [];
      nonGuideByGroup.set(it.groupKey, list);
    }
    list.push(it);
  }
  for (const list of nonGuideByGroup.values()) {
    if (list.length < 2) continue;
    const hasReadable = list.some((it) => !it.completelyOccluded);
    if (!hasReadable) continue;
    for (let i = 0; i < list.length; i++) {
      if (list[i].completelyOccluded) list[i].dropped = true;
    }
  }

  // Pass 3: Remove redundant arrows sitting behind / overlapping another arrow in 2D screen space.
  const candidates = allItems.filter((it) => !it.isGuide && !it.dropped && it.len2d >= 2);
  candidates.sort((a, b) => {
    if (a.completelyOccluded !== b.completelyOccluded) return a.completelyOccluded ? 1 : -1;
    if (a.tipClear !== b.tipClear) return a.tipClear ? -1 : 1;
    if (a.headVis !== b.headVis) return b.headVis - a.headVis;
    if (a.tailClear !== b.tailClear) return a.tailClear ? -1 : 1;
    if (Math.abs(a.midDepth - b.midDepth) > 1e-3) return b.midDepth - a.midDepth;
    if (a.specIdx !== b.specIdx) return a.specIdx - b.specIdx;
    return a.segIdx - b.segIdx;
  });

  const activeCountByGroup = new Map<number, number>();
  for (const [gk, list] of nonGuideByGroup.entries()) {
    activeCountByGroup.set(gk, list.filter((it) => !it.dropped).length);
  }

  const kept: ProcessedArrow[] = [];
  for (let i = 0; i < candidates.length; i++) {
    const cur = candidates[i];
    let hiddenByFront = false;
    const curMidX = (cur.ax2 + cur.bx2) * 0.5;
    const curMidY = (cur.ay2 + cur.by2) * 0.5;

    for (let j = 0; j < kept.length; j++) {
      const front = kept[j];
      const dot2 = Math.abs(front.d2x * cur.d2x + front.d2y * cur.d2y);
      if (dot2 < ARROW_PARALLEL_DOT_MIN) continue;

      // Perpendicular 2D screen separation between the two parallel arrow centerlines
      const sepThreshold = ARROW_MIN_PARALLEL_SCREEN_SEP * Math.max(front.ws, cur.ws);
      const n2x = -front.d2y;
      const n2y = front.d2x;
      const frontMidX = (front.ax2 + front.bx2) * 0.5;
      const frontMidY = (front.ay2 + front.by2) * 0.5;
      const perpDist = Math.abs((curMidX - frontMidX) * n2x + (curMidY - frontMidY) * n2y);
      if (perpDist >= sepThreshold) continue;

      // Require real longitudinal overlap along the arrow direction (never cancel end-to-end collinear arrows)
      const fProjA = front.ax2 * front.d2x + front.ay2 * front.d2y;
      const fProjB = front.bx2 * front.d2x + front.by2 * front.d2y;
      const cProjA = cur.ax2 * front.d2x + cur.ay2 * front.d2y;
      const cProjB = cur.bx2 * front.d2x + cur.by2 * front.d2y;
      const longOverlap =
        Math.min(Math.max(fProjA, fProjB), Math.max(cProjA, cProjB)) -
        Math.max(Math.min(fProjA, fProjB), Math.min(cProjA, cProjB));
      const minLen2d = Math.min(front.len2d, cur.len2d);
      if (longOverlap < minLen2d * ARROW_MIN_LONGITUDINAL_OVERLAP_FRAC) continue;

      if (front.groupKey === cur.groupKey) {
        hiddenByFront = true;
        break;
      }
      // Across distinct connector groups / parts, only drop a behind arrow if its group still has another arrow
      if ((activeCountByGroup.get(cur.groupKey) ?? 0) > 1) {
        hiddenByFront = true;
        break;
      }
    }

    if (hiddenByFront) {
      cur.dropped = true;
      activeCountByGroup.set(cur.groupKey, Math.max(0, (activeCountByGroup.get(cur.groupKey) ?? 1) - 1));
    } else {
      kept.push(cur);
    }
  }

  // Pass 4: Drop any pass-through guide line paired with a dropped primary arrow
  for (let i = 0; i < allItems.length; i++) {
    const g = allItems[i];
    if (!g.isGuide) continue;
    for (let j = 0; j < allItems.length; j++) {
      const p = allItems[j];
      if (p.isGuide || !p.dropped || p.specIdx !== g.specIdx) continue;
      if (
        Math.hypot(
          g.seg.from[0] - p.origTo[0],
          g.seg.from[1] - p.origTo[1],
          g.seg.from[2] - p.origTo[2],
        ) <= 0.75
      ) {
        g.dropped = true;
        break;
      }
    }
  }

  const out: PlacementArrowSegment[][] = specSegments.map(() => []);
  for (let i = 0; i < allItems.length; i++) {
    const it = allItems[i];
    if (!it.dropped) out[it.specIdx].push(it.seg);
  }
  return out;
}

/**
 * Builds render-ready WebGL triangle & optional outline buffers for placement
 * arrows from camera-aware stud-aligned segments and optional curved motion arcs.
 *
 * - `'flat'` (default): camera-facing 2D flat ribbon arrows with zero 3D bevel/cone
 *   distortion and crisp LEGO-manual proportions.
 * - `'3d'`: cylindrical shaft + conical arrowhead geometry.
 * - `outlines`: when false (default), emits zero outline edges.
 * - Automatically shortens arrows whose arrowhead is occluded by foreground geometry
 *   and removes redundant behind/overlapping arrows in 2D screen space.
 */
export function buildPlacementArrowGeometry(
  specs: ReadonlyArray<PlacementArrowSpec>,
  azDeg: number,
  elDeg: number,
  options: PlacementArrowGeometryOptions = {},
): BuiltPlacementArrowGeometry {
  const style = options.style === '3d' ? '3d' : 'flat';
  const outlines = Boolean(options.outlines);

  const triPosArr: number[] = [];
  const triNormArr: number[] = [];
  const triColArr: number[] = [];
  const linePosArr: number[] = [];
  const lineColArr: number[] = [];

  if (!specs || specs.length === 0) {
    return {
      triPos: new Float32Array(0),
      triNorm: new Float32Array(0),
      triCol: new Uint8Array(0),
      linePos: new Float32Array(0),
      lineCol: new Uint8Array(0),
    };
  }

  const az = (azDeg * Math.PI) / 180;
  const el = (elDeg * Math.PI) / 180;
  const vx = Math.sin(az) * Math.cos(el);
  const vy = Math.sin(el);
  const vz = Math.cos(az) * Math.cos(el);
  const rxCam = Math.cos(az);
  const ryCam = 0;
  const rzCam = -Math.sin(az);
  const ink: [number, number, number] = [24, 24, 28];

  const pushTri = (
    a: readonly [number, number, number],
    b: readonly [number, number, number],
    c: readonly [number, number, number],
    n: readonly [number, number, number],
    col: readonly [number, number, number],
  ) => {
    triPosArr.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    triNormArr.push(n[0], n[1], n[2], n[0], n[1], n[2], n[0], n[1], n[2]);
    triColArr.push(
      col[0], col[1], col[2], 255,
      col[0], col[1], col[2], 255,
      col[0], col[1], col[2], 255,
    );
  };

  const pushEdge = (
    a: readonly [number, number, number],
    b: readonly [number, number, number],
    col: readonly [number, number, number],
    alpha = 255,
  ) => {
    linePosArr.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    lineColArr.push(col[0], col[1], col[2], alpha, col[0], col[1], col[2], alpha);
  };

  const viewNorm: [number, number, number] = [vx, vy, vz];

  const rawSpecSegs: PlacementArrowSegment[][] = new Array(specs.length);
  for (let si = 0; si < specs.length; si++) {
    const spec = specs[si];
    const segs = spec.suppressPrimary
      ? []
      : computePlacementArrowSegments(
          spec.box,
          spec.offset,
          spec.arrowTo || null,
          spec.throughGuideTo || null,
          azDeg,
        );
    if (spec.extraSegments && spec.extraSegments.length > 0) {
      for (let ei = 0; ei < spec.extraSegments.length; ei++) {
        segs.push({ ...spec.extraSegments[ei], isExtraConnector: true });
      }
    }
    rawSpecSegs[si] = segs;
  }

  const refinedSpecSegs = refinePlacementArrowSegmentsForCamera(
    rawSpecSegs,
    azDeg,
    elDeg,
    options.occluders,
    options.occluderTriPos,
  );

  for (let si = 0; si < specs.length; si++) {
    const spec = specs[si];
    const segs = refinedSpecSegs[si];
    const baseCol = spec.rgb;

    for (let k = 0; k < segs.length; k++) {
      const seg = segs[k];
      const col = seg.color ? parseHexToRgb255(seg.color) : baseCol;
      const s = seg.from;
      const t = seg.to;
      const dx = t[0] - s[0];
      const dy = t[1] - s[1];
      const dz = t[2] - s[2];
      const len = Math.hypot(dx, dy, dz);
      if (len < 4) continue;
      const ux = dx / len;
      const uy = dy / len;
      const uz = dz / len;
      const ws = Math.max(0.5, seg.widthScale ?? 1);
      const dbl = Boolean(seg.doubleHeaded);

      if (seg.isGuideLine) {
        if (style === 'flat') {
          let wx = vy * uz - vz * uy;
          let wy = vz * ux - vx * uz;
          let wz = vx * uy - vy * ux;
          const wl = Math.hypot(wx, wy, wz);
          if (wl < 1e-4) {
            wx = rxCam; wy = ryCam; wz = rzCam;
          } else {
            wx /= wl; wy /= wl; wz /= wl;
          }
          const gw = 0.85 * ws;
          const sL: Vec3 = [s[0] - wx * gw, s[1] - wy * gw, s[2] - wz * gw];
          const sR: Vec3 = [s[0] + wx * gw, s[1] + wy * gw, s[2] + wz * gw];
          const tL: Vec3 = [t[0] - wx * gw, t[1] - wy * gw, t[2] - wz * gw];
          const tR: Vec3 = [t[0] + wx * gw, t[1] + wy * gw, t[2] + wz * gw];
          pushTri(sL, tR, sR, viewNorm, col);
          pushTri(sL, tL, tR, viewNorm, col);
          if (outlines) {
            pushEdge(sL, tL, ink, 210);
            pushEdge(sR, tR, ink, 210);
          }
        } else {
          pushEdge(s, t, col, 255);
        }
        continue;
      }

      if (style === 'flat') {
        // Screen-aligned width vector perpendicular to BOTH view ray V and arrow axis u
        let wx = vy * uz - vz * uy;
        let wy = vz * ux - vx * uz;
        let wz = vx * uy - vy * ux;
        const wl = Math.hypot(wx, wy, wz);
        if (wl < 1e-4) {
          wx = rxCam; wy = ryCam; wz = rzCam;
        } else {
          wx /= wl; wy /= wl; wz /= wl;
        }

        const headLen = Math.min(9.5 * ws, len * (dbl ? 0.34 : 0.44));
        const shaftStart: Vec3 = dbl ? [s[0] + ux * headLen, s[1] + uy * headLen, s[2] + uz * headLen] : s;
        const shaftEnd: Vec3 = [t[0] - ux * headLen, t[1] - uy * headLen, t[2] - uz * headLen];
        const headHalfW = Math.min(4.6 * ws, Math.max(2.6 * ws, headLen * 0.62));
        const shaftHalfW = Math.min(1.6 * ws, headHalfW * 0.42);

        const sL: Vec3 = [shaftStart[0] - wx * shaftHalfW, shaftStart[1] - wy * shaftHalfW, shaftStart[2] - wz * shaftHalfW];
        const sR: Vec3 = [shaftStart[0] + wx * shaftHalfW, shaftStart[1] + wy * shaftHalfW, shaftStart[2] + wz * shaftHalfW];
        const eL: Vec3 = [shaftEnd[0] - wx * shaftHalfW, shaftEnd[1] - wy * shaftHalfW, shaftEnd[2] - wz * shaftHalfW];
        const eR: Vec3 = [shaftEnd[0] + wx * shaftHalfW, shaftEnd[1] + wy * shaftHalfW, shaftEnd[2] + wz * shaftHalfW];
        const hL: Vec3 = [shaftEnd[0] - wx * headHalfW, shaftEnd[1] - wy * headHalfW, shaftEnd[2] - wz * headHalfW];
        const hR: Vec3 = [shaftEnd[0] + wx * headHalfW, shaftEnd[1] + wy * headHalfW, shaftEnd[2] + wz * headHalfW];

        pushTri(sL, eR, sR, viewNorm, col);
        pushTri(sL, eL, eR, viewNorm, col);
        pushTri(hL, t, hR, viewNorm, col);

        if (dbl) {
          const shL: Vec3 = [shaftStart[0] - wx * headHalfW, shaftStart[1] - wy * headHalfW, shaftStart[2] - wz * headHalfW];
          const shR: Vec3 = [shaftStart[0] + wx * headHalfW, shaftStart[1] + wy * headHalfW, shaftStart[2] + wz * headHalfW];
          pushTri(shR, s, shL, viewNorm, col);
          if (outlines) {
            pushEdge(s, shR, ink, 220);
            pushEdge(shR, sR, ink, 220);
            pushEdge(sR, eR, ink, 220);
            pushEdge(eR, hR, ink, 220);
            pushEdge(hR, t, ink, 220);
            pushEdge(t, hL, ink, 220);
            pushEdge(hL, eL, ink, 220);
            pushEdge(eL, sL, ink, 220);
            pushEdge(sL, shL, ink, 220);
            pushEdge(shL, s, ink, 220);
          }
        } else if (outlines) {
          pushEdge(sL, sR, ink, 220);
          pushEdge(sR, eR, ink, 220);
          pushEdge(eR, hR, ink, 220);
          pushEdge(hR, t, ink, 220);
          pushEdge(t, hL, ink, 220);
          pushEdge(hL, eL, ink, 220);
          pushEdge(eL, sL, ink, 220);
        }
      } else {
        // Classic 3D cylindrical shaft + conical arrowhead(s)
        const rx = Math.abs(uy) < 0.9 ? 0 : 1;
        const ry = Math.abs(uy) < 0.9 ? 1 : 0;
        const rz = 0;
        let bx = uy * rz - uz * ry;
        let by = uz * rx - ux * rz;
        let bz = ux * ry - uy * rx;
        const bl = Math.hypot(bx, by, bz) || 1;
        bx /= bl; by /= bl; bz /= bl;
        const cx = by * uz - bz * uy;
        const cy = bz * ux - bx * uz;
        const cz = bx * uy - by * ux;

        const headLen = Math.min(9.5 * ws, len * (dbl ? 0.34 : 0.42));
        const shaftStart: Vec3 = dbl ? [s[0] + ux * headLen, s[1] + uy * headLen, s[2] + uz * headLen] : s;
        const shaftEnd: Vec3 = [t[0] - ux * headLen, t[1] - uy * headLen, t[2] - uz * headLen];
        const segs3d = 10;
        const headR = Math.min(4.4 * ws, Math.max(2.4 * ws, headLen * 0.6));
        const shaftR = Math.min(1.45 * ws, headR * 0.4);
        const ring = (center: Vec3, r: number, ang: number): Vec3 => [
          center[0] + (Math.cos(ang) * bx + Math.sin(ang) * cx) * r,
          center[1] + (Math.cos(ang) * by + Math.sin(ang) * cy) * r,
          center[2] + (Math.cos(ang) * bz + Math.sin(ang) * cz) * r,
        ];
        const fwdNorm: Vec3 = [ux, uy, uz];
        const backNorm: Vec3 = [-ux, -uy, -uz];
        for (let i = 0; i < segs3d; i++) {
          const a0 = (i / segs3d) * Math.PI * 2;
          const a1 = ((i + 1) / segs3d) * Math.PI * 2;
          const am = (a0 + a1) * 0.5;
          const sn: Vec3 = [
            Math.cos(am) * bx + Math.sin(am) * cx,
            Math.cos(am) * by + Math.sin(am) * cy,
            Math.cos(am) * bz + Math.sin(am) * cz,
          ];
          const s0 = ring(shaftStart, shaftR, a0);
          const s1 = ring(shaftStart, shaftR, a1);
          const e0 = ring(shaftEnd, shaftR, a0);
          const e1 = ring(shaftEnd, shaftR, a1);
          pushTri(s0, s1, e1, sn, col);
          pushTri(s0, e1, e0, sn, col);
          const h0 = ring(shaftEnd, headR, a0);
          const h1 = ring(shaftEnd, headR, a1);
          pushTri(h0, h1, t, sn, col);
          pushTri(shaftEnd, h1, h0, backNorm, col);
          if (dbl) {
            const sh0 = ring(shaftStart, headR, a0);
            const sh1 = ring(shaftStart, headR, a1);
            pushTri(sh1, sh0, s, sn, col);
            pushTri(shaftStart, sh0, sh1, fwdNorm, col);
            if (outlines) pushEdge(sh0, sh1, ink, 210);
          }
          if (outlines) {
            pushEdge(s0, s1, ink, 200);
            pushEdge(e0, e1, ink, 210);
            pushEdge(h0, h1, ink, 210);
          }
        }
        if (outlines) {
          for (const railAng of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
            pushEdge(ring(shaftStart, shaftR, railAng), ring(shaftEnd, shaftR, railAng), ink, 200);
            pushEdge(ring(shaftEnd, headR, railAng), t, ink, 210);
            if (dbl) {
              pushEdge(ring(shaftStart, headR, railAng), s, ink, 210);
            }
          }
        }
      }
    }

    // Optional curved 3D motion arcs (respecting flat/3d style and outlines)
    if (spec.curvedArcs && spec.curvedArcs.length > 0) {
      for (let ai = 0; ai < spec.curvedArcs.length; ai++) {
        const arc = spec.curvedArcs[ai];
        const col = arc.color ? parseHexToRgb255(arc.color) : baseCol;
        const sweep = arc.endAngleRad - arc.startAngleRad;
        const absSweep = Math.abs(sweep);
        if (absSweep < 0.08 || arc.radius < 2) continue;
        const dirSign = sweep >= 0 ? 1 : -1;
        const axLen = Math.hypot(arc.axis[0], arc.axis[1], arc.axis[2]) || 1;
        const ax: Vec3 = [arc.axis[0] / axLen, arc.axis[1] / axLen, arc.axis[2] / axLen];
        const d0 = arc.startDir[0] * ax[0] + arc.startDir[1] * ax[1] + arc.startDir[2] * ax[2];
        let u0x = arc.startDir[0] - ax[0] * d0;
        let u0y = arc.startDir[1] - ax[1] * d0;
        let u0z = arc.startDir[2] - ax[2] * d0;
        const u0l = Math.hypot(u0x, u0y, u0z);
        if (u0l < 1e-4) continue;
        u0x /= u0l; u0y /= u0l; u0z /= u0l;
        const u1x = ax[1] * u0z - ax[2] * u0y;
        const u1y = ax[2] * u0x - ax[0] * u0z;
        const u1z = ax[0] * u0y - ax[1] * u0x;

        const r = arc.radius;
        const ctr = arc.center;
        const ws = Math.max(0.5, arc.widthScale ?? 1);
        const headAtStart = Boolean(arc.headAtStart);
        const headAtEnd = arc.headAtEnd !== false;
        const headCount = (headAtStart ? 1 : 0) + (headAtEnd ? 1 : 0);
        const arcLen = r * absSweep;
        const headLen = Math.min(9.8 * ws, arcLen * (headCount >= 2 ? 0.3 : 0.38));
        const headAng = Math.min(absSweep * (headCount >= 2 ? 0.36 : 0.44), headLen / Math.max(4, r));
        const shaftStartA = arc.startAngleRad + (headAtStart ? dirSign * headAng : 0);
        const shaftEndA = arc.endAngleRad - (headAtEnd ? dirSign * headAng : 0);
        const shaftSweep = Math.abs(shaftEndA - shaftStartA);
        const segs = Math.max(8, Math.min(36, Math.ceil(((shaftSweep * 180) / Math.PI) / 8)));

        const radAt = (a: number): Vec3 => {
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          return [ca * u0x + sa * u1x, ca * u0y + sa * u1y, ca * u0z + sa * u1z];
        };
        const tanAt = (a: number): Vec3 => {
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          return [
            dirSign * (-sa * u0x + ca * u1x),
            dirSign * (-sa * u0y + ca * u1y),
            dirSign * (-sa * u0z + ca * u1z),
          ];
        };
        const arcPt = (a: number): Vec3 => {
          const rd = radAt(a);
          return [ctr[0] + rd[0] * r, ctr[1] + rd[1] * r, ctr[2] + rd[2] * r];
        };

        if (style === 'flat') {
          const shaftHalfW = 1.65 * ws;
          const headHalfW = 4.65 * ws;
          const widthVecAt = (a: number): Vec3 => {
            const tDir = tanAt(a);
            let wx = vy * tDir[2] - vz * tDir[1];
            let wy = vz * tDir[0] - vx * tDir[2];
            let wz = vx * tDir[1] - vy * tDir[0];
            const wl = Math.hypot(wx, wy, wz);
            if (wl < 1e-4) {
              const rd = radAt(a);
              return rd;
            }
            return [wx / wl, wy / wl, wz / wl];
          };
          const ribbonPair = (a: number, hw: number): [Vec3, Vec3] => {
            const p = arcPt(a);
            const wv = widthVecAt(a);
            return [
              [p[0] - wv[0] * hw, p[1] - wv[1] * hw, p[2] - wv[2] * hw],
              [p[0] + wv[0] * hw, p[1] + wv[1] * hw, p[2] + wv[2] * hw],
            ];
          };

          let [prevL, prevR] = ribbonPair(shaftStartA, shaftHalfW);
          if (outlines && !headAtStart) pushEdge(prevL, prevR, ink, 220);
          for (let i = 1; i <= segs; i++) {
            const a = shaftStartA + ((shaftEndA - shaftStartA) * i) / segs;
            const [curL, curR] = ribbonPair(a, shaftHalfW);
            pushTri(prevL, curR, prevR, viewNorm, col);
            pushTri(prevL, curL, curR, viewNorm, col);
            if (outlines) {
              pushEdge(prevL, curL, ink, 220);
              pushEdge(prevR, curR, ink, 220);
            }
            prevL = curL;
            prevR = curR;
          }
          if (outlines && !headAtEnd) pushEdge(prevL, prevR, ink, 220);

          if (headAtEnd) {
            const [hL, hR] = ribbonPair(shaftEndA, headHalfW);
            const tip = arcPt(arc.endAngleRad);
            pushTri(hL, tip, hR, viewNorm, col);
            if (outlines) {
              pushEdge(prevL, hL, ink, 220);
              pushEdge(prevR, hR, ink, 220);
              pushEdge(hL, tip, ink, 220);
              pushEdge(hR, tip, ink, 220);
            }
          }
          if (headAtStart) {
            const [startL, startR] = ribbonPair(shaftStartA, shaftHalfW);
            const [hL, hR] = ribbonPair(shaftStartA, headHalfW);
            const tip = arcPt(arc.startAngleRad);
            pushTri(hR, tip, hL, viewNorm, col);
            if (outlines) {
              pushEdge(startL, hL, ink, 220);
              pushEdge(startR, hR, ink, 220);
              pushEdge(hL, tip, ink, 220);
              pushEdge(hR, tip, ink, 220);
            }
          }
        } else {
          // 3D curved cylindrical tube + 3D cone arrowheads
          const tubeR = 1.5 * ws;
          const coneR = 4.45 * ws;
          const crossSegs = 8;
          const ringAt = (a: number, rr: number) => {
            const c = arcPt(a);
            const rd = radAt(a);
            const pts: Vec3[] = [];
            const norms: Vec3[] = [];
            for (let m = 0; m < crossSegs; m++) {
              const phi = (m / crossSegs) * Math.PI * 2;
              const cp = Math.cos(phi);
              const sp = Math.sin(phi);
              const n: Vec3 = [cp * rd[0] + sp * ax[0], cp * rd[1] + sp * ax[1], cp * rd[2] + sp * ax[2]];
              norms.push(n);
              pts.push([c[0] + n[0] * rr, c[1] + n[1] * rr, c[2] + n[2] * rr]);
            }
            return { pts, norms };
          };

          let prevRing = ringAt(shaftStartA, tubeR);
          const halfCross = crossSegs >> 1;
          for (let i = 1; i <= segs; i++) {
            const a = shaftStartA + ((shaftEndA - shaftStartA) * i) / segs;
            const curRing = ringAt(a, tubeR);
            for (let m = 0; m < crossSegs; m++) {
              const mn = (m + 1) % crossSegs;
              const n: Vec3 = [
                (prevRing.norms[m][0] + prevRing.norms[mn][0] + curRing.norms[m][0] + curRing.norms[mn][0]) * 0.25,
                (prevRing.norms[m][1] + prevRing.norms[mn][1] + curRing.norms[m][1] + curRing.norms[mn][1]) * 0.25,
                (prevRing.norms[m][2] + prevRing.norms[mn][2] + curRing.norms[m][2] + curRing.norms[mn][2]) * 0.25,
              ];
              pushTri(prevRing.pts[m], prevRing.pts[mn], curRing.pts[mn], n, col);
              pushTri(prevRing.pts[m], curRing.pts[mn], curRing.pts[m], n, col);
            }
            if (outlines) {
              pushEdge(prevRing.pts[0], curRing.pts[0], ink, 215);
              pushEdge(prevRing.pts[halfCross], curRing.pts[halfCross], ink, 215);
            }
            prevRing = curRing;
          }

          const pushCone = (baseAngle: number, tipAngle: number) => {
            const baseC = arcPt(baseAngle);
            const tip = arcPt(tipAngle);
            const cdx = tip[0] - baseC[0];
            const cdy = tip[1] - baseC[1];
            const cdz = tip[2] - baseC[2];
            const clen = Math.hypot(cdx, cdy, cdz) || 1;
            const cu: Vec3 = [cdx / clen, cdy / clen, cdz / clen];
            const rdEnd = radAt(baseAngle);
            const dEnd = rdEnd[0] * cu[0] + rdEnd[1] * cu[1] + rdEnd[2] * cu[2];
            let b1x = rdEnd[0] - cu[0] * dEnd;
            let b1y = rdEnd[1] - cu[1] * dEnd;
            let b1z = rdEnd[2] - cu[2] * dEnd;
            const b1l = Math.hypot(b1x, b1y, b1z) || 1;
            b1x /= b1l; b1y /= b1l; b1z /= b1l;
            const b2x = cu[1] * b1z - cu[2] * b1y;
            const b2y = cu[2] * b1x - cu[0] * b1z;
            const b2z = cu[0] * b1y - cu[1] * b1x;
            const coneSegs = 10;
            const cRing = (ang: number): Vec3 => [
              baseC[0] + (Math.cos(ang) * b1x + Math.sin(ang) * b2x) * coneR,
              baseC[1] + (Math.cos(ang) * b1y + Math.sin(ang) * b2y) * coneR,
              baseC[2] + (Math.cos(ang) * b1z + Math.sin(ang) * b2z) * coneR,
            ];
            const backN: Vec3 = [-cu[0], -cu[1], -cu[2]];
            for (let m = 0; m < coneSegs; m++) {
              const a0 = (m / coneSegs) * Math.PI * 2;
              const a1 = ((m + 1) / coneSegs) * Math.PI * 2;
              const am = (a0 + a1) * 0.5;
              const sn: Vec3 = [
                Math.cos(am) * b1x + Math.sin(am) * b2x,
                Math.cos(am) * b1y + Math.sin(am) * b2y,
                Math.cos(am) * b1z + Math.sin(am) * b2z,
              ];
              const h0 = cRing(a0);
              const h1 = cRing(a1);
              pushTri(h0, h1, tip, sn, col);
              pushTri(baseC, h1, h0, backN, col);
              if (outlines) pushEdge(h0, h1, ink, 210);
            }
            if (outlines) {
              for (const railAng of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
                pushEdge(cRing(railAng), tip, ink, 210);
              }
            }
          };

          if (headAtEnd) pushCone(shaftEndA, arc.endAngleRad);
          if (headAtStart) pushCone(shaftStartA, arc.startAngleRad);
        }
      }
    }
  }

  return {
    triPos: new Float32Array(triPosArr),
    triNorm: new Float32Array(triNormArr),
    triCol: new Uint8Array(triColArr),
    linePos: new Float32Array(linePosArr),
    lineCol: new Uint8Array(lineColArr),
  };
}

function parseHexToRgb255(hex: string): [number, number, number] {
  const raw = (hex || DEFAULT_ARROW_COLOR).replace('#', '').trim();
  const valid = /^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(raw) ? raw : DEFAULT_ARROW_COLOR.replace('#', '');
  const full = valid.length === 3
    ? `${valid[0]}${valid[0]}${valid[1]}${valid[1]}${valid[2]}${valid[2]}`
    : valid.slice(0, 6);
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

export interface ArrowColorNeighbor {
  box: PlacementAABB;
  rgb: readonly [number, number, number];
}

function pointWithinBoxMargin(
  pt: readonly [number, number, number],
  box: PlacementAABB,
  margin: number,
): boolean {
  return (
    pt[0] >= box.min[0] - margin &&
    pt[0] <= box.max[0] + margin &&
    pt[1] >= box.min[1] - margin &&
    pt[1] <= box.max[1] + margin &&
    pt[2] >= box.min[2] - margin &&
    pt[2] <= box.max[2] + margin
  );
}

function segmentWithinBoxMargin(
  from: readonly [number, number, number],
  to: readonly [number, number, number],
  box: PlacementAABB,
  margin: number,
): boolean {
  return (
    Math.min(from[0], to[0]) <= box.max[0] + margin &&
    Math.max(from[0], to[0]) >= box.min[0] - margin &&
    Math.min(from[1], to[1]) <= box.max[1] + margin &&
    Math.max(from[1], to[1]) >= box.min[1] - margin &&
    Math.min(from[2], to[2]) <= box.max[2] + margin &&
    Math.max(from[2], to[2]) >= box.min[2] - margin
  );
}

/**
 * Collects unique RGB colors of destination / adjacent parts touching a placement
 * arrow's landing box, landing point (`arrowTo`), or explicit `extraSegments`.
 * Used with `resolveContrastArrowColor` so arrows landing on red/orange bricks
 * automatically switch to high-contrast green even when the moved part itself is gray.
 */
export function collectArrowNeighborRgbs(
  arrowBox: PlacementAABB,
  neighbors: ReadonlyArray<ArrowColorNeighbor>,
  opts?: {
    arrowTo?: readonly [number, number, number] | null;
    offset?: readonly [number, number, number] | null;
    cameraAzDeg?: number | null;
    cameraElDeg?: number | null;
    extraSegments?: ReadonlyArray<PlacementArrowSegment> | null;
    suppressPrimary?: boolean;
    margin?: number;
  },
): Array<readonly [number, number, number]> {
  if (!neighbors || neighbors.length === 0) return [];
  const margin = opts?.margin ?? CONTACT_EPS;
  const suppressPrimary = Boolean(opts?.suppressPrimary);
  const arrowTo = opts?.arrowTo || null;
  const extraSegments = opts?.extraSegments || null;
  const offset = opts?.offset || null;
  const hasOffset = Boolean(offset && Math.hypot(offset[0], offset[1], offset[2]) > 4);
  const shaftFrom: Vec3 | null = !suppressPrimary && hasOffset && offset
    ? [
        arrowBox.center[0] + offset[0] * 0.85,
        arrowBox.center[1] + offset[1] * 0.85,
        arrowBox.center[2] + offset[2] * 0.85,
      ]
    : null;
  const shaftTo: Vec3 | null = shaftFrom
    ? (arrowTo ? [arrowTo[0], arrowTo[1], arrowTo[2]] : [arrowBox.center[0], arrowBox.center[1], arrowBox.center[2]])
    : null;

  let backDir: Vec3 | null = null;
  let rayOrigins: Vec3[] | null = null;
  if (
    typeof opts?.cameraAzDeg === 'number' &&
    Number.isFinite(opts.cameraAzDeg) &&
    typeof opts?.cameraElDeg === 'number' &&
    Number.isFinite(opts.cameraElDeg)
  ) {
    const { viewDir } = cameraBasis(opts.cameraAzDeg, opts.cameraElDeg);
    backDir = [-viewDir[0], -viewDir[1], -viewDir[2]];
    const origins: Vec3[] = [];
    if (shaftFrom && shaftTo) {
      for (const t of [0.2, 0.45, 0.7, 0.9]) {
        origins.push([
          shaftFrom[0] + (shaftTo[0] - shaftFrom[0]) * t,
          shaftFrom[1] + (shaftTo[1] - shaftFrom[1]) * t,
          shaftFrom[2] + (shaftTo[2] - shaftFrom[2]) * t,
        ]);
      }
    }
    if (extraSegments && extraSegments.length > 0) {
      for (const seg of extraSegments) {
        if (seg.isGuideLine) continue;
        for (const t of [0.3, 0.65]) {
          origins.push([
            seg.from[0] + (seg.to[0] - seg.from[0]) * t,
            seg.from[1] + (seg.to[1] - seg.from[1]) * t,
            seg.from[2] + (seg.to[2] - seg.from[2]) * t,
          ]);
        }
      }
    }
    if (origins.length > 0) rayOrigins = origins;
  }

  const out: Array<readonly [number, number, number]> = [];
  const seen = new Set<string>();

  for (let i = 0; i < neighbors.length; i++) {
    const n = neighbors[i];
    let hit = false;
    if (!suppressPrimary) {
      if (boxesWithinMargin(arrowBox, n.box, margin)) {
        hit = true;
      } else if (arrowTo && pointWithinBoxMargin(arrowTo, n.box, margin)) {
        hit = true;
      } else if (shaftFrom && shaftTo && segmentWithinBoxMargin(shaftFrom, shaftTo, n.box, margin)) {
        hit = true;
      }
    }
    if (!hit && extraSegments && extraSegments.length > 0) {
      for (let j = 0; j < extraSegments.length; j++) {
        const seg = extraSegments[j];
        if (segmentWithinBoxMargin(seg.from, seg.to, n.box, margin)) {
          hit = true;
          break;
        }
      }
    }
    if (!hit && backDir && rayOrigins) {
      for (let r = 0; r < rayOrigins.length; r++) {
        const hitT = rayIntersectsBox(rayOrigins[r], backDir, n.box, 0);
        if (hitT !== null && hitT <= 140) {
          hit = true;
          break;
        }
      }
    }
    if (!hit) continue;
    const key = `${n.rgb[0]},${n.rgb[1]},${n.rgb[2]}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(n.rgb);
    }
  }
  return out;
}

/**
 * Perceptual contrast-adaptive placement arrow color (matching official LEGO manuals):
 * when the base arrow color (default crimson red `#dc2626`) has low perceptual contrast
 * against the moved brick, its touching destination neighbor(s), or parts directly behind
 * the arrow shaft from the camera's viewpoint, automatically switches to the configured
 * fallback contrast color (default green `#16a34a`), or blue (`#2563eb`) if that also clashes.
 */
export function resolveContrastArrowColor(
  baseArrowHex: string,
  targetRgb: readonly [number, number, number],
  neighborRgbs: ReadonlyArray<readonly [number, number, number]> = [],
  fallbackArrowHex?: string,
): string {
  const baseHex = baseArrowHex || DEFAULT_ARROW_COLOR;
  const baseRgb = parseHexToRgb255(baseHex);
  const samples: Array<readonly [number, number, number]> = [targetRgb, ...neighborRgbs];

  let minDist = Infinity;
  for (const s of samples) {
    const d = perceptualRgbDistance(baseRgb, s);
    if (d < minDist) minDist = d;
  }
  if (minDist >= ARROW_CONTRAST_DIST_THRESHOLD) return baseHex;

  const prefHex = fallbackArrowHex || CONTRAST_ARROW_GREEN;
  const prefRgb = parseHexToRgb255(prefHex);
  let minPref = Infinity;
  for (const s of samples) {
    minPref = Math.min(minPref, perceptualRgbDistance(prefRgb, s));
  }
  // Prefer the configured fallback color whenever it clears clash (52 cleanly separates
  // actual LEGO greens < 35 from neutral Dark Bluish Gray ~58) and differs from base
  if (minPref >= 52 && perceptualRgbDistance(baseRgb, prefRgb) > 45) {
    return prefHex;
  }

  // Otherwise choose whichever high-contrast candidate has the greatest minimum distance
  const candidates = [prefHex, CONTRAST_ARROW_GREEN, CONTRAST_ARROW_BLUE];
  let bestHex = CONTRAST_ARROW_BLUE;
  let bestScore = -1;
  for (const hex of candidates) {
    const rgb = parseHexToRgb255(hex);
    if (perceptualRgbDistance(baseRgb, rgb) <= 45) continue;
    let minCand = Infinity;
    for (const s of samples) {
      minCand = Math.min(minCand, perceptualRgbDistance(rgb, s));
    }
    if (minCand > bestScore) {
      bestScore = minCand;
      bestHex = hex;
    }
  }
  return bestScore >= 0 ? bestHex : prefHex;
}

/**
 * Generates razor-thin dual alignment projection lines (without bulky 3D cones)
 * for compact multi-pin/dual-stud brackets attaching laterally onto dense frames
 * (matching 75192 p. 55 Step 76). Returns `null` when standard arrows are preferable.
 */
export function computePrecisionAlignmentLines(
  box: PlacementAABB,
  offset: readonly [number, number, number],
): PlacementArrowSegment[] | null {
  const ox = offset[0];
  const oy = offset[1];
  const oz = offset[2];
  const mag = Math.hypot(ox, oy, oz);
  if (mag < 12) return null;

  const s = boxSize(box);
  const maxDim = Math.max(s[0], s[1], s[2]);
  // Only compact brackets/clips/hinges (<= 48 LDU) attaching laterally
  if (maxDim > 48 || Math.abs(oy) >= Math.hypot(ox, oz)) return null;

  const ux = ox / mag;
  const uy = oy / mag;
  const uz = oz / mag;
  const absU = [Math.abs(ux), Math.abs(uy), Math.abs(uz)];
  let primaryAxis = 0;
  if (absU[1] >= absU[0] && absU[1] >= absU[2]) primaryAxis = 1;
  else if (absU[2] >= absU[0] && absU[2] >= absU[1]) primaryAxis = 2;

  const perpAxes = [0, 1, 2].filter((k) => k !== primaryAxis);
  const longAxis = s[perpAxes[0]] >= s[perpAxes[1]] ? perpAxes[0] : perpAxes[1];
  const longSpan = s[longAxis];
  // Require at least 2-stud span (~30 LDU) so two parallel alignment lines are clearly separated
  if (longSpan < 28) return null;

  const inset = Math.max(6, longSpan * 0.34);
  const c = box.center;
  const halfAlong = 0.5 * (Math.abs(ux) * s[0] + Math.abs(uy) * s[1] + Math.abs(uz) * s[2]);
  const fromDist = Math.max(4, mag - halfAlong - 1);
  const toDist = 0;

  return [-inset, inset].map((lat) => {
    const base: Vec3 = [c[0], c[1], c[2]];
    base[longAxis] += lat;
    return {
      from: [base[0] + ux * fromDist, base[1] + uy * fromDist, base[2] + uz * fromDist],
      to: [base[0] + ux * toDist, base[1] + uy * toDist, base[2] + uz * toDist],
      isGuideLine: true,
      isPrecisionLine: true,
    };
  });
}

/**
 * Pure geometric through-hole guide detector: when a slender pin, axle, or bar
 * is inserted laterally and penetrates a thicker host beam/brick/frame, computes
 * an alignment guide endpoint extending cleanly past the far exit face of the host.
 */
export function detectThroughHoleGuideTarget(
  partBox: PlacementAABB,
  offset: readonly [number, number, number],
  existingBoxes: ReadonlyArray<PlacementAABB>,
): [number, number, number] | null {
  if (!existingBoxes.length) return null;
  const [ox, oy, oz] = offset;
  if (Math.abs(oy) >= 1 || Math.hypot(ox, oz) < 10) return null;

  const axis: 0 | 2 = Math.abs(ox) >= Math.abs(oz) ? 0 : 2;
  const sign = offset[axis] > 0 ? 1 : -1;
  const s = boxSize(partBox);
  const perpAxes = axis === 0 ? ([1, 2] as const) : ([0, 1] as const);

  // Require genuine slender pin/axle/bar geometry along insertion axis (a 1-stud plate/brick is 20 LDU wide)
  if (s[axis] < 18 || Math.max(s[perpAxes[0]], s[perpAxes[1]]) > 16.5) return null;

  let farFace: number | null = null;
  for (const ob of existingBoxes) {
    if (!boxesIntersectStrict(partBox, ob, 1.0)) continue;
    const os = boxSize(ob);
    if (os[axis] < 10) continue;
    // Host must be larger than the pin/axle on at least one perpendicular axis (beam/frame/brick)
    if (os[perpAxes[0]] <= s[perpAxes[0]] + 4 && os[perpAxes[1]] <= s[perpAxes[1]] + 4) continue;
    // Pin/axle center must sit inside the host's perpendicular span (not edge-to-edge interlocking fingers)
    if (
      partBox.center[perpAxes[0]] <= ob.min[perpAxes[0]] + 0.5 ||
      partBox.center[perpAxes[0]] >= ob.max[perpAxes[0]] - 0.5 ||
      partBox.center[perpAxes[1]] <= ob.min[perpAxes[1]] + 0.5 ||
      partBox.center[perpAxes[1]] >= ob.max[perpAxes[1]] - 0.5
    ) {
      continue;
    }
    // Pin/axle must actually reach or pass through the host's far exit face along insertion axis
    const reachesFarFace = sign > 0
      ? partBox.min[axis] <= ob.min[axis] + 2
      : partBox.max[axis] >= ob.max[axis] - 2;
    if (!reachesFarFace) continue;
    const exitFace = sign > 0 ? ob.min[axis] : ob.max[axis];
    if (farFace === null || (sign > 0 ? exitFace < farFace : exitFace > farFace)) {
      farFace = exitFace;
    }
  }
  if (farFace === null) return null;

  const tip: [number, number, number] = [partBox.center[0], partBox.center[1], partBox.center[2]];
  tip[axis] = sign > 0 ? Math.min(partBox.min[axis], farFace) - 14 : Math.max(partBox.max[axis], farFace) + 14;
  return tip;
}

export interface AnimatedStepOffsetsInput {
  stepParts: ReadonlyArray<PlacementPartInput>;
  prevParts: ReadonlyArray<PlacementPartInput>;
  /** Manual user overrides or structural default offsets (e.g. submodel attachments) whose exact [x,y,z] are preserved verbatim. */
  explicitOffsets?: Record<string, { x: number; y: number; z: number }>;
  /** Automatic placement-arrow offsets: their insertion direction is honored, while non-coaxial magnitudes are harmonized to uniform animated lift distances. */
  autoOffsets?: Record<string, { x: number; y: number; z: number }>;
  /** True when this step attaches an already-constructed submodel, inline sub-assembly, or minifigure that must translate rigidly as a unit instead of moving parts individually. */
  rigidSubassembly?: boolean;
  /** Number of independent rigid subassembly instances attached in this step (defaults to 1). */
  rigidSubassemblyCount?: number;
}

/**
 * Computes physically grounded per-part animated offsets for every part in a step
 * (used by the Interactive 3D Viewer's animated offset toggle).
 *
 * General physical/geometric rules:
 * 1. Explicit manual or structural offsets (`explicitOffsets`) are preserved verbatim.
 * 2. When `rigidSubassembly` is true (attaching an already-constructed submodel, inline
 *    sub-assembly, or minifigure), parts are grouped into rigid instance(s) and every part
 *    within an instance shares a single rigid attachment translation vector determined from
 *    the interface with `prevParts` (coaxial shafts, engaged studs, engaged clips, or
 *    unblocked separation axis) so internal parts never fly apart.
 * 3. Automatic arrow offsets (`autoOffsets`) contribute their exact insertion direction,
 *    with a uniform thickness-based lift distance (`dimAlong + 24`, clamped to `[28, 48]` LDU)
 *    so side-by-side plates of different lengths never fly 2x farther than each other.
 * 4. Coaxial rod/axle/pin sleeves and through-holes are detected across all 3 world axes
 *    so Technic bushes, washers, gears, and pins always slide along their host shaft axis
 *    toward the unblocked end and clear the shaft tip, regardless of LDraw local-Y orientation.
 * 5. Engaged compiled studs (`detectEngagedStudDirection`) determine pull-off direction
 *    for upright, inverted, and SNOT pieces; otherwise falls back to obstacle-aware `localUp`.
 * 6. Coaxial/stacked siblings moving along the same direction are cleanly separated so
 *    their offset positions never overlap.
 */
export function computeAnimatedStepOffsets(
  input: AnimatedStepOffsetsInput,
): Map<string, Vec3> {
  const { stepParts, prevParts, explicitOffsets, autoOffsets } = input;
  const result = new Map<string, Vec3>();
  if (stepParts.length === 0) return result;

  let prevUnion: PlacementAABB | null = null;
  if (prevParts.length > 0) {
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let i = 0; i < prevParts.length; i++) {
      const b = prevParts[i].box;
      if (b.min[0] < minX) minX = b.min[0]; if (b.max[0] > maxX) maxX = b.max[0];
      if (b.min[1] < minY) minY = b.min[1]; if (b.max[1] > maxY) maxY = b.max[1];
      if (b.min[2] < minZ) minZ = b.min[2]; if (b.max[2] > maxZ) maxZ = b.max[2];
    }
    prevUnion = {
      min: [minX, minY, minZ],
      max: [maxX, maxY, maxZ],
      center: [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5],
    };
  }

  interface CoaxialMatch {
    axis: 0 | 1 | 2;
    isSleeveAroundRod: boolean;
    rodMin: number;
    rodMax: number;
    hostIds: Set<string>;
  }

  const findCoaxialMatch = (pBox: PlacementAABB): CoaxialMatch | null => {
    const s = boxSize(pBox);
    const bestByAxis: Array<CoaxialMatch | null> = [null, null, null];
    for (let i = 0; i < prevParts.length; i++) {
      const ref = prevParts[i];
      const rb = ref.box;
      const ov0 = overlap1D(pBox.min[0], pBox.max[0], rb.min[0], rb.max[0]);
      const ov1 = overlap1D(pBox.min[1], pBox.max[1], rb.min[1], rb.max[1]);
      const ov2 = overlap1D(pBox.min[2], pBox.max[2], rb.min[2], rb.max[2]);
      if (ov0 <= 1.5 || ov1 <= 1.5 || ov2 <= 1.5) continue;
      const ov = [ov0, ov1, ov2];
      const rs = boxSize(rb);

      for (let a = 0; a < 3; a++) {
        const axis = a as 0 | 1 | 2;
        const pA = (axis + 1) % 3;
        const pB = (axis + 2) % 3;
        const coaxialCross =
          ov[pA] >= Math.min(s[pA], rs[pA]) * 0.68 &&
          ov[pB] >= Math.min(s[pB], rs[pB]) * 0.68;
        if (!coaxialCross) continue;

        const refElongated = rs[axis] >= Math.max(rs[pA], rs[pB]) * 1.5;
        const refProtrudes = rb.max[axis] > pBox.max[axis] + 2 || rb.min[axis] < pBox.min[axis] - 2;
        const partWrapsRef = s[pA] >= rs[pA] - 1 && s[pB] >= rs[pB] - 1;
        const isSleeveAroundRod = refElongated && refProtrudes && partWrapsRef;

        const partElongated = s[axis] >= Math.max(s[pA], s[pB]) * 1.35;
        const partProtrudes = pBox.max[axis] > rb.max[axis] + 2 || pBox.min[axis] < rb.min[axis] - 2;
        const refWider = Math.max(rs[pA], rs[pB]) >= Math.max(s[pA], s[pB]) * 1.2;
        const isPinInHost = partElongated && partProtrudes && refWider;

        const otherHoriz: 0 | 2 = axis === 0 ? 2 : 0;
        const isPanelInFrame =
          axis !== 1 &&
          pBox.min[1] >= rb.min[1] + 1.5 &&
          pBox.max[1] <= rb.max[1] - 1.5 &&
          s[1] >= s[axis] * 1.5 &&
          (s[otherHoriz] >= s[axis] * 1.4 || rs[otherHoriz] >= rs[axis] * 1.4) &&
          pBox.min[otherHoriz] >= rb.min[otherHoriz] - 1.5 &&
          pBox.max[otherHoriz] <= rb.max[otherHoriz] + 1.5;

        if (!isSleeveAroundRod && !isPinInHost && !isPanelInFrame) continue;

        const existing = bestByAxis[axis];
        if (!existing) {
          bestByAxis[axis] = {
            axis,
            isSleeveAroundRod,
            rodMin: isSleeveAroundRod ? rb.min[axis] : pBox.min[axis],
            rodMax: isSleeveAroundRod ? rb.max[axis] : pBox.max[axis],
            hostIds: new Set([ref.id]),
          };
        } else {
          existing.hostIds.add(ref.id);
          if (isSleeveAroundRod) {
            existing.isSleeveAroundRod = true;
            if (rb.min[axis] < existing.rodMin) existing.rodMin = rb.min[axis];
            if (rb.max[axis] > existing.rodMax) existing.rodMax = rb.max[axis];
          }
        }
      }
    }
    // Prefer sleeve-around-rod matches first, then Y axis, then X/Z
    for (const a of [1, 0, 2] as const) {
      if (bestByAxis[a]?.isSleeveAroundRod) return bestByAxis[a];
    }
    for (const a of [1, 0, 2] as const) {
      if (bestByAxis[a]) return bestByAxis[a];
    }
    return null;
  };

  const isDirBlockedByPrev = (
    pBox: PlacementAABB,
    axis: 0 | 1 | 2,
    sign: 1 | -1,
    ignoreIds: ReadonlySet<string>,
  ): boolean => {
    const pA = (axis + 1) % 3;
    const pB = (axis + 2) % 3;
    for (let i = 0; i < prevParts.length; i++) {
      const ref = prevParts[i];
      if (ignoreIds.has(ref.id)) continue;
      const rb = ref.box;
      if (
        overlap1D(pBox.min[pA], pBox.max[pA], rb.min[pA], rb.max[pA]) <= 2 ||
        overlap1D(pBox.min[pB], pBox.max[pB], rb.min[pB], rb.max[pB]) <= 2
      ) {
        continue;
      }
      if (sign > 0) {
        if (rb.max[axis] > pBox.max[axis] + 2 && rb.min[axis] > pBox.min[axis] - 2) return true;
      } else {
        if (rb.min[axis] < pBox.min[axis] - 2 && rb.max[axis] < pBox.max[axis] + 2) return true;
      }
    }
    return false;
  };

  const emptySet = new Set<string>();

  if (input.rigidSubassembly) {
    const expectedCount = Math.max(1, Math.round(input.rigidSubassemblyCount ?? 1));
    let groups: PlacementPartInput[][];
    if (expectedCount <= 1 || stepParts.length <= 1) {
      groups = [Array.from(stepParts)];
    } else {
      // Partition into spatially connected rigid instances using AABB proximity
      const visited = new Uint8Array(stepParts.length);
      groups = [];
      for (let i = 0; i < stepParts.length; i++) {
        if (visited[i]) continue;
        visited[i] = 1;
        const comp: PlacementPartInput[] = [];
        const queue: number[] = [i];
        while (queue.length > 0) {
          const cur = queue.pop()!;
          comp.push(stepParts[cur]);
          for (let j = 0; j < stepParts.length; j++) {
            if (visited[j]) continue;
            if (boxesWithinMargin(stepParts[cur].box, stepParts[j].box, 4.0)) {
              visited[j] = 1;
              queue.push(j);
            }
          }
        }
        groups.push(comp);
      }
      // If slight internal gaps split an instance into extra pieces, merge closest pairs
      // until at most `expectedCount` rigid groups remain.
      const groupUnion = (g: ReadonlyArray<PlacementPartInput>): PlacementAABB => {
        let u = g[0].box;
        for (let k = 1; k < g.length; k++) u = unionBox(u, g[k].box);
        return u;
      };
      const boxGapDist = (a: PlacementAABB, b: PlacementAABB): number => {
        const dx = Math.max(0, a.min[0] - b.max[0], b.min[0] - a.max[0]);
        const dy = Math.max(0, a.min[1] - b.max[1], b.min[1] - a.max[1]);
        const dz = Math.max(0, a.min[2] - b.max[2], b.min[2] - a.max[2]);
        return Math.hypot(dx, dy, dz);
      };
      while (groups.length > expectedCount) {
        const unions = groups.map(groupUnion);
        let bestI = 0;
        let bestJ = 1;
        let bestDist = Infinity;
        for (let a = 0; a < groups.length; a++) {
          for (let b = a + 1; b < groups.length; b++) {
            const d = boxGapDist(unions[a], unions[b]);
            if (d < bestDist) {
              bestDist = d;
              bestI = a;
              bestJ = b;
            }
          }
        }
        groups[bestI] = [...groups[bestI], ...groups[bestJ]];
        groups.splice(bestJ, 1);
      }
    }

    interface DirVote {
      dir: Vec3;
      weight: number;
      tipClearDist: number;
    }
    const pickConsensusDir = (votes: ReadonlyArray<DirVote>): { dir: Vec3; tipClearDist: number } | null => {
      if (votes.length === 0) return null;
      const clusters: Array<{ dir: Vec3; weight: number; tipClearDist: number }> = [];
      for (let i = 0; i < votes.length; i++) {
        const v = votes[i];
        let matched = false;
        for (let c = 0; c < clusters.length; c++) {
          const cl = clusters[c];
          const dot = cl.dir[0] * v.dir[0] + cl.dir[1] * v.dir[1] + cl.dir[2] * v.dir[2];
          if (dot >= 0.94) {
            cl.weight += v.weight;
            if (v.tipClearDist > cl.tipClearDist) cl.tipClearDist = v.tipClearDist;
            matched = true;
            break;
          }
        }
        if (!matched) {
          clusters.push({ dir: v.dir, weight: v.weight, tipClearDist: v.tipClearDist });
        }
      }
      clusters.sort((a, b) => b.weight - a.weight);
      return { dir: clusters[0].dir, tipClearDist: clusters[0].tipClearDist };
    };

    for (let gi = 0; gi < groups.length; gi++) {
      const grp = groups[gi];
      // 1. Honor explicit manual or structural offsets if present on this rigid group
      const explicitInGrp: Array<{ id: string; vec: Vec3 }> = [];
      for (let k = 0; k < grp.length; k++) {
        const exp = explicitOffsets?.[grp[k].id];
        if (exp) {
          const ox = Number(exp.x) || 0;
          const oy = Number(exp.y) || 0;
          const oz = Number(exp.z) || 0;
          if (Math.hypot(ox, oy, oz) >= 6) {
            explicitInGrp.push({ id: grp[k].id, vec: [+ox.toFixed(2), +oy.toFixed(2), +oz.toFixed(2)] });
          }
        }
      }
      if (explicitInGrp.length === grp.length) {
        for (let k = 0; k < explicitInGrp.length; k++) {
          result.set(explicitInGrp[k].id, explicitInGrp[k].vec);
        }
        continue;
      }
      if (explicitInGrp.length > 0) {
        const sharedVec = explicitInGrp[0].vec;
        for (let k = 0; k < grp.length; k++) {
          result.set(grp[k].id, sharedVec);
        }
        continue;
      }

      // 2. Determine single rigid attachment direction from interface with prevParts
      let groupBox = grp[0].box;
      for (let k = 1; k < grp.length; k++) groupBox = unionBox(groupBox, grp[k].box);

      const coaxialVotes: DirVote[] = [];
      const studVotes: DirVote[] = [];
      const clipVotes: DirVote[] = [];

      if (prevParts.length > 0) {
        for (let k = 0; k < grp.length; k++) {
          const p = grp[k];
          const pBox = p.box;
          const coax = findCoaxialMatch(pBox);
          if (coax) {
            const a = coax.axis;
            const posBlocked = isDirBlockedByPrev(pBox, a, 1, coax.hostIds);
            const negBlocked = isDirBlockedByPrev(pBox, a, -1, coax.hostIds);
            let sgn: 1 | -1;
            if (posBlocked && !negBlocked) sgn = -1;
            else if (negBlocked && !posBlocked) sgn = 1;
            else if (coax.isSleeveAroundRod) {
              sgn = (coax.rodMax - pBox.max[a]) <= (pBox.min[a] - coax.rodMin) ? 1 : -1;
            } else if (prevUnion) {
              sgn = pBox.center[a] - prevUnion.center[a] < -2 ? -1 : 1;
            } else {
              sgn = 1;
            }
            const cDir: Vec3 = [a === 0 ? sgn : 0, a === 1 ? sgn : 0, a === 2 ? sgn : 0];
            const tipClear = coax.isSleeveAroundRod
              ? (sgn > 0
                  ? Math.max(0, coax.rodMax - pBox.min[a] + 16)
                  : Math.max(0, pBox.max[a] - coax.rodMin + 16))
              : 0;
            coaxialVotes.push({ dir: cDir, weight: coax.isSleeveAroundRod ? 3 : 2, tipClearDist: tipClear });
          }

          const touching = prevParts.filter((rp) => boxesWithinMargin(pBox, rp.box, COLOR_NEIGHBOR_EPS));
          if (touching.length > 0) {
            const studRes = findEngagedStuds(p, touching);
            if (studRes?.pullDir) {
              studVotes.push({
                dir: studRes.pullDir,
                weight: Math.max(1, studRes.studPoints.length),
                tipClearDist: 0,
              });
            }
            const clipRes = findEngagedClips(p, touching);
            if (clipRes?.pullDir) {
              clipVotes.push({ dir: clipRes.pullDir, weight: 1, tipClearDist: 0 });
            }
          }
        }
      }

      const chosen =
        pickConsensusDir(coaxialVotes) ||
        pickConsensusDir(studVotes) ||
        pickConsensusDir(clipVotes);

      let dir: Vec3;
      let tipClearDist = 0;
      if (chosen) {
        dir = chosen.dir;
        tipClearDist = chosen.tipClearDist;
      } else if (prevParts.length === 0) {
        dir = [0, 1, 0];
      } else {
        let refBox = prevUnion;
        let nMinX = Infinity, nMinY = Infinity, nMinZ = Infinity;
        let nMaxX = -Infinity, nMaxY = -Infinity, nMaxZ = -Infinity;
        let nearCount = 0;
        for (let j = 0; j < prevParts.length; j++) {
          const b = prevParts[j].box;
          const dx = Math.max(0, groupBox.min[0] - b.max[0], b.min[0] - groupBox.max[0]);
          const dy = Math.max(0, groupBox.min[1] - b.max[1], b.min[1] - groupBox.max[1]);
          const dz = Math.max(0, groupBox.min[2] - b.max[2], b.min[2] - groupBox.max[2]);
          if (dx <= 10 && dy <= 10 && dz <= 10) {
            if (b.min[0] < nMinX) nMinX = b.min[0]; if (b.max[0] > nMaxX) nMaxX = b.max[0];
            if (b.min[1] < nMinY) nMinY = b.min[1]; if (b.max[1] > nMaxY) nMaxY = b.max[1];
            if (b.min[2] < nMinZ) nMinZ = b.min[2]; if (b.max[2] > nMaxZ) nMaxZ = b.max[2];
            nearCount++;
          }
        }
        if (nearCount > 0) {
          refBox = {
            min: [nMinX, nMinY, nMinZ],
            max: [nMaxX, nMaxY, nMaxZ],
            center: [(nMinX + nMaxX) * 0.5, (nMinY + nMaxY) * 0.5, (nMinZ + nMaxZ) * 0.5],
          };
        }
        const upBlocked = isDirBlockedByPrev(groupBox, 1, 1, emptySet);
        const downBlocked = isDirBlockedByPrev(groupBox, 1, -1, emptySet);
        const dy = refBox ? groupBox.center[1] - refBox.center[1] : 0;
        if (dy >= -2 && !upBlocked) {
          dir = [0, 1, 0];
        } else if (dy < -2 && !downBlocked) {
          dir = [0, -1, 0];
        } else if (!upBlocked) {
          dir = [0, 1, 0];
        } else if (!downBlocked) {
          dir = [0, -1, 0];
        } else {
          // Both vertical directions blocked: pick the best unblocked horizontal axis
          const candidates: Array<{ dir: Vec3; score: number }> = [];
          const axes: Array<0 | 2> = [0, 2];
          for (const a of axes) {
            for (const sgn of [1, -1] as const) {
              if (!isDirBlockedByPrev(groupBox, a, sgn, emptySet)) {
                const sep = refBox ? (groupBox.center[a] - refBox.center[a]) * sgn : 0;
                candidates.push({ dir: [a === 0 ? sgn : 0, 0, a === 2 ? sgn : 0], score: sep });
              }
            }
          }
          candidates.sort((a, b) => b.score - a.score);
          dir = candidates.length > 0 ? candidates[0].dir : [0, 1, 0];
        }
      }

      const dist = Math.min(96, Math.max(40, Math.round(tipClearDist)));
      const sharedVec: Vec3 = [
        +(dir[0] * dist).toFixed(2),
        +(dir[1] * dist).toFixed(2),
        +(dir[2] * dist).toFixed(2),
      ];
      for (let k = 0; k < grp.length; k++) {
        result.set(grp[k].id, sharedVec);
      }
    }
    return result;
  }

  interface ResolvedItem {
    part: PlacementPartInput;
    dir: Vec3;
    dist: number;
    isExplicit: boolean;
  }

  const items: ResolvedItem[] = [];

  for (let i = 0; i < stepParts.length; i++) {
    const p = stepParts[i];
    const pBox = p.box;
    const s = boxSize(pBox);

    const exp = explicitOffsets?.[p.id];
    if (exp) {
      const mag = Math.hypot(Number(exp.x) || 0, Number(exp.y) || 0, Number(exp.z) || 0);
      if (mag >= 6) {
        const ox = Number(exp.x) || 0;
        const oy = Number(exp.y) || 0;
        const oz = Number(exp.z) || 0;
        items.push({
          part: p,
          dir: [ox / mag, oy / mag, oz / mag],
          dist: mag,
          isExplicit: true,
        });
        continue;
      }
    }

    const coaxial = findCoaxialMatch(pBox);
    let dir: Vec3 | null = null;
    let tipClearDist = 0;

    const auto = autoOffsets?.[p.id];
    if (auto) {
      const ox = Number(auto.x) || 0;
      const oy = Number(auto.y) || 0;
      const oz = Number(auto.z) || 0;
      const mag = Math.hypot(ox, oy, oz);
      if (mag >= 6) {
        dir = [ox / mag, oy / mag, oz / mag];
        if (coaxial && coaxial.isSleeveAroundRod && Math.abs(dir[coaxial.axis]) >= 0.85) {
          const sgn = dir[coaxial.axis] >= 0 ? 1 : -1;
          tipClearDist = sgn > 0
            ? Math.max(0, coaxial.rodMax - pBox.min[coaxial.axis] + 16)
            : Math.max(0, pBox.max[coaxial.axis] - coaxial.rodMin + 16);
        }
      }
    }

    if (!dir && prevParts.length > 0) {
      const clipRes = findEngagedClips(p, prevParts);
      if (clipRes?.pullDir) {
        dir = clipRes.pullDir;
      }
    }

    if (!dir && coaxial) {
      const a = coaxial.axis;
      const posBlocked = isDirBlockedByPrev(pBox, a, 1, coaxial.hostIds);
      const negBlocked = isDirBlockedByPrev(pBox, a, -1, coaxial.hostIds);
      let sgn: 1 | -1;
      if (posBlocked && !negBlocked) {
        sgn = -1;
      } else if (negBlocked && !posBlocked) {
        sgn = 1;
      } else if (coaxial.isSleeveAroundRod) {
        const distToMax = coaxial.rodMax - pBox.max[a];
        const distToMin = pBox.min[a] - coaxial.rodMin;
        sgn = distToMax <= distToMin ? 1 : -1;
      } else if (prevUnion) {
        sgn = pBox.center[a] - prevUnion.center[a] < -2 ? -1 : 1;
      } else {
        sgn = 1;
      }
      dir = [a === 0 ? sgn : 0, a === 1 ? sgn : 0, a === 2 ? sgn : 0];
      if (coaxial.isSleeveAroundRod) {
        tipClearDist = sgn > 0
          ? Math.max(0, coaxial.rodMax - pBox.min[a] + 16)
          : Math.max(0, pBox.max[a] - coaxial.rodMin + 16);
      }
    }

    if (!dir && prevParts.length > 0) {
      const studRes = findEngagedStuds(p, prevParts);
      if (studRes?.pullDir) {
        dir = studRes.pullDir;
      }
    }

    if (!dir) {
      const rawUp = p.localUp ?? [0, 1, 0];
      const upLen = Math.hypot(rawUp[0], rawUp[1], rawUp[2]) || 1;
      const su: Vec3 = [rawUp[0] / upLen, rawUp[1] / upLen, rawUp[2] / upLen];
      let refBox = prevUnion;
      if (prevParts.length > 0) {
        let nMinX = Infinity, nMinY = Infinity, nMinZ = Infinity;
        let nMaxX = -Infinity, nMaxY = -Infinity, nMaxZ = -Infinity;
        let nearCount = 0;
        for (let j = 0; j < prevParts.length; j++) {
          const b = prevParts[j].box;
          const dx = Math.max(0, pBox.min[0] - b.max[0], b.min[0] - pBox.max[0]);
          const dy = Math.max(0, pBox.min[1] - b.max[1], b.min[1] - pBox.max[1]);
          const dz = Math.max(0, pBox.min[2] - b.max[2], b.min[2] - pBox.max[2]);
          if (dx <= 10 && dy <= 10 && dz <= 10) {
            if (b.min[0] < nMinX) nMinX = b.min[0]; if (b.max[0] > nMaxX) nMaxX = b.max[0];
            if (b.min[1] < nMinY) nMinY = b.min[1]; if (b.max[1] > nMaxY) nMaxY = b.max[1];
            if (b.min[2] < nMinZ) nMinZ = b.min[2]; if (b.max[2] > nMaxZ) nMaxZ = b.max[2];
            nearCount++;
          }
        }
        if (nearCount > 0) {
          refBox = {
            min: [nMinX, nMinY, nMinZ],
            max: [nMaxX, nMaxY, nMaxZ],
            center: [(nMinX + nMaxX) * 0.5, (nMinY + nMaxY) * 0.5, (nMinZ + nMaxZ) * 0.5],
          };
        }
      }
      let sgn: 1 | -1 = 1;
      if (refBox) {
        const proj =
          (pBox.center[0] - refBox.center[0]) * su[0] +
          (pBox.center[1] - refBox.center[1]) * su[1] +
          (pBox.center[2] - refBox.center[2]) * su[2];
        sgn = proj < -2 ? -1 : 1;
      }
      const ax = Math.abs(su[0]), ay = Math.abs(su[1]), az = Math.abs(su[2]);
      if (Math.max(ax, ay, az) >= 0.94 && prevParts.length > 0) {
        const axis: 0 | 1 | 2 = ax >= ay && ax >= az ? 0 : (ay >= az ? 1 : 2);
        const effSign: 1 | -1 = su[axis] * sgn >= 0 ? 1 : -1;
        if (
          isDirBlockedByPrev(pBox, axis, effSign, emptySet) &&
          !isDirBlockedByPrev(pBox, axis, (effSign === 1 ? -1 : 1), emptySet)
        ) {
          sgn = sgn === 1 ? -1 : 1;
        }
      }
      dir = [su[0] * sgn, su[1] * sgn, su[2] * sgn];
    }

    const dimAlong = Math.abs(dir[0]) * s[0] + Math.abs(dir[1]) * s[1] + Math.abs(dir[2]) * s[2];
    const baseDist = Math.max(28, Math.min(48, Math.round(dimAlong + 24)));
    const dist = Math.min(96, Math.max(baseDist, Math.round(tipClearDist)));
    items.push({ part: p, dir, dist, isExplicit: false });
  }

  // Separate any sibling parts moving along the same direction whose shifted boxes overlap
  // (e.g. a washer and knob sliding off the same end of an axle, or stacked plates).
  const placedBoxes: Array<{ item: ResolvedItem; box: PlacementAABB }> = [];
  const order = items
    .map((item, idx) => ({
      item,
      idx,
      proj:
        item.part.box.center[0] * item.dir[0] +
        item.part.box.center[1] * item.dir[1] +
        item.part.box.center[2] * item.dir[2],
    }))
    .sort((a, b) => a.proj - b.proj);

  for (let i = 0; i < order.length; i++) {
    const it = order[i].item;
    let shifted = shiftBox(it.part.box, it.dir[0] * it.dist, it.dir[1] * it.dist, it.dir[2] * it.dist);
    if (!it.isExplicit) {
      for (let pass = 0; pass < 4; pass++) {
        let bumped = false;
        for (let j = 0; j < placedBoxes.length; j++) {
          const prevPlaced = placedBoxes[j];
          const dot =
            it.dir[0] * prevPlaced.item.dir[0] +
            it.dir[1] * prevPlaced.item.dir[1] +
            it.dir[2] * prevPlaced.item.dir[2];
          if (dot < 0.95) continue;
          if (!boxesIntersectStrict(shifted, prevPlaced.box, 1.0)) continue;
          // Push this outer sibling cleanly past `prevPlaced.box` along `it.dir`
          const ax = Math.abs(it.dir[0]), ay = Math.abs(it.dir[1]), az = Math.abs(it.dir[2]);
          const axis: 0 | 1 | 2 = ax >= ay && ax >= az ? 0 : (ay >= az ? 1 : 2);
          const sgn = it.dir[axis] >= 0 ? 1 : -1;
          const reqShift = sgn > 0
            ? (prevPlaced.box.max[axis] + 8 - shifted.min[axis])
            : (shifted.max[axis] - (prevPlaced.box.min[axis] - 8));
          const extra = Math.max(8, Math.ceil(reqShift / Math.max(0.5, Math.abs(it.dir[axis]))));
          it.dist = Math.min(136, it.dist + extra);
          shifted = shiftBox(it.part.box, it.dir[0] * it.dist, it.dir[1] * it.dist, it.dir[2] * it.dist);
          bumped = true;
        }
        if (!bumped) break;
      }
    }
    placedBoxes.push({ item: it, box: shifted });
  }

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    result.set(it.part.id, [
      +(it.dir[0] * it.dist).toFixed(2),
      +(it.dir[1] * it.dist).toFixed(2),
      +(it.dir[2] * it.dist).toFixed(2),
    ]);
  }
  return result;
}




