/**
 * Official LEGO-Style Play-Feature Demonstration Page Planner, Rigid-Body Pose
 * Transforms, Geometric Zoom Framing, and Placement-Arrow-Unified Motion Renderers.
 *
 * Inspired by Creator 3-in-1 Record Player (#31172 p. 103), Ideas Saturn V
 * (#92176 p. 4, 13), and Modular Police Station (#10278):
 *   - Purely geometric & physical feature detection (zero model-specific heuristics):
 *     1. Hinged / articulated mechanisms (world-space `hingePose` specs, non-orthogonal
 *        rotation matrices, hinges, clips, doors, hatches, lids, wings, arms) — computes
 *        a true physical hinge pivot/axis and actually articulates the moving sub-assembly
 *        in static renders (and animates it in the Interactive 3D preview)
 *     2. Rotating / articulated-joint / spinning mechanisms (macro vertical-axis
 *        articulation joints splitting two major halves of a model, rotating turntables/
 *        turrets, wheels, gears, propellers, rotors, axles, pulleys, steering) — physically
 *        rotates the moving assembly around its true 3D pivot/spin axis
 *     3. Detachable / lift-off modular sections (world-space attached submodels or
 *        removable upper modules, including roof-mounted rider parts) with non-destructive
 *        `+Y` lift pose delta and gap-centered double-headed arrow
 *     4. External inter-model / coupling interfaces (unoccupied exterior couplers,
 *        magnets, buffers, towballs/hitches, or unobstructed exterior Technic pin
 *        ports) with tight exterior mating arrows & `companionParts` hook
 *     5. Multi-angle display showcase fallback (ensuring every model gets a rich
 *        2–4 panel spread)
 *   - Pure geometric closeup framing: localized movable mechanisms (small part count
 *     and bounding span relative to the whole model) automatically frame a zoomed
 *     `focusBox` with surrounding context, whereas macro whole-model motions (such as
 *     articulated joints turning a major half of the model or full removable roofs)
 *     preserve full-model framing.
 *   - Unified placement-arrow rendering: builds native 3D `PlacementArrowSpec` geometry
 *     (straight double-headed shafts & curved motion arcs) so Play Feature arrows
 *     automatically obey active Placement Arrow style settings (`flat` 2D vs `3d`,
 *     primary/fallback contrast colors, outlines, outline line weight, and 3D lighting)
 *     across Live DOM, PDF Export, Print, and Interactive 3D HTML Export.
 */

import {
  DEFAULT_ARROW_COLOR,
  type PlacementArrowSpec,
  type PlacementCurvedArrowSpec,
} from './placementArrows';

export type PlayFeatureKind = 'hinge' | 'rotate' | 'detach' | 'couple' | 'view';

export type Vec3 = [number, number, number];

export interface PlayFeatureWorldBox {
  min: readonly [number, number, number];
  max: readonly [number, number, number];
  center?: readonly [number, number, number];
}

export type PlayFeaturePoseTransform =
  | {
      type: 'translate';
      offset: Vec3;
    }
  | {
      type: 'rotate';
      pivot: Vec3;
      axis: Vec3;
      angleDeg: number;
    };

export interface PlayFeatureArrow3D {
  kind: PlayFeatureKind;
  /** World-space center / anchor point (pivot for `hinge`/`rotate`, midpoint for `detach`/`couple`). */
  anchor: Vec3;
  /** Unit 3D vector: separation/mating axis for `detach`/`couple`, rotation axis for `hinge`/`rotate`. */
  axis: Vec3;
  /** Optional unit 3D vector perpendicular to `axis` defining the arc start direction (`0°`). */
  tangent?: Vec3;
  /** Physical arrow radius (for curved arcs) or shaft length (for straight arrows) in LDU. */
  spanLdu: number;
  /** Optional explicit arc start angle in degrees relative to `tangent` (curved arrows). */
  startAngleDeg?: number;
  /** Optional explicit arc end angle in degrees relative to `tangent` (curved arrows). */
  endAngleDeg?: number;
  /** Whether to draw an arrowhead at the start of the path. */
  headAtStart?: boolean;
  /** Whether to draw an arrowhead at the end of the path. */
  headAtEnd?: boolean;
}

export type PlayFeatureConnectorKind =
  | 'coupler'
  | 'technic_port'
  | 'tow_hitch'
  | 'dock_clip'
  | 'rail_interface';

export interface PlayFeatureExternalInterface {
  connectorKind: PlayFeatureConnectorKind;
  anchor: Vec3;
  outwardNormal: Vec3;
  partIds: string[];
  /** Optional reference to an external/companion model (Phase 2 authoring). */
  companionModelRef?: string;
}

export interface PlayFeaturePanel {
  id: string;
  kind: PlayFeatureKind;
  label: string;
  /** Recommended camera azimuth (degrees) to showcase this feature clearly. */
  az: number;
  /** Recommended camera elevation (degrees). */
  el: number;
  /** Optional camera zoom multiplier (default 1.0). */
  zoom?: number;
  /** Part IDs participating in this play feature (for pose transforms & framing). */
  partIds: string[];
  /** Optional non-destructive rigid-body pose delta applied to `partIds` before rendering. */
  poseTransform?: PlayFeaturePoseTransform;
  /** Optional 3D world-space motion arrow rendered via PlacementArrowSpec or 2D projection fallback. */
  arrow3d?: PlayFeatureArrow3D;
  /** Optional exterior inter-model interface metadata (for `couple` panels). */
  externalInterface?: PlayFeatureExternalInterface;
  /** Optional companion/second-model parts rendered alongside the primary model. */
  companionParts?: ReadonlyArray<any>;
  /** Framing hint (`full` model or `closeup` region). */
  framing?: 'full' | 'closeup';
  /** Optional world-space bounding box for `closeup` panels (includes rest+actuated parts, arrow & context). */
  focusBox?: {
    min: Vec3;
    max: Vec3;
  };
  /** Animation hint for Interactive 3D Viewer (`oscillate` back-and-forth, continuous `spin`, or `none`). */
  animationMode?: 'oscillate' | 'spin' | 'none';
}

export interface PlayFeaturePartInput {
  id: string;
  partId: string;
  title: string;
  /** Optional 3D position (LDU). */
  x?: number;
  y?: number;
  z?: number;
  /** Optional 3×3 row-major rotation matrix. */
  m?: ReadonlyArray<number>;
  /** Optional world-space bounding box (LDU). */
  box?: PlayFeatureWorldBox;
  /** Optional owning chapter or submodel ID. */
  chapterId?: string;
  submodelId?: string;
  /** True when the part belongs to a minifigure character or handheld accessory. */
  isMinifig?: boolean;
}

export interface PlayFeatureChapterInput {
  id: string;
  kind?: string;
  name?: string;
  isSectionModule?: boolean;
  /** Optional list of world-space part IDs belonging to this chapter/submodel. */
  partIds?: ReadonlyArray<string>;
}

export interface PlayFeatureHingeInput {
  id: string;
  partIds: ReadonlyArray<string>;
  pivot?: readonly [number, number, number];
  axis?: readonly [number, number, number];
  tangent?: readonly [number, number, number];
  angleDeg?: number;
  radius?: number;
}

export interface DetectPlayFeatureOptions {
  /** Exact hinged assemblies already computed during step generation (`step.hingePose`). */
  hingePoses?: ReadonlyArray<PlayFeatureHingeInput>;
  /** Maximum number of panels to emit (default 4). */
  maxPanels?: number;
}

export interface PlayFeatureGridSlot {
  /** Normalized 0..1 coordinates inside the page grid area. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** CSS grid placement (1-indexed) for Live DOM parity. */
  colStart: number;
  colSpan: number;
  rowStart: number;
  rowSpan: number;
}

export interface PlayFeatureGridLayout {
  cols: number;
  rows: number;
  slots: PlayFeatureGridSlot[];
}

export interface PlayFeatureDividerLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface ProjectedPlayFeatureArrow2D {
  kind: PlayFeatureKind;
  points: Array<[number, number]>;
  headAtStart: boolean;
  headAtEnd: boolean;
  strokeWidth: number;
}

export interface PlayFeatureArrowStyleOptions {
  color?: string;
  outlines?: boolean;
  outlineLineWeight?: 'light' | 'medium' | 'heavy' | 'extra-heavy';
  style?: 'flat' | '3d';
}

const ROTATE_RE = /\b(wheel|tire|tyre|gear|turntable|propeller|rotor|axle|pulley|steering)\b/i;
const TURNTABLE_RE = /\b(turntable|steering|swivel)\b/i;
const JOINT_PIVOT_RE = /\b(turntable|axle|pin|disc|round\s+plate|round\s+tile|swivel)\b/i;
const HINGE_RE = /\b(hinge|clip|ball\s*joint|socket|bar\s*holder|door|hatch|lid|wing|(?:mechanical|robot|crane|technic|hinge)\s+arm)\b/i;
const COUPLER_RE = /\b(magnet|coupler|coupling|buffer|tow\s*ball|towball|hitch|hook)\b/i;
const TECHNIC_PORT_RE = /\btechnic\s+(?:brick|beam|liftarm)\b.*\bhole/i;
const MINIFIG_TITLE_RE = /\b(minifig|minifigure)\b/i;
const MINIFIG_PART_ID_RE = /^(?:bl_)?(?:3814|3815|3816|3817|3818|3819|3820|970|973|3626|28621|93091)(?:[^0-9]|$)/i;

function isMinifigPart(p: PlayFeaturePartInput): boolean {
  if (p.isMinifig) return true;
  if (MINIFIG_TITLE_RE.test(p.title || '')) return true;
  const normPid = (p.partId || '').replace(/\.dat$/i, '').trim();
  if (normPid && MINIFIG_PART_ID_RE.test(normPid)) return true;
  return false;
}

const IDENTITY_MAT3: readonly number[] = [1, 0, 0, 0, 1, 0, 0, 0, 1];

