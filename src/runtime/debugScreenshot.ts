/**
 * Client-side screenshot capture for Quick Bug Capture mode.
 *
 * Strategy:
 * 1. Primary (2-pass hybrid compositor):
 *    - Pass 1 renders a self-contained XHTML clone inside an inline SVG
 *      `<foreignObject>` (`data:image/svg+xml`) with live safe-area insets
 *      preserved, hidden subtrees pruned, and `box-shadow` / `filter` /
 *      `backdrop-filter` disabled to avoid iOS WebKit's `<foreignObject>`
 *      blurry shadow-tile compositing bug.
 *    - Pass 2 composites all live visible `<canvas>`, `<img>`, and same-origin
 *      `<iframe>` canvases directly onto the 2D output `<canvas>` using their
 *      live `getBoundingClientRect()`, `object-fit`, ancestor overflow clips,
 *      and `evenodd` exclusion masks for floating chrome / step badges. This
 *      eliminates iOS Safari's asynchronous nested-`<img>` decode race inside
 *      SVG `<foreignObject>` so 3D step renders and PLI icons never appear blank.
 * 2. Fallback: If `<foreignObject>` fails or produces an empty frame, falls
 *    back to rendering the active manual page directly to PNG when a model is
 *    loaded.
 */

const MAX_SCREENSHOT_PIXELS = 3_600_000;
const SVG_IMAGE_LOAD_TIMEOUT_MS = 2500;

interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface LiveMediaDrawItem {
  source: HTMLCanvasElement | HTMLImageElement;
  sourceW: number;
  sourceH: number;
  rect: DOMRect;
  clipRect: RectBox | null;
  objectFit: string;
  opacity: number;
  isInsideModal: boolean;
  localExclusions: RectBox[];
}

