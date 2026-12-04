/* eslint-disable */
// Brick Instruction Works — Interactive WebGL Manual Studio Runtime
// Compiled & bundled locally by Vite for GitHub Pages and Neocities deployment.

import { MINIFIG_BUILD_CAMERA } from '../engine/minifigPose';
import { collectStep1to1RulerRows, computeRulerCardLayout, detectCoaxialPositionCallout, draw1to1RulerCardCanvas, draw1to1RulerCardPillCanvas, drawLengthBadgeCanvas, shouldShowCoaxialPositionCallout } from '../engine/lengthBadges';
import { drawProgressBarCanvas } from '../engine/buildRoadmap';
import { computeAttachmentStarburstPlacement, detectConfusablePliColors, detectNonOrthogonalArticulationAngle, drawAttachmentStarburstCanvas, drawCalmCelebrationCanvas, drawCurvedMotionArrowCanvas, drawOrthogonalLeadersCanvas, projectInlineCalloutLeaderTargets, resolveCalloutLeaderColor, resolveInlineCalloutInstanceGroups, routeOrthogonalLeaders } from '../engine/calloutCraft';
import { detectRadialSymmetricCompletion } from '../engine/substepStrips';
import {
  applyPlayFeaturePoseToParts,
  collectPlayFeatureModelInputs,
  computePlayFeatureDividerLines,
  computePlayFeatureGridLayout,
  detectPlayFeaturePanels,
  drawPlayFeatureArrowCanvas,
} from '../engine/playFeatures';
import { BRICK_SEPARATOR_PANELS, drawBrickSeparatorActionArrows } from '../engine/brickSeparatorGuide';
import { detectMosaicGridStep, drawMosaicChartCanvas } from '../engine/mosaicChart';
import { computePageDividerLines, computePageSlotRects, resolveEffectiveStepBorderStyle, resolvePageNumberSide } from '../engine/pageLayout';
import { computeBomCellTypography, computeBomTableColumns, computeBomTableTypography, getEnabledBomFields, wrapBomTextLines } from '../engine/partsList';
import { computeProportionalPliLayout } from '../engine/pliProportional';
import { computeCoverHeroRenderSize, computeMinifigDiagramRenderSize, computePdfPagePixelDimensions, computeStepSlotRenderSize } from '../engine/stepRenderResolution';
import { THEME_FONTS, ensureThemeFontsLoaded, fillThemeBackgroundCanvas, getStepDividerLineColor, isDarkHexColor, sanitizePliScale, sanitizeStepBorderStyle, themeCanvasFont, toHexColor } from '../themes/customThemes';
import { BACK_COVER_CREDIT, COVER_MADE_WITH_LABEL, COVER_QR_HINT_TEXT, PROGRAM_NAME, PROGRAM_URL, computeCoverLayout, normalizeBackMeta, normalizeCompleteMeta, normalizeCoverMeta } from '../cover/coverLayout';
import { drawQrCanvas } from '../cover/qrCode';
import { buildPdfBinaryChunks, canvasRectToPdfLink } from '../export/pdfBinary';
import { computeCanonicalPxPerInch, computePageTypography, isPageLandscape } from '../engine/pageTypography';
import { classifyStepHintAction, drawAttachArrowIconCanvas, drawBomTableHeaderIconCanvas, drawBrickGlyphCanvas, drawMinifigPoseIconCanvas, drawNumberedBagCanvas, drawPoseAdjustIconCanvas, drawStepHintIconCanvas, drawStepsBookletIconCanvas, formatMinifig1to1Header, formatMinifigPoseBadgeText } from '../engine/wordlessMode';
import { computeRotationBadgePlacement } from '../engine/rotationBadgeLayout';
import { COLORS, DENSITY_PAD, normId, resolveColorInfo } from './catalog';
import { isRenderEntryUsable } from './renderCache';

import { BRAND_LOGO_PATHS, BRAND_LOGO_ROTATION_DEG } from './catalog';

export interface PdfExporterDeps {
  computePartWorldStuds?: (part: any) => Array<[number, number, number, number, number, number]>;
  computeWorldBox: (part: any) => any;
  drawFireworksCanvas: (...args: any[]) => any;
  drawRotationCueBadgeCanvasAt: (...args: any[]) => any;
  ensureBrickSeparatorPartsLoaded?: (rerenderOnLoad?: boolean) => Promise<boolean>;
  formatPageNumber: (...args: any[]) => any;
  getActivePagePhysicalInches: (...args: any[]) => any;
  getActualSizeGuide: (...args: any[]) => any;
  getAllParts: (...args: any[]) => any;
  getAllSteps: (...args: any[]) => any;
  getBomPartThumb: (...args: any[]) => any;
  getCoverHeroGpuMaxDim: (...args: any[]) => any;
  getEffectiveBomConfig: (...args: any[]) => any;
  getEffectiveMinifigStyle: (...args: any[]) => any;
  getEffectivePartOffsets: (...args: any[]) => any;
  getEffectiveStepCue: (...args: any[]) => any;
  getMinifigSequentialPlanForStep: (...args: any[]) => any;
  getMinifigThumb: (...args: any[]) => any;
  getMirroredSubassemblyMap: (...args: any[]) => any;
  getPliThumb: (...args: any[]) => any;
  getPliThumbInfo: (...args: any[]) => any;
  getPoseOverlayOptsForStep: (...args: any[]) => any;
  getPreviousPartsForStep: (...args: any[]) => any;
  getRenderNewPartsForStep: (...args: any[]) => any;
  getStepCamera: (...args: any[]) => any;
  getSubmodelThumb: (...args: any[]) => any;
  getThemeForPage: (...args: any[]) => any;
  measureRotationCueBadgeCanvas: (...args: any[]) => any;
  releaseStudioTransientBuffers?: () => void;
  renderCoverHeroSnapshot: (...args: any[]) => any;
  renderMinifigExplodedDiagram: (...args: any[]) => any;
  renderMinifigOneToOne: (...args: any[]) => any;
  attach1to1Ruler3dImages: (...args: any[]) => any;
  renderMinifigSequentialStage: (...args: any[]) => any;
  renderSnapshot: (...args: any[]) => any;
  resolvePart: (...args: any[]) => any;
  resolveStepInlineCallout: (...args: any[]) => any;
  resolveStepPageProgressBar: (...args: any[]) => any;
  showToast: (...args: any[]) => any;
  snapshotEngine: any;
  state: any;
}

export function createPdfExporter(deps: PdfExporterDeps) {
  const {
    computePartWorldStuds,
    computeWorldBox,
    drawFireworksCanvas,
    drawRotationCueBadgeCanvasAt,
    ensureBrickSeparatorPartsLoaded,
    formatPageNumber,
    getActivePagePhysicalInches,
    getActualSizeGuide,
    getAllParts,
    getAllSteps,
    getBomPartThumb,
    getCoverHeroGpuMaxDim,
    getEffectiveBomConfig,
    getEffectiveMinifigStyle,
    getEffectivePartOffsets,
    getEffectiveStepCue,
    getMinifigSequentialPlanForStep,
    getMinifigThumb,
    getMirroredSubassemblyMap,
    getPliThumb,
    getPliThumbInfo,
    getPoseOverlayOptsForStep,
    getPreviousPartsForStep,
    getRenderNewPartsForStep,
    getStepCamera,
    getSubmodelThumb,
    getThemeForPage,
    measureRotationCueBadgeCanvas,
    releaseStudioTransientBuffers,
    renderCoverHeroSnapshot,
    renderMinifigExplodedDiagram,
    renderMinifigOneToOne,
    attach1to1Ruler3dImages,
    renderMinifigSequentialStage,
    renderSnapshot,
    resolvePart,
    resolveStepInlineCallout,
    resolveStepPageProgressBar,
    showToast,
    snapshotEngine,
    state,
  } = deps;

// 12. PURE-JS MULTI-PAGE PDF 1.4 GENERATOR (Imported from src/export/pdfBinary.ts)
// =========================================================================
function getPdfPaperPts() {
  const [wIn, hIn] = getActivePagePhysicalInches();
  return [Math.round(wIn * 72), Math.round(hIn * 72)];
}

function loadImgPromise(src: any) {
  return new Promise((res: any) => { const img = new Image(); img.onload = () => res(img); img.onerror = () => res(null); img.src = src; });
}

function resolveRenderDrawable(entry: any) {
  if (!entry) return Promise.resolve(null);
  if (isRenderEntryUsable(entry)) return Promise.resolve(entry.canvas);
  return entry.url ? loadImgPromise(entry.url) : Promise.resolve(null);
}

function releaseTransientCanvas(entry: any) {
  if (entry && entry.canvas && !entry.canvas.isConnected) {
    entry.canvas.width = 0;
    entry.canvas.height = 0;
  }
}

function drawContain(ctx: any, img: any, x: any, y: any, w: any, h: any) {
  if (!img || !img.width || !img.height || w <= 2 || h <= 2) return null;
  const sc = Math.min(w / img.width, h / img.height);
  const dw = img.width * sc, dh = img.height * sc;
  const dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
  return { x: dx, y: dy, w: dw, h: dh };
}

function drawAlignedContain(ctx: any, img: any, x: any, y: any, maxW: any, maxH: any, alignX = 'left', alignY = 'top') {
  if (!img || !img.width || !img.height || maxW <= 2 || maxH <= 2) return null;
  const sc = Math.min(maxW / img.width, maxH / img.height);
  const dw = img.width * sc, dh = img.height * sc;
  const dx = alignX === 'right' ? (x + maxW - dw) : alignX === 'center' ? (x + (maxW - dw) / 2) : x;
  const dy = alignY === 'bottom' ? (y + maxH - dh) : alignY === 'center' ? (y + (maxH - dh) / 2) : y;
  ctx.drawImage(img, dx, dy, dw, dh);
  return { x: dx, y: dy, w: dw, h: dh };
}

function drawCoverImage(ctx: any, img: any, x: any, y: any, w: any, h: any) {
  if (!img || !img.width || !img.height || w <= 2 || h <= 2) return;
  const sc = Math.max(w / img.width, h / img.height);
  const dw = img.width * sc, dh = img.height * sc;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}

function drawRoundedRectPath(ctx: any, x: any, y: any, w: any, h: any, r: any) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawWrappedText(ctx: any, text: any, x: any, y: any, maxW: any, lineH: any, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 0;
  const lines: any[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxW) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length >= maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(' ');
        current = rest;
        break;
      }
    }
  }
  lines.push(current);
  const finalLines = lines.slice(0, maxLines);
  finalLines.forEach((ln: any, idx: any) => {
    ctx.fillText(ln, x, y + idx * lineH, maxW);
  });
  return finalLines.length * lineH;
}

function drawBrandLogoCanvas(ctx: any, x: any, y: any, size: any) {
  if (typeof Path2D === 'undefined') return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 64, size / 64);
  ctx.translate(32, 32);
  ctx.rotate((BRAND_LOGO_ROTATION_DEG * Math.PI) / 180);
  ctx.translate(-32, -32);
  for (const [d, col] of BRAND_LOGO_PATHS) { ctx.fillStyle = col; ctx.fill(new Path2D(d)); }
  ctx.restore();
}