interface BoxInfo {
  min: Vec3;
  max: Vec3;
  center: Vec3;
  size: Vec3;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function add3(a: readonly number[], b: readonly number[]): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function sub3(a: readonly number[], b: readonly number[]): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function scale3(a: readonly number[], s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function dot3(a: readonly number[], b: readonly number[]): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross3(a: readonly number[], b: readonly number[]): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function len3(a: readonly number[]): number {
  return Math.hypot(a[0], a[1], a[2]);
}

function normalize3(a: readonly number[], fallback: Vec3 = [0, 1, 0]): Vec3 {
  const l = len3(a);
  if (l < 1e-6) return [fallback[0], fallback[1], fallback[2]];
  return [a[0] / l, a[1] / l, a[2] / l];
}

function pickPerpendicular(axis: Vec3): Vec3 {
  const ref: Vec3 = Math.abs(axis[1]) < 0.85 ? [0, 1, 0] : [1, 0, 0];
  return normalize3(cross3(axis, ref), [1, 0, 0]);
}

function rodriguesMatrix(axisInput: Vec3, angleRad: number): number[] {
  const [ux, uy, uz] = normalize3(axisInput, [0, 1, 0]);
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  const t = 1 - c;
  return [
    t * ux * ux + c,
    t * ux * uy - s * uz,
    t * ux * uz + s * uy,
    t * ux * uy + s * uz,
    t * uy * uy + c,
    t * uy * uz - s * ux,
    t * ux * uz - s * uy,
    t * uy * uz + s * ux,
    t * uz * uz + c,
  ];
}

function mulMat3(A: readonly number[], B: readonly number[]): number[] {
  return [
    A[0] * B[0] + A[1] * B[3] + A[2] * B[6],
    A[0] * B[1] + A[1] * B[4] + A[2] * B[7],
    A[0] * B[2] + A[1] * B[5] + A[2] * B[8],
    A[3] * B[0] + A[4] * B[3] + A[5] * B[6],
    A[3] * B[1] + A[4] * B[4] + A[5] * B[7],
    A[3] * B[2] + A[4] * B[5] + A[5] * B[8],
    A[6] * B[0] + A[7] * B[3] + A[8] * B[6],
    A[6] * B[1] + A[7] * B[4] + A[8] * B[7],
    A[6] * B[2] + A[7] * B[5] + A[8] * B[8],
  ];
}

function mulMat3Vec(R: readonly number[], v: readonly number[]): Vec3 {
  return [
    R[0] * v[0] + R[1] * v[1] + R[2] * v[2],
    R[3] * v[0] + R[4] * v[1] + R[5] * v[2],
    R[6] * v[0] + R[7] * v[1] + R[8] * v[2],
  ];
}

/**
 * Measures the largest deviation from a cardinal 90° orientation (in degrees, 0..45°).
 */
function maxNonOrthogonalAngleDeg(m?: ReadonlyArray<number>): number {
  if (!m || m.length < 9) return 0;
  let best = 0;
  for (let col = 0; col < 3; col++) {
    const cx = Math.abs(m[col]);
    const cy = Math.abs(m[3 + col]);
    const cz = Math.abs(m[6 + col]);
    const norm = Math.hypot(cx, cy, cz) || 1;
    const maxComp = Math.max(cx, cy, cz) / norm;
    const deg = (Math.acos(clamp(maxComp, 0, 1)) * 180) / Math.PI;
    if (deg > best) best = deg;
  }
  return best;
}

/**
 * Extracts the exact physical hinge axis from a single-axis non-orthogonal 3×3
 * rotation matrix `m`: if one column stays aligned to a cardinal world axis while
 * the other two columns rotate in the perpendicular plane, that cardinal axis is
 * the physical hinge rotation axis.
 */
function extractHingeAxisFromMatrix(m?: ReadonlyArray<number>): Vec3 | null {
  if (!m || m.length < 9) return null;
  const cols: Vec3[] = [
    normalize3([m[0], m[3], m[6]]),
    normalize3([m[1], m[4], m[7]]),
    normalize3([m[2], m[5], m[8]]),
  ];
  const cardinalFlags = cols.map((c) => Math.max(Math.abs(c[0]), Math.abs(c[1]), Math.abs(c[2])) > 0.96);
  const tiltedFlags = cols.map((c) => Math.max(Math.abs(c[0]), Math.abs(c[1]), Math.abs(c[2])) < 0.94);
  if (cardinalFlags.filter(Boolean).length === 1 && tiltedFlags.filter(Boolean).length >= 2) {
    const idx = cardinalFlags.indexOf(true);
    const c = cols[idx];
    const ax = Math.abs(c[0]);
    const ay = Math.abs(c[1]);
    const az = Math.abs(c[2]);
    if (ax >= ay && ax >= az) return [1, 0, 0];
    if (ay >= ax && ay >= az) return [0, 1, 0];
    return [0, 0, 1];
  }
  return null;
}

function getPartCenter(p: PlayFeaturePartInput): Vec3 | null {
  if (p.box) {
    if (p.box.center) return [p.box.center[0], p.box.center[1], p.box.center[2]];
    return [
      (p.box.min[0] + p.box.max[0]) * 0.5,
      (p.box.min[1] + p.box.max[1]) * 0.5,
      (p.box.min[2] + p.box.max[2]) * 0.5,
    ];
  }
  if (typeof p.x === 'number' && typeof p.y === 'number' && typeof p.z === 'number') {
    return [p.x, p.y, p.z];
  }
  return null;
}

function computeUnionBox(parts: ReadonlyArray<PlayFeaturePartInput>): BoxInfo | null {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let count = 0;

  for (const p of parts) {
    if (p.box) {
      if (p.box.min[0] < minX) minX = p.box.min[0];
      if (p.box.min[1] < minY) minY = p.box.min[1];
      if (p.box.min[2] < minZ) minZ = p.box.min[2];
      if (p.box.max[0] > maxX) maxX = p.box.max[0];
      if (p.box.max[1] > maxY) maxY = p.box.max[1];
      if (p.box.max[2] > maxZ) maxZ = p.box.max[2];
      count++;
    } else if (typeof p.x === 'number' && typeof p.y === 'number' && typeof p.z === 'number') {
      if (p.x - 10 < minX) minX = p.x - 10;
      if (p.y - 10 < minY) minY = p.y - 10;
      if (p.z - 10 < minZ) minZ = p.z - 10;
      if (p.x + 10 > maxX) maxX = p.x + 10;
      if (p.y + 10 > maxY) maxY = p.y + 10;
      if (p.z + 10 > maxZ) maxZ = p.z + 10;
      count++;
    }
  }
  if (count === 0) return null;
  return {
    min: [minX, minY, minZ],
    max: [maxX, maxY, maxZ],
    center: [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5],
    size: [Math.max(1, maxX - minX), Math.max(1, maxY - minY), Math.max(1, maxZ - minZ)],
  };
}

function expandBox(a: BoxInfo, pt: readonly number[]): void {
  if (pt[0] < a.min[0]) a.min[0] = pt[0];
  if (pt[1] < a.min[1]) a.min[1] = pt[1];
  if (pt[2] < a.min[2]) a.min[2] = pt[2];
  if (pt[0] > a.max[0]) a.max[0] = pt[0];
  if (pt[1] > a.max[1]) a.max[1] = pt[1];
  if (pt[2] > a.max[2]) a.max[2] = pt[2];
  a.center = [(a.min[0] + a.max[0]) * 0.5, (a.min[1] + a.max[1]) * 0.5, (a.min[2] + a.max[2]) * 0.5];
  a.size = [Math.max(1, a.max[0] - a.min[0]), Math.max(1, a.max[1] - a.min[1]), Math.max(1, a.max[2] - a.min[2])];
}

function transformPoint(pt: Vec3, transform?: PlayFeaturePoseTransform): Vec3 {
  if (!transform) return pt;
  if (transform.type === 'translate') {
    return add3(pt, transform.offset);
  }
  const R = rodriguesMatrix(transform.axis, (transform.angleDeg * Math.PI) / 180);
  return add3(transform.pivot, mulMat3Vec(R, sub3(pt, transform.pivot)));
}

function computeRestAndActuatedBox(
  movingParts: ReadonlyArray<PlayFeaturePartInput>,
  poseTransform?: PlayFeaturePoseTransform,
): BoxInfo | null {
  const base = computeUnionBox(movingParts);
  if (!base) return null;
  const combined: BoxInfo = {
    min: [...base.min] as Vec3,
    max: [...base.max] as Vec3,
    center: [...base.center] as Vec3,
    size: [...base.size] as Vec3,
  };
  if (poseTransform) {
    const xs = [base.min[0], base.max[0]];
    const ys = [base.min[1], base.max[1]];
    const zs = [base.min[2], base.max[2]];
    for (const x of xs) {
      for (const y of ys) {
        for (const z of zs) {
          expandBox(combined, transformPoint([x, y, z], poseTransform));
        }
      }
    }
  }
  return combined;
}

function sampleArrowWorldPoints(arrow3d: PlayFeatureArrow3D): Vec3[] {
  const axis = normalize3(arrow3d.axis, [0, 1, 0]);
  const span = Math.max(10, arrow3d.spanLdu || 28);
  const pts: Vec3[] = [];
  if (arrow3d.kind === 'detach' || arrow3d.kind === 'couple') {
    pts.push(sub3(arrow3d.anchor, scale3(axis, span * 0.5)));
    pts.push(add3(arrow3d.anchor, scale3(axis, span * 0.5)));
    return pts;
  }
  const rawTan = arrow3d.tangent ? normalize3(arrow3d.tangent) : pickPerpendicular(axis);
  const tangent = normalize3(sub3(rawTan, scale3(axis, dot3(rawTan, axis))), pickPerpendicular(axis));
  const bitangent = normalize3(cross3(axis, tangent), [0, 0, 1]);
  const startDeg = typeof arrow3d.startAngleDeg === 'number'
    ? arrow3d.startAngleDeg
    : (arrow3d.kind === 'hinge' ? -40 : 0);
  const endDeg = typeof arrow3d.endAngleDeg === 'number'
    ? arrow3d.endAngleDeg
    : (arrow3d.kind === 'hinge' ? 40 : 245);
  const startRad = (startDeg * Math.PI) / 180;
  const endRad = (endDeg * Math.PI) / 180;
  const radius = arrow3d.kind === 'rotate' && typeof arrow3d.startAngleDeg !== 'number' ? span * 0.72 : span;
  const steps = arrow3d.kind === 'hinge' ? 12 : 18;
  for (let i = 0; i <= steps; i++) {
    const a = startRad + ((endRad - startRad) * i) / steps;
    const dir = add3(scale3(tangent, Math.cos(a)), scale3(bitangent, Math.sin(a)));
    pts.push(add3(arrow3d.anchor, scale3(dir, radius)));
  }
  return pts;
}

/**
 * Pure geometric framing classifier:
 * - Localized movable assemblies (small part fraction AND small bounding span
 *   relative to the whole model, e.g., a roof pantograph, opening door/hatch,
 *   or front coupler on a long vehicle) receive `framing: 'closeup'` with a
 *   padded `focusBox` containing the moving parts (rest + actuated), the motion
 *   arrow, and surrounding structural context.
 * - Macro / whole-model motions (e.g., an articulated joint turning a major half
 *   of the model, a full removable roof, or a compact model) keep `framing: 'full'`.
 */
function computePlayFeatureFraming(
  movingParts: ReadonlyArray<PlayFeaturePartInput>,
  allPartsCount: number,
  modelBox: BoxInfo | null,
  poseTransform?: PlayFeaturePoseTransform,
  arrow3d?: PlayFeatureArrow3D,
): { framing: 'full' | 'closeup'; focusBox?: { min: Vec3; max: Vec3 } } {
  if (!modelBox || allPartsCount <= 0 || movingParts.length === 0) {
    return { framing: 'full' };
  }
  const featureBox = computeRestAndActuatedBox(movingParts, poseTransform);
  if (!featureBox) return { framing: 'full' };

  const partFraction = movingParts.length / allPartsCount;
  const modelDiag = Math.max(1, len3(modelBox.size));
  const featureDiag = len3(featureBox.size);
  const spanRatio = featureDiag / modelDiag;
  const horizModel = Math.max(1, Math.hypot(modelBox.size[0], modelBox.size[2]));
  const horizFeature = Math.hypot(featureBox.size[0], featureBox.size[2]);
  const horizRatio = horizFeature / horizModel;

  // Localized mechanism -> zoom in with surrounding context
  if (partFraction < 0.25 && spanRatio < 0.38 && horizRatio < 0.42 && modelDiag >= 140) {
    const focus: BoxInfo = {
      min: [...featureBox.min] as Vec3,
      max: [...featureBox.max] as Vec3,
      center: [...featureBox.center] as Vec3,
      size: [...featureBox.size] as Vec3,
    };
    if (arrow3d) {
      for (const pt of sampleArrowWorldPoints(arrow3d)) {
        expandBox(focus, pt);
      }
    }
    const pad = clamp(featureDiag * 0.48, 24, 68);
    const min: Vec3 = [focus.min[0] - pad, focus.min[1] - pad * 0.8, focus.min[2] - pad];
    const max: Vec3 = [focus.max[0] + pad, focus.max[1] + pad * 0.8, focus.max[2] + pad];
    // Pull focus bounds slightly toward the model so surrounding structure is visible
    for (let axisIdx = 0; axisIdx < 3; axisIdx++) {
      if (min[axisIdx] < modelBox.min[axisIdx] - pad * 0.45) {
        min[axisIdx] = Math.min(focus.min[axisIdx] - 12, modelBox.min[axisIdx] - pad * 0.45);
      }
      if (max[axisIdx] > modelBox.max[axisIdx] + pad * 0.45) {
        max[axisIdx] = Math.max(focus.max[axisIdx] + 12, modelBox.max[axisIdx] + pad * 0.45);
      }
    }
    return { framing: 'closeup', focusBox: { min, max } };
  }

  return { framing: 'full' };
}

function azimuthDegForDir(dx: number, dz: number, fallbackDeg = 35): number {
  if (Math.hypot(dx, dz) < 1e-4) return fallbackDeg;
  return Math.round((Math.atan2(dx, dz) * 180) / Math.PI);
}

function normalizeAngleDeg(deg: number): number {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a < -180) a += 360;
  return Math.round(a);
}

/**
 * Picks a 3/4 camera azimuth facing an outward horizontal direction (with a ~32°
 * oblique offset so faces, gaps, and motion arcs read with 3D depth rather than flat/edge-on).
 */
function pickThreeQuarterAz(outDir: readonly number[], fallbackDeg: number): number {
  const base = azimuthDegForDir(outDir[0], outDir[2], fallbackDeg);
  return normalizeAngleDeg(base + 32);
}

function clusterPartsByProximity(
  subset: ReadonlyArray<PlayFeaturePartInput>,
  maxDistLdu = 90,
): PlayFeaturePartInput[][] {
  if (subset.length <= 1) return subset.length ? [[...subset]] : [];
  const centers = subset.map((p) => getPartCenter(p));
  if (centers.every((c) => c === null)) return [[...subset]];

  const visited = new Uint8Array(subset.length);
  const clusters: PlayFeaturePartInput[][] = [];
  for (let i = 0; i < subset.length; i++) {
    if (visited[i]) continue;
    visited[i] = 1;
    const queue = [i];
    const group: PlayFeaturePartInput[] = [];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      group.push(subset[cur]);
      const cA = centers[cur];
      if (!cA) continue;
      for (let j = 0; j < subset.length; j++) {
        if (visited[j]) continue;
        const cB = centers[j];
        if (!cB) continue;
        if (len3(sub3(cA, cB)) <= maxDistLdu) {
          visited[j] = 1;
          queue.push(j);
        }
      }
    }
    clusters.push(group);
  }
  clusters.sort((a, b) => b.length - a.length);
  return clusters;
}

