import { isDarkHexColor, toHexColor } from '../themes/customThemes';
import { projectWorldToNdc } from './math3d';

export interface VectorArrow2DOptions {
  color?: string;
  lineWidth?: number;
  headLen?: number;
  headHalfW?: number;
  haloColor?: string;
  haloWidth?: number;
}

export interface ProjectedMinifigArrow {
  from: readonly [number, number, number];
  to: readonly [number, number, number];
  color: string;
}

export function projectWorldToCanvasPt(
  pt: readonly number[],
  mvp: Float32Array,
  offX: number,
  offY: number,
  w: number,
  h: number,
): [number, number] {
  const ndc = projectWorldToNdc(pt, mvp);
  return [offX + (ndc[0] * 0.5 + 0.5) * w, offY + (0.5 - ndc[1] * 0.5) * h];
}

export function drawMinifigRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawVectorArrow2D(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  opts: VectorArrow2DOptions = {},
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 6) return;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;

  const color = opts.color || '#1f2937';
  const lineW = Math.max(1.6, opts.lineWidth || 2.4);
  const headLen = Math.min(len * 0.44, Math.max(7, opts.headLen || lineW * 4.2));
  const headHalfW = Math.max(3.6, opts.headHalfW || headLen * 0.46);
  const shaftEndX = x1 - ux * (headLen * 0.85);
  const shaftEndY = y1 - uy * (headLen * 0.85);
  const baseLeftX = x1 - ux * headLen + px * headHalfW;
  const baseLeftY = y1 - uy * headLen + py * headHalfW;
  const baseRightX = x1 - ux * headLen - px * headHalfW;
  const baseRightY = y1 - uy * headLen - py * headHalfW;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (opts.haloColor) {
    ctx.strokeStyle = opts.haloColor;
    ctx.lineWidth = lineW + (opts.haloWidth || 3.2);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(shaftEndX, shaftEndY);
    ctx.stroke();

    ctx.fillStyle = opts.haloColor;
    ctx.strokeStyle = opts.haloColor;
    ctx.lineWidth = opts.haloWidth || 2.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(baseLeftX, baseLeftY);
    ctx.lineTo(baseRightX, baseRightY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.strokeStyle = color;
  ctx.lineWidth = lineW;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(shaftEndX, shaftEndY);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(baseLeftX, baseLeftY);
  ctx.lineTo(baseRightX, baseRightY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFivePointStar2D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  strokeColor: string,
  fillColor: string | null,
  lineWidth: number,
): void {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

export function drawMinifigCelebrationStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  theme?: { bgColor?: string } | null,
): void {
  const bgHex = toHexColor(theme?.bgColor || '#ffffff', '#ffffff').toLowerCase();
  const darkBg = isDarkHexColor(bgHex);
  const pureWhiteBg = bgHex === '#ffffff' || bgHex === '#fefefe' || bgHex === '#fcfcfc' || bgHex === '#f9fafb';
  const cw = ctx.canvas.width || 320;
  const ch = ctx.canvas.height || 460;
  const maxFitR = Math.max(40, Math.min(radius, cw - cx - 6, cx - 6, cy - 6, ch - cy - 6));

  ctx.save();
  // Alternating luminous starburst rays radiating behind completed minifigure (official LEGO IMG_0315 Step 6!)
  const rayCount = 18;
  for (let i = 0; i < rayCount; i++) {
    const aMid = (i / rayCount) * Math.PI * 2;
    const halfSpread = ((Math.PI * 2) / rayCount) * (i % 2 === 0 ? 0.34 : 0.2);
    const rOuter = maxFitR * (i % 2 === 0 ? 1.0 : 0.8);
    const rInner = maxFitR * 0.14;
    const grad = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
    if (darkBg) {
      grad.addColorStop(0, 'rgba(255,255,255,0.22)');
      grad.addColorStop(0.6, 'rgba(255,255,255,0.09)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
    } else if (pureWhiteBg) {
      grad.addColorStop(0, 'rgba(186,214,245,0.52)');
      grad.addColorStop(0.62, 'rgba(203,221,244,0.26)');
      grad.addColorStop(1, 'rgba(203,221,244,0)');
    } else {
      grad.addColorStop(0, 'rgba(255,255,255,0.72)');
      grad.addColorStop(0.62, 'rgba(255,255,255,0.34)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(aMid - halfSpread * 0.4) * rInner, cy + Math.sin(aMid - halfSpread * 0.4) * rInner);
    ctx.lineTo(cx + Math.cos(aMid - halfSpread) * rOuter, cy + Math.sin(aMid - halfSpread) * rOuter);
    ctx.lineTo(cx + Math.cos(aMid + halfSpread) * rOuter, cy + Math.sin(aMid + halfSpread) * rOuter);
    ctx.lineTo(cx + Math.cos(aMid + halfSpread * 0.4) * rInner, cy + Math.sin(aMid + halfSpread * 0.4) * rInner);
    ctx.closePath();
    ctx.fill();
  }

  // Three hollow 5-point outline stars floating around the completed minifigure (strictly inside stage bounds!)
  const starStroke = darkBg ? 'rgba(241,245,249,0.68)' : 'rgba(71,85,105,0.55)';
  const starFill = darkBg ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.72)';
  const lw = Math.max(1.3, maxFitR * 0.015);
  const starSpecs = [
    { dx: -0.14, dy: -0.80, r: 0.145 },
    { dx: 0.62, dy: -0.34, r: 0.165 },
    { dx: -0.62, dy: 0.54, r: 0.16 },
  ];
  for (const st of starSpecs) {
    const sr = Math.max(8, maxFitR * st.r);
    const sx = Math.max(sr + 6, Math.min(cw - sr - 6, cx + maxFitR * st.dx));
    const sy = Math.max(sr + 6, Math.min(ch - sr - 6, cy + radius * st.dy));
    drawFivePointStar2D(ctx, sx, sy, sr, sr * 0.43, starStroke, starFill, lw);
  }
  ctx.restore();
}

export function drawProjectedMinifigArrows(
  ctx: CanvasRenderingContext2D,
  arrows: readonly ProjectedMinifigArrow[] | null | undefined,
  mvp: Float32Array | null,
  offX: number,
  offY: number,
  w: number,
  h: number,
  colorMap: Record<string, string>,
  lineW: number,
  haloColor?: string,
): void {
  if (!mvp || !arrows || arrows.length === 0) return;
  for (const arr of arrows) {
    const p0 = projectWorldToCanvasPt(arr.from, mvp, offX, offY, w, h);
    const p1 = projectWorldToCanvasPt(arr.to, mvp, offX, offY, w, h);
    const col = colorMap[arr.color] || colorMap.blue || '#0088ce';
    drawVectorArrow2D(ctx, p0[0], p0[1], p1[0], p1[1], {
      color: col,
      lineWidth: lineW,
      headLen: Math.max(7, lineW * 4.0),
      headHalfW: Math.max(3.4, lineW * 1.8),
      haloColor,
      haloWidth: haloColor ? Math.max(2, lineW * 1.1) : 0,
    });
  }
}
