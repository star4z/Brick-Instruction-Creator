/**
 * Official LEGO-Style Play-Feature Demonstration Page Planner, Rigid-Body Pose
 * Transforms, and 3D-Anchored Vector Motion Arrow Renderers.
 *
 * Inspired by Creator 3-in-1 Record Player (#31172 p. 103), Ideas Saturn V
 * (#92176 p. 4, 13), and Modular Police Station (#10278):
 *   - Purely geometric & physical feature detection (zero model-specific heuristics):
 *     1. Hinged / articulated mechanisms (exact `hingePose` specs, non-orthogonal
 *        rotation matrices, hinges, clips, doors, hatches, lids, wings, arms)
 *     2. Rotating / spinning mechanisms (wheels, gears, turntables, propellers,
 *        rotors, axles, pulleys, steering) with spin axis derived from `m`
 *     3. Detachable / lift-off modular sub-sections (multi-section submodels or
 *        removable upper modules) with non-destructive `+Y` lift pose delta
 *     4. External inter-model / coupling interfaces (unoccupied exterior couplers,
 *        magnets, buffers, towballs/hitches, or unobstructed exterior Technic pin
 *        ports) with outward mating normal & `companionParts` hook for second-model
 *        demonstration scenes
 *     5. Multi-angle display showcase fallback (ensuring every model gets a rich
 *        2–4 panel spread)
 *   - Projects 3D world-space motion arrows through the snapshot camera `mvp`
 *     matrix into crisp official yellow-with-charcoal-outline vectors in both
 *     SVG (Live DOM & Print) and Canvas 2D (PDF Export).
 */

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
  /** World-space center / anchor point of the motion indicator (LDU). */
  anchor: Vec3;
  /** Unit 3D vector: separation/mating axis for `detach`/`couple`, rotation axis for `hinge`/`rotate`. */
  axis: Vec3;
  /** Optional unit 3D vector perpendicular to `axis` defining the arc plane start direction. */
  tangent?: Vec3;
  /** Physical arrow radius or shaft length in LDU. */
  spanLdu: number;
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
  /** Optional 3D world-space motion arrow projected through the panel snapshot `mvp`. */
  arrow3d?: PlayFeatureArrow3D;
  /** Optional exterior inter-model interface metadata (for `couple` panels). */
  externalInterface?: PlayFeatureExternalInterface;
  /** Optional companion/second-model parts rendered alongside the primary model. */
  companionParts?: ReadonlyArray<any>;
  /** Framing hint (`full` model or `closeup` region). */
  framing?: 'full' | 'closeup';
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
}