function deriveSpinAxisFromPart(p: PlayFeaturePartInput): Vec3 {
  const title = (p.title || '').toLowerCase();
  const m = p.m && p.m.length >= 9 ? p.m : IDENTITY_MAT3;
  // Turntables & horizontal propellers spin around local Y (column 1 of m);
  // wheels, gears, axles typically spin around local X (column 0 of m) or local Z.
  if (/\b(turntable|steering|swivel)\b/.test(title)) {
    return normalize3([m[1], m[4], m[7]], [0, 1, 0]);
  }
  if (p.box) {
    const dx = p.box.max[0] - p.box.min[0];
    const dy = p.box.max[1] - p.box.min[1];
    const dz = p.box.max[2] - p.box.min[2];
    if (/\b(wheel|tire|tyre|gear|pulley)\b/.test(title)) {
      // The thinnest axis of a wheel/gear disc is its rotation axis
      if (dx <= dy && dx <= dz) return [1, 0, 0];
      if (dy <= dx && dy <= dz) return [0, 1, 0];
      return [0, 0, 1];
    }
    if (/\baxle\b/.test(title)) {
      // The longest axis of an axle is its spin axis
      if (dx >= dy && dx >= dz) return [1, 0, 0];
      if (dy >= dx && dy >= dz) return [0, 1, 0];
      return [0, 0, 1];
    }
  }
  return normalize3([m[0], m[3], m[6]], [1, 0, 0]);
}

function maxRadialExtentInPlane(
  box: BoxInfo,
  pivot: Vec3,
  axis: Vec3,
): number {
  let maxR = 14;
  const xs = [box.min[0], box.max[0]];
  const ys = [box.min[1], box.max[1]];
  const zs = [box.min[2], box.max[2]];
  for (const x of xs) {
    for (const y of ys) {
      for (const z of zs) {
        const d = sub3([x, y, z], pivot);
        const perp = sub3(d, scale3(axis, dot3(d, axis)));
        const r = len3(perp);
        if (r > maxR) maxR = r;
      }
    }
  }
  return maxR;
}

/**
 * Checks whether the model has a vertical-axis macro articulation joint
 * (e.g., an articulated two-car vehicle, bendy bus, or articulated loader)
 * sitting in the central 60% of the model's longest horizontal axis and
 * splitting two substantial halves of the model.
 */
function detectMacroArticulationJoint(
  parts: ReadonlyArray<PlayFeaturePartInput>,
  modelBox: BoxInfo | null,
): {
  pivot: Vec3;
  axis: Vec3;
  movingParts: PlayFeaturePartInput[];
  jointTopY: number;
  minorWidth: number;
  majorAxisIdx: 0 | 2;
  movingSign: 1 | -1;
} | null {
  if (!modelBox || parts.length < 24) return null;

  // Compute robust core body bounds (5th..95th percentile along X and Z) so isolated
  // standalone figures or props standing beside the model never skew centerline or width.
  const structuralParts = parts.filter((p) => !isMinifigPart(p));
  const xs: number[] = [];
  const zs: number[] = [];
  for (const p of structuralParts) {
    const c = getPartCenter(p);
    if (!c) continue;
    xs.push(c[0]);
    zs.push(c[2]);
  }
  if (xs.length < 24) return null;
  xs.sort((a, b) => a - b);
  zs.sort((a, b) => a - b);
  const pct = (arr: number[], q: number) => arr[clamp(Math.floor(arr.length * q), 0, arr.length - 1)];
  const coreSpanX = Math.max(1, pct(xs, 0.98) - pct(xs, 0.02));
  const coreSpanZ = Math.max(1, pct(zs, 0.98) - pct(zs, 0.02));
  const majorAxisIdx: 0 | 2 = coreSpanX >= coreSpanZ ? 0 : 2;
  const minorAxisIdx: 0 | 2 = majorAxisIdx === 0 ? 2 : 0;
  const majorArr = majorAxisIdx === 0 ? xs : zs;
  const minorArr = minorAxisIdx === 0 ? xs : zs;
  const coreMajorMin = pct(majorArr, 0.01);
  const coreMajorMax = pct(majorArr, 0.99);
  const majorLen = Math.max(1, coreMajorMax - coreMajorMin);
  const coreMinorCenter = pct(minorArr, 0.5);
  const coreMinorWidth = Math.max(20, pct(minorArr, 0.94) - pct(minorArr, 0.06));

  // Articulated split joints exist on elongated models (aspect ratio >= 1.8)
  if (majorLen < coreMinorWidth * 1.8 || majorLen < 220) return null;

  const coreMajorCenter = (coreMajorMin + coreMajorMax) * 0.5;
  const loBound = coreMajorMin + majorLen * 0.24;
  const hiBound = coreMajorMax - majorLen * 0.24;

  // Candidate vertical pivot elements (turntables, vertical axles, central discs/round plates)
  const pivotCandidates = structuralParts.filter((p) => {
    const c = getPartCenter(p);
    if (!c) return false;
    if (c[majorAxisIdx] < loBound || c[majorAxisIdx] > hiBound) return false;
    if (Math.abs(c[minorAxisIdx] - coreMinorCenter) > Math.max(24, coreMinorWidth * 0.4)) return false;
    const title = p.title || '';
    if (TURNTABLE_RE.test(title)) {
      const ax = deriveSpinAxisFromPart(p);
      return Math.abs(ax[1]) > 0.75;
    }
    if (JOINT_PIVOT_RE.test(title) && p.box) {
      const dx = p.box.max[0] - p.box.min[0];
      const dy = p.box.max[1] - p.box.min[1];
      const dz = p.box.max[2] - p.box.min[2];
      const isVerticalAxle = /\baxle\b/i.test(title) && dy > Math.max(dx, dz) * 1.3;
      const isRoundJoint = /\b(disc|round\s+plate|round\s+tile)\b/i.test(title) && Math.max(dx, dz) >= 28;
      return isVerticalAxle || isRoundJoint;
    }
    return false;
  });

  if (pivotCandidates.length === 0) return null;

  const sortedCands = [...pivotCandidates].sort((a, b) => {
    const cA = getPartCenter(a)!;
    const cB = getPartCenter(b)!;
    return Math.abs(cA[majorAxisIdx] - coreMajorCenter) - Math.abs(cB[majorAxisIdx] - coreMajorCenter);
  });

  // Bottom undercarriage band (shared central bogies/chassis sit below this height)
  const upperBodyMinY = modelBox.min[1] + modelBox.size[1] * 0.38;
  const bodyHalfCorridor = Math.max(40, coreMinorWidth * 0.75);

  for (const cand of sortedCands) {
    const pc = getPartCenter(cand);
    if (!pc) continue;
    const splitCoord = pc[majorAxisIdx];
    const posSide: PlayFeaturePartInput[] = [];
    const negSide: PlayFeaturePartInput[] = [];
    let jointTopY = pc[1];
    let nearSplitCount = 0;

    for (const p of parts) {
      const c = getPartCenter(p);
      if (!c) continue;
      // Exclude detached nearby figures/props far outside the main body corridor
      if (Math.abs(c[minorAxisIdx] - coreMinorCenter) > bodyHalfCorridor) continue;
      const dMajor = c[majorAxisIdx] - splitCoord;
      if (Math.abs(dMajor) <= 28) {
        nearSplitCount++;
        if (p.box && p.box.max[1] > jointTopY) jointTopY = p.box.max[1];
      }
      // Keep shared central undercarriage/bogie parts directly under the joint stationary
      const isLowerUndercarriage = p.box ? p.box.max[1] < upperBodyMinY : c[1] < upperBodyMinY;
      const splitGap = isLowerUndercarriage ? 44 : 6;
      if (dMajor > splitGap) posSide.push(p);
      else if (dMajor < -splitGap) negSide.push(p);
    }

    if (posSide.length < structuralParts.length * 0.2 || negSide.length < structuralParts.length * 0.2) continue;

    // Verify the upper body splits cleanly at the joint (shared lower bogies/beams do not block articulation)
    let upperSpanningCount = 0;
    for (const p of parts) {
      if (!p.box) continue;
      const c = getPartCenter(p);
      if (!c || Math.abs(c[minorAxisIdx] - coreMinorCenter) > bodyHalfCorridor) continue;
      if (p.box.max[1] < upperBodyMinY) continue;
      if (p.box.min[majorAxisIdx] < splitCoord - 24 && p.box.max[majorAxisIdx] > splitCoord + 24) {
        upperSpanningCount++;
      }
    }
    if (upperSpanningCount > 4 || nearSplitCount === 0) continue;

    const movePos = posSide.length <= negSide.length;
    const movingParts = movePos ? posSide : negSide;
    return {
      pivot: [
        majorAxisIdx === 0 ? splitCoord : coreMinorCenter,
        pc[1],
        majorAxisIdx === 2 ? splitCoord : coreMinorCenter,
      ],
      axis: [0, 1, 0],
      movingParts,
      jointTopY,
      minorWidth: coreMinorWidth,
      majorAxisIdx,
      movingSign: movePos ? 1 : -1,
    };
  }
  return null;
}

/**
 * Purely geometric/physical detector returning 2–4 demonstration panels for the
 * Play Features page placed right before Build Complete.
 */
