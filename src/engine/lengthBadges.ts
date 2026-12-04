/**
 * Official LEGO-Style Length Badges, True-Scale 1:1 Orthographic Silhouettes,
 * and 1:1 Coaxial Assembly-Position Callouts.
 *
 * Pure, domain-neutral geometric helpers shared across Live DOM Preview,
 * PDF / System Print Canvas, and Interactive 3D HTML export:
 *   - Circled `(N)` badges for cylindrical/cross-section axles & bars (including fractional lengths like `3.2`).
 *   - Squared `[N]` badges for Technic liftarms, beams, and perforated Technic bricks/plates.
 *   - True-scale orthographic SVG & Canvas 2D silhouettes (fluted cross-axles, rounded bars, N-hole liftarms).
 *   - Coaxial assembly-position detection (`detectCoaxialPositionCallout`) for gears/bushes/collars
 *     mounted partway along an axle or bar (rendering a 1:1 positional depth callout).
 */

export type LengthBadgeShape = 'circle' | 'square';
export type LengthGuideKind = 'axle' | 'bar' | 'liftarm' | 'technic_brick';

export interface PartLengthBadge {
  /** Length in studs (L), e.g. 3, 4, 5, 6, 3.2, 6.6. */
  lengthL: number;
  /** Formatted numeral string, e.g. "4", "3.2", "5". */
  label: string;
  /** Circled `(N)` for axles/bars; squared `[N]` for liftarms/beams. */
  shape: LengthBadgeShape;
  kind: LengthGuideKind;
  /** True physical length in millimeters (`lengthL * 8.0 mm`). */
  mm: number;
}

export interface CoaxialPartSnapshot {
  id: string;
  title: string;
  colorHex: string;
  box: {
    min: [number, number, number];
    max: [number, number, number];
    center: [number, number, number];
  };
}

export interface CoaxialPositionCallout {
  axlePartId: string;
  collarPartId: string;
  axleLengthL: number;
  axleLabel: string;
  axleKind: 'axle' | 'bar';
  axleColorHex: string;
  collarColorHex: string;
  collarKind: 'gear' | 'bush' | 'liftarm' | 'collar';
  /** Normalized 0..1 position of the collar center along the axle (from near end = 0 to far end = 1). */
  positionRatio: number;
  /** Physical distance from the near axle end to the collar center in mm. */
  offsetFromEndMm: number;
  /** Total physical length of the axle in mm. */
  axleLengthMm: number;
  /** Physical thickness of the collar along the axle in mm. */
  collarThicknessMm: number;
}

const MM_PER_STUD = 8.0;

/**
 * Validates that a part's local 3D bounding-box extents (in LDU) are geometrically
 * consistent with a straight, uniform-cross-section 1D piece of length `lengthL` studs.
 * Rejects bent, curved, angled, branched, or multi-arm parts (e.g., handlebars, pantographs,
 * L-beams, frames, liftarms with perpendicular bosses/connectors) that are NOT uniform along their length.
 */
function isGeometricallyUniformLengthPart(
  badge: PartLengthBadge,
  localSizeLdu: readonly [number, number, number] | null | undefined,
): boolean {
  if (!localSizeLdu) return true;
  const a = Math.abs(localSizeLdu[0]);
  const b = Math.abs(localSizeLdu[1]);
  const c = Math.abs(localSizeLdu[2]);
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) return true;
  const sorted = [a, b, c].sort((u, v) => u - v);
  const e0 = sorted[0];
  const e1 = sorted[1];
  const e2 = sorted[2];
  if (e2 < 10) return false;
  const expectedLdu = badge.lengthL * 20;
  if (e2 < expectedLdu * 0.78 || e2 > expectedLdu * 1.25) return false;
  if (badge.kind === 'axle' || badge.kind === 'bar') {
    // Straight 3.2mm bars (8 LDU), 4.8mm axles (12 LDU), and stop-ring ends (<= 16 LDU)
    // are strictly slender along both transverse axes; bent/branched parts exceed 20 LDU.
    if (e1 > 20) return false;
    if (e2 < e1 * 2.2) return false;
  } else if (badge.kind === 'liftarm') {
    // Standard flat straight 1xN liftarms have cross-section <= 16x20 LDU (thick) or 8-10x20 LDU (thin).
    // Liftarms with perpendicular stud connectors, bosses, pins, or flanges exceed this envelope.
    if (e0 > 17.5 || e1 > 21.5) return false;
  } else {
    // Standard 1xN Technic bricks/plates (20 LDU wide x up to 24+4=28 LDU tall including studs)
    if (e0 > 21.5 || e1 > 29.5) return false;
  }
  return true;
}

/**
 * Classifies an LDraw part title (and optional partId / local 3D extents in LDU) into an
 * official LEGO length badge (`(N)` circle for straight axles/bars, `[N]` square for
 * straight liftarms/beams). Returns `null` when the part is not a uniform straight piece.
 */
