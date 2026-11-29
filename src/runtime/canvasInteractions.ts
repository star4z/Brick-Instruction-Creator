/* eslint-disable */
// Brick Instruction Works — Interactive WebGL Manual Studio Runtime
// Compiled & bundled locally by Vite for GitHub Pages and Neocities deployment.

import { textureStore } from '../engine/textureStore';
import { computeAttachmentStarburstPlacement } from '../engine/calloutCraft';
import { findMatchingCameraPreset } from '../engine/stepToolbar';
import { computeLiveOrbitRenderSize } from '../engine/stepRenderResolution';
import { isDarkHexColor, sanitizePlacementArrowStyle, toHexColor } from '../themes/customThemes';
import { clampCoverElevation, clampCoverZoom } from '../cover/coverLayout';
import { getRotationCueDisplay } from '../engine/wordlessMode';
import { computeRotationBadgeMetrics, computeRotationBadgePlacement } from '../engine/rotationBadgeLayout';
import { projectWorldToNdc } from './math3d';


export interface CanvasInteractionsDeps {
  computeWorldBox: (part: any) => any;
  getCurrentCoverHeroInfo: () => any;
  getCurrentSlotRenderInfo: () => any;
  deviceGpuBudget: any;
  getBaseDefaultPartOffsets: (...args: any[]) => any;
  getEffectiveStageScale: () => number;
  getEffectiveStepCue: (...args: any[]) => any;
  getStepCamera: (...args: any[]) => any;
  getStudioPhotoEngine: () => any;
  overviewThumbCache: any;
  pushUndo: (...args: any[]) => void;
  renderAll: (...args: any[]) => void;
  renderContextOverlay: (...args: any[]) => void;
  renderRotationCueBadgeHtml: (...args: any[]) => any;
  showToast: (msg: string) => void;
  snapshotCanvas: HTMLCanvasElement;
  snapshotEngine: any;
  state: any;
}

export function createCanvasInteractions(deps: CanvasInteractionsDeps) {
  const {
    computeWorldBox,
    deviceGpuBudget,
    getBaseDefaultPartOffsets,
    getEffectiveStageScale,
    getEffectiveStepCue,
    getStepCamera,
    getStudioPhotoEngine,
    overviewThumbCache,
    pushUndo,
    renderAll,
    renderContextOverlay,
    renderRotationCueBadgeHtml,
    showToast,
    snapshotCanvas,
    snapshotEngine,
    state,
  } = deps;
  const getCoverInfo = () => deps.getCurrentCoverHeroInfo();
  const getSlotInfo = () => deps.getCurrentSlotRenderInfo();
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

function positionVisibleStepRotationBadges() {
  const frame: any = document.getElementById('pageFrame');
  if (!frame || getSlotInfo().size === 0) return;
  for (const [sid, sInfo] of getSlotInfo().entries()) {
    positionStepRotationBadge(sid, sInfo, frame);
    positionStepAttachmentStarburst(sid, sInfo, frame);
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
    }
  }
}