export function detectPlayFeaturePanels(
  parts: ReadonlyArray<PlayFeaturePartInput>,
  chapters: ReadonlyArray<PlayFeatureChapterInput> = [],
  options: DetectPlayFeatureOptions = {},
): PlayFeaturePanel[] {
  const panels: PlayFeaturePanel[] = [];
  const maxPanels = clamp(options.maxPanels ?? 4, 1, 4);
  const modelBox = computeUnionBox(parts);
  const partById = new Map<string, PlayFeaturePartInput>();
  for (const p of parts) partById.set(p.id, p);

  // Map compact chapters (<= 25% of parts) by partId so articulated subassemblies move as one coherent unit
  const compactChapterByPartId = new Map<string, PlayFeaturePartInput[]>();
  for (const ch of chapters) {
    if (!ch.partIds || ch.partIds.length < 2 || ch.partIds.length > Math.max(24, parts.length * 0.25)) continue;
    const chParts = ch.partIds
      .map((id) => partById.get(id))
      .filter((p): p is PlayFeaturePartInput => Boolean(p));
    if (chParts.length < 2) continue;
    for (const p of chParts) {
      const existing = compactChapterByPartId.get(p.id);
      if (!existing || chParts.length < existing.length) {
        compactChapterByPartId.set(p.id, chParts);
      }
    }
  }

  // 1. Articulated / Hinged Motion
  const validExactHinges = (options.hingePoses || []).filter((h) => {
    if (!h.partIds || h.partIds.length === 0) return false;
    const matched = h.partIds
      .map((id) => partById.get(id))
      .filter((p): p is PlayFeaturePartInput => Boolean(p));
    return matched.length > 0 && matched.some((p) => !isMinifigPart(p));
  });
  const strongExactHinge = validExactHinges.find((h) => Math.abs(h.angleDeg ?? 0) >= 18) || null;
  const fallbackExactHinge = validExactHinges[0] || null;

  const hingedParts = parts.filter((p) => {
    if (isMinifigPart(p)) return false;
    const tiltDeg = maxNonOrthogonalAngleDeg(p.m);
    return tiltDeg >= 6 || HINGE_RE.test(p.title || '');
  });

  // Build spatial hinged clusters and score them so prominent exterior articulated mechanisms
  // (e.g. roof-mounted folding assemblies, opening hatches/doors, cranes with large tilt)
  // win cleanly over tiny-angle static panels or interior parts.
  let bestCluster: {
    allParts: PlayFeaturePartInput[];
    movingParts: PlayFeaturePartInput[];
    baseParts: PlayFeaturePartInput[];
    maxTiltDeg: number;
    onExterior: boolean;
    score: number;
  } | null = null;

  if (hingedParts.length > 0) {
    const rawClusters = clusterPartsByProximity(hingedParts, 72);
    for (const raw of rawClusters) {
      const memberMap = new Map<string, PlayFeaturePartInput>();
      for (const p of raw) memberMap.set(p.id, p);

      // Expand to compact submodel if a hinged part belongs to one
      for (const p of raw) {
        const sub = compactChapterByPartId.get(p.id);
        if (sub && sub.length <= 24) {
          for (const sp of sub) {
            if (!isMinifigPart(sp)) memberMap.set(sp.id, sp);
          }
        }
      }

      // Also include small non-minifig parts resting directly on top of non-orthogonal hinged arms (flat-LDR parity)
      const tiltedRaw = raw.filter((p) => maxNonOrthogonalAngleDeg(p.m) >= 10);
      const tiltedBox = computeUnionBox(tiltedRaw);
      if (tiltedBox) {
        for (const p of parts) {
          if (memberMap.has(p.id) || !p.box || isMinifigPart(p)) continue;
          const pSize = [p.box.max[0] - p.box.min[0], p.box.max[1] - p.box.min[1], p.box.max[2] - p.box.min[2]];
          if (Math.max(pSize[0], pSize[2]) > 70) continue;
          const overlapsXZ =
            p.box.max[0] >= tiltedBox.min[0] - 8 &&
            p.box.min[0] <= tiltedBox.max[0] + 8 &&
            p.box.max[2] >= tiltedBox.min[2] - 8 &&
            p.box.min[2] <= tiltedBox.max[2] + 8;
          const ridesAbove =
            p.box.min[1] >= tiltedBox.max[1] - 10 &&
            p.box.min[1] <= tiltedBox.max[1] + 12;
          if (overlapsXZ && ridesAbove) {
            memberMap.set(p.id, p);
          }
        }
      }

      const allCluster = Array.from(memberMap.values());
      const maxTiltDeg = allCluster.reduce((acc, p) => Math.max(acc, maxNonOrthogonalAngleDeg(p.m)), 0);
      const clusterBox = computeUnionBox(allCluster);

      // Separate stationary orthogonal base parts at the lowest edge from moving parts
      let baseParts: PlayFeaturePartInput[] = [];
      let movingParts: PlayFeaturePartInput[] = allCluster;
      if (clusterBox && allCluster.length >= 2) {
        const lowBand = clusterBox.min[1] + Math.min(14, clusterBox.size[1] * 0.3);
        const orthoBase = allCluster.filter((p) => {
          if (maxNonOrthogonalAngleDeg(p.m) >= 8) return false;
          const c = getPartCenter(p);
          return c !== null && c[1] <= lowBand;
        });
        if (orthoBase.length > 0 && orthoBase.length < allCluster.length) {
          const baseIds = new Set(orthoBase.map((p) => p.id));
          baseParts = orthoBase;
          movingParts = allCluster.filter((p) => !baseIds.has(p.id));
        }
      }

      const hasHingeKeyword = allCluster.some((p) => HINGE_RE.test(p.title || ''));
      const onUpperExterior = Boolean(clusterBox && modelBox && clusterBox.max[1] >= modelBox.max[1] - 28);
      const onPerimeterExterior = Boolean(
        clusterBox &&
          modelBox &&
          (clusterBox.min[0] <= modelBox.min[0] + 24 ||
            clusterBox.max[0] >= modelBox.max[0] - 24 ||
            clusterBox.min[2] <= modelBox.min[2] + 24 ||
            clusterBox.max[2] >= modelBox.max[2] - 24),
      );
      const onExterior = onUpperExterior || onPerimeterExterior;
      let score = 0;
      score += maxTiltDeg * 2.2;
      if (hasHingeKeyword) score += 28;
      if (onUpperExterior) score += 42;
      else if (onPerimeterExterior) score += 22;
      else if (clusterBox && modelBox) score -= 32;
      if (allCluster.length >= 2 && allCluster.length <= 24) score += 16;
      if (baseParts.length > 0) score += 12;

      if (!bestCluster || score > bestCluster.score) {
        bestCluster = { allParts: allCluster, movingParts, baseParts, maxTiltDeg, onExterior, score };
      }
    }
  }

  // Prefer strongExactHinge (angle >= 18°), unless an exterior geometric cluster has larger articulation;
  // otherwise use bestCluster or fallbackExactHinge.
  const useExactHinge = strongExactHinge && !(bestCluster && bestCluster.onExterior && bestCluster.maxTiltDeg > Math.abs(strongExactHinge.angleDeg ?? 0) + 12)
    ? strongExactHinge
    : (!bestCluster || (fallbackExactHinge && bestCluster.maxTiltDeg < 14 && bestCluster.score < 50))
      ? fallbackExactHinge
      : null;

  if (useExactHinge || bestCluster) {
    let az = 35;
    let el = 26;
    let arrow3d: PlayFeatureArrow3D | undefined;
    let poseTransform: PlayFeaturePoseTransform | undefined;
    let chosenMovingParts: PlayFeaturePartInput[] = [];
    let partIds: string[] = [];

    if (useExactHinge && useExactHinge.pivot && useExactHinge.axis) {
      chosenMovingParts = useExactHinge.partIds
        .map((id) => partById.get(id))
        .filter((p): p is PlayFeaturePartInput => Boolean(p && !isMinifigPart(p)));
      partIds = chosenMovingParts.map((p) => p.id).slice(0, 48);
      const clusterBox = computeUnionBox(chosenMovingParts);
      const pivot: Vec3 = [useExactHinge.pivot[0], useExactHinge.pivot[1], useExactHinge.pivot[2]];
      const axis = normalize3(useExactHinge.axis, [1, 0, 0]);
      const rawDir = clusterBox ? sub3(clusterBox.center, pivot) : (useExactHinge.tangent || pickPerpendicular(axis));
      const perpDir = sub3(rawDir, scale3(axis, dot3(rawDir, axis)));
      const tangent = len3(perpDir) > 1e-3
        ? normalize3(perpDir)
        : (useExactHinge.tangent ? normalize3(useExactHinge.tangent, pickPerpendicular(axis)) : pickPerpendicular(axis));

      // Compute a clearly visible articulation angle
      const rawAngle = typeof useExactHinge.angleDeg === 'number' ? useExactHinge.angleDeg : 30;
      const sign = rawAngle >= 0 ? -1 : 1;
      const demoDeg = Math.abs(rawAngle) >= 18
        ? clamp(-rawAngle * 0.7, -36, 36)
        : sign * 24;
      poseTransform = { type: 'rotate', pivot, axis, angleDeg: demoDeg };

      const outerR = clusterBox ? maxRadialExtentInPlane(clusterBox, pivot, axis) : (useExactHinge.radius ?? 26);
      const arrowR = clamp(outerR + clamp(outerR * 0.2, 5, 12), 16, 62);
      const halfPad = 8;
      const startAngleDeg = demoDeg >= 0 ? -halfPad : demoDeg - halfPad;
      const endAngleDeg = demoDeg >= 0 ? Math.max(demoDeg + halfPad, 34) : Math.max(halfPad, 34 + demoDeg);

      // View camera ~34° off the hinge axis on the outward side of the model
      const outDir = clusterBox && modelBox ? sub3(clusterBox.center, modelBox.center) : tangent;
      const camBias = dot3(outDir, axis) >= 0 ? axis : scale3(axis, -1);
      const camVec = add3(scale3(camBias, 0.8), scale3(normalize3(outDir, tangent), 0.55));
      az = normalizeAngleDeg(azimuthDegForDir(camVec[0], camVec[2], 35));
      el = 24;

      const halfAlongAxis = clusterBox
        ? 0.5 * (Math.abs(axis[0]) * clusterBox.size[0] + Math.abs(axis[1]) * clusterBox.size[1] + Math.abs(axis[2]) * clusterBox.size[2])
        : 0;
      const anchor = add3(pivot, scale3(camBias, Math.min(10, halfAlongAxis * 0.45)));
      arrow3d = {
        kind: 'hinge',
        anchor,
        axis,
        tangent,
        spanLdu: arrowR,
        startAngleDeg,
        endAngleDeg,
        headAtStart: true,
        headAtEnd: true,
      };
    } else if (bestCluster) {
      chosenMovingParts = bestCluster.movingParts;
      partIds = chosenMovingParts.map((p) => p.id).slice(0, 40);
      const movingBox = computeUnionBox(chosenMovingParts);
      const baseBox = computeUnionBox(bestCluster.baseParts);
      const clusterBox = computeUnionBox(bestCluster.allParts);

      if (movingBox && modelBox) {
        // Extract exact hinge axis from non-orthogonal rotation matrix when present
        let axis: Vec3 | null = null;
        for (const p of chosenMovingParts) {
          const ex = extractHingeAxisFromMatrix(p.m);
          if (ex) {
            axis = ex;
            break;
          }
        }
        const outDir = sub3(movingBox.center, modelBox.center);
        const outUnit = normalize3(outDir, [0, 0, 1]);
        if (!axis) {
          // Side-mounted vertical doors hinge around Y; top/front/rear flaps hinge horizontally
          const isVerticalDoor =
            /\bdoor\b/i.test(chosenMovingParts.map((p) => p.title).join(' ')) &&
            movingBox.size[1] > Math.min(movingBox.size[0], movingBox.size[2]);
          axis = isVerticalDoor
            ? [0, 1, 0]
            : normalize3(cross3(outUnit, [0, 1, 0]), [1, 0, 0]);
        }

        // Physical pivot sits right where the moving assembly joins its base (or nearest model-center edge)
        let pivot: Vec3;
        if (baseBox) {
          pivot = [baseBox.center[0], baseBox.max[1], baseBox.center[2]];
        } else if (Math.abs(axis[1]) > 0.75) {
          // Vertical hinge (door): pivot on the edge closest to model center
          const px = Math.abs(movingBox.min[0] - modelBox.center[0]) <= Math.abs(movingBox.max[0] - modelBox.center[0])
            ? movingBox.min[0]
            : movingBox.max[0];
          const pz = Math.abs(movingBox.min[2] - modelBox.center[2]) <= Math.abs(movingBox.max[2] - modelBox.center[2])
            ? movingBox.min[2]
            : movingBox.max[2];
          pivot = [px, movingBox.center[1], pz];
        } else {
          pivot = [movingBox.center[0], movingBox.min[1], movingBox.center[2]];
        }

        // Pick rotation sign (+28° vs -28°) that opens/raises the assembly outward/upward away from model body
        const testAngle = 28;
        const posTip = transformPoint(movingBox.center, { type: 'rotate', pivot, axis, angleDeg: testAngle });
        const negTip = transformPoint(movingBox.center, { type: 'rotate', pivot, axis, angleDeg: -testAngle });
        const scoreTip = (pt: Vec3) => {
          const distFromModel = len3(sub3(pt, modelBox.center));
          const liftGain = (pt[1] - movingBox.center[1]) * 1.4;
          return distFromModel + liftGain;
        };
        const demoDeg = scoreTip(posTip) >= scoreTip(negTip) ? testAngle : -testAngle;
        poseTransform = { type: 'rotate', pivot, axis, angleDeg: demoDeg };

        // View 3/4 obliquely off the hinge axis so the curved motion arc & raised pose read cleanly
        const horizOut = normalize3([outDir[0], 0, outDir[2]], [0, 0, 1]);
        const axisSide = dot3(horizOut, axis) >= 0 ? axis : scale3(axis, -1);
        const camDir = Math.abs(axis[1]) > 0.75
          ? add3(scale3(horizOut, 0.85), scale3(cross3([0, 1, 0], horizOut), 0.5))
          : add3(scale3(axisSide, 0.78), scale3(horizOut, 0.55));
        az = normalizeAngleDeg(azimuthDegForDir(camDir[0], camDir[2], 35));
        el = Math.abs(axis[1]) > 0.75 ? 30 : 24;

        const rawDir = sub3(movingBox.center, pivot);
        const perpDir = sub3(rawDir, scale3(axis, dot3(rawDir, axis)));
        const tangent = len3(perpDir) > 1e-3 ? normalize3(perpDir) : pickPerpendicular(axis);
        const outerR = maxRadialExtentInPlane(movingBox, pivot, axis);
        const arrowR = clamp(outerR + clamp(outerR * 0.2, 5, 11), 16, 54);
        const padDeg = 9;
        const startAngleDeg = demoDeg >= 0 ? -padDeg : demoDeg - padDeg;
        const endAngleDeg = demoDeg >= 0 ? demoDeg + padDeg : padDeg;
        const halfAlongAxis =
          0.5 *
          (Math.abs(axis[0]) * movingBox.size[0] +
            Math.abs(axis[1]) * movingBox.size[1] +
            Math.abs(axis[2]) * movingBox.size[2]);
        const anchor = add3(
          add3(pivot, scale3(axis, dot3(rawDir, axis))),
          scale3(axisSide, Math.min(10, halfAlongAxis * 0.45)),
        );

        arrow3d = {
          kind: 'hinge',
          anchor,
          axis,
          tangent,
          spanLdu: arrowR,
          startAngleDeg,
          endAngleDeg,
          headAtStart: true,
          headAtEnd: true,
        };
      } else if (clusterBox && modelBox) {
        az = pickThreeQuarterAz(sub3(clusterBox.center, modelBox.center), 35);
      }
    }

    const framingInfo = computePlayFeatureFraming(
      chosenMovingParts,
      parts.length,
      modelBox,
      poseTransform,
      arrow3d,
    );

    panels.push({
      id: 'pf_hinge',
      kind: 'hinge',
      label: 'Articulated Motion',
      az,
      el,
      partIds,
      poseTransform,
      arrow3d,
      framing: framingInfo.framing,
      focusBox: framingInfo.focusBox,
      animationMode: poseTransform ? 'oscillate' : 'none',
    });
  }

  // 2. Rotating / Articulated Joint / Spinning Mechanisms
  const macroJoint = detectMacroArticulationJoint(parts, modelBox);
  const rotatingParts = parts.filter((p) => !isMinifigPart(p) && ROTATE_RE.test(p.title || ''));
  if (macroJoint || rotatingParts.length > 0) {
    let az = -40;
    let el = 24;
    let arrow3d: PlayFeatureArrow3D | undefined;
    let poseTransform: PlayFeaturePoseTransform | undefined;
    let movingParts: PlayFeaturePartInput[] = [];
    let partIds: string[] = [];
    let label = 'Spinning & Rolling';
    let animationMode: 'oscillate' | 'spin' | 'none' = 'spin';

    if (macroJoint && modelBox) {
      // Whole-model articulated joint: actually bend one major half around the vertical pivot!
      movingParts = macroJoint.movingParts;
      partIds = movingParts.map((p) => p.id);
      const bendDeg = 18;
      poseTransform = {
        type: 'rotate',
        pivot: macroJoint.pivot,
        axis: macroJoint.axis,
        angleDeg: bendDeg,
      };
      label = 'Articulated Joint';
      animationMode = 'oscillate';

      // Aim camera perpendicular to the model's major length axis at an elevated 3/4 view
      // so the entire bent model is unmistakable.
      const perpDir: Vec3 = macroJoint.majorAxisIdx === 0 ? [0, 0, 1] : [1, 0, 0];
      const majorDir: Vec3 = macroJoint.majorAxisIdx === 0
        ? [macroJoint.movingSign, 0, 0]
        : [0, 0, macroJoint.movingSign];
      const camDir = add3(scale3(perpDir, 0.86), scale3(majorDir, 0.42));
      az = normalizeAngleDeg(azimuthDegForDir(camDir[0], camDir[2], 62));
      el = 36;

      // Curved double-headed arrow cleanly clearing the articulation joint roofline
      const arcRadius = clamp(macroJoint.minorWidth * 0.88, 44, 80);
      const arrowAnchor: Vec3 = [
        macroJoint.pivot[0],
        macroJoint.jointTopY + 26,
        macroJoint.pivot[2],
      ];
      arrow3d = {
        kind: 'hinge',
        anchor: arrowAnchor,
        axis: [0, 1, 0],
        tangent: majorDir,
        spanLdu: arcRadius,
        startAngleDeg: -46,
        endAngleDeg: 46,
        headAtStart: true,
        headAtEnd: true,
      };
    } else {
      const clusters = clusterPartsByProximity(rotatingParts, 64);
      const primaryCluster = clusters[0] || rotatingParts;
      const clusterBox = computeUnionBox(primaryCluster);
      movingParts = primaryCluster;
      partIds = primaryCluster.map((p) => p.id).slice(0, 32);

      if (clusterBox && modelBox) {
        const spinAxis = deriveSpinAxisFromPart(primaryCluster[0]);
        // Check if this is a turntable supporting a rotating upper turret/platter
        if (TURNTABLE_RE.test(primaryCluster[0].title || '') && Math.abs(spinAxis[1]) > 0.75) {
          const upperRiders = parts.filter((p) => {
            if (!p.box) return false;
            return p.box.min[1] >= clusterBox.max[1] - 6 && p.box.max[1] > clusterBox.max[1] + 2;
          });
          if (upperRiders.length > 0 && upperRiders.length < parts.length * 0.65) {
            const idSet = new Set(partIds);
            for (const r of upperRiders) {
              if (!idSet.has(r.id)) {
                idSet.add(r.id);
                movingParts.push(r);
                partIds.push(r.id);
              }
            }
          }
          animationMode = 'oscillate';
        }

        const activeBox = computeUnionBox(movingParts) || clusterBox;
        poseTransform = {
          type: 'rotate',
          pivot: clusterBox.center,
          axis: spinAxis,
          angleDeg: 35,
        };

        const outDir = sub3(activeBox.center, modelBox.center);
        const camDir = add3(scale3(normalize3(outDir, [0, 0, 1]), 0.72), scale3(spinAxis, 0.68));
        az = normalizeAngleDeg(azimuthDegForDir(camDir[0], camDir[2], -40));
        el = Math.abs(spinAxis[1]) > 0.75 ? 36 : 24;

        const halfAlongAxis =
          0.5 *
          (Math.abs(spinAxis[0]) * activeBox.size[0] +
            Math.abs(spinAxis[1]) * activeBox.size[1] +
            Math.abs(spinAxis[2]) * activeBox.size[2]);
        const perpR = maxRadialExtentInPlane(activeBox, clusterBox.center, spinAxis);
        const arrowR = clamp(perpR * 1.05, 14, 38);
        const outSign = dot3(outDir, spinAxis) >= 0 ? 1 : -1;
        const anchor = add3(clusterBox.center, scale3(spinAxis, outSign * (halfAlongAxis + 6)));
        arrow3d = {
          kind: 'rotate',
          anchor,
          axis: spinAxis,
          tangent: pickPerpendicular(spinAxis),
          spanLdu: arrowR,
          startAngleDeg: 0,
          endAngleDeg: 245,
          headAtStart: false,
          headAtEnd: true,
        };
      } else {
        partIds = rotatingParts.map((p) => p.id).slice(0, 24);
      }
    }

    const framingInfo = computePlayFeatureFraming(
      movingParts,
      parts.length,
      modelBox,
      poseTransform,
      arrow3d,
    );

    panels.push({
      id: 'pf_rotate',
      kind: 'rotate',
      label,
      az,
      el,
      partIds,
      poseTransform,
      arrow3d,
      framing: framingInfo.framing,
      focusBox: framingInfo.focusBox,
      animationMode,
    });
  }

  // 3. Detachable / Lift-Off Modular Sections
  const subSections = chapters.filter((c) => c.kind === 'submodel' || c.isSectionModule);
  if (subSections.length >= 2) {
    const hingeUsedIds = new Set<string>(panels.find((p) => p.kind === 'hinge')?.partIds || []);
    const minSectionParts = parts.length >= 30 ? Math.max(8, Math.round(parts.length * 0.035)) : (parts.length >= 20 ? 3 : 1);
    let bestSection: PlayFeatureChapterInput | null = null;
    let bestParts: PlayFeaturePartInput[] = [];
    let bestScore = -Infinity;

    for (const sec of subSections) {
      const secPartIds = sec.partIds && sec.partIds.length > 0
        ? sec.partIds
        : parts.filter((p) => p.chapterId === sec.id || p.submodelId === sec.id).map((p) => p.id);
      const secParts = secPartIds
        .map((id) => partById.get(id))
        .filter((p): p is PlayFeaturePartInput => Boolean(p));
      if (secParts.length === 0 || secParts.length >= parts.length * 0.78) continue;
      // Skip minifigure-only groups/accessories
      const nonMinifigSecParts = secParts.filter((p) => !isMinifigPart(p));
      if (nonMinifigSecParts.length === 0 || nonMinifigSecParts.length < secParts.length * 0.5) continue;
      // Skip sections already showcased in the hinged/articulated panel so every panel shows a distinct feature
      if (hingeUsedIds.size > 0) {
        const overlapCount = secParts.filter((p) => hingeUsedIds.has(p.id)).length;
        if (overlapCount >= secParts.length * 0.5) continue;
      }
      const box = computeUnionBox(secParts);
      if (!box || !modelBox) {
        if (secParts.length < minSectionParts) continue;
        if (bestScore < 0) {
          bestScore = 0;
          bestSection = sec;
          bestParts = secParts;
        }
        continue;
      }
      const horizAreaFrac = (box.size[0] * box.size[2]) / Math.max(1, modelBox.size[0] * modelBox.size[2]);
      // On larger models, require a genuine structural module (roof / floor / section) rather than a tiny accessory
      if (secParts.length < minSectionParts && horizAreaFrac < 0.14) continue;
      // Physical upward-clearance guard: a section lifted vertically (+Y) must reach the upper
      // region of the model, rest on underlying model structure (not a freestanding ground prop),
      // and not be trapped underneath a large stationary body above it.
      const topNorm = (box.max[1] - modelBox.min[1]) / Math.max(1, modelBox.size[1]);
      const centerNorm = (box.center[1] - modelBox.min[1]) / Math.max(1, modelBox.size[1]);
      if (modelBox.size[1] >= 48 && topNorm < 0.62) continue;
      const secIdSet = new Set(secParts.map((p) => p.id));
      let coveringAboveCount = 0;
      let maxCoveringY = box.max[1];
      let belowSupportCount = 0;
      for (const other of parts) {
        if (secIdSet.has(other.id) || !other.box || isMinifigPart(other)) continue;
        const overlapsXZ =
          other.box.max[0] > box.min[0] + 4 &&
          other.box.min[0] < box.max[0] - 4 &&
          other.box.max[2] > box.min[2] + 4 &&
          other.box.min[2] < box.max[2] - 4;
        if (!overlapsXZ) continue;
        if (other.box.max[1] <= box.min[1] + 12 && other.box.max[1] >= box.min[1] - 32) {
          belowSupportCount++;
        }
        if (other.box.min[1] >= box.max[1] - 4 && other.box.max[1] > box.max[1] + 4) {
          // Ignore small rider parts fully contained inside this section's XZ footprint (e.g., roof vents/antennas)
          const fitsInsideFootprint =
            other.box.min[0] >= box.min[0] - 6 &&
            other.box.max[0] <= box.max[0] + 6 &&
            other.box.min[2] >= box.min[2] - 6 &&
            other.box.max[2] <= box.max[2] + 6;
          if (!fitsInsideFootprint) {
            coveringAboveCount++;
            if (other.box.max[1] > maxCoveringY) maxCoveringY = other.box.max[1];
          }
        }
      }
      if (parts.length >= 20 && belowSupportCount === 0) continue;
      if (coveringAboveCount >= 4 && maxCoveringY - box.max[1] > modelBox.size[1] * 0.22) continue;

      const aspectBonus = box.size[1] <= Math.max(box.size[0], box.size[2]) * 1.2 ? 0.35 : -0.2;
      const score = topNorm * 1.4 + centerNorm * 1.1 + Math.min(0.75, horizAreaFrac * 1.6) + aspectBonus;
      if (score > bestScore) {
        bestScore = score;
        bestSection = sec;
        bestParts = secParts;
      }
    }

    // Include any parts resting directly on top of the detachable section so they lift cleanly with it
    const secBoxBase = computeUnionBox(bestParts);
    if (secBoxBase && bestParts.length > 0 && modelBox) {
      const idSet = new Set(bestParts.map((p) => p.id));
      for (const p of parts) {
        if (idSet.has(p.id) || !p.box || isMinifigPart(p)) continue;
        const withinXZ =
          p.box.min[0] >= secBoxBase.min[0] - 6 &&
          p.box.max[0] <= secBoxBase.max[0] + 6 &&
          p.box.min[2] >= secBoxBase.min[2] - 6 &&
          p.box.max[2] <= secBoxBase.max[2] + 6;
        const restsOnTop = p.box.min[1] >= secBoxBase.max[1] - 8 && p.box.max[1] > secBoxBase.max[1];
        if (withinXZ && restsOnTop) {
          idSet.add(p.id);
          bestParts.push(p);
        }
      }
    }

    const detachIds = bestParts.length > 0
      ? bestParts.map((p) => p.id)
      : (bestSection?.partIds ? [...bestSection.partIds] : []);
    const secBox = computeUnionBox(bestParts);

    // Emit detach panel when we have real matched parts (or geometry-less unit test input)
    if (detachIds.length > 0 || !modelBox) {
      let az = 135;
      let el = 30;
      let poseTransform: PlayFeaturePoseTransform | undefined;
      let arrow3d: PlayFeatureArrow3D | undefined;

      if (secBox && modelBox && detachIds.length > 0) {
        const liftLdu = clamp(Math.round(Math.max(secBox.size[1] * 0.65, modelBox.size[1] * 0.28)), 34, 80);
        poseTransform = { type: 'translate', offset: [0, liftLdu, 0] };
        // Aim 3/4 view toward the lifted section's front/side
        const outDir = sub3(secBox.center, modelBox.center);
        az = pickThreeQuarterAz(outDir, 38);
        el = 26;
        // Place the double-headed vertical arrow directly inside the opened gap,
        // right on the camera-facing edge of the lifted section (never floating far away).
        const azRad = (az * Math.PI) / 180;
        const camHoriz: Vec3 = [Math.sin(azRad), 0, Math.cos(azRad)];
        const halfTowardCam =
          0.5 * (Math.abs(camHoriz[0]) * secBox.size[0] + Math.abs(camHoriz[2]) * secBox.size[2]);
        const gapY = secBox.min[1] + liftLdu * 0.5;
        const edgeShift = scale3(camHoriz, Math.min(halfTowardCam + 6, Math.max(12, halfTowardCam * 0.85)));
        arrow3d = {
          kind: 'detach',
          anchor: [secBox.center[0] + edgeShift[0], gapY, secBox.center[2] + edgeShift[2]],
          axis: [0, 1, 0],
          spanLdu: Math.max(22, liftLdu * 0.74),
          headAtStart: true,
          headAtEnd: true,
        };
      }

      const framingInfo = computePlayFeatureFraming(
        bestParts,
        parts.length,
        modelBox,
        poseTransform,
        arrow3d,
      );

      panels.push({
        id: 'pf_detach',
        kind: 'detach',
        label: 'Modular Sections',
        az,
        el,
        partIds: detachIds,
        poseTransform,
        arrow3d,
        framing: framingInfo.framing,
        focusBox: framingInfo.focusBox,
        animationMode: poseTransform ? 'oscillate' : 'none',
      });
    }
  }

  // 4. External Coupling / Inter-Model Interfaces (unoccupied exterior connectors)
  if (panels.length < maxPanels) {
    const extInterface = detectExternalCouplingInterface(parts, modelBox);
    if (extInterface) {
      const az = pickThreeQuarterAz(extInterface.outwardNormal, -135);
      const el = 24;
      const couplerParts = extInterface.partIds
        .map((id) => partById.get(id))
        .filter((p): p is PlayFeaturePartInput => Boolean(p));
      const couplerBox = computeUnionBox(couplerParts);
      const couplerDiag = couplerBox ? len3(couplerBox.size) : 28;
      const halfAlong = couplerBox
        ? 0.5 *
          (Math.abs(extInterface.outwardNormal[0]) * couplerBox.size[0] +
            Math.abs(extInterface.outwardNormal[1]) * couplerBox.size[1] +
            Math.abs(extInterface.outwardNormal[2]) * couplerBox.size[2])
        : 10;
      const span = clamp(couplerDiag * 0.9, 22, 42);
      const gap = 6;
      const arrowAnchor = add3(
        couplerBox ? couplerBox.center : extInterface.anchor,
        scale3(extInterface.outwardNormal, halfAlong + gap + span * 0.5),
      );
      const arrow3d: PlayFeatureArrow3D = {
        kind: 'couple',
        anchor: arrowAnchor,
        axis: extInterface.outwardNormal,
        spanLdu: span,
        headAtStart: true,
        headAtEnd: true,
      };

      const framingInfo = computePlayFeatureFraming(
        couplerParts,
        parts.length,
        modelBox,
        undefined,
        arrow3d,
      );

      panels.push({
        id: 'pf_couple',
        kind: 'couple',
        label: 'Connect & Couple',
        az,
        el,
        partIds: extInterface.partIds.slice(0, 16),
        externalInterface: extInterface,
        arrow3d,
        framing: framingInfo.framing,
        focusBox: framingInfo.focusBox,
        animationMode: 'none',
      });
    }
  }

  // Always ensure at least 2 visually balanced showcase panels
  if (panels.length === 0) {
    panels.push({
      id: 'pf_front',
      kind: 'view',
      label: 'Front 3/4 View',
      az: 38,
      el: 24,
      partIds: [],
      framing: 'full',
      animationMode: 'none',
    });
  }
  if (panels.length < 2) {
    panels.push({
      id: 'pf_rear',
      kind: 'view',
      label: 'Alternate Angle',
      az: -140,
      el: 26,
      partIds: [],
      framing: 'full',
      animationMode: 'none',
    });
  }

  return panels.slice(0, maxPanels);
}