export interface PlayFeatureChapterInput {
  id: string;
  kind?: string;
  name?: string;
  isSectionModule?: boolean;
  /** Optional list of part IDs belonging to this chapter/submodel. */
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

export interface ProjectedPlayFeatureArrow2D {
  kind: PlayFeatureKind;
  points: Array<[number, number]>;
  headAtStart: boolean;
  headAtEnd: boolean;
  strokeWidth: number;
}

const ROTATE_RE = /\b(wheel|tire|tyre|gear|turntable|propeller|rotor|axle|pulley|steering)\b/i;
const HINGE_RE = /\b(hinge|clip|ball\s*joint|socket|bar\s*holder|door|hatch|lid|wing|arm)\b/i;
const COUPLER_RE = /\b(magnet|coupler|coupling|buffer|tow\s*ball|towball|hitch|hook)\b/i;
const TECHNIC_PORT_RE = /\btechnic\s+(?:brick|beam|liftarm)\b.*\bhole/i;

const IDENTITY_MAT3: readonly number[] = [1, 0, 0, 0, 1, 0, 0, 0, 1];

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

function hasNonOrthogonalRotation(m?: ReadonlyArray<number>): boolean {
  if (!m || m.length < 9) return false;
  for (let i = 0; i < 9; i++) {
    const a = Math.abs(m[i]);
    if (a > 0.08 && Math.abs(a - 1) > 0.08) return true;
  }
  return false;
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

function computeUnionBox(parts: ReadonlyArray<PlayFeaturePartInput>): { min: Vec3; max: Vec3; center: Vec3; size: Vec3 } | null {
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
  if (/\b(turntable|steering)\b/.test(title)) {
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

  const modelDiag = modelBox ? len3(modelBox.size) : 160;

  // 1. Articulated / Hinged Motion
  const exactHinge = (options.hingePoses || []).find((h) => h.partIds && h.partIds.length > 0);
  const hingedParts = parts.filter((p) => hasNonOrthogonalRotation(p.m) || HINGE_RE.test(p.title || ''));
  if (exactHinge || hingedParts.length > 0) {
    const chosenParts = exactHinge
      ? exactHinge.partIds.map((id) => partById.get(id)).filter((p): p is PlayFeaturePartInput => Boolean(p))
      : clusterPartsByProximity(hingedParts)[0] || hingedParts;
    const clusterBox = computeUnionBox(chosenParts);
    const partIds = exactHinge ? [...exactHinge.partIds].slice(0, 40) : hingedParts.map((p) => p.id).slice(0, 24);

    let az = 35;
    let el = 26;
    let arrow3d: PlayFeatureArrow3D | undefined;
    let poseTransform: PlayFeaturePoseTransform | undefined;

    if (exactHinge && exactHinge.pivot && exactHinge.axis) {
      const pivot: Vec3 = [exactHinge.pivot[0], exactHinge.pivot[1], exactHinge.pivot[2]];
      const axis = normalize3(exactHinge.axis, [1, 0, 0]);
      const tangent = exactHinge.tangent ? normalize3(exactHinge.tangent, pickPerpendicular(axis)) : pickPerpendicular(axis);
      const span = clamp(exactHinge.radius ?? (clusterBox ? len3(clusterBox.size) * 0.45 : 32), 20, 72);
      const outDir = clusterBox && modelBox ? sub3(clusterBox.center, modelBox.center) : tangent;
      az = pickThreeQuarterAz(outDir, 35);
      el = 26;
      const anchor = clusterBox
        ? add3(clusterBox.center, scale3(normalize3(outDir, [0, 1, 0]), Math.max(12, span * 0.35)))
        : add3(pivot, scale3(tangent, span * 0.5));
      arrow3d = { kind: 'hinge', anchor, axis, tangent, spanLdu: span };
      // Demonstrate a gentle articulation nudge if the hinge has a known non-zero range
      if (typeof exactHinge.angleDeg === 'number' && Math.abs(exactHinge.angleDeg) >= 5) {
        const demoDeg = clamp(-exactHinge.angleDeg * 0.45, -24, 24);
        poseTransform = { type: 'rotate', pivot, axis, angleDeg: demoDeg };
      }
    } else if (clusterBox && modelBox) {
      const outDir = sub3(clusterBox.center, modelBox.center);
      const outUnit = normalize3(outDir, [0, 0, 1]);
      az = pickThreeQuarterAz(outUnit, 35);
      el = 26;
      // Pick hinge axis roughly perpendicular to the outward radial direction
      const axis = normalize3(cross3(outUnit, [0, 1, 0]), [1, 0, 0]);
      const tangent = normalize3(cross3(axis, outUnit), [0, 1, 0]);
      const span = clamp(Math.max(clusterBox.size[0], clusterBox.size[1], clusterBox.size[2]) * 0.55, 22, 64);
      const anchor = add3(clusterBox.center, scale3(outUnit, Math.max(12, span * 0.4)));
      arrow3d = { kind: 'hinge', anchor, axis, tangent, spanLdu: span };
    }

    panels.push({
      id: 'pf_hinge',
      kind: 'hinge',
      label: 'Articulated Motion',
      az,
      el,
      partIds,
      poseTransform,
      arrow3d,
      framing: 'full',
    });
  }

  // 2. Rotating / Spinning Mechanisms
  const rotatingParts = parts.filter((p) => ROTATE_RE.test(p.title || ''));
  if (rotatingParts.length > 0) {
    const clusters = clusterPartsByProximity(rotatingParts, 64);
    const primaryCluster = clusters[0] || rotatingParts;
    const clusterBox = computeUnionBox(primaryCluster);
    let az = -40;
    let el = 24;
    let arrow3d: PlayFeatureArrow3D | undefined;

    if (clusterBox && modelBox) {
      const spinAxis = deriveSpinAxisFromPart(primaryCluster[0]);
      const outDir = sub3(clusterBox.center, modelBox.center);
      // Aim camera ~40° off the spin axis so the circular arrow is clearly visible in perspective
      const camDir = add3(scale3(normalize3(outDir, [0, 0, 1]), 0.7), scale3(spinAxis, 0.7));
      az = normalizeAngleDeg(azimuthDegForDir(camDir[0], camDir[2], -40));
      el = Math.abs(spinAxis[1]) > 0.75 ? 36 : 22;
      const span = clamp(Math.max(clusterBox.size[0], clusterBox.size[1], clusterBox.size[2]) * 0.6, 18, 56);
      const outSign = dot3(outDir, spinAxis) >= 0 ? 1 : -1;
      const anchor = add3(clusterBox.center, scale3(spinAxis, outSign * Math.max(10, span * 0.45)));
      arrow3d = {
        kind: 'rotate',
        anchor,
        axis: spinAxis,
        tangent: pickPerpendicular(spinAxis),
        spanLdu: span,
      };
    }

    panels.push({
      id: 'pf_rotate',
      kind: 'rotate',
      label: 'Spinning & Rolling',
      az,
      el,
      partIds: rotatingParts.map((p) => p.id).slice(0, 24),
      arrow3d,
      framing: 'full',
    });
  }

  // 3. Detachable / Lift-Off Modular Sections
  const subSections = chapters.filter((c) => c.kind === 'submodel' || c.isSectionModule);
  if (subSections.length >= 2) {
    // Pick the cleanest liftable section: highest average Y (e.g. removable roof/upper deck) when geometry is known
    let bestSection = subSections[0];
    let bestParts: PlayFeaturePartInput[] = [];
    let bestAvgY = -Infinity;

    for (const sec of subSections) {
      const secPartIds = sec.partIds && sec.partIds.length > 0
        ? sec.partIds
        : parts.filter((p) => p.chapterId === sec.id || p.submodelId === sec.id).map((p) => p.id);
      const secParts = secPartIds.map((id) => partById.get(id)).filter((p): p is PlayFeaturePartInput => Boolean(p));
      if (secParts.length === 0 || secParts.length >= parts.length * 0.85) continue;
      const box = computeUnionBox(secParts);
      const avgY = box ? box.center[1] : 0;
      if (avgY > bestAvgY) {
        bestAvgY = avgY;
        bestSection = sec;
        bestParts = secParts;
      }
    }

    const detachIds = bestParts.length > 0
      ? bestParts.map((p) => p.id)
      : (bestSection.partIds ? [...bestSection.partIds] : []);
    const secBox = computeUnionBox(bestParts);
    let az = 135;
    let el = 30;
    let poseTransform: PlayFeaturePoseTransform | undefined;
    let arrow3d: PlayFeatureArrow3D | undefined;

    if (secBox && modelBox && detachIds.length > 0) {
      const liftLdu = clamp(Math.round(Math.max(secBox.size[1] * 0.55, modelBox.size[1] * 0.24)), 28, 76);
      poseTransform = { type: 'translate', offset: [0, liftLdu, 0] };
      // Position the double-headed separation arrow right in the gap created between base and lifted module
      const gapY = secBox.min[1] + liftLdu * 0.5;
      const outDir = sub3(secBox.center, modelBox.center);
      az = pickThreeQuarterAz(outDir, 38);
      el = 26;
      const sideOffset = scale3(normalize3([outDir[0], 0, outDir[2]], [1, 0, 1]), Math.min(20, secBox.size[0] * 0.18));
      arrow3d = {
        kind: 'detach',
        anchor: [secBox.center[0] + sideOffset[0], gapY, secBox.center[2] + sideOffset[2]],
        axis: [0, 1, 0],
        spanLdu: Math.max(24, liftLdu * 0.82),
      };
    } else if (modelBox) {
      arrow3d = {
        kind: 'detach',
        anchor: [modelBox.center[0], modelBox.max[1] + 18, modelBox.center[2]],
        axis: [0, 1, 0],
        spanLdu: clamp(modelDiag * 0.22, 24, 56),
      };
    }

    panels.push({
      id: 'pf_detach',
      kind: 'detach',
      label: 'Modular Sections',
      az,
      el,
      partIds: detachIds,
      poseTransform,
      arrow3d,
      framing: 'full',
    });
  }

  // 4. External Coupling / Inter-Model Interfaces (unoccupied exterior connectors)
  if (panels.length < maxPanels) {
    const extInterface = detectExternalCouplingInterface(parts, modelBox);
    if (extInterface) {
      const az = pickThreeQuarterAz(extInterface.outwardNormal, -135);
      const el = 24;
      const span = clamp(modelDiag * 0.2, 26, 60);
      const arrowAnchor = add3(extInterface.anchor, scale3(extInterface.outwardNormal, span * 0.55));
      panels.push({
        id: 'pf_couple',
        kind: 'couple',
        label: 'Connect & Couple',
        az,
        el,
        partIds: extInterface.partIds.slice(0, 16),
        externalInterface: extInterface,
        arrow3d: {
          kind: 'couple',
          anchor: arrowAnchor,
          axis: extInterface.outwardNormal,
          spanLdu: span,
        },
        framing: 'full',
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
  precomputedModelBox?: { min: Vec3; max: Vec3; center: Vec3; size: Vec3 } | null,
): PlayFeatureExternalInterface | null {
  const modelBox = precomputedModelBox ?? computeUnionBox(parts);

  // Explicit coupler/magnet/buffer/hitch parts first
  const explicitCouplers = parts.filter((p) => COUPLER_RE.test(p.title || ''));
  // Exterior Technic pin-hole connector bricks as secondary general modular interface
  const technicPorts = explicitCouplers.length > 0
    ? []
    : parts.filter((p) => TECHNIC_PORT_RE.test(p.title || ''));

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

  // Find candidates sitting near an outer X or Z perimeter face of the model
  const tolX = Math.max(18, modelBox.size[0] * 0.14);
  const tolZ = Math.max(18, modelBox.size[2] * 0.14);

  interface ScoredCandidate {
    part: PlayFeaturePartInput;
    center: Vec3;
    normal: Vec3;
    distToFace: number;
    connectorKind: PlayFeatureConnectorKind;
  }

  const scored: ScoredCandidate[] = [];
  for (const p of candidates) {
    const c = getPartCenter(p);
    if (!c) continue;
    const faceChecks: Array<{ dist: number; tol: number; normal: Vec3 }> = [
      { dist: Math.abs(modelBox.max[0] - c[0]), tol: tolX, normal: [1, 0, 0] },
      { dist: Math.abs(c[0] - modelBox.min[0]), tol: tolX, normal: [-1, 0, 0] },
      { dist: Math.abs(modelBox.max[2] - c[2]), tol: tolZ, normal: [0, 0, 1] },
      { dist: Math.abs(c[2] - modelBox.min[2]), tol: tolZ, normal: [0, 0, -1] },
    ];
    faceChecks.sort((a, b) => a.dist - b.dist);
    const nearest = faceChecks[0];
    if (nearest.dist > nearest.tol) continue;

    // Verify no other part sits further outward in the connector's local corridor
    const blocked = parts.some((other) => {
      if (other.id === p.id) return false;
      const oc = getPartCenter(other);
      if (!oc) return false;
      const delta = sub3(oc, c);
      const along = dot3(delta, nearest.normal);
      if (along <= 10) return false;
      const perpSq = dot3(delta, delta) - along * along;
      return perpSq < 26 * 26;
    });
    if (blocked) continue;

    const title = p.title || '';
    const connectorKind: PlayFeatureConnectorKind = /\b(tow\s*ball|towball|hitch|hook)\b/i.test(title)
      ? 'tow_hitch'
      : TECHNIC_PORT_RE.test(title)
        ? 'technic_port'
        : 'coupler';

    scored.push({ part: p, center: c, normal: nearest.normal, distToFace: nearest.dist, connectorKind });
  }

  if (scored.length === 0) return null;
  scored.sort((a, b) => a.distToFace - b.distToFace);
  const best = scored[0];
  const sameFaceIds = scored
    .filter((s) => dot3(s.normal, best.normal) > 0.9)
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
    const baseM = Array.isArray(leaf.m) && leaf.m.length >= 9 ? leaf.m : IDENTITY_MAT3;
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
 */
export function computePlayFeatureGridLayout(
  panelCount: number,
  isLandscape: boolean,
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
 * `mvp` matrix into crisp 2D viewport coordinates, guaranteeing legible span
 * and zero clipping against panel edges.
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

  const axis = normalize3(arrow3d.axis, [0, 1, 0]);
  const span = Math.max(12, arrow3d.spanLdu || 32);
  const worldPts: Vec3[] = [];
  let headAtStart = false;
  let headAtEnd = true;

  if (arrow3d.kind === 'detach' || arrow3d.kind === 'couple') {
    headAtStart = true;
    headAtEnd = true;
    worldPts.push(sub3(arrow3d.anchor, scale3(axis, span * 0.5)));
    worldPts.push(add3(arrow3d.anchor, scale3(axis, span * 0.5)));
  } else if (arrow3d.kind === 'hinge') {
    headAtStart = true;
    headAtEnd = true;
    const rawTan = arrow3d.tangent ? normalize3(arrow3d.tangent) : pickPerpendicular(axis);
    const tangent = normalize3(sub3(rawTan, scale3(axis, dot3(rawTan, axis))), pickPerpendicular(axis));
    const bitangent = normalize3(cross3(axis, tangent), [0, 0, 1]);
    const steps = 12;
    const halfArc = (48 * Math.PI) / 180;
    for (let i = 0; i <= steps; i++) {
      const a = -halfArc + (2 * halfArc * i) / steps;
      const dir = add3(scale3(tangent, Math.cos(a)), scale3(bitangent, Math.sin(a)));
      worldPts.push(add3(arrow3d.anchor, scale3(dir, span)));
    }
  } else {
    // 'rotate': 245° circular arc around `axis`
    headAtStart = false;
    headAtEnd = true;
    const rawTan = arrow3d.tangent ? normalize3(arrow3d.tangent) : pickPerpendicular(axis);
    const tangent = normalize3(sub3(rawTan, scale3(axis, dot3(rawTan, axis))), pickPerpendicular(axis));
    const bitangent = normalize3(cross3(axis, tangent), [0, 0, 1]);
    const steps = 18;
    const sweep = (245 * Math.PI) / 180;
    for (let i = 0; i <= steps; i++) {
      const a = (sweep * i) / steps;
      const dir = add3(scale3(tangent, Math.cos(a)), scale3(bitangent, Math.sin(a)));
      worldPts.push(add3(arrow3d.anchor, scale3(dir, span * 0.72)));
    }
  }

  const pts2d: Array<[number, number]> = [];
  for (const wp of worldPts) {
    const p2 = projectPtWithMvp(wp, mvp, offX, offY, viewW, viewH);
    if (!p2) return null;
    pts2d.push(p2);
  }

  // Ensure minimum legible screen span so foreshortened axes remain crisp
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

  if (curSpan < 2) {
    // Degenerate projection (axis pointing straight at camera): fall back to corner glyph
    return null;
  }

  if (curSpan < minSpanPx || curSpan > maxSpanPx) {
    const scale = curSpan < minSpanPx ? minSpanPx / curSpan : maxSpanPx / curSpan;
    for (let i = 0; i < pts2d.length; i++) {
      pts2d[i] = [cx + (pts2d[i][0] - cx) * scale, cy + (pts2d[i][1] - cy) * scale];
    }
  }

  // Shift entire arrow inside safe viewport margin so arrowheads never clip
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

/**
 * Renders a 3D-projected play-feature motion arrow as an SVG overlay aligned to
 * `viewBox="0 0 viewW viewH"` (Live DOM & Print parity).
 */
export function buildProjectedPlayFeatureArrowSvg(
  projected: ProjectedPlayFeatureArrow2D,
  viewW: number,
  viewH: number,
): string {
  const pts = projected.points;
  if (pts.length < 2) return '';
  const fill = '#facc15';
  const stroke = '#0f172a';
  const sw = projected.strokeWidth;
  const outerW = sw * 1.85;
  const headLen = sw * 2.5;
  const headHalfW = sw * 1.45;

  const d = pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(' ');

  const heads: string[] = [];
  if (projected.headAtEnd) {
    const tri = buildArrowHeadTriangle(pts[pts.length - 1], pts[pts.length - 2], headLen, headHalfW);
    heads.push(
      `<polygon points="${tri.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${(sw * 0.42).toFixed(1)}" stroke-linejoin="round"/>`,
    );
  }
  if (projected.headAtStart) {
    const tri = buildArrowHeadTriangle(pts[0], pts[1], headLen, headHalfW);
    heads.push(
      `<polygon points="${tri.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${(sw * 0.42).toFixed(1)}" stroke-linejoin="round"/>`,
    );
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(viewW)} ${Math.round(viewH)}" preserveAspectRatio="xMidYMid meet" class="absolute inset-0 w-full h-full pointer-events-none" aria-label="Play feature motion">` +
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${outerW.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    heads.join('') +
    `</svg>`
  );
}

/**
 * Draws a 3D-projected play-feature motion arrow onto a Canvas 2D context (PDF Export parity).
 */
export function drawProjectedPlayFeatureArrowCanvas(
  ctx: CanvasRenderingContext2D,
  projected: ProjectedPlayFeatureArrow2D,
): void {
  const pts = projected.points;
  if (pts.length < 2) return;
  const fill = '#facc15';
  const stroke = '#0f172a';
  const sw = projected.strokeWidth;
  const outerW = sw * 1.85;
  const headLen = sw * 2.5;
  const headHalfW = sw * 1.45;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = outerW;
  ctx.stroke();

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
    ctx.strokeStyle = stroke;
    ctx.lineWidth = sw * 0.42;
    ctx.stroke();
  };

  if (projected.headAtEnd) drawHead(pts[pts.length - 1], pts[pts.length - 2]);
  if (projected.headAtStart) drawHead(pts[0], pts[1]);

  ctx.restore();
}

/**
 * Renders an official-style bold yellow-with-dark-outline play-feature motion arrow SVG
 * (fallback glyph when `mvp` or `arrow3d` is unavailable, e.g. display-angle panels).
 */
export function buildPlayFeatureArrowSvg(
  kind: PlayFeatureKind,
  sizePx = 46,
): string {
  const s = Math.max(24, Math.round(sizePx));
  const fill = '#facc15';
  const stroke = '#0f172a';
  if (kind === 'rotate') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 48 48" aria-label="Spinning motion">` +
      `<path d="M12 24 A12 12 0 1 1 32 33" fill="none" stroke="${stroke}" stroke-width="6.5" stroke-linecap="round"/>` +
      `<path d="M12 24 A12 12 0 1 1 32 33" fill="none" stroke="${fill}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<polygon points="36,36 27,36 33,28" fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `</svg>`;
  }
  if (kind === 'hinge') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 48 48" aria-label="Hinged articulation">` +
      `<path d="M11 33 Q24 8 37 22" fill="none" stroke="${stroke}" stroke-width="6.5" stroke-linecap="round"/>` +
      `<path d="M11 33 Q24 8 37 22" fill="none" stroke="${fill}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<polygon points="40,26 31,24 37,16" fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<polygon points="8,37 9,28 16,34" fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `</svg>`;
  }
  if (kind === 'detach') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 48 48" aria-label="Detachable modular section">` +
      `<path d="M24 10 L33 20 H27 V28 H33 L24 38 L15 28 H21 V20 H15 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `</svg>`;
  }
  if (kind === 'couple') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 48 48" aria-label="Connect and couple">` +
      `<path d="M10 24 L20 15 V21 H28 V15 L38 24 L28 33 V27 H20 V33 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `</svg>`;
  }
  // 'view': subtle 360° display showcase badge
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 48 48" aria-label="Display angle">` +
    `<path d="M10 24 A14 8 0 0 1 38 24" fill="none" stroke="${stroke}" stroke-width="5.2" stroke-linecap="round"/>` +
    `<path d="M10 24 A14 8 0 0 1 38 24" fill="none" stroke="${fill}" stroke-width="2.8" stroke-linecap="round"/>` +
    `<polygon points="40,26 33,24 37,19" fill="${fill}" stroke="${stroke}" stroke-width="1.4" stroke-linejoin="round"/>` +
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
): void {
  const r = size * 0.34;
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
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else {
    const startA = kind === 'rotate' ? Math.PI * 0.85 : Math.PI * 1.1;
    const endA = kind === 'rotate' ? Math.PI * 2.35 : Math.PI * 1.9;
    ctx.beginPath();
    ctx.arc(0, 0, r, startA, endA);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    const tx = Math.cos(endA) * r;
    const ty = Math.sin(endA) * r;
    ctx.beginPath();
    ctx.arc(tx, ty, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Shared model-to-engine adapter used by both Live DOM (`pageRenderer.ts`) and
 * PDF Export (`pdfExporter.ts`) so feature detection receives identical part
 * bounding boxes, chapter `partIds`, and `hingePose` metadata.
 */
export function collectPlayFeatureModelInputs(
  model: any,
  allParts: ReadonlyArray<any>,
  resolvePart: (partId: string) => { name?: string } | null | undefined,
  computeWorldBox: (part: any) => PlayFeatureWorldBox | null | undefined,
): {
  parts: PlayFeaturePartInput[];
  chapters: PlayFeatureChapterInput[];
  hingePoses: PlayFeatureHingeInput[];
} {
  const partToChapter = new Map<string, string>();
  const chapters: PlayFeatureChapterInput[] = [];
  const hingePoses: PlayFeatureHingeInput[] = [];

  for (const ch of model?.chapters || []) {
    const chPartIds: string[] = [];
    for (const st of ch?.steps || []) {
      if (st?.isHingePoseStep && st?.hingePose?.partIds?.length) {
        const ind = Array.isArray(st.hingePose.indicators) ? st.hingePose.indicators[0] : null;
        hingePoses.push({
          id: String(st.hingePose.id || st.id || 'hinge'),
          partIds: st.hingePose.partIds,
          pivot: ind?.pivot,
          axis: ind?.axis,
          tangent: st.hingePose.tangent || ind?.startDir,
          angleDeg: typeof st.hingePose.angleDeg === 'number' ? st.hingePose.angleDeg : ind?.angleDeg,
          radius: typeof ind?.radius === 'number' ? ind.radius : undefined,
        });
      }
      if (!st?.isMinifigPoseStep && !st?.isHingePoseStep && Array.isArray(st?.parts)) {
        for (const p of st.parts) {
          if (p?.id) {
            chPartIds.push(p.id);
            if (ch.kind === 'submodel' || ch.isSectionModule) {
              partToChapter.set(p.id, ch.id);
            }
          }
        }
      }
    }
    chapters.push({
      id: ch.id,
      kind: ch.kind,
      name: ch.name,
      isSectionModule: Boolean(ch.isSectionModule),
      partIds: chPartIds,
    });
  }

  const parts: PlayFeaturePartInput[] = allParts.map((p: any) => ({
    id: p.id,
    partId: p.p,
    title: resolvePart(p.p)?.name || '',
    x: typeof p.x === 'number' ? p.x : undefined,
    y: typeof p.y === 'number' ? p.y : undefined,
    z: typeof p.z === 'number' ? p.z : undefined,
    m: p.m,
    box: computeWorldBox(p) || undefined,
    chapterId: partToChapter.get(p.id),
  }));

  return { parts, chapters, hingePoses };
}