function bindHeroCameraInteractions(page: any) {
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
  let az = initialMeta.az;
  let el = initialMeta.el;
  drawLiveHero(az, el, false);

  let dragging = false, moved = false, pushedUndo = false, startX = 0, startY = 0, lx = 0, ly = 0;
  let activePointerId: any = null;
  let dragRaf = 0;
  liveCanvas.onpointerdown = (e: any) => {
    if (activePointerId !== null && activePointerId !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    dragging = true;
    activePointerId = e.pointerId;
    moved = false;
    pushedUndo = false;
    startX = lx = e.clientX;
    startY = ly = e.clientY;
    try { liveCanvas.setPointerCapture(e.pointerId); } catch (_: any) {}
  };
  liveCanvas.onpointermove = (e: any) => {
    if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
    e.stopPropagation();
    const dx = e.clientX - lx;
    const dy = e.clientY - ly;
    lx = e.clientX;
    ly = e.clientY;
    if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) < 2) return;
    if (!pushedUndo) {
      pushUndo();
      pushedUndo = true;
    }
    if (!moved) {
      document.getElementById('contextOverlay')?.classList.add('is-orbit-dragging');
    }
    moved = true;
    const isBotDrag = el < 0;
    az = (((az + (isBotDrag ? dx : -dx) * 0.7) % 360) + 360) % 360;
    el = isBotDrag
      ? clampCoverElevation(Math.min(-2, el - dy * 0.5))
      : clampCoverElevation(Math.max(2, el + dy * 0.5));
    const roundedAz = ((Math.round(az) % 360) + 360) % 360;
    const roundedEl = Math.round(el);
    const curMeta = getHeroMeta();
    if (curMeta) {
      curMeta.az = roundedAz;
      curMeta.el = roundedEl;
    }
    info.az = roundedAz;
    info.el = roundedEl;
    const readoutText = `${roundedAz}° / ${roundedEl}°`;
    document.querySelectorAll('.hero-cam-readout').forEach((elNode: any) => { elNode.textContent = readoutText; });
    const isBottom = roundedEl < 0;
    const topBtn: any = document.getElementById('heroCamTop');
    const botBtn: any = document.getElementById('heroCamBot');
    if (topBtn && botBtn) {
      topBtn.className = `px-1.5 sm:px-2 py-1 rounded inline-flex items-center gap-1 transition-colors cursor-pointer ${!isBottom ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)]'}`;
      botBtn.className = `px-1.5 sm:px-2 py-1 rounded inline-flex items-center gap-1 transition-colors cursor-pointer ${isBottom ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'hover:bg-[var(--surface-hover)]'}`;
    }
    if (!dragRaf) {
      dragRaf = requestAnimationFrame(() => {
        dragRaf = 0;
        drawLiveHero(az, el, true);
      });
    }
  };
  const endOrbit = (e: any) => {
    if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
    e.stopPropagation();
    dragging = false;
    activePointerId = null;
    try { liveCanvas.releasePointerCapture(e.pointerId); } catch (_: any) {}
    document.getElementById('contextOverlay')?.classList.remove('is-orbit-dragging');
    if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; }
    if (moved) {
      overviewThumbCache.bumpEpoch();
      renderAll();
    }
  };
  liveCanvas.onpointerup = endOrbit;
  liveCanvas.onpointercancel = endOrbit;
}