/**
 * Physically detects an unoccupied mechanical connector on the exterior perimeter
 * of the model (couplers/magnets/buffers/hitches or exterior Technic pin ports).
 */
export function detectExternalCouplingInterface(
  parts: ReadonlyArray<PlayFeaturePartInput>,
  precomputedModelBox?: BoxInfo | null,
): PlayFeatureExternalInterface | null {
  const structuralParts = parts.filter((p) => !isMinifigPart(p));
  const modelBox = (structuralParts.length >= 2 ? computeUnionBox(structuralParts) : null) ?? precomputedModelBox ?? computeUnionBox(parts);

  // Explicit coupler/magnet/buffer/hitch parts first (excluding minifigure handheld accessories)
  const explicitCouplers = structuralParts.filter((p) => COUPLER_RE.test(p.title || ''));
  // Exterior Technic pin-hole connector bricks as secondary general modular interface
  const technicPorts = explicitCouplers.length > 0
    ? []
    : structuralParts.filter((p) => TECHNIC_PORT_RE.test(p.title || ''));

  const candidates = explicitCouplers.length > 0 ? explicitCouplers : technicPorts;
  if (candidates.length === 0) return null;

  if (!modelBox) {
    // Geometry-less fallback (e.g. lightweight unit tests without boxes)
    if (explicitCouplers.length === 0) return null;
    return {
      connectorKind: /\b(tow\s*ball|towball|hitch|hook)\b/i.test(explicitCouplers[0].title) ? 'tow_hitch' : 'coupler',
      anchor: [0, 0, 0],
      outwardNormal: [0, 0, 1],
      partIds: explicitCouplers.map((p) => p.id),
    };
  }

  // Find candidates sitting near an outer X or Z perimeter face of the structural model
  const tolX = Math.max(18, modelBox.size[0] * 0.14);
  const tolZ = Math.max(18, modelBox.size[2] * 0.14);
  const majorAxisIdx: 0 | 2 = modelBox.size[0] >= modelBox.size[2] ? 0 : 2;
  const isElongated = Math.max(modelBox.size[0], modelBox.size[2]) >= Math.min(modelBox.size[0], modelBox.size[2]) * 1.6;

  interface ScoredCandidate {
    part: PlayFeaturePartInput;
    center: Vec3;
    normal: Vec3;
    distToFace: number;
    normDist: number;
    isEndFace: boolean;
    connectorKind: PlayFeatureConnectorKind;
  }

  const scored: ScoredCandidate[] = [];
  for (const p of candidates) {
    const c = getPartCenter(p);
    if (!c) continue;
    const isTechnicPort = TECHNIC_PORT_RE.test(p.title || '') && !COUPLER_RE.test(p.title || '');
    // Per official LDraw spec, Technic brick/beam pin holes run along local Z ([m[2], m[5], m[8]])
    const technicHoleAxis = isTechnicPort && p.m && p.m.length >= 9
      ? normalize3([p.m[2], p.m[5], p.m[8]], [0, 0, 1])
      : null;

    const faceChecks: Array<{ dist: number; tol: number; normDist: number; isEndFace: boolean; normal: Vec3 }> = [
      { dist: Math.abs(modelBox.max[0] - c[0]), tol: tolX, normDist: Math.abs(modelBox.max[0] - c[0]) / tolX, isEndFace: isElongated && majorAxisIdx === 0, normal: [1, 0, 0] },
      { dist: Math.abs(c[0] - modelBox.min[0]), tol: tolX, normDist: Math.abs(c[0] - modelBox.min[0]) / tolX, isEndFace: isElongated && majorAxisIdx === 0, normal: [-1, 0, 0] },
      { dist: Math.abs(modelBox.max[2] - c[2]), tol: tolZ, normDist: Math.abs(modelBox.max[2] - c[2]) / tolZ, isEndFace: isElongated && majorAxisIdx === 2, normal: [0, 0, 1] },
      { dist: Math.abs(c[2] - modelBox.min[2]), tol: tolZ, normDist: Math.abs(c[2] - modelBox.min[2]) / tolZ, isEndFace: isElongated && majorAxisIdx === 2, normal: [0, 0, -1] },
    ];
    // Pick the best unblocked exterior face (normalizing by face tolerance so narrow side faces
    // do not steal end couplers on elongated models).
    const eligibleFaces = faceChecks
      .filter((fc) => {
        if (fc.dist > fc.tol) return false;
        // For Technic pin-hole ports, require the actual pin-hole axis to open onto the exterior face
        if (technicHoleAxis && Math.abs(dot3(technicHoleAxis, fc.normal)) < 0.75) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.isEndFace !== b.isEndFace) return a.isEndFace ? -1 : 1;
        return a.normDist - b.normDist;
      });
    if (eligibleFaces.length === 0) continue;

    let chosenFace: typeof eligibleFaces[0] | null = null;
    for (const fc of eligibleFaces) {
      const blocked = structuralParts.some((other) => {
        if (other.id === p.id) return false;
        const oc = getPartCenter(other);
        if (!oc) return false;
        // Only treat parts in the connector's own vertical height band as obstructing the port
        // (an overhanging roof/nose 20+ LDU above a bumper coupler does not block coupling).
        if (Math.abs(oc[1] - c[1]) > 16) return false;
        const delta = sub3(oc, c);
        const along = dot3(delta, fc.normal);
        if (along <= 10) return false;
        const perpSq = dot3(delta, delta) - along * along;
        return perpSq < 18 * 18;
      });
      if (!blocked) {
        chosenFace = fc;
        break;
      }
    }
    if (!chosenFace) continue;

    const title = p.title || '';
    const connectorKind: PlayFeatureConnectorKind = /\b(tow\s*ball|towball|hitch|hook)\b/i.test(title)
      ? 'tow_hitch'
      : TECHNIC_PORT_RE.test(title)
        ? 'technic_port'
        : 'coupler';

    scored.push({
      part: p,
      center: c,
      normal: chosenFace.normal,
      distToFace: chosenFace.dist,
      normDist: chosenFace.normDist,
      isEndFace: chosenFace.isEndFace,
      connectorKind,
    });
  }

  if (scored.length === 0) return null;
  scored.sort((a, b) => {
    if (a.isEndFace !== b.isEndFace) return a.isEndFace ? -1 : 1;
    if (Math.abs(a.normDist - b.normDist) > 0.08) return a.normDist - b.normDist;
    return a.distToFace - b.distToFace;
  });
  const best = scored[0];
  // Group only co-located couplers on the SAME exterior end/face (within 85 LDU) so
  // couplers on opposite ends of a model never merge into a mid-body bounding box.
  const sameFaceIds = scored
    .filter((s) => dot3(s.normal, best.normal) > 0.9 && len3(sub3(s.center, best.center)) <= 85)
    .map((s) => s.part.id);

  return {
    connectorKind: best.connectorKind,
    anchor: best.center,
    outwardNormal: best.normal,
    partIds: sameFaceIds,
  };
}