export function classifyPartLengthBadge(
  title: string,
  partId = '',
  localSizeLdu?: readonly [number, number, number] | null,
): PartLengthBadge | null {
  if (!title) return null;
  const t = String(title).trim();
  const id = String(partId || '').toLowerCase();

  // 1. Technic Axles (exclude axle-hole bricks/connectors/wheels/hubs/gears and non-straight axles)
  if (
    /\baxle\b/i.test(t) &&
    !/hole|brick|plate|wheel|connector|hub|frame|beam|liftarm|bush|gear|cam|holder|steering|pin\s+with|with\s+pin|towing|towball|fork|shock|motor|turntable|differential|portal|bent|curved|angled|elbow|flex|double|twin/i.test(t)
  ) {
    const m = t.match(/\baxle\s+(\d+(?:\.\d+)?)\b/i) || t.match(/\b(\d+(?:\.\d+)?)L\b/i);
    if (m) {
      const lengthL = parseFloat(m[1]);
      if (Number.isFinite(lengthL) && lengthL >= 2 && lengthL <= 32) {
        const badge: PartLengthBadge = {
          lengthL,
          label: formatLengthNumeral(lengthL),
          shape: 'circle',
          kind: 'axle',
          mm: lengthL * MM_PER_STUD,
        };
        return isGeometricallyUniformLengthPart(badge, localSizeLdu) ? badge : null;
      }
    }
  }

  // 2. Straight uniform Bars / Rods / Hose Rigid (circled numeral, supports fractional like 3.2L, 6.6L)
  if (
    (/\b(?:bar|rod|hose\s+rigid)\b/i.test(t) || id === '30374' || id === '4095' || id === '63965') &&
    !/\b\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?\b/i.test(t) &&
    !/holder|clip|plate|brick|tile|handle|hinge|grille|fence|ladder|door|window|frame|minifig|bent|angled|curved|elbow|flex|fork|prong|claw|hook|blade|sword|spear|lance|staff|wand|antenna|whip|flag|sign|wheel|ski|skate|horn|tail|wing|branch|tree|plant|vine|chain|rope|string|cable|exhaust|bumper|roll\s*bar|bullbar|crossbar|rail|railing|pantograph|trolley|catenary|mirror|tap|nozzle|gun|blaster|rifle|weapon|tool|wrench|hammer|crowbar|pickaxe|shovel|broom|oar|paddle|t-bar|l-bar|u-bar|y-bar|double|twin|dual|triple|quad|split|offset|stepped|arch|ring|loop|cage|basket|rack|scaffold|truss|lattice|beam|liftarm|towball|ball|socket/i.test(t)
  ) {
    const m = t.match(/\b(?:bar|rod|hose\s+rigid)[^0-9]*?(\d+(?:\.\d+)?)L?\b/i) || t.match(/\b(\d+(?:\.\d+)?)L\b/i);
    if (m) {
      const lengthL = parseFloat(m[1]);
      if (Number.isFinite(lengthL) && lengthL >= 2 && lengthL <= 32) {
        const badge: PartLengthBadge = {
          lengthL,
          label: formatLengthNumeral(lengthL),
          shape: 'circle',
          kind: 'bar',
          mm: lengthL * MM_PER_STUD,
        };
        return isGeometricallyUniformLengthPart(badge, localSizeLdu) ? badge : null;
      }
    }
  }

  // 3. Standard straight Technic Liftarms & Beams (squared numeral `[N]`)
  // Exclude modified / non-standard liftarms (stud connectors, perpendicular bosses, pins, cranks, etc.).
  if (
    /\b(?:liftarm|technic\s+beam)\b/i.test(t) &&
    !/\bmodified\b|bent|curved|angled|triangle|frame|l-shape|t-shape|h-shape|double|thin\s+1\s*x\s*2|stud|connector|boss|\bpin\b|crank|\bcam\b|ball|towball|perpendicular|fork|hook|clip|socket|joint|holder|gear|rotor|blade|handle|lever|steering|suspension|panel|cross|offset|step|stop|notch|slot|cutout|tooth|teeth|wheel|hub/i.test(t)
  ) {
    const m = t.match(/1\s*x\s*(\d+)/i);
    if (m) {
      const lengthL = parseInt(m[1], 10);
      if (Number.isFinite(lengthL) && lengthL >= 3 && lengthL <= 16) {
        const badge: PartLengthBadge = {
          lengthL,
          label: String(lengthL),
          shape: 'square',
          kind: 'liftarm',
          mm: lengthL * MM_PER_STUD,
        };
        return isGeometricallyUniformLengthPart(badge, localSizeLdu) ? badge : null;
      }
    }
  }

  // 4. Technic Bricks / Perforated Plates `1 x N` (squared numeral `[N]` for length >= 4)
  if (/\btechnic[,\s]+(?:brick|plate)\b/i.test(t)) {
    const m = t.match(/1\s*x\s*(\d+)/i);
    if (m) {
      const lengthL = parseInt(m[1], 10);
      if (Number.isFinite(lengthL) && lengthL >= 4 && lengthL <= 16) {
        const badge: PartLengthBadge = {
          lengthL,
          label: String(lengthL),
          shape: 'square',
          kind: 'technic_brick',
          mm: lengthL * MM_PER_STUD,
        };
        return isGeometricallyUniformLengthPart(badge, localSizeLdu) ? badge : null;
      }
    }
  }

  return null;
}

function formatLengthNumeral(lengthL: number): string {
  if (Math.abs(lengthL - Math.round(lengthL)) < 0.01) return String(Math.round(lengthL));
  return Number(lengthL.toFixed(1)).toString();
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Builds an inline SVG for a circled `(N)` or squared `[N]` length badge.
 */
export function buildLengthBadgeSvg(
  badge: PartLengthBadge,
  sizePx = 18,
  opts?: { bg?: string; fg?: string; border?: string },
): string {
  const s = Math.max(12, Math.round(sizePx));
  const bg = opts?.bg || '#ffffff';
  const fg = opts?.fg || '#0f172a';
  const border = opts?.border || '#1e293b';
  const isWide = badge.label.length >= 3;
  const w = isWide ? Math.round(s * 1.38) : s;
  const fontSize = badge.label.length >= 3 ? s * 0.48 : badge.label.length === 2 ? s * 0.54 : s * 0.62;
  const shapeSvg = badge.shape === 'circle'
    ? (isWide
        ? `<rect x="1" y="1" width="${w - 2}" height="${s - 2}" rx="${(s - 2) / 2}" fill="${bg}" stroke="${border}" stroke-width="1.35"/>`
        : `<circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 1}" fill="${bg}" stroke="${border}" stroke-width="1.35"/>`)
    : `<rect x="1" y="1" width="${w - 2}" height="${s - 2}" rx="${Math.max(1.5, s * 0.14).toFixed(1)}" fill="${bg}" stroke="${border}" stroke-width="1.35"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${s}" viewBox="0 0 ${w} ${s}" class="inline-block align-middle shrink-0" aria-hidden="true">${shapeSvg}<text x="${w / 2}" y="${s / 2 + fontSize * 0.35}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-weight="800" font-size="${fontSize.toFixed(1)}" fill="${fg}">${escapeXml(badge.label)}</text></svg>`;
}

/**
 * Draws a circled `(N)` or squared `[N]` length badge directly onto a 2D Canvas (PDF export).
 */
export function drawLengthBadgeCanvas(
  ctx: CanvasRenderingContext2D,
  badge: PartLengthBadge,
  cx: number,
  cy: number,
  sizePx: number,
  opts?: { bg?: string; fg?: string; border?: string },
): number {
  const s = Math.max(10, sizePx);
  const bg = opts?.bg || '#ffffff';
  const fg = opts?.fg || '#0f172a';
  const border = opts?.border || '#1e293b';
  const isWide = badge.label.length >= 3;
  const w = isWide ? s * 1.38 : s;
  const r = badge.shape === 'circle' ? s / 2 : Math.max(2, s * 0.14);

  ctx.save();
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = Math.max(1, s * 0.075);
  ctx.beginPath();
  if (badge.shape === 'circle' && !isWide) {
    ctx.arc(cx, cy, s / 2 - ctx.lineWidth * 0.5, 0, Math.PI * 2);
  } else {
    const x = cx - w / 2;
    const y = cy - s / 2;
    ctx.roundRect(x, y, w, s, r);
  }
  ctx.fill();
  ctx.stroke();

  const fontSize = badge.label.length >= 3 ? s * 0.48 : badge.label.length === 2 ? s * 0.54 : s * 0.62;
  ctx.fillStyle = fg;
  ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge.label, cx, cy + fontSize * 0.04);
  ctx.restore();
  return w;
}

