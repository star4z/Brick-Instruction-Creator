/**
 * Self-Contained Interactive 3D HTML Instruction Viewer Exporter
 *
 * Generates a single offline-capable .html file (zero external CDN scripts)
 * modeled after interactive 3D brick builder apps:
 * - Free 360° orbit rotation, 2-finger/wheel zoom, and pan on EVERY 3D page
 * - Includes all manual pages (Cover, Section Dividers, Submodels, Build Steps,
 *   Divider Pages, Build Complete, Parts List, and Back Cover) — making even
 *   editorial pages like Cover and Build Complete rotatable in 3D!
 * - Deduplicated GPU-cached part geometry + embedded decal textures
 * - Full static HTML+CSS fallback (#noJsFallback) rendered by default so viewers
 *   that disable JavaScript (such as iOS Quick Look in Files/Mail/AirDrop) still
 *   display the complete illustrated manual instead of a blank screen, with a clear
 *   prompt to open in a browser for interactive 3D controls.
 * - Direct link back to Brick Instruction Creator
 */

import { BRAND_LOGO_SVG_BODY } from '../runtime/catalog';
import { computeProportionalPliLayout, PLI_NOMINAL_REF_LDU } from '../engine/pliProportional';

export const DEFAULT_EDITOR_URL = 'https://cindercube.net/brickworks/';
export const TOOL_DISPLAY_NAME = 'Brick Instruction Creator';

export interface NavigatorLike {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
}

export interface IosHtmlExportWarningSpec {
  tone: 'warning';
  title: string;
  message: string;
  detail: string;
  confirmLabel: string;
  cancelLabel: string;
}

/**
 * Returns true on iPhone, iPad, iPod, and iPadOS 13+ desktop-mode Safari
 * (`platform === 'MacIntel'` with multi-touch).
 */
export function isIosDevice(
  nav: NavigatorLike | null | undefined = typeof navigator !== 'undefined' ? navigator : undefined,
): boolean {
  if (!nav) return false;
  const ua = nav.userAgent || '';
  if (/iPad|iPhone|iPod/i.test(ua)) return true;
  if (nav.platform === 'MacIntel' && (nav.maxTouchPoints || 0) > 1) return true;
  return false;
}

/**
 * Builds the warning dialog spec shown on iOS/iPadOS when the user selects
 * Interactive HTML Export. Returns `null` on non-iOS platforms.
 */
export function getIosHtmlExportWarningDialog(
  nav?: NavigatorLike | null,
): IosHtmlExportWarningSpec | null {
  if (!isIosDevice(nav)) return null;
  return {
    tone: 'warning',
    title: 'Not Viewable on iOS',
    message:
      'Interactive 3D HTML files cannot be viewed directly on iOS or iPadOS (Files, Mail, Messages, and Safari block scripts in local HTML files).',
    detail:
      'Use Preview to view and test it right here on iOS, export a PDF to view offline, or export anyway to share to a Mac, Windows PC, or Android device.',
    confirmLabel: 'Export Anyway',
    cancelLabel: 'Cancel',
  };
}

export interface InteractiveTexDraw {
  k: string;   // texture key in payload.textures
  tp: string;  // base64 Float32Array positions
  tn: string;  // base64 Float32Array normals
  uv: string;  // base64 Float32Array uvs
  tc: string;  // base64 Uint8Array RGBA
}

export interface InteractivePartPrototype {
  tp: string;  // base64 Float32Array tri positions
  tn: string;  // base64 Float32Array tri normals
  tc: string;  // base64 Uint8Array tri RGBA
  oc: number;  // opaque vertex count
  xc: number;  // transparent vertex count
  lp: string;  // base64 Float32Array line positions
  lc: string;  // base64 Uint8Array line RGBA
  td?: InteractiveTexDraw[];
  b: [number, number, number, number, number, number]; // local AABB [minX,minY,minZ,maxX,maxY,maxZ]
}

export interface InteractivePartPlacement {
  k: number;   // index into payload.prototypes
  x: number;
  y: number;
  z: number;
  m?: number[]; // 9-float 3x3 rotation matrix (omitted when identity)
}

export interface InteractivePliEntry {
  partId: string;
  name: string;
  qty: number;
  thumb: string;
  /** Stable `${ldrawFile}:${colorCode}` key shared by Parts List entries and step PLI entries. */
  key?: string;
  colorName?: string;
  colorHex?: string;
  /** Optional official length badge (`(4)` circle for axles/bars, `[5]` square for liftarms/beams). */
  lengthBadge?: { label: string; shape: 'circle' | 'square' } | null;
  /** Optional equal-scale display pixel size so all parts in the PLI are 1:1 with each other. */
  thumbPx?: number;
  /** True when this PLI entry represents a completed submodel being attached. */
  isSubmodel?: boolean;
  /** Projected orthographic frustum width in LDU for proportional PLI sizing. */
  projW?: number;
  /** Projected orthographic frustum height in LDU for proportional PLI sizing. */
  projH?: number;
}

export interface InteractiveArrowSpec {
  box: {
    min: [number, number, number];
    max: [number, number, number];
    center: [number, number, number];
  };
  offset: [number, number, number];
  arrowTo?: [number, number, number] | null;
  throughGuideTo?: [number, number, number] | null;
  extraSegments?: Array<{ from: [number, number, number]; to: [number, number, number]; isGuideLine?: boolean; color?: string }> | null;
  suppressPrimary?: boolean;
  color?: string;
}

export interface InteractivePlayFeatureAnim {
  type: 'translate' | 'rotate';
  offset?: [number, number, number];
  pivot?: [number, number, number];
  axis?: [number, number, number];
  angleDeg?: number;
  mode?: 'oscillate' | 'spin';
}

export interface InteractivePlayFeatureArrow {
  kind: 'hinge' | 'rotate' | 'detach' | 'couple';
  anchor: [number, number, number];
  axis: [number, number, number];
  tangent?: [number, number, number];
  spanLdu: number;
  startAngleDeg?: number;
  endAngleDeg?: number;
  headAtStart?: boolean;
  headAtEnd?: boolean;
  color?: string;
}

export interface InteractiveSceneSpec {
  prevPartIdx: number[];
  newPartIdx: number[];
  /** Per-part 3D placement offset vectors (parallel to newPartIdx) for animated offset preview. */
  newPartOffsets?: Array<[number, number, number]>;
  /** Optional hinge/pose rotation animation around pivot and axis (from previous pose at t=1 to rotated pose at t=0). */
  poseRotation?: {
    pivot: [number, number, number];
    axis: [number, number, number];
    angleDeg: number;
  };
  /** Optional closeup framing bounds (e.g., zoomed Play Feature mechanisms). */
  focusBounds?: {
    center: [number, number, number];
    radius: number;
  };
  /** Optional continuous/oscillating Play Feature animation applied to `newPartIdx`. */
  playFeatureAnim?: InteractivePlayFeatureAnim;
  /** Optional 3D Play Feature motion arrow rendered with active placement arrow style settings. */
  playFeatureArrow?: InteractivePlayFeatureArrow;
  /** True when this scene is a Play Feature demonstration step (full-color finished model). */
  isPlayFeature?: boolean;
  az: number;
  el: number;
  zoom: number;
  hero?: boolean;
  arrows?: Array<{ from: [number, number, number]; to: [number, number, number]; isGuideLine?: boolean; color?: string }>;
  arrowSpecs?: InteractiveArrowSpec[];
}

export interface InteractiveStepScene extends InteractiveSceneSpec {
  stepId: string;
  stepNum: number;
  label: string;
  rotationCue?: string;
  rotationCueKind?: 'none' | 'yaw_90_cw' | 'yaw_90_ccw' | 'yaw_180' | 'flip_vertical';
  pli: InteractivePliEntry[];
  /** Optional unified 1:1 Ruler Card SVG (parts + coaxial position) for this step. */
  rulerCardSvg?: string;
  subLabel?: string;
  isSubmodelStep?: boolean;
  submodelThumbKey?: string;
  submodelRepeat?: number;
  inlineCalloutThumbKey?: string;
  inlineCalloutStepThumbKeys?: string[];
  inlineCalloutRepeat?: number;
  previewUrl?: string; // Static preview fallback image for JS-disabled viewers (e.g., iOS Quick Look)
}

export interface InteractiveViewerPage {
  id: string;
  kind: 'cover' | 'section_divider' | 'submodel_page' | 'steps' | 'divider' | 'play_features' | 'complete' | 'bom' | 'back';
  num: number;
  label: string;
  chapterName?: string;
  title?: string;
  subtitle?: string;
  note?: string;
  badge?: string;
  bagNumber?: number;
  previewUrl?: string; // Static preview fallback image for JS-disabled viewers (e.g., iOS Quick Look)
  scene?: InteractiveSceneSpec;
  steps?: InteractiveStepScene[];
  bomItems?: InteractivePliEntry[];
  /** Optional custom page background image (Build Complete / Back Cover), as a data URL. */
  bgSrc?: string;
  /** Optional Build Complete celebration artwork (fireworks / starburst SVG markup). */
  celebrationSvg?: string;
  /** Parts List minimum cell size in inches (CSS px = in × 96). */
  bomMinCellIn?: number;
  bomFormat?: 'grid' | 'table';
  bomFields?: Array<'image' | 'qty' | 'name' | 'partId' | 'color'>;
}

export interface InteractiveViewerTheme {
  bg: string;
  bgEnd?: string;
  bgType?: 'solid' | 'gradient';
  bgAngle?: number;
  text: string;
  muted: string;
  accent: string;
  pliBg: string;
  pliBorder: string;
  calloutBg: string;
  calloutBorder: string;
  /** CSS font stack for headings, step numbers & counts (theme heading font). */
  headingFont?: string;
  /** CSS font stack for body text & labels (theme body font). */
  bodyFont?: string;
  /** Optional embedded custom uploaded font faces referenced by this theme. */
  customFontFaces?: Array<{
    family: string;
    format: 'woff2' | 'woff' | 'truetype' | 'opentype';
    dataUrl: string;
  }>;
  isDark: boolean;
}

const DEFAULT_VIEWER_FONT_STACK = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const SAFE_EMBED_FONT_FAMILY_RE = /^BIW User uf_[a-zA-Z0-9_-]{3,48}$/;
const SAFE_EMBED_FONT_DATA_URL_RE =
  /^data:(?:font\/(?:woff2|woff|ttf|otf)|application\/(?:font-woff2?|x-font-(?:ttf|otf|woff)|octet-stream));base64,[A-Za-z0-9+/=]+$/;

/**
 * Restricts a CSS font-family stack to safe characters so it can be embedded
 * in an inline `<style>` block without breaking out of the declaration.
 */
export function sanitizeFontStack(value: unknown, fallback = DEFAULT_VIEWER_FONT_STACK): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/[^A-Za-z0-9 ,"'_-]/g, '').trim().slice(0, 300);
  return cleaned || fallback;
}

function buildCustomFontFacesCss(
  faces: InteractiveViewerTheme['customFontFaces'],
): string {
  if (!Array.isArray(faces) || faces.length === 0) return '';
  const rules: string[] = [];
  for (const f of faces) {
    if (!f || typeof f !== 'object') continue;
    if (!SAFE_EMBED_FONT_FAMILY_RE.test(f.family)) continue;
    if (f.format !== 'woff2' && f.format !== 'woff' && f.format !== 'truetype' && f.format !== 'opentype') continue;
    if (!SAFE_EMBED_FONT_DATA_URL_RE.test(f.dataUrl)) continue;
    rules.push(
      `  @font-face { font-family: "${f.family}"; font-style: normal; font-weight: 100 900; font-display: swap; src: url("${f.dataUrl}") format("${f.format}"); }`,
    );
  }
  return rules.length > 0 ? `${rules.join('\n')}\n` : '';
}

export interface InteractiveHtmlPayload {
  version: 1;
  title: string;
  subtitle?: string;
  author?: string;
  editorUrl: string;
  totalPieces: number;
  totalSteps: number;
  /** When true, renders LEGO-style wordless iconography and numeric UI chrome. */
  wordless?: boolean;
  theme: InteractiveViewerTheme;
  highlightNew: boolean;
  highlightColor: string;
  arrowColor?: string;
  arrowStyle?: 'flat' | '3d';
  arrowOutlines?: boolean;
  arrowLighting?: boolean;
  fadePrev: boolean;
  fadeOpacity: number;
  /** When true, renders instruction steps with flat unlit colors (no lighting or specular shading). */
  unlit?: boolean;
  /** When true (default), renders inline PLI thumbnails proportionally to real physical part dimensions. */
  proportionalPli?: boolean;
  /** Manual-wide Parts Box scale multiplier (default 1.0, range 0.6..1.6). */
  pliScale?: number;
  /** When true, omits the static no-JS Quick Look HTML cards (used for live in-app preview). */
  skipStaticFallback?: boolean;
  prototypes: InteractivePartPrototype[];
  textures: Record<string, string>;
  /** Deduplicated finished-submodel preview thumbnails keyed by submodelThumbKey. */
  submodelThumbs?: Record<string, string>;
  parts: InteractivePartPlacement[];
  pages: InteractiveViewerPage[];
}

/**
 * Encodes a TypedArray (Float32Array or Uint8Array) to compact base64.
 */
export function encodeTypedArrayBase64(arr: Float32Array | Uint8Array): string {
  const bytes = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
  if (bytes.length === 0) return '';
  if (typeof btoa === 'function') {
    const parts: string[] = [];
    const chunk = 0x4000;
    for (let i = 0; i < bytes.length; i += chunk) {
      const slice = bytes.subarray(i, Math.min(i + chunk, bytes.length));
      parts.push(String.fromCharCode.apply(null, slice as unknown as number[]));
    }
    return btoa(parts.join(''));
  }
  return Buffer.from(bytes).toString('base64');
}