/**
 * Applies a panel's non-destructive rigid-body pose transform (`poseTransform`)
 * to matching parts (including nested `children`) and appends any `companionParts`.
 */
export function applyPlayFeaturePoseToParts<T extends Record<string, any>>(
  parts: ReadonlyArray<T>,
  panel: Pick<PlayFeaturePanel, 'partIds' | 'poseTransform' | 'companionParts'>,
): T[] {
  const transform = panel.poseTransform;
  const companion = panel.companionParts && panel.companionParts.length > 0 ? (panel.companionParts as ReadonlyArray<T>) : null;
  if (!transform || !panel.partIds || panel.partIds.length === 0) {
    return companion ? [...parts, ...companion] : [...parts];
  }

  const targetIds = new Set(panel.partIds);
  const rotMat = transform.type === 'rotate'
    ? rodriguesMatrix(transform.axis, (transform.angleDeg * Math.PI) / 180)
    : null;

  const transformLeaf = (leaf: any): any => {
    const x = typeof leaf.x === 'number' ? leaf.x : 0;
    const y = typeof leaf.y === 'number' ? leaf.y : 0;
    const z = typeof leaf.z === 'number' ? leaf.z : 0;
    if (transform.type === 'translate') {
      const next: any = {
        ...leaf,
        x: x + transform.offset[0],
        y: y + transform.offset[1],
        z: z + transform.offset[2],
      };
      if (Array.isArray(leaf.children) && leaf.children.length > 0) {
        next.children = leaf.children.map(transformLeaf);
      }
      return next;
    }
    const rel = sub3([x, y, z], transform.pivot);
    const rotatedPos = add3(transform.pivot, mulMat3Vec(rotMat!, rel));
    const baseM = leaf.m && leaf.m.length >= 9 ? leaf.m : IDENTITY_MAT3;
    const next: any = {
      ...leaf,
      x: rotatedPos[0],
      y: rotatedPos[1],
      z: rotatedPos[2],
      m: mulMat3(rotMat!, baseM),
    };
    if (Array.isArray(leaf.children) && leaf.children.length > 0) {
      next.children = leaf.children.map(transformLeaf);
    }
    return next;
  };

  const out = parts.map((p) => (targetIds.has(p.id) ? (transformLeaf(p) as T) : p));
  return companion ? [...out, ...companion] : out;
}

/**
 * Clean official-manual spread grid layout for 1–4 panels in landscape or portrait.
 * When `panels` is supplied on a 3-panel landscape spread with 1 full-model panel
 * paired with 2 closeups, gives the full-model panel a full-width hero row and
 * pairs the 2 closeups side-by-side above it so wide models never get squeezed.
 */
export function computePlayFeatureGridLayout(
  panelCount: number,
  isLandscape: boolean,
  panels?: ReadonlyArray<Pick<PlayFeaturePanel, 'framing'>>,
): PlayFeatureGridLayout {
  const n = clamp(Math.round(panelCount), 1, 4);
  if (n === 1) {
    return {
      cols: 1,
      rows: 1,
      slots: [{ x: 0, y: 0, w: 1, h: 1, colStart: 1, colSpan: 1, rowStart: 1, rowSpan: 1 }],
    };
  }
  if (n === 2) {
    return isLandscape
      ? {
          cols: 2,
          rows: 1,
          slots: [
            { x: 0, y: 0, w: 0.5, h: 1, colStart: 1, colSpan: 1, rowStart: 1, rowSpan: 1 },
            { x: 0.5, y: 0, w: 0.5, h: 1, colStart: 2, colSpan: 1, rowStart: 1, rowSpan: 1 },
          ],
        }
      : {
          cols: 1,
          rows: 2,
          slots: [
            { x: 0, y: 0, w: 1, h: 0.5, colStart: 1, colSpan: 1, rowStart: 1, rowSpan: 1 },
            { x: 0, y: 0.5, w: 1, h: 0.5, colStart: 1, colSpan: 1, rowStart: 2, rowSpan: 1 },
          ],
        };
  }
  if (n === 3) {
    if (isLandscape) {
      if (panels && panels.length === 3) {
        const fullIdx = panels.findIndex((p) => p.framing !== 'closeup');
        const closeupCount = panels.filter((p) => p.framing === 'closeup').length;
        if (fullIdx >= 0 && closeupCount === 2) {
          const splitY = 0.48;
          const slots: PlayFeatureGridSlot[] = new Array(3);
          let topCol = 0;
          for (let i = 0; i < 3; i++) {
            if (i === fullIdx) {
              slots[i] = { x: 0, y: splitY, w: 1, h: 1 - splitY, colStart: 1, colSpan: 2, rowStart: 2, rowSpan: 1 };
            } else {
              slots[i] = {
                x: topCol === 0 ? 0 : 0.5,
                y: 0,
                w: 0.5,
                h: splitY,
                colStart: topCol + 1,
                colSpan: 1,
                rowStart: 1,
                rowSpan: 1,
              };
              topCol++;
            }
          }
          return { cols: 2, rows: 2, slots };
        }
      }
      return {
        cols: 3,
        rows: 1,
        slots: [
          { x: 0, y: 0, w: 1 / 3, h: 1, colStart: 1, colSpan: 1, rowStart: 1, rowSpan: 1 },
          { x: 1 / 3, y: 0, w: 1 / 3, h: 1, colStart: 2, colSpan: 1, rowStart: 1, rowSpan: 1 },
          { x: 2 / 3, y: 0, w: 1 / 3, h: 1, colStart: 3, colSpan: 1, rowStart: 1, rowSpan: 1 },
        ],
      };
    }
    // Portrait 3-panel: 1 full-width hero top + 2 side-by-side panels bottom
    return {
      cols: 2,
      rows: 2,
      slots: [
        { x: 0, y: 0, w: 1, h: 0.52, colStart: 1, colSpan: 2, rowStart: 1, rowSpan: 1 },
        { x: 0, y: 0.52, w: 0.5, h: 0.48, colStart: 1, colSpan: 1, rowStart: 2, rowSpan: 1 },
        { x: 0.5, y: 0.52, w: 0.5, h: 0.48, colStart: 2, colSpan: 1, rowStart: 2, rowSpan: 1 },
      ],
    };
  }
  // 4 panels: balanced 2×2 spread
  return {
    cols: 2,
    rows: 2,
    slots: [
      { x: 0, y: 0, w: 0.5, h: 0.5, colStart: 1, colSpan: 1, rowStart: 1, rowSpan: 1 },
      { x: 0.5, y: 0, w: 0.5, h: 0.5, colStart: 2, colSpan: 1, rowStart: 1, rowSpan: 1 },
      { x: 0, y: 0.5, w: 0.5, h: 0.5, colStart: 1, colSpan: 1, rowStart: 2, rowSpan: 1 },
      { x: 0.5, y: 0.5, w: 0.5, h: 0.5, colStart: 2, colSpan: 1, rowStart: 2, rowSpan: 1 },
    ],
  };
}