function bindStepPageInteractions(page: any) {
  const frame: any = document.getElementById('pageFrame');
  const isPartsMode = state.mode === 'parts';
  const isLiveStepCamera = state.mode === 'step' && state.stepSubTab === 'camera';
  const isStepNotesMode = state.mode === 'step' && state.stepSubTab === 'notes';

  // Tap a step slot to make it active (and pick 3D parts when tapping .step-render-img in Parts Mode)
  frame.querySelectorAll('.step-slot').forEach((slotEl: any) => {
    slotEl.addEventListener('click', (e: any) => {
      const target = e.target;
      const pickEl = target && typeof target.closest === 'function' ? target.closest('.step-render-img') : null;
      if (isPartsMode && pickEl) {
        e.stopPropagation();
        const sid = pickEl.getAttribute('data-pick-step');
        const info = getSlotInfo().get(sid);
        if (!info || !info.snap?.mvp) return;
        const rect = pickEl.getBoundingClientRect();
        // Account for object-contain letterboxing inside the element
        const imgAspect = info.snap.w / info.snap.h;
        const boxAspect = rect.width / rect.height;
        let drawW = rect.width, drawH = rect.height, ox = 0, oy = 0;
        if (boxAspect > imgAspect) { drawW = rect.height * imgAspect; ox = (rect.width - drawW) / 2; }
        else { drawH = rect.width / imgAspect; oy = (rect.height - drawH) / 2; }
        const ndcX = ((e.clientX - rect.left - ox) / drawW) * 2 - 1;
        const ndcY = 1 - ((e.clientY - rect.top - oy) / drawH) * 2;

        // Pick closest new part in this step whose projected 3D box contains (or is nearest to) tap
        let bestId: any = null, bestScore = 0.28;
        const ov = info.ov || {};
        for (const p of info.step.parts) {
          const baseDefOffs = getBaseDefaultPartOffsets(info.step);
          const pOv = ov.partOffsets?.[p.id] || baseDefOffs?.[p.id] || {};
          const box = computeWorldBox(p);
          const dx = (pOv.x || 0) + (ov.offX || 0), dy = (pOv.y || 0) + (ov.offY || 0), dz = (pOv.z || 0) + (ov.offZ || 0);
          const c = projectWorldToNdc([box.center[0]+dx, box.center[1]+dy, box.center[2]+dz], info.snap.mvp);
          const dist = Math.hypot(c[0] - ndcX, c[1] - ndcY);
          if (dist < bestScore) { bestScore = dist; bestId = p.id; }
        }
        if (bestId) {
          if (state.selectedStepId !== sid) { state.selectedStepId = sid; state.selectedPartIds.clear(); }
          if (state.selectedPartIds.has(bestId)) state.selectedPartIds.delete(bestId);
          else state.selectedPartIds.add(bestId);
          renderAll({ pageNavigationOnly: true });
        } else {
          showToast('Tap a highlighted part or a part in the Parts Box.');
        }
        return;
      }
      const sid = slotEl.getAttribute('data-step');
      if (state.selectedStepId !== sid) {
        state.selectedStepId = sid;
        state.selectedPartIds.clear();
        renderAll({ pageNavigationOnly: true });
      }
    });
  });

  // PARTS MODE: Tap PLI chip to select/toggle those exact parts
  frame.querySelectorAll('.pli-chip').forEach((btn: any) => {
    btn.addEventListener('click', (e: any) => {
      if (!isPartsMode) return;
      e.stopPropagation();
      const sid = btn.getAttribute('data-step');
      const ids = btn.getAttribute('data-pli-ids').split(',').filter(Boolean);
      if (state.selectedStepId !== sid) { state.selectedStepId = sid; state.selectedPartIds.clear(); }
      const allSelected = ids.every((id: any) => state.selectedPartIds.has(id));
      ids.forEach((id: any) => allSelected ? state.selectedPartIds.delete(id) : state.selectedPartIds.add(id));
      renderAll({ pageNavigationOnly: true });
    });
  });

  // STEP -> CAMERA MODE: Reuse shared GPU-cached engine with capped 2D live canvas (0 duplicate WebGL contexts/VBOs!)
  if (isLiveStepCamera) {
    const liveCanvas: any = document.getElementById('liveRotateCanvas');
    const info = getSlotInfo().get(state.selectedStepId);
    if (liveCanvas && info) {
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

      const drawLiveStep = (curAz: any, curEl: any, interactive: any) => {
        const targetSize = computeLiveOrbitRenderSize(w, h, {
          interactive,
          budget: deviceGpuBudget,
          gpuMaxDim,
        });
        if (useStudioLive && photo) {
          const rendered = photo.renderToCanvas(info.snap.mesh, {
            projection: 'ortho',
            azDeg: curAz,
            elDeg: curEl,
            width: targetSize.width,
            height: targetSize.height,
            zoom: info.modelScale || 1.0,
            fixedHalfH,
            fixedCenter: liveDrawOpts?.fixedCenter,
            panX: liveDrawOpts?.panX || 0,
            panY: liveDrawOpts?.panY || 0,
            showFloor: false,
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
          const stepDrawOpts = interactive
            ? { ...(liveDrawOpts || {}), outlineLineWeight: 'light', highlightLineWeight: 'light', boldLines: false }
            : liveDrawOpts;
          const liveMvp = snapshotEngine.draw(
            info.snap.mesh,
            targetSize.width,
            targetSize.height,
            curAz,
            curEl,
            info.modelScale,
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
        positionStepAttachmentStarburst(info.step.id, info, document.getElementById('pageFrame'));
      };

      let az = info.cam.az, el = info.cam.el;
      drawLiveStep(az, el, false);

      let dragging = false, moved = false, pushedUndo = false, startX = 0, startY = 0, lx = 0, ly = 0;
      let activePointerId: any = null;
      let dragRaf = 0;
      liveCanvas.onpointerdown = (e: any) => {
        if (activePointerId !== null && activePointerId !== e.pointerId) return;
        e.preventDefault();
        e.stopPropagation();
        dragging = true;
        activePointerId = e.pointerId;
        moved = false;
        pushedUndo = false;
        startX = lx = e.clientX;
        startY = ly = e.clientY;
        try { liveCanvas.setPointerCapture(e.pointerId); } catch (_: any) {}
      };
      liveCanvas.onpointermove = (e: any) => {
        if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
        e.stopPropagation();
        const dx = e.clientX - lx;
        const dy = e.clientY - ly;
        lx = e.clientX;
        ly = e.clientY;
        if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) < 2) return;
        if (!pushedUndo) {
          pushUndo();
          pushedUndo = true;
        }
        if (!moved) {
          document.getElementById('contextOverlay')?.classList.add('is-orbit-dragging');
        }
        moved = true;
        const isBotDrag = el < 0;
        az = (((az + (isBotDrag ? dx : -dx) * 0.7) % 360) + 360) % 360;
        el = isBotDrag
          ? Math.max(-75, Math.min(-2, el - dy * 0.5))
          : Math.max(2, Math.min(75, el + dy * 0.5));
        const nextSide = el < 0 ? 'bottom' : 'top';
        const matchedPreset = findMatchingCameraPreset(az);
        const roundedAz = ((Math.round(az) % 360) + 360) % 360;
        const roundedEl = Math.round(el);
        const nextOv = {
          ...(state.overrides[info.step.id] || {}),
          side: nextSide,
          az: roundedAz,
          el: roundedEl,
        };
        if (matchedPreset) nextOv.corner = matchedPreset.id;
        else delete nextOv.corner;
        state.overrides[info.step.id] = nextOv;
        info.cam = getStepCamera(info.step);
        const readoutText = `${roundedAz}° / ${roundedEl}°`;
        document.querySelectorAll('.step-cam-readout').forEach((elNode: any) => { elNode.textContent = readoutText; });
        syncVisibleStepRotationBadges();
        if (!dragRaf) {
          dragRaf = requestAnimationFrame(() => {
            dragRaf = 0;
            drawLiveStep(az, el, true);
            syncVisibleStepRotationBadges();
          });
        }
      };
      const endOrbit = (e: any) => {
        if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
        e.stopPropagation();
        dragging = false;
        activePointerId = null;
        try { liveCanvas.releasePointerCapture(e.pointerId); } catch (_: any) {}
        document.getElementById('contextOverlay')?.classList.remove('is-orbit-dragging');
        if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; }
        if (moved) {
          renderAll();
        }
      };
      liveCanvas.onpointerup = endOrbit;
      liveCanvas.onpointercancel = endOrbit;
    }
  }

  // STEP -> NOTES MODE: Allow dragging step-bound custom callouts directly inside their step slot
  if (isStepNotesMode) {
    frame.querySelectorAll('[data-drag="step-insert"]').forEach((el: any) => {
      let dragging = false, sx = 0, sy = 0, origX = 0, origY = 0, moved = false, pushedUndo = false;
      const sid = el.getAttribute('data-step');
      const insId = el.getAttribute('data-insert-id');
      el.onpointerdown = (e: any) => {
        e.preventDefault();
        e.stopPropagation();
        dragging = true; moved = false; pushedUndo = false;
        sx = e.clientX; sy = e.clientY;
        el.setPointerCapture(e.pointerId);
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
        if (!pushedUndo) {
          pushUndo();
          pushedUndo = true;
        }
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
    });
  }
}

// =========================================================================
  return {
    positionVisibleStepRotationBadges,
    bindHeroCameraInteractions,
    bindStepPageInteractions,
  };
}
