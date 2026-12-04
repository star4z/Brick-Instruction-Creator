/* eslint-disable */
// Brick Instruction Works — Interactive WebGL Manual Studio Runtime
// Compiled & bundled locally by Vite for GitHub Pages and Neocities deployment.

import { textureStore } from '../engine/textureStore';
import {
  buildOrthogonalLeadersSvg,
  computeAttachmentStarburstPlacement,
  projectInlineCalloutLeaderTargets,
  resolveCalloutLeaderColor,
  resolveInlineCalloutInstanceGroups,
  routeOrthogonalLeaders,
} from '../engine/calloutCraft';
import { clampStepModelScale } from '../engine/stepToolbar';
import {
  applyOrbitDragDelta,
  clampStepCameraPan,
  computeSnappedPartDepthDelta,
  computeSnappedPartDragDelta,
  findCanonicalCornerForAzimuth,
  resolveCanonicalHeroSnapTargets,
  resolveCanonicalStepSnapTargets,
  snapCameraAngles,
  snapPartOffsetLdu,
  snapPartTiltDeg,
} from '../engine/cameraSnap';
import { computeLiveOrbitRenderSize } from '../engine/stepRenderResolution';
import { isDarkHexColor, sanitizePlacementArrowStyle, toHexColor } from '../themes/customThemes';
import {
  clampCoverZoom,
  computeCameraBasis,
  createDefaultCompleteMeta,
  createDefaultCoverMeta,
} from '../cover/coverLayout';
import { getRotationCueDisplay } from '../engine/wordlessMode';
import { computeRotationBadgeMetrics, computeRotationBadgePlacement } from '../engine/rotationBadgeLayout';
import { matchesDesktopGestureModifier } from '../engine/appSettings';
import { COLORS, resolveColorInfo } from './catalog';
import { projectWorldToNdc } from './math3d';


export interface CanvasInteractionsDeps {
  buildMeshBuffers: (...args: any[]) => any;
  computePartWorldStuds?: (part: any) => Array<[number, number, number, number, number, number]>;
  computeWorldBox: (part: any) => any;
  getAppSettings?: () => any;
  getCurrentCoverHeroInfo: () => any;
  getCurrentSlotRenderInfo: () => any;
  deviceGpuBudget: any;
  getBaseDefaultPartOffsets: (...args: any[]) => any;
  getEffectivePartOffsets: (...args: any[]) => any;
  getEffectiveStageScale: () => number;
  getEffectiveStepCue: (...args: any[]) => any;
  getRenderNewPartsForStep: (...args: any[]) => any;
  getStepCamera: (...args: any[]) => any;
  getStudioPhotoEngine: () => any;
  isMacPlatform?: boolean;
  isSpaceKeyDown?: () => boolean;
  overviewThumbCache: any;
  pushUndo: (...args: any[]) => void;
  renderAll: (...args: any[]) => void;
  renderContextOverlay: (...args: any[]) => void;
  renderRotationCueBadgeHtml: (...args: any[]) => any;
  closeContextMenuOverlay?: () => void;
  showToast: (msg: string) => void;
  snapshotCanvas: HTMLCanvasElement;
  snapshotEngine: any;
  state: any;
}