/**
 * Computes normalized (0..1) hairline divider line segments for the active
 * Play Features grid layout so Live DOM and PDF Export render identical
 * Step Dividers (`stepBorderStyle === 'lines'`).
 */
export function computePlayFeatureDividerLines(
  grid: PlayFeatureGridLayout,
): PlayFeatureDividerLine[] {
  const n = grid.slots.length;
  if (n <= 1) return [];
  if (grid.cols === 2 && grid.rows === 1) {
    return [{ x1: 0.5, y1: 0, x2: 0.5, y2: 1 }];
  }
  if (grid.cols === 1 && grid.rows === 2) {
    return [{ x1: 0, y1: 0.5, x2: 1, y2: 0.5 }];
  }
  if (grid.cols === 3 && grid.rows === 1) {
    return [
      { x1: 1 / 3, y1: 0, x2: 1 / 3, y2: 1 },
      { x1: 2 / 3, y1: 0, x2: 2 / 3, y2: 1 },
    ];
  }
  if (grid.cols === 2 && grid.rows === 2 && n === 3) {
    const heroSlot = grid.slots.find((s) => s.w > 0.9 || s.colSpan >= 2);
    if (heroSlot && heroSlot.rowStart === 2) {
      const splitY = heroSlot.y;
      return [
        { x1: 0, y1: splitY, x2: 1, y2: splitY },
        { x1: 0.5, y1: 0, x2: 0.5, y2: splitY },
      ];
    }
    const splitY = heroSlot?.h ?? grid.slots[0]?.h ?? 0.52;
    return [
      { x1: 0, y1: splitY, x2: 1, y2: splitY },
      { x1: 0.5, y1: splitY, x2: 0.5, y2: 1 },
    ];
  }
  // 2×2 grid
  return [
    { x1: 0.5, y1: 0, x2: 0.5, y2: 1 },
    { x1: 0, y1: 0.5, x2: 1, y2: 0.5 },
  ];
}

/**
 * Converts a 3D `PlayFeatureArrow3D` into a native `PlacementArrowSpec`
 * consumed by `buildPlacementArrowGeometry` (used across WebGL, Studio Photo,
 * PDF Export, and Interactive 3D HTML) so play-feature motion arrows follow
 * active Placement Arrow style settings (`flat` vs `3d`, colors, outlines,
 * outline line weight, and 3D lighting).
 */
export function buildPlayFeatureArrowSpec(
  arrow3d: PlayFeatureArrow3D | null | undefined,
  viewRadius: number,
  rgb: [number, number, number],
): PlacementArrowSpec | null {
  if (!arrow3d || arrow3d.kind === 'view') return null;

  const axis = normalize3(arrow3d.axis, [0, 1, 0]);
  const span = Math.max(12, arrow3d.spanLdu || 28);
  // Scale arrow stroke/head thickness proportionally to the camera view radius
  // so arrows maintain identical crisp screen weight in both closeup and full-model panels.
  const widthScale = clamp(viewRadius / 95, 1.0, 5.5);

  const box = {
    min: [arrow3d.anchor[0] - span, arrow3d.anchor[1] - span, arrow3d.anchor[2] - span] as [number, number, number],
    max: [arrow3d.anchor[0] + span, arrow3d.anchor[1] + span, arrow3d.anchor[2] + span] as [number, number, number],
    center: [arrow3d.anchor[0], arrow3d.anchor[1], arrow3d.anchor[2]] as [number, number, number],
  };

  if (arrow3d.kind === 'detach' || arrow3d.kind === 'couple') {
    const from = sub3(arrow3d.anchor, scale3(axis, span * 0.5));
    const to = add3(arrow3d.anchor, scale3(axis, span * 0.5));
    return {
      box,
      offset: [0, 0, 0],
      suppressPrimary: true,
      extraSegments: [
        {
          from,
          to,
          doubleHeaded: arrow3d.headAtStart !== false && arrow3d.headAtEnd !== false,
          widthScale,
        },
      ],
      rgb,
    };
  }

  const rawTan = arrow3d.tangent ? normalize3(arrow3d.tangent) : pickPerpendicular(axis);
  const tangent = normalize3(sub3(rawTan, scale3(axis, dot3(rawTan, axis))), pickPerpendicular(axis));
  const startDeg = typeof arrow3d.startAngleDeg === 'number'
    ? arrow3d.startAngleDeg
    : (arrow3d.kind === 'hinge' ? -42 : 0);
  const endDeg = typeof arrow3d.endAngleDeg === 'number'
    ? arrow3d.endAngleDeg
    : (arrow3d.kind === 'hinge' ? 42 : 245);
  const radius = arrow3d.kind === 'rotate' && typeof arrow3d.startAngleDeg !== 'number' ? span * 0.72 : span;

  const curvedArc: PlacementCurvedArrowSpec = {
    center: [arrow3d.anchor[0], arrow3d.anchor[1], arrow3d.anchor[2]],
    axis,
    startDir: tangent,
    radius,
    startAngleRad: (startDeg * Math.PI) / 180,
    endAngleRad: (endDeg * Math.PI) / 180,
    headAtStart: arrow3d.headAtStart ?? (arrow3d.kind === 'hinge'),
    headAtEnd: arrow3d.headAtEnd !== false,
    widthScale,
  };

  return {
    box,
    offset: [0, 0, 0],
    suppressPrimary: true,
    curvedArcs: [curvedArc],
    rgb,
  };
}

function projectPtWithMvp(
  pt: readonly number[],
  mvp: ArrayLike<number>,
  offX: number,
  offY: number,
  viewW: number,
  viewH: number,
): [number, number] | null {
  if (!mvp || mvp.length < 16) return null;
  const w = mvp[3] * pt[0] + mvp[7] * pt[1] + mvp[11] * pt[2] + mvp[15];
  const safeW = Math.abs(w) < 1e-6 ? 1 : w;
  const ndcX = (mvp[0] * pt[0] + mvp[4] * pt[1] + mvp[8] * pt[2] + mvp[12]) / safeW;
  const ndcY = (mvp[1] * pt[0] + mvp[5] * pt[1] + mvp[9] * pt[2] + mvp[13]) / safeW;
  if (!Number.isFinite(ndcX) || !Number.isFinite(ndcY)) return null;
  return [
    offX + (ndcX * 0.5 + 0.5) * viewW,
    offY + (0.5 - ndcY * 0.5) * viewH,
  ];
}

/**
 * Projects a 3D world-space `PlayFeatureArrow3D` through the snapshot's camera
 * `mvp` matrix into crisp 2D viewport coordinates (used for SVG/Canvas fallback paths).
 */