const SAFE_CSS_COLOR_RE =
  /^(?:#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+|1\.0+))?\s*\)|transparent)$/i;

function sanitizeExportCssColor(raw: string | undefined, fallback: string): string {
  const v = String(raw ?? '').trim();
  return SAFE_CSS_COLOR_RE.test(v) ? v : fallback;
}

function sanitizeExportHttpUrl(raw: string | undefined, fallback: string): string {
  const v = String(raw ?? '').trim();
  return /^https?:\/\//i.test(v) ? escapeHtmlText(v) : escapeHtmlText(fallback);
}

function sanitizeExportImageUrl(raw: string | undefined): string {
  const v = String(raw ?? '').trim();
  if (!/^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,[a-z0-9+/=\s]+$/i.test(v)) {
    return '';
  }
  return escapeHtmlText(v);
}

/**
 * Safely escapes HTML entities in text strings.
 */
export function escapeHtmlText(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Safely serializes JSON for embedding inside an inline <script> tag
 * without allowing premature </script> termination.
 */
export function serializeJsonForScriptTag(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/**
 * Generates a slugified download filename for the interactive viewer HTML.
 */
export function buildInteractiveHtmlFilename(title: string): string {
  const slug =
    String(title || 'manual')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'manual';
  return `${slug}-interactive-3d.html`;
}

/**
 * Builds the static, zero-JavaScript HTML manual view rendered by default.
 * In browsers with JS + WebGL, this view is hidden immediately on boot;
 * in iOS Quick Look (Files / Mail / AirDrop) or JS-disabled viewers, users see
 * the complete illustrated manual instead of an empty screen.
 */
function buildStaticFallbackHtml(payload: InteractiveHtmlPayload, safeEditorUrl: string): string {
  if (payload.skipStaticFallback) {
    return '<div id="noJsFallback" class="sf-root"></div>';
  }
  const wordless = Boolean(payload.wordless);
  const pgLabel = (n: number) => (wordless ? String(n) : `Page ${n}`);
  const rotSvg = (kind?: string) => {
    if (kind === 'flip_vertical') {
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10C5.3 5.7 8.4 3.5 12 3.5c3.4 0 6.3 2 7.2 5.6"/><polyline points="16.4 7.3 19.3 9.4 21.1 6.2"/><path d="M19.5 14c-.8 4.3-3.9 6.5-7.5 6.5-3.4 0-6.3-2-7.2-5.6"/><polyline points="7.6 16.7 4.7 14.6 2.9 17.8"/></svg>';
    }
    const mirror = kind === 'yaw_90_ccw' ? ' transform="translate(24 0) scale(-1 1)"' : '';
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g${mirror}><path d="M19.8 10.2A8.2 8.2 0 0 0 6.1 6.3L4.4 8"/><polyline points="4.4 4.2 4.4 8 8.2 8"/><path d="M4.2 13.8A8.2 8.2 0 0 0 17.9 17.7L19.6 16"/><polyline points="19.6 19.8 19.6 16 15.8 16"/></g></svg>`;
  };
  const brickIconSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5.5" width="4.8" height="4.4" rx="0.8"/><rect x="14.2" y="5.5" width="4.8" height="4.4" rx="0.8"/><rect x="2" y="9.5" width="20" height="9.5" rx="1.2"/></svg>';
  const qtyIconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5 17.5 17.5"/><path d="M17.5 6.5 6.5 17.5"/></svg>';
  const partIdIconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 9.5h14"/><path d="M5 14.5h14"/><path d="M10 4.5 8.5 19.5"/><path d="M15.5 4.5 14 19.5"/></svg>';
  const nameIconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h12"/><path d="M4 17h9"/></svg>';
  const colorIconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="7.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.8" fill="currentColor"/></svg>';
  const cards: string[] = [];

  for (const pg of payload.pages) {
    if (pg.kind === 'steps' && pg.steps && pg.steps.length > 0) {
      for (const st of pg.steps) {
        const sfPliScale = typeof payload.pliScale === 'number' && Number.isFinite(payload.pliScale) && payload.pliScale > 0
          ? Math.max(0.6, Math.min(1.6, payload.pliScale))
          : 1.0;
        const sfBaseThumbPx = Math.max(16, Math.round(32 * sfPliScale));
        const sfPropActive = payload.proportionalPli !== false && st.pli && st.pli.some((p) => !p.isSubmodel && p.projW && p.projH);
        const sfLayout = sfPropActive && st.pli
          ? computeProportionalPliLayout(
              st.pli.map((p) => ({ projW: p.projW || 48, projH: p.projH || 48 })),
              { baseThumbPx: sfBaseThumbPx, proportional: true },
            )
          : null;
        const pliHtml =
          st.pli && st.pli.length > 0
            ? `<div class="sf-pli">${st.pli
                .map(
                  (p, idx) => {
                    const dim = !p.isSubmodel && sfLayout ? sfLayout.items[idx] : null;
                    const imgStyle = dim
                      ? ` style="width:${dim.width}px;height:${dim.height}px"`
                      : (sfPliScale !== 1.0 ? ` style="width:${sfBaseThumbPx}px;height:${sfBaseThumbPx}px"` : '');
                    return `<div class="sf-pli-item">${
                      sanitizeExportImageUrl(p.thumb) ? `<img loading="lazy" src="${sanitizeExportImageUrl(p.thumb)}"${imgStyle} alt="${escapeHtmlText(p.name)}" />` : ''
                    }<div><strong>${p.qty}×</strong>${wordless ? '' : `<span>${escapeHtmlText(p.partId.toUpperCase())}</span>`}</div></div>`;
                  },
                )
                .join('')}</div>`
            : '';
        const showRot = Boolean(st.rotationCue || (st.rotationCueKind && st.rotationCueKind !== 'none'));
        cards.push(`
          <section class="sf-card">
            <div class="sf-card-head">
              <div class="sf-step-num">${st.stepNum}</div>
              <div class="sf-meta">
                ${wordless ? '' : `<div class="sf-ch">${escapeHtmlText(pg.chapterName || st.label)}</div>`}
                ${st.subLabel ? `<div class="sf-sub">${escapeHtmlText(st.subLabel)}</div>` : ''}
                ${showRot ? `<span class="sf-badge sf-rot-badge">${rotSvg(st.rotationCueKind)}${st.rotationCue ? `<span>${escapeHtmlText(st.rotationCue)}</span>` : ''}</span>` : ''}
              </div>
              <span class="sf-pg-num">${pgLabel(pg.num)}</span>
            </div>
            ${pliHtml}
            ${
              sanitizeExportImageUrl(st.previewUrl)
                ? `<img loading="lazy" class="sf-img" src="${sanitizeExportImageUrl(st.previewUrl)}" alt="${wordless ? String(st.stepNum) : `Step ${st.stepNum}`}" />`
                : ''
            }
          </section>`);
      }
    } else if (pg.kind === 'play_features' && pg.steps && pg.steps.length > 0) {
      for (const st of pg.steps) {
        cards.push(`
          <section class="sf-card sf-hero-card">
            <div class="sf-card-head">
              <div class="sf-meta">
                ${wordless ? '' : `<span class="sf-badge">${escapeHtmlText(pg.label || 'Play Features')}</span>`}
                ${wordless ? '' : `<h2 class="sf-h2">${escapeHtmlText(st.label || 'Play Feature')}</h2>`}
              </div>
              <span class="sf-pg-num">${pgLabel(pg.num)}</span>
            </div>
            ${
              sanitizeExportImageUrl(st.previewUrl)
                ? `<img loading="lazy" class="sf-img" src="${sanitizeExportImageUrl(st.previewUrl)}" alt="${escapeHtmlText(st.label || 'Play Feature')}" />`
                : ''
            }
          </section>`);
      }
    } else if (pg.kind === 'bom' && pg.bomItems && pg.bomItems.length > 0) {
      const fields = (pg.bomFields && pg.bomFields.length > 0)
        ? pg.bomFields
        : (wordless ? (['image', 'qty', 'partId'] as const) : (['image', 'qty', 'name', 'partId'] as const));
      const colHeaders: Record<string, string> = wordless
        ? {
            image: brickIconSvg,
            qty: qtyIconSvg,
            name: nameIconSvg,
            partId: partIdIconSvg,
            color: colorIconSvg,
          }
        : {
            image: 'Part',
            qty: 'Qty',
            name: 'Part Name',
            partId: 'Part ID',
            color: 'Color',
          };
      const renderColorChip = (b: InteractivePliEntry) => {
        const safeHex = b.colorHex ? sanitizeExportCssColor(b.colorHex, '') : '';
        const sw = safeHex
          ? `<span class="bom-swatch" style="background:${safeHex}"></span>`
          : '';
        return `<span class="bom-color-cell">${sw}<span>${escapeHtmlText(b.colorName || '')}</span></span>`;
      };
      const bodyHtml = pg.bomFormat === 'table'
        ? `<table class="sf-bom-table"><thead><tr>${fields
            .map((f) => `<th class="col-${f}">${wordless ? (colHeaders[f] || '') : escapeHtmlText(colHeaders[f] || f)}</th>`)
            .join('')}</tr></thead><tbody>${pg.bomItems
            .map(
              (b) =>
                `<tr>${fields
                  .map((f) => {
                    if (f === 'image') return `<td class="col-image">${sanitizeExportImageUrl(b.thumb) ? `<img loading="lazy" src="${sanitizeExportImageUrl(b.thumb)}" alt="${escapeHtmlText(b.name)}" />` : ''}</td>`;
                    if (f === 'qty') return `<td class="col-qty"><strong>${b.qty}×</strong></td>`;
                    if (f === 'name') return `<td class="col-name">${escapeHtmlText(b.name)}</td>`;
                    if (f === 'partId') return `<td class="col-partId"><code>${escapeHtmlText(b.partId)}</code></td>`;
                    return `<td class="col-color">${renderColorChip(b)}</td>`;
                  })
                  .join('')}</tr>`,
            )
            .join('')}</tbody></table>`
        : `<div class="sf-bom-grid">${pg.bomItems
            .map(
              (b) =>
                `<div class="sf-bom-item">${fields
                  .map((f) => {
                    if (f === 'image') return sanitizeExportImageUrl(b.thumb) ? `<img loading="lazy" src="${sanitizeExportImageUrl(b.thumb)}" alt="${escapeHtmlText(b.name)}" />` : '';
                    if (f === 'qty') return `<strong>${b.qty}×</strong>`;
                    if (f === 'name') return `<span>${escapeHtmlText(b.name)}</span>`;
                    if (f === 'partId') return `<small class="bom-mono">${escapeHtmlText(b.partId)}</small>`;
                    return `<small>${renderColorChip(b)}</small>`;
                  })
                  .join('')}</div>`,
            )
            .join('')}</div>`;
      const bomTitleHtml = wordless
        ? (pg.title ? `<h2 class="sf-h2">${escapeHtmlText(pg.title)}</h2>` : '')
        : `<h2 class="sf-h2">${escapeHtmlText(pg.title || 'Parts List')}</h2>`;
      cards.push(`
        <section class="sf-card">
          ${bomTitleHtml || pgLabel(pg.num)
            ? `<div class="sf-card-head">
            <div class="sf-meta">${bomTitleHtml}</div>
            <span class="sf-pg-num">${pgLabel(pg.num)}</span>
          </div>`
            : ''}
          ${bodyHtml}
        </section>`);
    } else {
      const headingText = pg.title !== undefined ? pg.title : (wordless ? '' : pg.label);
      const bagSvgHtml =
        wordless && pg.kind === 'section_divider' && pg.bagNumber
          ? `<svg width="42" height="50" viewBox="0 0 64 76" fill="none" aria-hidden="true" style="display:block;margin-bottom:4px"><path d="M12 4 L52 4 L56 14 L58 68 A4 4 0 0 1 54 72 L10 72 A4 4 0 0 1 6 68 L8 14 Z" fill="var(--pli-bg)" stroke="var(--accent)" stroke-width="3.2" stroke-linejoin="round"/><path d="M11 14 L53 14" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="9" r="2.2" fill="var(--accent)"/><text x="32" y="51" text-anchor="middle" font-size="${String(pg.bagNumber).length >= 2 ? 24 : 30}" font-weight="900" fill="var(--text)" font-family="inherit">${escapeHtmlText(String(pg.bagNumber))}</text></svg>`
          : '';
      cards.push(`
        <section class="sf-card sf-hero-card">
          <div class="sf-card-head">
            <div class="sf-meta">
              ${bagSvgHtml}
              ${pg.badge ? `<span class="sf-badge">${escapeHtmlText(pg.badge)}</span>` : ''}
              ${headingText ? `<h2 class="sf-h2">${escapeHtmlText(headingText)}</h2>` : ''}
              ${pg.subtitle ? `<p class="sf-desc">${escapeHtmlText(pg.subtitle)}</p>` : ''}
              ${pg.note ? `<p class="sf-desc">${escapeHtmlText(pg.note)}</p>` : ''}
            </div>
            <span class="sf-pg-num">${pgLabel(pg.num)}</span>
          </div>
          ${
            sanitizeExportImageUrl(pg.previewUrl)
              ? `<img loading="lazy" class="sf-img" src="${sanitizeExportImageUrl(pg.previewUrl)}" alt="${escapeHtmlText(headingText || String(pg.num))}" />`
              : ''
          }
          ${
            pg.kind === 'back'
              ? `<div style="margin-top:14px;text-align:center"><a class="sf-link-btn" href="${safeEditorUrl}" target="_blank" rel="noopener noreferrer">${wordless ? '↗' : `Open in ${TOOL_DISPLAY_NAME} ↗`}</a></div>`
              : ''
          }
        </section>`);
    }
  }

  return `
  <div id="noJsFallback" class="sf-root">
    <header class="sf-topbar">
      <div class="sf-brand">
        ${wordless
          ? `<span style="display:inline-flex;align-items:center;gap:6px">${brickIconSvg}<strong>${payload.totalPieces}</strong></span>`
          : `<h1>${escapeHtmlText(payload.title || TOOL_DISPLAY_NAME)}</h1><span>${payload.totalPieces} pieces · ${payload.totalSteps} steps</span>`}
      </div>
      <a class="sf-link-btn" href="${safeEditorUrl}" target="_blank" rel="noopener noreferrer">${wordless ? '↗' : `${TOOL_DISPLAY_NAME} ↗`}</a>
    </header>
    ${wordless ? '' : `<div class="sf-notice">
      <strong>Static Preview Mode</strong> — Interactive 3D rotation &amp; zoom require JavaScript (iOS Quick Look disables scripts in local HTML previews). Open this file in a web browser for full interactive 3D viewing.
    </div>`}
    <main class="sf-pages">
      ${cards.join('')}
    </main>
  </div>`;
}

/**
 * Generates the complete, self-contained, zero-dependency Interactive 3D HTML file.
 */
export function generateInteractiveHtmlDocument(payload: InteractiveHtmlPayload): string {
  const wordless = Boolean(payload.wordless);
  const safeTitle = escapeHtmlText(payload.title || TOOL_DISPLAY_NAME);
  const safeEditorUrl = sanitizeExportHttpUrl(payload.editorUrl, DEFAULT_EDITOR_URL);
  const t = payload.theme;
  const safeBg = sanitizeExportCssColor(t.bg, '#c8e1f8');
  const safeBgEnd = t.bgEnd ? sanitizeExportCssColor(t.bgEnd, safeBg) : '';
  const safeBgAngle = Number.isFinite(t.bgAngle) ? Math.max(-360, Math.min(360, Number(t.bgAngle))) : 180;
  const pageBgCss =
    t.bgType === 'gradient' && safeBgEnd
      ? `linear-gradient(${safeBgAngle}deg, ${safeBg}, ${safeBgEnd})`
      : safeBg;
  const safeText = sanitizeExportCssColor(t.text, '#0f172a');
  const safeMuted = sanitizeExportCssColor(t.muted, '#475569');
  const safeAccent = sanitizeExportCssColor(t.accent, '#0055bf');
  const safePliBg = sanitizeExportCssColor(t.pliBg, '#ffffff');
  const safePliBorder = sanitizeExportCssColor(t.pliBorder, '#cbd5e1');
  const safeCalloutBg = sanitizeExportCssColor(t.calloutBg, '#f8fafc');
  const safeCalloutBorder = sanitizeExportCssColor(t.calloutBorder, '#94a3b8');
  const bodyFontStack = sanitizeFontStack(t.bodyFont);
  const headingFontStack = sanitizeFontStack(t.headingFont, bodyFontStack);
  const customFontFacesCss = buildCustomFontFacesCss(t.customFontFaces);
  const hexLuma = (hex: string): number | null => {
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return null;
    const raw = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
    const r = parseInt(raw.slice(0, 2), 16);
    const g = parseInt(raw.slice(2, 4), 16);
    const b = parseInt(raw.slice(4, 6), 16);
    return 0.299 * r + 0.587 * g + 0.114 * b;
  };
  const bgLuma = hexLuma(safeBg);
  const textLuma = hexLuma(safeText);
  const effectiveIsDark = Boolean(t.isDark) || (bgLuma !== null && bgLuma < 128) || (textLuma !== null && textLuma > 180);
  const glassBg = effectiveIsDark ? 'rgba(24, 28, 38, 0.88)' : 'rgba(255, 255, 255, 0.90)';
  const glassBorder = effectiveIsDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(15, 23, 42, 0.14)';
  const glassText = effectiveIsDark ? '#f8fafc' : '#0f172a';
  const scrubTrack = effectiveIsDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(15, 23, 42, 0.16)';
  const showTopEditorLink = !payload.skipStaticFallback && !wordless;
  const topOffsetCss = showTopEditorLink ? 'calc(max(12px, env(safe-area-inset-top)) + 52px)' : 'max(12px, env(safe-area-inset-top))';
  const staticFallbackHtml = buildStaticFallbackHtml(payload, safeEditorUrl);

  // Strip static fallback preview URLs and embedded font binaries from the JS 3D payload to avoid duplicating bytes in RAM
  const { customFontFaces: _cf, ...runtimeTheme } = payload.theme;
  const runtimePayload: InteractiveHtmlPayload = {
    ...payload,
    editorUrl: /^https?:\/\//i.test(String(payload.editorUrl || '').trim())
      ? String(payload.editorUrl).trim()
      : DEFAULT_EDITOR_URL,
    theme: { ...runtimeTheme, isDark: effectiveIsDark },
    pages: payload.pages.map((pg) => {
      const { previewUrl: _p, steps, ...rest } = pg;
      return {
        ...rest,
        ...(steps
          ? {
              steps: steps.map(({ previewUrl: _sp, ...sRest }) => sRest),
            }
          : {}),
      };
    }),
  };
  const jsonPayload = serializeJsonForScriptTag(runtimePayload);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover" />
<title>${safeTitle} — Interactive 3D Instructions</title>
<style>
${customFontFacesCss}  :root {
    --page-bg: ${pageBgCss};
    --text: ${safeText};
    --muted: ${safeMuted};
    --accent: ${safeAccent};
    --pli-bg: ${safePliBg};
    --pli-border: ${safePliBorder};
    --border: ${safePliBorder};
    --surface: ${safePliBg};
    --callout-bg: ${safeCalloutBg};
    --callout-border: ${safeCalloutBorder};
    --glass-bg: ${glassBg};
    --glass-border: ${glassBorder};
    --glass-text: ${glassText};
    --scrub-track: ${scrubTrack};
    --font-body: ${bodyFontStack};
    --font-heading: ${headingFontStack};
  }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
  html, body {
    margin: 0; padding: 0; width: 100%; min-height: 100%;
    touch-action: manipulation;
    font-family: var(--font-body);
    background: var(--page-bg);
    color: var(--text);
  }
  button, [role="button"] { user-select: none; -webkit-user-select: none; }
  h1, h2, .sf-step-num, .sf-h2, .hero-title, .step-num-big, .pli-qty, .bom-qty {
    font-family: var(--font-heading);
  }
  /* Active 3D mode (enabled only when JavaScript + WebGL boot cleanly) */
  html.js-3d-active, html.js-3d-active body {
    height: 100%; height: 100dvh; overflow: hidden;
  }
  html.js-3d-active #noJsFallback { display: none; }
  #interactiveApp { display: none; }
  html.js-3d-active #interactiveApp { display: flex; }

  /* Static Fallback (shown automatically in iOS Quick Look & JS-disabled previews) */
  .sf-root {
    max-width: 820px; margin: 0 auto; padding: 14px 14px 48px;
    display: flex; flex-direction: column; gap: 14px;
  }
  .sf-topbar {
    display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
    padding: 12px 16px; border-radius: 20px;
    background: var(--glass-bg); border: 1px solid var(--glass-border);
  }
  .sf-brand h1 { margin: 0; font-size: 17px; font-weight: 800; line-height: 1.2; }
  .sf-brand span { font-size: 12px; color: var(--muted); font-weight: 600; }
  .sf-link-btn {
    display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 999px;
    background: var(--accent); color: #fff; text-decoration: none; font-size: 12px; font-weight: 700;
    white-space: nowrap;
  }
  .sf-notice {
    padding: 10px 14px; border-radius: 14px; font-size: 12px; line-height: 1.45;
    background: var(--callout-bg); border: 1px solid var(--callout-border); color: var(--text);
  }
  .sf-pages { display: flex; flex-direction: column; gap: 14px; }
  .sf-card {
    border-radius: 20px; padding: 14px;
    background: var(--glass-bg); border: 1px solid var(--glass-border);
    box-shadow: 0 6px 20px rgba(0,0,0,0.08);
  }
  .sf-card-head {
    display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 10px;
  }
  .sf-step-num { font-size: 28px; font-weight: 900; line-height: 1; letter-spacing: -0.03em; }
  .sf-meta { flex: 1; min-width: 0; }
  .sf-h2 { margin: 2px 0 0; font-size: 19px; font-weight: 900; line-height: 1.2; }
  .sf-ch { font-size: 12px; font-weight: 700; color: var(--muted); }
  .sf-sub { font-size: 11px; font-weight: 700; color: var(--accent); margin-top: 2px; }
  .sf-desc { margin: 4px 0 0; font-size: 13px; color: var(--muted); font-weight: 600; }
  .sf-pg-num { font-size: 11px; font-weight: 700; color: var(--muted); white-space: nowrap; }
  .sf-badge {
    display: inline-block; margin-top: 4px; padding: 2px 9px; border-radius: 999px;
    background: var(--accent); color: #fff; font-size: 10px; font-weight: 800;
  }
  .sf-pli {
    display: flex; flex-wrap: wrap; gap: 6px; padding: 8px; border-radius: 12px; margin-bottom: 10px;
    background: var(--pli-bg); border: 1px solid var(--pli-border);
  }
  .sf-pli-item {
    display: flex; align-items: center; gap: 5px; padding: 3px 6px; border-radius: 8px;
    background: rgba(127,127,127,0.08); font-size: 12px;
  }
  .sf-pli-item img { width: 32px; height: 32px; object-fit: contain; }
  .sf-pli-item strong { display: block; font-size: 12px; line-height: 1.1; }
  .sf-pli-item span { display: block; font-size: 10px; color: var(--muted); }
  .sf-img {
    display: block; width: 100%; max-height: 440px; object-fit: contain; border-radius: 12px; margin: 4px auto 0;
  }
  .sf-bom-grid {
    display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 8px;
  }
  .sf-bom-item {
    background: var(--pli-bg); border: 1px solid var(--pli-border); border-radius: 12px; padding: 8px;
    display: flex; flex-direction: column; align-items: center; text-align: center; gap: 3px; font-size: 11px;
  }
  .sf-bom-item img { width: 48px; height: 48px; object-fit: contain; }
  .sf-bom-item span { max-width: 100%; overflow-wrap: break-word; word-break: break-word; }
  .sf-bom-item small { font-size: 10px; color: var(--muted); }
  .bom-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  .bom-color-cell { display: inline-flex; align-items: center; gap: 5px; justify-content: center; }
  .bom-swatch { display: inline-block; width: 10px; height: 10px; border-radius: 999px; border: 1px solid rgba(127,127,127,0.45); flex-shrink: 0; }
  .sf-bom-table, .bom-table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
  .sf-bom-table th, .bom-table th { text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); padding: 7px 8px; border-bottom: 1.5px solid var(--pli-border); background: var(--pli-bg); }
  .sf-bom-table td, .bom-table td { padding: 6px 8px; border-bottom: 1px solid var(--pli-border); vertical-align: middle; }
  .sf-bom-table tr:nth-child(even) td, .bom-table tr:nth-child(even) td { background: rgba(127,127,127,0.05); }
  .sf-bom-table td.col-image, .bom-table td.col-image, .sf-bom-table th.col-image, .bom-table th.col-image { text-align: center; width: 54px; }
  .sf-bom-table td.col-image img, .bom-table td.col-image img { width: 34px; height: 34px; object-fit: contain; display: block; margin: 0 auto; }
  .sf-bom-table td.col-qty, .bom-table td.col-qty, .sf-bom-table th.col-qty, .bom-table th.col-qty { text-align: right; white-space: nowrap; }
  .sf-bom-table td.col-partId code, .bom-table td.col-partId code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; color: var(--muted); }
  .bom-table tbody tr { cursor: pointer; transition: opacity 150ms ease; }

  /* Interactive 3D App Styles */
  .app {
    position: relative; width: 100%; height: 100%; flex-direction: column; overflow: hidden;
  }
  .stage-wrap {
    position: relative; flex: 1; min-height: 0; width: 100%; height: 100%; overflow: hidden;
  }
  .celebration-layer { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
  .celebration-layer svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  canvas#glStage {
    position: absolute; inset: 0; width: 100%; height: 100%; display: block;
    touch-action: none; cursor: grab;
    user-select: none; -webkit-user-select: none;
  }
  canvas#glStage:active { cursor: grabbing; }
  .glass {
    background: var(--glass-bg);
    color: var(--glass-text);
    border: 1px solid var(--glass-border);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    box-shadow: 0 8px 28px rgba(0,0,0,0.16);
  }
  .topbar {
    position: fixed; top: max(12px, env(safe-area-inset-top)); left: 12px; right: 12px; z-index: 20;
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    pointer-events: none;
  }
  .topbar > * { pointer-events: auto; }
  .pill {
    display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 14px;
    border-radius: 999px; font-size: 13px; font-weight: 700; color: var(--glass-text);
    text-decoration: none; cursor: pointer; transition: transform 120ms ease, opacity 120ms ease;
    border: 1px solid var(--glass-border);
    background: var(--glass-bg);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    box-shadow: 0 6px 20px rgba(0,0,0,0.14);
  }
  .pill:active { transform: scale(0.97); }
  .pill.primary { background: var(--accent); color: #fff; border-color: transparent; }
  .title-pill { max-width: min(50vw, 320px); overflow: hidden; }
  .title-pill span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .editor-link { font-size: 12px; font-weight: 600; opacity: 0.92; max-width: min(46vw, 240px); overflow: hidden; }
  .editor-link span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .editor-link:hover { opacity: 1; }

  .hero-overlay {
    position: fixed; top: ${topOffsetCss}; left: 50%; transform: translateX(-50%); z-index: 15;
    width: min(calc(100vw - 116px), 520px); text-align: center; pointer-events: none;
    display: flex; flex-direction: column; align-items: center; gap: 6px;
  }
  .hero-badge {
    display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px;
    background: var(--accent); color: #fff; font-size: 11px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase;
    box-shadow: 0 4px 14px rgba(0,0,0,0.16);
  }
  .hero-title {
    margin: 0; font-size: clamp(20px, 4.2vw, 34px); font-weight: 900; letter-spacing: -0.02em; line-height: 1.12;
    text-shadow: 0 2px 14px rgba(0,0,0,0.12);
    overflow-wrap: break-word;
  }
  .hero-sub {
    margin: 0; font-size: 13px; font-weight: 600; color: var(--muted); max-width: 420px;
  }
  .hero-cta-row {
    margin-top: 8px; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; pointer-events: auto;
  }

  .step-hud {
    position: fixed; top: ${topOffsetCss}; left: 12px; z-index: 15;
    display: flex; flex-direction: column; align-items: flex-start; gap: 6px;
    max-width: min(calc(100vw - 68px), 420px); pointer-events: none;
  }
  .step-hud > * { pointer-events: auto; }
  .step-header-card {
    display: flex; align-items: center; gap: 10px; padding: 2px 4px;
    color: var(--text);
  }
  .step-num-big {
    font-size: 32px; font-weight: 900; line-height: 1; letter-spacing: -0.03em;
    color: var(--text);
    text-shadow: 0 2px 10px rgba(0,0,0,0.28);
  }
  .step-meta { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .step-chapter { font-size: 11px; font-weight: 700; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 220px; }
  .sf-rot-badge {
    display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px;
    font-size: 13px; font-weight: 800; box-shadow: 0 3px 10px rgba(0,0,0,0.16);
  }
  .step-cue {
    display: inline-flex; align-items: center; gap: 7px; padding: 0;
    background: transparent; color: var(--text); border: none;
    font-size: 13px; font-weight: 800; width: fit-content; box-shadow: none;
  }
  .step-cue-icon {
    width: 30px; height: 30px; border-radius: 999px;
    background: color-mix(in srgb, var(--accent) 16%, transparent); color: var(--accent);
    display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
  }

  .submodel-pill {
    display: inline-flex; align-items: center; gap: 6px; padding: 4px 7px; border-radius: 12px;
    background: var(--callout-bg); border: 1.5px solid var(--callout-border); color: var(--text);
    width: fit-content;
    box-shadow: 0 3px 10px rgba(0,0,0,0.16);
  }
  .submodel-pill img { width: 46px; height: 34px; object-fit: contain; display: block; }
  .submodel-pill .submodel-rep {
    padding: 2px 7px; border-radius: 999px; background: var(--accent); color: #fff;
    font-size: 11px; font-weight: 900; line-height: 1.1;
  }

  .pli-panel {
    border-radius: 14px; padding: 6px 8px; max-width: min(calc(100vw - 68px), 420px); max-height: 22vh; overflow-y: auto;
    background: var(--pli-bg); border: 1.5px solid var(--pli-border);
    box-shadow: 0 8px 24px rgba(0,0,0,0.14);
  }
  .pli-panel.is-submodel {
    border-color: var(--callout-border);
    background: var(--callout-bg);
  }
  .pli-grid { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .pli-item {
    display: flex; align-items: center; gap: 5px; padding: 3px 6px; border-radius: 9px;
    background: rgba(127,127,127,0.08);
  }
  .pli-item img { width: 30px; height: 30px; object-fit: contain; display: block; }
  .pli-item.is-submodel img { width: 46px; height: 36px; }
  .pli-qty { font-size: 13px; font-weight: 800; line-height: 1; }
  .pli-id { font-size: 10px; color: var(--muted); font-weight: 600; }

  .cam-tools {
    position: fixed; right: 12px; top: ${topOffsetCss}; z-index: 15;
    display: flex; flex-direction: column; gap: 6px;
  }
  .tool-btn {
    width: 38px; height: 38px; border-radius: 999px; border: 1px solid var(--glass-border);
    background: var(--glass-bg); color: var(--glass-text); font-size: 15px; font-weight: 800;
    display: flex; align-items: center; justify-content: center; cursor: pointer;
    backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
    box-shadow: 0 4px 14px rgba(0,0,0,0.14);
  }
  .tool-btn.active { background: var(--accent); color: #fff; border-color: transparent; }

  .bottom-dock {
    position: fixed; bottom: max(14px, env(safe-area-inset-bottom)); left: 50%; transform: translateX(-50%); z-index: 20;
    width: min(94vw, 580px); border-radius: 26px; padding: 8px 10px 10px;
    display: flex; flex-direction: column; gap: 8px;
  }
  .dock-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
  .nav-btn {
    height: 44px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--glass-border);
    background: transparent; color: var(--glass-text); font-size: 14px; font-weight: 700; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center; gap: 5px; flex-shrink: 0;
  }
  .nav-btn.icon-only { width: 44px; padding: 0; }
  .nav-btn.primary { background: var(--accent); color: #fff; border-color: transparent; }
  .nav-btn:disabled { opacity: 0.34; cursor: default; }
  .page-btn {
    flex: 1; min-width: 0; height: 44px; border: none; background: transparent; color: var(--glass-text);
    font-size: 13px; font-weight: 700; cursor: pointer; border-radius: 999px; padding: 0 8px;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .page-btn:hover { background: rgba(127,127,127,0.12); }
  .scrubber {
    -webkit-appearance: none; appearance: none;
    width: 100%; height: 5px; border-radius: 999px; outline: none; cursor: pointer; margin: 2px 0;
    background: linear-gradient(to right, var(--accent) var(--scrub-pct, 0%), var(--scrub-track) var(--scrub-pct, 0%));
  }
  .scrubber::-webkit-slider-thumb {
    -webkit-appearance: none; appearance: none;
    width: 16px; height: 16px; border-radius: 999px;
    background: var(--accent); border: 2px solid var(--glass-text);
    box-shadow: 0 1px 5px rgba(0,0,0,0.35); cursor: pointer;
  }
  .scrubber::-moz-range-thumb {
    width: 16px; height: 16px; border-radius: 999px;
    background: var(--accent); border: 2px solid var(--glass-text);
    box-shadow: 0 1px 5px rgba(0,0,0,0.35); cursor: pointer;
  }

  .flat-view {
    position: absolute; inset: 0; z-index: 16; overflow-y: auto; padding: 14px 16px 116px;
    display: none;
  }
  .flat-view.open { display: block; }
  .flat-jump {
    position: absolute; right: 14px; z-index: 17; width: 38px; height: 38px; border-radius: 999px;
    display: flex; align-items: center; justify-content: center; color: var(--accent); cursor: pointer;
  }
  .flat-jump[hidden] { display: none; }
  .flat-jump-top { top: 14px; }
  .flat-jump-bottom { bottom: 112px; }
  .flat-inner { max-width: 920px; margin: 0 auto; }
  /* Manual-style BOM sheet: a single paper sheet; borderless cells with the quantity in the
     heading font beneath each part, mirroring the printed manual page. */
  /* Matches the manual's end-of-manual BOM: parts sit directly on the page background (no parts-box fill).
     Columns pack as many cells per row as fit at the configured minimum cell size. */
  .bom-grid {
    display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--bom-min-cell, 48px), 1fr)); gap: 4px 2px; margin-top: 14px;
  }
  .bom-card {
    min-width: 0; padding: 2px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; text-align: center; gap: 2px;
  }
  .bom-card img { width: 100%; max-width: 72px; aspect-ratio: 1; object-fit: contain; }
  .bom-qty { font-size: 13px; font-weight: 900; line-height: 1.1; }
  .bom-name { font-size: 9px; font-weight: 600; line-height: 1.2; max-width: 100%; overflow-wrap: break-word; word-break: break-word; }
  .bom-sub { font-size: 8px; color: var(--muted); max-width: 100%; overflow-wrap: anywhere; }
  .divider-card { max-width: 520px; margin: 12vh auto 0; padding: 32px 24px; border-radius: 28px; text-align: center; }

  .drawer-backdrop {
    position: fixed; inset: 0; z-index: 40; background: rgba(0,0,0,0.45);
    display: none; align-items: flex-end; justify-content: center; padding: 12px;
  }
  .drawer-backdrop.open { display: flex; }
  .drawer {
    width: min(96vw, 520px); max-height: 76vh; border-radius: 26px; overflow: hidden;
    display: flex; flex-direction: column;
  }
  .drawer-head {
    padding: 14px 16px; border-bottom: 1px solid var(--glass-border);
    display: flex; align-items: center; justify-content: space-between; font-weight: 800; font-size: 14px; flex-shrink: 0;
  }
  .drawer-body {
    position: relative; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; overflow: hidden;
  }
  .drawer-list { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 6px; }
  .drawer-jump {
    position: absolute; left: 50%; transform: translateX(-50%); z-index: 4;
    width: 34px; height: 34px; border-radius: 999px;
    display: flex; align-items: center; justify-content: center;
    color: var(--accent); cursor: pointer;
  }
  .drawer-jump[hidden] { display: none; }
  .drawer-jump-top { top: 8px; }
  .drawer-jump-bottom { bottom: 8px; }
  .drawer-item {
    display: flex; align-items: center; gap: 10px;
    width: 100%; padding: 6px 10px; border-radius: 14px; border: 1px solid var(--glass-border);
    background: transparent; color: var(--glass-text); font-size: 13px; font-weight: 700; cursor: pointer; text-align: left;
  }
  .drawer-item.active { background: var(--accent); color: #fff; border-color: transparent; }
  .drawer-thumb {
    width: 56px; height: 42px; border-radius: 8px; flex-shrink: 0; overflow: hidden;
    background: var(--page-bg); border: 1px solid var(--glass-border);
    display: inline-flex; align-items: center; justify-content: center; color: var(--muted);
  }
  .drawer-item.active .drawer-thumb { border-color: rgba(255,255,255,0.35); }
  .drawer-thumb img { width: 100%; height: 100%; object-fit: contain; display: block; }
  .drawer-sub-preview {
    width: 30px; height: 24px; border-radius: 6px; flex-shrink: 0; overflow: hidden;
    background: var(--callout-bg); border: 1px solid var(--callout-border);
    display: inline-flex; align-items: center; justify-content: center;
  }
  .drawer-item.active .drawer-sub-preview { border-color: rgba(255,255,255,0.45); background: rgba(0,0,0,0.2); }
  .drawer-sub-preview img { width: 100%; height: 100%; object-fit: contain; display: block; }
  .drawer-part { display: inline-flex; align-items: center; gap: 4px; flex: none; margin-left: auto; }
  .drawer-part img { width: 34px; height: 34px; object-fit: contain; display: block; }
  .drawer-part b { font-family: var(--font-heading); font-size: 14px; font-weight: 900; }
  .drawer-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  @media (max-width: 600px) {
    .step-num-big { font-size: 28px; }
    .pli-panel { max-height: 20vh; }
    .dock-row { gap: 4px; }
    .nav-btn { height: 42px; padding: 0 12px; font-size: 13px; }
    .nav-btn.icon-only { width: 42px; padding: 0; }
  }

  .sr-only {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
  }
  .skip-link {
    position: fixed; top: 10px; left: 10px; z-index: 200;
    padding: 8px 14px; border-radius: 999px;
    background: var(--text); color: var(--bg); font-weight: 700; font-size: 13px;
    text-decoration: none; transform: translateY(-200%); opacity: 0;
  }
  .skip-link:focus, .skip-link:focus-visible {
    transform: translateY(0); opacity: 1;
    outline: 2px solid var(--accent); outline-offset: 2px;
  }
  :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
  @media (forced-colors: active) {
    .glass, .tool-btn, .nav-btn, .page-btn, .drawer, .drawer-item {
      border: 1px solid CanvasText !important;
    }
    :focus-visible { outline: 2px solid Highlight !important; }
  }
</style>
</head>
<body>
${staticFallbackHtml}

<div id="interactiveApp" class="app">
  <a class="skip-link" href="#mainStage">Skip to 3D manual</a>
  <div id="srStatus" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>
  ${showTopEditorLink ? `<header class="topbar" style="justify-content:flex-end">
    <a class="pill editor-link" href="${safeEditorUrl}" target="_blank" rel="noopener noreferrer" title="Open ${TOOL_DISPLAY_NAME}" aria-label="${TOOL_DISPLAY_NAME}">
      <span>${TOOL_DISPLAY_NAME} ↗</span>
    </a>
  </header>` : ''}

  <main id="mainStage" class="stage-wrap" tabindex="-1" aria-label="Interactive 3D manual stage">
    <div id="celebrationLayer" class="celebration-layer" aria-hidden="true" style="display:none"></div>
    <canvas id="glStage" tabindex="0" role="img" aria-label="Interactive 3D brick model view. Drag or use W, A, S, D keys to rotate, plus and minus to zoom, R to reset camera."></canvas>
    <div id="heroOverlay" class="hero-overlay" style="display:none"></div>
    <div id="stepHud" class="step-hud" style="display:none"></div>
    <div id="camTools" class="cam-tools" role="toolbar" aria-label="3D view tools" style="display:none">
      <button id="btnResetCam" class="tool-btn" type="button" title="Reset camera (R)" aria-label="Reset camera">↺</button>
      <button id="btnZoomIn" class="tool-btn" type="button" title="Zoom in (+)" aria-label="Zoom in">+</button>
      <button id="btnZoomOut" class="tool-btn" type="button" title="Zoom out (-)" aria-label="Zoom out">−</button>
      <button id="btnTogglePli" class="tool-btn" type="button" aria-pressed="true" title="Toggle parts list" aria-label="Toggle parts list" style="display:none">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="10.8" rx="1"/><path d="M4.8 8V6a.5.5 0 0 1 .5-.5h4.4a.5.5 0 0 1 .5.5v2"/><path d="M13.8 8V6a.5.5 0 0 1 .5-.5h4.4a.5.5 0 0 1 .5.5v2"/></svg>
      </button>
      <button id="btnXrayToggle" class="tool-btn" type="button" aria-pressed="true" title="${payload.highlightNew && !payload.fadePrev ? 'Outline new pieces' : (payload.highlightNew && payload.fadePrev ? 'Fade previous & outline new pieces' : 'Fade previous pieces')}" aria-label="${payload.highlightNew && !payload.fadePrev ? 'Outline new pieces' : (payload.highlightNew && payload.fadePrev ? 'Fade previous & outline new pieces' : 'Fade previous pieces')}" style="display:none">
        ${payload.highlightNew && !payload.fadePrev
          ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="11" height="11" rx="2" opacity="0.45"/><rect x="10" y="10" width="11" height="11" rx="2" stroke-width="2.6"/></svg>'
          : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="11" height="11" rx="2" stroke-dasharray="3 2.5" opacity="0.55"/><rect x="10" y="10" width="11" height="11" rx="2" fill="currentColor" fill-opacity="0.22"/></svg>'}
      </button>
      <button id="btnToggleExplode" class="tool-btn" type="button" aria-pressed="false" title="Toggle piece placement offset" aria-label="Toggle piece placement offset" style="display:none">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="m8 11 4 4 4-4"/><path d="M5 20h14"/></svg>
      </button>
    </div>
    <div id="flatView" class="flat-view"></div>
    <button id="btnFlatJumpTop" class="flat-jump flat-jump-top glass" type="button" title="Jump to top" aria-label="Jump to top" hidden>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>
    </button>
    <button id="btnFlatJumpBottom" class="flat-jump flat-jump-bottom glass" type="button" title="Jump to bottom" aria-label="Jump to bottom" hidden>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 7 7 7-7"/><path d="M12 5v14"/></svg>
    </button>
  </main>

  <footer id="bottomDock" class="bottom-dock glass">
    <nav class="dock-row" aria-label="Step navigation">
      <button id="btnFirst" class="nav-btn icon-only" type="button" title="First page" aria-label="First page">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 18-6-6 6-6"/><path d="M7 6v12"/></svg>
      </button>
      <button id="btnPrev" class="nav-btn primary" type="button" aria-label="Previous">${wordless ? '←' : '← Prev'}</button>
      <button id="btnPagePicker" class="page-btn" type="button" aria-haspopup="dialog" aria-expanded="false">${wordless ? '1' : 'Page 1'}</button>
      <button id="btnNext" class="nav-btn primary" type="button" aria-label="Next">${wordless ? '→' : 'Next →'}</button>
      <button id="btnLast" class="nav-btn icon-only" type="button" title="Last page" aria-label="Last page">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 18 6-6-6-6"/><path d="M17 6v12"/></svg>
      </button>
    </nav>
    <input id="pageScrubber" class="scrubber" type="range" min="0" max="0" value="0" aria-label="Jump to step" />
  </footer>

  <div id="drawerBackdrop" class="drawer-backdrop" role="dialog" aria-modal="true" aria-label="Pages and steps">
    <div class="drawer glass">
      <div class="drawer-head">
        <span>${wordless ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="7" height="7" rx="1.4"/><rect x="14" y="4" width="7" height="7" rx="1.4"/><rect x="3" y="13" width="7" height="7" rx="1.4"/><rect x="14" y="13" width="7" height="7" rx="1.4"/></svg>` : 'Pages &amp; Steps'}</span>
        <button id="btnCloseDrawer" class="nav-btn" type="button" aria-label="Close pages drawer" style="height:30px;padding:0 10px">✕</button>
      </div>
      <div class="drawer-body">
        <div id="drawerList" class="drawer-list"></div>
        <button id="btnDrawerJumpTop" class="drawer-jump drawer-jump-top glass" type="button" title="Jump to top" aria-label="Jump to top" hidden>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>
        </button>
        <button id="btnDrawerJumpBottom" class="drawer-jump drawer-jump-bottom glass" type="button" title="Jump to bottom" aria-label="Jump to bottom" hidden>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 7 7 7-7"/><path d="M12 5v14"/></svg>
        </button>
      </div>
    </div>
  </div>
</div>

<script>
(function() {
  try {
  const DATA = ${jsonPayload};
  const BRAND_LOGO_SVG_BODY_JS = ${JSON.stringify(BRAND_LOGO_SVG_BODY)};
  function b64ToBytes(b64) {
    if (!b64) return new Uint8Array(0);
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function b64ToF32(b64) {
    const bytes = b64ToBytes(b64);
    return new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >> 2);
  }
  function hexToRgb01(hex) {
    const clean = String(hex || '#ff2d55').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean.padEnd(6, '0');
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return [
      (Number.isNaN(r) ? 255 : r) / 255,
      (Number.isNaN(g) ? 45 : g) / 255,
      (Number.isNaN(b) ? 85 : b) / 255,
    ];
  }
  function esc(s) {
    return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function safeImgSrc(u) {
    const s = String(u || '').trim();
    return /^data:image\\/(?:png|jpeg|jpg|webp|gif|svg\\+xml);base64,[a-z0-9+/=\\s]+$/i.test(s) ? esc(s) : '';
  }

  function orthoMat4(l, r, b, t, n, f) {
    const o = new Float32Array(16);
    o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n);
    o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1;
    return o;
  }
  function lookAtMat4(eye, ctr, up) {
    let zx = eye[0]-ctr[0], zy = eye[1]-ctr[1], zz = eye[2]-ctr[2];
    let zl = Math.hypot(zx, zy, zz) || 1; zx/=zl; zy/=zl; zz/=zl;
    let xx = up[1]*zz - up[2]*zy, xy = up[2]*zx - up[0]*zz, xz = up[0]*zy - up[1]*zx;
    let xl = Math.hypot(xx, xy, xz) || 1; xx/=xl; xy/=xl; xz/=xl;
    const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
    const o = new Float32Array(16);
    o[0]=xx; o[1]=yx; o[2]=zx; o[3]=0;
    o[4]=xy; o[5]=yy; o[6]=zy; o[7]=0;
    o[8]=xz; o[9]=yz; o[10]=zz; o[11]=0;
    o[12]=-(xx*eye[0]+xy*eye[1]+xz*eye[2]);
    o[13]=-(yx*eye[0]+yy*eye[1]+yz*eye[2]);
    o[14]=-(zx*eye[0]+zy*eye[1]+zz*eye[2]);
    o[15]=1;
    return o;
  }
  function mulMat4(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        o[c*4+r] = a[0*4+r]*b[c*4+0] + a[1*4+r]*b[c*4+1] + a[2*4+r]*b[c*4+2] + a[3*4+r]*b[c*4+3];
      }
    }
    return o;
  }
  function partModelMat4(p) {
    const m = p.m || [1,0,0, 0,1,0, 0,0,1];
    return new Float32Array([
      m[0], m[3], m[6], 0,
      m[1], m[4], m[7], 0,
      m[2], m[5], m[8], 0,
      p.x,  p.y,  p.z,  1,
    ]);
  }
  function partNormMat3(p) {
    const m = p.m || [1,0,0, 0,1,0, 0,0,1];
    const c00 = m[4]*m[8] - m[5]*m[7];
    const c01 = -(m[3]*m[8] - m[5]*m[6]);
    const c02 = m[3]*m[7] - m[4]*m[6];
    const c10 = -(m[1]*m[8] - m[2]*m[7]);
    const c11 = m[0]*m[8] - m[2]*m[6];
    const c12 = -(m[0]*m[7] - m[1]*m[6]);
    const c20 = m[1]*m[5] - m[2]*m[4];
    const c21 = -(m[0]*m[5] - m[2]*m[3]);
    const c22 = m[0]*m[4] - m[1]*m[3];
    const det = m[0]*c00 + m[1]*c01 + m[2]*c02;
    const inv = Math.abs(det) > 1e-6 ? 1 / det : 1;
    return new Float32Array([
      c00*inv, c10*inv, c20*inv,
      c01*inv, c11*inv, c21*inv,
      c02*inv, c12*inv, c22*inv,
    ]);
  }

  const canvas = document.getElementById('glStage');
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, powerPreference: 'default' })
    || canvas.getContext('experimental-webgl', { antialias: true, alpha: true });
  if (!gl) return; // Keep #noJsFallback visible cleanly if WebGL is unavailable
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  }, false);
  canvas.addEventListener('webglcontextrestored', () => {
    try { requestDraw(); } catch (_) {}
  }, false);

  const cmp = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Shader compile failed');
    return s;
  };
  const lnk = (v, f) => {
    const p = gl.createProgram();
    gl.attachShader(p, cmp(gl.VERTEX_SHADER, v));
    gl.attachShader(p, cmp(gl.FRAGMENT_SHADER, f));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Program link failed');
    return p;
  };

  const vsTri = \`
    attribute vec3 aPos; attribute vec3 aNorm; attribute vec4 aCol;
    uniform mat4 uVP; uniform mat4 uModel; uniform mat3 uNormMat;
    varying vec3 vNorm; varying vec4 vCol;
    void main() {
      gl_Position = uVP * uModel * vec4(aPos, 1.0);
      vNorm = uNormMat * aNorm;
      vCol = aCol;
    }\`;
  const fsTri = \`
    precision mediump float;
    uniform float uHeroMode; uniform float uUnlit; uniform float uFadeMix; uniform vec3 uViewDir;
    varying vec3 vNorm; varying vec4 vCol;
    void main() {
      float nLen = length(vNorm);
      vec3 n = nLen > 1e-4 ? (vNorm / nLen) : vec3(0.0, 1.0, 0.0);
      if (!gl_FrontFacing) n = -n;
      vec3 base = mix(vCol.rgb, vec3(0.855, 0.871, 0.894), uFadeMix);
      if (uUnlit > 0.5) {
        gl_FragColor = vec4(base, vCol.a);
        return;
      }
      if (uHeroMode > 0.5) {
        vec3 v = normalize(uViewDir);
        vec3 keyDir = normalize(vec3(0.42, 0.86, 0.52));
        vec3 fillDir = normalize(vec3(-0.68, 0.38, 0.34));
        vec3 rimDir = normalize(vec3(-0.22, 0.58, -0.78));
        float diff = min(1.06, 0.50 + 0.14*n.y + 0.05*max(-n.y,0.0) + max(dot(n,keyDir),0.0)*0.44 + max(dot(n,fillDir),0.0)*0.18 + max(dot(n,rimDir),0.0)*0.12);
        float spec = pow(max(dot(n, normalize(keyDir+v)), 0.0), 42.0)*0.16 + pow(max(dot(n, normalize(rimDir+v)), 0.0), 26.0)*0.07;
        gl_FragColor = vec4(min(vec3(1.0), base * diff + vec3(spec)), vCol.a);
      } else {
        float key = max(dot(n, normalize(vec3(0.55, 0.85, 0.55))), 0.0);
        float fill = max(dot(n, normalize(vec3(-0.7, 0.35, -0.5))), 0.0);
        float shade = min(1.08, 0.50 + 0.15*n.y + key*0.44 + fill*0.18);
        gl_FragColor = vec4(base * shade, vCol.a);
      }
    }\`;

  const vsTex = \`
    attribute vec3 aPos; attribute vec3 aNorm; attribute vec2 aUv; attribute vec4 aCol;
    uniform mat4 uVP; uniform mat4 uModel; uniform mat3 uNormMat;
    varying vec3 vNorm; varying vec2 vUv; varying vec4 vCol;
    void main() {
      gl_Position = uVP * uModel * vec4(aPos, 1.0);
      vNorm = uNormMat * aNorm; vUv = aUv; vCol = aCol;
    }\`;
  const fsTex = \`
    precision mediump float;
    uniform sampler2D uTex; uniform float uUseTex; uniform float uFadeMix; uniform float uHeroMode; uniform float uUnlit; uniform vec3 uViewDir;
    varying vec3 vNorm; varying vec2 vUv; varying vec4 vCol;
    void main() {
      float nLen = length(vNorm);
      vec3 n = nLen > 1e-4 ? (vNorm / nLen) : vec3(0.0, 1.0, 0.0);
      if (!gl_FrontFacing) n = -n;
      vec3 base = mix(vCol.rgb, vec3(0.855, 0.871, 0.894), uFadeMix);
      if (uUseTex > 0.5 && vUv.x >= 0.0 && vUv.x <= 1.0 && vUv.y >= 0.0 && vUv.y <= 1.0) {
        vec4 d = texture2D(uTex, vUv);
        vec3 dr = mix(d.rgb, vec3(0.855, 0.871, 0.894), uFadeMix);
        base = mix(base, dr, d.a);
      }
      if (uUnlit > 0.5) {
        gl_FragColor = vec4(base, vCol.a);
        return;
      }
      if (uHeroMode > 0.5) {
        vec3 v = normalize(uViewDir);
        vec3 keyDir = normalize(vec3(0.42, 0.86, 0.52));
        vec3 fillDir = normalize(vec3(-0.68, 0.38, 0.34));
        vec3 rimDir = normalize(vec3(-0.22, 0.58, -0.78));
        float diff = min(1.06, 0.50 + 0.14*n.y + 0.05*max(-n.y,0.0) + max(dot(n,keyDir),0.0)*0.44 + max(dot(n,fillDir),0.0)*0.18 + max(dot(n,rimDir),0.0)*0.12);
        float spec = pow(max(dot(n, normalize(keyDir+v)), 0.0), 42.0)*0.16 + pow(max(dot(n, normalize(rimDir+v)), 0.0), 26.0)*0.07;
        gl_FragColor = vec4(min(vec3(1.0), base * diff + vec3(spec)), vCol.a);
      } else {
        float key = max(dot(n, normalize(vec3(0.55, 0.85, 0.55))), 0.0);
        float fill = max(dot(n, normalize(vec3(-0.7, 0.35, -0.5))), 0.0);
        float shade = min(1.08, 0.50 + 0.15*n.y + key*0.44 + fill*0.18);
        gl_FragColor = vec4(base * shade, vCol.a);
      }
    }\`;

  const vsLine = \`
    attribute vec3 aPos; attribute vec4 aCol;
    uniform mat4 uVP; uniform mat4 uModel;
    varying vec4 vCol;
    void main() {
      gl_Position = uVP * uModel * vec4(aPos, 1.0);
      gl_Position.z -= 0.00024;
      vCol = aCol;
    }\`;
  const fsLine = \`
    precision mediump float;
    uniform float uLineAlpha; uniform float uUseOverride; uniform vec3 uOverrideCol; uniform float uFadeMix;
    varying vec4 vCol;
    void main() {
      vec3 col = uUseOverride > 0.5 ? uOverrideCol : mix(vCol.rgb, vec3(0.75, 0.78, 0.82), uFadeMix * 0.85);
      gl_FragColor = vec4(col, vCol.a * uLineAlpha);
    }\`;

  const triProg = lnk(vsTri, fsTri);
  const texProg = lnk(vsTex, fsTex);
  const lineProg = lnk(vsLine, fsLine);
  const progs = {
    tri: {
      p: triProg,
      vp: gl.getUniformLocation(triProg, 'uVP'),
      model: gl.getUniformLocation(triProg, 'uModel'),
      nmat: gl.getUniformLocation(triProg, 'uNormMat'),
      hero: gl.getUniformLocation(triProg, 'uHeroMode'),
      unlit: gl.getUniformLocation(triProg, 'uUnlit'),
      fade: gl.getUniformLocation(triProg, 'uFadeMix'),
      vdir: gl.getUniformLocation(triProg, 'uViewDir'),
      pos: gl.getAttribLocation(triProg, 'aPos'),
      norm: gl.getAttribLocation(triProg, 'aNorm'),
      col: gl.getAttribLocation(triProg, 'aCol'),
    },
    tex: {
      p: texProg,
      vp: gl.getUniformLocation(texProg, 'uVP'),
      model: gl.getUniformLocation(texProg, 'uModel'),
      nmat: gl.getUniformLocation(texProg, 'uNormMat'),
      hero: gl.getUniformLocation(texProg, 'uHeroMode'),
      unlit: gl.getUniformLocation(texProg, 'uUnlit'),
      fade: gl.getUniformLocation(texProg, 'uFadeMix'),
      vdir: gl.getUniformLocation(texProg, 'uViewDir'),
      tex: gl.getUniformLocation(texProg, 'uTex'),
      useTex: gl.getUniformLocation(texProg, 'uUseTex'),
      pos: gl.getAttribLocation(texProg, 'aPos'),
      norm: gl.getAttribLocation(texProg, 'aNorm'),
      uv: gl.getAttribLocation(texProg, 'aUv'),
      col: gl.getAttribLocation(texProg, 'aCol'),
    },
    line: {
      p: lineProg,
      vp: gl.getUniformLocation(lineProg, 'uVP'),
      model: gl.getUniformLocation(lineProg, 'uModel'),
      alpha: gl.getUniformLocation(lineProg, 'uLineAlpha'),
      useOv: gl.getUniformLocation(lineProg, 'uUseOverride'),
      ovCol: gl.getUniformLocation(lineProg, 'uOverrideCol'),
      fade: gl.getUniformLocation(lineProg, 'uFadeMix'),
      pos: gl.getAttribLocation(lineProg, 'aPos'),
      col: gl.getAttribLocation(lineProg, 'aCol'),
    },
  };
  const glTextures = new Map();
  const emptyTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, emptyTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0,0,0,0]));

  const maxAttribs = Math.min(8, gl.getParameter(gl.MAX_VERTEX_ATTRIBS) || 8);
  function resetAttribs(enabledList) {
    for (let i = 0; i < maxAttribs; i++) {
      if (enabledList.indexOf(i) >= 0) gl.enableVertexAttribArray(i);
      else gl.disableVertexAttribArray(i);
    }
  }

  // Keep lightweight prototype metadata; lazily decode base64 -> TypedArray -> GPU VBO on demand
  // and drop CPU/base64 references immediately after upload to stay well under iOS Safari RAM limits.
  const decodedProtos = DATA.prototypes.map((pr) => ({
    oc: pr.oc || 0,
    xc: pr.xc || 0,
    hasLines: Boolean(pr.lp && pr.lp.length > 0),
    hasTd: Boolean(pr.td && pr.td.length > 0),
    b: pr.b || [-10, -10, -10, 10, 10, 10],
    raw: pr,
    gpu: null,
  }));
  DATA.prototypes = [];

  const partMats = DATA.parts.map((p) => ({
    k: p.k,
    m4: partModelMat4(p),
    n3: partNormMat3(p),
    x: p.x, y: p.y, z: p.z,
    m: p.m || [1,0,0, 0,1,0, 0,0,1],
  }));

  function computeSceneBounds(indices) {
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let i = 0; i < indices.length; i++) {
      const pm = partMats[indices[i]];
      if (!pm) continue;
      const pr = decodedProtos[pm.k];
      if (!pr) continue;
      const b = pr.b;
      const m = pm.m;
      const xs = [b[0], b[3]], ys = [b[1], b[4]], zs = [b[2], b[5]];
      for (let xi = 0; xi < 2; xi++) {
        for (let yi = 0; yi < 2; yi++) {
          for (let zi = 0; zi < 2; zi++) {
            const lx = xs[xi], ly = ys[yi], lz = zs[zi];
            const wx = m[0]*lx + m[1]*ly + m[2]*lz + pm.x;
            const wy = m[3]*lx + m[4]*ly + m[5]*lz + pm.y;
            const wz = m[6]*lx + m[7]*ly + m[8]*lz + pm.z;
            if (wx < minX) minX = wx; if (wx > maxX) maxX = wx;
            if (wy < minY) minY = wy; if (wy > maxY) maxY = wy;
            if (wz < minZ) minZ = wz; if (wz > maxZ) maxZ = wz;
          }
        }
      }
    }
    if (!Number.isFinite(minX)) return { center: [0, 0, 0], radius: 40 };
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5, cz = (minZ + maxZ) * 0.5;
    const radius = Math.max(22, Math.hypot(maxX - minX, maxY - minY, maxZ - minZ) * 0.5);
    return { center: [cx, cy, cz], radius };
  }

  for (const [k, dataUrl] of Object.entries(DATA.textures || {})) {
    const img = new Image();
    img.onload = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
      glTextures.set(k, tex);
      requestDraw();
    };
    img.src = dataUrl;
  }
  DATA.textures = {};

  function ensureProtoGpu(pr) {
    if (pr.gpu) return pr.gpu;
    const raw = pr.raw;
    if (!raw) return null;
    const mk = (arr) => {
      if (!arr || !arr.length) return null;
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      return b;
    };
    const tp = b64ToF32(raw.tp);
    const tn = b64ToF32(raw.tn);
    const tc = b64ToBytes(raw.tc);
    const lp = b64ToF32(raw.lp);
    const lc = b64ToBytes(raw.lc);
    const td = (raw.td || []).map((d) => {
      const dtp = b64ToF32(d.tp);
      const dtn = b64ToF32(d.tn);
      const duv = b64ToF32(d.uv);
      const dtc = b64ToBytes(d.tc);
      return {
        k: d.k,
        count: dtp.length / 3,
        tp: mk(dtp), tn: mk(dtn), uv: mk(duv), tc: mk(dtc),
      };
    });
    pr.gpu = {
      tp: mk(tp),
      tn: mk(tn),
      tc: mk(tc),
      lp: mk(lp),
      lc: mk(lc),
      lineCount: lp.length / 3,
      td,
    };
    pr.raw = null;
    return pr.gpu;
  }

  const viewerItems = [];
  for (let pi = 0; pi < DATA.pages.length; pi++) {
    const pg = DATA.pages[pi];
    if ((pg.kind === 'steps' || pg.kind === 'play_features') && Array.isArray(pg.steps) && pg.steps.length > 0) {
      for (let si = 0; si < pg.steps.length; si++) {
        viewerItems.push({ page: pg, pageIndex: pi, step: pg.steps[si], stepSlotIndex: si });
      }
    } else {
      viewerItems.push({ page: pg, pageIndex: pi, step: null, stepSlotIndex: 0 });
    }
  }

  // Activate interactive 3D UI now that WebGL + shaders + buffers initialized cleanly
  document.documentElement.classList.add('js-3d-active');
  const fallbackRootEl = document.getElementById('noJsFallback');
  if (fallbackRootEl) fallbackRootEl.remove();

  const STORAGE_KEY = 'biw_viewer_idx_' + String(DATA.title || 'manual').slice(0, 40);
  let curIdx = 0;
  try {
    const saved = Number(localStorage.getItem(STORAGE_KEY));
    if (Number.isFinite(saved) && saved >= 0 && saved < viewerItems.length) curIdx = saved;
  } catch {}
  let cam = { az: 38, el: 28, zoom: 1.0, panX: 0, panY: 0 };
  let targetCam = null;
  let activeScene = null;
  let activeBounds = { center: [0, 0, 0], radius: 40 };
  let showPli = true;
  const editorFadePrev = Boolean(DATA.fadePrev);
  const editorHighlightNew = Boolean(DATA.highlightNew);
  const emphasisMode = (editorFadePrev && editorHighlightNew)
    ? 'both'
    : (editorHighlightNew ? 'outline' : 'fade');
  let emphasisActive = editorFadePrev || editorHighlightNew;
  let explodeActive = false;
  let explodeT = 0;
  let targetExplodeT = 0;
  let pfAnimPlaying = false;
  let pfAnimPhase = 0;
  let pfAnimLastTs = 0;
  let pfAnimT = 1;
  const EXPLODE_ICON_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="m8 11 4 4 4-4"/><path d="M5 20h14"/></svg>';
  const POSE_REWIND_ICON_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 19 2 12 11 5 11 19"/><polygon points="22 19 13 12 22 5 22 19"/></svg>';
  const POSE_FORWARD_ICON_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 19 22 12 13 5 13 19"/><polygon points="2 19 11 12 2 5 2 19"/></svg>';
  const PF_PLAY_ICON_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  const PF_PAUSE_ICON_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
  const hlRgb = hexToRgb01(DATA.highlightColor || '#ff2d55');
  const arrowRgb01 = hexToRgb01(DATA.arrowColor || '#dc2626');
  const arrowColBytes = [Math.round(arrowRgb01[0] * 255), Math.round(arrowRgb01[1] * 255), Math.round(arrowRgb01[2] * 255), 255];
  const arrowStyle = DATA.arrowStyle === '3d' ? '3d' : 'flat';
  const arrowOutlines = Boolean(DATA.arrowOutlines);
  const arrowLighting = Boolean(DATA.arrowLighting);
  const ID_M4 = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  const ID_N3 = new Float32Array([1,0,0, 0,1,0, 0,0,1]);
  const arrowDynBufs = {
    tp: gl.createBuffer(),
    tn: gl.createBuffer(),
    tc: gl.createBuffer(),
    lp: gl.createBuffer(),
    lc: gl.createBuffer(),
  };
  function studHalfOff(span) {
    if (span < 32) return 0;
    const n = Math.max(2, Math.round(span / 20));
    return Math.min((n - 1) * 10, Math.max(0, span * 0.5 - 5));
  }
  function getScenePartBoxes(scene) {
    const boxes = [];
    const pushPartBox = (partIdx, off) => {
      const pm = partMats[partIdx];
      if (!pm) return;
      const pr = decodedProtos[pm.k];
      if (!pr || !pr.b) return;
      const b = pr.b, m = pm.m;
      const ox = off ? off[0] : 0, oy = off ? off[1] : 0, oz = off ? off[2] : 0;
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      const xs = [b[0], b[3]], ys = [b[1], b[4]], zs = [b[2], b[5]];
      for (let xi = 0; xi < 2; xi++) {
        for (let yi = 0; yi < 2; yi++) {
          for (let zi = 0; zi < 2; zi++) {
            const lx = xs[xi], ly = ys[yi], lz = zs[zi];
            const wx = m[0]*lx + m[1]*ly + m[2]*lz + pm.x + ox;
            const wy = m[3]*lx + m[4]*ly + m[5]*lz + pm.y + oy;
            const wz = m[6]*lx + m[7]*ly + m[8]*lz + pm.z + oz;
            if (wx < minX) minX = wx; if (wx > maxX) maxX = wx;
            if (wy < minY) minY = wy; if (wy > maxY) maxY = wy;
            if (wz < minZ) minZ = wz; if (wz > maxZ) maxZ = wz;
          }
        }
      }
      if (Number.isFinite(minX)) boxes.push([minX, minY, minZ, maxX, maxY, maxZ]);
    };
    if (Array.isArray(scene.prevPartIdx)) {
      for (let i = 0; i < scene.prevPartIdx.length; i++) pushPartBox(scene.prevPartIdx[i], null);
    }
    if (Array.isArray(scene.newPartIdx)) {
      const offs = Array.isArray(scene.newPartOffsets) ? scene.newPartOffsets : null;
      for (let i = 0; i < scene.newPartIdx.length; i++) {
        const o = offs && offs[i] && explodeT > 0.01 ? [offs[i][0]*explodeT, offs[i][1]*explodeT, offs[i][2]*explodeT] : null;
        pushPartBox(scene.newPartIdx[i], o);
      }
    }
    return boxes;
  }
  function rayOccludedByBoxHtml(ox, oy, oz, dx, dy, dz, b) {
    const eps = 0.25;
    let tMin = -Infinity, tMax = Infinity;
    for (let k = 0; k < 3; k++) {
      const o = k === 0 ? ox : (k === 1 ? oy : oz);
      const d = k === 0 ? dx : (k === 1 ? dy : dz);
      const b0 = b[k] + eps, b1 = b[k + 3] - eps;
      if (b0 >= b1) return false;
      if (Math.abs(d) < 1e-7) {
        if (o < b0 || o > b1) return false;
      } else {
        let t1 = (b0 - o) / d, t2 = (b1 - o) / d;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tMin) tMin = t1;
        if (t2 < tMax) tMax = t2;
        if (tMin > tMax) return false;
      }
    }
    return tMax > 2.5;
  }
  function refineHtmlArrows(specLists, scene, azDeg, elDeg) {
    const azR = azDeg * Math.PI / 180, elR = elDeg * Math.PI / 180;
    const vx = Math.sin(azR)*Math.cos(elR), vy = Math.sin(elR), vz = Math.cos(azR)*Math.cos(elR);
    const rx = Math.cos(azR), ry = 0, rz = -Math.sin(azR);
    const uxC = -Math.sin(azR)*Math.sin(elR), uyC = Math.cos(elR), uzC = -Math.cos(azR)*Math.sin(elR);
    const occBoxes = getScenePartBoxes(scene);
    const items = [];
    for (let si = 0; si < specLists.length; si++) {
      const segs = specLists[si];
      for (let ki = 0; ki < segs.length; ki++) {
        const orig = segs[ki];
        const sPt = orig.from, tPt = orig.to;
        const dx = tPt[0]-sPt[0], dy = tPt[1]-sPt[1], dz = tPt[2]-sPt[2];
        const len = Math.hypot(dx, dy, dz);
        const isGuide = Boolean(orig.isGuideLine);
        let outSeg = orig, tipClear = true, headVis = 6, tailClear = true, completelyOccluded = false;
        if (!isGuide && len >= 4 && occBoxes.length > 0) {
          const udx = dx/len, udy = dy/len, udz = dz/len;
          let wx = vy*udz - vz*udy, wy = vz*udx - vx*udz, wz = vx*udy - vy*udx;
          const wl = Math.hypot(wx, wy, wz);
          if (wl < 1e-4) { wx = rx; wy = ry; wz = rz; } else { wx/=wl; wy/=wl; wz/=wl; }
          const isClear = (px, py, pz) => {
            for (let oi = 0; oi < occBoxes.length; oi++) {
              if (rayOccludedByBoxHtml(px, py, pz, vx, vy, vz, occBoxes[oi])) return false;
            }
            return true;
          };
          const tp = Math.min(1.5, len * 0.15);
          tailClear = isClear(sPt[0]+udx*tp, sPt[1]+udy*tp, sPt[2]+udz*tp);
          const evalAt = (dist) => {
            const hLen = Math.min(9.5, dist * 0.44);
            const hHalfW = Math.min(4.6, Math.max(2.6, hLen * 0.62));
            const tipOk = isClear(sPt[0]+udx*dist, sPt[1]+udy*dist, sPt[2]+udz*dist);
            let vis = tipOk ? 1 : 0;
            const md = dist - hLen * 0.5, mw = hHalfW * 0.45;
            const mcx = sPt[0]+udx*md, mcy = sPt[1]+udy*md, mcz = sPt[2]+udz*md;
            if (isClear(mcx-wx*mw, mcy-wy*mw, mcz-wz*mw)) vis++;
            if (isClear(mcx+wx*mw, mcy+wy*mw, mcz+wz*mw)) vis++;
            const bd = dist - hLen * 0.92, bw = hHalfW * 0.85;
            const bcx = sPt[0]+udx*bd, bcy = sPt[1]+udy*bd, bcz = sPt[2]+udz*bd;
            if (isClear(bcx, bcy, bcz)) vis++;
            if (isClear(bcx-wx*bw, bcy-wy*bw, bcz-wz*bw)) vis++;
            if (isClear(bcx+wx*bw, bcy+wy*bw, bcz+wz*bw)) vis++;
            return { tipOk, vis };
          };
          const atFull = evalAt(len);
          tipClear = atFull.tipOk; headVis = atFull.vis;
          if (atFull.vis < 6 && len > 9.5) {
            const fullSc = (atFull.tipOk ? 10 : 0) + atFull.vis;
            const step = Math.max(1.5, Math.min(3.0, (len - 9.0) / 14));
            let foundFull = -1, bestD = -1, bestSc = fullSc, bestEv = atFull;
            for (let d = len - step; d >= 9.0 - 1e-4; d -= step) {
              const cd = d < 9.0 ? 9.0 : d;
              const ev = evalAt(cd);
              if (ev.vis === 6) { foundFull = cd; break; }
              const sc = (ev.tipOk ? 10 : 0) + ev.vis;
              if (sc > bestSc) { bestSc = sc; bestD = cd; bestEv = ev; }
              if (cd <= 9.0) break;
            }
            if (foundFull >= 0) {
              let ex = foundFull;
              for (let d = Math.min(len, foundFull + step) - 0.5; d > foundFull + 0.25; d -= 0.5) {
                if (evalAt(d).vis === 6) { ex = d; break; }
              }
              const mg = Math.max(9.0, ex - 1.5);
              const ch = evalAt(mg).vis === 6 ? mg : ex;
              outSeg = { ...orig, to: [sPt[0]+udx*ch, sPt[1]+udy*ch, sPt[2]+udz*ch] };
              tipClear = true; headVis = 6;
            } else if (bestD >= 0) {
              const mg = Math.max(9.0, bestD - 1.5);
              const evM = evalAt(mg);
              const useM = ((evM.tipOk ? 10 : 0) + evM.vis) >= bestSc;
              const ch = useM ? mg : bestD;
              const evC = useM ? evM : bestEv;
              outSeg = { ...orig, to: [sPt[0]+udx*ch, sPt[1]+udy*ch, sPt[2]+udz*ch] };
              tipClear = evC.tipOk; headVis = evC.vis;
            } else {
              completelyOccluded = !atFull.tipOk && atFull.vis <= 1;
            }
          } else if (!atFull.tipOk && atFull.vis <= 1) {
            completelyOccluded = true;
          }
        }
        const fP = outSeg.from, eP = outSeg.to;
        const ax2 = fP[0]*rx + fP[1]*ry + fP[2]*rz, ay2 = fP[0]*uxC + fP[1]*uyC + fP[2]*uzC;
        const bx2 = eP[0]*rx + eP[1]*ry + eP[2]*rz, by2 = eP[0]*uxC + eP[1]*uyC + eP[2]*uzC;
        const len2d = Math.hypot(bx2 - ax2, by2 - ay2);
        items.push({
          si, gk: si * 2 + (orig.isExtraConnector ? 1 : 0), ki, origTo: tPt, seg: outSeg, isGuide, tipClear, headVis, tailClear, completelyOccluded,
          midDepth: ((fP[0]+eP[0])*0.5)*vx + ((fP[1]+eP[1])*0.5)*vy + ((fP[2]+eP[2])*0.5)*vz,
          ax2, ay2, bx2, by2,
          d2x: len2d > 1e-4 ? (bx2-ax2)/len2d : 0, d2y: len2d > 1e-4 ? (by2-ay2)/len2d : 0,
          len2d, dropped: false,
        });
      }
    }
    const byGroup = new Map();
    for (const it of items) {
      if (it.isGuide) continue;
      if (!byGroup.has(it.gk)) byGroup.set(it.gk, []);
      byGroup.get(it.gk).push(it);
    }
    for (const list of byGroup.values()) {
      if (list.length >= 2 && list.some((it) => !it.completelyOccluded)) {
        for (const it of list) if (it.completelyOccluded) it.dropped = true;
      }
    }
    const cands = items.filter((it) => !it.isGuide && !it.dropped && it.len2d >= 2);
    cands.sort((a, b) => {
      if (a.completelyOccluded !== b.completelyOccluded) return a.completelyOccluded ? 1 : -1;
      if (a.tipClear !== b.tipClear) return a.tipClear ? -1 : 1;
      if (a.headVis !== b.headVis) return b.headVis - a.headVis;
      if (a.tailClear !== b.tailClear) return a.tailClear ? -1 : 1;
      if (Math.abs(a.midDepth - b.midDepth) > 1e-3) return b.midDepth - a.midDepth;
      return a.si !== b.si ? a.si - b.si : a.ki - b.ki;
    });
    const activeByGroup = new Map();
    for (const [gk, list] of byGroup.entries()) activeByGroup.set(gk, list.filter((it) => !it.dropped).length);
    const kept = [];
    for (const cur of cands) {
      let hidden = false;
      const cmx = (cur.ax2 + cur.bx2) * 0.5, cmy = (cur.ay2 + cur.by2) * 0.5;
      for (const fr of kept) {
        if (Math.abs(fr.d2x*cur.d2x + fr.d2y*cur.d2y) < 0.92) continue;
        const fmx = (fr.ax2 + fr.bx2) * 0.5, fmy = (fr.ay2 + fr.by2) * 0.5;
        const perp = Math.abs((cmx - fmx)*(-fr.d2y) + (cmy - fmy)*fr.d2x);
        if (perp >= 11.5) continue;
        const fA = fr.ax2*fr.d2x + fr.ay2*fr.d2y, fB = fr.bx2*fr.d2x + fr.by2*fr.d2y;
        const cA = cur.ax2*fr.d2x + cur.ay2*fr.d2y, cB = cur.bx2*fr.d2x + cur.by2*fr.d2y;
        const lov = Math.min(Math.max(fA, fB), Math.max(cA, cB)) - Math.max(Math.min(fA, fB), Math.min(cA, cB));
        if (lov < Math.min(fr.len2d, cur.len2d) * 0.35) continue;
        if (fr.gk === cur.gk || (activeByGroup.get(cur.gk) || 0) > 1) { hidden = true; break; }
      }
      if (hidden) {
        cur.dropped = true;
        activeByGroup.set(cur.gk, Math.max(0, (activeByGroup.get(cur.gk) || 1) - 1));
      } else {
        kept.push(cur);
      }
    }
    for (const g of items) {
      if (!g.isGuide) continue;
      for (const p of items) {
        if (p.isGuide || !p.dropped || p.si !== g.si) continue;
        if (Math.hypot(g.seg.from[0]-p.origTo[0], g.seg.from[1]-p.origTo[1], g.seg.from[2]-p.origTo[2]) <= 0.75) {
          g.dropped = true; break;
        }
      }
    }
    const flat = [];
    for (const it of items) if (!it.dropped) flat.push(it.seg);
    return flat;
  }
  function resolveSceneArrowSegments(scene, azDeg, elDeg) {
    const out = [];
    if (Array.isArray(scene.arrowSpecs) && scene.arrowSpecs.length > 0) {
      const azR = azDeg * Math.PI / 180;
      const sx = Math.sin(azR) >= -1e-6 ? 1 : -1;
      const sz = Math.cos(azR) >= -1e-6 ? 1 : -1;
      const specLists = [];
      for (const sp of scene.arrowSpecs) {
        const spOut = [];
        specLists.push(spOut);
        const box = sp.box, off = sp.offset;
        if (!box || !off) continue;
        const mag = Math.hypot(off[0], off[1], off[2]);
        if (mag < 6) continue;
        const ux = off[0]/mag, uy = off[1]/mag, uz = off[2]/mag;
        const sxB = Math.max(0.5, box.max[0]-box.min[0]);
        const syB = Math.max(0.5, box.max[1]-box.min[1]);
        const szB = Math.max(0.5, box.max[2]-box.min[2]);
        const halfAlong = 0.5 * (Math.abs(ux)*sxB + Math.abs(uy)*syB + Math.abs(uz)*szB);
        const studTopDist = -halfAlong + 4.0;
        let fromDist = mag - halfAlong;
        let toDist = studTopDist;
        if (sp.arrowTo) {
          const proj = (sp.arrowTo[0]-box.center[0])*ux + (sp.arrowTo[1]-box.center[1])*uy + (sp.arrowTo[2]-box.center[2])*uz;
          if (proj > toDist) {
            const cFrom = proj < halfAlong - 2 ? Math.max(fromDist, proj - 4.0 + mag) : fromDist;
            if (cFrom - proj >= 8) { toDist = proj; fromDist = cFrom; }
          }
        }
        if (fromDist - toDist < 6) fromDist = Math.max(mag - halfAlong, toDist + 6.0);
        let primaryAxis = 1;
        if (Math.abs(ux) >= Math.abs(uy) && Math.abs(ux) >= Math.abs(uz)) primaryAxis = 0;
        else if (Math.abs(uz) >= Math.abs(ux) && Math.abs(uz) >= Math.abs(uy)) primaryAxis = 2;
        let anchors;
        if (primaryAxis === 1) {
          const hx = studHalfOff(sxB), hz = studHalfOff(szB);
          if (hx > 0 && hz > 0) {
            const rxC = Math.cos(azR), rzC = -Math.sin(azR);
            const sepNF = Math.abs(2 * (sx*hx*rxC + sz*hz*rzC));
            const sepLR = Math.abs(2 * (sx*hx*rxC - sz*hz*rzC));
            anchors = (sepNF < 10 && sepLR > sepNF)
              ? [[sx*hx, 0, -sz*hz], [-sx*hx, 0, sz*hz]]
              : [[sx*hx, 0, sz*hz], [-sx*hx, 0, -sz*hz]];
          } else {
            anchors = (hx > 0 || hz > 0) ? [[sx*hx, 0, sz*hz], [-sx*hx, 0, -sz*hz]] : [[0, 0, 0]];
          }
        } else {
          const hp = primaryAxis === 0 ? 2 : 0;
          const hVal = studHalfOff(hp === 0 ? sxB : szB);
          const hy = studHalfOff(syB);
          const sH = hp === 0 ? sx : sz;
          if (hVal > 0 || hy > 0) {
            const a1 = [0, hy, 0], a2 = [0, -hy, 0];
            a1[hp] = sH * hVal; a2[hp] = -sH * hVal;
            anchors = [a1, a2];
          } else {
            anchors = [[0, 0, 0]];
          }
        }
        if (!sp.suppressPrimary) {
          for (const anc of anchors) {
            const bx = box.center[0] + anc[0], by = box.center[1] + anc[1], bz = box.center[2] + anc[2];
            spOut.push({
              from: [bx + ux*fromDist, by + uy*fromDist, bz + uz*fromDist],
              to: [bx + ux*toDist, by + uy*toDist, bz + uz*toDist],
              color: sp.color,
            });
            if (sp.throughGuideTo) {
              const pg = (sp.throughGuideTo[0]-box.center[0])*ux + (sp.throughGuideTo[1]-box.center[1])*uy + (sp.throughGuideTo[2]-box.center[2])*uz;
              if (toDist - pg >= 6) {
                spOut.push({
                  from: [bx + ux*toDist, by + uy*toDist, bz + uz*toDist],
                  to: [bx + ux*pg, by + uy*pg, bz + uz*pg],
                  isGuideLine: true,
                  color: sp.color,
                });
              }
            }
          }
        }
        if (Array.isArray(sp.extraSegments) && sp.extraSegments.length > 0) {
          for (const es of sp.extraSegments) {
            spOut.push({
              from: es.from,
              to: es.to,
              ...(es.isGuideLine ? { isGuideLine: true } : {}),
              isExtraConnector: true,
              color: es.color || sp.color,
            });
          }
        }
      }
      return refineHtmlArrows(specLists, scene, azDeg, elDeg);
    }
    return Array.isArray(scene.arrows) ? scene.arrows : out;
  }
  function buildArrowGpu(scene, azDeg, elDeg) {
    if (!scene) return null;
    const segs = resolveSceneArrowSegments(scene, azDeg, elDeg);
    if (!segs || segs.length === 0) return null;
    const pos = [], norm = [], col = [], lpos = [], lcol = [];
    const ink = [24, 24, 28];
    let activeArrowBytes = arrowColBytes;
    const azR = azDeg * Math.PI / 180, elR = elDeg * Math.PI / 180;
    const vx = Math.sin(azR)*Math.cos(elR), vy = Math.sin(elR), vz = Math.cos(azR)*Math.cos(elR);
    const rxC = Math.cos(azR), ryC = 0, rzC = -Math.sin(azR);
    const pushT = (a, b, c, n) => {
      pos.push(a[0],a[1],a[2], b[0],b[1],b[2], c[0],c[1],c[2]);
      norm.push(n[0],n[1],n[2], n[0],n[1],n[2], n[0],n[1],n[2]);
      for (let k = 0; k < 3; k++) col.push(activeArrowBytes[0], activeArrowBytes[1], activeArrowBytes[2], 255);
    };
    const pushL = (a, b, cBytes, alpha) => {
      lpos.push(a[0],a[1],a[2], b[0],b[1],b[2]);
      lcol.push(cBytes[0],cBytes[1],cBytes[2],alpha, cBytes[0],cBytes[1],cBytes[2],alpha);
    };
    for (const arr of segs) {
      const s = arr.from, t = arr.to;
      if (!s || !t) continue;
      if (arr.color) {
        const c01 = hexToRgb01(arr.color);
        activeArrowBytes = [Math.round(c01[0] * 255), Math.round(c01[1] * 255), Math.round(c01[2] * 255), 255];
      } else {
        activeArrowBytes = arrowColBytes;
      }
      const dx = t[0]-s[0], dy = t[1]-s[1], dz = t[2]-s[2];
      const len = Math.hypot(dx, dy, dz);
      if (len < 4) continue;
      const ux = dx/len, uy = dy/len, uz = dz/len;
      if (arrowStyle === 'flat') {
        let wx = vy*uz - vz*uy, wy = vz*ux - vx*uz, wz = vx*uy - vy*ux;
        const wl = Math.hypot(wx, wy, wz);
        if (wl < 1e-4) { wx = rxC; wy = ryC; wz = rzC; } else { wx/=wl; wy/=wl; wz/=wl; }
        const vn = [vx, vy, vz];
        if (arr.isGuideLine) {
          const gw = 0.85;
          const sL = [s[0]-wx*gw, s[1]-wy*gw, s[2]-wz*gw], sR = [s[0]+wx*gw, s[1]+wy*gw, s[2]+wz*gw];
          const tL = [t[0]-wx*gw, t[1]-wy*gw, t[2]-wz*gw], tR = [t[0]+wx*gw, t[1]+wy*gw, t[2]+wz*gw];
          pushT(sL, sR, tR, vn); pushT(sL, tR, tL, vn);
          if (arrowOutlines) { pushL(sL, tL, ink, 210); pushL(sR, tR, ink, 210); }
        } else {
          const headLen = Math.min(9.5, len * 0.44);
          const shaftEnd = [t[0]-ux*headLen, t[1]-uy*headLen, t[2]-uz*headLen];
          const hw = Math.min(4.6, Math.max(2.6, headLen * 0.62));
          const sw = Math.min(1.6, hw * 0.42);
          const sL = [s[0]-wx*sw, s[1]-wy*sw, s[2]-wz*sw], sR = [s[0]+wx*sw, s[1]+wy*sw, s[2]+wz*sw];
          const eL = [shaftEnd[0]-wx*sw, shaftEnd[1]-wy*sw, shaftEnd[2]-wz*sw], eR = [shaftEnd[0]+wx*sw, shaftEnd[1]+wy*sw, shaftEnd[2]+wz*sw];
          const hL = [shaftEnd[0]-wx*hw, shaftEnd[1]-wy*hw, shaftEnd[2]-wz*hw], hR = [shaftEnd[0]+wx*hw, shaftEnd[1]+wy*hw, shaftEnd[2]+wz*hw];
          pushT(sL, sR, eR, vn); pushT(sL, eR, eL, vn); pushT(hL, hR, t, vn);
          if (arrowOutlines) {
            pushL(sL, sR, ink, 220); pushL(sR, eR, ink, 220); pushL(eR, hR, ink, 220);
            pushL(hR, t, ink, 220); pushL(t, hL, ink, 220); pushL(hL, eL, ink, 220); pushL(eL, sL, ink, 220);
          }
        }
      } else {
        if (arr.isGuideLine) { pushL(s, t, activeArrowBytes, 255); continue; }
        const rx = Math.abs(uy) < 0.9 ? 0 : 1, ry = Math.abs(uy) < 0.9 ? 1 : 0, rz = 0;
        let bx = uy*rz - uz*ry, by = uz*rx - ux*rz, bz = ux*ry - uy*rx;
        const bl = Math.hypot(bx, by, bz) || 1; bx/=bl; by/=bl; bz/=bl;
        const cx = by*uz - bz*uy, cy = bz*ux - bx*uz, cz = bx*uy - by*ux;
        const headLen = Math.min(9.5, len * 0.42);
        const shaftEnd = [t[0] - ux*headLen, t[1] - uy*headLen, t[2] - uz*headLen];
        const headR = Math.min(4.4, Math.max(2.4, headLen * 0.6));
        const shaftR = Math.min(1.45, headR * 0.4);
        const segs3d = 10;
        const ring = (ctr, r, ang) => [
          ctr[0] + (Math.cos(ang)*bx + Math.sin(ang)*cx)*r,
          ctr[1] + (Math.cos(ang)*by + Math.sin(ang)*cy)*r,
          ctr[2] + (Math.cos(ang)*bz + Math.sin(ang)*cz)*r,
        ];
        for (let i = 0; i < segs3d; i++) {
          const a0 = (i/segs3d)*Math.PI*2, a1 = ((i+1)/segs3d)*Math.PI*2, am = (a0+a1)*0.5;
          const sn = [Math.cos(am)*bx + Math.sin(am)*cx, Math.cos(am)*by + Math.sin(am)*cy, Math.cos(am)*bz + Math.sin(am)*cz];
          const s0 = ring(s, shaftR, a0), s1 = ring(s, shaftR, a1), e0 = ring(shaftEnd, shaftR, a0), e1 = ring(shaftEnd, shaftR, a1);
          pushT(s0, s1, e1, sn); pushT(s0, e1, e0, sn);
          const h0 = ring(shaftEnd, headR, a0), h1 = ring(shaftEnd, headR, a1);
          pushT(h0, h1, t, sn);
          pushT(shaftEnd, h1, h0, [-ux,-uy,-uz]);
          if (arrowOutlines) { pushL(s0, s1, ink, 200); pushL(e0, e1, ink, 210); pushL(h0, h1, ink, 210); }
        }
        if (arrowOutlines) {
          for (const railAng of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
            pushL(ring(s, shaftR, railAng), ring(shaftEnd, shaftR, railAng), ink, 200);
            pushL(ring(shaftEnd, headR, railAng), t, ink, 210);
          }
        }
      }
    }
    if (pos.length === 0 && lpos.length === 0) return null;
    if (pos.length > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.tp); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.tn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(norm), gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.tc); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(col), gl.DYNAMIC_DRAW);
    }
    if (lpos.length > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.lp); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lpos), gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.lc); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(lcol), gl.DYNAMIC_DRAW);
    }
    return { count: pos.length / 3, lineCount: lpos.length / 3 };
  }
  function buildPlayFeatureArrowGpu(pfArrow, viewRadius, azDeg, elDeg) {
    if (!pfArrow || pfArrow.kind === 'view') return null;
    const pos = [], norm = [], col = [], lpos = [], lcol = [];
    const ink = [24, 24, 28];
    let cBytes = arrowColBytes;
    if (pfArrow.color) {
      const c01 = hexToRgb01(pfArrow.color);
      cBytes = [Math.round(c01[0] * 255), Math.round(c01[1] * 255), Math.round(c01[2] * 255), 255];
    }
    const azR = azDeg * Math.PI / 180, elR = elDeg * Math.PI / 180;
    const vx = Math.sin(azR)*Math.cos(elR), vy = Math.sin(elR), vz = Math.cos(azR)*Math.cos(elR);
    const rxC = Math.cos(azR), ryC = 0, rzC = -Math.sin(azR);
    const vn = [vx, vy, vz];
    const ws = Math.max(1.0, Math.min(5.5, (viewRadius || 95) / 95));
    const pushT = (a, b, c, n) => {
      pos.push(a[0],a[1],a[2], b[0],b[1],b[2], c[0],c[1],c[2]);
      norm.push(n[0],n[1],n[2], n[0],n[1],n[2], n[0],n[1],n[2]);
      for (let k = 0; k < 3; k++) col.push(cBytes[0], cBytes[1], cBytes[2], 255);
    };
    const pushL = (a, b, alpha) => {
      lpos.push(a[0],a[1],a[2], b[0],b[1],b[2]);
      lcol.push(ink[0],ink[1],ink[2],alpha, ink[0],ink[1],ink[2],alpha);
    };
    const axLen = Math.hypot(pfArrow.axis[0], pfArrow.axis[1], pfArrow.axis[2]) || 1;
    const ax = [pfArrow.axis[0]/axLen, pfArrow.axis[1]/axLen, pfArrow.axis[2]/axLen];
    const span = Math.max(12, pfArrow.spanLdu || 28);
    if (pfArrow.kind === 'detach' || pfArrow.kind === 'couple') {
      const s = [pfArrow.anchor[0]-ax[0]*span*0.5, pfArrow.anchor[1]-ax[1]*span*0.5, pfArrow.anchor[2]-ax[2]*span*0.5];
      const t = [pfArrow.anchor[0]+ax[0]*span*0.5, pfArrow.anchor[1]+ax[1]*span*0.5, pfArrow.anchor[2]+ax[2]*span*0.5];
      const ux = ax[0], uy = ax[1], uz = ax[2];
      const dbl = pfArrow.headAtStart !== false && pfArrow.headAtEnd !== false;
      if (arrowStyle === 'flat') {
        let wx = vy*uz - vz*uy, wy = vz*ux - vx*uz, wz = vx*uy - vy*ux;
        const wl = Math.hypot(wx, wy, wz);
        if (wl < 1e-4) { wx = rxC; wy = ryC; wz = rzC; } else { wx/=wl; wy/=wl; wz/=wl; }
        const headLen = Math.min(9.5 * ws, span * (dbl ? 0.34 : 0.44));
        const shS = dbl ? [s[0]+ux*headLen, s[1]+uy*headLen, s[2]+uz*headLen] : s;
        const shE = [t[0]-ux*headLen, t[1]-uy*headLen, t[2]-uz*headLen];
        const sw = 1.6 * ws, hw = 4.6 * ws;
        const sL = [shS[0]-wx*sw, shS[1]-wy*sw, shS[2]-wz*sw], sR = [shS[0]+wx*sw, shS[1]+wy*sw, shS[2]+wz*sw];
        const eL = [shE[0]-wx*sw, shE[1]-wy*sw, shE[2]-wz*sw], eR = [shE[0]+wx*sw, shE[1]+wy*sw, shE[2]+wz*sw];
        const hL = [shE[0]-wx*hw, shE[1]-wy*hw, shE[2]-wz*hw], hR = [shE[0]+wx*hw, shE[1]+wy*hw, shE[2]+wz*hw];
        pushT(sL, eR, sR, vn); pushT(sL, eL, eR, vn); pushT(hL, t, hR, vn);
        if (dbl) {
          const shL = [shS[0]-wx*hw, shS[1]-wy*hw, shS[2]-wz*hw], shR = [shS[0]+wx*hw, shS[1]+wy*hw, shS[2]+wz*hw];
          pushT(shR, s, shL, vn);
          if (arrowOutlines) {
            pushL(s, shR, 220); pushL(shR, sR, 220); pushL(sR, eR, 220); pushL(eR, hR, 220);
            pushL(hR, t, 220); pushL(t, hL, 220); pushL(hL, eL, 220); pushL(eL, sL, 220);
            pushL(sL, shL, 220); pushL(shL, s, 220);
          }
        } else if (arrowOutlines) {
          pushL(sL, sR, 220); pushL(sR, eR, 220); pushL(eR, hR, 220);
          pushL(hR, t, 220); pushL(t, hL, 220); pushL(hL, eL, 220); pushL(eL, sL, 220);
        }
      } else {
        const rx = Math.abs(uy) < 0.9 ? 0 : 1, ry = Math.abs(uy) < 0.9 ? 1 : 0, rz = 0;
        let bx = uy*rz - uz*ry, by = uz*rx - ux*rz, bz = ux*ry - uy*rx;
        const bl = Math.hypot(bx, by, bz) || 1; bx/=bl; by/=bl; bz/=bl;
        const cx = by*uz - bz*uy, cy = bz*ux - bx*uz, cz = bx*uy - by*ux;
        const headLen = Math.min(9.5 * ws, span * (dbl ? 0.34 : 0.42));
        const shS = dbl ? [s[0]+ux*headLen, s[1]+uy*headLen, s[2]+uz*headLen] : s;
        const shE = [t[0]-ux*headLen, t[1]-uy*headLen, t[2]-uz*headLen];
        const segs3d = 10, sr = 1.45 * ws, hr = 4.4 * ws;
        const ring = (ctr, rr, ang) => [ctr[0]+(Math.cos(ang)*bx+Math.sin(ang)*cx)*rr, ctr[1]+(Math.cos(ang)*by+Math.sin(ang)*cy)*rr, ctr[2]+(Math.cos(ang)*bz+Math.sin(ang)*cz)*rr];
        for (let i = 0; i < segs3d; i++) {
          const a0 = (i/segs3d)*Math.PI*2, a1 = ((i+1)/segs3d)*Math.PI*2, am = (a0+a1)*0.5;
          const sn = [Math.cos(am)*bx+Math.sin(am)*cx, Math.cos(am)*by+Math.sin(am)*cy, Math.cos(am)*bz+Math.sin(am)*cz];
          const s0 = ring(shS, sr, a0), s1 = ring(shS, sr, a1), e0 = ring(shE, sr, a0), e1 = ring(shE, sr, a1);
          pushT(s0, s1, e1, sn); pushT(s0, e1, e0, sn);
          const h0 = ring(shE, hr, a0), h1 = ring(shE, hr, a1);
          pushT(h0, h1, t, sn); pushT(shE, h1, h0, [-ux,-uy,-uz]);
          if (dbl) {
            const sh0 = ring(shS, hr, a0), sh1 = ring(shS, hr, a1);
            pushT(sh1, sh0, s, sn); pushT(shS, sh0, sh1, [ux,uy,uz]);
            if (arrowOutlines) pushL(sh0, sh1, 210);
          }
          if (arrowOutlines) { pushL(s0, s1, 200); pushL(e0, e1, 210); pushL(h0, h1, 210); }
        }
        if (arrowOutlines) {
          for (const ra of [0, Math.PI*0.5, Math.PI, Math.PI*1.5]) {
            pushL(ring(shS, sr, ra), ring(shE, sr, ra), 200);
            pushL(ring(shE, hr, ra), t, 210);
            if (dbl) pushL(ring(shS, hr, ra), s, 210);
          }
        }
      }
    } else {
      const ref = Math.abs(ax[1]) < 0.85 ? [0, 1, 0] : [1, 0, 0];
      const rawTan = pfArrow.tangent || [ax[1]*ref[2]-ax[2]*ref[1], ax[2]*ref[0]-ax[0]*ref[2], ax[0]*ref[1]-ax[1]*ref[0]];
      const d0 = rawTan[0]*ax[0] + rawTan[1]*ax[1] + rawTan[2]*ax[2];
      let u0x = rawTan[0]-ax[0]*d0, u0y = rawTan[1]-ax[1]*d0, u0z = rawTan[2]-ax[2]*d0;
      const u0l = Math.hypot(u0x, u0y, u0z) || 1;
      u0x/=u0l; u0y/=u0l; u0z/=u0l;
      const u1x = ax[1]*u0z - ax[2]*u0y, u1y = ax[2]*u0x - ax[0]*u0z, u1z = ax[0]*u0y - ax[1]*u0x;
      const startDeg = typeof pfArrow.startAngleDeg === 'number' ? pfArrow.startAngleDeg : (pfArrow.kind === 'hinge' ? -42 : 0);
      const endDeg = typeof pfArrow.endAngleDeg === 'number' ? pfArrow.endAngleDeg : (pfArrow.kind === 'hinge' ? 42 : 245);
      const startA = startDeg * Math.PI / 180, endA = endDeg * Math.PI / 180;
      const sweep = endA - startA, absSweep = Math.abs(sweep);
      if (absSweep < 0.08) return null;
      const dirSign = sweep >= 0 ? 1 : -1;
      const r = (pfArrow.kind === 'rotate' && typeof pfArrow.startAngleDeg !== 'number') ? span * 0.72 : span;
      const ctr = pfArrow.anchor;
      const headAtStart = pfArrow.headAtStart !== undefined ? Boolean(pfArrow.headAtStart) : (pfArrow.kind === 'hinge');
      const headAtEnd = pfArrow.headAtEnd !== false;
      const headCount = (headAtStart ? 1 : 0) + (headAtEnd ? 1 : 0);
      const headLen = Math.min(9.8 * ws, r * absSweep * (headCount >= 2 ? 0.3 : 0.38));
      const headAng = Math.min(absSweep * (headCount >= 2 ? 0.36 : 0.44), headLen / Math.max(4, r));
      const shStartA = startA + (headAtStart ? dirSign * headAng : 0);
      const shEndA = endA - (headAtEnd ? dirSign * headAng : 0);
      const segs = Math.max(8, Math.min(36, Math.ceil(Math.abs(shEndA - shStartA) * 180 / Math.PI / 8)));
      const radAt = (a) => [Math.cos(a)*u0x+Math.sin(a)*u1x, Math.cos(a)*u0y+Math.sin(a)*u1y, Math.cos(a)*u0z+Math.sin(a)*u1z];
      const tanAt = (a) => [dirSign*(-Math.sin(a)*u0x+Math.cos(a)*u1x), dirSign*(-Math.sin(a)*u0y+Math.cos(a)*u1y), dirSign*(-Math.sin(a)*u0z+Math.cos(a)*u1z)];
      const arcPt = (a) => { const rd = radAt(a); return [ctr[0]+rd[0]*r, ctr[1]+rd[1]*r, ctr[2]+rd[2]*r]; };
      if (arrowStyle === 'flat') {
        const sw = 1.65 * ws, hw = 4.65 * ws;
        const pair = (a, wv) => {
          const p = arcPt(a), td = tanAt(a);
          let wx = vy*td[2]-vz*td[1], wy = vz*td[0]-vx*td[2], wz = vx*td[1]-vy*td[0];
          const wl = Math.hypot(wx, wy, wz);
          if (wl < 1e-4) { const rd = radAt(a); wx=rd[0]; wy=rd[1]; wz=rd[2]; } else { wx/=wl; wy/=wl; wz/=wl; }
          return [[p[0]-wx*wv, p[1]-wy*wv, p[2]-wz*wv], [p[0]+wx*wv, p[1]+wy*wv, p[2]+wz*wv]];
        };
        let [pL, pR] = pair(shStartA, sw);
        if (arrowOutlines && !headAtStart) pushL(pL, pR, 220);
        for (let i = 1; i <= segs; i++) {
          const a = shStartA + (shEndA - shStartA) * i / segs;
          const [cL, cR] = pair(a, sw);
          pushT(pL, cR, pR, vn); pushT(pL, cL, cR, vn);
          if (arrowOutlines) { pushL(pL, cL, 220); pushL(pR, cR, 220); }
          pL = cL; pR = cR;
        }
        if (arrowOutlines && !headAtEnd) pushL(pL, pR, 220);
        if (headAtEnd) {
          const [hL, hR] = pair(shEndA, hw), tip = arcPt(endA);
          pushT(hL, tip, hR, vn);
          if (arrowOutlines) { pushL(pL, hL, 220); pushL(pR, hR, 220); pushL(hL, tip, 220); pushL(hR, tip, 220); }
        }
        if (headAtStart) {
          const [sL, sR] = pair(shStartA, sw), [hL, hR] = pair(shStartA, hw), tip = arcPt(startA);
          pushT(hR, tip, hL, vn);
          if (arrowOutlines) { pushL(sL, hL, 220); pushL(sR, hR, 220); pushL(hL, tip, 220); pushL(hR, tip, 220); }
        }
      } else {
        const tubeR = 1.5 * ws, coneR = 4.45 * ws, cs = 8;
        const ringAt = (a, rr) => {
          const c = arcPt(a), rd = radAt(a), pts = [], nms = [];
          for (let m = 0; m < cs; m++) {
            const ph = (m/cs)*Math.PI*2, cp = Math.cos(ph), sp = Math.sin(ph);
            const n = [cp*rd[0]+sp*ax[0], cp*rd[1]+sp*ax[1], cp*rd[2]+sp*ax[2]];
            nms.push(n); pts.push([c[0]+n[0]*rr, c[1]+n[1]*rr, c[2]+n[2]*rr]);
          }
          return { pts, nms };
        };
        let pRing = ringAt(shStartA, tubeR);
        for (let i = 1; i <= segs; i++) {
          const a = shStartA + (shEndA - shStartA) * i / segs;
          const cRing = ringAt(a, tubeR);
          for (let m = 0; m < cs; m++) {
            const mn = (m+1)%cs;
            const n = [(pRing.nms[m][0]+pRing.nms[mn][0]+cRing.nms[m][0]+cRing.nms[mn][0])*0.25, (pRing.nms[m][1]+pRing.nms[mn][1]+cRing.nms[m][1]+cRing.nms[mn][1])*0.25, (pRing.nms[m][2]+pRing.nms[mn][2]+cRing.nms[m][2]+cRing.nms[mn][2])*0.25];
            pushT(pRing.pts[m], pRing.pts[mn], cRing.pts[mn], n);
            pushT(pRing.pts[m], cRing.pts[mn], cRing.pts[m], n);
          }
          if (arrowOutlines) { pushL(pRing.pts[0], cRing.pts[0], 215); pushL(pRing.pts[cs>>1], cRing.pts[cs>>1], 215); }
          pRing = cRing;
        }
        const pushCone = (bA, tA) => {
          const bC = arcPt(bA), tip = arcPt(tA);
          const cl = Math.hypot(tip[0]-bC[0], tip[1]-bC[1], tip[2]-bC[2]) || 1;
          const cu = [(tip[0]-bC[0])/cl, (tip[1]-bC[1])/cl, (tip[2]-bC[2])/cl];
          const rdE = radAt(bA), dE = rdE[0]*cu[0]+rdE[1]*cu[1]+rdE[2]*cu[2];
          let b1x = rdE[0]-cu[0]*dE, b1y = rdE[1]-cu[1]*dE, b1z = rdE[2]-cu[2]*dE;
          const b1l = Math.hypot(b1x, b1y, b1z) || 1; b1x/=b1l; b1y/=b1l; b1z/=b1l;
          const b2x = cu[1]*b1z-cu[2]*b1y, b2y = cu[2]*b1x-cu[0]*b1z, b2z = cu[0]*b1y-cu[1]*b1x;
          const cr = (ang) => [bC[0]+(Math.cos(ang)*b1x+Math.sin(ang)*b2x)*coneR, bC[1]+(Math.cos(ang)*b1y+Math.sin(ang)*b2y)*coneR, bC[2]+(Math.cos(ang)*b1z+Math.sin(ang)*b2z)*coneR];
          for (let m = 0; m < 10; m++) {
            const a0 = (m/10)*Math.PI*2, a1 = ((m+1)/10)*Math.PI*2, am = (a0+a1)*0.5;
            const sn = [Math.cos(am)*b1x+Math.sin(am)*b2x, Math.cos(am)*b1y+Math.sin(am)*b2y, Math.cos(am)*b1z+Math.sin(am)*b2z];
            const h0 = cr(a0), h1 = cr(a1);
            pushT(h0, h1, tip, sn); pushT(bC, h1, h0, [-cu[0],-cu[1],-cu[2]]);
            if (arrowOutlines) pushL(h0, h1, 210);
          }
          if (arrowOutlines) { for (const ra of [0, Math.PI*0.5, Math.PI, Math.PI*1.5]) pushL(cr(ra), tip, 210); }
        };
        if (headAtEnd) pushCone(shEndA, endA);
        if (headAtStart) pushCone(shStartA, startA);
      }
    }
    if (pos.length === 0 && lpos.length === 0) return null;
    if (pos.length > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.tp); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.tn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(norm), gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.tc); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(col), gl.DYNAMIC_DRAW);
    }
    if (lpos.length > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.lp); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lpos), gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.lc); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(lcol), gl.DYNAMIC_DRAW);
    }
    return { count: pos.length / 3, lineCount: lpos.length / 3 };
  }
  const rawFadeMix = Math.max(0, Math.min(0.76, (1 - (DATA.fadeOpacity ?? 0.68)) * 0.95 + ((DATA.fadeOpacity ?? 0.68) < 0.99 ? 0.16 : 0)));
  const effectiveFadeMix = rawFadeMix > 0.05 ? rawFadeMix : 0.56;
  let drawQueued = false;
  let interacted = false;

  function requestDraw() {
    if (drawQueued) return;
    drawQueued = true;
    requestAnimationFrame((ts) => {
      drawQueued = false;
      let needsMore = false;
      if (targetCam) {
        let done = true;
        const lerp = (a, b) => Math.abs(b - a) < 0.01 ? b : (done = false, a + (b - a) * 0.22);
        cam.az = lerp(cam.az, targetCam.az);
        cam.el = lerp(cam.el, targetCam.el);
        cam.zoom = lerp(cam.zoom, targetCam.zoom);
        cam.panX = lerp(cam.panX, targetCam.panX);
        cam.panY = lerp(cam.panY, targetCam.panY);
        if (done) targetCam = null;
        else needsMore = true;
      }
      const isPoseAnim = Boolean(activeScene && activeScene.poseRotation);
      const stepLerp = isPoseAnim ? 0.14 : 0.22;
      if (Math.abs(targetExplodeT - explodeT) > 0.005) {
        explodeT += (targetExplodeT - explodeT) * stepLerp;
        needsMore = true;
      } else if (explodeT !== targetExplodeT) {
        explodeT = targetExplodeT;
      }
      if (activeScene && activeScene.playFeatureAnim && pfAnimPlaying) {
        const dt = pfAnimLastTs > 0 ? Math.min(0.08, Math.max(0.001, (ts - pfAnimLastTs) / 1000)) : 0.016;
        pfAnimLastTs = ts;
        if (activeScene.playFeatureAnim.mode === 'spin') {
          pfAnimPhase = (pfAnimPhase + dt * 1.45) % (Math.PI * 2);
          pfAnimT = pfAnimPhase;
        } else {
          // Smooth eased ping-pong oscillation with brief rest/actuated dwell (~2.8s cycle)
          pfAnimPhase = (pfAnimPhase + dt * 2.25) % (Math.PI * 2);
          const rawWave = (1 - Math.cos(pfAnimPhase)) * 0.5;
          pfAnimT = Math.max(0, Math.min(1, (rawWave - 0.08) / 0.84));
          pfAnimT = pfAnimT * pfAnimT * (3 - 2 * pfAnimT);
        }
        needsMore = true;
      } else {
        pfAnimLastTs = 0;
      }
      drawScene();
      if (needsMore) requestDraw();
    });
  }

  function computeStageVerticalFraming(rect) {
    const H = Math.max(100, rect.height || window.innerHeight || 600);
    let topInset = 12;
    const stepHudEl = document.getElementById('stepHud');
    const heroEl = document.getElementById('heroOverlay');
    if (stepHudEl && stepHudEl.style.display !== 'none') {
      const hr = stepHudEl.getBoundingClientRect();
      if (hr.height > 0) topInset = Math.max(topInset, hr.bottom - rect.top + 10);
    } else if (heroEl && heroEl.style.display !== 'none') {
      const hr = heroEl.getBoundingClientRect();
      if (hr.height > 0) topInset = Math.max(topInset, hr.bottom - rect.top + 10);
    }
    topInset = Math.min(topInset, H * 0.45);
    let bottomInset = 92;
    const dockEl = document.getElementById('bottomDock');
    if (dockEl) {
      const dr = dockEl.getBoundingClientRect();
      if (dr.height > 0) bottomInset = Math.max(12, rect.bottom - dr.top + 10);
    }
    bottomInset = Math.min(bottomInset, H * 0.32);
    const availH = Math.max(120, H - topInset - bottomInset);
    const clearCenterY = topInset + availH * 0.5;
    const ndcShiftY = ((H * 0.5) - clearCenterY) / Math.max(1, H * 0.5);
    const fitScale = Math.max(1.0, (H * 0.88) / availH);
    return { ndcShiftY, fitScale };
  }

  function renderSceneIntoViewport(scene, bounds, viewCam, w, h, opts) {
    if (!scene) return;
    const isThumb = Boolean(opts && opts.isThumb);
    const ndcShiftY = (opts && opts.ndcShiftY) || 0;
    const fitScale = (opts && opts.fitScale) || 1.0;
    const liftT = isThumb ? 0 : explodeT;
    const isPf = Boolean(scene.isPlayFeature);
    const applyFade = isPf ? false : (isThumb ? editorFadePrev : (emphasisActive && (emphasisMode === 'fade' || emphasisMode === 'both')));
    const applyHighlight = isPf ? false : (isThumb ? editorHighlightNew : (emphasisActive && (emphasisMode === 'outline' || emphasisMode === 'both')));

    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(0.0, 1.0);

    const az = viewCam.az * Math.PI / 180;
    const el = viewCam.el * Math.PI / 180;
    const c = bounds.center;
    const r = bounds.radius;
    const dist = r * 3.0;
    const eye = [c[0] + dist*Math.sin(az)*Math.cos(el), c[1] + dist*Math.sin(el), c[2] + dist*Math.cos(az)*Math.cos(el)];
    const view = lookAtMat4(eye, c, [0, 1, 0]);
    const halfH = (r * 1.38 * fitScale) / Math.max(0.35, viewCam.zoom);
    const halfW = halfH * (w / Math.max(1, h));
    const pxX = (viewCam.panX || 0) * halfW;
    const pxY = (viewCam.panY || 0) * halfH - ndcShiftY * halfH;
    const vp = mulMat4(orthoMat4(-halfW - pxX, halfW - pxX, -halfH + pxY, halfH + pxY, Math.max(1, dist - r * 3.2), dist + r * 3.2), view);

    const vdir = [Math.sin(az)*Math.cos(el), Math.sin(el), Math.cos(az)*Math.cos(el)];
    const isHero = scene.hero ? 1.0 : 0.0;
    const isUnlit = (DATA.unlit && !scene.hero) ? 1.0 : 0.0;
    const prevIdx = scene.prevPartIdx || [];
    const newIdx = scene.newPartIdx || [];
    const newOffsets = Array.isArray(scene.newPartOffsets) ? scene.newPartOffsets : null;
    const fallbackLiftY = Math.max(32, Math.min(84, r * 0.65));

    const drawGroups = [
      { list: prevIdx, fade: applyFade ? effectiveFadeMix : 0.0, hl: false, isNewGrp: false },
      { list: newIdx, fade: 0.0, hl: applyHighlight, isNewGrp: true },
    ];

    const liftM4 = new Float32Array(16);
    const liftN3 = new Float32Array(9);
    let poseRotMat = null;
    const poseRot = scene.poseRotation || null;
    const pfAnim = scene.playFeatureAnim || null;
    const activePfT = isThumb ? 1.0 : pfAnimT;
    let pfRotMat = null;
    if (pfAnim && pfAnim.type === 'rotate' && pfAnim.axis && pfAnim.pivot) {
      const ax = pfAnim.axis[0], ay = pfAnim.axis[1], azA = pfAnim.axis[2];
      const aLen = Math.hypot(ax, ay, azA) || 1;
      const ux = ax / aLen, uy = ay / aLen, uz = azA / aLen;
      const rad = pfAnim.mode === 'spin'
        ? (isThumb ? ((pfAnim.angleDeg || 35) * Math.PI / 180) : activePfT)
        : ((pfAnim.angleDeg || 0) * Math.PI / 180) * activePfT;
      if (Math.abs(rad) > 0.0001) {
        const cs = Math.cos(rad), sn = Math.sin(rad), t1 = 1 - cs;
        pfRotMat = [
          t1*ux*ux + cs,      t1*ux*uy - sn*uz, t1*ux*uz + sn*uy,
          t1*ux*uy + sn*uz,   t1*uy*uy + cs,    t1*uy*uz - sn*ux,
          t1*ux*uz - sn*uy,   t1*uy*uz + sn*ux, t1*uz*uz + cs,
        ];
      }
    }
    if (poseRot && liftT > 0.0001) {
      const ax = poseRot.axis[0], ay = poseRot.axis[1], azA = poseRot.axis[2];
      const aLen = Math.hypot(ax, ay, azA) || 1;
      const ux = ax / aLen, uy = ay / aLen, uz = azA / aLen;
      const rad = -(poseRot.angleDeg * Math.PI / 180) * liftT;
      const cs = Math.cos(rad), sn = Math.sin(rad), t1 = 1 - cs;
      poseRotMat = [
        t1*ux*ux + cs,      t1*ux*uy - sn*uz, t1*ux*uz + sn*uy,
        t1*ux*uy + sn*uz,   t1*uy*uy + cs,    t1*uy*uz - sn*ux,
        t1*ux*uz - sn*uy,   t1*uy*uz + sn*ux, t1*uz*uz + cs,
      ];
    }
    const buildRotatedModelAndNorm = (pm, R, pivot) => {
      const m = pm.m;
      const nm = [
        R[0]*m[0] + R[1]*m[3] + R[2]*m[6], R[0]*m[1] + R[1]*m[4] + R[2]*m[7], R[0]*m[2] + R[1]*m[5] + R[2]*m[8],
        R[3]*m[0] + R[4]*m[3] + R[5]*m[6], R[3]*m[1] + R[4]*m[4] + R[5]*m[7], R[3]*m[2] + R[4]*m[5] + R[5]*m[8],
        R[6]*m[0] + R[7]*m[3] + R[8]*m[6], R[6]*m[1] + R[7]*m[4] + R[8]*m[7], R[6]*m[2] + R[7]*m[5] + R[8]*m[8],
      ];
      const dx = pm.x - pivot[0];
      const dy = pm.y - pivot[1];
      const dz = pm.z - pivot[2];
      const nx = pivot[0] + R[0]*dx + R[1]*dy + R[2]*dz;
      const ny = pivot[1] + R[3]*dx + R[4]*dy + R[5]*dz;
      const nz = pivot[2] + R[6]*dx + R[7]*dy + R[8]*dz;
      liftM4[0]=nm[0]; liftM4[1]=nm[3]; liftM4[2]=nm[6]; liftM4[3]=0;
      liftM4[4]=nm[1]; liftM4[5]=nm[4]; liftM4[6]=nm[7]; liftM4[7]=0;
      liftM4[8]=nm[2]; liftM4[9]=nm[5]; liftM4[10]=nm[8]; liftM4[11]=0;
      liftM4[12]=nx;   liftM4[13]=ny;   liftM4[14]=nz;   liftM4[15]=1;
      const c00 = nm[4]*nm[8] - nm[5]*nm[7];
      const c01 = -(nm[3]*nm[8] - nm[5]*nm[6]);
      const c02 = nm[3]*nm[7] - nm[4]*nm[6];
      const c10 = -(nm[1]*nm[8] - nm[2]*nm[7]);
      const c11 = nm[0]*nm[8] - nm[2]*nm[6];
      const c12 = -(nm[0]*nm[7] - nm[1]*nm[6]);
      const c20 = nm[1]*nm[5] - nm[2]*nm[4];
      const c21 = -(nm[0]*nm[5] - nm[2]*nm[3]);
      const c22 = nm[0]*nm[4] - nm[1]*nm[3];
      const det = nm[0]*c00 + nm[1]*c01 + nm[2]*c02;
      const inv = Math.abs(det) > 1e-8 ? 1 / det : 1;
      liftN3[0]=c00*inv; liftN3[1]=c01*inv; liftN3[2]=c02*inv;
      liftN3[3]=c10*inv; liftN3[4]=c11*inv; liftN3[5]=c12*inv;
      liftN3[6]=c20*inv; liftN3[7]=c21*inv; liftN3[8]=c22*inv;
      return { m4: liftM4, n3: liftN3 };
    };
    const getModelAndNorm = (pm, grp, idxInGrp) => {
      if (!grp.isNewGrp) return { m4: pm.m4, n3: pm.n3 };
      if (pfAnim) {
        if (pfAnim.type === 'rotate' && pfRotMat && pfAnim.pivot) {
          return buildRotatedModelAndNorm(pm, pfRotMat, pfAnim.pivot);
        }
        if (pfAnim.type === 'translate' && pfAnim.offset && activePfT > 0.0001) {
          liftM4.set(pm.m4);
          liftM4[12] += (Number(pfAnim.offset[0]) || 0) * activePfT;
          liftM4[13] += (Number(pfAnim.offset[1]) || 0) * activePfT;
          liftM4[14] += (Number(pfAnim.offset[2]) || 0) * activePfT;
          return { m4: liftM4, n3: pm.n3 };
        }
        return { m4: pm.m4, n3: pm.n3 };
      }
      if (liftT <= 0.0001) return { m4: pm.m4, n3: pm.n3 };
      if (poseRot && poseRotMat) {
        return buildRotatedModelAndNorm(pm, poseRotMat, poseRot.pivot);
      }
      const off = newOffsets && newOffsets[idxInGrp];
      const ox = off ? (Number(off[0]) || 0) : 0;
      const oy = off ? (Number(off[1]) || 0) : fallbackLiftY;
      const oz = off ? (Number(off[2]) || 0) : 0;
      if (Math.abs(ox) < 0.01 && Math.abs(oy) < 0.01 && Math.abs(oz) < 0.01) return { m4: pm.m4, n3: pm.n3 };
      liftM4.set(pm.m4);
      liftM4[12] += ox * liftT;
      liftM4[13] += oy * liftT;
      liftM4[14] += oz * liftT;
      return { m4: liftM4, n3: pm.n3 };
    };

    // 1. Opaque triangles
    gl.depthMask(true);
    gl.useProgram(progs.tri.p);
    gl.uniformMatrix4fv(progs.tri.vp, false, vp);
    gl.uniform1f(progs.tri.hero, isHero);
    gl.uniform1f(progs.tri.unlit, isUnlit);
    gl.uniform3f(progs.tri.vdir, vdir[0], vdir[1], vdir[2]);
    resetAttribs([progs.tri.pos, progs.tri.norm, progs.tri.col]);

    for (const grp of drawGroups) {
      gl.uniform1f(progs.tri.fade, grp.fade);
      for (let i = 0; i < grp.list.length; i++) {
        const pm = partMats[grp.list[i]];
        if (!pm) continue;
        const pr = decodedProtos[pm.k];
        if (!pr || pr.oc <= 0) continue;
        const gpu = ensureProtoGpu(pr);
        if (!gpu || !gpu.tp) continue;
        const mn = getModelAndNorm(pm, grp, i);
        gl.uniformMatrix4fv(progs.tri.model, false, mn.m4);
        gl.uniformMatrix3fv(progs.tri.nmat, false, mn.n3);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.tp); gl.vertexAttribPointer(progs.tri.pos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.tn); gl.vertexAttribPointer(progs.tri.norm, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.tc); gl.vertexAttribPointer(progs.tri.col, 4, gl.UNSIGNED_BYTE, true, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, pr.oc);
      }
    }

    // 2. Textured decal triangles
    gl.polygonOffset(0.0, 0.0);
    gl.useProgram(progs.tex.p);
    gl.uniformMatrix4fv(progs.tex.vp, false, vp);
    gl.uniform1f(progs.tex.hero, isHero);
    gl.uniform1f(progs.tex.unlit, isUnlit);
    gl.uniform3f(progs.tex.vdir, vdir[0], vdir[1], vdir[2]);
    gl.uniform1i(progs.tex.tex, 0);
    resetAttribs([progs.tex.pos, progs.tex.norm, progs.tex.uv, progs.tex.col]);

    for (const grp of drawGroups) {
      gl.uniform1f(progs.tex.fade, grp.fade);
      for (let i = 0; i < grp.list.length; i++) {
        const pm = partMats[grp.list[i]];
        if (!pm) continue;
        const pr = decodedProtos[pm.k];
        if (!pr || !pr.hasTd) continue;
        const gpu = ensureProtoGpu(pr);
        if (!gpu || !gpu.td.length) continue;
        const mn = getModelAndNorm(pm, grp, i);
        gl.uniformMatrix4fv(progs.tex.model, false, mn.m4);
        gl.uniformMatrix3fv(progs.tex.nmat, false, mn.n3);
        for (const td of gpu.td) {
          const glTex = glTextures.get(td.k);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, glTex || emptyTex);
          gl.uniform1f(progs.tex.useTex, glTex ? 1.0 : 0.0);
          gl.bindBuffer(gl.ARRAY_BUFFER, td.tp); gl.vertexAttribPointer(progs.tex.pos, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, td.tn); gl.vertexAttribPointer(progs.tex.norm, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, td.uv); gl.vertexAttribPointer(progs.tex.uv, 2, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, td.tc); gl.vertexAttribPointer(progs.tex.col, 4, gl.UNSIGNED_BYTE, true, 0, 0);
          gl.drawArrays(gl.TRIANGLES, 0, td.count);
        }
      }
    }
    gl.polygonOffset(0.0, 1.0);

    // 3. Transparent triangles
    gl.depthMask(false);
    gl.useProgram(progs.tri.p);
    gl.uniformMatrix4fv(progs.tri.vp, false, vp);
    resetAttribs([progs.tri.pos, progs.tri.norm, progs.tri.col]);
    for (const grp of drawGroups) {
      gl.uniform1f(progs.tri.fade, grp.fade);
      for (let i = 0; i < grp.list.length; i++) {
        const pm = partMats[grp.list[i]];
        if (!pm) continue;
        const pr = decodedProtos[pm.k];
        if (!pr || pr.xc <= 0) continue;
        const gpu = ensureProtoGpu(pr);
        if (!gpu || !gpu.tp) continue;
        const mn = getModelAndNorm(pm, grp, i);
        gl.uniformMatrix4fv(progs.tri.model, false, mn.m4);
        gl.uniformMatrix3fv(progs.tri.nmat, false, mn.n3);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.tp); gl.vertexAttribPointer(progs.tri.pos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.tn); gl.vertexAttribPointer(progs.tri.norm, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.tc); gl.vertexAttribPointer(progs.tri.col, 4, gl.UNSIGNED_BYTE, true, 0, 0);
        gl.drawArrays(gl.TRIANGLES, pr.oc, pr.xc);
      }
    }
    gl.depthMask(true);

    // 4. Crisp edge lines (uses exact same animated offset/rotation transform as faces so outlines stay attached)
    gl.useProgram(progs.line.p);
    gl.uniformMatrix4fv(progs.line.vp, false, vp);
    gl.uniform1f(progs.line.alpha, isHero > 0.5 ? 0.55 : 0.92);
    gl.uniform3f(progs.line.ovCol, hlRgb[0], hlRgb[1], hlRgb[2]);
    resetAttribs([progs.line.pos, progs.line.col]);
    for (const grp of drawGroups) {
      gl.uniform1f(progs.line.fade, grp.fade);
      gl.uniform1f(progs.line.useOv, grp.hl ? 1.0 : 0.0);
      for (let i = 0; i < grp.list.length; i++) {
        const pm = partMats[grp.list[i]];
        if (!pm) continue;
        const pr = decodedProtos[pm.k];
        if (!pr || !pr.hasLines) continue;
        const gpu = ensureProtoGpu(pr);
        if (!gpu || !gpu.lp || !gpu.lineCount) continue;
        const mn = getModelAndNorm(pm, grp, i);
        gl.uniformMatrix4fv(progs.line.model, false, mn.m4);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.lp); gl.vertexAttribPointer(progs.line.pos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.lc); gl.vertexAttribPointer(progs.line.col, 4, gl.UNSIGNED_BYTE, true, 0, 0);
        gl.drawArrays(gl.LINES, 0, gpu.lineCount);
      }
    }

    // 5. Play Feature motion arrow pass (follows active placement arrow style: flat/3d, color, outlines, lighting)
    if (scene.playFeatureArrow) {
      const pfArrGpu = buildPlayFeatureArrowGpu(scene.playFeatureArrow, r, viewCam.az, viewCam.el);
      if (pfArrGpu) {
        if (pfArrGpu.count > 0) {
          gl.useProgram(progs.tri.p);
          gl.uniformMatrix4fv(progs.tri.vp, false, vp);
          gl.uniformMatrix4fv(progs.tri.model, false, ID_M4);
          gl.uniformMatrix3fv(progs.tri.nmat, false, ID_N3);
          gl.uniform1f(progs.tri.hero, 0.0);
          gl.uniform1f(progs.tri.unlit, (arrowStyle === '3d' && arrowLighting) ? 0.0 : 1.0);
          gl.uniform1f(progs.tri.fade, 0.0);
          gl.uniform3f(progs.tri.vdir, vdir[0], vdir[1], vdir[2]);
          resetAttribs([progs.tri.pos, progs.tri.norm, progs.tri.col]);
          gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.tp); gl.vertexAttribPointer(progs.tri.pos, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.tn); gl.vertexAttribPointer(progs.tri.norm, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.tc); gl.vertexAttribPointer(progs.tri.col, 4, gl.UNSIGNED_BYTE, true, 0, 0);
          gl.depthMask(true);
          gl.drawArrays(gl.TRIANGLES, 0, pfArrGpu.count);
        }
        if (pfArrGpu.lineCount > 0) {
          gl.useProgram(progs.line.p);
          gl.uniformMatrix4fv(progs.line.vp, false, vp);
          gl.uniformMatrix4fv(progs.line.model, false, ID_M4);
          gl.uniform1f(progs.line.alpha, 1.0);
          gl.uniform1f(progs.line.fade, 0.0);
          gl.uniform1f(progs.line.useOv, 0.0);
          resetAttribs([progs.line.pos, progs.line.col]);
          gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.lp); gl.vertexAttribPointer(progs.line.pos, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, arrowDynBufs.lc); gl.vertexAttribPointer(progs.line.col, 4, gl.UNSIGNED_BYTE, true, 0, 0);
          gl.drawArrays(gl.LINES, 0, pfArrGpu.lineCount);
        }
      }
    }
  }

  function drawScene() {
    if (!activeScene) return;
    const rect = canvas.getBoundingClientRect();
    const isCompactViewport = (navigator.maxTouchPoints || 0) > 0 || window.innerWidth < 1024;
    const maxDpr = isCompactViewport ? 2 : 2.5;
    const maxDim = isCompactViewport ? 2048 : 2560;
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), maxDpr);
    const rawW = Math.max(100, Math.round((rect.width || window.innerWidth) * dpr));
    const rawH = Math.max(100, Math.round((rect.height || window.innerHeight) * dpr));
    const dimScale = Math.min(1, maxDim / Math.max(rawW, rawH));
    const w = Math.max(100, Math.round(rawW * dimScale));
    const h = Math.max(100, Math.round(rawH * dimScale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const framing = computeStageVerticalFraming(rect);
    renderSceneIntoViewport(activeScene, activeBounds, cam, w, h, framing);
  }

  const THUMB_W = 112;
  const THUMB_H = 84;
  let thumb2dCanvas = null;
  let thumb2dCtx = null;
  const drawerThumbCache = new Map();
  let drawerThumbObserver = null;
  let drawerThumbQueue = [];
  let drawerThumbPumpScheduled = false;

  function renderDrawerThumbToDataUrl(item) {
    const sc = item && (item.step || item.page.scene);
    if (!sc) return '';
    if (canvas.width < THUMB_W || canvas.height < THUMB_H) {
      canvas.width = Math.max(canvas.width || 0, THUMB_W);
      canvas.height = Math.max(canvas.height || 0, THUMB_H);
    }
    if (!thumb2dCanvas) {
      thumb2dCanvas = document.createElement('canvas');
      thumb2dCanvas.width = THUMB_W;
      thumb2dCanvas.height = THUMB_H;
      thumb2dCtx = thumb2dCanvas.getContext('2d');
    }
    if (!thumb2dCtx) return '';
    const allIdx = [...(sc.prevPartIdx || []), ...(sc.newPartIdx || [])];
    const bounds = sc.focusBounds || computeSceneBounds(allIdx);
    const tCam = { az: sc.az ?? 38, el: sc.el ?? 28, zoom: sc.zoom ?? 1.0, panX: 0, panY: 0 };
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, THUMB_W, THUMB_H);
    renderSceneIntoViewport(sc, bounds, tCam, THUMB_W, THUMB_H, { isThumb: true });
    gl.disable(gl.SCISSOR_TEST);
    thumb2dCtx.clearRect(0, 0, THUMB_W, THUMB_H);
    thumb2dCtx.drawImage(canvas, 0, canvas.height - THUMB_H, THUMB_W, THUMB_H, 0, 0, THUMB_W, THUMB_H);
    try {
      return thumb2dCanvas.toDataURL('image/png');
    } catch (_) {
      return '';
    }
  }

  function pumpDrawerThumbs() {
    drawerThumbPumpScheduled = false;
    const backdrop = document.getElementById('drawerBackdrop');
    if (!backdrop || !backdrop.classList.contains('open') || drawerThumbQueue.length === 0) return;
    let rendered = 0;
    while (drawerThumbQueue.length > 0 && rendered < 3) {
      const idx = drawerThumbQueue.shift();
      const slot = document.querySelector('#drawerList [data-thumb-idx="' + idx + '"]');
      if (!slot || slot.getAttribute('data-thumb-loaded') === '1') continue;
      let url = drawerThumbCache.get(idx);
      if (!url) {
        url = renderDrawerThumbToDataUrl(viewerItems[idx]);
        if (url) {
          if (drawerThumbCache.size >= 60) {
            const firstKey = drawerThumbCache.keys().next().value;
            if (firstKey !== undefined) drawerThumbCache.delete(firstKey);
          }
          drawerThumbCache.set(idx, url);
        }
      }
      if (url) {
        slot.innerHTML = '<img src="' + url + '" alt="" />';
        slot.setAttribute('data-thumb-loaded', '1');
      }
      rendered++;
    }
    if (rendered > 0 && activeScene) drawScene();
    if (drawerThumbQueue.length > 0) {
      drawerThumbPumpScheduled = true;
      requestAnimationFrame(pumpDrawerThumbs);
    }
  }

  function closeDrawer() {
    const bd = document.getElementById('drawerBackdrop');
    const wasOpen = bd && bd.classList.contains('open');
    if (bd) bd.classList.remove('open');
    const picker = document.getElementById('btnPagePicker');
    if (picker) picker.setAttribute('aria-expanded', 'false');
    if (drawerThumbObserver) {
      drawerThumbObserver.disconnect();
      drawerThumbObserver = null;
    }
    drawerThumbQueue = [];
    if (wasOpen && picker && typeof picker.focus === 'function') {
      picker.focus();
    }
  }

  const pointers = new Map();
  let lastPinchDist = 0;
  let lastMid = null;
  let lastTapTime = 0;

  function hideHintSoon() {
    if (interacted) return;
    interacted = true;
  }

  canvas.addEventListener('pointerdown', (e) => {
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, dragged: false, btn: e.button, shift: e.shiftKey });
    targetCam = null;
    if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      lastMid = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    if (pointers.size === 1) {
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev.x = e.clientX; prev.y = e.clientY;
      if (Math.hypot(e.clientX - prev.startX, e.clientY - prev.startY) > 6) prev.dragged = true;
      if (Math.hypot(dx, dy) > 1) hideHintSoon();
      if (e.shiftKey || prev.btn === 2 || e.buttons === 2 || e.buttons === 4) {
        const rect = canvas.getBoundingClientRect();
        cam.panX += (dx / Math.max(100, rect.width)) * 2.0;
        cam.panY += (dy / Math.max(100, rect.height)) * 2.0;
      } else {
        cam.az = (cam.az - dx * 0.45 + 360) % 360;
        cam.el = Math.max(-85, Math.min(85, cam.el + dy * 0.4));
      }
      requestDraw();
    } else if (pointers.size === 2) {
      prev.x = e.clientX; prev.y = e.clientY; prev.dragged = true;
      const pts = Array.from(pointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const mid = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
      if (lastPinchDist > 5) {
        cam.zoom = Math.max(0.4, Math.min(4.8, cam.zoom * (dist / lastPinchDist)));
      }
      if (lastMid) {
        const rect = canvas.getBoundingClientRect();
        cam.panX += ((mid.x - lastMid.x) / Math.max(100, rect.width)) * 2.0;
        cam.panY += ((mid.y - lastMid.y) / Math.max(100, rect.height)) * 2.0;
      }
      lastPinchDist = dist; lastMid = mid;
      hideHintSoon();
      requestDraw();
    }
  });
  const endPtr = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) { lastPinchDist = 0; lastMid = null; }
  };
  canvas.addEventListener('pointerup', (e) => {
    const now = Date.now();
    const ptr = pointers.get(e.pointerId);
    if (pointers.size === 1 && ptr && !ptr.dragged) {
      if (now - lastTapTime < 280) {
        resetCameraSmooth();
        lastTapTime = 0;
      } else {
        lastTapTime = now;
      }
    } else {
      lastTapTime = 0;
    }
    endPtr(e);
  });
  canvas.addEventListener('pointercancel', endPtr);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    targetCam = null;
    const factor = e.deltaY < 0 ? 1.1 : 0.91;
    cam.zoom = Math.max(0.4, Math.min(4.8, cam.zoom * factor));
    hideHintSoon();
    requestDraw();
  }, { passive: false });

  function getDefaultCamForItem(item) {
    const sc = item.step || item.page.scene;
    return {
      az: sc ? (sc.az ?? 38) : 38,
      el: sc ? (sc.el ?? 28) : 28,
      zoom: sc ? (sc.zoom ?? 1.0) : 1.0,
      panX: 0,
      panY: 0,
    };
  }

  function resetCameraSmooth() {
    const item = viewerItems[curIdx];
    if (!item) return;
    targetCam = getDefaultCamForItem(item);
    requestDraw();
  }

  function renderView() {
    const item = viewerItems[curIdx];
    if (!item) return;
    const pg = item.page;
    const step = item.step;

    const heroEl = document.getElementById('heroOverlay');
    const stepHud = document.getElementById('stepHud');
    const camTools = document.getElementById('camTools');
    const flatEl = document.getElementById('flatView');
    const btnPli = document.getElementById('btnTogglePli');

    heroEl.style.display = 'none';
    stepHud.style.display = 'none';
    flatEl.classList.remove('open');
    flatEl.innerHTML = '';
    {
      const cel = document.getElementById('celebrationLayer');
      const svgMarkup = pg.kind === 'complete' && typeof pg.celebrationSvg === 'string' && pg.celebrationSvg.indexOf('<svg') === 0 ? pg.celebrationSvg : '';
      if (cel) {
        cel.innerHTML = svgMarkup.replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
        cel.style.display = svgMarkup ? 'block' : 'none';
      }
    }
    {
      const bgUrl = (pg.kind === 'complete' || pg.kind === 'back') ? safeImgSrc(pg.bgSrc) : '';
      document.body.style.backgroundImage = bgUrl ? 'url("' + bgUrl + '")' : '';
      document.body.style.backgroundSize = bgUrl ? 'cover' : '';
      document.body.style.backgroundPosition = bgUrl ? 'center' : '';
      document.body.style.backgroundRepeat = bgUrl ? 'no-repeat' : '';
    }

    const scene = step || pg.scene || null;
    activeScene = scene;

    if (scene) {
      const prevList = scene.prevPartIdx || [];
      const allIdx = [...prevList, ...(scene.newPartIdx || [])];
      activeBounds = scene.focusBounds || computeSceneBounds(allIdx);
      cam = getDefaultCamForItem(item);
      const hasPoseRotation = Boolean(step && step.poseRotation);
      const hasPfAnim = Boolean(scene.playFeatureAnim);
      const isPfStep = pg.kind === 'play_features' && Boolean(step);
      targetCam = null;
      explodeActive = false;
      pfAnimPhase = 0;
      pfAnimLastTs = 0;
      if (hasPfAnim) {
        const reduced = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        pfAnimPlaying = !reduced;
        pfAnimT = reduced ? 1 : 0;
      } else {
        pfAnimPlaying = false;
        pfAnimT = 1;
      }
      if (hasPoseRotation) {
        explodeT = 1;
        targetExplodeT = 0;
      } else {
        explodeT = 0;
        targetExplodeT = 0;
      }
      const hasPrevAssembly = Boolean(step && !isPfStep && prevList.length > 0);
      canvas.style.display = 'block';
      camTools.style.display = 'flex';
      btnPli.style.display = step && !isPfStep && step.pli && step.pli.length > 0 ? 'flex' : 'none';
      btnPli.classList.toggle('active', showPli);
      btnPli.setAttribute('aria-pressed', showPli ? 'true' : 'false');
      const btnXray = document.getElementById('btnXrayToggle');
      if (btnXray) {
        btnXray.style.display = hasPrevAssembly ? 'flex' : 'none';
        btnXray.classList.toggle('active', emphasisActive);
        btnXray.setAttribute('aria-pressed', emphasisActive ? 'true' : 'false');
      }
      const btnExplode = document.getElementById('btnToggleExplode');
      if (btnExplode) {
        btnExplode.style.display = (hasPrevAssembly || hasPoseRotation || hasPfAnim) ? 'flex' : 'none';
        syncExplodeButtonState(hasPoseRotation);
      }
      try { localStorage.setItem(STORAGE_KEY, String(curIdx)); } catch {}
    } else {
      pfAnimPlaying = false;
      canvas.style.display = 'none';
      camTools.style.display = 'none';
    }

    const isWordless = Boolean(DATA.wordless);
    const rotIconSvg = (kind) => {
      if (kind === 'flip_vertical') {
        return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10C5.3 5.7 8.4 3.5 12 3.5c3.4 0 6.3 2 7.2 5.6"/><polyline points="16.4 7.3 19.3 9.4 21.1 6.2"/><path d="M19.5 14c-.8 4.3-3.9 6.5-7.5 6.5-3.4 0-6.3-2-7.2-5.6"/><polyline points="7.6 16.7 4.7 14.6 2.9 17.8"/></svg>';
      }
      const mirror = kind === 'yaw_90_ccw' ? ' transform="translate(24 0) scale(-1 1)"' : '';
      return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g' + mirror + '><path d="M19.8 10.2A8.2 8.2 0 0 0 6.1 6.3L4.4 8"/><polyline points="4.4 4.2 4.4 8 8.2 8"/><path d="M4.2 13.8A8.2 8.2 0 0 0 17.9 17.7L19.6 16"/><polyline points="19.6 19.8 19.6 16 15.8 16"/></g></svg>';
    };

    if (pg.kind === 'steps' && step) {
      const isSubStep = Boolean(step.isSubmodelStep);
      const subThumbUrl = isSubStep && step.submodelThumbKey && DATA.submodelThumbs ? safeImgSrc(DATA.submodelThumbs[step.submodelThumbKey]) : '';
      const subRep = Number(step.submodelRepeat) || 0;
      const subBadgeHtml = isSubStep && (subThumbUrl || subRep > 1)
        ? '<span class="submodel-pill" aria-label="Submodel">' +
            (subThumbUrl ? '<img src="' + subThumbUrl + '" alt="" />' : '') +
            (subRep > 1 ? '<span class="submodel-rep">' + subRep + '×</span>' : '') +
          '</span>'
        : '';
      const inlineCalloutStepUrls = Array.isArray(step.inlineCalloutStepThumbKeys) && DATA.submodelThumbs
        ? step.inlineCalloutStepThumbKeys.map((k) => safeImgSrc(DATA.submodelThumbs[k])).filter(Boolean)
        : [];
      const inlineCalloutUrl = step.inlineCalloutThumbKey && DATA.submodelThumbs ? safeImgSrc(DATA.submodelThumbs[step.inlineCalloutThumbKey]) : '';
      const inlineCalloutRep = Number(step.inlineCalloutRepeat) || 0;
      const inlineCalloutHtml = inlineCalloutStepUrls.length >= 2
        ? '<span class="submodel-pill" aria-label="Inline Submodel" style="display:inline-flex;align-items:center;gap:6px">' +
            inlineCalloutStepUrls.map((u, bi) =>
              '<span style="display:inline-flex;align-items:center;gap:3px;' + (bi > 0 ? 'border-left:1px solid rgba(180,150,90,0.45);padding-left:5px' : '') + '">' +
                '<strong style="font-size:11px;line-height:1">' + (bi + 1) + '</strong>' +
                '<img src="' + u + '" alt="" />' +
              '</span>'
            ).join('') +
            (inlineCalloutRep > 1 ? '<span class="submodel-rep">' + inlineCalloutRep + '×</span>' : '') +
          '</span>'
        : (inlineCalloutUrl
          ? '<span class="submodel-pill" aria-label="Inline Submodel">' +
              '<img src="' + inlineCalloutUrl + '" alt="" />' +
              (inlineCalloutRep > 1 ? '<span class="submodel-rep">' + inlineCalloutRep + '×</span>' : '') +
            '</span>'
          : '');
      const pliHtml = showPli && step.pli && step.pli.length > 0
        ? (() => {
            const pliScale = typeof DATA.pliScale === 'number' && Number.isFinite(DATA.pliScale) && DATA.pliScale > 0
              ? Math.max(0.6, Math.min(1.6, DATA.pliScale))
              : 1.0;
            const useProp = DATA.proportionalPli !== false && step.pli.some(p => !p.isSubmodel && p.projW && p.projH);
            const basePx = Math.max(16, Math.round(30 * pliScale));
            const maxWCap = Math.round(basePx * 2.85);
            const maxHCap = Math.round(basePx * 1.95);
            const minLong = Math.max(12, Math.round(basePx * 0.42));
            let pxPerLdu = basePx / ${PLI_NOMINAL_REF_LDU};
            if (useProp) {
              let maxPW = 0, maxPH = 0;
              for (let i = 0; i < step.pli.length; i++) {
                const it = step.pli[i];
                if (it.isSubmodel) continue;
                const pw = Math.max(12, Number(it.projW) || 24);
                const ph = Math.max(12, Number(it.projH) || 24);
                if (pw > maxPW) maxPW = pw;
                if (ph > maxPH) maxPH = ph;
              }
              if (maxPW > 0 && maxPW * pxPerLdu > maxWCap) pxPerLdu = maxWCap / maxPW;
              if (maxPH > 0 && maxPH * pxPerLdu > maxHCap) pxPerLdu = maxHCap / maxPH;
            }
            return '<div class="pli-panel' + (isSubStep ? ' is-submodel' : '') + '"><div class="pli-grid">' + step.pli.map(p => {
              let imgStyle = '';
              if (useProp && !p.isSubmodel && p.projW && p.projH) {
                let w = Math.max(12, Number(p.projW)) * pxPerLdu;
                let h = Math.max(12, Number(p.projH)) * pxPerLdu;
                const longest = Math.max(w, h);
                if (longest < minLong && longest > 0) { const b = minLong / longest; w *= b; h *= b; }
                imgStyle = ' style="width:' + Math.max(8, Math.round(w)) + 'px;height:' + Math.max(8, Math.round(h)) + 'px"';
              } else if (pliScale !== 1.0) {
                imgStyle = ' style="width:' + basePx + 'px;height:' + basePx + 'px"';
              }
              return '<div class="pli-item' + (p.isSubmodel ? ' is-submodel' : '') + '">' +
                (p.thumb ? '<img src="' + p.thumb + '"' + imgStyle + ' alt="' + esc(p.name) + '" />' : '') +
                '<div><div class="pli-qty">' + p.qty + '×' +
                (p.lengthBadge ? ' <span style="display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 3px;font-size:10px;font-weight:800;border:1.2px solid currentColor;border-radius:' + (p.lengthBadge.shape === 'circle' ? '999px' : '3px') + ';margin-left:2px">' + esc(p.lengthBadge.label) + '</span>' : '') +
                '</div>' + (isWordless || p.isSubmodel ? '' : '<div class="pli-id">' + esc(p.partId.toUpperCase()) + '</div>') + '</div>' +
              '</div>';
            }).join('') + '</div></div>';
          })()
        : '';
      const rulerCardHtml = showPli && step.rulerCardSvg
        ? '<div style="pointer-events:none;flex-shrink:0">' + step.rulerCardSvg + '</div>'
        : '';
      const showRot = Boolean(step.rotationCue || (step.rotationCueKind && step.rotationCueKind !== 'none'));
      const metaInner =
        inlineCalloutHtml +
        subBadgeHtml +
        (isWordless || isSubStep ? '' : '<div class="step-chapter">' + esc(pg.chapterName || step.label || '') + '</div>') +
        (step.subLabel ? '<div class="step-chapter" style="color:var(--accent)">' + esc(step.subLabel) + '</div>' : '') +
        (showRot
          ? '<span class="step-cue" style="' + (step.rotationCue ? '' : 'padding:3px') + '"><span class="step-cue-icon">' + rotIconSvg(step.rotationCueKind) + '</span>' + (step.rotationCue ? '<span>' + esc(step.rotationCue) + '</span>' : '') + '</span>'
          : '');
      stepHud.innerHTML =
        pliHtml +
        rulerCardHtml +
        '<div class="step-header-card">' +
          '<div class="step-num-big">' + step.stepNum + '</div>' +
          (metaInner ? '<div class="step-meta">' + metaInner + '</div>' : '') +
        '</div>';
      stepHud.style.display = 'flex';
    } else if (pg.kind === 'play_features' && step) {
      if (!isWordless) {
        heroEl.innerHTML =
          '<span class="hero-badge">' + esc(pg.label || 'Play Features') + '</span>' +
          (step.label ? '<h1 class="hero-title">' + esc(step.label) + '</h1>' : '');
        heroEl.style.display = 'flex';
      }
    } else if (pg.kind === 'cover' || pg.kind === 'complete' || pg.kind === 'section_divider' || pg.kind === 'submodel_page' || pg.kind === 'back') {
      const ctaBtn = pg.kind === 'back'
        ? '<a class="pill primary" href="' + esc(DATA.editorUrl) + '" target="_blank" rel="noopener noreferrer">' + (isWordless ? '↗' : 'Open in ${TOOL_DISPLAY_NAME} ↗') + '</a>'
        : '';
      const heroTitle = pg.title !== undefined ? pg.title : (isWordless ? '' : pg.label);
      const brandLogoHtml = pg.kind === 'back'
        ? '<a href="' + esc(DATA.editorUrl) + '" target="_blank" rel="noopener noreferrer" aria-label="Brick Instruction Works" style="display:block;margin:0 auto 8px"><svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true" style="display:block">' + BRAND_LOGO_SVG_BODY_JS + '</svg></a>'
        : '';
      const bagSvgHtml = isWordless && pg.kind === 'section_divider' && pg.bagNumber
        ? '<svg width="46" height="54" viewBox="0 0 64 76" fill="none" aria-hidden="true" style="display:block;margin:0 auto 4px"><path d="M12 4 L52 4 L56 14 L58 68 A4 4 0 0 1 54 72 L10 72 A4 4 0 0 1 6 68 L8 14 Z" fill="var(--pli-bg)" stroke="var(--accent)" stroke-width="3.2" stroke-linejoin="round"/><path d="M11 14 L53 14" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="9" r="2.2" fill="var(--accent)"/><text x="32" y="51" text-anchor="middle" font-size="' + (String(pg.bagNumber).length >= 2 ? 24 : 30) + '" font-weight="900" fill="var(--text)" font-family="inherit">' + esc(String(pg.bagNumber)) + '</text></svg>'
        : '';
      heroEl.innerHTML =
        brandLogoHtml +
        bagSvgHtml +
        (pg.badge ? '<span class="hero-badge">' + esc(pg.badge) + '</span>' : '') +
        (heroTitle ? '<h1 class="hero-title">' + esc(heroTitle) + '</h1>' : '') +
        (pg.subtitle ? '<p class="hero-sub">' + esc(pg.subtitle) + '</p>' : '') +
        (pg.note ? '<p class="hero-sub" style="font-size:11px;opacity:.85">' + esc(pg.note) + '</p>' : '') +
        (ctaBtn ? '<div class="hero-cta-row">' + ctaBtn + '</div>' : '');
      // Wordless pages (e.g. Build Complete) can have no badge/title/text: don't show an empty card.
      heroEl.style.display = heroEl.innerHTML.trim() ? 'flex' : 'none';
    } else if (pg.kind === 'bom') {
      const items = pg.bomItems || [];
      const fields = (pg.bomFields && pg.bomFields.length > 0)
        ? pg.bomFields
        : (isWordless ? ['image', 'qty', 'partId'] : ['image', 'qty', 'name', 'partId']);
      const brickSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5.5" width="4.8" height="4.4" rx="0.8"/><rect x="14.2" y="5.5" width="4.8" height="4.4" rx="0.8"/><rect x="2" y="9.5" width="20" height="9.5" rx="1.2"/></svg>';
      const qtySvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5 17.5 17.5"/><path d="M17.5 6.5 6.5 17.5"/></svg>';
      const partIdSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 9.5h14"/><path d="M5 14.5h14"/><path d="M10 4.5 8.5 19.5"/><path d="M15.5 4.5 14 19.5"/></svg>';
      const nameSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h12"/><path d="M4 17h9"/></svg>';
      const colorSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="7.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.8" fill="currentColor"/></svg>';
      const headers = isWordless
        ? { image: brickSvg, qty: qtySvg, name: nameSvg, partId: partIdSvg, color: colorSvg }
        : { image: 'Part', qty: 'Qty', name: 'Part Name', partId: 'Part ID', color: 'Color' };
      const colorHtml = (b) => '<span class="bom-color-cell">' +
        (b.colorHex ? '<span class="bom-swatch" style="background:' + esc(b.colorHex) + '"></span>' : '') +
        '<span>' + esc(b.colorName || '') + '</span></span>';
      const bodyHtml = pg.bomFormat === 'table'
        ? '<table class="bom-table"><thead><tr>' +
            fields.map((f) => '<th class="col-' + f + '">' + (isWordless ? (headers[f] || '') : esc(headers[f] || f)) + '</th>').join('') +
          '</tr></thead><tbody>' +
            items.map((b, bi) => {
              const key = pg.id + ':' + bi;
              const imgUrl = safeImgSrc(b.thumb);
              return '<tr data-bom="' + key + '">' +
                fields.map((f) => {
                  if (f === 'image') return '<td class="col-image">' + (imgUrl ? '<img src="' + imgUrl + '" alt="' + esc(b.name) + '" />' : '') + '</td>';
                  if (f === 'qty') return '<td class="col-qty"><span class="bom-qty">' + b.qty + '×</span></td>';
                  if (f === 'name') return '<td class="col-name">' + esc(b.name) + '</td>';
                  if (f === 'partId') return '<td class="col-partId"><code>' + esc(b.partId) + '</code></td>';
                  return '<td class="col-color">' + colorHtml(b) + '</td>';
                }).join('') + '</tr>';
            }).join('') +
          '</tbody></table>'
        : '<div class="bom-grid">' + items.map((b, bi) => {
            const key = pg.id + ':' + bi;
            const imgUrl = safeImgSrc(b.thumb);
            return '<div class="bom-card" data-bom="' + key + '">' +
              fields.map((f) => {
                if (f === 'image') return imgUrl ? '<img src="' + imgUrl + '" alt="' + esc(b.name) + '" />' : '';
                if (f === 'qty') return '<div class="bom-qty">' + b.qty + '×</div>';
                if (f === 'name') return '<div class="bom-name">' + esc(b.name) + '</div>';
                if (f === 'partId') return '<div class="bom-sub bom-mono">' + esc(b.partId) + '</div>';
                return '<div class="bom-sub">' + colorHtml(b) + '</div>';
              }).join('') +
            '</div>';
          }).join('') + '</div>';
      const bomHeadingHtml = isWordless
        ? (pg.title ? '<h2 style="margin:0;font-size:20px;font-weight:900">' + esc(pg.title) + '</h2>' : '')
        : '<h2 style="margin:0;font-size:22px;font-weight:900">' + esc(pg.title || 'Parts List') + '</h2>';
      const partStepMap = new Map();
      viewerItems.forEach((vi, vIdx) => {
        if (!vi.step || !Array.isArray(vi.step.pli)) return;
        vi.step.pli.forEach((entry) => {
          if (!entry.key || entry.isSubmodel) return;
          if (!partStepMap.has(entry.key)) partStepMap.set(entry.key, []);
          partStepMap.get(entry.key).push({ vIdx, stepNum: vi.step.stepNum, qty: entry.qty });
        });
      });
      flatEl.innerHTML =
        '<div class="flat-inner">' +
          (bomHeadingHtml ? '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">' + bomHeadingHtml + '</div>' : '') +
          bodyHtml +
        '</div>';
      const bomMinPx = Math.max(24, Math.round((Number(pg.bomMinCellIn) || 0.5) * 96));
      flatEl.style.setProperty('--bom-min-cell', bomMinPx + 'px');
      flatEl.classList.add('open');
      flatEl.querySelectorAll('[data-bom]').forEach((card, bi) => {
        const b = items[bi];
        const hits = b && b.key ? partStepMap.get(b.key) : null;
        if (!hits || !hits.length || card.tagName !== 'DIV') return;
        const jump = document.createElement('button');
        jump.type = 'button';
        jump.textContent = hits.length === 1 ? '→ ' + hits[0].stepNum : '≡ ' + hits.length;
        jump.title = isWordless ? String(hits.length) : (hits.length === 1 ? 'Jump to Step ' + hits[0].stepNum : 'Show ' + hits.length + ' steps using this part');
        jump.style.cssText = 'margin-top:2px;font-size:10px;font-weight:800;padding:1px 6px;border-radius:999px;border:1px solid var(--pli-border);background:transparent;color:var(--accent);cursor:pointer;';
        jump.onclick = (ev) => {
          ev.stopPropagation();
          if (hits.length === 1) { curIdx = hits[0].vIdx; renderView(); }
          else openDrawer({ part: b, hits });
        };
        card.appendChild(jump);
      });
    } else {
      const divTitle = pg.title !== undefined ? pg.title : (isWordless ? '' : pg.label);
      const hasDividerContent = Boolean(pg.badge || divTitle || pg.note || pg.subtitle);
      // Wordless showcase/overview pages carry no text: show only the 3D scene, not an empty glass card.
      if (hasDividerContent) {
      flatEl.innerHTML =
        '<div class="divider-card glass">' +
          (pg.badge ? '<div style="font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);margin-bottom:6px">' + esc(pg.badge) + '</div>' : '') +
          (divTitle ? '<h2 style="margin:0 0 8px;font-size:24px;font-weight:900">' + esc(divTitle) + '</h2>' : '') +
          (pg.note ? '<p style="margin:12px 0 0;font-size:14px;line-height:1.6;white-space:pre-line;text-align:left;color:var(--text)">' + esc(pg.note) + '</p>' : '') +
          (pg.subtitle ? '<p style="margin:10px 0 0;font-size:13px;color:var(--muted)">' + esc(pg.subtitle) + '</p>' : '') +
        '</div>';
      flatEl.classList.add('open');
      }
    }

    document.getElementById('btnFirst').disabled = curIdx <= 0;
    document.getElementById('btnPrev').disabled = curIdx <= 0;
    document.getElementById('btnNext').disabled = curIdx >= viewerItems.length - 1;
    document.getElementById('btnLast').disabled = curIdx >= viewerItems.length - 1;
    const pgPicker = document.getElementById('btnPagePicker');
    const stepText = step
      ? (pg.kind === 'play_features' ? (step.label || pg.label || 'Play Features') : ('Step ' + step.stepNum))
      : pg.label;
    if (isWordless) {
      pgPicker.textContent = (curIdx + 1) + ' / ' + viewerItems.length;
    } else {
      pgPicker.textContent = stepText + ' · ' + (curIdx + 1) + ' / ' + viewerItems.length;
    }
    flatEl.scrollTop = 0;
    if (window.syncFlatJump) { window.syncFlatJump(); requestAnimationFrame(window.syncFlatJump); }
    const srEl = document.getElementById('srStatus');
    if (srEl) srEl.textContent = stepText + ', ' + (curIdx + 1) + ' of ' + viewerItems.length;
    const scrub = document.getElementById('pageScrubber');
    const maxScrub = Math.max(0, viewerItems.length - 1);
    scrub.max = String(maxScrub);
    scrub.value = String(curIdx);
    const scrubPct = maxScrub > 0 ? (curIdx / maxScrub) * 100 : 100;
    scrub.style.setProperty('--scrub-pct', scrubPct.toFixed(2) + '%');
    if (scene) requestDraw();
  }

  function syncDrawerScrollButtons() {
    const list = document.getElementById('drawerList');
    const topBtn = document.getElementById('btnDrawerJumpTop');
    const bottomBtn = document.getElementById('btnDrawerJumpBottom');
    if (!list || !topBtn || !bottomBtn) return;
    const threshold = 8;
    const maxScroll = Math.max(0, list.scrollHeight - list.clientHeight);
    if (list.clientHeight <= 0 || maxScroll <= threshold) {
      topBtn.hidden = true;
      bottomBtn.hidden = true;
      return;
    }
    const clampedTop = Math.min(maxScroll, Math.max(0, list.scrollTop));
    topBtn.hidden = !(clampedTop > threshold);
    bottomBtn.hidden = !(maxScroll - clampedTop > threshold);
  }

  function scrollDrawerTo(edge) {
    const list = document.getElementById('drawerList');
    if (!list) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetTop = edge === 'top' ? 0 : Math.max(0, list.scrollHeight - list.clientHeight);
    if (typeof list.scrollTo === 'function') {
      list.scrollTo({ top: targetTop, behavior: reduced ? 'auto' : 'smooth' });
    } else {
      list.scrollTop = targetTop;
    }
    syncDrawerScrollButtons();
  }

  function openDrawer(filter) {
    const isWordless = Boolean(DATA.wordless);
    const list = document.getElementById('drawerList');
    const bomIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/></svg>';
    const docIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" x2="16" y1="8" y2="8"/><line x1="8" x2="16" y1="12" y2="12"/><line x1="8" x2="12" y1="16" y2="16"/></svg>';
    if (drawerThumbObserver) {
      drawerThumbObserver.disconnect();
      drawerThumbObserver = null;
    }
    drawerThumbQueue = [];
    const hitByIdx = new Map();
    if (filter && filter.hits) filter.hits.forEach((h) => hitByIdx.set(h.vIdx, h));
    list.innerHTML = viewerItems.map((it, idx) => {
      if (filter && !hitByIdx.has(idx)) return '';
      const label = isWordless
        ? (it.step ? String(it.step.stepNum) : (it.page.bagNumber ? '#' + it.page.bagNumber : (it.page.badge || it.page.label || String(idx + 1))))
        : (it.step
            ? (it.page.kind === 'play_features'
                ? ((it.page.label || 'Play Features') + ' · ' + (it.step.label || ('Option ' + it.step.stepNum)))
                : ('Step ' + it.step.stepNum + (it.page.chapterName ? ' · ' + it.page.chapterName : '')))
            : it.page.label);
      const hasScene = Boolean(it.step || it.page.scene);
      const cachedUrl = hasScene ? drawerThumbCache.get(idx) : '';
      const thumbInner = hasScene
        ? (cachedUrl ? '<img src="' + cachedUrl + '" alt="" />' : '')
        : (it.page.kind === 'bom' ? bomIcon : docIcon);
      const thumbAttr = hasScene
        ? ' data-thumb-idx="' + idx + '"' + (cachedUrl ? ' data-thumb-loaded="1"' : '')
        : '';
      const subThumbUrl = (it.step && it.step.isSubmodelStep && it.step.submodelThumbKey && DATA.submodelThumbs)
        ? DATA.submodelThumbs[it.step.submodelThumbKey]
        : '';
      const subPreviewHtml = subThumbUrl
        ? '<span class="drawer-sub-preview"><img src="' + subThumbUrl + '" alt="" /></span>'
        : '';
      return '<button type="button" class="drawer-item ' + (idx === curIdx ? 'active' : '') + '"' + (idx === curIdx ? ' aria-current="page"' : '') + ' data-idx="' + idx + '" data-page-kind="' + esc(it.page.kind || '') + '">' +
        '<span class="drawer-thumb"' + thumbAttr + '>' + thumbInner + '</span>' +
        subPreviewHtml +
        '<span class="drawer-label">' + esc(label) + '</span>' +
        (filter && filter.part ? '<span class="drawer-part">' + (safeImgSrc(filter.part.thumb) ? '<img src="' + safeImgSrc(filter.part.thumb) + '" alt="" />' : '') + '<b>' + hitByIdx.get(idx).qty + '×</b></span>' : '') +
      '</button>';
    }).join('');
    list.querySelectorAll('[data-idx]').forEach((btn) => {
      btn.onclick = () => {
        curIdx = Number(btn.getAttribute('data-idx'));
        closeDrawer();
        renderView();
      };
    });
    document.getElementById('drawerBackdrop').classList.add('open');
    const pickerBtn = document.getElementById('btnPagePicker');
    if (pickerBtn) pickerBtn.setAttribute('aria-expanded', 'true');
    const activeItem = list.querySelector('.drawer-item.active');
    if (activeItem && typeof activeItem.scrollIntoView === 'function') {
      activeItem.scrollIntoView({ block: 'center' });
    }
    const closeBtn = document.getElementById('btnCloseDrawer');
    if (activeItem && typeof activeItem.focus === 'function') {
      activeItem.focus({ preventScroll: true });
    } else if (closeBtn && typeof closeBtn.focus === 'function') {
      closeBtn.focus({ preventScroll: true });
    }
    const queueThumb = (idx) => {
      if (drawerThumbQueue.indexOf(idx) < 0) drawerThumbQueue.push(idx);
      if (!drawerThumbPumpScheduled) {
        drawerThumbPumpScheduled = true;
        requestAnimationFrame(pumpDrawerThumbs);
      }
    };
    const slots = list.querySelectorAll('[data-thumb-idx]:not([data-thumb-loaded="1"])');
    if (typeof IntersectionObserver === 'function') {
      drawerThumbObserver = new IntersectionObserver((entries) => {
        for (const ent of entries) {
          if (!ent.isIntersecting) continue;
          const idx = Number(ent.target.getAttribute('data-thumb-idx'));
          if (Number.isFinite(idx)) queueThumb(idx);
          if (drawerThumbObserver) drawerThumbObserver.unobserve(ent.target);
        }
      }, { root: list, rootMargin: '140px 0px' });
      slots.forEach((s) => drawerThumbObserver.observe(s));
    } else {
      const start = Math.max(0, curIdx - 6);
      const end = Math.min(viewerItems.length - 1, curIdx + 12);
      for (let i = start; i <= end; i++) {
        if (viewerItems[i].step || viewerItems[i].page.scene) queueThumb(i);
      }
    }
    syncDrawerScrollButtons();
    requestAnimationFrame(syncDrawerScrollButtons);
  }

  document.getElementById('btnFirst').onclick = () => { if (curIdx > 0) { curIdx = 0; renderView(); } };
  document.getElementById('btnPrev').onclick = () => { if (curIdx > 0) { curIdx--; renderView(); } };
  document.getElementById('btnNext').onclick = () => { if (curIdx < viewerItems.length - 1) { curIdx++; renderView(); } };
  document.getElementById('btnLast').onclick = () => { if (curIdx < viewerItems.length - 1) { curIdx = viewerItems.length - 1; renderView(); } };
  document.getElementById('pageScrubber').oninput = (e) => { curIdx = Number(e.target.value) || 0; renderView(); };
  document.getElementById('btnPagePicker').onclick = () => openDrawer();
  document.getElementById('btnCloseDrawer').onclick = closeDrawer;
  document.getElementById('drawerBackdrop').onclick = (e) => { if (e.target.id === 'drawerBackdrop') closeDrawer(); };
  document.getElementById('drawerList').addEventListener('scroll', syncDrawerScrollButtons, { passive: true });
  (function wireFlatJump() {
    const flat = document.getElementById('flatView');
    const topB = document.getElementById('btnFlatJumpTop');
    const botB = document.getElementById('btnFlatJumpBottom');
    window.syncFlatJump = function () {
      const open = flat.classList.contains('open');
      const max = Math.max(0, flat.scrollHeight - flat.clientHeight);
      topB.hidden = !(open && max > 8 && flat.scrollTop > 8);
      botB.hidden = !(open && max > 8 && max - flat.scrollTop > 8);
    };
    const go = (top) => {
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const y = top ? 0 : Math.max(0, flat.scrollHeight - flat.clientHeight);
      if (typeof flat.scrollTo === 'function') flat.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
      else flat.scrollTop = y;
    };
    topB.onclick = () => go(true);
    botB.onclick = () => go(false);
    flat.addEventListener('scroll', window.syncFlatJump, { passive: true });
    window.addEventListener('resize', window.syncFlatJump);
  })();
  document.getElementById('btnDrawerJumpTop').onclick = () => scrollDrawerTo('top');
  document.getElementById('btnDrawerJumpBottom').onclick = () => scrollDrawerTo('bottom');
  document.getElementById('btnResetCam').onclick = resetCameraSmooth;
  document.getElementById('btnZoomIn').onclick = () => { targetCam = null; cam.zoom = Math.min(4.8, cam.zoom * 1.2); requestDraw(); };
  document.getElementById('btnZoomOut').onclick = () => { targetCam = null; cam.zoom = Math.max(0.4, cam.zoom / 1.2); requestDraw(); };
  document.getElementById('btnTogglePli').onclick = () => { showPli = !showPli; renderView(); };
  const btnXrayEl = document.getElementById('btnXrayToggle');
  if (btnXrayEl) btnXrayEl.onclick = () => { emphasisActive = !emphasisActive; btnXrayEl.classList.toggle('active', emphasisActive); btnXrayEl.setAttribute('aria-pressed', emphasisActive ? 'true' : 'false'); requestDraw(); };
  function syncExplodeButtonState(hasPoseRotation) {
    const btnExplode = document.getElementById('btnToggleExplode');
    if (!btnExplode) return;
    const hasPfAnim = Boolean(activeScene && activeScene.playFeatureAnim);
    if (hasPfAnim) {
      btnExplode.classList.toggle('active', pfAnimPlaying);
      btnExplode.setAttribute('aria-pressed', pfAnimPlaying ? 'true' : 'false');
      btnExplode.innerHTML = pfAnimPlaying ? PF_PAUSE_ICON_SVG : PF_PLAY_ICON_SVG;
      const pfLabel = pfAnimPlaying ? 'Pause play feature animation' : 'Play feature animation';
      btnExplode.title = pfLabel;
      btnExplode.setAttribute('aria-label', pfLabel);
      return;
    }
    btnExplode.classList.toggle('active', explodeActive);
    btnExplode.setAttribute('aria-pressed', explodeActive ? 'true' : 'false');
    if (hasPoseRotation) {
      btnExplode.innerHTML = explodeActive ? POSE_FORWARD_ICON_SVG : POSE_REWIND_ICON_SVG;
      const exLabel = explodeActive ? 'Play rotation animation forward' : 'Rewind rotation animation';
      btnExplode.title = exLabel;
      btnExplode.setAttribute('aria-label', exLabel);
    } else {
      btnExplode.innerHTML = EXPLODE_ICON_SVG;
      btnExplode.title = 'Toggle piece placement offset';
      btnExplode.setAttribute('aria-label', 'Toggle piece placement offset');
    }
  }
  const btnExplodeEl = document.getElementById('btnToggleExplode');
  if (btnExplodeEl) {
    btnExplodeEl.onclick = () => {
      if (activeScene && activeScene.playFeatureAnim) {
        pfAnimPlaying = !pfAnimPlaying;
        pfAnimLastTs = 0;
        syncExplodeButtonState(false);
        requestDraw();
        return;
      }
      explodeActive = !explodeActive;
      targetExplodeT = explodeActive ? 1 : 0;
      syncExplodeButtonState(Boolean(activeScene && activeScene.poseRotation));
      requestDraw();
    };
  }

  window.addEventListener('keydown', (e) => {
    const drawerBd = document.getElementById('drawerBackdrop');
    if (drawerBd && drawerBd.classList.contains('open')) {
      if (e.key === 'Escape') { e.preventDefault(); closeDrawer(); return; }
      if (e.key === 'Tab') {
        const focusables = Array.from(drawerBd.querySelectorAll('button:not([disabled]):not([hidden]), [tabindex]:not([tabindex="-1"])'));
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
        return;
      }
      return;
    }
    const tgt = e.target;
    if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.tagName === 'SELECT' || tgt.isContentEditable)) {
      if (e.key === 'Escape') tgt.blur();
      return;
    }
    if (e.key === 'ArrowRight' || (e.key === ' ' && !(tgt && (tgt.tagName === 'BUTTON' || tgt.tagName === 'A')))) { if (curIdx < viewerItems.length - 1) { curIdx++; renderView(); } }
    else if (e.key === 'ArrowLeft') { if (curIdx > 0) { curIdx--; renderView(); } }
    else if (e.key === 'Home') { if (curIdx > 0) { curIdx = 0; renderView(); } }
    else if (e.key === 'End') { if (curIdx < viewerItems.length - 1) { curIdx = viewerItems.length - 1; renderView(); } }
    else if (e.key === 'a' || e.key === 'A') { targetCam = null; cam.az -= 15; requestDraw(); }
    else if (e.key === 'd' || e.key === 'D') { targetCam = null; cam.az += 15; requestDraw(); }
    else if (e.key === 'w' || e.key === 'W') { targetCam = null; cam.el = Math.min(82, cam.el + 12); requestDraw(); }
    else if (e.key === 's' || e.key === 'S') { targetCam = null; cam.el = Math.max(-75, cam.el - 12); requestDraw(); }
    else if (e.key === 'r' || e.key === 'R') { resetCameraSmooth(); }
    else if (e.key === '+' || e.key === '=') { cam.zoom = Math.min(4.8, cam.zoom * 1.15); requestDraw(); }
    else if (e.key === '-' || e.key === '_') { cam.zoom = Math.max(0.4, cam.zoom / 1.15); requestDraw(); }
    else if (e.key === 'Escape') { closeDrawer(); }
  });
  window.addEventListener('resize', () => { requestDraw(); syncDrawerScrollButtons(); });

  let glDisposed = false;
  function disposeGlResources() {
    if (glDisposed) return;
    glDisposed = true;
    try {
      for (const pr of decodedProtos) {
        if (!pr.gpu) continue;
        if (pr.gpu.tp) gl.deleteBuffer(pr.gpu.tp);
        if (pr.gpu.tn) gl.deleteBuffer(pr.gpu.tn);
        if (pr.gpu.tc) gl.deleteBuffer(pr.gpu.tc);
        if (pr.gpu.lp) gl.deleteBuffer(pr.gpu.lp);
        if (pr.gpu.lc) gl.deleteBuffer(pr.gpu.lc);
        for (const td of pr.gpu.td || []) {
          if (td.tp) gl.deleteBuffer(td.tp);
          if (td.tn) gl.deleteBuffer(td.tn);
          if (td.uv) gl.deleteBuffer(td.uv);
          if (td.tc) gl.deleteBuffer(td.tc);
        }
        pr.gpu = null;
      }
      for (const b of [arrowDynBufs.tp, arrowDynBufs.tn, arrowDynBufs.tc, arrowDynBufs.lp, arrowDynBufs.lc]) {
        if (b) gl.deleteBuffer(b);
      }
      for (const tex of glTextures.values()) gl.deleteTexture(tex);
      glTextures.clear();
      if (emptyTex) gl.deleteTexture(emptyTex);
      gl.deleteProgram(progs.tri.p);
      gl.deleteProgram(progs.tex.p);
      gl.deleteProgram(progs.line.p);
      canvas.width = 0;
      canvas.height = 0;
      const loseExt = gl.getExtension('WEBGL_lose_context');
      if (loseExt) loseExt.loseContext();
    } catch (_) {}
  }
  window.addEventListener('pagehide', disposeGlResources);
  window.addEventListener('beforeunload', disposeGlResources);

  renderView();
  } catch (err) {
    document.documentElement.classList.remove('js-3d-active');
  }
})();
</script>
</body>
</html>`;
}
