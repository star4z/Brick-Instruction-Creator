/**
 * Official LEGO-Style 3D LDraw Brick Separator Ergonomic Guide Page.
 *
 * Inspired by Police Station (#10278 p. 4) and Iron Man Art (#31199 p. 14):
 * Four 3D LDraw-rendered panels using the official LEGO Brick Separator
 * (`96874.dat`, Brick Separator with Top Axle) and standard LDraw bricks:
 *   1. Lift Plates     — `96874` bottom anti-studs on `3022` (2×2 plate) atop `3020` (2×4 plate), fulcrum seated flush
 *   2. Pry Tiles       — `96874` beveled chisel tail wedged into the seam of `3068b` (2×2 tile) atop `3020` (2×4 plate)
 *   3. Push Axles      — `96874` inverted with top cross-axle pusher coaxial with `4519` (3L axle) inside `32524` (1×7 liftarm)
 *   4. Separate Below  — `96874` top studs snapped into underside of `3022` (2×2 plate) beneath `3020` (2×4 plate)
 *
 * All transforms are authored in official LDraw coordinates (-Y = up, 1 stud = 20 LDU,
 * 1 plate = 8 LDU) matching `96874.dat`'s exact geometry and converted to the runtime
 * Y-up coordinate space via `ldrawPosToYUp` / `ldrawMatToYUp`.
 *
 * Action arrows are anchored to exact 3D world-space points and projected through the
 * WebGL render's 4×4 MVP matrix so Live DOM preview, Print CSS, PDF export, and
 * Interactive 3D HTML export share identical, physically accurate 3D visuals.
 */

import type { Mat3, Vec3 } from '../types/manual';
import { IDENTITY_MAT3, ldrawMatToYUp, ldrawPosToYUp, mat3Mul, mat3MulVec } from './math';

export type BrickSeparatorPanelId = 'plates' | 'tiles' | 'axles' | 'underside';

export interface BrickSeparatorPart {
  id: string;
  p: string;
  c: number;
  x: number;
  y: number;
  z: number;
  m: Mat3;
}

export interface BrickSeparatorArrowSpec {
  kind: 'curved' | 'straight';
  /** Start point in Y-up runtime world space. */
  from: Vec3;
  /** End (arrowhead tip) point in Y-up runtime world space. */
  to: Vec3;
  /** Quadratic Bezier control point in Y-up runtime world space (for `curved`). */
  control?: Vec3;
}

export interface BrickSeparatorPanel {
  id: BrickSeparatorPanelId;
  title: string;
  caption: string;
  az: number;
  el: number;
  zoom: number;
  parts: ReadonlyArray<BrickSeparatorPart>;
  arrows: ReadonlyArray<BrickSeparatorArrowSpec>;
}

/**
 * Official LDraw part IDs required to render all four 3D Brick Separator Guide panels:
 * - `96874`: Brick Separator with Top Axle
 * - `3020`:  Plate 2 x 4
 * - `3022`:  Plate 2 x 2
 * - `3068b`: Tile 2 x 2 with Groove
 * - `32524`: Technic Liftarm 1 x 7 Thick
 * - `4519`:  Technic Axle 3
 */
export const BRICK_SEPARATOR_PART_IDS = [
  '96874_nologo',
  '3020',
  '3022',
  '3068b',
  '32524',
  '4519',
] as const;

// Official LDraw color codes for high-contrast instructional legibility on both light & dark themes
const COL_SEPARATOR_ORANGE = 25; // Orange
const COL_BASE_LBG = 71;         // Light Bluish Gray (stationary base plate / Technic beam)
const COL_TARGET_BLUE = 1;       // Bright Blue (plate / tile / axle being removed)

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function rotX(deg: number): Mat3 {
  const c = Math.cos(degToRad(deg));
  const s = Math.sin(degToRad(deg));
  return [1, 0, 0, 0, c, -s, 0, s, c];
}

function rotY(deg: number): Mat3 {
  const c = Math.cos(degToRad(deg));
  const s = Math.sin(degToRad(deg));
  return [c, 0, s, 0, 1, 0, -s, 0, c];
}

function rotZ(deg: number): Mat3 {
  const c = Math.cos(degToRad(deg));
  const s = Math.sin(degToRad(deg));
  return [c, -s, 0, s, c, 0, 0, 0, 1];
}

function makeLDrawPart(
  id: string,
  partId: string,
  color: number,
  ldrawPos: Vec3,
  ldrawMat: Mat3 = IDENTITY_MAT3,
): BrickSeparatorPart {
  const [x, y, z] = ldrawPosToYUp(ldrawPos);
  const m = ldrawMatToYUp(ldrawMat);
  return { id, p: partId, c: color, x, y, z, m };
}