export function projectPlayFeatureArrow2D(
  arrow3d: PlayFeatureArrow3D | null | undefined,
  mvp: ArrayLike<number> | null | undefined,
  offX: number,
  offY: number,
  viewW: number,
  viewH: number,
): ProjectedPlayFeatureArrow2D | null {
  if (!arrow3d || !mvp || mvp.length < 16 || viewW <= 4 || viewH <= 4) return null;
  if (arrow3d.kind === 'view') return null;

  const worldPts = sampleArrowWorldPoints(arrow3d);
  const headAtStart = arrow3d.headAtStart ?? (arrow3d.kind !== 'rotate');
  const headAtEnd = arrow3d.headAtEnd !== false;

  const pts2d: Array<[number, number]> = [];
  for (const wp of worldPts) {
    const p2 = projectPtWithMvp(wp, mvp, offX, offY, viewW, viewH);
    if (!p2) return null;
    pts2d.push(p2);
  }

  const minDim = Math.min(viewW, viewH);
  const strokeWidth = clamp(minDim * 0.022, 3.2, 8.5);
  const minSpanPx = clamp(minDim * 0.14, 24, 68);
  const maxSpanPx = clamp(minDim * 0.34, 52, 160);

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [px, py] of pts2d) {
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  const curSpan = Math.hypot(maxX - minX, maxY - minY);
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;

  if (curSpan < 2) return null;

  if (curSpan < minSpanPx || curSpan > maxSpanPx) {
    const scale = curSpan < minSpanPx ? minSpanPx / curSpan : maxSpanPx / curSpan;
    for (let i = 0; i < pts2d.length; i++) {
      pts2d[i] = [cx + (pts2d[i][0] - cx) * scale, cy + (pts2d[i][1] - cy) * scale];
    }
  }

  const margin = strokeWidth * 2.8 + 6;
  minX = Infinity;
  maxX = -Infinity;
  minY = Infinity;
  maxY = -Infinity;
  for (const [px, py] of pts2d) {
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  let shiftX = 0;
  let shiftY = 0;
  if (minX < offX + margin) shiftX = offX + margin - minX;
  else if (maxX > offX + viewW - margin) shiftX = offX + viewW - margin - maxX;
  if (minY < offY + margin) shiftY = offY + margin - minY;
  else if (maxY > offY + viewH - margin) shiftY = offY + viewH - margin - maxY;

  if (shiftX !== 0 || shiftY !== 0) {
    for (let i = 0; i < pts2d.length; i++) {
      pts2d[i] = [pts2d[i][0] + shiftX, pts2d[i][1] + shiftY];
    }
  }

  return {
    kind: arrow3d.kind,
    points: pts2d,
    headAtStart,
    headAtEnd,
    strokeWidth,
  };
}

function buildArrowHeadTriangle(
  tip: [number, number],
  from: [number, number],
  headLen: number,
  headHalfW: number,
): [[number, number], [number, number], [number, number]] {
  const dx = tip[0] - from[0];
  const dy = tip[1] - from[1];
  const l = Math.hypot(dx, dy) || 1;
  const ux = dx / l;
  const uy = dy / l;
  const px = -uy;
  const py = ux;
  const baseX = tip[0] - ux * headLen;
  const baseY = tip[1] - uy * headLen;
  return [
    [tip[0] + ux * (headLen * 0.2), tip[1] + uy * (headLen * 0.2)],
    [baseX + px * headHalfW, baseY + py * headHalfW],
    [baseX - px * headHalfW, baseY - py * headHalfW],
  ];
}

function outlineFactorForWeight(weight?: string): number {
  if (weight === 'extra-heavy') return 1.6;
  if (weight === 'heavy') return 1.32;
  if (weight === 'medium') return 1.12;
  return 0.85;
}

/**
 * Renders a 3D-projected play-feature motion arrow as an SVG overlay aligned to
 * `viewBox="0 0 viewW viewH"`, respecting optional placement-arrow style settings.
 */
export function buildProjectedPlayFeatureArrowSvg(
  projected: ProjectedPlayFeatureArrow2D,
  viewW: number,
  viewH: number,
  styleOpts?: PlayFeatureArrowStyleOptions,
): string {
  const pts = projected.points;
  if (pts.length < 2) return '';
  const fill = styleOpts?.color || '#facc15';
  const showOutlines = styleOpts ? Boolean(styleOpts.outlines) : true;
  const stroke = '#0f172a';
  const sw = projected.strokeWidth;
  const wMul = outlineFactorForWeight(styleOpts?.outlineLineWeight);
  const outerW = sw + sw * 0.85 * wMul;
  const headLen = sw * 2.5;
  const headHalfW = sw * 1.45;
  const headStroke = showOutlines ? ` stroke="${stroke}" stroke-width="${(sw * 0.42 * wMul).toFixed(1)}" stroke-linejoin="round"` : '';

  const d = pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(' ');

  const heads: string[] = [];
  if (projected.headAtEnd) {
    const tri = buildArrowHeadTriangle(pts[pts.length - 1], pts[pts.length - 2], headLen, headHalfW);
    heads.push(
      `<polygon points="${tri.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}" fill="${fill}"${headStroke}/>`,
    );
  }
  if (projected.headAtStart) {
    const tri = buildArrowHeadTriangle(pts[0], pts[1], headLen, headHalfW);
    heads.push(
      `<polygon points="${tri.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}" fill="${fill}"${headStroke}/>`,
    );
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(viewW)} ${Math.round(viewH)}" preserveAspectRatio="xMidYMid meet" class="absolute inset-0 w-full h-full pointer-events-none" aria-label="Play feature motion">` +
    (showOutlines
      ? `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${outerW.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`
      : '') +
    `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    heads.join('') +
    `</svg>`
  );
}

/**
 * Draws a 3D-projected play-feature motion arrow onto a Canvas 2D context,
 * respecting optional placement-arrow style settings.
 */
export function drawProjectedPlayFeatureArrowCanvas(
  ctx: CanvasRenderingContext2D,
  projected: ProjectedPlayFeatureArrow2D,
  styleOpts?: PlayFeatureArrowStyleOptions,
): void {
  const pts = projected.points;
  if (pts.length < 2) return;
  const fill = styleOpts?.color || '#facc15';
  const showOutlines = styleOpts ? Boolean(styleOpts.outlines) : true;
  const stroke = '#0f172a';
  const sw = projected.strokeWidth;
  const wMul = outlineFactorForWeight(styleOpts?.outlineLineWeight);
  const outerW = sw + sw * 0.85 * wMul;
  const headLen = sw * 2.5;
  const headHalfW = sw * 1.45;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (showOutlines) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = outerW;
    ctx.stroke();
  }

  ctx.strokeStyle = fill;
  ctx.lineWidth = sw;
  ctx.stroke();

  const drawHead = (tip: [number, number], from: [number, number]) => {
    const tri = buildArrowHeadTriangle(tip, from, headLen, headHalfW);
    ctx.beginPath();
    ctx.moveTo(tri[0][0], tri[0][1]);
    ctx.lineTo(tri[1][0], tri[1][1]);
    ctx.lineTo(tri[2][0], tri[2][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (showOutlines) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = sw * 0.42 * wMul;
      ctx.stroke();
    }
  };

  if (projected.headAtEnd) drawHead(pts[pts.length - 1], pts[pts.length - 2]);
  if (projected.headAtStart) drawHead(pts[0], pts[1]);

  ctx.restore();
}

/**
 * Renders a fallback play-feature motion arrow SVG glyph (when `arrow3d` or `mvp`
 * is unavailable), respecting optional placement-arrow style settings.
 */
export function buildPlayFeatureArrowSvg(
  kind: PlayFeatureKind,
  sizePx = 46,
  styleOpts?: PlayFeatureArrowStyleOptions,
): string {
  const s = Math.max(24, Math.round(sizePx));
  const fill = styleOpts?.color || '#facc15';
  const showOutlines = styleOpts ? Boolean(styleOpts.outlines) : true;
  const stroke = '#0f172a';
  const wMul = outlineFactorForWeight(styleOpts?.outlineLineWeight);
  const headStroke = showOutlines ? ` stroke="${stroke}" stroke-width="${(1.5 * wMul).toFixed(1)}" stroke-linejoin="round"` : '';
  const bodyStroke = showOutlines ? ` stroke="${stroke}" stroke-width="${(1.8 * wMul).toFixed(1)}" stroke-linejoin="round"` : '';

  if (kind === 'rotate') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 48 48" aria-label="Spinning motion">` +
      (showOutlines ? `<path d="M12 24 A12 12 0 1 1 32 33" fill="none" stroke="${stroke}" stroke-width="${(3.6 + 2.9 * wMul).toFixed(1)}" stroke-linecap="round"/>` : '') +
      `<path d="M12 24 A12 12 0 1 1 32 33" fill="none" stroke="${fill}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<polygon points="36,36 27,36 33,28" fill="${fill}"${headStroke}/>` +
      `</svg>`;
  }
  if (kind === 'hinge') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 48 48" aria-label="Hinged articulation">` +
      (showOutlines ? `<path d="M11 33 Q24 8 37 22" fill="none" stroke="${stroke}" stroke-width="${(3.6 + 2.9 * wMul).toFixed(1)}" stroke-linecap="round"/>` : '') +
      `<path d="M11 33 Q24 8 37 22" fill="none" stroke="${fill}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<polygon points="40,26 31,24 37,16" fill="${fill}"${headStroke}/>` +
      `<polygon points="8,37 9,28 16,34" fill="${fill}"${headStroke}/>` +
      `</svg>`;
  }
  if (kind === 'detach') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 48 48" aria-label="Detachable modular section">` +
      `<path d="M24 10 L33 20 H27 V28 H33 L24 38 L15 28 H21 V20 H15 Z" fill="${fill}"${bodyStroke}/>` +
      `</svg>`;
  }
  if (kind === 'couple') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 48 48" aria-label="Connect and couple">` +
      `<path d="M10 24 L20 15 V21 H28 V15 L38 24 L28 33 V27 H20 V33 Z" fill="${fill}"${bodyStroke}/>` +
      `</svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 48 48" aria-label="Display angle">` +
    (showOutlines ? `<path d="M10 24 A14 8 0 0 1 38 24" fill="none" stroke="${stroke}" stroke-width="${(2.8 + 2.4 * wMul).toFixed(1)}" stroke-linecap="round"/>` : '') +
    `<path d="M10 24 A14 8 0 0 1 38 24" fill="none" stroke="${fill}" stroke-width="2.8" stroke-linecap="round"/>` +
    `<polygon points="40,26 33,24 37,19" fill="${fill}"${headStroke}/>` +
    `</svg>`;
}

/**
 * Canvas 2D renderer for fallback play-feature motion arrows (PDF export parity).
 */
export function drawPlayFeatureArrowCanvas(
  ctx: CanvasRenderingContext2D,
  kind: PlayFeatureKind,
  cx: number,
  cy: number,
  size = 42,
  styleOpts?: PlayFeatureArrowStyleOptions,
): void {
  const r = size * 0.34;
  const fill = styleOpts?.color || '#facc15';
  const showOutlines = styleOpts ? Boolean(styleOpts.outlines) : true;
  const wMul = outlineFactorForWeight(styleOpts?.outlineLineWeight);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (kind === 'detach' || kind === 'couple') {
    if (kind === 'couple') ctx.rotate(Math.PI / 2);
    const hw = size * 0.14;
    const ah = size * 0.28;
    const tip = size * 0.42;
    ctx.beginPath();
    ctx.moveTo(0, -tip);
    ctx.lineTo(ah, -tip + ah);
    ctx.lineTo(hw, -tip + ah);
    ctx.lineTo(hw, tip - ah);
    ctx.lineTo(ah, tip - ah);
    ctx.lineTo(0, tip);
    ctx.lineTo(-ah, tip - ah);
    ctx.lineTo(-hw, tip - ah);
    ctx.lineTo(-hw, -tip + ah);
    ctx.lineTo(-ah, -tip + ah);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (showOutlines) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8 * wMul;
      ctx.stroke();
    }
  } else {
    const startA = kind === 'rotate' ? Math.PI * 0.85 : Math.PI * 1.1;
    const endA = kind === 'rotate' ? Math.PI * 2.35 : Math.PI * 1.9;
    ctx.beginPath();
    ctx.arc(0, 0, r, startA, endA);
    if (showOutlines) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3.2 + 2.8 * wMul;
      ctx.stroke();
    }
    ctx.strokeStyle = fill;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    const tx = Math.cos(endA) * r;
    const ty = Math.sin(endA) * r;
    ctx.beginPath();
    ctx.arc(tx, ty, 4, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (showOutlines) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5 * wMul;
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Shared model-to-engine adapter used by Live DOM (`pageRenderer.ts`), PDF Export
 * (`pdfExporter.ts`), and Interactive 3D HTML Export (`eventWiring.ts`) so feature
 * detection receives identical world-space part bounding boxes, real world-space
 * modular section `partIds` (from main `attachedSubmodel` steps as well as matching
 * chapters), and world-space `hingePose` metadata.
 */
export function collectPlayFeatureModelInputs(
  model: any,
  allParts: ReadonlyArray<any>,
  resolvePart: (partId: string) => { name?: string; category?: string } | null | undefined,
  computeWorldBox: (part: any) => PlayFeatureWorldBox | null | undefined,
): {
  parts: PlayFeaturePartInput[];
  chapters: PlayFeatureChapterInput[];
  hingePoses: PlayFeatureHingeInput[];
} {
  const allPartIdSet = new Set<string>();
  for (const p of allParts) {
    if (p?.id) allPartIdSet.add(p.id);
  }

  const partToChapter = new Map<string, { id: string; size: number }>();
  const minifigPartIds = new Set<string>();
  const chapters: PlayFeatureChapterInput[] = [];
  const seenChapterKeys = new Set<string>();
  const hingePoses: PlayFeatureHingeInput[] = [];

  const registerSection = (
    id: string,
    name: string | undefined,
    isSectionModule: boolean,
    rawPartIds: string[],
  ) => {
    const validIds = rawPartIds.filter((pid) => allPartIdSet.has(pid));
    if (validIds.length === 0) return;
    const key = `${id}:${validIds.length}:${validIds[0]}`;
    if (seenChapterKeys.has(key)) return;
    seenChapterKeys.add(key);
    chapters.push({
      id,
      kind: 'submodel',
      name,
      isSectionModule,
      partIds: validIds,
    });
    for (const pid of validIds) {
      const prev = partToChapter.get(pid);
      if (!prev || validIds.length < prev.size) {
        partToChapter.set(pid, { id, size: validIds.length });
      }
    }
  };

  for (const ch of model?.chapters || []) {
    const chPartIds: string[] = [];
    const chIsMinifig = ch?.kind === 'minifigure';
    for (const st of ch?.steps || []) {
      if (st?.isHingePoseStep && st?.hingePose?.partIds?.length) {
        const matchedIds = st.hingePose.partIds.filter((pid: string) => allPartIdSet.has(pid));
        if (matchedIds.length > 0) {
          const ind = Array.isArray(st.hingePose.indicators) ? st.hingePose.indicators[0] : null;
          hingePoses.push({
            id: String(st.hingePose.id || st.id || 'hinge'),
            partIds: matchedIds,
            pivot: st.hingePose.pivot || ind?.pivot,
            axis: st.hingePose.axis || ind?.axis,
            tangent: st.hingePose.tangent || ind?.startDir,
            angleDeg: typeof st.hingePose.angleDeg === 'number' ? st.hingePose.angleDeg : ind?.angleDeg,
            radius: typeof ind?.radius === 'number' ? ind.radius : undefined,
          });
        }
      }
      if (!st?.isMinifigPoseStep && !st?.isHingePoseStep && Array.isArray(st?.parts)) {
        const isMfStep = Boolean(chIsMinifig || st.attachedMinifig || st.isMinifigBuildStep || st.isStandaloneFigure);
        const stepWorldIds: string[] = [];
        for (const p of st.parts) {
          if (p?.id) {
            chPartIds.push(p.id);
            if (allPartIdSet.has(p.id)) {
              stepWorldIds.push(p.id);
              if (isMfStep) minifigPartIds.add(p.id);
            }
          }
        }
        // Main-chapter attached submodels hold the actual world-space part IDs for removable roofs/modules
        if (ch.kind !== 'submodel' && !isMfStep && st.attachedSubmodel && stepWorldIds.length > 0) {
          const attId = String(st.attachedSubmodel.subChapterId || st.attachedSubmodel.id || st.id || 'sub');
          registerSection(
            attId,
            st.attachedSubmodel.name || ch.name,
            Boolean(st.attachedSubmodel.isSectionAttach),
            stepWorldIds,
          );
        }
      }
    }
    if (!chIsMinifig && (ch.kind === 'submodel' || ch.isSectionModule)) {
      registerSection(ch.id, ch.name, Boolean(ch.isSectionModule), chPartIds);
    }
  }

  const parts: PlayFeaturePartInput[] = allParts.map((p: any) => {
    const resolved = resolvePart(p.p);
    const title = resolved?.name || '';
    const isMinifig = Boolean(
      minifigPartIds.has(p.id) ||
        resolved?.category === 'Minifigure' ||
        MINIFIG_TITLE_RE.test(title),
    );
    return {
      id: p.id,
      partId: p.p,
      title,
      x: typeof p.x === 'number' ? p.x : undefined,
      y: typeof p.y === 'number' ? p.y : undefined,
      z: typeof p.z === 'number' ? p.z : undefined,
      m: p.m,
      box: computeWorldBox(p) || undefined,
      chapterId: partToChapter.get(p.id)?.id,
      isMinifig,
    };
  });

  return { parts, chapters, hingePoses };
}

export { DEFAULT_ARROW_COLOR };