/**
 * Computes perceived luminance (0..255) from a hex color string to choose crisp
 * dark-vs-light internal detail lines on 1:1 orthographic silhouettes.
 */
export function hexLuminance255(hex: string): number {
  const h = (hex || '#64748b').replace('#', '');
  const full = h.length === 3 ? `${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}` : h.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * Builds a true-scale orthographic SVG silhouette for an axle, bar, or N-hole liftarm/beam.
 */
export function build1to1SilhouetteSvg(
  badge: PartLengthBadge,
  widthPx: number,
  heightPx: number,
  colorHex: string,
): string {
  const w = Math.max(18, Math.round(widthPx));
  const h = Math.max(8, Math.round(heightPx));
  const fill = colorHex || '#475569';
  const isDark = hexLuminance255(fill) < 62;
  const stroke = isDark ? '#cbd5e1' : '#1e293b';

  if (badge.kind === 'liftarm' || badge.kind === 'technic_brick') {
    const holes = Math.max(2, Math.min(16, Math.round(badge.lengthL)));
    const rOuter = badge.kind === 'liftarm' ? h * 0.48 : Math.min(2, h * 0.16);
    const holeR = Math.max(1.8, Math.min(h * 0.31, (w / holes) * 0.33));
    const holeCircles: string[] = [];
    for (let i = 0; i < holes; i++) {
      const hx = ((i + 0.5) / holes) * w;
      holeCircles.push(
        `<circle cx="${hx.toFixed(1)}" cy="${(h / 2).toFixed(1)}" r="${holeR.toFixed(1)}" fill="#ffffff" fill-opacity="0.88" stroke="${stroke}" stroke-width="1"/>`,
      );
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" class="block shrink-0" aria-hidden="true"><rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="${rOuter.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>${holeCircles.join('')}</svg>`;
  }

  if (badge.kind === 'axle') {
    // Official LEGO 1:1 Technic axle: 45° tapered/chamfered ends + 2 crisp middle ridge lines
    const pad = 0.75;
    const x0 = pad;
    const x1 = w - pad;
    const y0 = pad;
    const y1 = h - pad;
    const taper = Math.max(1.6, Math.min(3.2, (y1 - y0) * 0.24));
    const yMid1 = (y0 + (y1 - y0) * 0.34).toFixed(2);
    const yMid2 = (y0 + (y1 - y0) * 0.66).toFixed(2);
    const pts = [
      `${(x0 + taper).toFixed(2)},${y0.toFixed(2)}`,
      `${(x1 - taper).toFixed(2)},${y0.toFixed(2)}`,
      `${x1.toFixed(2)},${(y0 + taper).toFixed(2)}`,
      `${x1.toFixed(2)},${(y1 - taper).toFixed(2)}`,
      `${(x1 - taper).toFixed(2)},${y1.toFixed(2)}`,
      `${(x0 + taper).toFixed(2)},${y1.toFixed(2)}`,
      `${x0.toFixed(2)},${(y1 - taper).toFixed(2)}`,
      `${x0.toFixed(2)},${(y0 + taper).toFixed(2)}`,
    ].join(' ');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" class="block shrink-0" aria-hidden="true"><polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="miter"/><line x1="${x0.toFixed(2)}" y1="${yMid1}" x2="${x1.toFixed(2)}" y2="${yMid1}" stroke="${stroke}" stroke-width="1.05"/><line x1="${x0.toFixed(2)}" y1="${yMid2}" x2="${x1.toFixed(2)}" y2="${yMid2}" stroke="${stroke}" stroke-width="1.05"/></svg>`;
  }

  // Smooth cylindrical bar / rod
  const rBar = Math.min(h * 0.45, 4);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" class="block shrink-0" aria-hidden="true"><rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="${rBar.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="1.1"/><line x1="3" y1="${(h * 0.34).toFixed(1)}" x2="${w - 3}" y2="${(h * 0.34).toFixed(1)}" stroke="rgba(255,255,255,0.45)" stroke-width="1"/></svg>`;
}

/**
 * Draws a true-scale orthographic silhouette for an axle, bar, or N-hole liftarm on a 2D Canvas.
 */
export function draw1to1SilhouetteCanvas(
  ctx: CanvasRenderingContext2D,
  badge: PartLengthBadge,
  x: number,
  y: number,
  w: number,
  h: number,
  colorHex: string,
): void {
  const fill = colorHex || '#475569';
  const isDark = hexLuminance255(fill) < 62;
  const stroke = isDark ? '#cbd5e1' : '#1e293b';

  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(1, h * 0.09);

  if (badge.kind === 'liftarm' || badge.kind === 'technic_brick') {
    const holes = Math.max(2, Math.min(16, Math.round(badge.lengthL)));
    const rOuter = badge.kind === 'liftarm' ? h * 0.48 : Math.min(3, h * 0.16);
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, rOuter);
    ctx.fill();
    ctx.stroke();

    const holeR = Math.max(2, Math.min(h * 0.31, (w / holes) * 0.33));
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(0.9, h * 0.075);
    for (let i = 0; i < holes; i++) {
      const hx = x + ((i + 0.5) / holes) * w;
      ctx.beginPath();
      ctx.arc(hx, y + h / 2, holeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (badge.kind === 'axle') {
    const taper = Math.max(1.6, Math.min(3.5, h * 0.24));
    ctx.beginPath();
    ctx.moveTo(x + taper, y);
    ctx.lineTo(x + w - taper, y);
    ctx.lineTo(x + w, y + taper);
    ctx.lineTo(x + w, y + h - taper);
    ctx.lineTo(x + w - taper, y + h);
    ctx.lineTo(x + taper, y + h);
    ctx.lineTo(x, y + h - taper);
    ctx.lineTo(x, y + taper);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(0.9, h * 0.085);
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.34);
    ctx.lineTo(x + w, y + h * 0.34);
    ctx.moveTo(x, y + h * 0.66);
    ctx.lineTo(x + w, y + h * 0.66);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const r = Math.min(h * 0.45, 5);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = Math.max(0.8, h * 0.1);
  ctx.beginPath();
  ctx.moveTo(x + 3, y + h * 0.34);
  ctx.lineTo(x + w - 3, y + h * 0.34);
  ctx.stroke();
  ctx.restore();
}

export interface CoaxialCalloutStepContext {
  attachedSubmodel?: unknown;
  attachedMinifig?: unknown;
  minifigPrep?: unknown;
  isHingePoseStep?: boolean;
  subassembly?: unknown;
}

/**
 * Returns true when a step is assembling loose parts onto an axle/bar and may show a
 * 1:1 coaxial assembly-position callout. Returns false when the step only attaches or
 * poses an already-constructed submodel, minifigure, or full-page callout whose
 * coaxial assembly was already shown during its own build step(s).
 */
export function shouldShowCoaxialPositionCallout(
  step: CoaxialCalloutStepContext | null | undefined,
  opts?: { showSizeGuides?: boolean; isOfficialMfStyle?: boolean; calloutAsPages?: boolean },
): boolean {
  if (!step) return false;
  if (opts?.showSizeGuides === false) return false;
  if (opts?.isOfficialMfStyle) return false;
  if (step.attachedSubmodel || step.attachedMinifig || step.minifigPrep || step.isHingePoseStep) {
    return false;
  }
  if (step.subassembly && opts?.calloutAsPages) {
    return false;
  }
  return true;
}

/**
 * Pure geometric detector for 1:1 Coaxial Assembly-Position Callouts:
 * detects when a step mounts a gear, bush, collar, liftarm, beam, or connector partway
 * along a Technic axle or bar (with the axle protruding past BOTH faces of the part),
 * and NO already-placed part in `prevParts` acts as a physical mechanical stop on that axle.
 *
 * When an already-placed part on the same axle directly abuts the newly added part along
 * the axle's longitudinal axis (e.g., sliding a bush onto an axle until it seats flush
 * against a liftarm placed in an earlier step), the placement is physically unambiguous
 * and no coaxial position callout is emitted.
 */
export function detectCoaxialPositionCallout(
  stepParts: ReadonlyArray<CoaxialPartSnapshot>,
  prevParts: ReadonlyArray<CoaxialPartSnapshot>,
): CoaxialPositionCallout | null {
  if (stepParts.length === 0) return null;
  const allParts = [...stepParts, ...prevParts];

  const isCollarLike = (t: string): 'gear' | 'bush' | 'liftarm' | 'collar' | null => {
    if (/\bgear\b/i.test(t)) return 'gear';
    if (/\bbush\b/i.test(t)) return 'bush';
    if (/\b(?:liftarm|technic\s+beam|beam)\b/i.test(t)) return 'liftarm';
    if (/\b(?:pulley|cam|collar|ring|disc|wheel\s+hub|steering\s+arm|connector|technic[,\s]+(?:brick|plate))\b/i.test(t)) return 'collar';
    return null;
  };

  for (const part of stepParts) {
    const collarKind = isCollarLike(part.title);
    if (!collarKind) continue;

    // Look for a touching coaxial axle or bar (either newly added in this step or already present)
    for (const candidate of allParts) {
      if (candidate.id === part.id) continue;
      const badge = classifyPartLengthBadge(candidate.title);
      if (!badge || (badge.kind !== 'axle' && badge.kind !== 'bar') || badge.lengthL < 3) continue;

      const s = [
        Math.max(1, candidate.box.max[0] - candidate.box.min[0]),
        Math.max(1, candidate.box.max[1] - candidate.box.min[1]),
        Math.max(1, candidate.box.max[2] - candidate.box.min[2]),
      ];
      // Identify the axle's dominant longitudinal axis
      let axis: 0 | 1 | 2 = 0;
      if (s[1] >= s[0] && s[1] >= s[2]) axis = 1;
      else if (s[2] >= s[0] && s[2] >= s[1]) axis = 2;

      const axleSpan = s[axis];
      if (axleSpan < 48) continue; // at least ~2.5L

      // Verify the axle actually passes through the part on both perpendicular axes.
      // For compact symmetric collars (gears/bushes/collars), allow center proximity <= 14 LDU
      // or strict containment; for elongated parts (liftarms/beams/Technic bricks), require
      // the axle's center to lie inside the part's perpendicular bounding span.
      let pierced = true;
      for (let k = 0; k < 3; k++) {
        if (k === axis) continue;
        const axleC = candidate.box.center[k];
        const insideSpan = axleC >= part.box.min[k] - 2 && axleC <= part.box.max[k] + 2;
        if (collarKind === 'liftarm') {
          if (!insideSpan) {
            pierced = false;
            break;
          }
        } else {
          const nearCenter = Math.abs(part.box.center[k] - axleC) <= 14;
          if (!insideSpan && !nearCenter) {
            pierced = false;
            break;
          }
        }
      }
      if (!pierced) continue;

      // Verify the part sits strictly in the interior of the axle (axle protrudes past BOTH faces)
      const axleMin = candidate.box.min[axis];
      const axleMax = candidate.box.max[axis];
      const partMin = part.box.min[axis];
      const partMax = part.box.max[axis];
      const collarSpan = Math.max(4, partMax - partMin);
      const protrusionMin = partMin - axleMin;
      const protrusionMax = axleMax - partMax;
      if (protrusionMin < 4 || protrusionMax < 4) continue;
      if (collarSpan >= axleSpan * 0.72) continue;

      // Mechanical-stop check: if an already-placed part in `prevParts` is also mounted on
      // this axle and directly abuts `part` along `axis` (gap <= 3.5 LDU), that existing part
      // serves as an unambiguous physical stop (e.g. a bush sliding flush against an earlier liftarm).
      const hasMechanicalStop = prevParts.some((stop) => {
        if (stop.id === candidate.id || stop.id === part.id) return false;
        // Must overlap the axle longitudinally
        if (stop.box.max[axis] <= axleMin + 1 || stop.box.min[axis] >= axleMax - 1) return false;
        // Must intersect the axle's cross-section on both perpendicular axes
        for (let k = 0; k < 3; k++) {
          if (k === axis) continue;
          const axleC = candidate.box.center[k];
          if (axleC < stop.box.min[k] - 4 || axleC > stop.box.max[k] + 4) return false;
        }
        // Must directly abut `part` along the axle axis (touching or slight overlap)
        const axialGap = Math.max(partMin - stop.box.max[axis], stop.box.min[axis] - partMax);
        return axialGap <= 3.5;
      });
      if (hasMechanicalStop) continue;

      const collarCenter = part.box.center[axis];
      const distFromMin = collarCenter - axleMin;
      const distFromMax = axleMax - collarCenter;
      const nearDist = Math.min(distFromMin, distFromMax);
      const positionRatio = Math.max(0.12, Math.min(0.88, nearDist / axleSpan));
      const axleLengthMm = badge.mm;
      const offsetFromEndMm = positionRatio * axleLengthMm;
      const collarThicknessMm = Math.max(3.2, Math.min(axleLengthMm * 0.45, (collarSpan / 20) * MM_PER_STUD));

      return {
        axlePartId: candidate.id,
        collarPartId: part.id,
        axleLengthL: badge.lengthL,
        axleLabel: badge.label,
        axleKind: badge.kind,
        axleColorHex: candidate.colorHex || '#334155',
        collarColorHex: part.colorHex || '#d4a84f',
        collarKind,
        positionRatio,
        offsetFromEndMm,
        axleLengthMm,
        collarThicknessMm,
      };
    }
  }

  return null;
}

export interface RulerRow3dImage {
  /** Transparent PNG data URL for SVG `<image>` embedding (Live DOM & Interactive 3D HTML export). */
  dataUrl: string;
  /** Offscreen canvas for direct high-DPI `ctx.drawImage` (PDF / Print export). */
  canvas?: HTMLCanvasElement | null;
  /** Physical width of the rendered 3D view in millimeters (exact 1:1 scale, including small outline margin). */
  widthMm: number;
  /** Physical height of the rendered 3D view in millimeters (exact 1:1 scale, including small outline margin). */
  heightMm: number;
}

export interface PartRulerRow {
  kind: 'part';
  badge: PartLengthBadge;
  colorHex: string;
  partId?: string;
  colorId?: number;
  render3d?: RulerRow3dImage | null;
}

export interface CoaxialRulerRow {
  kind: 'coaxial';
  callout: CoaxialPositionCallout;
  badge: PartLengthBadge;
  render3d?: RulerRow3dImage | null;
}

export type RulerCardRow = PartRulerRow | CoaxialRulerRow;

export interface RulerCardOptions {
  bg?: string;
  border?: string;
  text?: string;
  accent?: string;
  maxWidthPx?: number;
  borderRadiusPx?: number;
  wordless?: boolean;
}

export interface RulerCardHeaderInfo {
  badge: string;
  detail: string;
  isExact: boolean;
}

/**
 * Formats the unified `1:1` Ruler Card header badge shared across part-length,
 * coaxial-position, and minifigure 1:1 Ruler Cards.
 */
export function format1to1RulerHeader(
  isExact: boolean,
  wordless = false,
  detailMm?: number,
): RulerCardHeaderInfo {
  const detail = !wordless && typeof detailMm === 'number' && Number.isFinite(detailMm) && detailMm > 0
    ? `${Math.round(detailMm)} mm`
    : '';
  if (wordless) {
    return { badge: isExact ? '1:1' : '≈1:1', detail: '', isExact };
  }
  return { badge: isExact ? '1:1' : '1:1 · Fit', detail, isExact };
}

/**
 * Computes equal-scale (1:1 relative to each other) display pixel sizes for all parts
 * in a step's Parts List (PLI) given each part's orthographic half-extent in LDU.
 *
 * Every part whose extent is within the readability floor shares the exact same
 * `px / LDU` scale factor (`maxThumbPx / (2 * maxRefExtentLdu)`), matching official
 * LEGO PLI relative proportions.
 */
export function computePliEqualScaleSizes(
  extentsLdu: ReadonlyArray<number>,
  maxThumbPx: number,
  minThumbPx = Math.max(10, Math.round(maxThumbPx * 0.24)),
  minRefExtentLdu = 24,
): number[] {
  if (!extentsLdu.length) return [];
  const safeMaxPx = Math.max(12, maxThumbPx);
  const safeMinPx = Math.max(8, Math.min(safeMaxPx, minThumbPx));
  const cleanExtents = extentsLdu.map((e) => (Number.isFinite(e) && e > 0 ? e : minRefExtentLdu));
  const maxRef = Math.max(minRefExtentLdu, ...cleanExtents);
  return cleanExtents.map((ext) => {
    const exactPx = safeMaxPx * (ext / maxRef);
    return Math.round(Math.max(safeMinPx, Math.min(safeMaxPx, exactPx)));
  });
}

/**
 * Collects and deduplicates all `1:1` Ruler Card rows for a step (1+ measurable
 * axles/bars/liftarms/Technic bricks plus any coaxial assembly-position callout).
 *
 * When a coaxial position callout is present, it replaces any duplicate plain-part
 * row for the same axle/bar so the same element is never shown twice.
 */
export function collectStep1to1RulerRows(
  pliItems: ReadonlyArray<{
    badge: PartLengthBadge | null;
    colorHex: string;
    partId?: string;
    colorId?: number;
    render3d?: RulerRow3dImage | null;
  }>,
  coaxialCallout: CoaxialPositionCallout | null = null,
  maxRows = 4,
): RulerCardRow[] {
  const rows: RulerCardRow[] = [];
  const seen = new Set<string>();

  let coaxRow: CoaxialRulerRow | null = null;
  if (coaxialCallout) {
    const coaxBadge: PartLengthBadge = {
      lengthL: coaxialCallout.axleLengthL,
      label: coaxialCallout.axleLabel || formatLengthNumeral(coaxialCallout.axleLengthL),
      shape: 'circle',
      kind: coaxialCallout.axleKind,
      mm: coaxialCallout.axleLengthMm,
    };
    coaxRow = { kind: 'coaxial', callout: coaxialCallout, badge: coaxBadge };
    const coaxKey = `${coaxBadge.kind}:${coaxBadge.lengthL}:${coaxialCallout.axleColorHex.toLowerCase()}`;
    seen.add(coaxKey);
  }

  for (const item of pliItems) {
    if (!item.badge) continue;
    const hex = (item.colorHex || '#475569').toLowerCase();
    const key = `${item.badge.kind}:${item.badge.lengthL}:${hex}`;
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push({
      kind: 'part',
      badge: item.badge,
      colorHex: item.colorHex || '#475569',
      ...(item.partId !== undefined ? { partId: item.partId } : {}),
      ...(item.colorId !== undefined ? { colorId: item.colorId } : {}),
      ...(item.render3d !== undefined ? { render3d: item.render3d } : {}),
    });
  }

  if (coaxRow) {
    rows.push(coaxRow);
  }

  rows.sort((a, b) => a.badge.mm - b.badge.mm);
  if (rows.length <= maxRows) return rows;

  // Always retain the coaxial row if present when truncating to maxRows
  if (coaxRow) {
    const withoutCoax = rows.filter((r) => r !== coaxRow).slice(0, Math.max(0, maxRows - 1));
    return [...withoutCoax, coaxRow].sort((a, b) => a.badge.mm - b.badge.mm);
  }
  return rows.slice(0, maxRows);
}

interface ComputedRulerRowLayout {
  row: RulerCardRow;
  barW: number;
  barH: number;
  rowH: number;
  cy: number;
  collarW: number;
  collarH: number;
  collarCenterOffsetX: number;
}

export interface ComputedRulerCardLayout {
  w: number;
  h: number;
  padX: number;
  padY: number;
  headerH: number;
  radius: number;
  badgeSz: number;
  badgeGap: number;
  fontPx: number;
  isExact: boolean;
  fitScale: number;
  headerBadgeText: string;
  rows: ComputedRulerRowLayout[];
}

/**
 * Computes true-scale physical layout for the unified `1:1` Ruler Card.
 * Uses the exact `pxPerMm` of the rendered page/PDF and only applies a uniform
 * `fitScale < 1` (switching the header pill to `≈1:1` / `1:1 · Fit`) if the
 * longest part physically exceeds `maxWidthPx`.
 */
export function computeRulerCardLayout(
  rows: ReadonlyArray<RulerCardRow>,
  pxPerMm = 3.78,
  opts?: RulerCardOptions,
): ComputedRulerCardLayout {
  const safePxPerMm = Number.isFinite(pxPerMm) && pxPerMm > 0 ? pxPerMm : 3.78;
  const padX = Math.max(7, Math.round(safePxPerMm * 2.4));
  const padY = Math.max(5, Math.round(safePxPerMm * 1.8));
  const badgeSz = Math.max(12, Math.min(18, Math.round(safePxPerMm * 4.4)));
  const badgeGap = Math.max(4, Math.round(safePxPerMm * 1.4));
  const fontPx = Math.max(8, Math.min(11, Math.round(safePxPerMm * 2.8)));
  const headerH = Math.max(15, Math.round(fontPx * 1.75));
  const radius = opts?.borderRadiusPx ?? Math.max(6, Math.round(safePxPerMm * 2.2));

  const rawBars = rows.map((r) => {
    const mmW = r.render3d && r.render3d.widthMm > 0 ? r.render3d.widthMm : r.badge.mm;
    return Math.max(12, mmW * safePxPerMm);
  });
  const maxRawBar = Math.max(12, ...rawBars);

  const chromeW = padX * 2 + badgeGap + Math.round(badgeSz * 1.38);
  const maxWidthPx = opts?.maxWidthPx && opts.maxWidthPx > chromeW + 16 ? opts.maxWidthPx : Infinity;
  const availBarW = maxWidthPx - chromeW;
  const fitScale = maxRawBar > availBarW ? availBarW / maxRawBar : 1;
  const isExact = fitScale >= 0.995;
  const hdr = format1to1RulerHeader(isExact, Boolean(opts?.wordless));

  const rowGap = Math.max(3, Math.round(safePxPerMm * 1.0));
  let curY = padY + headerH + Math.max(3, Math.round(safePxPerMm * 1.0));
  const computedRows: ComputedRulerRowLayout[] = [];
  let maxRowContentW = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const effPxPerMm = safePxPerMm * fitScale;
    const has3d = Boolean(row.render3d && row.render3d.widthMm > 0 && row.render3d.heightMm > 0);
    const barW = has3d
      ? Math.max(12, Math.round(row.render3d!.widthMm * effPxPerMm))
      : Math.max(12, Math.round(row.badge.mm * effPxPerMm));
    const isBeam = row.badge.kind === 'liftarm' || row.badge.kind === 'technic_brick';
    const barH = has3d
      ? Math.max(8, Math.round(row.render3d!.heightMm * effPxPerMm))
      : isBeam
        ? Math.max(8, Math.min(18, Math.round(7.8 * effPxPerMm)))
        : Math.max(6, Math.min(13, Math.round(4.8 * effPxPerMm)));

    let collarW = 0;
    let collarH = 0;
    let collarCenterOffsetX = 0;
    if (row.kind === 'coaxial' && !has3d) {
      collarW = Math.max(5, Math.round(row.callout.collarThicknessMm * effPxPerMm));
      collarH = row.callout.collarKind === 'gear'
        ? Math.max(14, Math.min(28, Math.round(barH * 2.4)))
        : Math.max(11, Math.min(22, Math.round(barH * 1.85)));
      const rawOffset = Math.round(row.callout.offsetFromEndMm * effPxPerMm);
      collarCenterOffsetX = Math.max(
        Math.ceil(collarW / 2) + 2,
        Math.min(barW - Math.ceil(collarW / 2) - 2, rawOffset),
      );
    }

    const rowH = Math.max(badgeSz + 2, barH + 2, collarH + 2);
    const cy = curY + rowH / 2;
    const badgeW = row.badge.label.length >= 3 ? Math.round(badgeSz * 1.38) : badgeSz;
    maxRowContentW = Math.max(maxRowContentW, barW + badgeGap + badgeW);
    computedRows.push({ row, barW, barH, rowH, cy, collarW, collarH, collarCenterOffsetX });
    curY += rowH + (i < rows.length - 1 ? rowGap : 0);
  }

  const minHeaderW = Math.max(36, Math.round(hdr.badge.length * fontPx * 0.72 + fontPx * 1.6));
  const w = Math.round(padX * 2 + Math.max(maxRowContentW, minHeaderW));
  const h = Math.round(curY + padY);

  return {
    w,
    h,
    padX,
    padY,
    headerH,
    radius,
    badgeSz,
    badgeGap,
    fontPx,
    isExact,
    fitScale,
    headerBadgeText: hdr.badge,
    rows: computedRows,
  };
}

/**
 * Draws the shared `1:1` / `≈1:1` accent pill badge on a 2D Canvas (used by both
 * part/coaxial Ruler Cards and Minifigure 1:1 Ruler Cards in PDF export).
 */
export function draw1to1RulerCardPillCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  badgeText: string,
  fontPx: number,
  accentHex = '#1a73e8',
): { w: number; h: number } {
  const safeFont = Math.max(8, fontPx);
  ctx.save();
  ctx.font = `800 ${safeFont}px system-ui, -apple-system, sans-serif`;
  const textW = ctx.measureText(badgeText).width;
  const padX = Math.max(5, Math.round(safeFont * 0.6));
  const h = Math.max(13, Math.round(safeFont * 1.55));
  const w = Math.ceil(textW + padX * 2);
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, x + w / 2, y + h / 2 + 0.5);
  ctx.restore();
  return { w, h };
}

/**
 * Renders the unified `1:1` Ruler Card as inline SVG (Live DOM preview & HTML export).
 * Uses actual 3D-rendered orthographic part/assembly images (`row.render3d`) when
 * available, falling back gracefully to vector silhouettes in headless environments.
 */
export function build1to1RulerCardSvg(
  rows: ReadonlyArray<RulerCardRow>,
  pxPerMm = 3.78,
  opts?: RulerCardOptions,
): string {
  if (!rows.length) return '';
  const layout = computeRulerCardLayout(rows, pxPerMm, opts);
  const bg = opts?.bg || '#fff5cc';
  const border = opts?.border || '#1e293b';
  const accent = opts?.accent || '#1a73e8';
  const pillPadX = Math.max(5, Math.round(layout.fontPx * 0.6));
  const pillH = Math.max(13, Math.round(layout.fontPx * 1.55));
  const pillW = Math.max(26, Math.round(layout.headerBadgeText.length * layout.fontPx * 0.62 + pillPadX * 2));
  const pillX = layout.padX;
  const pillY = layout.padY;

  const headerSvg =
    `<rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="${(pillH / 2).toFixed(1)}" fill="${accent}"/>` +
    `<text x="${(pillX + pillW / 2).toFixed(1)}" y="${(pillY + pillH / 2 + 0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-size="${layout.fontPx}" font-weight="800" font-family="system-ui,-apple-system,sans-serif">${escapeXml(layout.headerBadgeText)}</text>`;

  const rowsSvg = layout.rows.map((r) => {
    const sx = layout.padX;
    const sy = Math.round(r.cy - r.barH / 2);
    let shapeSvg = '';

    if (r.row.render3d?.dataUrl) {
      shapeSvg = `<image href="${r.row.render3d.dataUrl}" x="${sx}" y="${sy}" width="${r.barW}" height="${r.barH}" preserveAspectRatio="xMidYMid meet"/>`;
    } else {
      const colorHex = r.row.kind === 'coaxial' ? r.row.callout.axleColorHex : r.row.colorHex;
      const silInner = build1to1SilhouetteSvg(r.row.badge, r.barW, r.barH, colorHex)
        .replace(/^<svg[^>]*>/, '')
        .replace(/<\/svg>$/, '');
      shapeSvg = `<g transform="translate(${sx},${sy})">${silInner}</g>`;

      if (r.row.kind === 'coaxial') {
        const colHex = r.row.callout.collarColorHex;
        const colStroke = hexLuminance255(colHex) < 62 ? '#cbd5e1' : '#1e293b';
        const cx = sx + r.collarCenterOffsetX;
        const colX = cx - r.collarW / 2;
        const colY = r.cy - r.collarH / 2;
        const teethSvg = r.row.callout.collarKind === 'gear'
          ? `<line x1="${colX.toFixed(1)}" y1="${(colY + 3).toFixed(1)}" x2="${(colX + r.collarW).toFixed(1)}" y2="${(colY + 3).toFixed(1)}" stroke="${colStroke}" stroke-width="0.8"/>` +
            `<line x1="${colX.toFixed(1)}" y1="${r.cy.toFixed(1)}" x2="${(colX + r.collarW).toFixed(1)}" y2="${r.cy.toFixed(1)}" stroke="${colStroke}" stroke-width="0.8"/>` +
            `<line x1="${colX.toFixed(1)}" y1="${(colY + r.collarH - 3).toFixed(1)}" x2="${(colX + r.collarW).toFixed(1)}" y2="${(colY + r.collarH - 3).toFixed(1)}" stroke="${colStroke}" stroke-width="0.8"/>`
          : '';
        shapeSvg += `<rect x="${colX.toFixed(1)}" y="${colY.toFixed(1)}" width="${r.collarW}" height="${r.collarH}" rx="2" fill="${colHex}" stroke="${colStroke}" stroke-width="1.1"/>${teethSvg}`;
      }
    }

    const bx = sx + r.barW + layout.badgeGap;
    const by = Math.round(r.cy - layout.badgeSz / 2);
    const badgeInner = buildLengthBadgeSvg(r.row.badge, layout.badgeSz)
      .replace(/^<svg[^>]*>/, '')
      .replace(/<\/svg>$/, '');
    const badgeSvg = `<g transform="translate(${bx},${by})">${badgeInner}</g>`;

    return shapeSvg + badgeSvg;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${layout.w}" height="${layout.h}" viewBox="0 0 ${layout.w} ${layout.h}" class="block shrink-0" aria-label="${escapeXml(layout.headerBadgeText)} actual size ruler card">` +
    `<rect x="0.75" y="0.75" width="${layout.w - 1.5}" height="${layout.h - 1.5}" rx="${layout.radius}" fill="${bg}" stroke="${border}" stroke-width="1.5"/>` +
    headerSvg +
    rowsSvg +
    `</svg>`;
}

/**
 * Draws the unified `1:1` Ruler Card directly onto a 2D Canvas (PDF export parity).
 */
export function draw1to1RulerCardCanvas(
  ctx: CanvasRenderingContext2D,
  rows: ReadonlyArray<RulerCardRow>,
  x: number,
  y: number,
  pxPerMm = 3.78,
  opts?: RulerCardOptions,
): { w: number; h: number } {
  if (!rows.length) return { w: 0, h: 0 };
  const layout = computeRulerCardLayout(rows, pxPerMm, opts);
  const bg = opts?.bg || '#fff5cc';
  const border = opts?.border || '#1e293b';
  const accent = opts?.accent || '#1a73e8';

  ctx.save();
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, layout.w, layout.h, layout.radius);
  ctx.fill();
  ctx.stroke();

  draw1to1RulerCardPillCanvas(
    ctx,
    x + layout.padX,
    y + layout.padY,
    layout.headerBadgeText,
    layout.fontPx,
    accent,
  );

  for (const r of layout.rows) {
    const sx = x + layout.padX;
    const sy = y + Math.round(r.cy - r.barH / 2);

    if (r.row.render3d?.canvas && r.row.render3d.canvas.width > 0 && r.row.render3d.canvas.height > 0) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(r.row.render3d.canvas, sx, sy, r.barW, r.barH);
      ctx.restore();
    } else {
      const colorHex = r.row.kind === 'coaxial' ? r.row.callout.axleColorHex : r.row.colorHex;
      draw1to1SilhouetteCanvas(ctx, r.row.badge, sx, sy, r.barW, r.barH, colorHex);

      if (r.row.kind === 'coaxial') {
        const colHex = r.row.callout.collarColorHex;
        const colStroke = hexLuminance255(colHex) < 62 ? '#cbd5e1' : '#1e293b';
        const cx = sx + r.collarCenterOffsetX;
        const colX = cx - r.collarW / 2;
        const colY = y + r.cy - r.collarH / 2;
        ctx.save();
        ctx.fillStyle = colHex;
        ctx.strokeStyle = colStroke;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(colX, colY, r.collarW, r.collarH, 2);
        ctx.fill();
        ctx.stroke();
        if (r.row.callout.collarKind === 'gear') {
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(colX, colY + 3); ctx.lineTo(colX + r.collarW, colY + 3);
          ctx.moveTo(colX, y + r.cy); ctx.lineTo(colX + r.collarW, y + r.cy);
          ctx.moveTo(colX, colY + r.collarH - 3); ctx.lineTo(colX + r.collarW, colY + r.collarH - 3);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    const badgeW = r.row.badge.label.length >= 3 ? layout.badgeSz * 1.38 : layout.badgeSz;
    const bx = sx + r.barW + layout.badgeGap + badgeW / 2;
    drawLengthBadgeCanvas(ctx, r.row.badge, bx, y + r.cy, layout.badgeSz);
  }

  ctx.restore();
  return { w: layout.w, h: layout.h };
}

/**
 * Renders a `1:1` coaxial assembly-position callout via the unified Ruler Card renderer.
 */
export function buildCoaxialPositionCalloutSvg(
  callout: CoaxialPositionCallout,
  pxPerMm = 3.78,
  opts?: RulerCardOptions,
): string {
  const rows = collectStep1to1RulerRows([], callout);
  return build1to1RulerCardSvg(rows, pxPerMm, opts);
}

/**
 * Draws a `1:1` coaxial assembly-position callout on a 2D Canvas via the unified Ruler Card renderer.
 */
export function drawCoaxialPositionCalloutCanvas(
  ctx: CanvasRenderingContext2D,
  callout: CoaxialPositionCallout,
  x: number,
  y: number,
  pxPerMm: number,
  opts?: RulerCardOptions,
): { w: number; h: number } {
  const rows = collectStep1to1RulerRows([], callout);
  return draw1to1RulerCardCanvas(ctx, rows, x, y, pxPerMm, opts);
}

export interface MultiPart1to1Item {
  badge: PartLengthBadge;
  colorHex: string;
}

/**
 * Renders a `1:1` comparison strip stacking 1..4 color-matched axles/bars/beams
 * via the unified Ruler Card renderer.
 */
export function buildMultiPart1to1CardSvg(
  items: ReadonlyArray<MultiPart1to1Item>,
  pxPerMm = 3.78,
  opts?: RulerCardOptions,
): string {
  if (!items.length) return '';
  const rows = collectStep1to1RulerRows(items, null);
  return build1to1RulerCardSvg(rows, pxPerMm, opts);
}

/**
 * Canvas 2D renderer for the unified multi-part `1:1` ruler card (PDF export parity).
 */
export function drawMultiPart1to1CardCanvas(
  ctx: CanvasRenderingContext2D,
  items: ReadonlyArray<MultiPart1to1Item>,
  x: number,
  y: number,
  pxPerMm = 3.78,
  opts?: RulerCardOptions,
): { w: number; h: number } {
  if (!items.length) return { w: 0, h: 0 };
  const rows = collectStep1to1RulerRows(items, null);
  return draw1to1RulerCardCanvas(ctx, rows, x, y, pxPerMm, opts);
}