function makeLDrawArrow(
  kind: 'curved' | 'straight',
  fromLdraw: Vec3,
  toLdraw: Vec3,
  controlLdraw?: Vec3,
): BrickSeparatorArrowSpec {
  return {
    kind,
    from: ldrawPosToYUp(fromLdraw),
    to: ldrawPosToYUp(toLdraw),
    control: controlLdraw ? ldrawPosToYUp(controlLdraw) : undefined,
  };
}

// Panel 2 (Pry Tiles): compute exact translation so 96874's beveled chisel tip
// at local LDraw (0, -59.29, 160) seats cleanly into the seam at (0, 7.5, 31)
// right against the 2x2 tile's +Z edge (z = 30, seam y = 8) while the body angles up/away.
const TILE_SEP_MAT = mat3Mul(rotX(35), rotY(180));
const TILE_SEP_TIP_ROT = mat3MulVec(TILE_SEP_MAT, [0, -59.29, 160]);
const TILE_SEP_POS: Vec3 = [
  0 - TILE_SEP_TIP_ROT[0],
  7.5 - TILE_SEP_TIP_ROT[1],
  31 - TILE_SEP_TIP_ROT[2],
];

export const BRICK_SEPARATOR_PANELS: ReadonlyArray<BrickSeparatorPanel> = [
  {
    id: 'plates',
    title: 'Lift Plates',
    caption: 'Snap on studs & press handle',
    az: 60,
    el: 22,
    zoom: 0.82,
    parts: [
      // 2x4 base plate along Z (z in [-30, 50], top at y = 8)
      makeLDrawPart('sep_p1_base', '3020', COL_BASE_LBG, [0, 8, 10], rotY(90)),
      // 2x2 target plate on top (z in [-30, 10], top at y = 0, bottom at y = 8)
      makeLDrawPart('sep_p1_plate', '3022', COL_TARGET_BLUE, [0, 0, -10]),
      // Logo-free 96874 snapped onto target plate studs at z = 0; rear fulcrum at y = +24 local -> y = +8 world (flush on base plate!)
      makeLDrawPart('sep_p1_tool', '96874_nologo', COL_SEPARATOR_ORANGE, [0, -16, 0]),
    ],
    arrows: [
      makeLDrawArrow('curved', [0, -96, 134], [0, -48, 176], [0, -88, 174]),
    ],
  },
  {
    id: 'tiles',
    title: 'Pry Tiles',
    caption: 'Slide thin edge under tile',
    az: 64,
    el: 20,
    zoom: 0.88,
    parts: [
      // 2x4 base plate along Z (z in [-50, 30], top at y = 8)
      makeLDrawPart('sep_p2_base', '3020', COL_BASE_LBG, [0, 8, -10], rotY(90)),
      // 2x2 smooth tile flush with +Z edge (z in [-10, 30], bottom seam at y = 8)
      makeLDrawPart('sep_p2_tile', '3068b', COL_TARGET_BLUE, [0, 0, 10]),
      // Logo-free 96874 pitched so beveled chisel tip wedges into seam (0, 7.5, 31)
      makeLDrawPart('sep_p2_tool', '96874_nologo', COL_SEPARATOR_ORANGE, TILE_SEP_POS, TILE_SEP_MAT),
    ],
    arrows: [
      makeLDrawArrow('straight', [0, -48, 152], [0, -30, 76]),
    ],
  },
  {
    id: 'axles',
    title: 'Push Axles',
    caption: 'Press cross-pin through hole',
    az: 46,
    el: 24,
    zoom: 0.84,
    parts: [
      // 1x7 Technic liftarm rotated 90 deg around Y (perpendicular to separator handle so the sloping handle clears the beam completely!)
      // Holes remain vertical along Y (y in [-10, 10], center hole at (0, 0, 0), beam spans x in [-69, 69], z in [-9, 9])
      makeLDrawPart('sep_p3_beam', '32524', COL_BASE_LBG, [0, 0, 0], rotY(90)),
      // 3L Technic axle vertical inside center hole, being pushed out the bottom
      makeLDrawPart('sep_p3_axle', '4519', COL_TARGET_BLUE, [0, 26, 0], rotZ(90)),
      // Logo-free 96874 inverted 180 deg around Z so top cross-axle pusher (local z=30, y=-8..-27)
      // sits at (0, -28..-9, 0) entering straight down into the center hole (y = -10) with 18 LDU clearance above the beam
      makeLDrawPart('sep_p3_tool', '96874_nologo', COL_SEPARATOR_ORANGE, [0, -36, -30], rotZ(180)),
    ],
    arrows: [
      makeLDrawArrow('straight', [0, -84, 0], [0, -46, 0]),
    ],
  },
  {
    id: 'underside',
    title: 'Separate Below',
    caption: 'Hook underside & lever down',
    az: 60,
    el: 16,
    zoom: 0.84,
    parts: [
      // Upper 2x4 plate (z in [-50, 30], top at y = 0, bottom at y = 8)
      makeLDrawPart('sep_p4_upper', '3020', COL_BASE_LBG, [0, 0, -10], rotY(90)),
      // Lower 2x2 target plate attached underneath (z in [-10, 30], top at y = 8, bottom at y = 16)
      makeLDrawPart('sep_p4_lower', '3022', COL_TARGET_BLUE, [0, 8, 10]),
      // Logo-free 96874 top studs snapped into lower plate underside at (x = +-10, y = 16, z = 20), handle extending clear toward +Z
      makeLDrawPart('sep_p4_tool', '96874_nologo', COL_SEPARATOR_ORANGE, [0, 16, 20]),
    ],
    arrows: [
      makeLDrawArrow('curved', [0, -68, 152], [0, -18, 194], [0, -60, 192]),
    ],
  },
];