export function createCanvasInteractions(deps: CanvasInteractionsDeps) {
  const {
    buildMeshBuffers,
    computePartWorldStuds,
    computeWorldBox,
    deviceGpuBudget,
    getBaseDefaultPartOffsets,
    getEffectivePartOffsets,
    getEffectiveStageScale,
    getEffectiveStepCue,
    getRenderNewPartsForStep,
    getStepCamera,
    getStudioPhotoEngine,
    overviewThumbCache,
    pushUndo,
    renderAll,
    renderContextOverlay,
    renderRotationCueBadgeHtml,
    snapshotCanvas,
    snapshotEngine,
    state,
  } = deps;
  const getCoverInfo = () => deps.getCurrentCoverHeroInfo();
  const getSlotInfo = () => deps.getCurrentSlotRenderInfo();
  const isMac = Boolean(deps.isMacPlatform);
  const isTwoFingerModifierActive = (e: any) => {
    const mod = deps.getAppSettings?.()?.desktopTwoFingerDragModifier || 'shift';
    return matchesDesktopGestureModifier(mod, e, Boolean(deps.isSpaceKeyDown?.()), isMac);
  };
  const isPinchModifierActive = (e: any) => {
    const mod = deps.getAppSettings?.()?.desktopPinchDragModifier || 'alt';
    return matchesDesktopGestureModifier(mod, e, Boolean(deps.isSpaceKeyDown?.()), isMac);
  };
// 7. DIRECT CANVAS INTERACTIONS (Part Picking, Step Orbit, Notes Drag)
// =========================================================================
function positionStepRotationBadge(sid: any, sInfo: any, frame: any) {
  if (!frame || !sInfo) return;
  const host: any = frame.querySelector(`[data-rot-cue-host="${sid}"]`);
  const visual: any = frame.querySelector(`[data-step-visual="${sid}"]`);
  if (!host || !visual || host.classList.contains('hidden')) return;

  const containerW = visual.clientWidth || sInfo.estSlotW || 0;
  const containerH = visual.clientHeight || sInfo.estSlotH || 0;
  if (containerW <= 4 || containerH <= 4) return;

  const disp = getRotationCueDisplay(sInfo.lastEffectiveCue, sInfo.wordless);
  const bm = computeRotationBadgeMetrics((p: any) => sInfo.typo.pt(p), sInfo.isTightSlot, disp);
  const badgeW = host.offsetWidth || bm.estWidth;
  const badgeH = host.offsetHeight || bm.outerH;

  const obstacles: any[] = [];
  const subPill: any = visual.querySelector(`[data-submodel-final-pill="${sid}"]`);
  if (subPill) {
    const pw = subPill.offsetWidth || 0;
    const ph = subPill.offsetHeight || 0;
    if (pw > 0 && ph > 0) {
      obstacles.push({
        x: subPill.offsetLeft,
        y: subPill.offsetTop,
        w: pw,
        h: ph,
      });
    }
  }

  const isOfficialMf = Boolean(sInfo.isMfExploded || sInfo.isMfSeq);
  const activeMvp = sInfo.liveMvp || sInfo.snap?.mvp || null;
  const pos = computeRotationBadgePlacement({
    containerW,
    containerH,
    badgeW,
    badgeH,
    snapW: sInfo.snap?.w || containerW,
    snapH: sInfo.snap?.h || containerH,
    mvp: !isOfficialMf ? activeMvp : null,
    triPos: !isOfficialMf ? sInfo.snap?.mesh?.triPos : null,
    texDraws: !isOfficialMf ? sInfo.snap?.mesh?.texDraws : null,
    bounds: !isOfficialMf ? sInfo.snap?.mesh?.bounds : null,
    obstacles,
  });

  host.style.left = `${pos.x.toFixed(1)}px`;
  host.style.top = `${pos.y.toFixed(1)}px`;
}

function positionStepAttachmentStarburst(sid: any, sInfo: any, frame: any) {
  if (!frame || !sInfo) return;
  const visual: any = frame.querySelector(`[data-step-visual="${sid}"]`);
  const burstEl = visual?.querySelector(`[data-attach-starburst="${sid}"]`);
  if (!visual || !burstEl) return;

  const containerW = visual.clientWidth || 0;
  const containerH = visual.clientHeight || 0;
  if (containerW < 24 || containerH < 24) return;

  const isOfficialMf = Boolean(sInfo.isMfExploded || sInfo.isMfSeq);
  const activeMvp = !isOfficialMf ? (sInfo.liveMvp || sInfo.snap?.mvp || null) : null;
  const burst = computeAttachmentStarburstPlacement({
    containerW,
    containerH,
    snapW: sInfo.liveW || sInfo.snap?.w || containerW,
    snapH: sInfo.liveH || sInfo.snap?.h || containerH,
    mvp: activeMvp,
    newPartBoxes: !isOfficialMf ? (sInfo.snap?.mesh?.newPartBoxes || null) : null,
  });
  const diam = Math.max(48, Math.round(burst.radius * 2));
  burstEl.style.left = `${burst.cx.toFixed(1)}px`;
  burstEl.style.top = `${burst.cy.toFixed(1)}px`;
  burstEl.style.width = `${diam}px`;
  burstEl.style.height = `${diam}px`;
}

function positionStepCalloutLeaders(sid: any, sInfo: any, frame: any) {
  if (!frame || !sInfo || !sInfo.inlineCallout) return;
  const stageEl: any = frame.querySelector(`[data-callout-stage="${sid}"]`);
  const leaderHost: any = stageEl?.querySelector(`[data-callout-leaders="${sid}"]`);
  const calloutEl: any = stageEl?.querySelector(`[data-drag="callout"][data-step="${sid}"]`);
  const visualEl: any = stageEl?.querySelector(`[data-step-visual="${sid}"]`);
  if (!stageEl || !leaderHost || !calloutEl || !visualEl) return;

  const stageW = stageEl.clientWidth || 0;
  const stageH = stageEl.clientHeight || 0;
  if (stageW < 24 || stageH < 24) return;

  const calloutPos = sInfo.ov?.calloutPos || { x: 0, y: 0 };
  const callRect = {
    x: (calloutEl.offsetLeft || 0) + (Number(calloutPos.x) || 0),
    y: (calloutEl.offsetTop || 0) + (Number(calloutPos.y) || 0),
    w: calloutEl.offsetWidth || 0,
    h: calloutEl.offsetHeight || 0,
  };
  const visualRect = {
    x: visualEl.offsetLeft || 0,
    y: visualEl.offsetTop || 0,
    w: visualEl.clientWidth || 0,
    h: visualEl.clientHeight || 0,
  };
  if (callRect.w <= 4 || callRect.h <= 4 || visualRect.w <= 4 || visualRect.h <= 4) return;

  const activeMvp = sInfo.liveMvp || sInfo.snap?.mvp || null;
  const effOffsets = getEffectivePartOffsets(sInfo.step, sInfo.ov || {});
  const stepParts = Array.isArray(sInfo.step?.parts) ? sInfo.step.parts : [];
  const prevParts = Array.isArray(sInfo.prev) ? sInfo.prev : [];
  const stepPartMeta: Array<{
    id: string;
    p: string;
    c: number;
    part: any;
    dx: number;
    dy: number;
    dz: number;
    box: { min: [number, number, number]; max: [number, number, number] };
  }> = stepParts.map((p: any) => {
    const b = computeWorldBox(p);
    const off = effOffsets?.[p.id];
    const dx = (Number(off?.x) || 0) + (Number(sInfo.ov?.offX) || 0);
    const dy = (Number(off?.y) || 0) + (Number(sInfo.ov?.offY) || 0);
    const dz = (Number(off?.z) || 0) + (Number(sInfo.ov?.offZ) || 0);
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

  const instanceGroups = resolveInlineCalloutInstanceGroups(stepPartMeta, sInfo.inlineCallout);
  const stepPartBoxes: Array<{ partId?: string; min: [number, number, number]; max: [number, number, number] }> =
    stepPartMeta.map((m: any) => ({
      partId: m.id,
      min: m.box.min,
      max: m.box.max,
    }));

  const targetInstances = instanceGroups.map((grp: any[]) => {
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

  const pieceHexColors: string[] = [];
  const seenHex = new Set<string>();
  const addPartColors = (p: any) => {
    if (!p) return;
    const ci = resolveColorInfo(p.c) || COLORS[71];
    if (ci?.hex && !seenHex.has(ci.hex)) {
      seenHex.add(ci.hex);
      pieceHexColors.push(ci.hex);
    }
    if (Array.isArray(p.children)) {
      for (const ch of p.children) {
        if (ch && typeof ch.c === 'number' && ch.c !== 16 && ch.c !== 24) {
          const cci = resolveColorInfo(ch.c);
          if (cci?.hex && !seenHex.has(cci.hex)) {
            seenHex.add(cci.hex);
            pieceHexColors.push(cci.hex);
          }
        }
      }
    }
  };
  for (const grp of instanceGroups) {
    for (const m of grp) addPartColors(m.part);
  }
  for (const p of stepParts) addPartColors(p);
  for (const prevP of prevParts) {
    const pb = computeWorldBox(prevP);
    stepPartBoxes.push({ partId: prevP.id, min: pb.min, max: pb.max });
    for (const inst of targetInstances) {
      if (
        pb.min[0] <= inst.box.max[0] + 6 && pb.max[0] >= inst.box.min[0] - 6 &&
        pb.min[1] <= inst.box.max[1] + 6 && pb.max[1] >= inst.box.min[1] - 6 &&
        pb.min[2] <= inst.box.max[2] + 6 && pb.max[2] >= inst.box.min[2] - 6
      ) {
        addPartColors(prevP);
        break;
      }
    }
  }

  let fallbackTargetBoxes: Array<{ min: [number, number, number]; max: [number, number, number] }> | null = null;
  if (targetInstances.length === 0 && Array.isArray(sInfo.snap?.mesh?.newPartBoxes) && sInfo.snap.mesh.newPartBoxes.length > 0) {
    const nb = sInfo.snap.mesh.newPartBoxes;
    let mnX = Infinity, mnY = Infinity, mnZ = Infinity;
    let mxX = -Infinity, mxY = -Infinity, mxZ = -Infinity;
    for (const b of nb) {
      if (b.min[0] < mnX) mnX = b.min[0]; if (b.max[0] > mxX) mxX = b.max[0];
      if (b.min[1] < mnY) mnY = b.min[1]; if (b.max[1] > mxY) mxY = b.max[1];
      if (b.min[2] < mnZ) mnZ = b.min[2]; if (b.max[2] > mxZ) mxZ = b.max[2];
    }
    if (Number.isFinite(mnX)) {
      fallbackTargetBoxes = [{ min: [mnX, mnY, mnZ], max: [mxX, mxY, mxZ] }];
    }
  }

  const targets = projectInlineCalloutLeaderTargets({
    visualRect,
    calloutRect: callRect,
    snapW: sInfo.liveW || sInfo.snap?.w || visualRect.w,
    snapH: sInfo.liveH || sInfo.snap?.h || visualRect.h,
    mvp: activeMvp,
    targetInstances: targetInstances.length > 0 ? targetInstances : null,
    stepPartBoxes,
    targetBoxes: fallbackTargetBoxes,
    fallbackCount: Math.max(1, sInfo.inlineCallout.repeatCount || 1),
  });
  const paths = routeOrthogonalLeaders(callRect, targets, { preferTopApproach: true });
  const stroke = resolveCalloutLeaderColor({
    defaultColor: sInfo.theme?.text || '#111827',
    pageBgColor: toHexColor(sInfo.theme?.bgColor || '#ffffff', '#ffffff'),
    preferredArrowColor: state.arrowColor,
    fallbackArrowColor: state.arrowFallbackColor,
    pieceHexColors,
  });
  const sw = Math.max(1.4, Math.min(2.3, (sInfo.typo?.pt?.(1.5)) || 1.6));
  const ah = Math.max(8, Math.min(11.5, (sInfo.typo?.pt?.(8.4)) || 9));
  leaderHost.innerHTML = buildOrthogonalLeadersSvg(paths, Math.round(stageW), Math.round(stageH), {
    stroke,
    strokeWidth: sw,
    arrowSize: ah,
  });
}

function positionVisibleStepRotationBadges() {
  const frame: any = document.getElementById('pageFrame');
  if (!frame || getSlotInfo().size === 0) return;
  for (const [sid, sInfo] of getSlotInfo().entries()) {
    positionStepRotationBadge(sid, sInfo, frame);
    positionStepAttachmentStarburst(sid, sInfo, frame);
    positionStepCalloutLeaders(sid, sInfo, frame);
  }
}

function syncVisibleStepRotationBadges() {
  const frame: any = document.getElementById('pageFrame');
  if (!frame || getSlotInfo().size === 0) return;

  const hosts = new Map<any, any>();
  frame.querySelectorAll('[data-rot-cue-host]').forEach((el: any) => {
    const sid = el.getAttribute('data-rot-cue-host');
    if (sid) hosts.set(sid, el);
  });

  for (const [sid, sInfo] of getSlotInfo().entries()) {
    const nextCue = getEffectiveStepCue(sInfo.ch, sInfo.step);
    const cueChanged = nextCue !== sInfo.lastEffectiveCue;
    if (cueChanged) {
      sInfo.lastEffectiveCue = nextCue;
      const badgeHtml = state.showRotCues && nextCue && nextCue !== 'none'
        ? renderRotationCueBadgeHtml(nextCue, sInfo.theme, sInfo.typo, sInfo.isTightSlot, sInfo.wordless)
        : '';
      const host = hosts.get(sid);
      if (host) {
        host.innerHTML = badgeHtml;
        host.classList.toggle('inline-flex', Boolean(badgeHtml));
        host.classList.toggle('hidden', !badgeHtml);
      }
    }
    if (cueChanged || sInfo.liveMvp) {
      positionStepRotationBadge(sid, sInfo, frame);
    }
    if (sInfo.liveMvp) {
      positionStepAttachmentStarburst(sid, sInfo, frame);
      positionStepCalloutLeaders(sid, sInfo, frame);
    }
  }
}

function pickNewPartAtClientPoint(el: any, info: any, clientX: number, clientY: number) {
  const mvp = info?.liveMvp || info?.snap?.mvp;
  const snapW = info?.liveW || info?.snap?.w;
  const snapH = info?.liveH || info?.snap?.h;
  if (!el || !info || !mvp || !snapW || !snapH || !Array.isArray(info.step?.parts)) return null;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 4 || rect.height <= 4) return null;
  const imgAspect = snapW / snapH;
  const boxAspect = rect.width / rect.height;
  let drawW = rect.width, drawH = rect.height, ox = 0, oy = 0;
  if (boxAspect > imgAspect) { drawW = rect.height * imgAspect; ox = (rect.width - drawW) / 2; }
  else { drawH = rect.width / imgAspect; oy = (rect.height - drawH) / 2; }
  const ndcX = ((clientX - rect.left - ox) / drawW) * 2 - 1;
  const ndcY = 1 - ((clientY - rect.top - oy) / drawH) * 2;
  if (ndcX < -1.05 || ndcX > 1.05 || ndcY < -1.05 || ndcY > 1.05) return null;

  const ov = info.ov || {};
  const baseDefOffs = getBaseDefaultPartOffsets(info.step);
  let bestId: any = null;
  let bestScore = Infinity;

  for (const p of info.step.parts) {
    const pOv = ov.partOffsets?.[p.id] || baseDefOffs?.[p.id] || {};
    const box = computeWorldBox(p);
    const dx = (pOv.x || 0) + (ov.offX || 0);
    const dy = (pOv.y || 0) + (ov.offY || 0);
    const dz = (pOv.z || 0) + (ov.offZ || 0);

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const xs = [box.min[0] + dx, box.max[0] + dx];
    const ys = [box.min[1] + dy, box.max[1] + dy];
    const zs = [box.min[2] + dz, box.max[2] + dz];
    for (let ix = 0; ix < 2; ix++) {
      for (let iy = 0; iy < 2; iy++) {
        for (let iz = 0; iz < 2; iz++) {
          const pt = projectWorldToNdc([xs[ix], ys[iy], zs[iz]], mvp);
          if (pt[0] < minX) minX = pt[0];
          if (pt[0] > maxX) maxX = pt[0];
          if (pt[1] < minY) minY = pt[1];
          if (pt[1] > maxY) maxY = pt[1];
        }
      }
    }
    const pad = 0.045;
    const inBox = ndcX >= minX - pad && ndcX <= maxX + pad && ndcY >= minY - pad && ndcY <= maxY + pad;
    if (!inBox) continue;
    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const dist = Math.hypot(cx - ndcX, cy - ndcY);
    if (dist < bestScore) {
      bestScore = dist;
      bestId = p.id;
    }
  }
  return bestId;
}

function bindHeroCameraInteractions(page: any) {
  const frame: any = document.getElementById('pageFrame');
  const heroPickEl: any = frame?.querySelector('[data-hero-pick="true"]');
  if (heroPickEl && state.selectionKind !== 'hero') {
    heroPickEl.addEventListener('click', (e: any) => {
      e.stopPropagation();
      state.selectionKind = 'hero';
      state.mode = 'camera';
      deps.closeContextMenuOverlay?.();
      renderAll({ pageNavigationOnly: true });
    });
    return;
  }

  const liveCanvas: any = document.getElementById('liveHeroCanvas');
  const info = getCoverInfo();
  if (!liveCanvas || !info || !info.mesh) return;
  const isCover = page.kind === 'cover';
  const getHeroMeta = () => (isCover ? state.coverMeta : state.completeMeta);
  const darkBg = isDarkHexColor(toHexColor(info.theme?.bgColor || '#ffffff', '#ffffff'));
  const w = info.w || 1200;
  const h = info.h || 900;

  const photo = getStudioPhotoEngine();
  const useStudioLive = Boolean(photo && photo.isAvailable());
  const ctx2d: any = liveCanvas.getContext('2d');
  if (!ctx2d) return;
  const gpuMaxDim = useStudioLive ? (photo?.getMaxDimension() || deviceGpuBudget.maxWebGlDim) : (snapshotEngine.maxDim || deviceGpuBudget.maxWebGlDim);
  const liveSize = computeLiveOrbitRenderSize(w, h, {
    interactive: false,
    budget: deviceGpuBudget,
    gpuMaxDim,
  });
  liveCanvas.width = liveSize.width;
  liveCanvas.height = liveSize.height;

  const drawLiveHero = (curAz: any, curEl: any, interactive: any) => {
    const curMeta = getHeroMeta();
    const safeZoom = clampCoverZoom(curMeta?.zoom ?? 1.0);
    const targetSize = computeLiveOrbitRenderSize(w, h, {
      interactive,
      budget: deviceGpuBudget,
      gpuMaxDim,
    });
    if (useStudioLive && photo) {
      const rendered = photo.renderToCanvas(info.mesh, {
        azDeg: curAz,
        elDeg: curEl,
        width: targetSize.width,
        height: targetSize.height,
        zoom: safeZoom,
        keepUpright: Boolean(interactive),
        darkBackground: darkBg,
        getTextureImage: (texKey: any) => textureStore.getDecodedImage(texKey),
      });
      if (rendered) {
        ctx2d.clearRect(0, 0, liveSize.width, liveSize.height);
        ctx2d.imageSmoothingEnabled = true;
        ctx2d.imageSmoothingQuality = interactive ? 'low' : 'high';
        ctx2d.drawImage(rendered, 0, 0, rendered.width, rendered.height, 0, 0, liveSize.width, liveSize.height);
      }
    } else if (snapshotEngine.ensureContext()) {
      snapshotEngine.draw(info.mesh, targetSize.width, targetSize.height, curAz, curEl, safeZoom, 0, {
        tightFit: true,
        heroShading: true,
        lineAlpha: 0.32,
        keepUpright: Boolean(interactive),
        ...(interactive ? { outlineLineWeight: 'light', highlightLineWeight: 'light', boldLines: false } : {}),
      });
      const snapCv = snapshotEngine.canvas || snapshotCanvas;
      if (snapCv && snapCv.width > 0 && snapCv.height > 0) {
        ctx2d.clearRect(0, 0, liveSize.width, liveSize.height);
        ctx2d.imageSmoothingEnabled = true;
        ctx2d.imageSmoothingQuality = interactive ? 'low' : 'high';
        ctx2d.drawImage(snapCv, 0, 0, snapCv.width, snapCv.height, 0, 0, liveSize.width, liveSize.height);
      }
    }
  };

  const initialMeta = getHeroMeta();
  let rawAz = initialMeta.az;
  let rawEl = initialMeta.el;
  let az = initialMeta.az;
  let el = initialMeta.el;
  drawLiveHero(az, el, false);

  const activePointers = new Map<number, { x: number; y: number }>();
  let gestureMode: 'none' | 'orbit' | 'pinch' | 'pinch-drag' = 'none';
  let moved = false;
  let orbited = false;
  let pushedUndo = false;
  let startX = 0, startY = 0, lx = 0, ly = 0;
  let pinchStartDist = 1;
  let pinchStartZoom = 1;
  let dragRaf = 0;
  let wheelCommitTimer = 0;

  const scheduleDraw = (interactive: boolean) => {
    if (!dragRaf) {
      dragRaf = requestAnimationFrame(() => {
        dragRaf = 0;
        drawLiveHero(az, el, interactive);
      });
    }
  };

  liveCanvas.onpointerdown = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { liveCanvas.setPointerCapture(e.pointerId); } catch (_: any) {}
    if (activePointers.size === 1) {
      const isDesktopPinchZoom = e.pointerType === 'mouse' && isPinchModifierActive(e);
      gestureMode = isDesktopPinchZoom ? 'pinch-drag' : 'orbit';
      moved = false;
      orbited = false;
      pushedUndo = false;
      startX = lx = e.clientX;
      startY = ly = e.clientY;
      const curMeta = getHeroMeta();
      rawAz = curMeta?.az ?? az;
      rawEl = curMeta?.el ?? el;
      pinchStartZoom = clampCoverZoom(curMeta?.zoom ?? 1.0);
    } else if (activePointers.size === 2) {
      gestureMode = 'pinch';
      const pts = Array.from(activePointers.values());
      pinchStartDist = Math.max(10, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
      pinchStartZoom = clampCoverZoom(getHeroMeta()?.zoom ?? 1.0);
    }
  };

  liveCanvas.onpointermove = (e: any) => {
    if (!activePointers.has(e.pointerId)) return;
    e.stopPropagation();
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (gestureMode === 'pinch' && activePointers.size >= 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.max(10, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
      if (!pushedUndo) { pushUndo(); pushedUndo = true; }
      moved = true;
      const nextZoom = clampCoverZoom(pinchStartZoom * (dist / pinchStartDist));
      const curMeta = getHeroMeta();
      if (curMeta) curMeta.zoom = nextZoom;
      info.zoom = nextZoom;
      scheduleDraw(true);
      return;
    }

    if (gestureMode === 'pinch-drag' && activePointers.size === 1) {
      const dyTotal = e.clientY - startY;
      if (!moved && Math.hypot(e.clientX - startX, dyTotal) < 2) return;
      if (!pushedUndo) { pushUndo(); pushedUndo = true; }
      moved = true;
      const nextZoom = clampCoverZoom(pinchStartZoom * Math.exp(-dyTotal * 0.006));
      const curMeta = getHeroMeta();
      if (curMeta) curMeta.zoom = nextZoom;
      info.zoom = nextZoom;
      scheduleDraw(true);
      return;
    }

    if (gestureMode !== 'orbit' || activePointers.size !== 1) return;
    const dx = e.clientX - lx;
    const dy = e.clientY - ly;
    lx = e.clientX;
    ly = e.clientY;
    if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) < 2) return;
    if (!pushedUndo) { pushUndo(); pushedUndo = true; }
    moved = true;
    orbited = true;

    const nextOrbit = applyOrbitDragDelta(rawAz, rawEl, dx, dy, {
      azSensitivity: 0.7,
      elSensitivity: 0.5,
      minElevation: -75,
      maxElevation: 75,
      flipWorldUpOnUnderside: false,
    });
    rawAz = nextOrbit.rawAz;
    rawEl = nextOrbit.rawEl;
    az = nextOrbit.az;
    el = nextOrbit.el;
    const curMeta = getHeroMeta();
    if (curMeta) {
      curMeta.az = az;
      curMeta.el = el;
    }
    info.az = az;
    info.el = el;
    const readoutText = `${az}° / ${el}°`;
    document.querySelectorAll('.hero-cam-readout').forEach((elNode: any) => { elNode.textContent = readoutText; });
    scheduleDraw(true);
  };

  const endPointer = (e: any) => {
    if (!activePointers.has(e.pointerId)) return;
    e.stopPropagation();
    activePointers.delete(e.pointerId);
    try { liveCanvas.releasePointerCapture(e.pointerId); } catch (_: any) {}
    if (activePointers.size === 0) {
      gestureMode = 'none';
      if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; }
      if (moved) {
        if (orbited && state.cameraSnapEnabled !== false) {
          const heroDefaults = isCover ? createDefaultCoverMeta() : createDefaultCompleteMeta();
          const heroSnapTargets = resolveCanonicalHeroSnapTargets(heroDefaults.az, heroDefaults.el);
          const snapped = snapCameraAngles(rawAz, rawEl, {
            enabled: true,
            snapAzimuths: heroSnapTargets.snapAzimuths,
            topElevation: heroSnapTargets.topElevation,
            bottomElevation: heroSnapTargets.bottomElevation,
            minElevation: -65,
            maxElevation: 65,
          });
          az = snapped.az;
          el = snapped.el;
          rawAz = az;
          rawEl = el;
          const curMeta = getHeroMeta();
          if (curMeta) {
            curMeta.az = az;
            curMeta.el = el;
          }
          info.az = az;
          info.el = el;
        }
        overviewThumbCache.bumpEpoch();
        renderAll();
      }
    } else if (activePointers.size === 1) {
      const pt = Array.from(activePointers.values())[0];
      gestureMode = 'orbit';
      lx = pt.x;
      ly = pt.y;
    }
  };
  liveCanvas.onpointerup = endPointer;
  liveCanvas.onpointercancel = endPointer;

  liveCanvas.addEventListener('wheel', (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    if (!wheelCommitTimer) pushUndo();
    const curMeta = getHeroMeta();
    const curZoom = clampCoverZoom(curMeta?.zoom ?? 1.0);
    const nextZoom = clampCoverZoom(curZoom * Math.exp(-e.deltaY * 0.0016));
    if (curMeta) curMeta.zoom = nextZoom;
    info.zoom = nextZoom;
    scheduleDraw(true);
    if (wheelCommitTimer) clearTimeout(wheelCommitTimer);
    wheelCommitTimer = window.setTimeout(() => {
      wheelCommitTimer = 0;
      overviewThumbCache.bumpEpoch();
      renderAll();
    }, 180);
  }, { passive: false });
}

function bindStepPageInteractions(page: any) {
  const frame: any = document.getElementById('pageFrame');
  const isLiveStepCamera = state.selectionKind === 'step';
  const isLivePartsManipulation = state.selectionKind === 'parts' && state.selectedPartIds.size > 0;

  // 1. Notes / Image Callouts: tap to select ("Note selected"), drag directly when selected
  frame.querySelectorAll('[data-drag="step-insert"]').forEach((el: any) => {
    const sid = el.getAttribute('data-step');
    const insId = el.getAttribute('data-insert-id');
    const isSelectedNote = state.selectionKind === 'note' && state.selectedStepId === sid && state.selectedInsertId === insId;

    if (!isSelectedNote) {
      el.addEventListener('click', (e: any) => {
        e.stopPropagation();
        state.selectionKind = 'note';
        state.mode = 'step';
        state.stepSubTab = 'notes';
        state.selectedStepId = sid;
        state.selectedInsertId = insId;
        state.selectedPartIds.clear();
        deps.closeContextMenuOverlay?.();
        renderAll({ pageNavigationOnly: true });
      });
      return;
    }

    let dragging = false, sx = 0, sy = 0, origX = 0, origY = 0, moved = false, pushedUndo = false;
    el.onpointerdown = (e: any) => {
      e.preventDefault();
      e.stopPropagation();
      dragging = true; moved = false; pushedUndo = false;
      sx = e.clientX; sy = e.clientY;
      try { el.setPointerCapture(e.pointerId); } catch (_: any) {}
      const slotEl: any = el.closest('.step-slot');
      const slotRect = slotEl ? slotEl.getBoundingClientRect() : null;
      const elRect = el.getBoundingClientRect();
      const effScale = getEffectiveStageScale();
      origX = slotRect ? Math.round((elRect.left - slotRect.left) / effScale) : 12;
      origY = slotRect ? Math.round((elRect.top - slotRect.top) / effScale) : 12;
    };
    el.onpointermove = (e: any) => {
      if (!dragging) return;
      e.stopPropagation();
      const effScale = getEffectiveStageScale();
      const dx = (e.clientX - sx) / effScale, dy = (e.clientY - sy) / effScale;
      if (Math.hypot(dx, dy) > 2) moved = true;
      if (!moved) return;
      if (!pushedUndo) { pushUndo(); pushedUndo = true; }
      const nx = Math.max(0, Math.round(origX + dx));
      const ny = Math.max(0, Math.round(origY + dy));
      const ins = (state.stepInserts[sid] || []).find((x: any) => x.id === insId);
      if (ins) {
        ins.x = nx; ins.y = ny;
        el.style.right = 'auto';
        el.style.bottom = 'auto';
        el.style.left = nx + 'px';
        el.style.top = ny + 'px';
        el.style.transformOrigin = 'top left';
      }
    };
    el.onpointerup = (e: any) => {
      if (dragging && moved) {
        e.stopPropagation();
        renderContextOverlay(page);
      }
      dragging = false;
    };
    el.onpointercancel = () => { dragging = false; };
  });

  // 2. PLI Chips inside Parts Box: tap directly to select/toggle those parts
  frame.querySelectorAll('.pli-chip').forEach((btn: any) => {
    btn.addEventListener('click', (e: any) => {
      e.stopPropagation();
      const sid = btn.getAttribute('data-step');
      const ids = (btn.getAttribute('data-pli-ids') || '').split(',').filter(Boolean);
      if (!sid || ids.length === 0) return;
      if (state.selectedStepId !== sid || state.selectionKind !== 'parts') {
        state.selectedStepId = sid;
        state.selectedPartIds.clear();
      }
      const allSelected = ids.every((id: any) => state.selectedPartIds.has(id));
      ids.forEach((id: any) => allSelected ? state.selectedPartIds.delete(id) : state.selectedPartIds.add(id));
      state.selectedInsertId = null;
      deps.closeContextMenuOverlay?.();
      if (state.selectedPartIds.size > 0) {
        state.selectionKind = 'parts';
        state.mode = 'parts';
      } else {
        state.selectionKind = 'none';
        state.mode = 'pan';
      }
      renderAll({ pageNavigationOnly: true });
    });
  });

  // 3. Parts Box container (outside chips): tap to select Parts Box ("Parts Box selected")
  frame.querySelectorAll('[data-drag="pli"]').forEach((pliEl: any) => {
    pliEl.addEventListener('click', (e: any) => {
      if (e.target?.closest?.('.pli-chip')) return;
      e.stopPropagation();
      const sid = pliEl.getAttribute('data-step');
      if (!sid) return;
      state.selectedStepId = sid;
      state.selectedPartIds.clear();
      state.selectedInsertId = null;
      state.selectionKind = 'partsBox';
      state.mode = 'step';
      deps.closeContextMenuOverlay?.();
      renderAll({ pageNavigationOnly: true });
    });
  });

  // 4. Tap inside a Step slot: if a new part is tapped -> select part; otherwise -> select step
  frame.querySelectorAll('.step-slot').forEach((slotEl: any) => {
    slotEl.addEventListener('click', (e: any) => {
      const target = e.target;
      if (target?.closest?.('[data-drag="step-insert"], [data-drag="pli"], .pli-chip, #liveRotateCanvas')) return;
      const sid = slotEl.getAttribute('data-step');
      if (!sid) return;
      const pickEl = target && typeof target.closest === 'function' ? target.closest('.step-render-img') : null;
      if (pickEl) {
        const info = getSlotInfo().get(sid);
        const hitPartId = pickNewPartAtClientPoint(pickEl, info, e.clientX, e.clientY);
        if (hitPartId) {
          e.stopPropagation();
          if (state.selectedStepId !== sid || state.selectionKind !== 'parts') {
            state.selectedStepId = sid;
            state.selectedPartIds.clear();
          }
          if (state.selectedPartIds.has(hitPartId)) state.selectedPartIds.delete(hitPartId);
          else state.selectedPartIds.add(hitPartId);
          state.selectedInsertId = null;
          deps.closeContextMenuOverlay?.();
          if (state.selectedPartIds.size > 0) {
            state.selectionKind = 'parts';
            state.mode = 'parts';
          } else {
            state.selectionKind = 'none';
            state.mode = 'pan';
          }
          renderAll({ pageNavigationOnly: true });
          return;
        }
      }

      // Tapped inside step, not on a new part -> select Step for 3D camera interaction
      e.stopPropagation();
      state.selectedStepId = sid;
      state.selectedPartIds.clear();
      state.selectedInsertId = null;
      state.selectionKind = 'step';
      state.mode = 'step';
      state.stepSubTab = 'camera';
      deps.closeContextMenuOverlay?.();
      renderAll({ pageNavigationOnly: true });
    });
  });

  // 5. LIVE 3D CANVAS:
  //    - Step selected: 1-finger drag = Orbit (snaps to nearest on release), 2-finger pinch = Zoom, 2-finger drag = Pan
  //    - Parts selected: 1-finger drag = Move in camera plane, 2-finger drag/twist = Depth & Tilt (snaps to stud / 15° on release)
  if (isLiveStepCamera || isLivePartsManipulation) {
    const liveCanvas: any = document.getElementById('liveRotateCanvas');
    const info = getSlotInfo().get(state.selectedStepId);
    if (liveCanvas && info) {
      if (isLivePartsManipulation) {
        liveCanvas.classList.remove('cursor-grab', 'active:cursor-grabbing');
        liveCanvas.classList.add('cursor-move');
      }
      const w = info.snap.w || 760;
      const h = info.snap.h || 500;
      const fixedHalfH = info.opts?.fixedHalfH || 0;
      const liveDrawOpts = (info.isMfExploded || info.isMfSeq)
        ? { ...(info.opts || {}), tightFit: true }
        : (info.opts || null);
      const photo = (state.highQualityStepRender || state.stepLighting === 'studio') ? getStudioPhotoEngine() : null;
      const useStudioLive = Boolean(photo && photo.isAvailable());
      const ctx2d: any = liveCanvas.getContext('2d');
      if (!ctx2d) return;
      const gpuMaxDim = useStudioLive ? (photo?.getMaxDimension() || deviceGpuBudget.maxWebGlDim) : (snapshotEngine.maxDim || deviceGpuBudget.maxWebGlDim);
      const liveSize = computeLiveOrbitRenderSize(w, h, {
        interactive: false,
        budget: deviceGpuBudget,
        gpuMaxDim,
      });
      liveCanvas.width = liveSize.width;
      liveCanvas.height = liveSize.height;

      const curOvInit = state.overrides[info.step.id] || {};
      let rawAz = info.cam.az;
      let rawEl = info.cam.el;
      let az = info.cam.az;
      let el = info.cam.el;
      let modelScale = clampStepModelScale(curOvInit.modelScale ?? info.modelScale ?? 1.0);
      let camPanX = clampStepCameraPan(curOvInit.camPanX ?? 0);
      let camPanY = clampStepCameraPan(curOvInit.camPanY ?? 0);

      const rebuildStepMeshForPartOffsets = () => {
        const curOv = state.overrides[info.step.id] || {};
        const nextPartOffsets = getEffectivePartOffsets(info.step, curOv);
        const nextOpts = {
          ...(info.opts || {}),
          ov: curOv,
          partOffsets: nextPartOffsets,
          selectedPartIds: state.selectedPartIds,
        };
        info.opts = nextOpts;
        const lightingMode = nextOpts?.stepLighting ?? (nextOpts?.highQualityStepRender ? 'studio' : 'standard');
        const useStudioMesh = lightingMode === 'studio' && Boolean(getStudioPhotoEngine()?.isAvailable());
        const meshOpts = useStudioMesh ? { ...nextOpts, heroQuality: true, includeHeroEdges: true } : nextOpts;
        info.snap.mesh = buildMeshBuffers(info.prev, getRenderNewPartsForStep(info.step), meshOpts);
      };

      const drawLiveStep = (curAz: any, curEl: any, curScale: number, curPanX: number, curPanY: number, interactive: any) => {
        const targetSize = computeLiveOrbitRenderSize(w, h, {
          interactive,
          budget: deviceGpuBudget,
          gpuMaxDim,
        });
        const basePanX = typeof liveDrawOpts?.panX === 'number' ? liveDrawOpts.panX : 0;
        const basePanY = typeof liveDrawOpts?.panY === 'number' ? liveDrawOpts.panY : 0;
        const effPanX = basePanX + curPanX;
        const effPanY = basePanY + curPanY;

        if (useStudioLive && photo) {
          const rendered = photo.renderToCanvas(info.snap.mesh, {
            projection: 'ortho',
            azDeg: curAz,
            elDeg: curEl,
            width: targetSize.width,
            height: targetSize.height,
            zoom: curScale || 1.0,
            fixedHalfH,
            fixedCenter: liveDrawOpts?.fixedCenter,
            panX: effPanX,
            panY: effPanY,
            showFloor: false,
            keepUpright: Boolean(interactive) || Boolean(liveDrawOpts?.keepUpright),
            lineAlpha: typeof liveDrawOpts?.lineAlpha === 'number' ? liveDrawOpts.lineAlpha : 1.0,
            boldLines: interactive ? false : Boolean(liveDrawOpts?.starkBlackOutlines || liveDrawOpts?.boldLines),
            outlineLineWeight: interactive ? 'light' : (liveDrawOpts?.outlineLineWeight ?? (liveDrawOpts?.starkBlackOutlines ? 'medium' : 'light')),
            highlightLineWeight: interactive ? 'light' : (liveDrawOpts?.highlightLineWeight ?? 'medium'),
            arrowStyle: sanitizePlacementArrowStyle(liveDrawOpts?.arrowStyle, 'flat'),
            arrowOutlines: Boolean(liveDrawOpts?.arrowOutlines),
            arrowLighting: Boolean(liveDrawOpts?.arrowLighting),
            darkBackground: Boolean(liveDrawOpts?.darkBackground),
            getTextureImage: (texKey: any) => textureStore.getDecodedImage(texKey),
          });
          if (rendered) {
            const studioMvp = photo.getLastMvp();
            if (studioMvp) {
              info.liveMvp = studioMvp;
              info.liveW = liveSize.width;
              info.liveH = liveSize.height;
            }
            ctx2d.clearRect(0, 0, liveSize.width, liveSize.height);
            ctx2d.imageSmoothingEnabled = true;
            ctx2d.imageSmoothingQuality = interactive ? 'low' : 'high';
            ctx2d.drawImage(rendered, 0, 0, rendered.width, rendered.height, 0, 0, liveSize.width, liveSize.height);
          }
        } else if (snapshotEngine.ensureContext()) {
          const stepDrawOpts = {
            ...(liveDrawOpts || {}),
            panX: effPanX,
            panY: effPanY,
            ...(interactive ? { keepUpright: true } : {}),
            ...(interactive ? { outlineLineWeight: 'light', highlightLineWeight: 'light', boldLines: false } : {}),
          };
          const liveMvp = snapshotEngine.draw(
            info.snap.mesh,
            targetSize.width,
            targetSize.height,
            curAz,
            curEl,
            curScale,
            fixedHalfH,
            stepDrawOpts,
          );
          if (liveMvp) {
            info.liveMvp = liveMvp;
            info.liveW = liveSize.width;
            info.liveH = liveSize.height;
          }
          const snapCv = snapshotEngine.canvas || snapshotCanvas;
          if (snapCv && snapCv.width > 0 && snapCv.height > 0) {
            ctx2d.clearRect(0, 0, liveSize.width, liveSize.height);
            ctx2d.imageSmoothingEnabled = true;
            ctx2d.imageSmoothingQuality = interactive ? 'low' : 'high';
            ctx2d.drawImage(snapCv, 0, 0, snapCv.width, snapCv.height, 0, 0, liveSize.width, liveSize.height);
          }
        }
        const liveFrame = document.getElementById('pageFrame');
        positionStepAttachmentStarburst(info.step.id, info, liveFrame);
        positionStepCalloutLeaders(info.step.id, info, liveFrame);
      };

      drawLiveStep(az, el, modelScale, camPanX, camPanY, false);

      const activePointers = new Map<number, { x: number; y: number }>();
      let gestureMode: 'none' | 'orbit' | 'pan' | 'pinch-drag' | 'two-finger' | 'part-move' | 'part-depth' | 'part-tilt' | 'part-two-finger' = 'none';
      let moved = false;
      let orbited = false;
      let pushedUndo = false;
      let startX = 0, startY = 0, lx = 0, ly = 0;
      let pinchStartDist = 1;
      let pinchStartScale = 1;
      let lastMidX = 0, lastMidY = 0;
      let lastTwoAngle = 0;
      let dragRaf = 0;
      let wheelCommitTimer = 0;
      let partsDirty = false;
      let partDragStartOffsets = new Map<string, { x: number; y: number; z: number; tilt: number; arrow: boolean }>();
      let primaryDragStartOffset: { x: number; y: number; z: number; tilt: number; arrow: boolean } | null = null;
      let rawTwoFingerDepthLdu = 0;
      let rawTwoFingerTiltDeg = 0;

      const snapshotPartDragStarts = () => {
        partDragStartOffsets = new Map();
        primaryDragStartOffset = null;
        const curOv = state.overrides[info.step.id] || {};
        const baseDefOffs = getBaseDefaultPartOffsets(info.step);
        const po = curOv.partOffsets || {};
        for (const id of state.selectedPartIds) {
          const cur = po[id] || baseDefOffs?.[id] || { x: 0, y: 0, z: 0, tilt: 0, arrow: true };
          const copy = {
            x: cur.x || 0,
            y: cur.y || 0,
            z: cur.z || 0,
            tilt: cur.tilt || 0,
            arrow: cur.arrow !== false,
          };
          partDragStartOffsets.set(id, copy);
          if (!primaryDragStartOffset) primaryDragStartOffset = copy;
        }
        rawTwoFingerDepthLdu = 0;
        rawTwoFingerTiltDeg = 0;
      };

      const applyPartOffsetsFromStart = (dx: number, dy: number, dz: number, dTiltDeg: number) => {
        const curOv = state.overrides[info.step.id] || {};
        const po = { ...(curOv.partOffsets || {}) };
        for (const id of state.selectedPartIds) {
          const base = partDragStartOffsets.get(id) || { x: 0, y: 0, z: 0, tilt: 0, arrow: true };
          po[id] = {
            x: base.x + dx,
            y: base.y + dy,
            z: base.z + dz,
            tilt: base.tilt + dTiltDeg,
            arrow: base.arrow,
          };
        }
        const nextOv = { ...curOv, partOffsets: po };
        state.overrides[info.step.id] = nextOv;
        info.ov = nextOv;
        partsDirty = true;
      };

      const stepSnapTargets = resolveCanonicalStepSnapTargets(info.step);

      const persistStepCameraState = () => {
        const nextSide = el < 0 ? 'bottom' : 'top';
        const matchedCorner = findCanonicalCornerForAzimuth(az, stepSnapTargets.snapAzimuths);
        const nextOv: any = {
          ...(state.overrides[info.step.id] || {}),
          side: nextSide,
          az,
          el,
          modelScale,
        };
        if (Math.abs(camPanX) > 0.001) nextOv.camPanX = camPanX;
        else delete nextOv.camPanX;
        if (Math.abs(camPanY) > 0.001) nextOv.camPanY = camPanY;
        else delete nextOv.camPanY;
        if (matchedCorner) nextOv.corner = matchedCorner;
        else delete nextOv.corner;
        state.overrides[info.step.id] = nextOv;
        info.ov = nextOv;
        info.cam = getStepCamera(info.step);
        info.modelScale = modelScale;
        const readoutText = `${az}° / ${el}°`;
        document.querySelectorAll('.step-cam-readout').forEach((elNode: any) => { elNode.textContent = readoutText; });
      };

      const applyPartDelta = (dWorldX: number, dWorldY: number, dWorldZ: number, dTiltDeg: number) => {
        const curOv = state.overrides[info.step.id] || {};
        const baseDefOffs = getBaseDefaultPartOffsets(info.step);
        const po = { ...(curOv.partOffsets || {}) };
        for (const id of state.selectedPartIds) {
          const cur = po[id] || baseDefOffs?.[id] || { x: 0, y: 0, z: 0, tilt: 0, arrow: true };
          po[id] = {
            x: (cur.x || 0) + dWorldX,
            y: (cur.y || 0) + dWorldY,
            z: (cur.z || 0) + dWorldZ,
            tilt: (cur.tilt || 0) + dTiltDeg,
            arrow: cur.arrow !== false,
          };
        }
        const nextOv = { ...curOv, partOffsets: po };
        state.overrides[info.step.id] = nextOv;
        info.ov = nextOv;
        partsDirty = true;
      };

      const snapSelectedPartsOnRelease = () => {
        if (state.cameraSnapEnabled === false) return;
        const curOv = state.overrides[info.step.id] || {};
        const baseDefOffs = getBaseDefaultPartOffsets(info.step);
        const po = { ...(curOv.partOffsets || {}) };
        for (const id of state.selectedPartIds) {
          const cur = po[id] || baseDefOffs?.[id];
          if (!cur) continue;
          po[id] = {
            x: snapPartOffsetLdu(cur.x || 0, 20),
            y: snapPartOffsetLdu(cur.y || 0, 20),
            z: snapPartOffsetLdu(cur.z || 0, 20),
            tilt: snapPartTiltDeg(cur.tilt || 0, 15),
            arrow: cur.arrow !== false,
          };
        }
        const nextOv = { ...curOv, partOffsets: po };
        state.overrides[info.step.id] = nextOv;
        info.ov = nextOv;
      };

      const getLduPerCssPx = () => {
        const rect = liveCanvas.getBoundingClientRect();
        const cssH = Math.max(120, rect.height || 300);
        const radius = info.snap?.mesh?.bounds?.radius || 100;
        return (2.2 * radius) / (Math.max(0.35, modelScale) * cssH);
      };

      const scheduleDraw = (interactive: boolean) => {
        if (!dragRaf) {
          dragRaf = requestAnimationFrame(() => {
            dragRaf = 0;
            if (partsDirty) {
              partsDirty = false;
              rebuildStepMeshForPartOffsets();
            }
            drawLiveStep(az, el, modelScale, camPanX, camPanY, interactive);
            syncVisibleStepRotationBadges();
          });
        }
      };

      liveCanvas.addEventListener('contextmenu', (e: any) => {
        e.preventDefault();
        e.stopPropagation();
      });

      liveCanvas.onpointerdown = (e: any) => {
        e.preventDefault();
        e.stopPropagation();
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        try { liveCanvas.setPointerCapture(e.pointerId); } catch (_: any) {}
        if (isLivePartsManipulation) {
          if (activePointers.size === 1) {
            const isTiltDrag = e.pointerType === 'mouse' && isPinchModifierActive(e);
            const isDepthDrag = e.pointerType === 'mouse' && (e.button === 1 || e.button === 2 || isTwoFingerModifierActive(e));
            gestureMode = isTiltDrag ? 'part-tilt' : (isDepthDrag ? 'part-depth' : 'part-move');
            moved = false;
            pushedUndo = false;
            startX = lx = e.clientX;
            startY = ly = e.clientY;
            snapshotPartDragStarts();
          } else if (activePointers.size === 2) {
            gestureMode = 'part-two-finger';
            const pts = Array.from(activePointers.values());
            lastMidX = (pts[0].x + pts[1].x) * 0.5;
            lastMidY = (pts[0].y + pts[1].y) * 0.5;
            lastTwoAngle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
            snapshotPartDragStarts();
          }
          return;
        }
        if (activePointers.size === 1) {
          const isDesktopZoom = e.pointerType === 'mouse' && isPinchModifierActive(e);
          const isDesktopPan = e.pointerType === 'mouse' && (e.button === 1 || e.button === 2 || isTwoFingerModifierActive(e));
          gestureMode = isDesktopZoom ? 'pinch-drag' : (isDesktopPan ? 'pan' : 'orbit');
          moved = false;
          orbited = false;
          pushedUndo = false;
          startX = lx = e.clientX;
          startY = ly = e.clientY;
          rawAz = az;
          rawEl = el;
          pinchStartScale = modelScale;
        } else if (activePointers.size === 2) {
          gestureMode = 'two-finger';
          const pts = Array.from(activePointers.values());
          pinchStartDist = Math.max(10, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
          pinchStartScale = modelScale;
          lastMidX = (pts[0].x + pts[1].x) * 0.5;
          lastMidY = (pts[0].y + pts[1].y) * 0.5;
        }
      };

      liveCanvas.onpointermove = (e: any) => {
        if (!activePointers.has(e.pointerId)) return;
        e.stopPropagation();
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (isLivePartsManipulation) {
          const { right, up, forward } = computeCameraBasis(az, el);
          const lduPerPx = getLduPerCssPx();
          const snapEnabled = state.cameraSnapEnabled !== false;
          if (gestureMode === 'part-two-finger' && activePointers.size >= 2) {
            const pts = Array.from(activePointers.values());
            const midX = (pts[0].x + pts[1].x) * 0.5;
            const midY = (pts[0].y + pts[1].y) * 0.5;
            const dyMid = midY - lastMidY;
            const angle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
            let dAngle = angle - lastTwoAngle;
            if (dAngle > Math.PI) dAngle -= Math.PI * 2;
            if (dAngle < -Math.PI) dAngle += Math.PI * 2;
            lastMidX = midX;
            lastMidY = midY;
            lastTwoAngle = angle;
            if (!pushedUndo) { pushUndo(); pushedUndo = true; }
            moved = true;
            rawTwoFingerDepthLdu += -dyMid * lduPerPx;
            rawTwoFingerTiltDeg += (dAngle * 180) / Math.PI;
            const depthRes = computeSnappedPartDepthDelta({
              depthLdu: rawTwoFingerDepthLdu,
              forward,
              snapEnabled,
              baseOffset: primaryDragStartOffset,
            });
            const baseTilt = primaryDragStartOffset?.tilt || 0;
            const tiltDelta = snapEnabled
              ? snapPartTiltDeg(baseTilt + rawTwoFingerTiltDeg, 15) - baseTilt
              : rawTwoFingerTiltDeg;
            applyPartOffsetsFromStart(depthRes.dx, depthRes.dy, depthRes.dz, tiltDelta);
            scheduleDraw(true);
            return;
          }
          if (activePointers.size !== 1) return;
          lx = e.clientX;
          ly = e.clientY;
          if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) < 3) return;
          if (!pushedUndo) { pushUndo(); pushedUndo = true; }
          moved = true;
          if (gestureMode === 'part-tilt') {
            const rawTiltDelta = (e.clientX - startX) * 0.55;
            const baseTilt = primaryDragStartOffset?.tilt || 0;
            const tiltDelta = snapEnabled
              ? snapPartTiltDeg(baseTilt + rawTiltDelta, 15) - baseTilt
              : rawTiltDelta;
            applyPartOffsetsFromStart(0, 0, 0, tiltDelta);
          } else if (gestureMode === 'part-depth') {
            const depthRes = computeSnappedPartDepthDelta({
              depthLdu: -(e.clientY - startY) * lduPerPx,
              forward,
              snapEnabled,
              baseOffset: primaryDragStartOffset,
            });
            applyPartOffsetsFromStart(depthRes.dx, depthRes.dy, depthRes.dz, 0);
          } else {
            const dragRes = computeSnappedPartDragDelta({
              totalDx: e.clientX - startX,
              totalDy: e.clientY - startY,
              lduPerPx,
              right,
              up,
              snapEnabled,
              baseOffset: primaryDragStartOffset,
            });
            applyPartOffsetsFromStart(dragRes.dx, dragRes.dy, dragRes.dz, 0);
          }
          scheduleDraw(true);
          return;
        }

        if (gestureMode === 'two-finger' && activePointers.size >= 2) {
          const pts = Array.from(activePointers.values());
          const dist = Math.max(10, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
          const midX = (pts[0].x + pts[1].x) * 0.5;
          const midY = (pts[0].y + pts[1].y) * 0.5;
          const dxMid = midX - lastMidX;
          const dyMid = midY - lastMidY;
          lastMidX = midX;
          lastMidY = midY;
          if (!pushedUndo) { pushUndo(); pushedUndo = true; }
          moved = true;
          modelScale = clampStepModelScale(pinchStartScale * (dist / pinchStartDist));
          const rect = liveCanvas.getBoundingClientRect();
          const cssW = Math.max(80, rect.width);
          const cssH = Math.max(80, rect.height);
          camPanX = clampStepCameraPan(camPanX + (dxMid / cssW) * (2.0 / Math.max(0.4, modelScale)));
          camPanY = clampStepCameraPan(camPanY + (dyMid / cssH) * (2.0 / Math.max(0.4, modelScale)));
          persistStepCameraState();
          scheduleDraw(true);
          return;
        }

        if (activePointers.size !== 1) return;
        const dx = e.clientX - lx;
        const dy = e.clientY - ly;
        lx = e.clientX;
        ly = e.clientY;
        if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) < 3) return;
        if (!pushedUndo) { pushUndo(); pushedUndo = true; }
        moved = true;

        if (gestureMode === 'pinch-drag') {
          const dyTotal = e.clientY - startY;
          modelScale = clampStepModelScale(pinchStartScale * Math.exp(-dyTotal * 0.006));
        } else if (gestureMode === 'pan') {
          const rect = liveCanvas.getBoundingClientRect();
          const cssW = Math.max(80, rect.width);
          const cssH = Math.max(80, rect.height);
          camPanX = clampStepCameraPan(camPanX + (dx / cssW) * (2.0 / Math.max(0.4, modelScale)));
          camPanY = clampStepCameraPan(camPanY + (dy / cssH) * (2.0 / Math.max(0.4, modelScale)));
        } else {
          orbited = true;
          const nextOrbit = applyOrbitDragDelta(rawAz, rawEl, dx, dy, {
            azSensitivity: 0.7,
            elSensitivity: 0.5,
            minElevation: -75,
            maxElevation: 75,
            flipWorldUpOnUnderside: false,
          });
          rawAz = nextOrbit.rawAz;
          rawEl = nextOrbit.rawEl;
          az = nextOrbit.az;
          el = nextOrbit.el;
        }
        persistStepCameraState();
        syncVisibleStepRotationBadges();
        scheduleDraw(true);
      };

      const endPointer = (e: any) => {
        if (!activePointers.has(e.pointerId)) return;
        e.stopPropagation();
        activePointers.delete(e.pointerId);
        try { liveCanvas.releasePointerCapture(e.pointerId); } catch (_: any) {}
        if (activePointers.size === 0) {
          const wasMoved = moved;
          gestureMode = 'none';
          if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; }
          if (isLivePartsManipulation) {
            if (wasMoved) {
              snapSelectedPartsOnRelease();
              renderAll();
            } else if (e.type === 'pointerup') {
              const hitPartId = pickNewPartAtClientPoint(liveCanvas, info, e.clientX, e.clientY);
              if (hitPartId) {
                if (state.selectedPartIds.has(hitPartId)) state.selectedPartIds.delete(hitPartId);
                else state.selectedPartIds.add(hitPartId);
                if (state.selectedPartIds.size === 0) {
                  state.selectionKind = 'none';
                  state.mode = 'pan';
                }
                deps.closeContextMenuOverlay?.();
                renderAll({ pageNavigationOnly: true });
              } else {
                // Tapped inside step away from parts -> select Step camera
                state.selectedPartIds.clear();
                state.selectionKind = 'step';
                state.mode = 'step';
                state.stepSubTab = 'camera';
                deps.closeContextMenuOverlay?.();
                renderAll({ pageNavigationOnly: true });
              }
            }
            return;
          }
          if (wasMoved) {
            if (orbited && state.cameraSnapEnabled !== false) {
              const snapped = snapCameraAngles(rawAz, rawEl, {
                enabled: true,
                snapAzimuths: stepSnapTargets.snapAzimuths,
                topElevation: stepSnapTargets.topElevation,
                bottomElevation: stepSnapTargets.bottomElevation,
                minElevation: -75,
                maxElevation: 75,
              });
              az = snapped.az;
              el = snapped.el;
              rawAz = az;
              rawEl = el;
              persistStepCameraState();
            }
            renderAll();
          } else if (e.type === 'pointerup') {
            // Tapped without dragging on the active step: if user tapped a new part, select that part!
            const hitPartId = pickNewPartAtClientPoint(liveCanvas, info, e.clientX, e.clientY);
            if (hitPartId) {
              state.selectedStepId = info.step.id;
              state.selectedPartIds.clear();
              state.selectedPartIds.add(hitPartId);
              state.selectedInsertId = null;
              state.selectionKind = 'parts';
              state.mode = 'parts';
              deps.closeContextMenuOverlay?.();
              renderAll({ pageNavigationOnly: true });
            }
          }
        } else if (activePointers.size === 1) {
          const pt = Array.from(activePointers.values())[0];
          gestureMode = isLivePartsManipulation ? 'part-move' : 'orbit';
          startX = lx = pt.x;
          startY = ly = pt.y;
          if (isLivePartsManipulation) snapshotPartDragStarts();
          rawAz = az;
          rawEl = el;
        }
      };
      liveCanvas.onpointerup = endPointer;
      liveCanvas.onpointercancel = endPointer;

      liveCanvas.addEventListener('wheel', (e: any) => {
        e.preventDefault();
        e.stopPropagation();
        if (!wheelCommitTimer) pushUndo();
        if (isLivePartsManipulation) {
          const stepDeg = state.cameraSnapEnabled !== false ? 15 : 5;
          const dir = e.deltaY > 0 ? 1 : -1;
          applyPartDelta(0, 0, 0, dir * stepDeg);
          scheduleDraw(true);
          if (wheelCommitTimer) clearTimeout(wheelCommitTimer);
          wheelCommitTimer = window.setTimeout(() => {
            wheelCommitTimer = 0;
            snapSelectedPartsOnRelease();
            renderAll();
          }, 180);
          return;
        }
        modelScale = clampStepModelScale(modelScale * Math.exp(-e.deltaY * 0.0016));
        persistStepCameraState();
        scheduleDraw(true);
        if (wheelCommitTimer) clearTimeout(wheelCommitTimer);
        wheelCommitTimer = window.setTimeout(() => {
          wheelCommitTimer = 0;
          renderAll();
        }, 180);
      }, { passive: false });
    }
  }
}

// =========================================================================
  return {
    positionVisibleStepRotationBadges,
    bindHeroCameraInteractions,
    bindStepPageInteractions,
  };
}
