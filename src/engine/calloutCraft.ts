/**
 * Official LEGO-Style Callout Craft, Orthogonal/Forked Leader Routing,
 * Chiral Mirrored Subassembly Pairing, Attachment Starbursts, and
 * Curved Yellow Articulation / Motion Arrows.
 *
 * Pure, domain-neutral geometric algorithms shared across Live DOM Preview,
 * PDF / System Print Canvas, and Interactive 3D HTML export.
 */

import { computeCameraBasis } from '../cover/coverLayout';
import {
  PLI_TECHNIC_PLATE_THUMB_EL,
  PLI_THUMB_AZ,
  isTechnicPlatePart,
} from './pliProportional';

export interface Rect2D {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface OrthogonalLeaderPath {
  /** Ordered polyline vertices from callout exit edge to the target anchor. */
  points: Point2D[];
  /** Unit direction vector of the final segment entering `target` (for arrowhead orientation). */
  tipDir: Point2D;
}

export interface ChiralPartLike {
  partId: string;
  colorId: number;
  /** Local center position relative to subassembly origin in LDU. */
  pos: [number, number, number];
}

export interface ChiralSubassemblyCandidate {
  id: string;
  parts: ChiralPartLike[];
}

export interface MirroredSubassemblyPair {
  leftId: string;
  rightId: string;
  mirrorAxis: 'x' | 'z';
}

export interface HingeArticulationCue {
  /** World-space pivot point of the articulated subassembly. */
  pivot: [number, number, number];
  /** Hinge rotation axis unit vector. */
  axis: [number, number, number];
  /** Final articulated angle in degrees (15°..165°). */
  angleDeg: number;
  /** Radius of the curved motion arrow in LDU. */
  radius: number;
}

export interface RouteOrthogonalLeadersOptions {
  /**
   * When true, routes callout arrows to descend vertically downward onto targets
   * whenever the callout box is above or beside the targets and there is headroom
   * above the highest target (preventing side-mounted arrows from slashing across
   * foreground bricks when pointing at floating stud anchors).
   */
  preferTopApproach?: boolean;
}

/**
 * Routes clean orthogonal L-shaped or multi-forked leader lines from a callout box
 * (`calloutRect`) to one or more projected 2D target anchor points on the step render.
 *
 * - For 1 target: exits the nearest face of `calloutRect` and routes a single clean
 *   orthogonal elbow directly to the target.
 * - For 2+ targets (e.g. `2×` or `4×` repeated callout): emits a shared trunk from the
 *   callout box to a horizontal/vertical bus line, then branches orthogonally to every
 *   target point (matching 31172 p. 59/99 and 75192 p. 74/107).
 */
export function routeOrthogonalLeaders(
  calloutRect: Rect2D,
  targets: ReadonlyArray<Point2D>,
  opts?: RouteOrthogonalLeadersOptions,
): OrthogonalLeaderPath[] {
  if (targets.length === 0) return [];

  const preferTop = Boolean(opts?.preferTopApproach);
  const cx = calloutRect.x + calloutRect.w / 2;
  const cy = calloutRect.y + calloutRect.h / 2;

  // Determine dominant side of the callout box relative to the targets' centroid
  let avgX = 0;
  let avgY = 0;
  for (const t of targets) {
    avgX += t.x;
    avgY += t.y;
  }
  avgX /= targets.length;
  avgY /= targets.length;

  const dx = avgX - cx;
  const dy = avgY - cy;

  // Choose exit edge: bottom/top if targets are predominantly below/above; else right/left
  const verticalDominant = Math.abs(dy) >= Math.abs(dx) * 0.65;
  const exitBottom = verticalDominant && dy >= 0;
  const exitTop = verticalDominant && dy < 0;
  const exitRight = !verticalDominant && dx >= 0;

  if (targets.length === 1) {
    const t = targets[0];
    if (exitBottom || exitTop) {
      const exitY = exitBottom ? calloutRect.y + calloutRect.h : calloutRect.y;
      // Straight vertical drop if target X falls within the callout horizontal span
      if (t.x >= calloutRect.x + 8 && t.x <= calloutRect.x + calloutRect.w - 8) {
        return [{
          points: [{ x: t.x, y: exitY }, { x: t.x, y: t.y }],
          tipDir: { x: 0, y: exitBottom ? 1 : -1 },
        }];
      }
      if (preferTop && exitBottom && t.y >= exitY + 18) {
        const busY = Math.max(exitY + 8, Math.min(t.y - 12, exitY + (t.y - exitY) * 0.45));
        return [{
          points: [
            { x: cx, y: exitY },
            { x: cx, y: busY },
            { x: t.x, y: busY },
            { x: t.x, y: t.y },
          ],
          tipDir: { x: 0, y: 1 },
        }];
      }
      // L-elbow: drop vertically from center, then turn horizontally to target
      const elbowY = t.y;
      return [{
        points: [
          { x: cx, y: exitY },
          { x: cx, y: elbowY },
          { x: t.x, y: t.y },
        ],
        tipDir: { x: t.x >= cx ? 1 : -1, y: 0 },
      }];
    } else {
      const exitX = exitRight ? calloutRect.x + calloutRect.w : calloutRect.x;
      if (preferTop && t.y >= 18) {
        const busY = Math.min(cy, t.y - 14);
        if (busY >= calloutRect.y + 6 && busY <= calloutRect.y + calloutRect.h - 6) {
          return [{
            points: [
              { x: exitX, y: busY },
              { x: t.x, y: busY },
              { x: t.x, y: t.y },
            ],
            tipDir: { x: 0, y: 1 },
          }];
        }
        if (busY >= 6 && busY < calloutRect.y + 6) {
          return [{
            points: [
              { x: cx, y: calloutRect.y },
              { x: cx, y: busY },
              { x: t.x, y: busY },
              { x: t.x, y: t.y },
            ],
            tipDir: { x: 0, y: 1 },
          }];
        }
      }
      if (t.y >= calloutRect.y + 8 && t.y <= calloutRect.y + calloutRect.h - 8) {
        return [{
          points: [{ x: exitX, y: t.y }, { x: t.x, y: t.y }],
          tipDir: { x: exitRight ? 1 : -1, y: 0 },
        }];
      }
      return [{
        points: [
          { x: exitX, y: cy },
          { x: t.x, y: cy },
          { x: t.x, y: t.y },
        ],
        tipDir: { x: 0, y: t.y >= cy ? 1 : -1 },
      }];
    }
  }

  // Multi-target forked orthogonal bus routing
  if (exitBottom || exitTop) {
    const exitY = exitBottom ? calloutRect.y + calloutRect.h : calloutRect.y;
    const nearestTargetY = exitBottom
      ? Math.min(...targets.map((t) => t.y))
      : Math.max(...targets.map((t) => t.y));
    const spanY = Math.abs(nearestTargetY - exitY);
    const busY = exitBottom
      ? (spanY >= 20
          ? Math.max(exitY + 8, Math.min(nearestTargetY - 12, exitY + (nearestTargetY - exitY) * 0.45))
          : exitY + (nearestTargetY - exitY) * 0.35)
      : (spanY >= 20
          ? Math.min(exitY - 8, Math.max(nearestTargetY + 12, exitY + (nearestTargetY - exitY) * 0.45))
          : exitY + (nearestTargetY - exitY) * 0.35);

    return targets.map((t) => ({
      points: [
        { x: cx, y: exitY },
        { x: cx, y: busY },
        { x: t.x, y: busY },
        { x: t.x, y: t.y },
      ],
      tipDir: { x: 0, y: t.y >= busY ? 1 : -1 },
    }));
  } else {
    const exitX = exitRight ? calloutRect.x + calloutRect.w : calloutRect.x;
    if (preferTop) {
      const minTargetY = Math.min(...targets.map((t) => t.y));
      const busY = Math.min(cy, minTargetY - 14);
      if (busY >= 6) {
        if (busY >= calloutRect.y + 6 && busY <= calloutRect.y + calloutRect.h - 6) {
          return targets.map((t) => ({
            points: [
              { x: exitX, y: busY },
              { x: t.x, y: busY },
              { x: t.x, y: t.y },
            ],
            tipDir: { x: 0, y: 1 },
          }));
        }
        if (busY < calloutRect.y + 6) {
          return targets.map((t) => ({
            points: [
              { x: cx, y: calloutRect.y },
              { x: cx, y: busY },
              { x: t.x, y: busY },
              { x: t.x, y: t.y },
            ],
            tipDir: { x: 0, y: 1 },
          }));
        }
      }
    }
    const nearestTargetX = exitRight
      ? Math.min(...targets.map((t) => t.x))
      : Math.max(...targets.map((t) => t.x));
    const busX = exitRight
      ? Math.max(exitX + 8, Math.min(nearestTargetX - 12, exitX + (nearestTargetX - exitX) * 0.45))
      : Math.min(exitX - 8, Math.max(nearestTargetX + 12, exitX + (nearestTargetX - exitX) * 0.45));

    return targets.map((t) => ({
      points: [
        { x: exitX, y: cy },
        { x: busX, y: cy },
        { x: busX, y: t.y },
        { x: t.x, y: t.y },
      ],
      tipDir: { x: t.x >= busX ? 1 : -1, y: 0 },
    }));
  }
}

/**
 * Renders routed orthogonal leader paths as an overlay SVG string with crisp black arrowheads.
 */
export function buildOrthogonalLeadersSvg(
  paths: ReadonlyArray<OrthogonalLeaderPath>,
  width: number,
  height: number,
  opts?: { stroke?: string; strokeWidth?: number; arrowSize?: number },
): string {
  if (paths.length === 0) return '';
  const stroke = opts?.stroke || '#111827';
  const sw = opts?.strokeWidth ?? 1.4;
  const ah = opts?.arrowSize ?? 7;

  const elements: string[] = [];
  for (const p of paths) {
    if (p.points.length < 2) continue;
    const last = p.points[p.points.length - 1];
    // Pull polyline end back slightly so the crisp arrowhead tip lands cleanly at `last`
    const pts = p.points.map((pt, idx) => {
      if (idx === p.points.length - 1) {
        return `${(pt.x - p.tipDir.x * (ah * 0.65)).toFixed(1)},${(pt.y - p.tipDir.y * (ah * 0.65)).toFixed(1)}`;
      }
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    });
    elements.push(
      `<polyline points="${pts.join(' ')}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="square" stroke-linejoin="miter"/>`,
    );
    // Crisp triangular arrowhead
    const px = -p.tipDir.y;
    const py = p.tipDir.x;
    const baseX = last.x - p.tipDir.x * ah;
    const baseY = last.y - p.tipDir.y * ah;
    const wing = ah * 0.44;
    const p1 = `${last.x.toFixed(1)},${last.y.toFixed(1)}`;
    const p2 = `${(baseX + px * wing).toFixed(1)},${(baseY + py * wing).toFixed(1)}`;
    const p3 = `${(baseX - px * wing).toFixed(1)},${(baseY - py * wing).toFixed(1)}`;
    elements.push(`<polygon points="${p1} ${p2} ${p3}" fill="${stroke}"/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" class="pointer-events-none" aria-hidden="true">${elements.join('')}</svg>`;
}

/**
 * Draws routed orthogonal leader paths directly onto a 2D Canvas (PDF export).
 */
export function drawOrthogonalLeadersCanvas(
  ctx: CanvasRenderingContext2D,
  paths: ReadonlyArray<OrthogonalLeaderPath>,
  opts?: { stroke?: string; strokeWidth?: number; arrowSize?: number },
): void {
  if (paths.length === 0) return;
  const stroke = opts?.stroke || '#111827';
  const sw = opts?.strokeWidth ?? 1.6;
  const ah = opts?.arrowSize ?? 9;

  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.fillStyle = stroke;
  ctx.lineWidth = sw;
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  for (const p of paths) {
    if (p.points.length < 2) continue;
    const last = p.points[p.points.length - 1];
    ctx.beginPath();
    ctx.moveTo(p.points[0].x, p.points[0].y);
    for (let i = 1; i < p.points.length - 1; i++) {
      ctx.lineTo(p.points[i].x, p.points[i].y);
    }
    ctx.lineTo(last.x - p.tipDir.x * (ah * 0.65), last.y - p.tipDir.y * (ah * 0.65));
    ctx.stroke();

    const px = -p.tipDir.y;
    const py = p.tipDir.x;
    const baseX = last.x - p.tipDir.x * ah;
    const baseY = last.y - p.tipDir.y * ah;
    const wing = ah * 0.44;
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(baseX + px * wing, baseY + py * wing);
    ctx.lineTo(baseX - px * wing, baseY - py * wing);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Quantized structural signature of a subassembly under an optional mirror reflection
 * (`mirrorAxis: null | 'x' | 'z'`) and 90° Y-rotations (`rot90: 0..3`).
 */
function buildCenteredSignature(
  parts: ReadonlyArray<ChiralPartLike>,
  mirrorAxis: null | 'x' | 'z',
  rot90: 0 | 1 | 2 | 3,
): string {
  if (parts.length === 0) return '';
  let cx = 0;
  let cy = 0;
  let cz = 0;
  for (const p of parts) {
    cx += p.pos[0];
    cy += p.pos[1];
    cz += p.pos[2];
  }
  cx /= parts.length;
  cy /= parts.length;
  cz /= parts.length;

  const cos = rot90 === 0 ? 1 : rot90 === 1 ? 0 : rot90 === 2 ? -1 : 0;
  const sin = rot90 === 0 ? 0 : rot90 === 1 ? 1 : rot90 === 2 ? 0 : -1;

  const tokens = parts.map((p) => {
    let x = p.pos[0] - cx;
    const y = p.pos[1] - cy;
    let z = p.pos[2] - cz;
    if (mirrorAxis === 'x') x = -x;
    else if (mirrorAxis === 'z') z = -z;
    const rx = x * cos - z * sin;
    const rz = x * sin + z * cos;
    const qx = Math.round(rx / 4);
    const qy = Math.round(y / 4);
    const qz = Math.round(rz / 4);
    return `${p.partId}:${p.colorId}:${qx},${qy},${qz}`;
  });
  tokens.sort();
  return tokens.join('|');
}

/**
 * Detects pairs of chiral (mirror-symmetric, non-rotationally-identical) subassemblies
 * so they can be paired side-by-side in a single step sharing a consolidated `2×` PLI
 * (matching 75192 p. 459 Step 1375).
 */
export function detectMirroredSubassemblyPairs(
  candidates: ReadonlyArray<ChiralSubassemblyCandidate>,
): MirroredSubassemblyPair[] {
  const pairs: MirroredSubassemblyPair[] = [];
  const used = new Set<string>();

  for (let i = 0; i < candidates.length; i++) {
    const a = candidates[i];
    if (used.has(a.id) || a.parts.length < 2) continue;

    // Precompute A's rigid rotational signatures (if B matches any of these, it's identical, not chiral)
    const aRotSigs = new Set<string>([
      buildCenteredSignature(a.parts, null, 0),
      buildCenteredSignature(a.parts, null, 1),
      buildCenteredSignature(a.parts, null, 2),
      buildCenteredSignature(a.parts, null, 3),
    ]);
    const aMirrorXSigs = new Set<string>([
      buildCenteredSignature(a.parts, 'x', 0),
      buildCenteredSignature(a.parts, 'x', 1),
      buildCenteredSignature(a.parts, 'x', 2),
      buildCenteredSignature(a.parts, 'x', 3),
    ]);
    const aMirrorZSigs = new Set<string>([
      buildCenteredSignature(a.parts, 'z', 0),
      buildCenteredSignature(a.parts, 'z', 1),
      buildCenteredSignature(a.parts, 'z', 2),
      buildCenteredSignature(a.parts, 'z', 3),
    ]);

    for (let j = i + 1; j < candidates.length; j++) {
      const b = candidates[j];
      if (used.has(b.id) || b.parts.length !== a.parts.length) continue;

      const bSig0 = buildCenteredSignature(b.parts, null, 0);
      if (aRotSigs.has(bSig0)) continue; // Rigidly identical (handled by `2×` repeat), not chiral

      if (aMirrorXSigs.has(bSig0)) {
        used.add(a.id);
        used.add(b.id);
        pairs.push({ leftId: a.id, rightId: b.id, mirrorAxis: 'x' });
        break;
      }
      if (aMirrorZSigs.has(bSig0)) {
        used.add(a.id);
        used.add(b.id);
        pairs.push({ leftId: a.id, rightId: b.id, mirrorAxis: 'z' });
        break;
      }
    }
  }

  return pairs;
}

/**
 * Returns true when a standalone submodel/subassembly sequence should show a soft-opacity
 * ghost preview card of the finished subassembly above the PLI (matching 31172 p. 99).
 */
export function shouldShowGhostSubmodelPreview(stepCount: number, isSubmodelSequence: boolean): boolean {
  return isSubmodelSequence && stepCount >= 2;
}

/**
 * Builds a subtle radiant white starburst SVG to sit behind a newly attached subassembly
 * (matching 31172 p. 30 & p. 103).
 */
let starburstGradCounter = 0;

export function buildAttachmentStarburstSvg(
  sizePx = 160,
  opts?: { color?: string; rays?: number },
): string {
  const s = Math.max(48, Math.round(sizePx));
  const c = s / 2;
  const rays = opts?.rays ?? 14;
  const color = opts?.color || '#ffffff';
  const rInner = s * 0.14;
  const rOuter = s * 0.49;

  const polygons: string[] = [];
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = ((i + 0.46) / rays) * Math.PI * 2;
    const am = (a0 + a1) / 2;
    const x0 = c + Math.cos(a0) * rInner;
    const y0 = c + Math.sin(a0) * rInner;
    const x1 = c + Math.cos(a1) * rInner;
    const y1 = c + Math.sin(a1) * rInner;
    const x2 = c + Math.cos(am) * rOuter;
    const y2 = c + Math.sin(am) * rOuter;
    polygons.push(
      `<polygon points="${x0.toFixed(1)},${y0.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}" fill="${color}" fill-opacity="0.52"/>`,
    );
  }
  const gradId = `sbGrad_${++starburstGradCounter}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" class="w-full h-full pointer-events-none" aria-hidden="true"><defs><radialGradient id="${gradId}" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${color}" stop-opacity="0.72"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></radialGradient></defs><circle cx="${c}" cy="${c}" r="${rOuter.toFixed(1)}" fill="url(#${gradId})"/>${polygons.join('')}</svg>`;
}

export interface AttachmentStarburstBox3D {
  min: [number, number, number];
  max: [number, number, number];
}

export interface AttachmentStarburstPlacementInput {
  containerW: number;
  containerH: number;
  snapW?: number;
  snapH?: number;
  mvp?: ArrayLike<number> | null;
  newPartBoxes?: AttachmentStarburstBox3D[] | null;
}

export interface AttachmentStarburstPlacement {
  cx: number;
  cy: number;
  radius: number;
  anchoredToSubmodel: boolean;
}

/**
 * Computes the screen-space center and radius for an attachment starburst so it
 * radiates specifically around the newly added submodel's projected 2D footprint
 * (matching official LEGO manual callout/attachment bursts).
 */
export function computeAttachmentStarburstPlacement(
  input: AttachmentStarburstPlacementInput,
): AttachmentStarburstPlacement {
  const containerW = Math.max(1, input.containerW || 1);
  const containerH = Math.max(1, input.containerH || 1);
  const minDim = Math.min(containerW, containerH);
  const fallback: AttachmentStarburstPlacement = {
    cx: containerW / 2,
    cy: containerH / 2,
    radius: Math.max(24, minDim * 0.32),
    anchoredToSubmodel: false,
  };

  const mvp = input.mvp;
  const boxes = input.newPartBoxes;
  if (!mvp || mvp.length < 16 || !boxes || boxes.length === 0) {
    return fallback;
  }

  const safeSnapW = input.snapW && input.snapW > 0 ? input.snapW : containerW;
  const safeSnapH = input.snapH && input.snapH > 0 ? input.snapH : containerH;
  const containScale = Math.min(containerW / safeSnapW, containerH / safeSnapH);
  const drawW = safeSnapW * containScale;
  const drawH = safeSnapH * containScale;
  const drawX = (containerW - drawW) / 2;
  const drawY = (containerH - drawH) / 2;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const box of boxes) {
    if (!box?.min || !box?.max) continue;
    const xs = [box.min[0], box.max[0]];
    const ys = [box.min[1], box.max[1]];
    const zs = [box.min[2], box.max[2]];
    for (let ix = 0; ix < 2; ix++) {
      for (let iy = 0; iy < 2; iy++) {
        for (let iz = 0; iz < 2; iz++) {
          const px = xs[ix];
          const py = ys[iy];
          const pz = zs[iz];
          const w = mvp[3] * px + mvp[7] * py + mvp[11] * pz + mvp[15] || 1;
          const ndcX = (mvp[0] * px + mvp[4] * py + mvp[8] * pz + mvp[12]) / w;
          const ndcY = (mvp[1] * px + mvp[5] * py + mvp[9] * pz + mvp[13]) / w;
          if (!Number.isFinite(ndcX) || !Number.isFinite(ndcY)) continue;
          const sx = drawX + (ndcX * 0.5 + 0.5) * drawW;
          const sy = drawY + (0.5 - ndcY * 0.5) * drawH;
          if (sx < minX) minX = sx;
          if (sx > maxX) maxX = sx;
          if (sy < minY) minY = sy;
          if (sy > maxY) maxY = sy;
        }
      }
    }
  }

  if (!Number.isFinite(minX) || !Number.isFinite(maxX) || !Number.isFinite(minY) || !Number.isFinite(maxY)) {
    return fallback;
  }

  const cx = Math.max(0, Math.min(containerW, (minX + maxX) / 2));
  const cy = Math.max(0, Math.min(containerH, (minY + maxY) / 2));
  const spanW = Math.max(0, maxX - minX);
  const spanH = Math.max(0, maxY - minY);
  const diag = Math.hypot(spanW, spanH);
  const minRadius = Math.max(24, minDim * 0.14);
  const maxRadius = Math.max(minRadius, minDim * 0.42);
  const rawRadius = Math.max(diag * 0.72, Math.max(spanW, spanH) * 0.92);
  const radius = Math.max(minRadius, Math.min(maxRadius, rawRadius));

  return {
    cx,
    cy,
    radius,
    anchoredToSubmodel: true,
  };
}

/**
 * Draws a subtle radiant white starburst onto a 2D Canvas (PDF export).
 */
export function drawAttachmentStarburstCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  opts?: { color?: string; rays?: number },
): void {
  const rays = opts?.rays ?? 14;
  const color = opts?.color || '#ffffff';
  const rInner = radius * 0.22;

  ctx.save();
  const grad = ctx.createRadialGradient(cx, cy, rInner * 0.5, cx, cy, radius);
  grad.addColorStop(0, 'rgba(255,255,255,0.68)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.globalAlpha = 0.45;
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = ((i + 0.44) / rays) * Math.PI * 2;
    const am = (a0 + a1) / 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a0) * rInner, cy + Math.sin(a0) * rInner);
    ctx.lineTo(cx + Math.cos(am) * radius, cy + Math.sin(am) * radius);
    ctx.lineTo(cx + Math.cos(a1) * rInner, cy + Math.sin(a1) * rInner);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Builds an official-style curved segmented yellow motion arrow SVG (matching 31172 p. 104
 * and 75192 p. 107 Step 223) for hinge folding / play-feature rotation cues.
 */
export function buildCurvedMotionArrowSvg(
  sizePx = 44,
  direction: 'cw' | 'ccw' = 'cw',
  opts?: { fill?: string; stroke?: string },
): string {
  const s = Math.max(24, Math.round(sizePx));
  const fill = opts?.fill || '#facc15';
  const stroke = opts?.stroke || '#1e293b';
  const flip = direction === 'ccw' ? ' transform="translate(44,0) scale(-1,1)"' : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 44 44" class="pointer-events-none" aria-hidden="true"><g${flip}><path d="M8 29 A16 16 0 0 1 28 11 L28 6 L38 14.5 L28 23 L28 18 A9 9 0 0 0 15 29 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/><line x1="12.5" y1="22.5" x2="17" y2="25" stroke="${stroke}" stroke-width="1.2"/><line x1="17.5" y1="16.5" x2="20.5" y2="20.5" stroke="${stroke}" stroke-width="1.2"/></g></svg>`;
}

/**
 * Draws a curved segmented yellow motion arrow onto a 2D Canvas (PDF export).
 */
export function drawCurvedMotionArrowCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  direction: 'cw' | 'ccw' = 'cw',
  opts?: { fill?: string; stroke?: string },
): void {
  const fill = opts?.fill || '#facc15';
  const stroke = opts?.stroke || '#1e293b';
  const sign = direction === 'ccw' ? -1 : 1;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sign, 1);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(1.2, radius * 0.08);
  ctx.lineJoin = 'round';

  const rOuter = radius;
  const rInner = radius * 0.56;
  const startA = Math.PI * 0.92;
  const endA = -Math.PI * 0.25;

  ctx.beginPath();
  ctx.arc(0, 0, rOuter, startA, endA, false);
  const tipX = Math.cos(endA + 0.34) * (rOuter * 0.84);
  const tipY = Math.sin(endA + 0.34) * (rOuter * 0.84);
  const outerWingX = Math.cos(endA) * (rOuter * 1.24);
  const outerWingY = Math.sin(endA) * (rOuter * 1.24);
  const innerWingX = Math.cos(endA) * (rInner * 0.72);
  const innerWingY = Math.sin(endA) * (rInner * 0.72);
  ctx.lineTo(outerWingX, outerWingY);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(innerWingX, innerWingY);
  ctx.arc(0, 0, rInner, endA, startA, true);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Detects whether a subassembly or part's 3×3 rotation matrix represents a non-orthogonal
 * articulated hinge angle (`15°..165°` from canonical grid axes), warranting an optional
 * fold-into-place articulation cue.
 */
export function detectNonOrthogonalArticulationAngle(rotMat3x3: ReadonlyArray<number>): number | null {
  if (!rotMat3x3 || rotMat3x3.length < 9) return null;
  // Check the local Y-axis (up) and local X-axis against canonical axes
  const axes = [
    [rotMat3x3[0], rotMat3x3[3], rotMat3x3[6]],
    [rotMat3x3[1], rotMat3x3[4], rotMat3x3[7]],
    [rotMat3x3[2], rotMat3x3[5], rotMat3x3[8]],
  ];
  let bestTiltDeg = 0;
  for (const ax of axes) {
    const len = Math.hypot(ax[0], ax[1], ax[2]);
    if (len < 1e-4) continue;
    const maxCard = Math.max(Math.abs(ax[0]), Math.abs(ax[1]), Math.abs(ax[2])) / len;
    const angleDeg = (Math.acos(Math.max(-1, Math.min(1, maxCard))) * 180) / Math.PI;
    if (angleDeg > bestTiltDeg) bestTiltDeg = angleDeg;
  }
  if (bestTiltDeg >= 14 && bestTiltDeg <= 76) {
    return Math.round(bestTiltDeg);
  }
  return null;
}

export interface VerticalStackPartInput {
  id: string;
  box: {
    min: [number, number, number];
    max: [number, number, number];
    center: [number, number, number];
  };
}

export interface VerticalStackColumnPlan {
  /** Ordered part IDs from bottom-most layer to top-most layer. */
  orderedPartIds: string[];
  /** Suggested vertical explosion spacing between layers in LDU. */
  layerGapLdu: number;
}

/**
 * Pure geometric detector for General Vertical Exploded-Stack Callouts (matching 31172 p. 60 Step 55):
 * returns a bottom-to-top stack plan whenever 2–4 pieces form a single stud-aligned vertical column
 * with minimal horizontal offset (`<= 10` LDU) and non-overlapping vertical strata.
 */
export function detectVerticalStackColumn(
  parts: ReadonlyArray<VerticalStackPartInput>,
): VerticalStackColumnPlan | null {
  if (parts.length < 2 || parts.length > 4) return null;

  // Sort bottom-to-top (in LDraw Y-down or canonical Y-up, we sort by ascending center Y
  // and check strictly monotonic non-overlapping vertical layers)
  const sorted = [...parts].sort((a, b) => a.box.center[1] - b.box.center[1]);
  const refX = sorted[0].box.center[0];
  const refZ = sorted[0].box.center[2];

  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i];
    if (Math.hypot(p.box.center[0] - refX, p.box.center[2] - refZ) > 10) {
      return null;
    }
    if (i > 0) {
      const prev = sorted[i - 1];
      const yGap = p.box.center[1] - prev.box.center[1];
      if (yGap < 6) return null; // Side-by-side at same height, not a vertical stack
    }
  }

  return {
    orderedPartIds: sorted.map((p) => p.id),
    layerGapLdu: 22,
  };
}

/**
 * Builds the calm 2025 LEGO Celebration page background SVG (radial white starburst rays
 * + 5 crisp hollow outline stars, matching 31172 p. 105).
 */
export function buildCalmCelebrationSvg(
  width: number,
  height: number,
  opts?: { rayColor?: string; starStroke?: string },
): string {
  const w = Math.max(100, Math.round(width));
  const h = Math.max(100, Math.round(height));
  const cx = w / 2;
  const cy = h * 0.48;
  const rMax = Math.hypot(w, h) * 0.62;
  const rayColor = opts?.rayColor || '#ffffff';
  const starStroke = opts?.starStroke || '#3b82f6';

  const rays = 16;
  const polys: string[] = [];
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = ((i + 0.44) / rays) * Math.PI * 2;
    const x1 = cx + Math.cos(a0) * rMax;
    const y1 = cy + Math.sin(a0) * rMax;
    const x2 = cx + Math.cos(a1) * rMax;
    const y2 = cy + Math.sin(a1) * rMax;
    polys.push(
      `<polygon points="${cx.toFixed(1)},${cy.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" fill="${rayColor}" fill-opacity="0.34"/>`,
    );
  }

  // 5 balanced hollow 5-point outline stars framing the hero model
  const starSpecs: Array<[number, number, number]> = [
    [0.24, 0.14, 0.032],
    [0.21, 0.27, 0.024],
    [0.78, 0.17, 0.03],
    [0.86, 0.42, 0.025],
    [0.16, 0.8, 0.028],
  ];
  const minDim = Math.min(w, h);
  const stars = starSpecs.map(([nx, ny, nr]) => {
    const sx = w * nx;
    const sy = h * ny;
    const rOut = Math.max(10, minDim * nr);
    const rIn = rOut * 0.42;
    const pts: string[] = [];
    for (let k = 0; k < 10; k++) {
      const ang = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? rOut : rIn;
      pts.push(`${(sx + Math.cos(ang) * r).toFixed(1)},${(sy + Math.sin(ang) * r).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(' ')}" fill="none" stroke="${starStroke}" stroke-width="1.6" stroke-linejoin="round" opacity="0.72"/>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" class="pointer-events-none" aria-hidden="true">${polys.join('')}${stars.join('')}</svg>`;
}

/**
 * Draws the calm 2025 LEGO Celebration background (radial starburst + hollow outline stars)
 * directly onto a 2D Canvas (PDF export).
 */
export function drawCalmCelebrationCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts?: { rayColor?: string; starStroke?: string },
): void {
  const cx = w / 2;
  const cy = h * 0.48;
  const rMax = Math.hypot(w, h) * 0.62;
  const rayColor = opts?.rayColor || '#ffffff';
  const starStroke = opts?.starStroke || '#3b82f6';

  ctx.save();
  ctx.fillStyle = rayColor;
  ctx.globalAlpha = 0.34;
  const rays = 16;
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = ((i + 0.44) / rays) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a0) * rMax, cy + Math.sin(a0) * rMax);
    ctx.lineTo(cx + Math.cos(a1) * rMax, cy + Math.sin(a1) * rMax);
    ctx.closePath();
    ctx.fill();
  }

  const starSpecs: Array<[number, number, number]> = [
    [0.24, 0.14, 0.032],
    [0.21, 0.27, 0.024],
    [0.78, 0.17, 0.03],
    [0.86, 0.42, 0.025],
    [0.16, 0.8, 0.028],
  ];
  const minDim = Math.min(w, h);
  ctx.strokeStyle = starStroke;
  ctx.lineWidth = Math.max(1.5, minDim * 0.0028);
  ctx.lineJoin = 'round';
  ctx.globalAlpha = 0.72;
  for (const [nx, ny, nr] of starSpecs) {
    const sx = w * nx;
    const sy = h * ny;
    const rOut = Math.max(10, minDim * nr);
    const rIn = rOut * 0.42;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const ang = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? rOut : rIn;
      const px = sx + Math.cos(ang) * r;
      const py = sy + Math.sin(ang) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

export interface PliColorSample {
  colorId: number;
  hex: string;
  name?: string;
}

/**
 * Detects pairs of distinct LDraw colors in the same step's PLI that are perceptually
 * close (e.g. Black vs Dark Bluish Gray vs Dark Brown, redmean distance < 38), returning
 * the set of `colorId`s that should display a high-contrast color-differentiation swatch pill.
 */
export function detectConfusablePliColors(
  samples: ReadonlyArray<PliColorSample>,
  threshold = 48,
): Set<number> {
  const unique = new Map<number, [number, number, number]>();
  for (const s of samples) {
    if (unique.has(s.colorId)) continue;
    const h = (s.hex || '#888888').replace('#', '').trim();
    const full = h.length === 3 ? `${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}` : h.padEnd(6, '0').slice(0, 6);
    unique.set(s.colorId, [
      parseInt(full.slice(0, 2), 16) || 0,
      parseInt(full.slice(2, 4), 16) || 0,
      parseInt(full.slice(4, 6), 16) || 0,
    ]);
  }
  const entries = Array.from(unique.entries());
  const flagged = new Set<number>();
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const a = entries[i][1];
      const b = entries[j][1];
      const rMean = (a[0] + b[0]) * 0.5;
      const dr = a[0] - b[0];
      const dg = a[1] - b[1];
      const db = a[2] - b[2];
      const dist = Math.sqrt(
        ((2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db) / 9,
      );
      if (dist < threshold) {
        flagged.add(entries[i][0]);
        flagged.add(entries[j][0]);
      }
    }
  }
  return flagged;
}

/**
 * Renders a Technic-style DO / DON'T (`✓` green checkmark vs. `✗` red X) orientation
 * verification badge/card (matching 42083 p. 170 Step 266).
 */
export function buildOrientationCheckSvg(
  widthPx = 144,
  heightPx = 56,
  opts?: { bg?: string; border?: string },
): string {
  const w = Math.max(96, Math.round(widthPx));
  const h = Math.max(40, Math.round(heightPx));
  const bg = opts?.bg || '#ffffff';
  const border = opts?.border || '#475569';
  const mid = w / 2;
  const cy = h / 2;
  const r = Math.min(13, h * 0.28);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-label="Orientation check: correct versus incorrect">` +
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="6" fill="${bg}" stroke="${border}" stroke-width="1.3"/>` +
    `<line x1="${mid}" y1="6" x2="${mid}" y2="${h - 6}" stroke="${border}" stroke-width="1" stroke-dasharray="3 2" opacity="0.55"/>` +
    `<circle cx="${mid * 0.5}" cy="${cy}" r="${r}" fill="#16a34a"/>` +
    `<polyline points="${(mid * 0.5 - r * 0.45).toFixed(1)},${cy.toFixed(1)} ${(mid * 0.5 - r * 0.1).toFixed(1)},${(cy + r * 0.42).toFixed(1)} ${(mid * 0.5 + r * 0.52).toFixed(1)},${(cy - r * 0.42).toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="${mid * 1.5}" cy="${cy}" r="${r}" fill="#dc2626"/>` +
    `<line x1="${(mid * 1.5 - r * 0.42).toFixed(1)}" y1="${(cy - r * 0.42).toFixed(1)}" x2="${(mid * 1.5 + r * 0.42).toFixed(1)}" y2="${(cy + r * 0.42).toFixed(1)}" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>` +
    `<line x1="${(mid * 1.5 + r * 0.42).toFixed(1)}" y1="${(cy - r * 0.42).toFixed(1)}" x2="${(mid * 1.5 - r * 0.42).toFixed(1)}" y2="${(cy + r * 0.42).toFixed(1)}" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>` +
    `</svg>`;
}

export function drawOrientationCheckCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w = 144,
  h = 56,
  opts?: { bg?: string; border?: string },
): void {
  const bg = opts?.bg || '#ffffff';
  const border = opts?.border || '#475569';
  const mid = x + w / 2;
  const cy = y + h / 2;
  const r = Math.min(13, h * 0.28);
  ctx.save();
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.setLineDash([3, 2]);
  ctx.moveTo(mid, y + 6);
  ctx.lineTo(mid, y + h - 6);
  ctx.stroke();
  ctx.setLineDash([]);

  // Green checkmark
  const lx = x + w * 0.25;
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.arc(lx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(lx - r * 0.45, cy);
  ctx.lineTo(lx - r * 0.1, cy + r * 0.42);
  ctx.lineTo(lx + r * 0.52, cy - r * 0.42);
  ctx.stroke();

  // Red X
  const rx = x + w * 0.75;
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(rx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(rx - r * 0.42, cy - r * 0.42);
  ctx.lineTo(rx + r * 0.42, cy + r * 0.42);
  ctx.moveTo(rx + r * 0.42, cy - r * 0.42);
  ctx.lineTo(rx - r * 0.42, cy + r * 0.42);
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders a crisp red circular target highlight ring (`○`) for pinpointing exact
 * attachment holes/studs on dense Technic or modular assemblies (matching 42083 p. 247, 278).
 */
export function buildTargetRingSvg(
  diameterPx = 34,
  opts?: { stroke?: string; strokeWidth?: number },
): string {
  const d = Math.max(16, Math.round(diameterPx));
  const sw = opts?.strokeWidth ?? 2.2;
  const stroke = opts?.stroke || '#dc2626';
  const r = d / 2 - sw;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${d}" height="${d}" viewBox="0 0 ${d} ${d}" aria-hidden="true">` +
    `<circle cx="${d / 2}" cy="${d / 2}" r="${r.toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="${(sw + 1.4).toFixed(1)}" opacity="0.8"/>` +
    `<circle cx="${d / 2}" cy="${d / 2}" r="${r.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${sw.toFixed(1)}"/>` +
    `</svg>`;
}

export function drawTargetRingCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius = 16,
  opts?: { stroke?: string; strokeWidth?: number },
): void {
  const sw = opts?.strokeWidth ?? 2.2;
  const stroke = opts?.stroke || '#dc2626';
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = sw + 1.4;
  ctx.stroke();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = sw;
  ctx.stroke();
  ctx.restore();
}

export type RotationIconAxis = 'yaw180' | 'flipVertical' | 'roll90';

/**
 * Renders distinct official-style 3-axis rotation cue icons:
 * - `'yaw180'`: horizontal turntable 180° spin (matching 42083 p. 74, 92176 p. 61)
 * - `'flipVertical'`: vertical upside-down flip (matching 10278 p. 214–215, 75895 p. 45)
 * - `'roll90'`: 90° quarter-turn tilt
 */
export function build3AxisRotationIconSvg(
  axis: RotationIconAxis,
  sizePx = 32,
  opts?: { bg?: string; stroke?: string; border?: string },
): string {
  const s = Math.max(20, Math.round(sizePx));
  const bg = opts?.bg || '#ffffff';
  const stroke = opts?.stroke || '#0f172a';
  const border = opts?.border || '#64748b';
  let glyph = '';
  if (axis === 'flipVertical') {
    glyph = `<path d="M10 13 C10 7, 22 7, 22 13" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>` +
      `<polygon points="22,15 19,11 25,11" fill="${stroke}"/>` +
      `<path d="M22 19 C22 25, 10 25, 10 19" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>` +
      `<polygon points="10,17 7,21 13,21" fill="${stroke}"/>`;
  } else if (axis === 'roll90') {
    glyph = `<path d="M9 19 A8 8 0 0 1 22 11" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>` +
      `<polygon points="24,13 22,8 18,12" fill="${stroke}"/>`;
  } else {
    glyph = `<path d="M8 14 A8 6 0 0 1 24 14" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>` +
      `<polygon points="25,15 21,12 24,10" fill="${stroke}"/>` +
      `<path d="M24 18 A8 6 0 0 1 8 18" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>` +
      `<polygon points="7,17 11,20 8,22" fill="${stroke}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 32 32" aria-label="Rotate model (${axis})">` +
    `<rect x="1.2" y="1.2" width="29.6" height="29.6" rx="6" fill="${bg}" stroke="${border}" stroke-width="1.4"/>` +
    glyph +
    `</svg>`;
}

/**
 * Renders an official-style peeled-corner numbered sticker badge (matching Speed Champions #75895 p. 45).
 */
export function buildStickerBadgeSvg(
  stickerNumber: number | string,
  sizePx = 30,
  opts?: { transparent?: boolean },
): string {
  const s = Math.max(20, Math.round(sizePx));
  const label = String(stickerNumber);
  const dash = opts?.transparent ? ' stroke-dasharray="2.5 2"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 32 32" aria-label="Apply sticker ${label}">` +
    `<path d="M10 3 H27 A2 2 0 0 1 29 5 V27 A2 2 0 0 1 27 29 H5 A2 2 0 0 1 3 27 V10 Z" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"${dash}/>` +
    `<path d="M3 10 Q10 10 10 3 Z" fill="#0f172a"/>` +
    `<text x="17" y="19" text-anchor="middle" dominant-baseline="central" fill="#0f172a" font-size="13" font-weight="800" font-family="system-ui,sans-serif">${label}</text>` +
    `</svg>`;
}

/**
 * Renders the chunky blue alternate-build swap arrow (matching Bonsai Tree #10281 p. 76).
 */
export function buildSwapArrowSvg(
  widthPx = 46,
  heightPx = 24,
  opts?: { color?: string },
): string {
  const w = Math.max(28, Math.round(widthPx));
  const h = Math.max(16, Math.round(heightPx));
  const col = opts?.color || '#1d4ed8';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 46 24" aria-label="Swap alternate configuration">` +
    `<rect x="2" y="8" width="4" height="8" rx="1" fill="${col}" stroke="#0f172a" stroke-width="1.2"/>` +
    `<rect x="9" y="8" width="5" height="8" rx="1" fill="${col}" stroke="#0f172a" stroke-width="1.2"/>` +
    `<path d="M17 8 H31 V3 L44 12 L31 21 V16 H17 Z" fill="${col}" stroke="#0f172a" stroke-width="1.2" stroke-linejoin="round"/>` +
    `</svg>`;
}

export interface UndersideTechnicPlatePartInput {
  id: string;
  /** LDraw / catalog part ID (e.g. '32001', '3709b', '3738'). */
  p: string;
  /** LDraw color code. */
  c: number;
  /** Optional 3x3 row-major rotation matrix in Y-up WebGL world space. */
  m?: readonly number[];
  /** Optional resolved catalog/part display name. */
  name?: string;
  /** Optional resolved catalog shape tag (e.g. 'technic_plate'). */
  shape?: string;
}

export interface UndersideTechnicPlateCalloutPart {
  id: string;
  p: string;
  c: number;
  x: number;
  y: number;
  z: number;
  m: [number, number, number, number, number, number, number, number, number];
}

export interface UndersideTechnicPlateCallout {
  kind: 'technic_plate_highlight';
  isSynthetic: true;
  name: string;
  repeatCount: number;
  direction: 'horizontal' | 'vertical';
  asPages: false;
  buildParts: UndersideTechnicPlateCalloutPart[];
  az: number;
  el: number;
  side: 'top';
  /** IDs of the underside-facing Technic plate instances in `step.parts` for leader targeting. */
  targetPartIds: string[];
}

export interface UndersideTechnicPlateCameraInput {
  az: number;
  el: number;
  side?: 'top' | 'bottom';
}

const IDENTITY_MAT3_TUPLE: [number, number, number, number, number, number, number, number, number] = [
  1, 0, 0,
  0, 1, 0,
  0, 0, 1,
];

function computePartWorldUpNormal(m?: readonly number[]): [number, number, number] {
  if (!m || m.length < 9) return [0, 1, 0];
  // Inverse-transpose (cofactor) column 1 transforms local +Y normal accurately under rotations & reflections
  const c00 = m[4] * m[8] - m[5] * m[7];
  const c01 = -(m[3] * m[8] - m[5] * m[6]);
  const c02 = m[3] * m[7] - m[4] * m[6];
  const c11 = m[0] * m[8] - m[2] * m[6];
  const c21 = -(m[0] * m[5] - m[2] * m[3]);
  const det = m[0] * c00 + m[1] * c01 + m[2] * c02;
  const sign = det < 0 ? -1 : 1;
  const rx = c01 * sign;
  const ry = c11 * sign;
  const rz = c21 * sign;
  const len = Math.hypot(rx, ry, rz);
  if (len < 1e-6) return [0, 1, 0];
  return [rx / len, ry / len, rz / len];
}

/**
 * Returns true when a flat part's stud/hole top face (`+Y` local normal) is facing away
 * from the active step camera (e.g. an upright plate placed on a flipped `side: 'bottom'`
 * step, or an upside-down plate placed on a `side: 'top'` step).
 */
export function isPartTopFaceHiddenFromCamera(
  m: readonly number[] | undefined,
  camera: UndersideTechnicPlateCameraInput,
): boolean {
  const el = Number.isFinite(camera.el) ? camera.el : (camera.side === 'bottom' ? -30 : 30);
  const az = Number.isFinite(camera.az) ? camera.az : 35;
  const { forward } = computeCameraBasis(az, el);
  const up = computePartWorldUpNormal(m);
  const dot = up[0] * forward[0] + up[1] * forward[1] + up[2] * forward[2];
  return dot < -0.15;
}

function normalizeTechnicPartKey(partId: string): string {
  return String(partId || '')
    .trim()
    .toLowerCase()
    .replace(/^.*[\\/]/, '')
    .replace(/\.dat$/i, '')
    .replace(/^bl_/, '');
}

/**
 * Automatically builds an inline callout descriptor (using the exact same UI container
 * and orthogonal leader system as an inline submodel) whenever a step attaches one or more
 * flat Technic plates whose top-face through-holes are facing away from the step camera
 * (making them visually indistinguishable from regular plates from the underside).
 *
 * Returns `null` when no underside-facing Technic plates are present in `parts` or when
 * the step already has a real submodel callout.
 */
export function resolveUndersideTechnicPlateCallout(
  parts: ReadonlyArray<UndersideTechnicPlatePartInput> | null | undefined,
  camera: UndersideTechnicPlateCameraInput | null | undefined,
  opts?: { hasExistingCallout?: boolean; defaultDirection?: 'horizontal' | 'vertical' },
): UndersideTechnicPlateCallout | null {
  if (opts?.hasExistingCallout || !parts || parts.length === 0 || !camera) return null;

  const hiddenTechnicParts: UndersideTechnicPlatePartInput[] = [];
  for (const part of parts) {
    if (!part) continue;
    if (!isTechnicPlatePart({ id: part.p, name: part.name, shape: part.shape })) continue;
    if (!isPartTopFaceHiddenFromCamera(part.m, camera)) continue;
    hiddenTechnicParts.push(part);
  }
  if (hiddenTechnicParts.length === 0) return null;

  const groups = new Map<string, UndersideTechnicPlatePartInput[]>();
  for (const part of hiddenTechnicParts) {
    const key = `${normalizeTechnicPartKey(part.p)}:${part.c}`;
    const list = groups.get(key);
    if (list) list.push(part);
    else groups.set(key, [part]);
  }

  const groupEntries = Array.from(groups.values());
  const isSingleSku = groupEntries.length === 1;
  const buildParts: UndersideTechnicPlateCalloutPart[] = groupEntries.map((grp, idx) => {
    const sample = grp[0];
    const zOff = isSingleSku ? 0 : (idx - (groupEntries.length - 1) / 2) * 56;
    return {
      id: `tp_callout_${idx}`,
      p: sample.p,
      c: sample.c,
      x: 0,
      y: 0,
      z: zOff,
      m: [...IDENTITY_MAT3_TUPLE],
    };
  });

  const cleanName = isSingleSku
    ? (String(groupEntries[0][0].name || '').trim() || 'Technic Plate')
    : 'Technic Plates';

  return {
    kind: 'technic_plate_highlight',
    isSynthetic: true,
    name: cleanName,
    repeatCount: isSingleSku ? hiddenTechnicParts.length : 1,
    direction: opts?.defaultDirection === 'vertical' ? 'vertical' : 'horizontal',
    asPages: false,
    buildParts,
    az: PLI_THUMB_AZ,
    el: PLI_TECHNIC_PLATE_THUMB_EL,
    side: 'top',
    targetPartIds: hiddenTechnicParts.map((p) => p.id),
  };
}

export interface InlineCalloutPartLike {
  id: string;
  p: string;
  c: number;
  box: AttachmentStarburstBox3D;
}

export interface InlineCalloutDescriptorLike {
  instancePartIds?: ReadonlyArray<ReadonlyArray<string>> | null;
  targetPartIds?: ReadonlyArray<string> | null;
  buildParts?: ReadonlyArray<{ p: string; c: number }> | null;
  repeatCount?: number | null;
}

export interface InlineCalloutWorldStud {
  base: readonly [number, number, number];
  normal: readonly [number, number, number];
  partId?: string;
}

export interface InlineCalloutStepPartBox {
  partId?: string;
  min: [number, number, number];
  max: [number, number, number];
}

export interface InlineCalloutTargetInstance {
  /** World-space bounding box of this submodel instance (with active offsets applied). */
  box: AttachmentStarburstBox3D;
  /** World-space external studs belonging to this instance's parts (with active offsets applied). */
  studs?: ReadonlyArray<InlineCalloutWorldStud>;
}

function normalizeCalloutSkuKey(partId: string, colorId: number): string {
  const norm = String(partId || '')
    .trim()
    .toLowerCase()
    .replace(/^.*[\\/]/, '')
    .replace(/\.dat$/i, '')
    .replace(/^bl_/, '');
  return `${norm}:${colorId}`;
}

function boxCenter3D(box: AttachmentStarburstBox3D): [number, number, number] {
  return [
    (box.min[0] + box.max[0]) * 0.5,
    (box.min[1] + box.max[1]) * 0.5,
    (box.min[2] + box.max[2]) * 0.5,
  ];
}

function boxesWithinCalloutMargin(
  a: AttachmentStarburstBox3D,
  b: AttachmentStarburstBox3D,
  margin: number,
): boolean {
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
 * Resolves the step's parts into one part group per submodel instance shown in an inline
 * callout box, so repeated submodels (`2×`, `3×`, …) emit one callout arrow per instance
 * even when companion bricks (such as a merged single-part Step 1 base) share the step.
 */
export function resolveInlineCalloutInstanceGroups<T extends InlineCalloutPartLike>(
  stepParts: ReadonlyArray<T>,
  inlineCallout: InlineCalloutDescriptorLike | null | undefined,
): T[][] {
  if (!inlineCallout || stepParts.length === 0) return [];

  const byId = new Map<string, T>();
  for (const part of stepParts) {
    byId.set(part.id, part);
  }

  // 1. Explicit per-instance part IDs recorded during submodel extraction
  if (Array.isArray(inlineCallout.instancePartIds) && inlineCallout.instancePartIds.length > 0) {
    const groups: T[][] = [];
    for (const idGroup of inlineCallout.instancePartIds) {
      if (!Array.isArray(idGroup) || idGroup.length === 0) continue;
      const resolved: T[] = [];
      for (const id of idGroup) {
        const found = byId.get(id);
        if (found) resolved.push(found);
      }
      if (resolved.length > 0) groups.push(resolved);
    }
    if (groups.length > 0) return groups;
  }

  // 2. Explicit single-part target IDs (e.g., synthetic underside Technic plate highlight callouts)
  if (Array.isArray(inlineCallout.targetPartIds) && inlineCallout.targetPartIds.length > 0) {
    const groups: T[][] = [];
    for (const id of inlineCallout.targetPartIds) {
      const found = byId.get(id);
      if (found) groups.push([found]);
    }
    if (groups.length > 0) return groups;
  }

  // 3. Geometric/SKU fallback for legacy saved sessions or manually created callouts
  let candidates: T[] = [...stepParts];
  if (Array.isArray(inlineCallout.buildParts) && inlineCallout.buildParts.length > 0) {
    const buildSkus = new Set(
      inlineCallout.buildParts.map((bp) => normalizeCalloutSkuKey(bp.p, bp.c)),
    );
    const skuMatched = candidates.filter((p) => buildSkus.has(normalizeCalloutSkuKey(p.p, p.c)));
    if (skuMatched.length >= inlineCallout.buildParts.length) {
      candidates = skuMatched;
    }
  }

  const repeatCount = Math.max(1, Math.round(Number(inlineCallout.repeatCount) || 1));
  if (repeatCount <= 1 || candidates.length <= 1) {
    return candidates.length > 0 ? [candidates] : [];
  }

  // First try spatial connected-component clustering (handles cleanly separated repeated submodels)
  const visited = new Array<boolean>(candidates.length).fill(false);
  const components: T[][] = [];
  for (let i = 0; i < candidates.length; i++) {
    if (visited[i]) continue;
    const queue = [i];
    visited[i] = true;
    const comp: T[] = [];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      comp.push(candidates[cur]);
      for (let j = 0; j < candidates.length; j++) {
        if (visited[j]) continue;
        if (boxesWithinCalloutMargin(candidates[cur].box, candidates[j].box, 4.0)) {
          visited[j] = true;
          queue.push(j);
        }
      }
    }
    components.push(comp);
  }
  if (components.length === repeatCount) {
    return components;
  }

  // Balanced farthest-point spatial partitioning when instances touch or split into sub-fragments
  const k = Math.min(repeatCount, candidates.length);
  const centers = candidates.map((p) => boxCenter3D(p.box));
  const seedIndices: number[] = [0];
  while (seedIndices.length < k) {
    let bestIdx = -1;
    let bestMinDistSq = -1;
    for (let i = 0; i < candidates.length; i++) {
      if (seedIndices.includes(i)) continue;
      let minDistSq = Infinity;
      for (const si of seedIndices) {
        const dx = centers[i][0] - centers[si][0];
        const dy = centers[i][1] - centers[si][1];
        const dz = centers[i][2] - centers[si][2];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < minDistSq) minDistSq = d2;
      }
      if (minDistSq > bestMinDistSq) {
        bestMinDistSq = minDistSq;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) break;
    seedIndices.push(bestIdx);
  }

  const maxPerCluster = Math.ceil(candidates.length / seedIndices.length);
  const clusters: T[][] = seedIndices.map((si) => [candidates[si]]);
  const assigned = new Set<number>(seedIndices);
  for (let i = 0; i < candidates.length; i++) {
    if (assigned.has(i)) continue;
    let bestCluster = 0;
    let bestDistSq = Infinity;
    for (let c = 0; c < seedIndices.length; c++) {
      if (clusters[c].length >= maxPerCluster) continue;
      const si = seedIndices[c];
      const dx = centers[i][0] - centers[si][0];
      const dy = centers[i][1] - centers[si][1];
      const dz = centers[i][2] - centers[si][2];
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestCluster = c;
      }
    }
    clusters[bestCluster].push(candidates[i]);
  }
  return clusters.filter((g) => g.length > 0);
}

function parseHexToRgbTuple(hex: string | undefined, fallback: string): [number, number, number] {
  const raw = String(hex || fallback).replace('#', '').trim();
  const valid = /^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(raw) ? raw : fallback.replace('#', '');
  const full = valid.length === 3
    ? `${valid[0]}${valid[0]}${valid[1]}${valid[1]}${valid[2]}${valid[2]}`
    : valid.slice(0, 6);
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function redmeanRgbDistance(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
): number {
  const rMean = (a[0] + b[0]) * 0.5;
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(
    ((2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db) / 9,
  );
}

export interface CalloutLeaderColorInput {
  /** Default leader color (typically `theme.text`, e.g. `#0f172a` on light pages, `#f8fafc` on dark pages). */
  defaultColor?: string;
  /** Page background hex color (e.g. `#dbeafe`, `#ffffff`, `#000000`). */
  pageBgColor?: string;
  /** Preferred high-contrast arrow hex color (typically `state.arrowColor`, default `#dc2626`). */
  preferredArrowColor?: string;
  /** Fallback high-contrast arrow hex color (typically `state.arrowFallbackColor`, default `#16a34a`). */
  fallbackArrowColor?: string;
  /** RGB [0..255] colors of the target submodel pieces (and step/companion pieces). */
  pieceRgbs?: ReadonlyArray<readonly [number, number, number]>;
  /** Optional hex colors of the target submodel pieces (converted automatically alongside `pieceRgbs`). */
  pieceHexColors?: ReadonlyArray<string>;
}

const CALLOUT_ARROW_CONTRAST_THRESHOLD = 75;

/**
 * Selects a callout leader arrow color that contrasts crisply with both the rendered pieces
 * and the manual page background (preventing illegible black-on-black or white-on-white arrows).
 *
 * - Keeps the theme's canonical text ink (`defaultColor`) when it already has high perceptual
 *   contrast against all pieces and the page background.
 * - Otherwise selects the first candidate from the high-contrast arrow palette (`preferredArrowColor`,
 *   `fallbackArrowColor`, royal blue, amber/gold, teal/sky, magenta) that clears contrast against
 *   both the pieces and page background, or maximizes minimum contrast if every hue is present.
 */
export function resolveCalloutLeaderColor(input: CalloutLeaderColorInput): string {
  const defaultHex = input.defaultColor || '#111827';
  const bgHex = input.pageBgColor || '#ffffff';
  const bgRgb = parseHexToRgbTuple(bgHex, '#ffffff');
  const bgLuma = 0.299 * bgRgb[0] + 0.587 * bgRgb[1] + 0.114 * bgRgb[2];
  const isDarkBg = bgLuma < 96;

  const pieceSamples: Array<[number, number, number]> = [];
  if (input.pieceRgbs) {
    for (const rgb of input.pieceRgbs) {
      if (rgb && rgb.length >= 3) pieceSamples.push([rgb[0], rgb[1], rgb[2]]);
    }
  }
  if (input.pieceHexColors) {
    for (const hex of input.pieceHexColors) {
      if (hex) pieceSamples.push(parseHexToRgbTuple(hex, '#888888'));
    }
  }

  if (pieceSamples.length === 0) {
    return defaultHex;
  }

  const scoreCandidate = (hex: string): { minPiece: number; bgDist: number; combined: number } => {
    const rgb = parseHexToRgbTuple(hex, '#111827');
    let minPiece = Infinity;
    for (const p of pieceSamples) {
      const d = redmeanRgbDistance(rgb, p);
      if (d < minPiece) minPiece = d;
    }
    const bgDist = redmeanRgbDistance(rgb, bgRgb);
    return { minPiece, bgDist, combined: Math.min(minPiece, bgDist * 0.92) };
  };

  const defScore = scoreCandidate(defaultHex);
  if (defScore.minPiece >= CALLOUT_ARROW_CONTRAST_THRESHOLD && defScore.bgDist >= CALLOUT_ARROW_CONTRAST_THRESHOLD) {
    return defaultHex;
  }

  const rawCandidates = [
    input.preferredArrowColor || '#dc2626',
    input.fallbackArrowColor || '#16a34a',
    '#2563eb',
    isDarkBg ? '#facc15' : '#d97706',
    isDarkBg ? '#38bdf8' : '#0891b2',
    '#db2777',
    defaultHex,
  ];
  const seen = new Set<string>();
  const candidates: string[] = [];
  for (const hex of rawCandidates) {
    const key = String(hex || '').trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    candidates.push(hex);
  }

  for (const hex of candidates) {
    const sc = scoreCandidate(hex);
    if (sc.minPiece >= CALLOUT_ARROW_CONTRAST_THRESHOLD && sc.bgDist >= CALLOUT_ARROW_CONTRAST_THRESHOLD) {
      return hex;
    }
  }

  let bestHex = candidates[0] || defaultHex;
  let bestCombined = -1;
  for (const hex of candidates) {
    const sc = scoreCandidate(hex);
    if (sc.combined > bestCombined) {
      bestCombined = sc.combined;
      bestHex = hex;
    }
  }
  return bestHex;
}

export interface InlineCalloutLeaderTargetInput {
  /** Rectangle of the step visual canvas container in the shared callout+visual coordinate frame. */
  visualRect: Rect2D;
  /** Optional callout box rectangle in the same coordinate frame to stop arrowheads at each part's facing rim. */
  calloutRect?: Rect2D | null;
  /** Rendered snapshot width in pixels. */
  snapW?: number;
  /** Rendered snapshot height in pixels. */
  snapH?: number;
  /** Column-major 4x4 MVP matrix from the step snapshot or live WebGL camera. */
  mvp?: ArrayLike<number> | null;
  /**
   * Per-instance 3D targets (preferred). Each entry produces one callout arrow ending
   * floating slightly above that instance's stud furthest from the camera.
   */
  targetInstances?: ReadonlyArray<InlineCalloutTargetInstance> | null;
  /** World-space boxes of all parts in the step (used to skip studs covered by another part). */
  stepPartBoxes?: ReadonlyArray<InlineCalloutStepPartBox> | null;
  /** World-space 3D boxes of the target parts when `targetInstances` is not provided. */
  targetBoxes?: ReadonlyArray<AttachmentStarburstBox3D> | null;
  /** Number of fallback targets when 3D projection is unavailable. */
  fallbackCount?: number;
}

function rayIntersectsBoxPositive(
  origin: readonly [number, number, number],
  dir: readonly [number, number, number],
  box: InlineCalloutStepPartBox,
  eps = 0.5,
): boolean {
  let tMin = -Infinity;
  let tMax = Infinity;
  for (let k = 0; k < 3; k++) {
    const o = origin[k];
    const d = dir[k];
    const bMin = box.min[k] + eps;
    const bMax = box.max[k] - eps;
    if (bMin >= bMax) return false;
    if (Math.abs(d) < 1e-7) {
      if (o < bMin || o > bMax) return false;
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
      if (tMin > tMax) return false;
    }
  }
  return tMax > 1.5;
}

function isStudOccludedFromCamera(
  stud: InlineCalloutWorldStud,
  tip: readonly [number, number, number],
  camForward: readonly [number, number, number],
  stepPartBoxes: ReadonlyArray<InlineCalloutStepPartBox> | null | undefined,
): boolean {
  if (!stepPartBoxes || stepPartBoxes.length === 0) return false;
  const origin: [number, number, number] = [
    tip[0] + stud.normal[0] * 1.5,
    tip[1] + stud.normal[1] * 1.5,
    tip[2] + stud.normal[2] * 1.5,
  ];
  for (let i = 0; i < stepPartBoxes.length; i++) {
    const ob = stepPartBoxes[i];
    if (!ob?.min || !ob?.max) continue;
    if (rayIntersectsBoxPositive(origin, camForward, ob, 0.5)) {
      return true;
    }
  }
  return false;
}

function isStudCoveredByStepPart(
  stud: InlineCalloutWorldStud,
  stepPartBoxes: ReadonlyArray<InlineCalloutStepPartBox> | null | undefined,
): boolean {
  if (!stepPartBoxes || stepPartBoxes.length === 0) return false;
  const [bx, by, bz] = stud.base;
  const [nx, ny, nz] = stud.normal;
  const mx = bx + nx * 2.2;
  const my = by + ny * 2.2;
  const mz = bz + nz * 2.2;
  const tx = bx + nx * 4.0;
  const ty = by + ny * 4.0;
  const tz = bz + nz * 4.0;
  for (let i = 0; i < stepPartBoxes.length; i++) {
    const ob = stepPartBoxes[i];
    if (!ob?.min || !ob?.max) continue;
    if (stud.partId && ob.partId && stud.partId === ob.partId) continue;
    const midIn =
      mx >= ob.min[0] + 1.0 && mx <= ob.max[0] - 1.0 &&
      my >= ob.min[1] + 1.0 && my <= ob.max[1] - 1.0 &&
      mz >= ob.min[2] + 1.0 && mz <= ob.max[2] - 1.0;
    if (!midIn) continue;
    const tipIn =
      tx >= ob.min[0] + 0.5 && tx <= ob.max[0] - 0.5 &&
      ty >= ob.min[1] + 0.5 && ty <= ob.max[1] - 0.5 &&
      tz >= ob.min[2] + 0.5 && tz <= ob.max[2] - 0.5;
    if (tipIn) return true;
  }
  return false;
}

/**
 * Projects 3D target submodel instances (or legacy target part boxes) through the step camera's
 * MVP matrix into exact 2D pixel coordinates inside `visualRect` (accounting for `object-contain`
 * letterboxing), so orthogonal callout leader arrows point cleanly to every instance.
 *
 * When `targetInstances` with studs are supplied, each instance's arrow ends floating slightly
 * above the top rim of that instance's stud furthest from the camera (maximum `ndcZ`), keeping
 * the arrowhead clear of the brick silhouette and preventing lines from crossing foreground parts.
 */
export function projectInlineCalloutLeaderTargets(
  input: InlineCalloutLeaderTargetInput,
): Point2D[] {
  const { visualRect, calloutRect, mvp, targetInstances, targetBoxes, stepPartBoxes } = input;
  const vw = Math.max(1, visualRect.w || 1);
  const vh = Math.max(1, visualRect.h || 1);
  const fallbackCount = Math.min(8, Math.max(1, input.fallbackCount || 1));

  const buildFallback = (): Point2D[] =>
    fallbackCount === 1
      ? [{ x: visualRect.x + vw * 0.48, y: visualRect.y + vh * 0.5 }]
      : Array.from({ length: fallbackCount }, (_, idx) => ({
          x: visualRect.x + vw * (0.36 + (idx / Math.max(1, fallbackCount - 1)) * 0.28),
          y: visualRect.y + vh * (0.46 + (idx % 2) * 0.08),
        }));

  const hasInstances = Array.isArray(targetInstances) && targetInstances.length > 0;
  const hasBoxes = Array.isArray(targetBoxes) && targetBoxes.length > 0;
  if (!mvp || mvp.length < 16 || (!hasInstances && !hasBoxes)) {
    return buildFallback();
  }

  const snapW = Math.max(1, input.snapW || vw);
  const snapH = Math.max(1, input.snapH || vh);
  const imgAspect = snapW / snapH;
  const boxAspect = vw / vh;
  let drawW = vw;
  let drawH = vh;
  let ox = 0;
  let oy = 0;
  if (boxAspect > imgAspect) {
    drawW = vh * imgAspect;
    ox = (vw - drawW) / 2;
  } else {
    drawH = vw / imgAspect;
    oy = (vh - drawH) / 2;
  }

  const pad = Math.min(8, vw * 0.08, vh * 0.08);
  const minX = visualRect.x + pad;
  const maxX = visualRect.x + vw - pad;
  const minY = visualRect.y + pad;
  const maxY = visualRect.y + vh - pad;
  const calloutIsAboveVisual = Boolean(calloutRect && calloutRect.y + calloutRect.h <= visualRect.y + 12);
  const floatMinY = calloutIsAboveVisual && calloutRect
    ? Math.max(4, Math.min(minY, calloutRect.y + calloutRect.h + 12))
    : Math.max(4, Math.min(minY, visualRect.y + 4));
  const callCx = calloutRect ? calloutRect.x + calloutRect.w * 0.5 : null;
  const callCy = calloutRect ? calloutRect.y + calloutRect.h * 0.5 : null;

  const projectPoint3D = (x: number, y: number, z: number): { x: number; y: number; ndcZ: number } | null => {
    const clipX = mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12];
    const clipY = mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13];
    const clipZ = mvp[2] * x + mvp[6] * y + mvp[10] * z + mvp[14];
    const clipW = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
    if (!Number.isFinite(clipW) || Math.abs(clipW) < 1e-6) return null;
    const ndcX = clipX / clipW;
    const ndcY = clipY / clipW;
    const ndcZ = clipZ / clipW;
    if (!Number.isFinite(ndcX) || !Number.isFinite(ndcY) || !Number.isFinite(ndcZ)) return null;
    return {
      x: visualRect.x + ox + (ndcX * 0.5 + 0.5) * drawW,
      y: visualRect.y + oy + (0.5 - ndcY * 0.5) * drawH,
      ndcZ,
    };
  };

  if (hasInstances && targetInstances) {
    // Extract camera basis directly from MVP (works identically for static snapshots and live orbit):
    // In WebGL ortho/perspective MVP, row 2 points away from camera (increasing ndcZ), row 1 points screen-up.
    const awayLen = Math.hypot(mvp[2], mvp[6], mvp[10]) || 1;
    const camForward: [number, number, number] = [
      -mvp[2] / awayLen,
      -mvp[6] / awayLen,
      -mvp[10] / awayLen,
    ];
    const upLen = Math.hypot(mvp[1], mvp[5], mvp[9]) || 1;
    const screenUpWorld: [number, number, number] = [
      mvp[1] / upLen,
      mvp[5] / upLen,
      mvp[9] / upLen,
    ];

    const projected: Point2D[] = [];
    for (const inst of targetInstances) {
      if (!inst?.box?.min || !inst?.box?.max) continue;

      const studs = inst.studs || [];
      if (studs.length > 0) {
        type StudCandidate = {
          stud: InlineCalloutWorldStud;
          tip: [number, number, number];
          proj: { x: number; y: number; ndcZ: number };
          cameraFacing: boolean;
          exposed: boolean;
          unoccluded: boolean;
        };
        const candidates: StudCandidate[] = [];
        for (let i = 0; i < studs.length; i++) {
          const st = studs[i];
          const tip: [number, number, number] = [
            st.base[0] + st.normal[0] * 4.0,
            st.base[1] + st.normal[1] * 4.0,
            st.base[2] + st.normal[2] * 4.0,
          ];
          const proj = projectPoint3D(tip[0], tip[1], tip[2]);
          if (!proj) continue;
          const camDot =
            st.normal[0] * camForward[0] +
            st.normal[1] * camForward[1] +
            st.normal[2] * camForward[2];
          const cameraFacing = camDot > -0.05;
          const exposed = !isStudCoveredByStepPart(st, stepPartBoxes);
          const unoccluded = exposed && !isStudOccludedFromCamera(st, tip, camForward, stepPartBoxes);
          candidates.push({ stud: st, tip, proj, cameraFacing, exposed, unoccluded });
        }

        if (candidates.length > 0) {
          const clearVisible = candidates.filter((c) => c.unoccluded && c.cameraFacing);
          const exposedVisible = clearVisible.length > 0
            ? clearVisible
            : candidates.filter((c) => c.exposed && c.cameraFacing);
          const visiblePool = exposedVisible.length > 0
            ? exposedVisible
            : candidates.filter((c) => c.cameraFacing);
          const pool = visiblePool.length > 0 ? visiblePool : candidates;

          // Pick the stud furthest from the camera (maximum ndcZ; tie-break higher on screen)
          let best = pool[0];
          for (let i = 1; i < pool.length; i++) {
            const c = pool[i];
            if (
              c.proj.ndcZ > best.proj.ndcZ + 1e-4 ||
              (Math.abs(c.proj.ndcZ - best.proj.ndcZ) <= 1e-4 && c.proj.y < best.proj.y)
            ) {
              best = c;
            }
          }

          // Measure screen scale (px/LDU) at the chosen stud and compute the stud top rim's
          // upward screen extent + a crisp floating air gap above the rim
          const upRef = projectPoint3D(
            best.tip[0] + screenUpWorld[0] * 4.0,
            best.tip[1] + screenUpWorld[1] * 4.0,
            best.tip[2] + screenUpWorld[2] * 4.0,
          );
          const pxPerLdu = upRef
            ? Math.hypot(upRef.x - best.proj.x, upRef.y - best.proj.y) / 4.0
            : 1.0;
          const upDot = Math.max(
            -1,
            Math.min(
              1,
              best.stud.normal[0] * screenUpWorld[0] +
                best.stud.normal[1] * screenUpWorld[1] +
                best.stud.normal[2] * screenUpWorld[2],
            ),
          );
          const rimUpPx = 6.0 * Math.sqrt(Math.max(0, 1 - upDot * upDot)) * pxPerLdu;
          const floatAirPx = Math.max(5, Math.min(11, 3.5 * pxPerLdu));
          const tx = Math.max(minX, Math.min(maxX, best.proj.x));
          const ty = Math.max(floatMinY, Math.min(maxY, best.proj.y - rimUpPx - floatAirPx));
          projected.push({ x: tx, y: ty });
          continue;
        }
      }

      // Studless instance fallback: pick the furthest-from-camera top corner and float slightly above it
      const xs = [inst.box.min[0], inst.box.max[0]];
      const ys = [inst.box.min[1], inst.box.max[1]];
      const zs = [inst.box.min[2], inst.box.max[2]];
      let bestCorner: { x: number; y: number; ndcZ: number; world: [number, number, number] } | null = null;
      let minCornerY = Infinity;
      const corners: Array<{ x: number; y: number; ndcZ: number; world: [number, number, number] }> = [];
      for (let ix = 0; ix < 2; ix++) {
        for (let iy = 0; iy < 2; iy++) {
          for (let iz = 0; iz < 2; iz++) {
            const pt = projectPoint3D(xs[ix], ys[iy], zs[iz]);
            if (!pt) continue;
            if (pt.y < minCornerY) minCornerY = pt.y;
            corners.push({ ...pt, world: [xs[ix], ys[iy], zs[iz]] });
          }
        }
      }
      if (corners.length > 0) {
        // Prefer upper silhouette corners near the top of the instance, picking the furthest from camera
        const topSpan = Math.max(1, Math.max(...corners.map((c) => c.y)) - minCornerY);
        const upperCorners = corners.filter((c) => c.y <= minCornerY + topSpan * 0.55);
        const pool = upperCorners.length > 0 ? upperCorners : corners;
        bestCorner = pool[0];
        for (let i = 1; i < pool.length; i++) {
          const c = pool[i];
          if (
            c.ndcZ > bestCorner.ndcZ + 1e-4 ||
            (Math.abs(c.ndcZ - bestCorner.ndcZ) <= 1e-4 && c.y < bestCorner.y)
          ) {
            bestCorner = c;
          }
        }
        const upRef = projectPoint3D(
          bestCorner.world[0] + screenUpWorld[0] * 4.0,
          bestCorner.world[1] + screenUpWorld[1] * 4.0,
          bestCorner.world[2] + screenUpWorld[2] * 4.0,
        );
        const pxPerLdu = upRef
          ? Math.hypot(upRef.x - bestCorner.x, upRef.y - bestCorner.y) / 4.0
          : 1.0;
        const floatAirPx = Math.max(5, Math.min(11, 3.5 * pxPerLdu));
        projected.push({
          x: Math.max(minX, Math.min(maxX, bestCorner.x)),
          y: Math.max(floatMinY, Math.min(maxY, bestCorner.y - floatAirPx)),
        });
      }
    }

    return projected.length > 0 ? projected : buildFallback();
  }

  const projected: Point2D[] = [];
  for (const box of targetBoxes || []) {
    if (!box?.min || !box?.max) continue;
    const cx = (box.min[0] + box.max[0]) * 0.5;
    const cy = (box.min[1] + box.max[1]) * 0.5;
    const cz = (box.min[2] + box.max[2]) * 0.5;
    const centerPt = projectPoint3D(cx, cy, cz);
    if (!centerPt) continue;

    let tx = centerPt.x;
    let ty = centerPt.y;
    if (callCx !== null && callCy !== null) {
      let bMinX = Infinity, bMaxX = -Infinity, bMinY = Infinity, bMaxY = -Infinity;
      const xs = [box.min[0], box.max[0]];
      const ys = [box.min[1], box.max[1]];
      const zs = [box.min[2], box.max[2]];
      for (let ix = 0; ix < 2; ix++) {
        for (let iy = 0; iy < 2; iy++) {
          for (let iz = 0; iz < 2; iz++) {
            const pt = projectPoint3D(xs[ix], ys[iy], zs[iz]);
            if (!pt) continue;
            if (pt.x < bMinX) bMinX = pt.x;
            if (pt.x > bMaxX) bMaxX = pt.x;
            if (pt.y < bMinY) bMinY = pt.y;
            if (pt.y > bMaxY) bMaxY = pt.y;
          }
        }
      }
      if (Number.isFinite(bMinX) && Number.isFinite(bMinY)) {
        const dx = centerPt.x - callCx;
        const dy = centerPt.y - callCy;
        const verticalDominant = Math.abs(dy) >= Math.abs(dx) * 0.65;
        // Pull arrowhead tip toward the silhouette rim facing the callout so it points cleanly at the part edge
        if (verticalDominant) {
          ty = dy >= 0
            ? centerPt.y - (centerPt.y - bMinY) * 0.62
            : centerPt.y + (bMaxY - centerPt.y) * 0.62;
        } else {
          tx = dx >= 0
            ? centerPt.x - (centerPt.x - bMinX) * 0.62
            : centerPt.x + (bMaxX - centerPt.x) * 0.62;
        }
      }
    }

    projected.push({
      x: Math.max(minX, Math.min(maxX, tx)),
      y: Math.max(minY, Math.min(maxY, ty)),
    });
  }

  return projected.length > 0 ? projected : buildFallback();
}