function normalizeCssForForeignObject(cssText: string): string {
  // 1. Replace non-data url(...) values with none so SVG <foreignObject> never
  //    attempts external fetches or taints the target canvas in WebKit/Safari.
  // 2. Inside an SVG <foreignObject>, :root matches the outer <svg> rather than
  //    the cloned <html> element; rewriting :root -> html ensures all design
  //    tokens (:root, :root[data-appearance="dark"], :root[data-standalone])
  //    resolve identically to the live document.
  return cssText
    .replace(/url\(\s*(['"]?)(?!data:)([^)'"]+)\1\s*\)/gi, 'none')
    .replace(/:root(?=[\s,{[:.])/g, 'html');
}

function collectInlineStylesForScreenshot(doc: Document): string {
  const chunks: string[] = [];
  const sheets = Array.from(doc.styleSheets || []);
  for (const sheet of sheets) {
    let rules: CSSRuleList | null = null;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    if (!rules) continue;
    for (let i = 0; i < rules.length; i++) {
      const rule = rules[i];
      if (!rule) continue;
      // Skip @import (type 3) and @font-face (type 5) with external font files.
      if (rule.type === 3) continue;
      if (rule.type === 5 && !/url\(\s*['"]?data:/i.test(rule.cssText)) continue;
      chunks.push(normalizeCssForForeignObject(rule.cssText));
    }
  }
  // Disable box-shadow / text-shadow / filter / backdrop-filter inside SVG
  // <foreignObject>: iOS WebKit clips and offsets blurred shadows onto adjacent
  // layer tiles, creating visible blurry dark smears beside pills and modals.
  chunks.push(
    '#btnDebugCapture, #printAllPagesContainer { display: none !important; }',
    '*, *::before, *::after { animation: none !important; transition: none !important; box-shadow: none !important; text-shadow: none !important; filter: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }',
  );
  return chunks.join('\n');
}

function measureLiveSafeAreaInsets(doc: Document): { top: string; right: string; bottom: string; left: string } | null {
  try {
    if (!doc.body) return null;
    const probe = doc.createElement('div');
    probe.style.cssText =
      'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
      'padding-top:var(--safe-top,env(safe-area-inset-top,0px));' +
      'padding-right:var(--safe-right,env(safe-area-inset-right,0px));' +
      'padding-bottom:var(--safe-bottom,env(safe-area-inset-bottom,0px));' +
      'padding-left:var(--safe-left,env(safe-area-inset-left,0px));';
    doc.body.appendChild(probe);
    try {
      const cs = getComputedStyle(probe);
      return {
        top: cs.paddingTop || '0px',
        right: cs.paddingRight || '0px',
        bottom: cs.paddingBottom || '0px',
        left: cs.paddingLeft || '0px',
      };
    } finally {
      probe.remove();
    }
  } catch {
    return null;
  }
}

function getTopVisibleModal(doc: Document): HTMLElement | null {
  const modals = Array.from(doc.querySelectorAll<HTMLElement>('[aria-modal="true"]:not(.hidden)'));
  let best: HTMLElement | null = null;
  let bestZ = -Infinity;
  for (const m of modals) {
    const cs = getComputedStyle(m);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const z = Number.parseInt(cs.zIndex || '0', 10) || 0;
    if (z >= bestZ) {
      bestZ = z;
      best = m;
    }
  }
  return best;
}

function intersectRects(a: RectBox, b: RectBox): RectBox {
  return {
    left: Math.max(a.left, b.left),
    top: Math.max(a.top, b.top),
    right: Math.min(a.right, b.right),
    bottom: Math.min(a.bottom, b.bottom),
  };
}

function computeAncestorClipRect(el: Element, vw: number, vh: number): RectBox | null {
  let clip: RectBox = { left: 0, top: 0, right: vw, bottom: vh };
  let cur = el.parentElement;
  while (cur && cur.tagName !== 'HTML') {
    const cs = getComputedStyle(cur);
    const ox = cs.overflowX;
    const oy = cs.overflowY;
    if (
      ox === 'hidden' || ox === 'clip' || ox === 'auto' || ox === 'scroll' ||
      oy === 'hidden' || oy === 'clip' || oy === 'auto' || oy === 'scroll'
    ) {
      const r = cur.getBoundingClientRect();
      clip = intersectRects(clip, { left: r.left, top: r.top, right: r.right, bottom: r.bottom });
      if (clip.right <= clip.left || clip.bottom <= clip.top) return null;
    }
    cur = cur.parentElement;
  }
  return clip;
}

function getLargestVisibleIframeCanvas(iframe: HTMLIFrameElement): HTMLCanvasElement | null {
  try {
    const idoc = iframe.contentDocument;
    if (!idoc) return null;
    const canvases = Array.from(idoc.querySelectorAll('canvas'));
    let bestCanvas: HTMLCanvasElement | null = null;
    let bestArea = 0;
    for (const cv of canvases) {
      const rect = cv.getBoundingClientRect();
      const area = rect.width * rect.height;
      if (cv.width > 0 && cv.height > 0 && area > bestArea) {
        bestArea = area;
        bestCanvas = cv;
      }
    }
    return bestCanvas;
  } catch {
    return null;
  }
}

function collectGlobalFloatingChromeRects(doc: Document): RectBox[] {
  const selectors = [
    '#toast:not(.hidden)',
    '#bottomDock:not(.hidden)',
    '#contextOverlay:not(.hidden)',
    '#errorBanner:not(.hidden)',
    '#menuHeaderBar',
    '#topRightPills:not(.hidden)',
    '#stylePopover:not(.hidden)',
    '#exportModal:not(.hidden)',
    '#contextOverflowMenu:not(.hidden)',
    '#themeCardContextMenu:not(.hidden)',
    '#pageBreakHelpTooltip:not(.hidden)',
    '#menuDrawer[data-mode="overlay"][data-expanded="true"]',
  ];
  const out: RectBox[] = [];
  for (const sel of selectors) {
    const el = doc.querySelector<HTMLElement>(sel);
    if (!el) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      out.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
    }
  }
  return out;
}

function collectLocalStepBadgeExclusions(mediaEl: Element): RectBox[] {
  const visualHost = mediaEl.closest('[data-step-visual]');
  if (!visualHost) return [];
  const out: RectBox[] = [];
  const overlayEls = visualHost.querySelectorAll<HTMLElement>(
    '[data-rot-cue-host]:not(.hidden), [data-submodel-final-pill], .z-10, .z-20',
  );
  for (const el of Array.from(overlayEls)) {
    if (el === mediaEl || el.contains(mediaEl)) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      out.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
    }
  }
  return out;
}

function rasterizeImageElementToDataUrl(img: HTMLImageElement): string | null {
  try {
    const w = img.naturalWidth || Math.round(img.getBoundingClientRect().width);
    const h = img.naturalHeight || Math.round(img.getBoundingClientRect().height);
    if (!w || !h) return null;
    const maxDim = 1024;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    const cw = Math.max(1, Math.round(w * scale));
    const ch = Math.max(1, Math.round(h * scale));
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    try {
      const ctx = c.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0, cw, ch);
      return c.toDataURL('image/png');
    } finally {
      c.width = 0;
      c.height = 0;
    }
  } catch {
    return null;
  }
}

function snapshotCanvasToDataUrl(canvas: HTMLCanvasElement, rect: DOMRect): string | null {
  try {
    if (!canvas.width || !canvas.height) return null;
    const targetW = Math.min(canvas.width, Math.max(1, Math.round((rect.width || canvas.width) * 2)), 1400);
    const targetH = Math.min(canvas.height, Math.max(1, Math.round((rect.height || canvas.height) * 2)), 1400);
    if (targetW >= canvas.width && targetH >= canvas.height) {
      return canvas.toDataURL('image/png');
    }
    const tmp = document.createElement('canvas');
    tmp.width = targetW;
    tmp.height = targetH;
    try {
      const ctx = tmp.getContext('2d');
      if (!ctx) return canvas.toDataURL('image/png');
      ctx.drawImage(canvas, 0, 0, targetW, targetH);
      return tmp.toDataURL('image/png');
    } finally {
      tmp.width = 0;
      tmp.height = 0;
    }
  } catch {
    return null;
  }
}

function buildClonedDocumentElement(
  doc: Document,
  vw: number,
  vh: number,
  topModal: HTMLElement | null,
): { cloneRoot: HTMLElement; mediaItems: LiveMediaDrawItem[] } {
  const liveRoot = doc.documentElement;
  const cloneRoot = liveRoot.cloneNode(true) as HTMLElement;
  cloneRoot.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
  cloneRoot.style.width = `${vw}px`;
  cloneRoot.style.height = `${vh}px`;
  cloneRoot.style.overflow = 'hidden';

  // Mirror live iOS/PWA safe-area insets into the detached SVG clone so
  // <foreignObject> geometry matches getBoundingClientRect() to the exact pixel.
  const safe = measureLiveSafeAreaInsets(doc);
  if (safe) {
    cloneRoot.style.setProperty('--safe-top', safe.top);
    cloneRoot.style.setProperty('--safe-right', safe.right);
    cloneRoot.style.setProperty('--safe-bottom', safe.bottom);
    cloneRoot.style.setProperty('--safe-left', safe.left);
  }

  // Sync live form controls, scroll offsets, canvases, iframes, and images
  // before mutating the clone structure so index parity holds 1:1.
  const liveAll = Array.from(liveRoot.querySelectorAll('*'));
  const cloneAll = Array.from(cloneRoot.querySelectorAll('*'));
  const count = Math.min(liveAll.length, cloneAll.length);

  const canvasReplacements: Array<{ clone: Element; replacement: HTMLImageElement }> = [];
  const scrolledContainers: Array<{ clone: HTMLElement; scrollTop: number; scrollLeft: number }> = [];
  const hiddenRemovals: Element[] = [];
  const mediaItems: LiveMediaDrawItem[] = [];

  for (let i = 0; i < count; i++) {
    const liveEl = liveAll[i];
    const cloneEl = cloneAll[i];
    const tag = liveEl.tagName;

    if (
      tag === 'HEAD' ||
      tag === 'SCRIPT' ||
      tag === 'NOSCRIPT' ||
      tag === 'LINK' ||
      tag === 'STYLE' ||
      liveEl.id === 'btnDebugCapture' ||
      liveEl.id === 'printAllPagesContainer' ||
      liveEl.classList.contains('hidden') ||
      liveEl.hasAttribute('hidden')
    ) {
      hiddenRemovals.push(cloneEl);
      continue;
    }

    if (tag === 'INPUT') {
      const inp = liveEl as HTMLInputElement;
      if (inp.type === 'checkbox' || inp.type === 'radio') {
        if (inp.checked) cloneEl.setAttribute('checked', 'checked');
        else cloneEl.removeAttribute('checked');
      } else if (inp.type !== 'file' && inp.type !== 'password') {
        cloneEl.setAttribute('value', inp.value);
      }
    } else if (tag === 'TEXTAREA') {
      cloneEl.textContent = (liveEl as HTMLTextAreaElement).value;
    } else if (tag === 'SELECT') {
      const liveSel = liveEl as HTMLSelectElement;
      const cloneOpts = cloneEl.querySelectorAll('option');
      for (let oi = 0; oi < liveSel.options.length && oi < cloneOpts.length; oi++) {
        if (liveSel.options[oi].selected) cloneOpts[oi].setAttribute('selected', 'selected');
        else cloneOpts[oi].removeAttribute('selected');
      }
    } else if (tag === 'CANVAS') {
      const liveCanvas = liveEl as HTMLCanvasElement;
      const rect = liveCanvas.getBoundingClientRect();
      const cs = getComputedStyle(liveCanvas);
      const isVisible =
        liveCanvas.width > 0 &&
        liveCanvas.height > 0 &&
        rect.width > 0 &&
        rect.height > 0 &&
        cs.display !== 'none' &&
        cs.visibility !== 'hidden' &&
        Number.parseFloat(cs.opacity || '1') > 0;
      if (isVisible) {
        const insideTopModal = Boolean(topModal && topModal.contains(liveCanvas));
        const shouldCompositeDirectly = !topModal || insideTopModal;
        const clipRect = shouldCompositeDirectly ? computeAncestorClipRect(liveCanvas, vw, vh) : null;
        if (shouldCompositeDirectly && clipRect) {
          mediaItems.push({
            source: liveCanvas,
            sourceW: liveCanvas.width,
            sourceH: liveCanvas.height,
            rect,
            clipRect,
            objectFit: cs.objectFit || 'fill',
            opacity: Number.parseFloat(cs.opacity || '1') || 1,
            isInsideModal: insideTopModal,
            localExclusions: collectLocalStepBadgeExclusions(liveCanvas),
          });
          if (cloneEl instanceof HTMLElement) cloneEl.style.visibility = 'hidden';
        } else {
          // Behind a dimmed modal backdrop: embed into SVG so backdrop tints it naturally.
          const dataUrl = snapshotCanvasToDataUrl(liveCanvas, rect);
          if (dataUrl) {
            const img = doc.createElement('img');
            img.setAttribute('src', dataUrl);
            if (liveCanvas.id) img.id = liveCanvas.id;
            if (liveCanvas.className) img.className = liveCanvas.className;
            const inlineStyle = liveCanvas.getAttribute('style');
            if (inlineStyle) img.setAttribute('style', inlineStyle);
            if (!img.style.width) img.style.width = `${rect.width}px`;
            if (!img.style.height) img.style.height = `${rect.height}px`;
            canvasReplacements.push({ clone: cloneEl, replacement: img });
          }
        }
      }
    } else if (tag === 'IFRAME') {
      const liveIframe = liveEl as HTMLIFrameElement;
      const rect = liveIframe.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const iframeCanvas = getLargestVisibleIframeCanvas(liveIframe);
        const insideTopModal = Boolean(topModal && topModal.contains(liveIframe));
        const shouldCompositeDirectly = !topModal || insideTopModal;
        const clipRect = shouldCompositeDirectly ? computeAncestorClipRect(liveIframe, vw, vh) : null;
        if (iframeCanvas && shouldCompositeDirectly && clipRect) {
          mediaItems.push({
            source: iframeCanvas,
            sourceW: iframeCanvas.width,
            sourceH: iframeCanvas.height,
            rect,
            clipRect,
            objectFit: 'contain',
            opacity: 1,
            isInsideModal: insideTopModal,
            localExclusions: [],
          });
        }
      }
    } else if (tag === 'IMG') {
      const liveImg = liveEl as HTMLImageElement;
      const rect = liveImg.getBoundingClientRect();
      const cs = getComputedStyle(liveImg);
      const isVisible =
        liveImg.complete &&
        liveImg.naturalWidth > 0 &&
        liveImg.naturalHeight > 0 &&
        rect.width > 0 &&
        rect.height > 0 &&
        cs.display !== 'none' &&
        cs.visibility !== 'hidden' &&
        Number.parseFloat(cs.opacity || '1') > 0;
      const insideTopModal = Boolean(topModal && topModal.contains(liveImg));
      const shouldCompositeDirectly = isVisible && (!topModal || insideTopModal);
      const clipRect = shouldCompositeDirectly ? computeAncestorClipRect(liveImg, vw, vh) : null;
      if (shouldCompositeDirectly && clipRect) {
        mediaItems.push({
          source: liveImg,
          sourceW: liveImg.naturalWidth,
          sourceH: liveImg.naturalHeight,
          rect,
          clipRect,
          objectFit: cs.objectFit || 'fill',
          opacity: Number.parseFloat(cs.opacity || '1') || 1,
          isInsideModal: insideTopModal,
          localExclusions: collectLocalStepBadgeExclusions(liveImg),
        });
        // Hide in SVG clone so WebKit doesn't waste time async-decoding nested
        // data: images that Pass 2 composites synchronously at full sharpness.
        cloneEl.removeAttribute('src');
        if (cloneEl instanceof HTMLElement) cloneEl.style.visibility = 'hidden';
      } else {
        const src = liveImg.getAttribute('src') || liveImg.currentSrc || '';
        if (src && !src.startsWith('data:')) {
          if (liveImg.complete && liveImg.naturalWidth > 0) {
            const inlined = rasterizeImageElementToDataUrl(liveImg);
            if (inlined) cloneEl.setAttribute('src', inlined);
            else cloneEl.removeAttribute('src');
          } else {
            cloneEl.removeAttribute('src');
          }
        }
      }
    }

    if (
      liveEl instanceof HTMLElement &&
      cloneEl instanceof HTMLElement &&
      liveEl !== doc.body &&
      (liveEl.scrollTop > 0 || liveEl.scrollLeft > 0)
    ) {
      scrolledContainers.push({
        clone: cloneEl,
        scrollTop: liveEl.scrollTop,
        scrollLeft: liveEl.scrollLeft,
      });
    }
  }

  for (const { clone, replacement } of canvasReplacements) {
    clone.replaceWith(replacement);
  }
  for (const el of hiddenRemovals) {
    el.remove();
  }
  for (const { clone, scrollTop, scrollLeft } of scrolledContainers) {
    if (!cloneRoot.contains(clone)) continue;
    clone.style.overflow = 'hidden';
    for (const child of Array.from(clone.children)) {
      if (child instanceof HTMLElement) {
        const prev = child.style.translate;
        if (!prev || prev === 'none') {
          child.style.translate = `${-scrollLeft}px ${-scrollTop}px`;
        }
      }
    }
  }

  const body = cloneRoot.querySelector('body') as HTMLElement | null;
  if (body) {
    body.style.width = `${vw}px`;
    body.style.height = `${vh}px`;
    body.style.overflow = 'hidden';
    body.style.margin = '0';
  }

  return { cloneRoot, mediaItems };
}

function drawFittedMedia(
  ctx: CanvasRenderingContext2D,
  item: LiveMediaDrawItem,
  vw: number,
  vh: number,
  globalExclusions: RectBox[],
): void {
  const { source, sourceW, sourceH, rect, clipRect, objectFit, opacity, isInsideModal, localExclusions } = item;
  if (!clipRect || sourceW <= 0 || sourceH <= 0 || rect.width <= 0 || rect.height <= 0) return;

  let dx = rect.left;
  let dy = rect.top;
  let dw = rect.width;
  let dh = rect.height;
  let sx = 0;
  let sy = 0;
  let sw = sourceW;
  let sh = sourceH;

  const srcAspect = sourceW / sourceH;
  const dstAspect = rect.width / rect.height;

  if (objectFit === 'contain' || objectFit === 'scale-down') {
    if (srcAspect > dstAspect) {
      dh = rect.width / srcAspect;
      dy = rect.top + (rect.height - dh) / 2;
    } else {
      dw = rect.height * srcAspect;
      dx = rect.left + (rect.width - dw) / 2;
    }
  } else if (objectFit === 'cover') {
    if (srcAspect > dstAspect) {
      sw = sourceH * dstAspect;
      sx = (sourceW - sw) / 2;
    } else {
      sh = sourceW / dstAspect;
      sy = (sourceH - sh) / 2;
    }
  }

  ctx.save();
  try {
    // 1. Intersect with ancestor overflow clip rect
    ctx.beginPath();
    ctx.rect(clipRect.left, clipRect.top, clipRect.right - clipRect.left, clipRect.bottom - clipRect.top);
    ctx.clip();

    // 2. Carve out floating chrome overlays & step badges via evenodd clip
    const exclusions = isInsideModal ? localExclusions : [...globalExclusions, ...localExclusions];
    if (exclusions.length > 0) {
      ctx.beginPath();
      ctx.rect(0, 0, vw, vh);
      for (const ex of exclusions) {
        if (ex.right <= rect.left || ex.left >= rect.right || ex.bottom <= rect.top || ex.top >= rect.bottom) {
          continue;
        }
        ctx.rect(ex.left, ex.top, ex.right - ex.left, ex.bottom - ex.top);
      }
      ctx.clip('evenodd');
    }

    ctx.globalAlpha = Math.max(0, Math.min(1, opacity));
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, sx, sy, sw, sh, dx, dy, dw, dh);
  } catch {
    // Skip unreadable/tainted media gracefully
  } finally {
    ctx.restore();
  }
}

function hasVisiblePixelVariance(ctx: CanvasRenderingContext2D, w: number, h: number): boolean {
  try {
    // Sample a 6x6 grid across the captured canvas. Also catches canvas tainting
    // immediately because getImageData throws SecurityError on tainted canvases.
    const cols = 6;
    const rows = 6;
    let firstR = -1;
    let firstG = -1;
    let firstB = -1;
    let firstA = -1;
    for (let r = 0; r < rows; r++) {
      const y = Math.min(h - 1, Math.max(0, Math.round(((r + 0.5) / rows) * h)));
      for (let c = 0; c < cols; c++) {
        const x = Math.min(w - 1, Math.max(0, Math.round(((c + 0.5) / cols) * w)));
        const px = ctx.getImageData(x, y, 1, 1).data;
        if (firstR === -1) {
          firstR = px[0];
          firstG = px[1];
          firstB = px[2];
          firstA = px[3];
        } else if (
          Math.abs(px[0] - firstR) > 3 ||
          Math.abs(px[1] - firstG) > 3 ||
          Math.abs(px[2] - firstB) > 3 ||
          Math.abs(px[3] - firstA) > 3
        ) {
          return true;
        }
      }
    }
    return false;
  } catch {
    return false;
  }
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    } catch {
      resolve(null);
    }
  });
}

function loadSvgImageFromUrl(src: string): Promise<HTMLImageElement | null> {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    let settled = false;
    const finish = (res: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(res);
    };
    const timer = setTimeout(() => finish(null), SVG_IMAGE_LOAD_TIMEOUT_MS);
    image.onload = () => finish(image);
    image.onerror = () => finish(null);
    image.src = src;
  });
}