export function projectBrickSeparatorPoint(
  pt: readonly [number, number, number],
  mvp: ArrayLike<number>,
  width: number,
  height: number,
): [number, number] {
  const px = pt[0];
  const py = pt[1];
  const pz = pt[2];
  const w = mvp[3] * px + mvp[7] * py + mvp[11] * pz + mvp[15] || 1;
  const ndcX = (mvp[0] * px + mvp[4] * py + mvp[8] * pz + mvp[12]) / w;
  const ndcY = (mvp[1] * px + mvp[5] * py + mvp[9] * pz + mvp[13]) / w;
  return [(ndcX * 0.5 + 0.5) * width, (0.5 - ndcY * 0.5) * height];
}

/**
 * Draws authentic official-manual red action arrows projected directly from each
 * panel's 3D world-space anchor points onto the rendered 3D snapshot canvas.
 */
export function drawBrickSeparatorActionArrows(
  ctx: CanvasRenderingContext2D,
  panel: BrickSeparatorPanel,
  mvp: ArrayLike<number> | null | undefined,
  width: number,
  height: number,
  opts?: { darkBackground?: boolean; color?: string },
): void {
  if (!mvp || mvp.length < 16 || width <= 0 || height <= 0 || !panel.arrows.length) return;
  const minDim = Math.min(width, height);
  const strokeW = Math.max(3, minDim * 0.022);
  const haloW = strokeW + Math.max(3, minDim * 0.016);
  const headLen = Math.max(10, strokeW * 3.1);
  const headHalfW = headLen * 0.58;
  const fillCol = opts?.color || (opts?.darkBackground ? '#f87171' : '#dc2626');
  const haloCol = opts?.darkBackground ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255, 255, 255, 0.94)';

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const arrow of panel.arrows) {
    const [x0, y0] = projectBrickSeparatorPoint(arrow.from, mvp, width, height);
    const [x1, y1] = projectBrickSeparatorPoint(arrow.to, mvp, width, height);
    const ctrl = arrow.kind === 'curved' && arrow.control
      ? projectBrickSeparatorPoint(arrow.control, mvp, width, height)
      : null;

    // Tangent direction at arrowhead tip
    const tx = ctrl ? x1 - ctrl[0] : x1 - x0;
    const ty = ctrl ? y1 - ctrl[1] : y1 - y0;
    const tLen = Math.hypot(tx, ty);
    if (tLen < 4) continue;
    const ux = tx / tLen;
    const uy = ty / tLen;
    const px = -uy;
    const py = ux;

    // Shorten shaft slightly so it terminates cleanly inside the arrowhead base
    const shaftEndX = x1 - ux * (headLen * 0.72);
    const shaftEndY = y1 - uy * (headLen * 0.72);
    const baseLeftX = x1 - ux * headLen + px * headHalfW;
    const baseLeftY = y1 - uy * headLen + py * headHalfW;
    const baseRightX = x1 - ux * headLen - px * headHalfW;
    const baseRightY = y1 - uy * headLen - py * headHalfW;

    const strokeShaft = () => {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      if (ctrl) {
        ctx.quadraticCurveTo(ctrl[0], ctrl[1], shaftEndX, shaftEndY);
      } else {
        ctx.lineTo(shaftEndX, shaftEndY);
      }
      ctx.stroke();
    };

    const drawHead = (withStroke: boolean) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(baseLeftX, baseLeftY);
      ctx.lineTo(baseRightX, baseRightY);
      ctx.closePath();
      ctx.fill();
      if (withStroke) ctx.stroke();
    };

    // Halo pass for crisp legibility over orange/blue/gray bricks
    ctx.strokeStyle = haloCol;
    ctx.fillStyle = haloCol;
    ctx.lineWidth = haloW;
    strokeShaft();
    ctx.lineWidth = Math.max(2.5, haloW - strokeW);
    drawHead(true);

    // Foreground LEGO red arrow pass
    ctx.strokeStyle = fillCol;
    ctx.fillStyle = fillCol;
    ctx.lineWidth = strokeW;
    strokeShaft();
    drawHead(false);
  }

  ctx.restore();
}