async function renderPageToJpegBytes(page: any, pxW: any, pxH: any, pageWpt = 792, pageHpt = 612, format: 'jpeg' | 'png' = 'jpeg') {
  const canvas = document.createElement('canvas');
  canvas.width = pxW; canvas.height = pxH;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const theme = getThemeForPage(page);
  await ensureThemeFontsLoaded(theme);
  const allParts = getAllParts(state.model);
  const allSteps = getAllSteps(state.model);
  const links: any[] = [];

  // Fill background (supports solid, angled gradient, opposite-page mirroring, and blueprint grid for built-in & custom themes)
  const mirrorBg = resolvePageNumberSide(page.num, 'outside') === 'left';
  fillThemeBackgroundCanvas(ctx, theme, pxW, pxH, { mirror: mirrorBg });

  const [wIn, hIn] = getActivePagePhysicalInches();
  const pxPerInch = pxW / Math.max(1, wIn);
  const canonicalPxPerInch = computeCanonicalPxPerInch(state.paperFormat || 'a4', wIn, hIn);
  const canonicalScale = pxPerInch / Math.max(1, canonicalPxPerInch);
  const typo = computePageTypography({
    widthIn: wIn,
    heightIn: hIn,
    pxPerInch,
    density: state.density,
    bomDensity: state.bomConfig?.density,
  });
  const pad = typo.pad;
  const footerH = typo.footerH;
  const footerTextY = pxH - Math.max(6, Math.round(pad * 0.42)) - Math.round(typo.footerFont * 1.15);
  const pgNumText = formatPageNumber(page.num, state.pages.length);
  const pgNumSide = pgNumText ? resolvePageNumberSide(page.num, state.pageNumberPosition) : 'right';
  const wordless = Boolean(state.wordlessMode);
  const showFooterTitle = !wordless && Boolean(state.showPageTitle);
  const drawFooter = (leftLabel: any, progressBar: any = null) => {
    const gap = Math.round(typo.pt(12));
    const hasTitle = Boolean(showFooterTitle && leftLabel);
    const hasNum = Boolean(pgNumText);
    const progressFrac = typeof progressBar === 'number'
      ? progressBar
      : (progressBar && typeof progressBar.fraction === 'number' ? progressBar.fraction : null);
    const hasBar = typeof progressFrac === 'number' && state.showProgressBar !== false;
    const barSegment = hasBar && progressBar && typeof progressBar === 'object' && (progressBar.segment === 'left' || progressBar.segment === 'right')
      ? progressBar.segment
      : 'full';
    const maxTitleW = Math.round(pxW * 0.32);

    let barLeft = pad;
    let barRight = pxW - pad;

    if (barSegment === 'left') {
      // Even (verso) spread page: progress bar exits flush at right spine (x = pxW).
      barLeft = pad;
      barRight = pxW;
      if (pgNumSide === 'left' && hasNum) {
        ctx.fillStyle = theme.text;
        ctx.textAlign = 'left';
        ctx.font = themeCanvasFont(theme, 700, typo.footerFont);
        ctx.fillText(pgNumText, pad, footerTextY);
        barLeft = pad + ctx.measureText(pgNumText).width + gap;
      }
      if (hasTitle) {
        ctx.fillStyle = theme.muted;
        ctx.textAlign = 'left';
        ctx.font = themeCanvasFont(theme, 600, typo.footerFont);
        const measured = ctx.measureText(leftLabel).width;
        ctx.fillText(leftLabel, barLeft, footerTextY, maxTitleW);
        barLeft += Math.min(maxTitleW, measured) + gap;
      }
      if (pgNumSide === 'right' && hasNum) {
        ctx.fillStyle = theme.text;
        ctx.textAlign = 'right';
        ctx.font = themeCanvasFont(theme, 700, typo.footerFont);
        ctx.fillText(pgNumText, pxW - pad, footerTextY - Math.round(typo.footerFont * 1.15));
        ctx.textAlign = 'left';
      }
    } else if (barSegment === 'right') {
      // Odd (recto) spread page: progress bar enters flush from left spine (x = 0).
      barLeft = 0;
      barRight = pxW - pad;
      if (hasNum) {
        ctx.fillStyle = theme.text;
        ctx.textAlign = 'right';
        ctx.font = themeCanvasFont(theme, 700, typo.footerFont);
        ctx.fillText(pgNumText, pxW - pad, footerTextY);
        barRight = pxW - pad - ctx.measureText(pgNumText).width - gap;
      }
      if (hasTitle) {
        ctx.fillStyle = theme.muted;
        ctx.textAlign = 'right';
        ctx.font = themeCanvasFont(theme, 600, typo.footerFont);
        const measured = ctx.measureText(leftLabel).width;
        ctx.fillText(leftLabel, barRight, footerTextY, maxTitleW);
        barRight -= Math.min(maxTitleW, measured) + gap;
      }
      ctx.textAlign = 'left';
    } else if (pgNumSide === 'left' && hasNum) {
      ctx.fillStyle = theme.text;
      ctx.textAlign = 'left';
      ctx.font = themeCanvasFont(theme, 700, typo.footerFont);
      ctx.fillText(pgNumText, pad, footerTextY);
      const numW = ctx.measureText(pgNumText).width;
      barLeft = pad + numW + gap;

      if (hasTitle) {
        ctx.fillStyle = theme.muted;
        ctx.textAlign = 'right';
        ctx.font = themeCanvasFont(theme, 600, typo.footerFont);
        const availTitleW = hasBar
          ? maxTitleW
          : Math.max(40, pxW - pad * 2 - numW - gap);
        const measured = ctx.measureText(leftLabel).width;
        ctx.fillText(leftLabel, pxW - pad, footerTextY, availTitleW);
        barRight = pxW - pad - Math.min(maxTitleW, measured + gap);
      }
      ctx.textAlign = 'left';
    } else {
      if (hasTitle) {
        ctx.fillStyle = theme.muted;
        ctx.textAlign = 'left';
        ctx.font = themeCanvasFont(theme, 600, typo.footerFont);
        let numW = 0;
        if (hasNum) {
          ctx.font = themeCanvasFont(theme, 700, typo.footerFont);
          numW = ctx.measureText(pgNumText).width;
          ctx.font = themeCanvasFont(theme, 600, typo.footerFont);
        }
        const availTitleW = hasBar
          ? maxTitleW
          : Math.max(40, pxW - pad * 2 - (hasNum ? numW + gap : 0));
        const measured = ctx.measureText(leftLabel).width;
        ctx.fillText(leftLabel, pad, footerTextY, availTitleW);
        barLeft = pad + Math.min(maxTitleW, measured + gap);
      }
      if (hasNum) {
        ctx.fillStyle = theme.text;
        ctx.textAlign = 'right';
        ctx.font = themeCanvasFont(theme, 700, typo.footerFont);
        ctx.fillText(pgNumText, pxW - pad, footerTextY);
        barRight = pxW - pad - ctx.measureText(pgNumText).width - gap;
        ctx.textAlign = 'left';
      }
    }
    if (hasBar && barRight - barLeft > 40) {
      drawProgressBarCanvas(
        ctx,
        barLeft,
        footerTextY + typo.footerFont * 0.52,
        barRight - barLeft,
        progressFrac,
        { accent: theme.accent, barHeight: Math.max(3, Math.round(typo.pt(3.2))), segment: barSegment },
      );
    }
  };
  ctx.fillStyle = theme.text;
  ctx.textBaseline = 'top';

  if (page.kind === 'cover') {
    const dens = (DENSITY_PAD as Record<string, any>)[state.density] || DENSITY_PAD.balanced;
    const cm = normalizeCoverMeta(state.coverMeta, !wordless);
    const showCoverText = cm.showText !== false;
    const title = showCoverText ? (cm.title || state.model.title || 'Untitled Model').trim() : '';
    const sub = showCoverText ? (cm.subtitle || '').trim() : '';
    const layout = computeCoverLayout({
      pageW: pxW,
      pageH: pxH,
      hasCreatorLogo: Boolean(cm.creatorLogoSrc),
      hasTitle: showCoverText && title.length > 0,
      hasSubtitle: showCoverText && sub.length > 0,
      hasThemeImage: Boolean(cm.themeImageSrc),
      densityPadFactor: dens.pad / 20,
    });

    if (cm.bgSrc) {
      const bgImg = await loadImgPromise(cm.bgSrc);
      if (bgImg) drawCoverImage(ctx, bgImg, 0, 0, pxW, pxH);
    }

    // 1. High-Quality Page-Filling Hero Model Render (300 DPI print quality)
    const heroSize = computeCoverHeroRenderSize({
      heroWidth: layout.heroRect.w,
      heroHeight: layout.heroRect.h,
      mode: 'pdf',
      gpuMaxDim: getCoverHeroGpuMaxDim(),
    });
    const snap = renderCoverHeroSnapshot(
      allParts,
      cm.az,
      cm.el,
      cm.zoom,
      heroSize.width,
      heroSize.height,
      theme,
    );
    const heroImg = await resolveRenderDrawable(snap);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    drawContain(ctx, heroImg, layout.heroRect.x, layout.heroRect.y, layout.heroRect.w, layout.heroRect.h);

    // 2. Top-Left: Optional Creator Logo + Optional Model Name & Subtitle
    let topLeftY = layout.pad;
    if (cm.creatorLogoSrc) {
      const creatorImg = await loadImgPromise(cm.creatorLogoSrc);
      const drawn = drawAlignedContain(
        ctx,
        creatorImg,
        layout.pad,
        topLeftY,
        layout.creatorLogoMaxW,
        layout.creatorLogoMaxH,
        'left',
        'top',
      );
      if (drawn) topLeftY += drawn.h + layout.creatorLogoGap;
    }

    if (showCoverText && (title || sub)) {
      ctx.save();
      if (cm.bgSrc) {
        ctx.shadowColor = 'rgba(0,0,0,0.28)';
        ctx.shadowBlur = Math.max(4, Math.round(pxH * 0.008));
        ctx.shadowOffsetY = 1;
      }
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      let titleH = 0;
      if (title) {
        ctx.fillStyle = theme.text;
        ctx.font = themeCanvasFont(theme, 800, layout.titleFontPx);
        titleH = drawWrappedText(ctx, title, layout.pad, topLeftY, layout.topLeftMaxW, layout.titleLineHeightPx, 2);
      }

      if (sub) {
        ctx.fillStyle = theme.muted;
        ctx.font = themeCanvasFont(theme, 500, layout.subtitleFontPx);
        drawWrappedText(
          ctx,
          sub,
          layout.pad,
          topLeftY + (titleH > 0 ? titleH + layout.subtitleGap : 0),
          layout.topLeftMaxW,
          Math.round(layout.subtitleFontPx * 1.25),
          2,
        );
      }
      ctx.restore();
    }

    // 3. Top-Right: Optional Theming Image
    if (cm.themeImageSrc) {
      const themeImg = await loadImgPromise(cm.themeImageSrc);
      drawAlignedContain(
        ctx,
        themeImg,
        pxW - layout.pad - layout.topRightMaxW,
        layout.pad,
        layout.topRightMaxW,
        layout.topRightMaxH,
        'right',
        'top',
      );
    }

    // 4. Bottom-Right: Non-Editable Clickable Program Attribution + QR Code
    {
      const darkBg = isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff'));
      const qr = layout.qrCardRect;
      const lineW = Math.max(1, Math.round(pxH * 0.0014));
      const brandPadX = layout.brandPadX;
      const brandInnerGap = layout.brandInnerGap;
      const qrHintArrowGap = Math.max(3, Math.round(layout.brandQrHintFontPx * 0.35));
      const qrHintArrowSize = Math.max(7, Math.round(layout.brandQrHintFontPx * 1.05));

      ctx.font = themeCanvasFont(theme, 600, layout.brandEyebrowFontPx);
      const eyebrowW = Math.ceil(ctx.measureText(COVER_MADE_WITH_LABEL).width);
      ctx.font = themeCanvasFont(theme, 800, layout.brandTitleFontPx);
      const titleW = Math.ceil(ctx.measureText(PROGRAM_NAME).width);
      ctx.font = themeCanvasFont(theme, 500, layout.brandQrHintFontPx);
      const hintTextW = Math.ceil(ctx.measureText(COVER_QR_HINT_TEXT).width);
      const hintTotalW = hintTextW + qrHintArrowGap + qrHintArrowSize;

      const maxBrandCardW = Math.max(
        layout.brandCardRect.w,
        pxW - layout.pad * 2 - qr.w - layout.brandGap,
      );
      const neededBrandW =
        brandPadX * 2 +
        layout.brandIconSize +
        brandInnerGap +
        Math.max(eyebrowW, titleW, hintTotalW) +
        2;
      const actualBrandW = Math.min(maxBrandCardW, Math.max(layout.brandCardRect.w, neededBrandW));
      const bc = {
        x: qr.x - layout.brandGap - actualBrandW,
        y: layout.brandCardRect.y,
        w: actualBrandW,
        h: layout.brandCardRect.h,
      };
      const actualGroupRect = {
        x: bc.x,
        y: layout.brandGroupRect.y,
        w: qr.x + qr.w - bc.x,
        h: layout.brandGroupRect.h,
      };

      // Program attribution card
      drawRoundedRectPath(ctx, bc.x, bc.y, bc.w, bc.h, layout.cardRadius);
      ctx.fillStyle = darkBg ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.94)';
      ctx.fill();
      ctx.strokeStyle = darkBg ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.14)';
      ctx.lineWidth = lineW;
      ctx.stroke();

      const iconX = bc.x + brandPadX;
      const iconY = bc.y + Math.round((bc.h - layout.brandIconSize) / 2);
      drawBrandLogoCanvas(ctx, iconX, iconY, layout.brandIconSize);

      const textX = iconX + layout.brandIconSize + brandInnerGap;
      const textMaxW = Math.max(20, bc.x + bc.w - textX - brandPadX);
      const eyebrowLineH = Math.round(layout.brandEyebrowFontPx * 1.15);
      const titleLineH = Math.round(layout.brandTitleFontPx * 1.16);
      const hintLineH = Math.round(layout.brandQrHintFontPx * 1.15);
      const totalTextH = eyebrowLineH + titleLineH + layout.brandQrHintGap + hintLineH;
      const textStartY = bc.y + Math.round((bc.h - totalTextH) / 2);
      const badgeInk = darkBg ? '#f8fafc' : '#1e293b';

      ctx.fillStyle = badgeInk;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';

      ctx.globalAlpha = 0.72;
      ctx.font = themeCanvasFont(theme, 600, layout.brandEyebrowFontPx);
      ctx.fillText(COVER_MADE_WITH_LABEL, textX, textStartY, textMaxW);

      ctx.globalAlpha = 1;
      ctx.font = themeCanvasFont(theme, 800, layout.brandTitleFontPx);
      ctx.fillText(PROGRAM_NAME, textX, textStartY + eyebrowLineH, textMaxW);

      const hintY = textStartY + eyebrowLineH + titleLineH + layout.brandQrHintGap;
      const hintTextMaxW = Math.max(20, textMaxW - qrHintArrowGap - qrHintArrowSize);
      ctx.globalAlpha = 0.76;
      ctx.font = themeCanvasFont(theme, 500, layout.brandQrHintFontPx);
      ctx.fillText(COVER_QR_HINT_TEXT, textX, hintY, hintTextMaxW);

      const drawnHintW = Math.min(hintTextW, hintTextMaxW);
      const arrowLeft = textX + drawnHintW + qrHintArrowGap;
      const arrowMidY = hintY + hintLineH * 0.52;
      const arrowRight = arrowLeft + qrHintArrowSize * 0.85;
      const headSize = qrHintArrowSize * 0.28;
      ctx.save();
      ctx.strokeStyle = badgeInk;
      ctx.lineWidth = Math.max(1, qrHintArrowSize * 0.13);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(arrowLeft + qrHintArrowSize * 0.1, arrowMidY);
      ctx.lineTo(arrowRight, arrowMidY);
      ctx.moveTo(arrowRight - headSize, arrowMidY - headSize);
      ctx.lineTo(arrowRight, arrowMidY);
      ctx.lineTo(arrowRight - headSize, arrowMidY + headSize);
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;

      // QR Code square card
      drawRoundedRectPath(ctx, qr.x, qr.y, qr.w, qr.h, layout.cardRadius);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.16)';
      ctx.lineWidth = lineW;
      ctx.stroke();

      const inset = layout.qrInnerInset;
      drawQrCanvas(ctx, PROGRAM_URL, qr.x + inset, qr.y + inset, qr.w - inset * 2, {
        fg: '#111827',
        bg: '#ffffff',
        quietZone: 1,
      });

      // Register clickable PDF hyperlink over the program attribution + QR code
      links.push(canvasRectToPdfLink(actualGroupRect, pxW, pxH, pageWpt, pageHpt, PROGRAM_URL));
    }
  } else if (page.kind === 'brick_separator') {
    if (typeof ensureBrickSeparatorPartsLoaded === 'function') {
      await ensureBrickSeparatorPartsLoaded(false);
    }
    const isDarkSep = isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff'));
    const headerH = wordless ? 0 : Math.round(typo.pt(26));
    if (!wordless) {
      ctx.fillStyle = theme.text;
      ctx.font = themeCanvasFont(theme, 800, Math.round(typo.pt(15)));
      ctx.fillText('Brick Separator Guide', pad, pad);
    }
    const sepBorderStyle = sanitizeStepBorderStyle(state.stepBorderStyle, 'lines');
    const gapPx = sepBorderStyle === 'boxes' ? Math.round(typo.pt(10)) : Math.round(typo.pt(12));
    const gridTop = pad + headerH;
    const gridW = pxW - pad * 2;
    const gridH = pxH - gridTop - pad - footerH;
    const cardW = (gridW - gapPx) / 2;
    const cardH = (gridH - gapPx) / 2;
    const captionAreaH = wordless ? 0 : Math.round(typo.pt(34));
    const cardPad = Math.round(typo.pt(8));
    if (sepBorderStyle === 'lines') {
      ctx.save();
      ctx.strokeStyle = getStepDividerLineColor(theme);
      ctx.lineWidth = Math.max(1.25, typo.pt(1.1));
      ctx.lineCap = 'butt';
      const midX = pad + gridW / 2;
      const midY = gridTop + gridH / 2;
      ctx.beginPath();
      ctx.moveTo(midX, gridTop);
      ctx.lineTo(midX, gridTop + gridH);
      ctx.moveTo(pad, midY);
      ctx.lineTo(pad + gridW, midY);
      ctx.stroke();
      ctx.restore();
    }
    for (let idx = 0; idx < BRICK_SEPARATOR_PANELS.length; idx++) {
      const pn = BRICK_SEPARATOR_PANELS[idx];
      const cx = pad + (idx % 2) * (cardW + gapPx);
      const cy = gridTop + Math.floor(idx / 2) * (cardH + gapPx);
      if (sepBorderStyle === 'boxes') {
        ctx.beginPath(); ctx.roundRect(cx, cy, cardW, cardH, Math.round(typo.pt(8)));
        ctx.strokeStyle = theme.pliBorder; ctx.lineWidth = 1.5; ctx.stroke();
      }
      const boxW = Math.max(40, cardW - cardPad * 2);
      const boxH = Math.max(40, cardH - captionAreaH - cardPad * 2);
      const rw = Math.min(1200, Math.max(640, Math.round(boxW * 1.6)));
      const rh = Math.min(900, Math.max(460, Math.round(boxH * 1.6)));
      const snap = renderSnapshot([], pn.parts, pn.az, pn.el, rw, rh, pn.zoom, {
        highlightNew: false, fadePrev: false, showArrows: false,
        stepLighting: state.stepLighting, highQualityStepRender: state.highQualityStepRender,
        starkBlackOutlines: state.starkBlackOutlines, outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
        darkBackground: isDarkSep, accent: theme.accent,
      });
      if (snap?.canvas && snap?.mvp) {
        const sctx = snap.canvas.getContext('2d');
        if (sctx) {
          drawBrickSeparatorActionArrows(sctx, pn, snap.mvp, snap.canvas.width, snap.canvas.height, { darkBackground: isDarkSep });
        }
      }
      const img = await resolveRenderDrawable(snap);
      drawContain(ctx, img, cx + cardPad, cy + cardPad, boxW, boxH);
      if (!wordless) {
        ctx.textAlign = 'center';
        ctx.fillStyle = theme.text;
        ctx.font = themeCanvasFont(theme, 800, Math.round(typo.pt(10.5)));
        ctx.fillText(pn.title, cx + cardW / 2, cy + cardH - Math.round(typo.pt(24)));
        ctx.fillStyle = theme.muted;
        ctx.font = themeCanvasFont(theme, 500, Math.round(typo.pt(8.5)));
        ctx.fillText(pn.caption, cx + cardW / 2, cy + cardH - Math.round(typo.pt(11)));
        ctx.textAlign = 'left';
      }
    }
  } else if (page.kind === 'roadmap') {
    const rp = page.roadmapPage || { cols: 2, rows: 1, stages: [] };
    const totalBags = Number(page.totalBags) || (rp.stages || []).length;
    const headerH = wordless ? 0 : Math.round(typo.pt(26));
    if (!wordless) {
      ctx.fillStyle = theme.text;
      ctx.font = themeCanvasFont(theme, 800, Math.round(typo.pt(15)));
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('Build Roadmap', pad, pad);
      ctx.fillStyle = theme.muted;
      ctx.font = themeCanvasFont(theme, 700, Math.round(typo.pt(9.5)));
      ctx.textAlign = 'right';
      ctx.fillText(`${totalBags} Bag${totalBags === 1 ? '' : 's'}`, pxW - pad, pad + Math.round(typo.pt(4)));
      ctx.textAlign = 'left';
    }
    const gapPx = Math.round(typo.pt(9));
    const gridTop = pad + headerH;
    const isPortraitPage = pxH > pxW;
    const rmCols = (isPortraitPage && (rp.stages || []).length === 2) ? 1 : rp.cols;
    const rmRows = Math.max(1, Math.ceil((rp.stages || []).length / Math.max(1, rmCols)));
    const cardW = (pxW - pad * 2 - (rmCols - 1) * gapPx) / Math.max(1, rmCols);
    const cardH = (pxH - gridTop - pad - footerH - (rmRows - 1) * gapPx) / Math.max(1, rmRows);
    const bagIconH = Math.max(36, Math.round(typo.pt(rmRows >= 3 ? 28 : 34)));
    const bagIconW = Math.round(bagIconH * 0.84);
    const darkThemeBg = isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff'));
    const maxGpuDim = state.highQualityStepRender ? getCoverHeroGpuMaxDim() : (snapshotEngine.maxDim || 1600);
    const snapW = Math.min(maxGpuDim, Math.max(560, Math.round(cardW * 1.4)));
    const snapH = Math.min(maxGpuDim, Math.max(420, Math.round(cardH * 1.4)));
    const roadmapRenderOpts = {
      highlightNew: state.highlightNew,
      highlightColor: state.highlightColor,
      highlightLineWeight: state.highlightLineWeight,
      fadePrev: state.fadePrev,
      fadeOpacity: state.fadeOpacity,
      stepLighting: state.stepLighting,
      unlit: state.stepLighting === 'none',
      highQualityStepRender: state.highQualityStepRender,
      starkBlackOutlines: state.starkBlackOutlines,
      outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
      darkBackground: darkThemeBg,
      showArrows: false,
      accent: theme.accent,
    };
    for (let idx = 0; idx < (rp.stages || []).length; idx++) {
      const stg = rp.stages[idx];
      const bagNum = stg.bagNumber || stg.stageNumber || (idx + 1);
      const cx = pad + (idx % rmCols) * (cardW + gapPx);
      const cy = gridTop + Math.floor(idx / rmCols) * (cardH + gapPx);
      ctx.beginPath(); ctx.roundRect(cx, cy, cardW, cardH, Math.round(typo.pt(10)));
      ctx.fillStyle = theme.calloutBg; ctx.fill(); ctx.strokeStyle = theme.calloutBorder; ctx.lineWidth = 1.5; ctx.stroke();
      const bagPad = Math.round(typo.pt(8));
      const bagNumStr = String(bagNum);
      drawNumberedBagCanvas(
        ctx,
        cx + bagPad,
        cy + bagPad,
        bagIconH,
        bagNum,
        theme.accent,
        theme.pliBg,
        theme.text,
        themeCanvasFont(theme, 900, bagNumStr.length >= 2 ? 24 : 30),
      );
      if (!wordless) {
        ctx.fillStyle = theme.text;
        ctx.font = themeCanvasFont(theme, 700, Math.round(typo.pt(10)));
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(stg.title || `Bag ${bagNum}`, cx + bagPad + bagIconW + Math.round(typo.pt(6)), cy + bagPad + bagIconH / 2);
        ctx.fillStyle = theme.muted;
        ctx.font = themeCanvasFont(theme, 600, Math.round(typo.pt(8.5)));
        ctx.textAlign = 'right';
        ctx.fillText(`${stg.partCount || 0} pcs`, cx + cardW - bagPad, cy + bagPad + bagIconH / 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
      }
      const prevParts = Array.isArray(stg.prevParts) ? stg.prevParts : [];
      const newParts = Array.isArray(stg.newParts) && stg.newParts.length > 0
        ? stg.newParts
        : (stg.resultParts || stg.cumulativeParts || []);
      const snap = renderSnapshot(prevParts, newParts, 38, 28, snapW, snapH, 1.0, roadmapRenderOpts);
      const img = await resolveRenderDrawable(snap);
      const imgTop = cy + bagPad + bagIconH + Math.round(typo.pt(4));
      drawContain(ctx, img, cx + bagPad, imgTop, cardW - bagPad * 2, Math.max(40, cy + cardH - bagPad - imgTop));
    }
    drawFooter(state.model.title);
  } else if (page.kind === 'play_features') {
    const pfParts = getAllParts(state.model);
    const pfInputs = collectPlayFeatureModelInputs(state.model, pfParts, resolvePart, computeWorldBox);
    const panels = detectPlayFeaturePanels(pfInputs.parts, pfInputs.chapters, {
      hingePoses: pfInputs.hingePoses,
    });
    const isLand = isPageLandscape(pxW, pxH);
    const grid = computePlayFeatureGridLayout(panels.length, isLand, panels);
    const headerH = wordless ? 0 : Math.round(typo.pt(26));
    if (!wordless) {
      ctx.fillStyle = theme.text;
      ctx.font = themeCanvasFont(theme, 800, Math.round(typo.pt(15)));
      ctx.fillText('Play & Display Features', pad, pad);
    }
    const pfBorderStyle = sanitizeStepBorderStyle(state.stepBorderStyle, 'lines');
    const gapPx = pfBorderStyle === 'boxes' ? Math.round(typo.pt(10)) : Math.round(typo.pt(12));
    const gridTop = pad + headerH;
    const gridW = pxW - pad * 2;
    const gridH = pxH - gridTop - pad - footerH;
    const darkBg = isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff'));
    if (pfBorderStyle === 'lines') {
      const dividerLines = computePlayFeatureDividerLines(grid);
      if (dividerLines.length > 0) {
        ctx.save();
        ctx.strokeStyle = getStepDividerLineColor(theme);
        ctx.lineWidth = Math.max(1.25, typo.pt(1.1));
        ctx.lineCap = 'butt';
        ctx.beginPath();
        for (const ln of dividerLines) {
          ctx.moveTo(pad + ln.x1 * gridW, gridTop + ln.y1 * gridH);
          ctx.lineTo(pad + ln.x2 * gridW, gridTop + ln.y2 * gridH);
        }
        ctx.stroke();
        ctx.restore();
      }
    }
    const fallbackArrowOpts = {
      color: state.arrowColor,
      outlines: Boolean(state.arrowOutlines),
      outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
    };
    for (let idx = 0; idx < panels.length; idx++) {
      const pn = panels[idx];
      const slot = grid.slots[idx] || grid.slots[0];
      const halfGapX = grid.cols > 1 ? gapPx * 0.5 : 0;
      const halfGapY = grid.rows > 1 ? gapPx * 0.5 : 0;
      const cx = pad + slot.x * gridW + (slot.x > 0 ? halfGapX : 0);
      const cy = gridTop + slot.y * gridH + (slot.y > 0 ? halfGapY : 0);
      const cardW = slot.w * gridW - (slot.x > 0 ? halfGapX : 0) - (slot.x + slot.w < 0.99 ? halfGapX : 0);
      const cardH = slot.h * gridH - (slot.y > 0 ? halfGapY : 0) - (slot.y + slot.h < 0.99 ? halfGapY : 0);

      if (pfBorderStyle === 'boxes') {
        ctx.beginPath();
        ctx.roundRect(cx, cy, cardW, cardH, Math.round(typo.pt(8)));
        ctx.strokeStyle = theme.pliBorder;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      const posedParts = applyPlayFeaturePoseToParts(pfParts, pn);
      const labelSpace = wordless ? 0 : Math.round(typo.pt(18));
      const drawW = Math.max(64, cardW - 16);
      const drawH = Math.max(64, cardH - 16 - labelSpace);
      const snapScale = Math.min(1.6, 1100 / Math.max(drawW, drawH));
      const snapW = Math.max(120, Math.round(drawW * snapScale));
      const snapH = Math.max(120, Math.round(drawH * snapScale));
      const snap = renderSnapshot([], posedParts, pn.az, pn.el, snapW, snapH, pn.zoom ?? 1.0, {
        highlightNew: false,
        fadePrev: false,
        showArrows: false,
        playFeatureArrow: pn.arrow3d || null,
        focusBox: pn.focusBox || null,
        arrowColor: state.arrowColor,
        arrowFallbackColor: state.arrowFallbackColor,
        arrowStyle: state.arrowStyle,
        arrowOutlines: state.arrowOutlines,
        arrowLighting: state.arrowLighting,
        stepLighting: state.stepLighting,
        unlit: state.stepLighting === 'none',
        highQualityStepRender: state.highQualityStepRender,
        starkBlackOutlines: state.starkBlackOutlines,
        outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
        darkBackground: darkBg,
        accent: theme.accent,
      });
      const img = await resolveRenderDrawable(snap);
      drawContain(ctx, img, cx + 8, cy + 8, drawW, drawH);
      if (!pn.arrow3d && pn.kind !== 'view') {
        drawPlayFeatureArrowCanvas(
          ctx,
          pn.kind,
          cx + cardW - Math.round(typo.pt(22)),
          cy + Math.round(typo.pt(22)),
          Math.round(typo.pt(30)),
          fallbackArrowOpts,
        );
      }
      if (!wordless) {
        ctx.fillStyle = theme.text;
        ctx.font = themeCanvasFont(theme, 700, Math.round(typo.pt(9.5)));
        ctx.textAlign = 'center';
        ctx.fillText(pn.label, cx + cardW / 2, cy + cardH - labelSpace + 2);
        ctx.textAlign = 'left';
      }
    }
  } else if (page.kind === 'complete') {
    const cm = normalizeCompleteMeta(state.completeMeta);
    if (cm.bgSrc) {
      const bgImg = await loadImgPromise(cm.bgSrc);
      if (bgImg) drawCoverImage(ctx, bgImg, 0, 0, pxW, pxH);
    }
    if (cm.showFireworks !== false) {
      if ((cm as any).celebrationStyle === 'fireworks') drawFireworksCanvas(ctx, pxW, pxH);
      else drawCalmCelebrationCanvas(ctx, pxW, pxH, { starStroke: theme.accent });
    }
    const showText = cm.showText !== false;
    let topOff = pad + Math.round(typo.pt(8));
    if (showText) {
      ctx.fillStyle = theme.text;
      ctx.textAlign = 'center';
      ctx.font = themeCanvasFont(theme, 800, typo.complete.titleFont);
      ctx.fillText(cm.title || 'Build Complete!', pxW / 2, pad);
      topOff = pad + Math.round(typo.complete.titleFont * 1.3);
      if (cm.subtitle) {
        ctx.fillStyle = theme.muted;
        ctx.font = themeCanvasFont(theme, 500, typo.complete.subtitleFont);
        ctx.fillText(cm.subtitle, pxW / 2, topOff);
        topOff += Math.round(typo.complete.subtitleFont * 1.5);
      }
      ctx.textAlign = 'left';
    }
    const availH = pxH - topOff - pad - footerH;
    const heroSize = computeCoverHeroRenderSize({
      heroWidth: pxW - pad * 2,
      heroHeight: availH,
      mode: 'pdf',
      gpuMaxDim: getCoverHeroGpuMaxDim(),
    });
    const snap = renderCoverHeroSnapshot(allParts, cm.az, cm.el, cm.zoom, heroSize.width, heroSize.height, theme);
    const img = await resolveRenderDrawable(snap);
    drawContain(ctx, img, pad, topOff, pxW - pad * 2, availH);
    drawFooter(state.model.title);
  } else if (page.kind === 'back') {
    const bm = normalizeBackMeta(state.backMeta);
    if (bm.bgSrc) {
      const bgImg = await loadImgPromise(bm.bgSrc);
      if (bgImg) drawCoverImage(ctx, bgImg, 0, 0, pxW, pxH);
    }
    const credit = BACK_COVER_CREDIT;
    ctx.textAlign = 'center';
    const logoSz = typo.back.logoIcon;
    const logoY = Math.round(pxH * 0.5 - logoSz * 0.65);
    drawBrandLogoCanvas(ctx, (pxW - logoSz) / 2, logoY, logoSz);

    const creditFontPx = typo.back.creditFont;
    const creditY = logoY + logoSz + Math.round(typo.pt(12));
    ctx.fillStyle = theme.muted;
    ctx.font = themeCanvasFont(theme, 600, creditFontPx);
    ctx.fillText(credit, pxW / 2, creditY);
    const creditW = Math.max(logoSz, Math.round(ctx.measureText(credit).width));
    ctx.textAlign = 'left';

    links.push(
      canvasRectToPdfLink(
        {
          x: Math.round((pxW - creditW) / 2),
          y: logoY,
          w: creditW,
          h: creditY + creditFontPx * 1.4 - logoY,
        },
        pxW,
        pxH,
        pageWpt,
        pageHpt,
        PROGRAM_URL,
      ),
    );
  } else if (page.kind === 'divider') {
    const d = state.dividerAfter[page.sourcePgId] || { title: wordless ? '' : 'Section Divider', note: '' };
    const divTitle = (d.title || '').trim();
    const divNote = (d.note || '').trim();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (divTitle) {
      ctx.fillStyle = theme.text;
      ctx.font = themeCanvasFont(theme, 800, typo.divider.customTitleFont);
      ctx.fillText(divTitle, pxW / 2, divNote ? pxH * 0.45 : pxH * 0.5, pxW - pad * 2);
    }
    if (divNote) {
      ctx.fillStyle = theme.muted;
      ctx.font = themeCanvasFont(theme, 500, typo.divider.customNoteFont);
      ctx.fillText(divNote, pxW / 2, divTitle ? pxH * 0.56 : pxH * 0.5, Math.min(pxW - pad * 2, Math.round(typo.pt(360))));
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
  } else if (page.kind === 'submodel_page' && page.step?.subassembly) {
    const sub = page.step.subassembly;
    const badgeLabel = wordless ? `×${sub.repeatCount}` : `Build ${sub.repeatCount}×`;
    ctx.font = themeCanvasFont(theme, 900, typo.submodelPage.badgeFont);
    const bW = Math.max(Math.round(typo.pt(42)), Math.ceil(ctx.measureText(badgeLabel).width + typo.pt(18)));
    const bH = Math.round(typo.submodelPage.badgeFont * 1.85);
    const bX = pxW - pad - bW;
    const bY = pad;
    if (!wordless) {
      ctx.fillStyle = theme.text;
      ctx.font = themeCanvasFont(theme, 800, typo.submodelPage.titleFont);
      ctx.fillText(sub.name || 'Submodel', pad, pad, Math.max(40, bX - pad - typo.pt(12)));
    }
    drawRoundedRectPath(ctx, bX, bY, bW, bH, bH / 2);
    ctx.fillStyle = theme.accent;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = themeCanvasFont(theme, 900, typo.submodelPage.badgeFont);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeLabel, bX + bW / 2, bY + bH / 2 + 0.5);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const imgTop = pad + Math.max(bH, Math.round(typo.submodelPage.titleFont * 1.4)) + Math.round(typo.pt(8));
    const subAvailW = pxW - pad * 2;
    const subAvailH = Math.max(120, pxH - imgTop - pad - footerH);
    const subDims = computeStepSlotRenderSize({
      slotWidth: subAvailW,
      slotHeight: subAvailH,
      slotCount: 1,
      isFeatured: true,
      mode: 'pdf',
      gpuMaxDim: snapshotEngine.maxDim,
    });
    const snap = renderSnapshot([], sub.buildParts || [], 38, 30, subDims.width, subDims.height, 1.0, {
      highlightNew: false,
      fadePrev: false,
      showArrows: false,
      accent: theme.accent,
      stepLighting: state.stepLighting,
      highQualityStepRender: state.highQualityStepRender,
      starkBlackOutlines: state.starkBlackOutlines,
      outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
      darkBackground: isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff')),
    });
    const img = await resolveRenderDrawable(snap);
    drawContain(ctx, img, pad, imgTop, subAvailW, subAvailH);
    drawFooter(page.chapterName || state.model.title);
  } else if (page.kind === 'section_divider') {
    let imgTop: any;
    if (wordless) {
      const bagH = Math.round(typo.pt(56));
      const bagNumStr = String(page.bagNumber || 1);
      drawNumberedBagCanvas(
        ctx,
        pad,
        pad,
        bagH,
        page.bagNumber || 1,
        theme.accent,
        theme.pliBg,
        theme.text,
        themeCanvasFont(theme, 900, bagNumStr.length >= 2 ? 24 : 30),
      );
      // Right-aligned brick glyph + piece count pill & booklet icon + step range
      const metaFont = typo.divider.metaFont;
      const subMetaFont = typo.divider.subMetaFont;
      const pieceStr = String(page.pieceCount || 0);
      const brickSz = Math.max(12, Math.round(metaFont * 1.12));
      const pillGap = Math.round(typo.pt(4));
      const pillPadX = Math.round(typo.pt(8));
      const pillPadY = Math.round(typo.pt(3));
      ctx.font = themeCanvasFont(theme, 800, metaFont);
      const pieceW = Math.ceil(ctx.measureText(pieceStr).width);
      const pillW = pillPadX * 2 + brickSz + pillGap + pieceW;
      const pillH = Math.max(brickSz, metaFont) + pillPadY * 2;
      const pillX = pxW - pad - pillW;
      const pillY = pad + Math.round(typo.pt(4));
      drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
      ctx.fillStyle = theme.pliBg;
      ctx.fill();
      ctx.strokeStyle = theme.pliBorder;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      drawBrickGlyphCanvas(ctx, pillX + pillPadX, pillY + (pillH - brickSz) / 2, brickSz, theme.text);
      ctx.fillStyle = theme.text;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(pieceStr, pillX + pillPadX + brickSz + pillGap, pillY + pillH / 2 + 0.5);

      const rangeStr = `${page.firstStepNum}–${page.lastStepNum}`;
      const bookSz = Math.max(11, Math.round(subMetaFont * 1.15));
      ctx.font = themeCanvasFont(theme, 700, subMetaFont);
      const rangeW = Math.ceil(ctx.measureText(rangeStr).width);
      const rangeX = pxW - pad - rangeW;
      const rangeY = pillY + pillH + Math.round(typo.pt(5)) + Math.max(bookSz, subMetaFont) / 2;
      drawStepsBookletIconCanvas(ctx, rangeX - pillGap - bookSz, rangeY - bookSz / 2, bookSz, theme.muted);
      ctx.fillStyle = theme.muted;
      ctx.fillText(rangeStr, rangeX, rangeY + 0.5);
      ctx.textBaseline = 'top';
      imgTop = pad + bagH + Math.round(typo.pt(10));
    } else {
      ctx.fillStyle = theme.accent;
      ctx.font = themeCanvasFont(theme, 800, typo.divider.badgeFont);
      ctx.fillText(`BUILD STAGE ${page.bagNumber || 1}`, pad, pad);
      const titleY = pad + Math.round(typo.divider.badgeFont * 1.5);
      ctx.fillStyle = theme.text;
      ctx.font = themeCanvasFont(theme, 800, typo.divider.titleFont);
      ctx.fillText(page.chapterName || page.label || 'Build Stage', pad, titleY);
      ctx.fillStyle = theme.muted;
      ctx.textAlign = 'right';
      ctx.font = themeCanvasFont(theme, 700, typo.divider.metaFont);
      ctx.fillText(`${page.pieceCount || 0} pcs · Steps ${page.firstStepNum}–${page.lastStepNum}`, pxW - pad, titleY + Math.round((typo.divider.titleFont - typo.divider.metaFont) * 0.5));
      ctx.textAlign = 'left';
      imgTop = titleY + Math.round(typo.divider.titleFont * 1.4);
    }
    const divAvailW = pxW - pad * 2;
    const divAvailH = Math.max(120, pxH - imgTop - pad - footerH);
    const divDims = computeStepSlotRenderSize({
      slotWidth: divAvailW,
      slotHeight: divAvailH,
      slotCount: 1,
      isFeatured: true,
      mode: 'pdf',
      gpuMaxDim: snapshotEngine.maxDim,
    });
    const snap = renderSnapshot([], page.previewParts || [], 38, 28, divDims.width, divDims.height, 1.0, {
      highlightNew: false,
      fadePrev: false,
      showArrows: false,
      accent: theme.accent,
      stepLighting: state.stepLighting,
      highQualityStepRender: state.highQualityStepRender,
      starkBlackOutlines: state.starkBlackOutlines,
      outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
      darkBackground: isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff')),
    });
    const img = await resolveRenderDrawable(snap);
    drawContain(ctx, img, pad, imgTop, divAvailW, divAvailH);
    drawFooter(state.model.title);
  } else if (page.kind === 'bom') {
    const cfg = getEffectiveBomConfig();
    const enabledFields = getEnabledBomFields(cfg);
    const entries = page.bomEntries || [];
    const bt = typo.bom;
    const monoStack = THEME_FONTS.mono.stack;
    const headerTitle = page.bomPageCount > 1
      ? `Parts List  ${page.bomPageIdx + 1} / ${page.bomPageCount}`
      : 'Parts List';

    const fitText = (rawText: any, maxW: any) => {
      const text = String(rawText || '');
      if (!text || maxW <= 2) return '';
      if (ctx.measureText(text).width <= maxW) return text;
      const ell = '…';
      const ellW = ctx.measureText(ell).width;
      if (ellW >= maxW) return '';
      let lo = 0, hi = text.length;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (ctx.measureText(text.slice(0, mid)).width + ellW <= maxW) lo = mid;
        else hi = mid - 1;
      }
      return lo > 0 ? text.slice(0, lo).trimEnd() + ell : ell;
    };

    const headerH = wordless ? 0 : bt.headerH;
    if (!wordless) {
      ctx.fillStyle = theme.text;
      ctx.font = themeCanvasFont(theme, 700, bt.titleFont);
      ctx.fillText(headerTitle, pad, pad);
      ctx.fillStyle = theme.muted;
      ctx.textAlign = 'right';
      ctx.font = themeCanvasFont(theme, 500, bt.summaryFont);
      ctx.fillText(`${page.bomTotalPieces || allParts.length} pcs · ${page.bomTotalUnique || entries.length} unique`, pxW - pad, pad + Math.round((bt.titleFont - bt.summaryFont) * 0.72));
      ctx.textAlign = 'left';

      ctx.strokeStyle = theme.pliBorder; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(pad, pad + headerH - bt.headerMb); ctx.lineTo(pxW - pad, pad + headerH - bt.headerMb); ctx.stroke();
    }

    const bodyX = pad, bodyY = pad + headerH;
    const bodyW = pxW - pad * 2, bodyH = pxH - bodyY - pad - footerH;

    if (page.bomFormat === 'table') {
      const rowsPerPage = page.bomTableRowsPerPage || 20;
      const tTypo = computeBomTableTypography({
        tableHeightPx: bodyH,
        rowsPerPage,
        pxPerInch,
        typeScale: typo.typeScale,
      });
      const tCols = computeBomTableColumns(enabledFields, bodyW, tTypo.rowH);

      // Header row
      ctx.fillStyle = theme.pliBg;
      ctx.fillRect(bodyX, bodyY, bodyW, tTypo.headerH);
      ctx.strokeStyle = theme.pliBorder;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(bodyX, bodyY + tTypo.headerH);
      ctx.lineTo(bodyX + bodyW, bodyY + tTypo.headerH);
      ctx.stroke();

      ctx.textBaseline = 'middle';
      ctx.fillStyle = theme.muted;
      ctx.font = themeCanvasFont(theme, 700, tTypo.headerFont);
      for (const col of tCols) {
        const midY = bodyY + tTypo.headerH / 2;
        if (wordless) {
          const icoSz = Math.max(12, Math.min(tTypo.headerH - 4, Math.round(tTypo.headerFont * 1.45)));
          const icoX = col.align === 'right'
            ? bodyX + col.x + col.width - tTypo.cellPadX - icoSz
            : col.align === 'center'
              ? bodyX + col.x + (col.width - icoSz) / 2
              : bodyX + col.x + tTypo.cellPadX;
          drawBomTableHeaderIconCanvas(ctx, col.id, icoX, midY - icoSz / 2, icoSz, theme.muted);
          continue;
        }
        const label = col.label.toUpperCase();
        const maxW = Math.max(8, col.width - tTypo.cellPadX * 2);
        const fitted = fitText(label, maxW);
        if (col.align === 'right') {
          ctx.textAlign = 'right';
          ctx.fillText(fitted, bodyX + col.x + col.width - tTypo.cellPadX, midY);
        } else if (col.align === 'center') {
          ctx.textAlign = 'center';
          ctx.fillText(fitted, bodyX + col.x + col.width / 2, midY);
        } else {
          ctx.textAlign = 'left';
          ctx.fillText(fitted, bodyX + col.x + tTypo.cellPadX, midY);
        }
      }

      // Data rows
      const preloadedBomImgs = tCols.some((c: any) => c.id === 'image')
        ? await Promise.all(entries.map((entry: any) => loadImgPromise(getPliThumb(entry.part))))
        : [];
      for (let ri = 0; ri < entries.length; ri++) {
        const entry = entries[ri];
        const ry = bodyY + tTypo.headerH + ri * tTypo.rowH;
        const midY = ry + tTypo.rowH / 2;
        if (ri % 2 === 1) {
          ctx.fillStyle = 'rgba(127, 127, 127, 0.06)';
          ctx.fillRect(bodyX, ry, bodyW, tTypo.rowH);
        }
        ctx.save();
        ctx.globalAlpha = 0.48;
        ctx.strokeStyle = theme.pliBorder;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bodyX, ry + tTypo.rowH);
        ctx.lineTo(bodyX + bodyW, ry + tTypo.rowH);
        ctx.stroke();
        ctx.restore();

        for (const col of tCols) {
          const cx = bodyX + col.x;
          const cw = col.width;
          const maxW = Math.max(8, cw - tTypo.cellPadX * 2);
          if (col.id === 'image') {
            const img = preloadedBomImgs[ri];
            drawContain(ctx, img, cx + tTypo.cellPadX, ry + tTypo.imgPad, maxW, Math.max(8, tTypo.rowH - tTypo.imgPad * 2));
          } else if (col.id === 'qty') {
            ctx.textAlign = 'right';
            ctx.fillStyle = theme.text;
            ctx.font = themeCanvasFont(theme, 800, tTypo.qtyFont);
            ctx.fillText(fitText(`${entry.qty}×`, maxW), cx + cw - tTypo.cellPadX, midY);
          } else if (col.id === 'partId') {
            ctx.textAlign = 'left';
            ctx.fillStyle = theme.muted;
            ctx.font = `500 ${tTypo.monoFont}px ${monoStack}`;
            ctx.fillText(fitText(entry.partIdDisplay, maxW), cx + tTypo.cellPadX, midY);
          } else if (col.id === 'color') {
            const sw = tTypo.swatchSize;
            const swGap = Math.max(3, Math.round(sw * 0.5));
            const sx = cx + tTypo.cellPadX + sw / 2;
            ctx.beginPath();
            ctx.arc(sx, midY, sw / 2, 0, Math.PI * 2);
            ctx.fillStyle = entry.colorHex || '#9ea3a8';
            ctx.fill();
            ctx.strokeStyle = 'rgba(127, 127, 127, 0.45)';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.textAlign = 'left';
            ctx.fillStyle = theme.text;
            ctx.font = themeCanvasFont(theme, 500, tTypo.bodyFont);
            ctx.fillText(fitText(entry.colorName, Math.max(6, maxW - sw - swGap)), cx + tTypo.cellPadX + sw + swGap, midY);
          } else {
            ctx.textAlign = 'left';
            ctx.fillStyle = theme.text;
            ctx.font = themeCanvasFont(theme, 500, tTypo.bodyFont);
            if (cfg.wrapPartNames) {
              const tableLineH = tTypo.bodyFont * 1.18;
              const tableNameMaxLines = Math.max(2, Math.min(3, Math.floor((tTypo.rowH - 4) / Math.max(1, tableLineH))));
              const lines = wrapBomTextLines(entry.meta.name, maxW, (s: any) => ctx.measureText(s).width, tableNameMaxLines);
              const blockH = lines.length * tableLineH;
              const startY = midY - blockH / 2 + tableLineH / 2;
              for (let li = 0; li < lines.length; li++) {
                ctx.fillText(lines[li], cx + tTypo.cellPadX, startY + li * tableLineH);
              }
            } else {
              ctx.fillText(fitText(entry.meta.name, maxW), cx + tTypo.cellPadX, midY);
            }
          }
        }
      }
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
    } else {
      const cells = page.bomCells || [];
      const wrapPartNames = Boolean(cfg.wrapPartNames);
      const drawGridTextField = (fieldId: any, entry: any, ct: any, xLeft: any, boxW: any, yTop: any, centered: any, precomputedNameLines: any = null) => {
        ctx.textBaseline = 'top';
        if (fieldId === 'qty') {
          ctx.fillStyle = theme.text;
          ctx.font = themeCanvasFont(theme, 800, ct.qtyFont);
          ctx.textAlign = centered ? 'center' : 'left';
          ctx.fillText(fitText(`${entry.qty}×`, boxW), centered ? xLeft + boxW / 2 : xLeft, yTop);
          return ct.qtyLineH;
        }
        if (fieldId === 'name') {
          ctx.fillStyle = theme.text;
          ctx.font = themeCanvasFont(theme, 500, ct.nameFont);
          ctx.textAlign = centered ? 'center' : 'left';
          if (wrapPartNames) {
            const lines = precomputedNameLines || wrapBomTextLines(entry.meta.name, boxW, (s: any) => ctx.measureText(s).width, ct.nameMaxLines);
            const drawX = centered ? xLeft + boxW / 2 : xLeft;
            for (let li = 0; li < lines.length; li++) {
              ctx.fillText(lines[li], drawX, yTop + li * ct.textLineH);
            }
            return Math.max(1, lines.length) * ct.textLineH;
          }
          ctx.fillText(fitText(entry.meta.name, boxW), centered ? xLeft + boxW / 2 : xLeft, yTop);
          return ct.textLineH;
        }
        if (fieldId === 'partId') {
          ctx.fillStyle = theme.muted;
          ctx.font = `500 ${ct.partIdFont}px ${monoStack}`;
          ctx.textAlign = centered ? 'center' : 'left';
          ctx.fillText(fitText(entry.partIdDisplay, boxW), centered ? xLeft + boxW / 2 : xLeft, yTop);
          return ct.idLineH;
        }
        if (fieldId === 'color') {
          ctx.font = themeCanvasFont(theme, 500, ct.colorFont);
          const sw = ct.swatchSize;
          const swGap = Math.max(2, Math.round(sw * 0.45));
          const txt = fitText(entry.colorName, Math.max(4, boxW - sw - swGap));
          const totalW = sw + swGap + ctx.measureText(txt).width;
          const startX = centered ? xLeft + (boxW - totalW) / 2 : xLeft;
          const cyMid = yTop + ct.textLineH * 0.46;
          ctx.beginPath();
          ctx.arc(startX + sw / 2, cyMid, sw / 2, 0, Math.PI * 2);
          ctx.fillStyle = entry.colorHex || '#9ea3a8';
          ctx.fill();
          ctx.strokeStyle = 'rgba(127, 127, 127, 0.45)';
          ctx.lineWidth = 0.85;
          ctx.stroke();
          ctx.fillStyle = theme.muted;
          ctx.textAlign = 'left';
          ctx.fillText(txt, startX + sw + swGap, yTop);
          return ct.textLineH;
        }
        return 0;
      };

      for (const c of cells) {
        const entry = c.item;
        const cx = bodyX + c.xFrac * bodyW;
        const cy = bodyY + c.yFrac * bodyH;
        const cw = c.wFrac * bodyW;
        const ch = c.hFrac * bodyH;
        const ct = computeBomCellTypography({
          cellW: cw,
          cellH: ch,
          pxPerInch,
          enabledFields,
          typeScale: typo.typeScale,
          wrapPartNames,
        });

        const hasImage = enabledFields.includes('image');
        const img = hasImage ? await loadImgPromise(getBomPartThumb(entry.part, c.colSpan || 1, c.rowSpan || 1)) : null;
        const pdfBomBadge = state.bomConfig?.showLengthBadges !== false ? getActualSizeGuide(entry.part.p) : null;
        const pdfBomScale = state.bomConfig?.relativeScale
          ? (() => {
              const def = resolvePart(entry.part.p);
              const span = Math.max(20, (def.sx || 1) * 20, (def.sz || 1) * 20, def.h || 24);
              return Math.max(0.48, Math.min(1.0, Math.pow(span / 120, 0.65)));
            })()
          : 1.0;

        if (ct.layoutMode === 'horizontal-img-first' || ct.layoutMode === 'horizontal-img-last') {
          const innerW = Math.max(10, cw - ct.padX * 2);
          const innerH = Math.max(10, ch - ct.padY * 2);
          const imgColW = innerW * 0.44;
          const txtColW = Math.max(10, innerW - imgColW - Math.max(3, ct.padX));
          const imgX = ct.layoutMode === 'horizontal-img-first'
            ? cx + ct.padX + ct.imgPad
            : cx + cw - ct.padX - imgColW + ct.imgPad;
          const txtX = ct.layoutMode === 'horizontal-img-first'
            ? cx + ct.padX + imgColW + Math.max(3, ct.padX)
            : cx + ct.padX;
          if (img) {
            const boxW = Math.max(8, imgColW - ct.imgPad * 2);
            const boxH = Math.max(8, innerH - ct.imgPad * 2);
            const dw = boxW * pdfBomScale;
            const dh = boxH * pdfBomScale;
            drawContain(ctx, img, imgX + (boxW - dw) / 2, cy + ct.padY + ct.imgPad + (boxH - dh) / 2, dw, dh);
            if (pdfBomBadge) {
              const bSz = Math.max(12, Math.round(ct.qtyFont * 1.25));
              drawLengthBadgeCanvas(ctx, pdfBomBadge, imgX + boxW - bSz * 0.55, cy + ct.padY + bSz * 0.55, bSz);
            }
          }
          const textFields = enabledFields.filter((f: any) => f !== 'image');
          let nameLines: any = null;
          if (wrapPartNames && enabledFields.includes('name')) {
            ctx.font = themeCanvasFont(theme, 500, ct.nameFont);
            nameLines = wrapBomTextLines(entry.meta.name, txtColW, (s: any) => ctx.measureText(s).width, ct.nameMaxLines);
          }
          const actualTextH = ct.totalTextH + (nameLines ? Math.max(0, nameLines.length - 1) * ct.textLineH : 0);
          let curY = cy + ct.padY + Math.max(0, (innerH - actualTextH) / 2);
          for (const f of textFields) {
            const lh = drawGridTextField(f, entry, ct, txtX, txtColW, curY, false, f === 'name' ? nameLines : null);
            curY += lh + ct.textGap;
          }
        } else {
          const innerX = cx + ct.padX;
          const innerW = Math.max(10, cw - ct.padX * 2);
          const innerH = Math.max(10, ch - ct.padY * 2);
          const totalGap = Math.max(0, enabledFields.length - 1) * ct.textGap;
          let nameLines: any = null;
          if (wrapPartNames && enabledFields.includes('name')) {
            ctx.font = themeCanvasFont(theme, 500, ct.nameFont);
            nameLines = wrapBomTextLines(entry.meta.name, innerW, (s: any) => ctx.measureText(s).width, ct.nameMaxLines);
          }
          const actualTextH = ct.totalTextH + (nameLines ? Math.max(0, nameLines.length - 1) * ct.textLineH : 0);
          const imgSlotH = hasImage ? Math.max(8, innerH - actualTextH - totalGap) : 0;
          let curY = hasImage
            ? cy + ct.padY
            : cy + ct.padY + Math.max(0, (innerH - actualTextH) / 2);

          for (const f of enabledFields) {
            if (f === 'image') {
              if (img) {
                const boxW = Math.max(8, innerW - ct.imgPad * 2);
                const boxH = Math.max(8, imgSlotH - ct.imgPad * 2);
                const dw = boxW * pdfBomScale;
                const dh = boxH * pdfBomScale;
                drawContain(ctx, img, innerX + ct.imgPad + (boxW - dw) / 2, curY + ct.imgPad + (boxH - dh) / 2, dw, dh);
                if (pdfBomBadge) {
                  const bSz = Math.max(12, Math.round(ct.qtyFont * 1.25));
                  drawLengthBadgeCanvas(ctx, pdfBomBadge, innerX + innerW - bSz * 0.55, curY + bSz * 0.55, bSz);
                }
              }
              curY += imgSlotH + ct.textGap;
            } else {
              const lh = drawGridTextField(f, entry, ct, innerX, innerW, curY, true, f === 'name' ? nameLines : null);
              curY += lh + ct.textGap;
            }
          }
        }
      }
      ctx.textAlign = 'left';
    }
    drawFooter(state.model.title);
  } else if (page.kind === 'steps') {
    const drawRRect = (x: any, y: any, w: any, h: any, r: any) => {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    };
    const drawTruncatedText = (rawText: any, x: any, y: any, maxW: any) => {
      const text = String(rawText || '');
      if (!text || maxW <= 2) return;
      if (ctx.measureText(text).width <= maxW) {
        ctx.fillText(text, x, y);
        return;
      }
      const ell = '…';
      const ellW = ctx.measureText(ell).width;
      if (ellW >= maxW) return;
      let lo = 0;
      let hi = text.length;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (ctx.measureText(text.slice(0, mid)).width + ellW <= maxW) lo = mid;
        else hi = mid - 1;
      }
      ctx.fillText(lo > 0 ? text.slice(0, lo).trimEnd() + ell : ell, x, y);
    };

    const slots = page.slots;
    const isLand = isPageLandscape(pxW, pxH);
    const pageSpec = page.layoutSpec || state.layoutConfig;
    const gap = typo.gap;
    const st = typo.steps;

    // Optional Finished Submodel / Section Intro Banner at top of chapter's first page
    let topY = pad;
    if (page.submodelIntro) {
      const sub = page.submodelIntro;
      const bannerH = Math.round(st.introThumbH + typo.pt(12));
      const hasMult = sub.repeatCount > 1;
      const multLabel = hasMult ? `×${sub.repeatCount}` : '';
      const pillH = Math.round(st.introPillFont * 1.9);
      let pillW = 0;
      if (hasMult) {
        ctx.font = themeCanvasFont(theme, 900, st.introPillFont);
        const multTextW = Math.ceil(ctx.measureText(multLabel).width);
        pillW = Math.max(Math.round(typo.pt(42)), Math.round(multTextW + typo.pt(20)));
      }
      const pdfMirrorInfo = getMirroredSubassemblyMap(state.model).get(sub.id) || null;
      const mLabel = pdfMirrorInfo ? (wordless ? '⇄' : `⇄ Mirror ${pdfMirrorInfo.role}`) : '';
      const mFont = Math.max(9, Math.round(st.introPillFont * 0.85));
      let mW = 0;
      const mH = Math.round(pillH * 0.88);
      if (pdfMirrorInfo) {
        ctx.font = themeCanvasFont(theme, 700, mFont);
        mW = Math.ceil(ctx.measureText(mLabel).width) + Math.round(typo.pt(14));
      }
      const pillGap = Math.round(typo.pt(6));
      const rightPillsW = (mW > 0 && pillW > 0) ? (mW + pillGap + pillW) : (mW + pillW);
      const fullBannerW = pxW - pad * 2;
      const bannerW = wordless
        ? Math.min(
            fullBannerW,
            Math.round(typo.pt(10) + st.introThumbW + (rightPillsW > 0 ? typo.pt(10) + rightPillsW : 0) + typo.pt(10)),
          )
        : fullBannerW;
      drawRRect(pad, pad, bannerW, bannerH, Math.round(typo.pt(10)));
      ctx.fillStyle = theme.calloutBg;
      ctx.fill();
      ctx.strokeStyle = theme.calloutBorder;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const rightEdgeX = pad + bannerW - Math.round(typo.pt(10));
      const pillX = hasMult ? rightEdgeX - pillW : rightEdgeX;
      const pillY = pad + Math.round((bannerH - pillH) / 2);
      const mX = pdfMirrorInfo ? (hasMult ? pillX - mW - pillGap : rightEdgeX - mW) : rightEdgeX;
      const rightBoundaryX = pdfMirrorInfo ? mX : pillX;

      ctx.save();
      drawRRect(pad, pad, bannerW, bannerH, Math.round(typo.pt(10)));
      ctx.clip();
      const thumbUrl = getSubmodelThumb(sub, 520, 320);
      if (thumbUrl) {
        const introImg = await loadImgPromise(thumbUrl);
        drawContain(ctx, introImg, pad + Math.round(typo.pt(10)), pad + Math.round(typo.pt(6)), st.introThumbW, bannerH - Math.round(typo.pt(12)));
      }
      if (!wordless) {
        const textX = pad + Math.round(typo.pt(10)) + st.introThumbW + Math.round(typo.pt(10));
        const introTextMaxW = Math.max(0, rightBoundaryX - textX - (rightPillsW > 0 ? Math.round(typo.pt(8)) : 0));
        ctx.fillStyle = theme.muted;
        ctx.font = themeCanvasFont(theme, 700, st.introLabelFont);
        drawTruncatedText(sub.isSectionModule ? 'BUILD SECTION' : 'SUBMODEL', textX, pad + Math.round(bannerH * 0.22), introTextMaxW);
        ctx.fillStyle = theme.text;
        ctx.font = themeCanvasFont(theme, 800, st.introTitleFont);
        drawTruncatedText(sub.name || 'Submodel', textX, pad + Math.round(bannerH * 0.48), introTextMaxW);
      }

      if (pdfMirrorInfo) {
        const mY = pad + Math.round((bannerH - mH) / 2);
        if (mX > pad + st.introThumbW + Math.round(typo.pt(14))) {
          drawRRect(mX, mY, mW, mH, mH / 2);
          ctx.fillStyle = 'rgba(15,23,42,0.08)';
          ctx.fill();
          ctx.strokeStyle = theme.calloutBorder;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = theme.text;
          ctx.font = themeCanvasFont(theme, 700, mFont);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(mLabel, mX + mW / 2, mY + mH / 2 + 0.5);
        }
      }

      if (hasMult) {
        drawRRect(pillX, pillY, pillW, pillH, pillH / 2);
        ctx.fillStyle = theme.accent;
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = themeCanvasFont(theme, 900, st.introPillFont);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(multLabel, pillX + pillW / 2, pillY + pillH / 2 + 1);
      }
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.restore();

      topY = pad + bannerH + Math.round(gap * 0.8);
    }

    const availW = Math.max(80, pxW - pad * 2);
    const availH = Math.max(80, pxH - topY - pad - footerH);
    const slotRects = computePageSlotRects(slots.length, pageSpec, isLand, availW, availH, gap, page.autoGrid);
    const effectiveBorderStyle = resolveEffectiveStepBorderStyle(
      page.layoutGroup,
      sanitizeStepBorderStyle(state.stepBorderStyle, 'lines'),
    );

    if (effectiveBorderStyle === 'lines' && slots.length > 1) {
      const pdfDividers = computePageDividerLines(slotRects, availW, availH, pageSpec.flow, {
        junctionGap: Math.max(3, Math.round(gap * 0.5)),
      });
      if (pdfDividers.length > 0) {
        ctx.save();
        ctx.strokeStyle = getStepDividerLineColor(theme);
        ctx.lineWidth = Math.max(1.25, typo.pt(1.1));
        ctx.lineCap = 'butt';
        for (const ln of pdfDividers) {
          ctx.beginPath();
          ctx.moveTo(pad + ln.x1, topY + ln.y1);
          ctx.lineTo(pad + ln.x2, topY + ln.y2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    for (let idx = 0; idx < slots.length; idx++) {
      const { ch, step, minifigSeqSlice } = slots[idx];
      const rect = slotRects[idx] || { x: 0, y: 0, w: availW, h: availH, isFeatured: slots.length === 1, isCompact: false };
      const sx = pad + rect.x;
      const sy = topY + rect.y;
      const slotW = rect.w;
      const slotH = rect.h;
      const isTightSlot = rect.isCompact || slotH < typo.pt(250) || slotW < typo.pt(230);
      const stepNumPx = (slots.length === 1 || rect.isFeatured) ? st.stepNum1Up : (isTightSlot ? st.stepNumTight : st.stepNum2Up);
      const pliThumbPx = isTightSlot ? st.pliThumbTight : st.pliThumb;
      const pliQtyPx = isTightSlot ? st.pliQtyFontTight : st.pliQtyFont;
      const isMfBuild = Boolean((step.isStandaloneFigure || ch.kind === 'minifigure') && !step.isMinifigPoseStep);
      const mfStyle = isMfBuild ? getEffectiveMinifigStyle(step) : 'classic';
      const isMfExploded = isMfBuild && mfStyle === 'exploded';
      const isMfSeq = isMfBuild && mfStyle === 'sequential';
      const isOfficialMfStyle = isMfExploded || isMfSeq;

      const slotPadPx = isOfficialMfStyle
        ? Math.round(st.slotPad * 0.5)
        : (isTightSlot
            ? Math.max(4, Math.round(st.slotPad * 0.72))
            : st.slotPad);

      if (effectiveBorderStyle === 'boxes' && !(isOfficialMfStyle && slots.length === 1)) {
        ctx.strokeStyle = theme.pliBorder; ctx.lineWidth = 1.5;
        ctx.strokeRect(sx, sy, slotW, slotH);
      }

      const cam = getStepCamera(step);
      const ov = state.overrides[step.id] || {};
      const modelScale = ov.modelScale || 1.0;

      const pliH = Math.min(Math.round(pliThumbPx + typo.pt(10)), slotH * 0.22);
      const pliRadius = Math.round(typo.pt(7));
      const mfPrep = step.isMinifigPoseStep ? step.minifigPrep : null;
      const poseLegendH = (mfPrep && mfPrep.indicators && mfPrep.indicators.length > 0) ? Math.round(typo.pt(22)) : 0;
      const stepMeta = state.stepFramingMeta.get(step.id) || null;
      const hasStaticBadgesPdf = Boolean(step.stepHint || step.minifigPrep);
      const stackHeaderBadges = hasStaticBadgesPdf && (isTightSlot || slotW < typo.pt(250));
      const useOverlayPli = Boolean(
        slots.length === 1 &&
        !isOfficialMfStyle &&
        !hasStaticBadgesPdf &&
        stepMeta?.canOverlayPli &&
        stepMeta?.pliObstacle,
      );

      let badgeRightX = sx + slotW - slotPadPx;
      let topBadgeRowH = 0;
      const effectiveCue = getEffectiveStepCue(ch, step);

      if (step.minifigPrep) {
        if (wordless) {
          const bD = Math.max(24, Math.round(typo.pt(isTightSlot ? 22 : 26)));
          const bx = badgeRightX - bD;
          const by = sy + slotPadPx;
          drawRRect(bx, by, bD, bD, bD / 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.strokeStyle = theme.accent;
          ctx.lineWidth = 1.8;
          ctx.stroke();
          const icoSz = Math.max(13, Math.round(bD * 0.58));
          drawPoseAdjustIconCanvas(ctx, bx + (bD - icoSz) / 2, by + (bD - icoSz) / 2, icoSz, theme.accent);
          badgeRightX = bx - Math.round(typo.pt(4));
          topBadgeRowH = Math.max(topBadgeRowH, bD);
        } else {
          const bFont = Math.max(10, st.cueFont);
          ctx.font = themeCanvasFont(theme, 700, bFont);
          const prepLbl = '↻ Prepare';
          const padX = Math.round(typo.pt(6));
          const prepW = Math.ceil(ctx.measureText(prepLbl).width + padX * 2);
          const prepH = Math.round(Math.max(typo.pt(18), bFont * 1.8));
          const px = badgeRightX - prepW;
          const py = sy + slotPadPx;
          drawRRect(px, py, prepW, prepH, prepH / 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.strokeStyle = theme.accent;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = '#202124';
          ctx.textBaseline = 'middle';
          ctx.fillText(prepLbl, px + padX, py + prepH / 2 + 0.5);
          ctx.textBaseline = 'top';
          badgeRightX = px - Math.round(typo.pt(4));
          topBadgeRowH = Math.max(topBadgeRowH, prepH);
        }
      }

      if (step.stepHint) {
        if (wordless) {
          const bD = Math.max(24, Math.round(typo.pt(isTightSlot ? 22 : 26)));
          const bx = badgeRightX - bD;
          const by = sy + slotPadPx;
          drawRRect(bx, by, bD, bD, bD / 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.strokeStyle = theme.accent;
          ctx.lineWidth = 1.8;
          ctx.stroke();
          const icoSz = Math.max(13, Math.round(bD * 0.58));
          drawStepHintIconCanvas(ctx, classifyStepHintAction(step.stepHint), bx + (bD - icoSz) / 2, by + (bD - icoSz) / 2, icoSz, theme.accent);
          badgeRightX = bx - Math.round(typo.pt(4));
          topBadgeRowH = Math.max(topBadgeRowH, bD);
        } else {
          const hFont = Math.max(9, st.cueFont);
          ctx.font = themeCanvasFont(theme, 700, hFont);
          const padX = Math.round(typo.pt(6));
          const hintW = Math.min(slotW * 0.52, Math.ceil(ctx.measureText(step.stepHint).width + padX * 2));
          const hintH = Math.round(Math.max(typo.pt(18), hFont * 1.8));
          const hintX = badgeRightX - hintW;
          const hintY = sy + slotPadPx;
          drawRRect(hintX, hintY, hintW, hintH, hintH / 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.strokeStyle = theme.accent;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = '#202124';
          ctx.textBaseline = 'middle';
          drawTruncatedText(step.stepHint, hintX + padX, hintY + hintH / 2 + 0.5, Math.max(10, hintW - padX * 2));
          ctx.textBaseline = 'top';
          badgeRightX = hintX - Math.round(typo.pt(4));
          topBadgeRowH = Math.max(topBadgeRowH, hintH);
        }
      }

      let headerBottomY = sy + slotPadPx;
      let renderTopY = sy + slotPadPx;
      let renderAvailH = Math.max(40, slotH - slotPadPx * 2 - poseLegendH);

      if (isOfficialMfStyle) {
        const showMfLabel = !wordless && (ch.steps.length > 1 || slots.length > 1);
        if (showMfLabel) {
          ctx.fillStyle = theme.muted;
          ctx.font = themeCanvasFont(theme, 700, st.pliSubNameFont);
          ctx.fillText(step.minifigName || `Minifigure ${step.num}`, sx + slotPadPx, sy + slotPadPx);
          renderTopY = sy + slotPadPx + Math.round(st.pliSubNameFont * 1.6);
          renderAvailH = Math.max(40, slotH - slotPadPx * 2 - Math.round(st.pliSubNameFont * 1.8));
        } else {
          renderTopY = sy + slotPadPx;
          renderAvailH = Math.max(40, slotH - slotPadPx * 2);
        }
      } else {
        // Optional numbered bag icon when this step starts a bag
        const bagStartNum = (!minifigSeqSlice || minifigSeqSlice.pageIdx === 0)
          ? (state.manualBags?.bagStartByStepId?.get(step.id) ?? null)
          : null;
        let stepNumX = sx + slotPadPx;
        let bagBadgeH = 0;
        if (bagStartNum != null) {
          bagBadgeH = Math.max(36, Math.round(typo.pt(34)));
          const bagBadgeW = Math.round(bagBadgeH * 0.84);
          const bagNumStr = String(bagStartNum);
          drawNumberedBagCanvas(
            ctx,
            stepNumX,
            sy + slotPadPx,
            bagBadgeH,
            bagStartNum,
            theme.accent,
            theme.pliBg,
            theme.text,
            themeCanvasFont(theme, 900, bagNumStr.length >= 2 ? 24 : 30),
          );
          stepNumX += bagBadgeW + Math.round(typo.pt(6));
        }

        // Step number
        ctx.fillStyle = theme.text;
        ctx.font = themeCanvasFont(theme, theme.stepNumWeight || state.stepNumWeight || 800, stepNumPx);
        ctx.fillText(String(step.num), stepNumX, sy + slotPadPx);
        const numWidth = Math.max(Math.round(stepNumPx * 1.15), Math.round(ctx.measureText(String(step.num)).width));
        const topRowH = Math.max(stepNumPx, topBadgeRowH, bagBadgeH);
        headerBottomY = Math.max(headerBottomY, sy + slotPadPx + topRowH);

        // PLI Box (shows finished submodel/minifigure thumbnail + ×N or Connect verb/icon on prep & attachment steps, or raw parts otherwise)
        const pliPosOffX = Math.round((Number(ov.pliPos?.x) || 0) * canonicalScale);
        const pliPosOffY = Math.round((Number(ov.pliPos?.y) || 0) * canonicalScale);
        const pliScaleFactor = sanitizePliScale(state.pliScale);
        const basePliX = stackHeaderBadges
          ? sx + slotPadPx
          : stepNumX + numWidth + Math.round(typo.pt(6));
        const basePliY = stackHeaderBadges
          ? sy + slotPadPx + topRowH + Math.round(typo.pt(4))
          : sy + slotPadPx;
        const pliRightLimit = stackHeaderBadges ? (sx + slotW - slotPadPx) : badgeRightX;
        const pliX = basePliX + pliPosOffX;
        const pliY = basePliY + pliPosOffY;
        const pliAvailW = Math.max(60, Math.floor((pliRightLimit - basePliX) / pliScaleFactor));
        const pliIconSz = Math.max(13, Math.round(st.pliSubCountFont * 1.25));

        ctx.save();
        if (pliScaleFactor !== 1.0) {
          ctx.translate(pliX, pliY);
          ctx.scale(pliScaleFactor, pliScaleFactor);
          ctx.translate(-pliX, -pliY);
        }
        let actualPliH = 0;
        const drawLoosePliBoxPdf = async (sourceParts: any[], boxX: number, boxY: number, availW: number) => {
          const pliMap = new Map<any, any>();
          for (const p of sourceParts || []) {
            const k = `${p.p}:${p.c}`;
            if (!pliMap.has(k)) pliMap.set(k, { part: p, qty: 0 });
            pliMap.get(k).qty++;
          }
          const pli = Array.from(pliMap.values()).slice(0, 7);
          if (pli.length === 0) return { pli, boxW: 0, boxH: 0 };
          const pdfConfusable = detectConfusablePliColors(
            pli.map((it: any) => {
              const ci = resolveColorInfo(it.part.c) || COLORS[71];
              return { colorId: it.part.c, hex: ci.hex, name: ci.name };
            }),
          );
          const thumbInfos = pli.map((it: any) => getPliThumbInfo(it.part));
          const maxPliBoxW = Math.max(80, availW - 4);
          const pliLayout = computeProportionalPliLayout(thumbInfos, {
            baseThumbPx: pliThumbPx,
            proportional: state.proportionalPli !== false,
            maxThumbW: Math.min(Math.round(pliThumbPx * 2.85), Math.max(pliThumbPx, Math.round(slotW * 0.42))),
            maxThumbH: Math.min(Math.round(pliThumbPx * 1.95), Math.max(pliThumbPx, Math.round(slotH * 0.18))),
          });
          const pliPadX = Math.round(typo.pt(6));
          const pliPadY = Math.round(typo.pt(3.5));
          const itemGap = Math.round(typo.pt(6));
          const qtyGap = Math.round(typo.pt(3));
          const badgeSzBase = Math.max(11, Math.round(typo.pt(9.5)));
          ctx.font = themeCanvasFont(theme, 700, pliQtyPx);
          const measuredItems = pli.map((entry: any, pi: number) => {
            const dim = pliLayout.items[pi] || { width: pliThumbPx, height: pliThumbPx };
            const qtyLabel = `${entry.qty}×`;
            const qtyW = Math.ceil(ctx.measureText(qtyLabel).width);
            const guide = state.showSizeGuides ? getActualSizeGuide(entry.part.p) : null;
            const badgeReserve = guide ? Math.round((guide.label.length >= 3 ? badgeSzBase * 1.38 : badgeSzBase) + 3) : 0;
            const topW = dim.width + qtyGap + qtyW + badgeReserve + (pdfConfusable.has(entry.part.c) ? 10 : 0);
            return {
              entry,
              thumbUrl: thumbInfos[pi].url,
              tw: dim.width,
              th: dim.height,
              qtyLabel,
              qtyW,
              guide,
              colW: topW,
              rowH: Math.max(dim.height, pliQtyPx + 2, guide ? badgeSzBase + 2 : 0),
            };
          });
          const rawContentW = measuredItems.reduce((acc: number, it: any) => acc + it.colW, 0) + itemGap * Math.max(0, measuredItems.length - 1);
          const fitFactor = rawContentW + pliPadX * 2 > maxPliBoxW
            ? Math.max(0.5, (maxPliBoxW - pliPadX * 2) / Math.max(1, rawContentW))
            : 1.0;
          const boxW = Math.min(maxPliBoxW, Math.round(rawContentW * fitFactor + pliPadX * 2));
          const maxRowH = Math.max(pliH - pliPadY * 2, ...measuredItems.map((it: any) => Math.round(it.rowH * fitFactor)));
          const boxH = Math.min(Math.round(slotH * 0.24), Math.max(pliH, maxRowH + pliPadY * 2));

          drawRRect(boxX, boxY, boxW, boxH, pliRadius);
          ctx.fillStyle = theme.pliBg;
          ctx.fill();
          ctx.strokeStyle = theme.pliBorder; ctx.lineWidth = 1.25;
          ctx.stroke();

          let cursorX = boxX + pliPadX;
          const effQtyPx = Math.max(7, Math.round(pliQtyPx * fitFactor));
          for (let pi = 0; pi < measuredItems.length; pi++) {
            const it = measuredItems[pi];
            const im = await loadImgPromise(it.thumbUrl);
            const tw = Math.max(6, Math.round(it.tw * fitFactor));
            const th = Math.max(6, Math.round(it.th * fitFactor));
            const colW = Math.round(it.colW * fitFactor);
            const topAreaH = boxH - pliPadY * 2;
            const imgY = boxY + pliPadY + Math.max(0, Math.round((topAreaH - th) / 2));
            drawContain(ctx, im, cursorX, imgY, tw, th);
            const qtyX = cursorX + tw + Math.max(2, Math.round(qtyGap * fitFactor));
            const qtyY = boxY + pliPadY + Math.max(0, Math.round((topAreaH - effQtyPx) / 2));
            ctx.fillStyle = theme.text; ctx.font = themeCanvasFont(theme, 700, effQtyPx);
            ctx.fillText(it.qtyLabel, qtyX, qtyY);
            let nextInlineX = qtyX + Math.round(it.qtyW * fitFactor);
            if (it.guide) {
              const bSz = Math.max(9, Math.round(badgeSzBase * fitFactor));
              const bW = it.guide.label.length >= 3 ? bSz * 1.38 : bSz;
              drawLengthBadgeCanvas(ctx, it.guide, nextInlineX + 3 + bW / 2, qtyY + effQtyPx * 0.5, bSz);
              nextInlineX += Math.round(bW + 4);
            }
            if (pdfConfusable.has(it.entry.part.c)) {
              const cInfoPdf = resolveColorInfo(it.entry.part.c) || COLORS[71];
              const dotX = nextInlineX + 5;
              const dotY = qtyY + Math.round(effQtyPx * 0.5);
              ctx.save();
              ctx.beginPath();
              ctx.arc(dotX, dotY, 3.5, 0, Math.PI * 2);
              ctx.fillStyle = cInfoPdf.hex;
              ctx.fill();
              ctx.strokeStyle = '#1e293b';
              ctx.lineWidth = 1;
              ctx.stroke();
              ctx.restore();
            }
            cursorX += colW + Math.round(itemGap * fitFactor);
          }
          return { pli, boxW, boxH };
        };
        if (step.attachedSubmodel) {
          const att = step.attachedSubmodel;
          const compParts = Array.isArray(att.companionParts) ? att.companionParts : [];
          let attX = pliX;
          let attY = pliY;
          let attAvailW = pliAvailW;
          let companionH = 0;
          if (compParts.length > 0) {
            const compGap = Math.round(typo.pt(6));
            const compRes = await drawLoosePliBoxPdf(compParts, pliX, pliY, pliAvailW);
            if (compRes.boxW > 0) {
              const nextX = pliX + compRes.boxW + compGap;
              const remW = pliX + pliAvailW - nextX;
              if (remW >= Math.round(typo.pt(76))) {
                attX = nextX;
                attAvailW = remW;
                companionH = compRes.boxH;
              } else {
                attY = pliY + compRes.boxH + compGap;
                companionH = compRes.boxH + compGap + pliH;
              }
            }
          }
          const attBoxW = wordless
            ? Math.min(attAvailW, Math.max(Math.round(typo.pt(76)), Math.round(pliH * 1.25 + pliIconSz + typo.pt(28))))
            : Math.min(attAvailW, Math.max(Math.round(typo.pt(115)), pliH * 3.4));
          drawRRect(attX, attY, attBoxW, pliH, pliRadius);
          ctx.fillStyle = theme.calloutBg;
          ctx.fill();
          ctx.strokeStyle = theme.calloutBorder;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.save();
          drawRRect(attX, attY, attBoxW, pliH, pliRadius);
          ctx.clip();
          const attUrl = getSubmodelThumb(att, 360, 270);
          if (attUrl) {
            const attImg = await loadImgPromise(attUrl);
            drawContain(ctx, attImg, attX + 6, attY + 4, pliH * 1.25, pliH - 8);
          }
          const tx = attX + 6 + pliH * 1.25 + 8;
          const textMaxW = Math.max(0, attX + attBoxW - tx - 8);
          if (wordless) {
            if (att.isSectionAttach) {
              drawAttachArrowIconCanvas(ctx, tx, attY + (pliH - pliIconSz) / 2, pliIconSz, theme.accent);
              if ((att.repeatCount || 1) > 1) {
                ctx.fillStyle = theme.accent;
                ctx.font = themeCanvasFont(theme, 900, st.pliSubCountFont);
                ctx.textBaseline = 'middle';
                ctx.fillText(`×${att.repeatCount}`, tx + pliIconSz + 4, attY + pliH / 2 + 0.5);
                ctx.textBaseline = 'top';
              }
            } else {
              ctx.fillStyle = theme.accent;
              ctx.font = themeCanvasFont(theme, 900, st.pliSubCountFont);
              ctx.textBaseline = 'middle';
              ctx.fillText(`×${att.repeatCount}`, tx, attY + pliH / 2 + 0.5);
              ctx.textBaseline = 'top';
            }
          } else {
            ctx.fillStyle = theme.accent;
            ctx.font = themeCanvasFont(theme, 900, st.pliSubCountFont);
            drawTruncatedText(att.isSectionAttach ? (att.attachVerb || 'Connect') : `×${att.repeatCount}`, tx, attY + Math.round(pliH * 0.16), textMaxW);
            ctx.fillStyle = theme.text;
            ctx.font = themeCanvasFont(theme, 600, st.pliSubNameFont);
            drawTruncatedText(att.name || 'Submodel', tx, attY + Math.round(pliH * 0.56), textMaxW);
          }
          ctx.restore();
          actualPliH = Math.max(pliH, companionH) * pliScaleFactor;
        } else if (step.minifigPrep) {
          const prep = step.minifigPrep;
          const prepBoxW = wordless
            ? Math.min(pliAvailW, Math.max(Math.round(typo.pt(64)), Math.round(pliH * 1.0 + pliIconSz + typo.pt(24))))
            : Math.min(pliAvailW, Math.max(Math.round(typo.pt(130)), pliH * 3.8));
          drawRRect(pliX, pliY, prepBoxW, pliH, pliRadius);
          ctx.fillStyle = theme.calloutBg;
          ctx.fill();
          ctx.strokeStyle = theme.calloutBorder;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.save();
          drawRRect(pliX, pliY, prepBoxW, pliH, pliRadius);
          ctx.clip();
          const prepUrl = getMinifigThumb(prep.canonicalParts, `prep_${prep.id}`, MINIFIG_BUILD_CAMERA.az, MINIFIG_BUILD_CAMERA.el, 320, 320);
          if (prepUrl) {
            const prepImg = await loadImgPromise(prepUrl);
            drawContain(ctx, prepImg, pliX + 6, pliY + 4, pliH * 1.0, pliH - 8);
          }
          const tx = pliX + 6 + pliH * 1.0 + 8;
          const textMaxW = Math.max(0, pliX + prepBoxW - tx - 8);
          if (wordless) {
            drawPoseAdjustIconCanvas(ctx, tx, pliY + (pliH - pliIconSz) / 2, pliIconSz, theme.accent);
          } else {
            ctx.fillStyle = theme.accent;
            ctx.font = themeCanvasFont(theme, 800, st.pliSubCountFont);
            drawTruncatedText(prep.label || 'Position', tx, pliY + Math.round(pliH * 0.16), textMaxW);
            ctx.fillStyle = theme.text;
            ctx.font = themeCanvasFont(theme, 600, st.pliSubNameFont);
            drawTruncatedText(prep.name || 'Minifigure', tx, pliY + Math.round(pliH * 0.56), textMaxW);
          }
          ctx.restore();
          actualPliH = pliH * pliScaleFactor;
        } else if (step.attachedMinifig) {
          const att = step.attachedMinifig;
          const attBoxW = wordless
            ? Math.min(pliAvailW, Math.max(Math.round(typo.pt(68)), Math.round(pliH * 1.0 + typo.pt(34))))
            : Math.min(pliAvailW, Math.max(Math.round(typo.pt(115)), pliH * 3.3));
          drawRRect(pliX, pliY, attBoxW, pliH, pliRadius);
          ctx.fillStyle = theme.calloutBg;
          ctx.fill();
          ctx.strokeStyle = theme.calloutBorder;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.save();
          drawRRect(pliX, pliY, attBoxW, pliH, pliRadius);
          ctx.clip();
          const attUrl = getMinifigThumb(
            att.canonicalParts || att.previewParts,
            `att_${att.id}`,
            MINIFIG_BUILD_CAMERA.az,
            MINIFIG_BUILD_CAMERA.el,
            320,
            320,
          );
          if (attUrl) {
            const attImg = await loadImgPromise(attUrl);
            drawContain(ctx, attImg, pliX + 6, pliY + 4, pliH * 1.0, pliH - 8);
          }
          const tx = pliX + 6 + pliH * 1.0 + 8;
          const textMaxW = Math.max(0, pliX + attBoxW - tx - 8);
          if (wordless) {
            ctx.fillStyle = theme.accent;
            ctx.font = themeCanvasFont(theme, 900, st.pliSubCountFont);
            ctx.textBaseline = 'middle';
            ctx.fillText(`×${att.repeatCount || 1}`, tx, pliY + pliH / 2 + 0.5);
            ctx.textBaseline = 'top';
          } else {
            ctx.fillStyle = theme.accent;
            ctx.font = themeCanvasFont(theme, 900, st.pliSubCountFont);
            drawTruncatedText(`×${att.repeatCount || 1}`, tx, pliY + Math.round(pliH * 0.16), textMaxW);
            ctx.fillStyle = theme.text;
            ctx.font = themeCanvasFont(theme, 600, st.pliSubNameFont);
            drawTruncatedText(att.name || 'Minifigure', tx, pliY + Math.round(pliH * 0.56), textMaxW);
          }
          ctx.restore();
          actualPliH = pliH * pliScaleFactor;
        } else {
          const { pli, boxW: pliBoxW, boxH: pliBoxH } = await drawLoosePliBoxPdf(step.parts || [], pliX, pliY, pliAvailW);
          if (pli.length > 0) {
            let extraRulerH = 0;
            if (state.showSizeGuides && !isOfficialMfStyle) {
              const prevForCoax = getPreviousPartsForStep(state.model, ch, step);
              const pdfCoax = shouldShowCoaxialPositionCallout(step, {
                showSizeGuides: state.showSizeGuides,
                isOfficialMfStyle,
                calloutAsPages: Boolean(ov.calloutAsPages),
              })
                ? detectCoaxialPositionCallout(
                    (step.parts || []).map((p: any) => ({ id: p.id, title: resolvePart(p.p).name, colorHex: (resolveColorInfo(p.c) || COLORS[71]).hex, box: computeWorldBox(p) })),
                    (prevForCoax || []).map((p: any) => ({ id: p.id, title: resolvePart(p.p).name, colorHex: (resolveColorInfo(p.c) || COLORS[71]).hex, box: computeWorldBox(p) })),
                  )
                : null;
              const rulerRows = collectStep1to1RulerRows(
                pli.map((entry: any) => ({
                  badge: getActualSizeGuide(entry.part.p),
                  colorHex: (resolveColorInfo(entry.part.c) || COLORS[71]).hex,
                  partId: entry.part.p,
                  colorId: entry.part.c,
                })),
                pdfCoax,
              );
              if (rulerRows.length > 0) {
                const pxPerMm = pxPerInch / 25.4;
                attach1to1Ruler3dImages(rulerRows, step.parts || [], prevForCoax || [], pxPerMm);
                const gapPx = Math.round(typo.pt(6));
                const besideX = pliX + pliBoxW + gapPx;
                const besideAvailW = sx + slotW - slotPadPx - besideX;
                const cardOptsBase = {
                  bg: theme.calloutBg,
                  border: theme.calloutBorder,
                  text: theme.text,
                  accent: theme.accent,
                  borderRadiusPx: Math.round(typo.pt(8)),
                  wordless,
                };
                const naturalLayout = computeRulerCardLayout(rulerRows, pxPerMm, cardOptsBase);
                if (besideAvailW >= naturalLayout.w) {
                  const drawn = draw1to1RulerCardCanvas(ctx, rulerRows, besideX, pliY, pxPerMm, {
                    ...cardOptsBase,
                    maxWidthPx: besideAvailW,
                  });
                  extraRulerH = Math.max(0, drawn.h - pliBoxH);
                } else {
                  const fullAvailW = Math.max(88, slotW - slotPadPx * 2);
                  const drawn = draw1to1RulerCardCanvas(ctx, rulerRows, pliX, pliY + pliBoxH + gapPx, pxPerMm, {
                    ...cardOptsBase,
                    maxWidthPx: fullAvailW,
                  });
                  extraRulerH = gapPx + drawn.h;
                }
              }
            }
            actualPliH = (pliBoxH + extraRulerH) * pliScaleFactor;
          }
        }
        ctx.restore();

        if (actualPliH > 0) {
          headerBottomY = Math.max(headerBottomY, basePliY + Math.round(actualPliH));
        }

        if (useOverlayPli) {
          renderTopY = sy + slotPadPx;
          renderAvailH = Math.max(40, slotH - slotPadPx * 2 - poseLegendH);
        } else {
          renderTopY = headerBottomY + Math.round(typo.pt(4));
          renderAvailH = Math.max(40, sy + slotH - slotPadPx - poseLegendH - renderTopY);
        }
      }

      // 3D Step Render / Official Minifig Style (+ optional true physical 1:1 Minifigure View card on printed paper!)
      const prev = getPreviousPartsForStep(state.model, ch, step);
      const allowMf1to1OnPage = !isMfSeq || !minifigSeqSlice || minifigSeqSlice.pageIdx === minifigSeqSlice.pageCount - 1;
      const show1to1Here = Boolean(state.showMinifig1to1 && isMfBuild && allowMf1to1OnPage);

      let mainAvailW = slotW - slotPadPx * 2;
      let mf1CardInfo: any = null;
      if (show1to1Here) {
        const mf1 = renderMinifigOneToOne(step.parts, pxH, hIn, Math.round(slotW * (isMfSeq ? 0.24 : 0.34)), Math.round(renderAvailH * 0.72), theme.accent);
        const cardPad = Math.round(typo.pt(8));
        const headerH = Math.round(st.mf1to1Font * 1.9);
        const mfHeaderLabel = formatMinifig1to1Header(mf1.heightMm, mf1.isExact, wordless).canvasLabel;
        ctx.font = themeCanvasFont(theme, 800, st.mf1to1Font);
        const mfHeaderW = Math.ceil(ctx.measureText(mfHeaderLabel).width);
        const cardW = Math.min(Math.round(slotW * 0.44), Math.max(Math.round(typo.pt(68)), mfHeaderW + cardPad * 2, mf1.displayPxW + cardPad * 2 + 12));
        const cardH = Math.min(renderAvailH - 4, mf1.displayPxH + headerH + cardPad * 2);
        const cardX = sx + slotW - cardW - slotPadPx;
        const cardY = renderTopY + Math.round((renderAvailH - cardH) / 2);
        const cardRadius = Math.round(typo.pt(8));
        mainAvailW = Math.max(40, cardX - (sx + slotPadPx + 8));
        mf1CardInfo = { mf1, cardPad, headerH, mfHeaderLabel, cardW, cardH, cardX, cardY, cardRadius };
      }

      let renderedStepSnap: any = null;
      if (isMfExploded) {
        const expDims = computeMinifigDiagramRenderSize({
          kind: 'exploded',
          slotCount: slots.length,
          isFeatured: Boolean(rect.isFeatured),
          targetWidth: mainAvailW,
          targetHeight: renderAvailH,
          mode: 'pdf',
          gpuMaxDim: snapshotEngine.maxDim,
        });
        const expDiag = renderMinifigExplodedDiagram(step, cam, expDims.width, expDims.height, theme, modelScale);
        const expImg = await resolveRenderDrawable(expDiag);
        drawContain(ctx, expImg, sx + slotPadPx, renderTopY, mainAvailW, renderAvailH);
      } else if (isMfSeq) {
        const seqPlan = getMinifigSequentialPlanForStep(step);
        const sl = minifigSeqSlice || { start: 0, end: seqPlan.stages.length, cols: Math.min(3, seqPlan.stages.length), pageIdx: 0, pageCount: 1 };
        const visibleStages = seqPlan.stages.slice(sl.start, sl.end);
        const stGap = Math.round(Math.max(8, mainAvailW * 0.015));
        const stCellW = (mainAvailW - stGap * Math.max(0, visibleStages.length - 1)) / Math.max(1, visibleStages.length);
        const seqDims = computeMinifigDiagramRenderSize({
          kind: 'sequential',
          slotCount: slots.length,
          stageCount: visibleStages.length,
          targetWidth: stCellW,
          targetHeight: renderAvailH,
          mode: 'pdf',
          gpuMaxDim: snapshotEngine.maxDim,
        });
        for (let si = 0; si < visibleStages.length; si++) {
          const stDiag = renderMinifigSequentialStage(step, visibleStages[si], seqPlan, cam, seqDims.width, seqDims.height, theme, modelScale);
          const stImg = await resolveRenderDrawable(stDiag);
          drawContain(ctx, stImg, sx + slotPadPx + si * (stCellW + stGap), renderTopY, stCellW, renderAvailH);
        }
      } else {
        const pdfInlineCallout = resolveStepInlineCallout(step, cam, ov, isOfficialMfStyle);
        const hasPdfInlineCallout = Boolean(pdfInlineCallout && Array.isArray(pdfInlineCallout.buildParts) && pdfInlineCallout.buildParts.length > 0);
        const calloutGapPdf = Math.round(typo.pt(6));
        const calloutPosOffX = Math.round((Number(ov.calloutPos?.x) || 0) * canonicalScale);
        const calloutPosOffY = Math.round((Number(ov.calloutPos?.y) || 0) * canonicalScale);
        const isVerticalCallout = (ov.calloutDir === 'vertical' || ov.calloutDir === 'horizontal')
          ? ov.calloutDir === 'vertical'
          : (renderAvailH > mainAvailW * 1.15);
        let modelDrawX = sx + slotPadPx;
        let modelDrawY = renderTopY;
        let modelDrawW = mainAvailW;
        let modelDrawH = renderAvailH;
        let pdfCallBox: any = null;
        if (hasPdfInlineCallout) {
          if (isVerticalCallout) {
            const cw = Math.min(mainAvailW, isTightSlot ? st.calloutWTight : st.calloutW);
            const chH = Math.min(Math.round(renderAvailH * 0.30), Math.max(Math.round(cw * 0.72), Math.round(typo.pt(56))));
            const cx = sx + slotPadPx + Math.round((mainAvailW - cw) / 2) + calloutPosOffX;
            const cy = renderTopY + calloutPosOffY;
            pdfCallBox = { x: cx, y: cy, w: cw, h: chH };
            modelDrawY = renderTopY + chH + calloutGapPdf;
            modelDrawH = Math.max(40, renderAvailH - chH - calloutGapPdf);
          } else {
            const cw = Math.min(Math.round(mainAvailW * 0.34), isTightSlot ? st.calloutWTight : st.calloutW);
            const chH = Math.min(Math.round(renderAvailH * 0.62), Math.max(Math.round(cw * 0.82), Math.round(typo.pt(64))));
            const cx = sx + slotPadPx + calloutPosOffX;
            const cy = renderTopY + Math.round((renderAvailH - chH) / 2) + calloutPosOffY;
            pdfCallBox = { x: cx, y: cy, w: cw, h: chH };
            modelDrawX = sx + slotPadPx + cw + calloutGapPdf;
            modelDrawW = Math.max(40, mainAvailW - cw - calloutGapPdf);
          }
        }
        const effectivePartOffsets = getEffectivePartOffsets(step, ov);
        const pdfStepDims = computeStepSlotRenderSize({
          slotWidth: slotW,
          slotHeight: slotH,
          visualWidth: modelDrawW,
          visualHeight: modelDrawH,
          slotCount: slots.length,
          isFeatured: Boolean(rect.isFeatured),
          isCompact: Boolean(rect.isCompact),
          mode: 'pdf',
          gpuMaxDim: state.highQualityStepRender ? getCoverHeroGpuMaxDim() : snapshotEngine.maxDim,
        });
        const snap = renderSnapshot(prev, getRenderNewPartsForStep(step), cam.az, cam.el, pdfStepDims.width, pdfStepDims.height, modelScale, {
          highlightNew: state.highlightNew, highlightColor: state.highlightColor,
          highlightLineWeight: state.highlightLineWeight,
          fadePrev: state.fadePrev, fadeOpacity: state.fadeOpacity,
          stepLighting: state.stepLighting,
          unlit: state.stepLighting === 'none',
          highQualityStepRender: state.highQualityStepRender,
          starkBlackOutlines: state.starkBlackOutlines,
          outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
          darkBackground: isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff')),
          showArrows: true, arrowColor: state.arrowColor, arrowFallbackColor: state.arrowFallbackColor, arrowStyle: state.arrowStyle, arrowOutlines: state.arrowOutlines, arrowLighting: state.arrowLighting, accent: theme.accent, ov, partOffsets: effectivePartOffsets,
          readableTarget: stepMeta?.readableTarget || null,
          pliObstacle: useOverlayPli ? stepMeta.pliObstacle : null,
          ...(getPoseOverlayOptsForStep(step) || {}),
        });
        renderedStepSnap = snap;
        const stepImg: any = await resolveRenderDrawable(snap);
        const pdfRadialRing = (!isOfficialMfStyle && (step.parts || []).length >= 3)
          ? detectRadialSymmetricCompletion(
              (step.parts || []).map((p: any) => ({ id: p.id, partId: p.p, colorId: p.c, center: computeWorldBox(p).center })),
            )
          : null;
        if (state.showAttachmentStarburst === true && (step.attachedSubmodel || step.subassembly || pdfRadialRing) && !isOfficialMfStyle) {
          const pdfBurst = computeAttachmentStarburstPlacement({
            containerW: modelDrawW,
            containerH: modelDrawH,
            snapW: stepImg?.width || renderedStepSnap?.w || modelDrawW,
            snapH: stepImg?.height || renderedStepSnap?.h || modelDrawH,
            mvp: renderedStepSnap?.mvp || null,
            newPartBoxes: renderedStepSnap?.mesh?.newPartBoxes || null,
          });
          ctx.save();
          ctx.beginPath();
          ctx.rect(modelDrawX, modelDrawY, modelDrawW, modelDrawH);
          ctx.clip();
          drawAttachmentStarburstCanvas(ctx, modelDrawX + pdfBurst.cx, modelDrawY + pdfBurst.cy, pdfBurst.radius);
          ctx.restore();
        }
        const pdfMosaicPlan = (!isOfficialMfStyle && (step.parts || []).length >= 12)
          ? detectMosaicGridStep(
              (step.parts || []).map((p: any) => {
                const b = computeWorldBox(p);
                const ci = resolveColorInfo(p.c) || COLORS[71];
                const title = resolvePart(p.p).name || '';
                return {
                  id: p.id,
                  partId: p.p,
                  colorId: p.c,
                  colorHex: ci.hex,
                  colorName: ci.name,
                  isRound: /round/i.test(title),
                  center: b.center,
                  spanLdu: [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]],
                };
              }),
            )
          : null;
        if (pdfMosaicPlan) {
          drawMosaicChartCanvas(ctx, pdfMosaicPlan, modelDrawX, modelDrawY, modelDrawW, modelDrawH);
        } else {
          drawContain(ctx, stepImg, modelDrawX, modelDrawY, modelDrawW, modelDrawH);
        }
        if (hasPdfInlineCallout && pdfCallBox) {
          const stepPartsList = Array.isArray(step.parts) ? step.parts : [];
          const prevPartsList = Array.isArray(prev) ? prev : [];
          const stepPartMeta: Array<{
            id: string;
            p: string;
            c: number;
            part: any;
            dx: number;
            dy: number;
            dz: number;
            box: { min: [number, number, number]; max: [number, number, number] };
          }> = stepPartsList.map((p: any) => {
            const b = computeWorldBox(p);
            const off = effectivePartOffsets?.[p.id];
            const dx = (Number(off?.x) || 0) + (Number(ov.offX) || 0);
            const dy = (Number(off?.y) || 0) + (Number(ov.offY) || 0);
            const dz = (Number(off?.z) || 0) + (Number(ov.offZ) || 0);
            return {
              id: p.id,
              p: p.p,
              c: p.c,
              part: p,
              dx,
              dy,
              dz,
              box: {
                min: [b.min[0] + dx, b.min[1] + dy, b.min[2] + dz] as [number, number, number],
                max: [b.max[0] + dx, b.max[1] + dy, b.max[2] + dz] as [number, number, number],
              },
            };
          });
          const pdfInstanceGroups = resolveInlineCalloutInstanceGroups(stepPartMeta, pdfInlineCallout);
          const pdfStepPartBoxes: Array<{ partId?: string; min: [number, number, number]; max: [number, number, number] }> =
            stepPartMeta.map((m: any) => ({
              partId: m.id,
              min: m.box.min,
              max: m.box.max,
            }));
          const pdfTargetInstances = pdfInstanceGroups.map((grp: any[]) => {
            let mnX = Infinity, mnY = Infinity, mnZ = Infinity;
            let mxX = -Infinity, mxY = -Infinity, mxZ = -Infinity;
            const studs: Array<{ base: [number, number, number]; normal: [number, number, number]; partId: string }> = [];
            for (const m of grp) {
              if (m.box.min[0] < mnX) mnX = m.box.min[0]; if (m.box.max[0] > mxX) mxX = m.box.max[0];
              if (m.box.min[1] < mnY) mnY = m.box.min[1]; if (m.box.max[1] > mxY) mxY = m.box.max[1];
              if (m.box.min[2] < mnZ) mnZ = m.box.min[2]; if (m.box.max[2] > mxZ) mxZ = m.box.max[2];
              const partStuds = computePartWorldStuds ? computePartWorldStuds(m.part) : [];
              for (let si = 0; si < partStuds.length; si++) {
                const st = partStuds[si];
                studs.push({
                  base: [st[0] + m.dx, st[1] + m.dy, st[2] + m.dz],
                  normal: [st[3], st[4], st[5]],
                  partId: m.id,
                });
              }
            }
            return {
              box: {
                min: [mnX, mnY, mnZ] as [number, number, number],
                max: [mxX, mxY, mxZ] as [number, number, number],
              },
              studs,
            };
          });

          const pdfPieceHexColors: string[] = [];
          const pdfSeenHex = new Set<string>();
          const addPdfPartColors = (p: any) => {
            if (!p) return;
            const ci = resolveColorInfo(p.c) || COLORS[71];
            if (ci?.hex && !pdfSeenHex.has(ci.hex)) {
              pdfSeenHex.add(ci.hex);
              pdfPieceHexColors.push(ci.hex);
            }
            if (Array.isArray(p.children)) {
              for (const ch of p.children) {
                if (ch && typeof ch.c === 'number' && ch.c !== 16 && ch.c !== 24) {
                  const cci = resolveColorInfo(ch.c);
                  if (cci?.hex && !pdfSeenHex.has(cci.hex)) {
                    pdfSeenHex.add(cci.hex);
                    pdfPieceHexColors.push(cci.hex);
                  }
                }
              }
            }
          };
          for (const grp of pdfInstanceGroups) {
            for (const m of grp) addPdfPartColors(m.part);
          }
          for (const p of stepPartsList) addPdfPartColors(p);
          for (const prevP of prevPartsList) {
            const pb = computeWorldBox(prevP);
            pdfStepPartBoxes.push({ partId: prevP.id, min: pb.min, max: pb.max });
            for (const inst of pdfTargetInstances) {
              if (
                pb.min[0] <= inst.box.max[0] + 6 && pb.max[0] >= inst.box.min[0] - 6 &&
                pb.min[1] <= inst.box.max[1] + 6 && pb.max[1] >= inst.box.min[1] - 6 &&
                pb.min[2] <= inst.box.max[2] + 6 && pb.max[2] >= inst.box.min[2] - 6
              ) {
                addPdfPartColors(prevP);
                break;
              }
            }
          }

          let pdfFallbackBoxes: Array<{ min: [number, number, number]; max: [number, number, number] }> | null = null;
          if (pdfTargetInstances.length === 0 && Array.isArray(renderedStepSnap?.mesh?.newPartBoxes) && renderedStepSnap.mesh.newPartBoxes.length > 0) {
            const nb = renderedStepSnap.mesh.newPartBoxes;
            let mnX = Infinity, mnY = Infinity, mnZ = Infinity;
            let mxX = -Infinity, mxY = -Infinity, mxZ = -Infinity;
            for (const b of nb) {
              if (b.min[0] < mnX) mnX = b.min[0]; if (b.max[0] > mxX) mxX = b.max[0];
              if (b.min[1] < mnY) mnY = b.min[1]; if (b.max[1] > mxY) mxY = b.max[1];
              if (b.min[2] < mnZ) mnZ = b.min[2]; if (b.max[2] > mxZ) mxZ = b.max[2];
            }
            if (Number.isFinite(mnX)) {
              pdfFallbackBoxes = [{ min: [mnX, mnY, mnZ], max: [mxX, mxY, mxZ] }];
            }
          }
          const targets = projectInlineCalloutLeaderTargets({
            visualRect: { x: modelDrawX, y: modelDrawY, w: modelDrawW, h: modelDrawH },
            calloutRect: pdfCallBox,
            snapW: stepImg?.width || renderedStepSnap?.w || modelDrawW,
            snapH: stepImg?.height || renderedStepSnap?.h || modelDrawH,
            mvp: renderedStepSnap?.mvp || null,
            targetInstances: pdfTargetInstances.length > 0 ? pdfTargetInstances : null,
            stepPartBoxes: pdfStepPartBoxes,
            targetBoxes: pdfFallbackBoxes,
            fallbackCount: Math.max(1, pdfInlineCallout.repeatCount || 1),
          });
          const pdfLeaderStroke = resolveCalloutLeaderColor({
            defaultColor: theme.text || '#111827',
            pageBgColor: toHexColor(theme.bgColor || '#ffffff', '#ffffff'),
            preferredArrowColor: state.arrowColor,
            fallbackArrowColor: state.arrowFallbackColor,
            pieceHexColors: pdfPieceHexColors,
          });
          drawOrthogonalLeadersCanvas(ctx, routeOrthogonalLeaders(pdfCallBox, targets, { preferTopApproach: true }), { stroke: pdfLeaderStroke, strokeWidth: 1.6, arrowSize: 9 });
          const cPad = Math.round(typo.pt(5));
          drawRRect(pdfCallBox.x, pdfCallBox.y, pdfCallBox.w, pdfCallBox.h, Math.round(typo.pt(8)));
          ctx.fillStyle = theme.calloutBg;
          ctx.fill();
          ctx.strokeStyle = theme.calloutBorder;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          let imgTopY = pdfCallBox.y + cPad;
          const hasSubRepPdf = (pdfInlineCallout.repeatCount || 1) > 1;
          if (!wordless || hasSubRepPdf) {
            const hdrH = Math.round(st.calloutFont * 1.45);
            ctx.font = themeCanvasFont(theme, 700, st.calloutFont);
            if (!wordless && pdfInlineCallout.name) {
              ctx.fillStyle = theme.text;
              ctx.fillText(pdfInlineCallout.name, pdfCallBox.x + cPad, imgTopY + Math.round(st.calloutFont * 0.15));
            }
            if (hasSubRepPdf) {
              const repLbl = `${pdfInlineCallout.repeatCount}×`;
              const repW = Math.ceil(ctx.measureText(repLbl).width + typo.pt(9));
              const repH = Math.round(st.calloutFont * 1.35);
              const rx = pdfCallBox.x + pdfCallBox.w - cPad - repW;
              drawRRect(rx, imgTopY, repW, repH, repH / 2);
              ctx.fillStyle = theme.accent;
              ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.fillText(repLbl, rx + Math.round(typo.pt(4.5)), imgTopY + Math.round((repH - st.calloutFont) * 0.45));
            }
            imgTopY += hdrH + Math.round(typo.pt(2));
          }
          const pdfBuildSteps = Array.isArray(pdfInlineCallout.buildSteps) && pdfInlineCallout.buildSteps.length >= 2
            ? pdfInlineCallout.buildSteps
            : null;
          const imgAvailH = Math.max(16, pdfCallBox.y + pdfCallBox.h - cPad - imgTopY);
          const imgAvailW = Math.max(16, pdfCallBox.w - cPad * 2);
          if (pdfBuildSteps) {
            const stackVert = imgAvailH >= imgAvailW * 0.85;
            const nSub = pdfBuildSteps.length;
            const cellGap = Math.round(typo.pt(4));
            const cellW = stackVert ? imgAvailW : Math.max(16, (imgAvailW - cellGap * (nSub - 1)) / nSub);
            const cellH = stackVert ? Math.max(16, (imgAvailH - cellGap * (nSub - 1)) / nSub) : imgAvailH;
            const subNumFont = Math.max(9, Math.round(st.calloutFont * 1.05));
            const accPrevPdf: any[] = [];
            for (let bi = 0; bi < nSub; bi++) {
              const bs = pdfBuildSteps[bi];
              const bsParts = Array.isArray(bs.parts) ? bs.parts : [];
              const cx = pdfCallBox.x + cPad + (stackVert ? 0 : bi * (cellW + cellGap));
              const cy = imgTopY + (stackVert ? bi * (cellH + cellGap) : 0);
              if (bi > 0) {
                ctx.strokeStyle = theme.calloutBorder;
                ctx.lineWidth = 1;
                ctx.beginPath();
                if (stackVert) {
                  const divY = cy - cellGap * 0.5;
                  ctx.moveTo(pdfCallBox.x + cPad, divY);
                  ctx.lineTo(pdfCallBox.x + pdfCallBox.w - cPad, divY);
                } else {
                  const divX = cx - cellGap * 0.5;
                  ctx.moveTo(divX, imgTopY);
                  ctx.lineTo(divX, imgTopY + imgAvailH);
                }
                ctx.stroke();
              }
              ctx.fillStyle = theme.text;
              ctx.font = themeCanvasFont(theme, 800, subNumFont);
              ctx.fillText(String(bs.num || bi + 1), cx + 1, cy + 1);
              const bsAutoOffsPdf = (state.autoPlacementArrows !== false && bs.autoPartOffsets && Object.keys(bs.autoPartOffsets).length > 0)
                ? bs.autoPartOffsets
                : undefined;
              const bsShowArrowsPdf = Boolean(state.showArrows && bsAutoOffsPdf);
              const bsAzPdf = typeof bs.az === 'number' ? bs.az : (typeof pdfInlineCallout.az === 'number' ? pdfInlineCallout.az : 38);
              const bsElPdf = typeof bs.el === 'number' ? bs.el : (typeof pdfInlineCallout.el === 'number' ? pdfInlineCallout.el : 30);
              const bsSnapPdf = renderSnapshot(accPrevPdf.slice(), bsParts, bsAzPdf, bsElPdf, 400, 280, 1.0, {
                highlightNew: false,
                fadePrev: false,
                showArrows: bsShowArrowsPdf,
                ...(bsAutoOffsPdf ? { partOffsets: bsAutoOffsPdf } : {}),
                arrowColor: state.arrowColor,
                arrowFallbackColor: state.arrowFallbackColor,
                accent: theme.accent,
                stepLighting: state.stepLighting,
                unlit: state.stepLighting === 'none',
                highQualityStepRender: state.highQualityStepRender,
                starkBlackOutlines: state.starkBlackOutlines,
                outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
                darkBackground: isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff')),
              });
              const bsImgPdf = await resolveRenderDrawable(bsSnapPdf);
              const numOffset = Math.round(subNumFont * 1.15);
              drawContain(ctx, bsImgPdf, cx, cy + numOffset, cellW, Math.max(12, cellH - numOffset));
              releaseTransientCanvas(bsSnapPdf);
              accPrevPdf.push(...bsParts);
            }
          } else {
            const subAutoOffsPdf = (state.autoPlacementArrows !== false && pdfInlineCallout.autoPartOffsets && Object.keys(pdfInlineCallout.autoPartOffsets).length > 0)
              ? pdfInlineCallout.autoPartOffsets
              : undefined;
            const showSubArrowsPdf = Boolean(state.showArrows && subAutoOffsPdf);
            const subAzPdf = typeof pdfInlineCallout.az === 'number' ? pdfInlineCallout.az : 38;
            const subElPdf = typeof pdfInlineCallout.el === 'number' ? pdfInlineCallout.el : 30;
            const subSnapPdf = renderSnapshot([], pdfInlineCallout.buildParts, subAzPdf, subElPdf, 520, 360, 1.0, {
              highlightNew: false,
              fadePrev: false,
              showArrows: showSubArrowsPdf,
              ...(subAutoOffsPdf ? { partOffsets: subAutoOffsPdf } : {}),
              arrowColor: state.arrowColor,
              arrowFallbackColor: state.arrowFallbackColor,
              accent: theme.accent,
              stepLighting: state.stepLighting,
              unlit: state.stepLighting === 'none',
              highQualityStepRender: state.highQualityStepRender,
              starkBlackOutlines: state.starkBlackOutlines,
              outlineLineWeight: state.starkBlackOutlines ? state.outlineLineWeight : 'light',
              darkBackground: isDarkHexColor(toHexColor(theme.bgColor || '#ffffff', '#ffffff')),
            });
            const subImgPdf = await resolveRenderDrawable(subSnapPdf);
            drawContain(ctx, subImgPdf, pdfCallBox.x + cPad, imgTopY, imgAvailW, imgAvailH);
            releaseTransientCanvas(subSnapPdf);
          }
        }
        const pdfHasHinge = !isOfficialMfStyle && !step.isHingePoseStep && (Math.abs(ov.hingeAngleDeg || 0) >= 10 || (step.parts || []).some((p: any) => p.m && detectNonOrthogonalArticulationAngle(p.m) !== null));
        if (pdfHasHinge) {
          drawCurvedMotionArrowCanvas(ctx, sx + slotW - slotPadPx - 20, renderTopY + 22, Math.max(14, Math.round(typo.pt(14))), 'cw');
        }
      }

      if (state.showRotCues && effectiveCue && effectiveCue !== 'none') {
        const { cueW, cueH } = measureRotationCueBadgeCanvas(ctx, effectiveCue, theme, typo, slots.length > 2, wordless);
        const rotPos = computeRotationBadgePlacement({
          containerW: mainAvailW,
          containerH: renderAvailH,
          badgeW: cueW,
          badgeH: cueH,
          snapW: renderedStepSnap?.w || mainAvailW,
          snapH: renderedStepSnap?.h || renderAvailH,
          mvp: renderedStepSnap?.mvp || null,
          triPos: renderedStepSnap?.mesh?.triPos || null,
          texDraws: renderedStepSnap?.mesh?.texDraws || null,
          bounds: renderedStepSnap?.mesh?.bounds || null,
        });
        drawRotationCueBadgeCanvasAt(
          ctx,
          effectiveCue,
          sx + slotPadPx + rotPos.x,
          renderTopY + rotPos.y,
          theme,
          typo,
          slots.length > 2,
          drawRRect,
          wordless,
        );
      }
      releaseTransientCanvas(renderedStepSnap);

      if (mf1CardInfo) {
        const { mf1, cardPad, headerH, cardW, cardH, cardX, cardY, cardRadius } = mf1CardInfo;
        const mf1Hdr = formatMinifig1to1Header(mf1.heightMm, mf1.isExact, wordless);
        drawRRect(cardX, cardY, cardW, cardH, cardRadius);
        ctx.fillStyle = theme.calloutBg;
        ctx.fill();
        ctx.strokeStyle = theme.calloutBorder;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.save();
        drawRRect(cardX, cardY, cardW, cardH, cardRadius);
        ctx.clip();
        const pill = draw1to1RulerCardPillCanvas(
          ctx,
          cardX + cardPad,
          cardY + Math.round(cardPad * 0.55),
          mf1Hdr.badge,
          st.mf1to1Font,
          theme.accent,
        );
        if (mf1Hdr.detail) {
          ctx.fillStyle = theme.text;
          ctx.globalAlpha = 0.75;
          ctx.font = themeCanvasFont(theme, 800, st.mf1to1Font);
          ctx.textBaseline = 'top';
          drawTruncatedText(
            mf1Hdr.detail,
            cardX + cardPad + pill.w + Math.round(typo.pt(4)),
            cardY + Math.round(cardPad * 0.55 + (pill.h - st.mf1to1Font) * 0.5),
            Math.max(0, cardW - cardPad * 2 - pill.w - Math.round(typo.pt(4))),
          );
          ctx.globalAlpha = 1;
        }
        const mf1Img: any = await resolveRenderDrawable(mf1);
        const imgX = cardX + Math.round((cardW - 10 - mf1.displayPxW) / 2);
        const imgY = cardY + headerH + Math.round((cardH - headerH - cardPad - mf1.displayPxH) / 2);
        ctx.drawImage(mf1Img, imgX, imgY, mf1.displayPxW, mf1.displayPxH);

        // Vertical height bracket next to 1:1 figure
        const rx = imgX + mf1.displayPxW + 5;
        const ry0 = imgY + Math.round(mf1.displayPxH * 0.04);
        const ry1 = imgY + Math.round(mf1.displayPxH * 0.96);
        ctx.strokeStyle = theme.muted;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(rx - 3, ry0); ctx.lineTo(rx + 3, ry0);
        ctx.moveTo(rx, ry0); ctx.lineTo(rx, ry1);
        ctx.moveTo(rx - 3, ry1); ctx.lineTo(rx + 3, ry1);
        ctx.stroke();
        ctx.restore();
      }

      // Color-coded rotation indicator pills at bottom of minifigure Prepare steps
      if (mfPrep && mfPrep.indicators && mfPrep.indicators.length > 0) {
        const pillFont = Math.max(9, st.cueFont);
        ctx.font = themeCanvasFont(theme, 700, pillFont);
        const pillH = Math.round(pillFont * 1.85), pillGap = Math.round(typo.pt(6)), dotR = Math.max(3, pillFont * 0.34);
        const poseIcoSz = wordless ? Math.max(11, Math.round(pillFont * 1.22)) : 0;
        const poseIcoGap = wordless ? Math.round(typo.pt(3.5)) : 0;
        const pills = mfPrep.indicators.map((ind: any) => {
          const text = formatMinifigPoseBadgeText(ind, wordless);
          const textW = ctx.measureText(text).width;
          return { ind, text, w: Math.ceil(textW + pillFont * 2.1 + poseIcoSz + poseIcoGap) };
        });
        const totalW = pills.reduce((sum: any, p: any) => sum + p.w, 0) + pillGap * Math.max(0, pills.length - 1);
        let pxCur = sx + Math.max(slotPadPx, Math.round((slotW - totalW) / 2));
        const pyCur = sy + slotH - pillH - slotPadPx;
        for (const p of pills) {
          if (pxCur + p.w > sx + slotW - slotPadPx) break;
          const pCol = p.ind.color || theme.accent;
          drawRRect(pxCur, pyCur, p.w, pillH, pillH / 2);
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.fill();
          ctx.strokeStyle = pCol;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = pCol;
          ctx.beginPath();
          ctx.arc(pxCur + Math.round(pillFont * 0.9), pyCur + pillH / 2, dotR, 0, Math.PI * 2);
          ctx.fill();
          let txtX = pxCur + Math.round(pillFont * 1.5);
          if (wordless && poseIcoSz > 0) {
            drawMinifigPoseIconCanvas(ctx, p.ind.kind, txtX, pyCur + (pillH - poseIcoSz) / 2, poseIcoSz, pCol);
            txtX += poseIcoSz + poseIcoGap;
          }
          ctx.fillStyle = '#1e293b';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.text, txtX, pyCur + pillH / 2 + 0.5);
          ctx.textBaseline = 'top';
          pxCur += p.w + pillGap;
        }
      }

      // Final step of a duplicate submodel: show prominent ×N badge ONLY on this last step
      if (step.isSubmodelFinal) {
        const badgeLabel = `×${step.submodelRepeat || 2}`;
        const badgeFont = st.subFinalFont;
        ctx.font = themeCanvasFont(theme, 900, badgeFont);
        const bW = Math.max(Math.round(badgeFont * 2.1), Math.round(ctx.measureText(badgeLabel).width + typo.pt(16)));
        const bH = Math.round(badgeFont * 1.6);
        const bX = sx + slotW - bW - slotPadPx;
        const bY = sy + slotH - bH - slotPadPx;
        drawRRect(bX, bY, bW, bH, bH / 2);
        ctx.fillStyle = theme.accent;
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeLabel, bX + bW / 2, bY + bH / 2 + 1);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
      }

      // Step-specific custom callouts (notes & images)
      const slotInserts = state.stepInserts[step.id] || [];
      for (let insIdx = 0; insIdx < slotInserts.length; insIdx++) {
        const ins = slotInserts[insIdx];
        const scale = ins.scale || 1;
        const corner = ins.corner || 'bottom-right';
        const padIn = Math.round(typo.pt(8));
        const stackShift = insIdx * Math.round(typo.pt(28));
        if (ins.kind === 'text' && ins.text) {
          const fontPx = Math.round(st.insertTextFont * scale);
          ctx.font = themeCanvasFont(theme, 700, fontPx);
          const maxBoxW = Math.min(slotW - padIn * 2, Math.round(st.insertTextMaxW * scale));
          const txtW = Math.min(maxBoxW, Math.ceil(ctx.measureText(ins.text).width));
          const boxPadX = Math.round(typo.pt(7) * scale);
          const boxPadY = Math.round(typo.pt(5) * scale);
          const boxW = txtW + boxPadX * 2;
          const boxH = Math.round(fontPx * 1.35) + boxPadY * 2;
          let ix = corner.endsWith('left') ? sx + padIn : sx + slotW - padIn - boxW;
          let iy = corner.startsWith('top') ? sy + padIn + stackShift : sy + slotH - padIn - boxH - stackShift;
          if (typeof ins.x === 'number' && typeof ins.y === 'number') {
            ix = sx + Math.round(ins.x * canonicalScale);
            iy = sy + Math.round(ins.y * canonicalScale);
          }
          drawRRect(ix, iy, boxW, boxH, Math.round(typo.pt(8)));
          ctx.fillStyle = theme.calloutBg;
          ctx.fill();
          ctx.strokeStyle = theme.calloutBorder;
          ctx.lineWidth = 1.25;
          ctx.stroke();
          ctx.fillStyle = theme.text;
          ctx.textBaseline = 'top';
          drawTruncatedText(ins.text, ix + boxPadX, iy + boxPadY, Math.max(10, boxW - boxPadX * 2));
        } else if (ins.kind === 'image' && ins.src) {
          try {
            const insImg: any = await loadImgPromise(ins.src);
            const imgSz = Math.round(st.insertImgSize * scale);
            let ix = corner.endsWith('left') ? sx + padIn : sx + slotW - padIn - imgSz;
            let iy = corner.startsWith('top') ? sy + padIn + stackShift : sy + slotH - padIn - imgSz - stackShift;
            if (typeof ins.x === 'number' && typeof ins.y === 'number') {
              ix = sx + Math.round(ins.x * canonicalScale);
              iy = sy + Math.round(ins.y * canonicalScale);
            }
            const ar = insImg.naturalWidth / Math.max(1, insImg.naturalHeight);
            const dw = ar >= 1 ? imgSz : Math.round(imgSz * ar);
            const dh = ar >= 1 ? Math.round(imgSz / ar) : imgSz;
            ctx.drawImage(insImg, ix + (imgSz - dw) / 2, iy + (imgSz - dh) / 2, dw, dh);
          } catch (_: any) {}
        }
      }
    }

    const progBarPdf = resolveStepPageProgressBar(page, allSteps.length);
    drawFooter(page.chapterName || '', progBarPdf);
  }

  // Build invisible Ctrl+F searchable metadata tokens (step numbers & LDraw part IDs) for this PDF page
  const searchableSet = new Set<any>();
  if (page.kind === 'steps' && Array.isArray(page.slots)) {
    for (const slot of page.slots) {
      const s = slot?.step;
      if (s?.num != null) searchableSet.add(`Step ${s.num}`);
      if (Array.isArray(s?.parts)) {
        for (const p of s.parts) {
          if (p?.p) searchableSet.add(normId(p.p));
        }
      }
    }
  } else if (page.kind === 'bom' && Array.isArray(page.bomItems)) {
    for (const it of page.bomItems) {
      if (it?.p) searchableSet.add(normId(it.p));
    }
  }
  const searchableText = Array.from(searchableSet);

  const jpegQuality = page.kind === 'cover' ? 0.94 : 0.92;
  let dataUrl = '';
  try {
    dataUrl = format === 'png' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', jpegQuality);
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
  const b64 = dataUrl.split(',')[1] || '';
  const binStr = atob(b64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
  return { bytes, pxW, pxH, dataUrl, links, searchableText };
}

let lastGeneratedPdfBlob: any = null, lastGeneratedPdfUrl: any = null, lastGeneratedPdfName = 'manual.pdf';
let pdfExportInFlight = false;
async function runPdfExport(pagesToExport: any) {
  if (pdfExportInFlight) {
    showToast('PDF export is already in progress.');
    return;
  }
  pdfExportInFlight = true;
  const [pageWpt, pageHpt] = getPdfPaperPts();
  const progWrap = document.getElementById('expProgressWrap')!;
  const readyWrap = document.getElementById('expReadyWrap')!;
  progWrap.classList.remove('hidden');
  readyWrap.classList.add('hidden');
  try {
    // Recover snapshotEngine WebGL context upfront if iOS Safari evicted it or pagehide disposed it.
    snapshotEngine?.ensureContext?.();
    const jpegPages: any[] = [];
    let firstPreviewDataUrl = '';
    const bookmarks: any[] = [];
    const seenChapters = new Set<any>();
    for (let i = 0; i < pagesToExport.length; i++) {
      const pct = Math.round(((i + 1) / Math.max(1, pagesToExport.length)) * 100);
      document.getElementById('expProgressLabel')!.textContent = `Rendering page ${i + 1} of ${pagesToExport.length}…`;
      document.getElementById('expProgressPct')!.textContent = pct + '%';
      document.getElementById('expProgressBar')!.style.width = pct + '%';
      await new Promise((r: any) => setTimeout(r, 8));
      const pg = pagesToExport[i];
      if (pg.kind === 'cover') bookmarks.push({ title: 'Cover', pageIndex: i });
      else if (pg.kind === 'bom' && !seenChapters.has('__bom__')) { seenChapters.add('__bom__'); bookmarks.push({ title: 'Parts List', pageIndex: i }); }
      else if (pg.kind === 'complete') bookmarks.push({ title: 'Complete Model', pageIndex: i });
      else if (pg.kind === 'steps' && pg.chapterName && !seenChapters.has(pg.chapterName)) {
        seenChapters.add(pg.chapterName);
        bookmarks.push({ title: pg.chapterName, pageIndex: i });
      }
      const pgDims = computePdfPagePixelDimensions(pageWpt, pageHpt, pg.kind);
      const rendered = await renderPageToJpegBytes(pg, pgDims.width, pgDims.height, pageWpt, pageHpt);
      if ((pg.kind === 'cover' || pg.kind === 'complete') && state.stepLighting !== 'studio') {
        releaseStudioTransientBuffers?.();
      }
      if (i === 0 && rendered.dataUrl) firstPreviewDataUrl = rendered.dataUrl;
      // Drop base64 dataUrl on pages after page 0 to cut peak RAM in half
      jpegPages.push({
        bytes: rendered.bytes,
        pxW: rendered.pxW,
        pxH: rendered.pxH,
        links: rendered.links,
        searchableText: rendered.searchableText,
      });
    }
    const pdfChunks = buildPdfBinaryChunks(jpegPages, pageWpt, pageHpt, {
      title: state.coverMeta?.title || state.model?.title || 'Brick Instruction Manual',
      author: state.coverMeta?.creatorName || undefined,
      creator: 'Brick Instruction Works',
      bookmarks,
    });
    if (lastGeneratedPdfUrl) URL.revokeObjectURL(lastGeneratedPdfUrl);
    lastGeneratedPdfBlob = new Blob(pdfChunks as BlobPart[], { type: 'application/pdf' });
    lastGeneratedPdfUrl = URL.createObjectURL(lastGeneratedPdfBlob);
    lastGeneratedPdfName = `${state.model.title.replace(/[^a-z0-9_-]+/gi, '_')}_${pagesToExport.length === 1 ? 'page' + pagesToExport[0].num : 'manual'}.pdf`;

    progWrap.classList.add('hidden');
    readyWrap.classList.remove('hidden');
    document.getElementById('expReadyNote')!.textContent = `PDF Ready (${(lastGeneratedPdfBlob.size / 1024).toFixed(0)} KB · ${pagesToExport.length} page${pagesToExport.length > 1 ? 's' : ''})`;
    const prevImg = document.getElementById('expPreviewImg') as HTMLImageElement | null;
    if (prevImg && firstPreviewDataUrl) prevImg.src = firstPreviewDataUrl;
    const dlLink = document.getElementById('linkDownloadPdf') as HTMLAnchorElement;
    dlLink.href = lastGeneratedPdfUrl; dlLink.download = lastGeneratedPdfName;

    const shareBtn = document.getElementById('btnSharePdf')!;
    const canShareFiles = Boolean(typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([lastGeneratedPdfBlob], lastGeneratedPdfName, { type: 'application/pdf' })] }));
    shareBtn.classList.toggle('hidden', !canShareFiles);
  } catch (err: any) {
    progWrap.classList.add('hidden');
    showToast(`PDF export failed: ${err?.message || 'unexpected error'}`);
  } finally {
    pdfExportInFlight = false;
  }
}

// =========================================================================

  return {
    getPdfPaperPts,
    renderPageToJpegBytes,
    runPdfExport,
    getLastGeneratedPdf: () => ({ blob: lastGeneratedPdfBlob, url: lastGeneratedPdfUrl, name: lastGeneratedPdfName }),
  };
}