async function renderViewportViaSvgForeignObject(doc: Document): Promise<Blob | null> {
  if (typeof window === 'undefined' || typeof XMLSerializer === 'undefined') return null;
  const vw = Math.max(1, Math.round(window.innerWidth));
  const vh = Math.max(1, Math.round(window.innerHeight));
  const rawDpr = Math.min(window.devicePixelRatio || 1, 2);
  const scale = Math.min(rawDpr, Math.sqrt(MAX_SCREENSHOT_PIXELS / Math.max(1, vw * vh)));
  const outW = Math.max(1, Math.round(vw * scale));
  const outH = Math.max(1, Math.round(vh * scale));

  const topModal = getTopVisibleModal(doc);
  const globalExclusions = topModal ? [] : collectGlobalFloatingChromeRects(doc);
  const css = collectInlineStylesForScreenshot(doc);
  const { cloneRoot, mediaItems } = buildClonedDocumentElement(doc, vw, vh, topModal);
  const serializedXhtml = new XMLSerializer().serializeToString(cloneRoot);
  const safeCss = css.replace(/]]>/g, ']]&gt;');
  const svgMarkup =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${vw}" height="${vh}" viewBox="0 0 ${vw} ${vh}">` +
    `<style><![CDATA[${safeCss}]]></style>` +
    `<foreignObject x="0" y="0" width="100%" height="100%">${serializedXhtml}</foreignObject>` +
    `</svg>`;

  // Always use a data: URL (not blob: URL) for SVG <foreignObject> because
  // browsers taint <canvas> when drawing a blob: SVG containing foreignObject.
  const img = await loadSvgImageFromUrl(
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`,
  );

  if (!img) return null;

  const canvas = doc.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const bodyBg = doc.body ? getComputedStyle(doc.body).backgroundColor : '';
    ctx.fillStyle = bodyBg && bodyBg !== 'rgba(0, 0, 0, 0)' ? bodyBg : '#e4e7ec';
    ctx.fillRect(0, 0, outW, outH);
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, vw, vh);

    // Pass 2: Synchronously composite live <canvas> and <img> elements directly
    // onto the 2D canvas so 3D renders and PLI thumbnails are always crisp and
    // never blank due to iOS WebKit async nested-image decoding.
    for (const item of mediaItems) {
      drawFittedMedia(ctx, item, vw, vh, globalExclusions);
    }

    if (!hasVisiblePixelVariance(ctx, outW, outH)) {
      return null;
    }
    return await canvasToPngBlob(canvas);
  } catch {
    return null;
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

export interface CaptureDebugScreenshotOptions {
  doc?: Document;
  renderActivePageFallback?: () => Promise<Blob | null>;
}

export async function captureDebugScreenshotBlob(
  options: CaptureDebugScreenshotOptions = {},
): Promise<{ blob: Blob | null; source: 'viewport' | 'page_fallback' | 'none' }> {
  const doc = options.doc ?? (typeof document !== 'undefined' ? document : null);
  if (doc) {
    try {
      const viewportBlob = await renderViewportViaSvgForeignObject(doc);
      if (viewportBlob && viewportBlob.size > 0) {
        return { blob: viewportBlob, source: 'viewport' };
      }
    } catch {
      // Fall through to page fallback
    }
  }

  if (typeof options.renderActivePageFallback === 'function') {
    try {
      const fallbackBlob = await options.renderActivePageFallback();
      if (fallbackBlob && fallbackBlob.size > 0) {
        return { blob: fallbackBlob, source: 'page_fallback' };
      }
    } catch {
      // Fall through to none
    }
  }

  return { blob: null, source: 'none' };
}

export function downloadBlobAsFile(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
