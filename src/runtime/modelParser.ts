/* eslint-disable */
// Brick Instruction Works — Interactive WebGL Manual Studio Runtime
// Compiled & bundled locally by Vite for GitHub Pages and Neocities deployment.

import {
  classifySubdivisionPartFlags,
  deriveCompiledPartStudHints,
  planFreestandingScenePlacements,
} from '../engine/subdivisionAnalyzer';
import {
  detectInlineSubassemblies,
} from '../engine/inlineSubassemblies';
import { collectReferencedTexmapNames, normalizeTextureName, textureStore } from '../engine/textureStore';
import {
  convertStudioDatLinesToLDraw,
  mapBrickLinkColorToLDraw,
} from '../data/bricklinkColors';
import { extractCleanDatTitle, extractMovedToTarget, hasMpdGeometryOrPartLines, isLDrawPartSubfile, normalizeMpdSubfileKey, parseLDrawColorToken } from '../engine/ldrLibrary';
import {
  classifyDetachedPart,
  computeGroundPlaneY,
} from '../engine/floatingCheck';
import { MINIFIG_BUILD_CAMERA, classifyMinifigGroupKind, classifyMinifigLeafRole, extractMinifigureGroups, normalizeMinifigureForBuild } from '../engine/minifigPose';
import {
  applyMinifigPlacementToChapters,
  assignMinifigsToHostSections,
  findDirectVerticalSupportIndices,
} from '../engine/minifigPlacement';
import {
  DEFAULT_STUDIO_CAMERA,
  chooseMinifigPlacementCamera,
  computeStudioRotationCue,
} from '../engine/minifigCamera';
import {
  chooseStickyStepCamera,
  compareFrontierCandidates,
  computeBoundsFromBoxes,
  computeEvenRunTarget,
  computePrincipalAxes2D,
  computeTallPartDeferredLayerY,
  createGroundedPrereqChecker,
  expandBoundsWithBox,
  findCameraOccludedBackSideParts,
  findComponentBridgingCandidates,
  findCoPlanarFloorFoundation,
  findOverhangSupportPartners,
  hasAvoidableOverhang,
  isCandidateConnectedForStep,
  mergeSinglePartFirstStep,
  normalizeStepGenMethod,
  normalizeStepGenPacing,
  selectDynamicStepIndices,
  wouldIntroduceAmbiguousCounterpart,
  shouldInlineSimpleSubmodel,
} from '../engine/dynamicStepSizer';
import { enforceStepPartConstraints, partsConflictInStep } from '../engine/stepConstraints';
import { computeCameraProximityStepOrder, computeLayoutAlignedCanonicalAzimuth, optimizeStudioStepCameraSequence, partitionMixedVisibilityStepParts, planPostViterbiSmallStepMerges } from '../engine/stepCamera';
import { computeAutoPlacementOffsetsForSequence, computeSubassemblyAttachmentOffsets } from '../engine/placementArrows';
import {
  buildPhysicalVerticalPrereqMap,
  classifySidewaysCapability,
  countTrueMechanicalMates,
  createHorizontalFastenerGuards,
  createSweptInsertionGuards,
  createVerticalRodHostGuards,
  createVerticalSandwichGuards,
  minSubBoxGap,
  partsPhysicallyTouch,
  transformLocalBox6ToWorld,
  transformLocalConnectorsToWorld,
} from '../engine/partContact';
import { edgeMateKey, findUnstableFrontierParts } from '../engine/structuralStability';
import { detectGeometricFeatureCommunities } from '../engine/featureCommunities';
import {
  analyzeUndersideAssembly,
  buildInvertedVerticalPrereqMap,
  collectCapInnerAttachments,
  detectHangingSubassembly,
  expandTechnicAttachingPartners,
  isHangingFromPlaced,
  isLooseHoleBearing,
  isStrictDeckUndersidePart,
  planTwoSidedMechanismSteps,
} from '../engine/undersideAssembly';
import {
  analyzeTiltedHingedAssemblies,
  computeHingeSideProfileCamera,
  isHingeBasePart,
  isHingeLeafPart,
} from '../engine/hingedAssembly';
import {
  detectArticulatedClipSubassembly,
} from '../engine/articulatedSubassembly';
import { analyzeSnotAppendages } from '../engine/snotAppendage';
import { buildSmartAutoPageContext } from '../engine/pageLayout';
import { COLORS, isBrickLinkTorsoAssemblyId, normId, resolveColorInfo } from './catalog';
import { R_ID, hexToRgb255, m3v, mat3Mul, xformNorm, xformPt } from './math3d';


function serializeInlineBuildSteps(steps: readonly any[] | null | undefined) {
  if (!Array.isArray(steps) || steps.length < 2) return undefined;
  return steps.map((s: any, idx: number) => ({
    num: idx + 1,
    parts: Array.isArray(s?.parts) ? s.parts : [],
    ...(typeof s?.az === 'number' ? { az: s.az } : {}),
    ...(typeof s?.el === 'number' ? { el: s.el } : {}),
    ...(s?.side ? { side: s.side } : {}),
  }));
}

export interface ModelParserDeps {
  clearMinifigDiagramCaches: () => void;
  compileEmbeddedDat: (partId: string) => any;
  compositePartDefs: Map<string, any>;
  computePageFrameDimensions: () => any;
  embeddedDatCompiled: Map<string, any>;
  embeddedDatRaw: Map<string, any>;
  embeddedDatTitles: Map<string, string>;
  movedToAliases: Map<string, string>;
  overviewThumbCache: any;
  pliThumbCache: Map<string, any>;
  resolvePart: (partId: string) => any;
  state: any;
  submodelThumbCache: Map<string, any>;
  userLibRaw: Map<string, any>;
}

export function createModelParser(deps: ModelParserDeps) {
  const {
    clearMinifigDiagramCaches,
    compileEmbeddedDat,
    compositePartDefs,
    computePageFrameDimensions,
    embeddedDatCompiled,
    embeddedDatRaw,
    embeddedDatTitles,
    movedToAliases,
    overviewThumbCache,
    pliThumbCache,
    resolvePart,
    userLibRaw,
  } = deps;

// 3. STUDIO .io PARSER WITH PRE-ASSEMBLED MINIFIGURE FUSION + ZERO-FLOATING STEP GENERATOR
// =========================================================================
function splitMpd(src: any, fallbackName: any) {
  const map = new Map<any, any>();
  const lines = src.replace(/^\uFEFF/, '').split(/\r?\n/);
  let name = fallbackName, buf: any[] = [], sawFile = false;
  let dataName: any = null, dataChunks: any[] = [];
  const flushFile = () => { if (buf.length > 0 && name) map.set(normalizeMpdSubfileKey(name), { name, lines: buf }); };
  const flushData = () => {
    if (dataName && dataChunks.length > 0) {
      textureStore.registerBase64Texture(dataChunks.join(''), { name: dataName, source: 'embedded' });
    }
    dataName = null;
    dataChunks = [];
  };
  for (const raw of lines) {
    const l = raw.trim(); if (!l) continue;
    const mFile = l.match(/^0\s+FILE\s+(.+)$/i);
    if (mFile) {
      flushData();
      // Ignore comment-only preambles before the first `0 FILE` so the first real subfile becomes root
      if (sawFile || (buf.length > 0 && hasMpdGeometryOrPartLines(buf))) flushFile();
      sawFile = true;
      name = mFile[1].trim();
      buf = [];
      continue;
    }
    const mData = l.match(/^0\s+!DATA\s+(.+)$/i);
    if (mData) {
      flushData();
      if (sawFile || (buf.length > 0 && hasMpdGeometryOrPartLines(buf))) flushFile();
      sawFile = true;
      name = null;
      buf = [];
      dataName = mData[1].trim();
      dataChunks = [];
      continue;
    }
    if (/^0\s+NOFILE\b/i.test(l)) { flushData(); flushFile(); name = null; buf = []; continue; }
    if (dataName) {
      const mChunk = l.match(/^0\s+!:\s*(.+)$/);
      if (mChunk) dataChunks.push(mChunk[1].trim());
      continue;
    }
    if (!name) name = fallbackName;
    buf.push(l);
  }
  flushData();
  flushFile();
  return map;
}

function registerEmbeddedDatEntry(sf: any, source: 'embedded' | 'library' = 'embedded') {
  const nk = normId(sf.name);
  const movedTarget = extractMovedToTarget(sf.lines);
  if (movedTarget && movedTarget !== nk) movedToAliases.set(nk, movedTarget);
  const cleanTitle = extractCleanDatTitle(sf.lines);
  const title = cleanTitle || cleanSubName(sf.name);
  embeddedDatRaw.set(nk, sf.lines);
  if (cleanTitle || !movedTarget) embeddedDatTitles.set(nk, title);
  textureStore.scanDatLinesForTextures(sf.lines, source);
  // Also alias BrickLink Studio `0 BL_Item_No <id>` so model.ldr refs like `3626pb3988` resolve directly to `bl_3626pb3988`
  for (let i = 0; i < Math.min(sf.lines.length, 16); i++) {
    const mBl = sf.lines[i].match(/^0\s+BL_Item_No\s+(\S+)/i);
    if (mBl && mBl[1] && mBl[1] !== '-1') {
      const alias = normId(mBl[1]);
      if (alias && alias !== nk && !embeddedDatRaw.has(alias)) {
        embeddedDatRaw.set(alias, sf.lines);
        if (cleanTitle || !movedTarget) embeddedDatTitles.set(alias, title);
      }
      break;
    }
  }
}

function cleanSubName(raw: any) {
  return String(raw || 'Main Build').replace(/\.(ldr|mpd|io)$/i,'').replace(/\s+copy(\s*\d+)?$/i,'').trim() || 'Main Build';
}

function isAssemblySubfile(sf: any) {
  if (!sf) return false;
  if (sf.lines.some((l: any) => /^0\s+IsAssembly\s+True/i.test(l))) return true;
  if (sf.lines.some((l: any) => /^0\s+FlexibleBrick:/i.test(l))) return true;
  const nk = normId(sf.name);
  if (/^(bl_)?(973|76382|3815|970|970c|3815c)[a-z0-9_]*c\d+/i.test(nk)) return true;
  return false;
}

function getSubfileTitle(sf: any) {
  return extractCleanDatTitle(sf.lines) || cleanSubName(sf.name);
}

async function readZipEntryBytes(bytes: any, view: any, entry: any) {
  if (entry.flags & 1) throw new Error('This .io file uses legacy Studio encryption. Re-save in Studio 2.x or export as .ldr.');
  const lOff = entry.localOffset;
  const dataStart = lOff + 30 + view.getUint16(lOff + 26, true) + view.getUint16(lOff + 28, true);
  const compBytes = bytes.subarray(dataStart, dataStart + entry.compSize);
  if (entry.method === 0) return compBytes;
  if (entry.method === 8) {
    const stream = new Blob([compBytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  throw new Error(`Unsupported ZIP method (${entry.method}).`);
}

async function readZipEntryText(bytes: any, view: any, entry: any) {
  const u8 = await readZipEntryBytes(bytes, view, entry);
  return new TextDecoder().decode(u8);
}

function bytesToBase64(u8: any) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < u8.length; i += chunk) {
    bin += String.fromCharCode.apply(null, u8.subarray(i, i + chunk));
  }
  return btoa(bin);
}

async function extractIoArchive(arrayBuffer: any, opts: { skipAssets?: boolean } = {}) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Not a valid BrickLink Studio (.io) archive.');
  const cdCount = view.getUint16(eocd + 10, true);
  let ptr = view.getUint32(eocd + 16, true);
  const entries: any[] = [];
  for (let i = 0; i < cdCount; i++) {
    if (view.getUint32(ptr, true) !== 0x02014b50) break;
    const flags = view.getUint16(ptr + 8, true);
    const method = view.getUint16(ptr + 10, true);
    const compSize = view.getUint32(ptr + 20, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localOffset = view.getUint32(ptr + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
    entries.push({ name, flags, method, compSize, localOffset });
    ptr += 46 + nameLen + extraLen + commentLen;
  }

  const pick = (target: any) => entries.find((e: any) => e.name.toLowerCase().split('/').pop() === target);
  const m1Entry = pick('model.ldr') || pick('modelv2.ldr') || entries.find((e: any) => /\.(ldr|mpd)$/i.test(e.name));
  const m2Entry = pick('model2.ldr');
  if (!m1Entry && !m2Entry) throw new Error('Could not find model.ldr inside this .io file.');

  if (opts?.skipAssets) {
    const [m1Text, m2Text] = await Promise.all([
      m1Entry ? readZipEntryText(bytes, view, m1Entry) : Promise.resolve(''),
      m2Entry ? readZipEntryText(bytes, view, m2Entry) : Promise.resolve(''),
    ]);
    return { m1Text, m2Text };
  }

  const [m1Text, m2Text] = await Promise.all([
    m1Entry ? readZipEntryText(bytes, view, m1Entry) : Promise.resolve(''),
    m2Entry ? readZipEntryText(bytes, view, m2Entry) : Promise.resolve(''),
  ]);

  // Only decompress zip-level images actually referenced by LDraw `!TEXMAP` directives.
  // Studio `.io` archives often embed multi-megabyte `model.ins` instruction-maker page
  // photos under `ImageResource/*.png` that are never used as 3D part decals.
  const referencedTexNames = collectReferencedTexmapNames([m1Text, m2Text]);
  const texEntries = referencedTexNames.size > 0
    ? entries.filter((ent: any) => {
        if (ent.flags & 1) return false;
        const norm = normalizeTextureName(ent.name);
        const baseName = norm.split('/').pop() || '';
        if (!/\.(png|jpg|jpeg|webp)$/i.test(baseName) || baseName === 'thumbnail.png') return false;
        return referencedTexNames.has(norm) || referencedTexNames.has(baseName);
      })
    : [];

  const decodedTexList = texEntries.length > 0
    ? await Promise.all(
        texEntries.map(async (ent: any) => {
          try {
            const u8 = await readZipEntryBytes(bytes, view, ent);
            return u8.length > 24 ? { name: ent.name, b64: bytesToBase64(u8) } : null;
          } catch (_) {
            return null;
          }
        }),
      )
    : [];

  embeddedDatRaw.clear(); embeddedDatTitles.clear(); embeddedDatCompiled.clear(); compositePartDefs.clear(); pliThumbCache.clear(); deps.submodelThumbCache.clear(); clearMinifigDiagramCaches(); overviewThumbCache.bumpEpoch();
  textureStore.clearEmbedded();

  for (const item of decodedTexList) {
    if (!item) continue;
    textureStore.registerBase64Texture(item.b64, { name: item.name, source: 'embedded' });
  }

  if (m2Text) {
    const m2Map = splitMpd(m2Text, 'model2.ldr');
    for (const sf of m2Map.values()) {
      const isPart = sf.name.toLowerCase().endsWith('.dat') || sf.lines.some((l: any) => /^0\s+IsSubModel\s+False/i.test(l));
      if (isPart) {
        registerEmbeddedDatEntry({ ...sf, lines: convertStudioDatLinesToLDraw(sf.lines) }, 'embedded');
      }
    }
  }
  // Start decoding embedded decals in the background immediately so decoding overlaps with
  // model parsing and library loading instead of blocking extraction sequentially.
  void textureStore.predecodeEmbedded();
  return { m1Text, m2Text };
}

function flattenMpd(source: any, fileName: any, useIsSubModelFlag = false) {
  const subfiles = splitMpd(source, fileName);
  const root = subfiles.values().next().value;
  if (!root) return { parts: [], hasSteps: false, submodelCount: 0 };
  const parts: any[] = [];
  let hasSteps = false, submodelCount = 0, seq = 0, asmSeq = 0, subInstSeq = 0;

  const visit = (sf: any, px: any, py: any, pz: any, pm: any, parentCol: any, topSub: any, depth: any, assemblyTag: any, subChain: any) => {
    if (!sf || depth > 18) return;
    let stepIdx = 0;
    for (const line of sf.lines) {
      if (/^0\s+STEP\b/i.test(line)) { stepIdx++; hasSteps = true; continue; }
      if (!line.startsWith('1 ') && !line.startsWith('11 ')) continue;
      const t = line.split(/\s+/);
      if (t.length < 15) continue;
      const c = parseLDrawColorToken(t[1], parentCol);
      const lx=+t[2], ly=+t[3], lz=+t[4];
      const lm=[+t[5],+t[6],+t[7], +t[8],+t[9],+t[10], +t[11],+t[12],+t[13]];
      if ([lx,ly,lz,...lm].some((n: any) => !isFinite(n))) continue;
      const r = m3v(pm, lx, ly, lz);
      const wx = px+r[0], wy = py+r[1], wz = pz+r[2];
      const wm = mat3Mul(pm, lm);
      const ref = t.slice(14).join(' ').trim();
      const child = subfiles.get(normalizeMpdSubfileKey(ref));

      // Detect pre-assembled LEGO assemblies (Minifig Torso+Arms+Hands, Hips+Legs) -> tag all children with same assemblyTag!
      const childIsAsm = !assemblyTag && child && isAssemblySubfile(child);
      const childLooksLikePart = child && isLDrawPartSubfile(child.name, child.lines);
      const isChildSub = useIsSubModelFlag
        ? (child && child.lines.some((l: any) => /^0\s+IsSubModel\s+True/i.test(l)))
        : (child && (childIsAsm || !childLooksLikePart));

      if (isChildSub && child !== sf) {
        if (depth === 0 && !childIsAsm) submodelCount++;
        const nextAsm = childIsAsm
          ? { id: 'asm_' + (++asmSeq), key: normId(child.name.replace(/\s+copy(\s*\d+)?$/i,'')), name: getSubfileTitle(child), rootPos: [wx, -wy, -wz] }
          : assemblyTag;
        const cleanName = cleanSubName(child.name);
        const nextChain = childIsAsm ? subChain : [...subChain, { name: cleanName, instId: ++subInstSeq }];
        visit(child, wx, wy, wz, wm, c, topSub || (childIsAsm ? null : cleanName), depth + 1, nextAsm, nextChain);
      } else {
        parts.push({
          id: 'imp_' + (++seq),
          p: normId(ref),
          c,
          x: wx, y: -wy, z: -wz,
          m: [wm[0],-wm[1],-wm[2], -wm[3],wm[4],wm[5], -wm[6],wm[7],wm[8]],
          sub: topSub || 'Main Build',
          subChain,
          origStep: stepIdx,
          asm: assemblyTag || null,
        });
      }
    }
  };
  visit(root, 0, 0, 0, R_ID, 71, null, 0, null, []);
  return { parts, hasSteps, submodelCount };
}

// Fuse tagged pre-assembled minifigure parts (Torso+Arms+Hands -> 1 piece, Hips+Legs -> 1 piece)!
function fuseAssemblies(rawParts: any) {
  const out: any[] = [];
  const asmMap = new Map<any, any>();
  for (const p of rawParts) {
    if (p.asm) {
      let group = asmMap.get(p.asm.id);
      if (!group) {
        const compKey = 'asm_' + p.asm.key + '_' + p.c;
        compositePartDefs.set(compKey, { name: p.asm.name });
        group = {
          id: p.asm.id,
          p: compKey,
          c: p.c,
          x: p.asm.rootPos[0], y: p.asm.rootPos[1], z: p.asm.rootPos[2],
          m: R_ID,
          sub: p.sub,
          subChain: p.subChain || [],
          origStep: p.origStep,
          children: [],
        };
        asmMap.set(p.asm.id, group);
        out.push(group);
      }
      group.children.push(p);
    } else {
      out.push(p);
    }
  }
  // Center composite root coordinates on average of children for clean thumbnails & arrows
  for (const g of asmMap.values()) {
    let sx=0, sy=0, sz=0;
    for (const c of g.children) { sx += c.x; sy += c.y; sz += c.z; }
    g.x = sx / g.children.length; g.y = sy / g.children.length; g.z = sz / g.children.length;
  }
  return out;
}

function parseImportedModel(m1Text: any, m2Text: any, fileName: any) {
  if (m1Text) {
    const m1Map = splitMpd(m1Text, fileName);
    for (const sf of m1Map.values()) {
      const isEmbeddedPart = isLDrawPartSubfile(sf.name, sf.lines);
      if (isEmbeddedPart) {
        const nk = normId(sf.name);
        if (!embeddedDatRaw.has(nk)) {
          registerEmbeddedDatEntry(sf, 'embedded');
        } else {
          textureStore.scanDatLinesForTextures(sf.lines, 'embedded');
        }
      }
    }
  }
  const f1 = m1Text ? flattenMpd(m1Text, fileName, false) : { parts:[], hasSteps:false, submodelCount:0 };
  const f2 = m2Text ? flattenMpd(m2Text, fileName, true) : { parts:[], hasSteps:false, submodelCount:0 };
  let rawParts: any;
  if (f2.parts.length > 0 && f2.parts.length === f1.parts.length) {
    // 1-to-1 pair: exact .dat meshes & IsAssembly tags from model2.ldr + exact standard LDraw colors from model.ldr!
    rawParts = f2.parts.map((p2: any, idx: any) => ({ ...p2, c: f1.parts[idx].c, origStep: f1.parts[idx].origStep }));
  } else if (f1.parts.length > 0) {
    rawParts = f1.parts;
  } else {
    rawParts = f2.parts.map((p2: any) => ({ ...p2, c: mapBrickLinkColorToLDraw(p2.c) }));
  }
  if (rawParts.length === 0) throw new Error('No part placements found inside this file.');
  const parts = fuseAssemblies(rawParts);
  return {
    title: cleanSubName(fileName),
    parts,
    hasSteps: f1.hasSteps || f2.hasSteps,
    submodelCount: Math.max(f1.submodelCount, f2.submodelCount),
  };
}

function computeLeafWorldBox(part: any) {
  const compiled = compileEmbeddedDat(part.p);
  let lMin: any, lMax: any;
  if (compiled) { lMin = compiled.min; lMax = compiled.max; }
  else {
    const def = resolvePart(part.p);
    const hx = (def.sx*20)/2, hz = (def.sz*20)/2;
    if (def.shape === 'mf_torso_body') {
      lMin = [-19, -32, -10];
      lMax = [19, 11.2, 10];
    } else if (def.shape === 'mf_torso') {
      const sh = isBrickLinkTorsoAssemblyId(normId(part.p)) ? [-20, 32, -10] : [0, 0, 0];
      lMin = [sh[0] - 27, sh[1] - 32, sh[2] - 10];
      lMax = [sh[0] + 27, sh[1] + 11.2, sh[2] + 19];
    } else if (def.shape === 'mf_head') {
      lMin = [-12.6, -24, -12.6];
      lMax = [12.6, 4.2, 12.6];
    } else {
      lMin = [-hx, -def.h, -hz]; lMax = [hx, def.studs ? 4 : 0, hz];
    }
  }
  let mn=[Infinity,Infinity,Infinity], mx=[-Infinity,-Infinity,-Infinity];
  for (const x of [lMin[0],lMax[0]]) for (const y of [lMin[1],lMax[1]]) for (const z of [lMin[2],lMax[2]]) {
    const w = xformPt([x,y,z], part.m || R_ID, part.x, part.y, part.z, 0);
    if(w[0]<mn[0])mn[0]=w[0]; if(w[1]<mn[1])mn[1]=w[1]; if(w[2]<mn[2])mn[2]=w[2];
    if(w[0]>mx[0])mx[0]=w[0]; if(w[1]>mx[1])mx[1]=w[1]; if(w[2]>mx[2])mx[2]=w[2];
  }
  return { min: mn, max: mx, center: [(mn[0]+mx[0])/2, (mn[1]+mx[1])/2, (mn[2]+mx[2])/2] };
}

function computeWorldBox(part: any) {
  if (part.children && part.children.length > 0) {
    let mn=[Infinity,Infinity,Infinity], mx=[-Infinity,-Infinity,-Infinity];
    for (const ch of part.children) {
      const b = computeLeafWorldBox(ch);
      for (let k=0;k<3;k++) { if(b.min[k]<mn[k])mn[k]=b.min[k]; if(b.max[k]>mx[k])mx[k]=b.max[k]; }
    }
    return { min: mn, max: mx, center: [(mn[0]+mx[0])/2, (mn[1]+mx[1])/2, (mn[2]+mx[2])/2] };
  }
  return computeLeafWorldBox(part);
}

function computeLeafWorldSubBoxes(leaf: any) {
  const compiled = compileEmbeddedDat(leaf.p);
  if (!compiled || !compiled.subBoxes || compiled.subBoxes.length <= 1) return null;
  const m = leaf.m || R_ID;
  return compiled.subBoxes.map((sb: any) => transformLocalBox6ToWorld(sb, m, leaf.x, leaf.y, leaf.z));
}

function computeWorldSubBoxes(part: any) {
  if (part.children && part.children.length > 0) {
    const nonWheelChildren = part.children.filter((ch: any) => classifyPartRole(ch) !== 'wheel');
    const activeChildren = nonWheelChildren.length > 0 ? nonWheelChildren : part.children;
    const out: any[] = [];
    for (const ch of activeChildren) {
      const subs = computeLeafWorldSubBoxes(ch);
      if (subs) out.push(...subs);
      else out.push(computeLeafWorldBox(ch));
    }
    return out.length > 1 ? out : null;
  }
  return computeLeafWorldSubBoxes(part);
}

// Identify wheels, wheel holders, axles, and loose accessories so Step 1 NEVER starts on a floating wheel!
function classifyPartRole(part: any) {
  const k = normId(part.p);
  const name = (resolvePart(part.p).name || '').toLowerCase();
  if (/^(?:bl_)?(?:38339|2878|4025|4092|65632|28740|bb892|88011|88002)(?:c\d+)?[a-z]?$/.test(k) ||
      /wheel\s*holder|bogie\s*(?:plate|holder)|train\s*motor/i.test(name)) {
    return 'wheel_holder';
  }
  if (/^(?:bl_)?(?:38340|55423|57878|50254|2928|4180|7049|73983|85489|65734|65735|64711)(?:c\d+)?[a-z]?$/.test(k) ||
      (/\b(wheel|tire|tyre|rim)\b/.test(name) && !/holder|bogie|motor|plate|brick|arch|fender|mudguard|steering|ship|cog|gear|pulley|knob\s+wheel|belt\s+wheel/.test(name))) {
    return 'wheel';
  }
  if (/^(?:bl_)?(?:32062|4519|3705|32073|3706|44294|3707|60485|3737|23948|3708|50451|50450|6587|24316|87083|15462|32209|55013)[a-z]?$/.test(k) ||
      (/\baxle\b/.test(name) && !/hole|brick|plate|wheel|connector|hub|frame|beam|liftarm|bush|gear|cam|holder|steering/.test(name))) {
    return 'axle';
  }
  if (/^(?:bl_)?(?:2780|3673|4274|89678|3749|6558|32054|43093|15100|11214|61332|32556|6628|18651|22961|6562|4459|32138|65098|80477)[a-z]?$/.test(k) ||
      (/\bpin\b/.test(name) && !/hole|slot|brick|plate|tile|beam|liftarm|bogie|wheel|holder|connector|hub|frame|turntable|hinge|panel|slope|bracket|arch|wedge|motor|gear|pulley|steering|bar\s+holder|minifig/.test(name))) {
    return 'pin';
  }
  if (/^(?:bl_)?(?:3713|6590|4265|32123|6575|3647|3648|3649|3650|32269|32270|32198|10928|6589|32072|4185|3736)[a-z]?$/.test(k) ||
      (/\b(?:technic\s+)?(?:half\s+)?(?:bush|pulley|cam)\b/.test(name) && !/brick|plate|tile|beam|liftarm|frame|holder|wheel|motor|turntable|steering|connector|axle|pin|foliage|plant|tree|flower|leaf/.test(name))) {
    return 'axle_collar';
  }
  if (classifyMinifigGroupKind(part, (pid: any) => resolvePart(pid).name) !== null) return 'figure';
  if (/plate|brick|tile|frame|base|beam|liftarm|chassis|slope|panel|bracket|hinge|turntable/.test(name)) return 'structural';
  return 'detail';
}

// Detect smooth finish tiles & sideways (SNOT) decorative cladding that should NOT
// stick out/hang in mid-air before the structural walls & supports behind their full height are built.
function isSidewaysCladdingPart(part: any, box: any) {
  if (!part || part.children) return false;
  const m = part.m || R_ID;
  const isSideways = Math.abs(m[4]) < 0.5; // local +Y stud axis rotated sideways (SNOT)
  const def = resolvePart(part.p);
  const name = (def.name || '').toLowerCase();
  const isSmoothTile = /\btile\b/.test(name) && !/clip|hinge|bar|holder|handle|modified|turntable/.test(name);
  const isFinishCladding = isSmoothTile || (def.studs === false && !/wheel|tire|tyre|rim|axle|pin|bar|rod|technic|bracket|hinge|clip|holder|window|door|seat|chair|steering/.test(name));
  const dy = box ? (box.max[1] - box.min[1]) : 0;
  return (isSideways && isFinishCladding) || (isSmoothTile && dy > 20);
}

// Effective build-layer height for bottom-up ordering:
// Upright bricks build from their bottom (min.y); sideways/vertical cladding tiles wait for their TOP (max.y)
// so walls and upper SNOT anchors behind them are solidly in place first.
function computeBuildLayerY(part: any, box: any) {
  if (isSidewaysCladdingPart(part, box)) return box.max[1] + 8;
  const def = resolvePart(part.p);
  const name = (def.name || '').toLowerCase();
  const isSmoothTile = /\btile\b/.test(name) && !/clip|hinge|bar|holder|handle|modified|turntable/.test(name);
  return isSmoothTile ? box.min[1] + 6 : box.min[1];
}

// Returns true when a tall vertical/sideways cladding tile still has unplaced non-cladding wall/SNOT
// supports along its upper half (prevents sticking a tall tile straight up into empty air).
function isCladdingWaitingForUpperSupport(idx: any, claddingFlags: any, boxes: any, adj: any, placed: any) {
  if (!claddingFlags[idx]) return false;
  const b = boxes[idx];
  if (b.max[1] - b.min[1] <= 24) return false;
  const upperNbs = adj[idx].filter((nb: any) => boxes[nb].max[1] >= b.center[1] && !claddingFlags[nb]);
  if (upperNbs.length === 0) return false;
  return !upperNbs.some((nb: any) => placed.has(nb));
}

// Classify sideways flush-contact capability for non-interlocking grazing checks:
// - Wheel holders (e.g. 38339/2878) NEVER connect via flush side walls (wheels use wheel<->holder).
// - Compiled .dat upright SNOT bricks & brackets connect via real 4 LDU side-stud 3-axis interlocking,
//   NEVER by flush side-by-side grazing next to another bracket or wheel holder.
// - Two sideways plates/tiles sitting edge-to-edge NEVER connect via flush grazing.
function canConnectSideways(part: any, role: any) {
  if (!part) return 'none';
  const m = part.m || R_ID;
  const def = resolvePart(part.p);
  return classifySidewaysCapability({
    partId: normId(part.p),
    partName: def.name || '',
    shape: def.shape || '',
    role,
    isSideways: Math.abs(m[4]) < 0.5,
    hasCompiledMesh: Boolean(compileEmbeddedDat(part.p)),
  });
}

// Returns true for flat upright studless tiles (e.g. Tile 1x2, Tile 2x2, Round Tile 2x2 w/ Hole)
// whose smooth top face has zero studs and therefore cannot structurally clutch bricks placed on top.
function isSmoothStudlessTopPart(part: any, box: any, role: any, sideCap = 'none') {
  if (!part || !box) return false;
  if (part.children && part.children.length > 0) return false;
  if (role === 'figure' || role === 'wheel' || role === 'axle' || role === 'pin' || role === 'axle_collar' || role === 'wheel_holder') {
    return false;
  }
  if (sideCap && sideCap !== 'none') return false;
  const m = part.m || R_ID;
  if (m[4] < 0.7) return false;
  const h = box.max[1] - box.min[1];
  if (h > 10.5) return false;
  const def = resolvePart(part.p);
  const name = (def?.name || '').toLowerCase();
  if (/\b(?:jumper|turntable|clip|hinge|bar|bracket|handle|hook|lever|stud)\b/.test(name)) {
    return false;
  }
  const compiled = compileEmbeddedDat(part.p);
  if (compiled) {
    if (compiled.studs && compiled.studs.length > 0) {
      for (let i = 0; i < compiled.studs.length; i++) {
        const st = compiled.studs[i];
        const wn = xformNorm([st[3], st[4], st[5]], m, 0);
        if (wn[1] >= 0.5) return false;
      }
      return true;
    }
    return def?.studs === false || /\btile\b/.test(name);
  }
  return def?.studs === false;
}

// Compute world-space upward top stud positions for upright bricks/plates/slopes so
// vertical stacking verifies real stud engagement rather than outer AABB grazing over a sloped ramp.
function computePartUpwardStuds(part: any, box: any, role: any) {
  if (!part || !box) return null;
  if (part.children && part.children.length > 0) return null;
  if (role === 'figure' || role === 'wheel' || role === 'axle' || role === 'pin' || role === 'axle_collar' || role === 'wheel_holder') {
    return null;
  }
  const m = part.m || R_ID;
  if (m[4] < 0.7) return null;
  const def = resolvePart(part.p);
  const name = (def?.name || '').toLowerCase();
  if (/\b(?:turntable|clip|hinge|bar|bracket|handle|hook|lever|coupler|socket|ball|magnet|window|door|glass|panel|frame)\b/.test(name)) {
    return null;
  }
  const compiled = compileEmbeddedDat(part.p);
  if (compiled) {
    if (!compiled.studs || compiled.studs.length === 0 || compiled.studs.length > 256) return null;
    const out: any[] = [];
    const ox = part.x || 0, oy = part.y || 0, oz = part.z || 0;
    for (let i = 0; i < compiled.studs.length; i++) {
      const st = compiled.studs[i];
      const wn = xformNorm([st[3], st[4], st[5]], m, 0);
      if (wn[1] >= 0.7) {
        const wp = xformPt([st[0], st[1], st[2]], m, ox, oy, oz, 0);
        out.push(wp);
      }
    }
    return out.length > 0 ? out : null;
  }
  if (def && def.studs && def.shape === 'slope' && def.topStudsX && def.topStudsX < def.sx) {
    const sx = Math.round(def.sx), sz = Math.round(def.sz);
    const startX = -((sx - 1) * 20) / 2, startZ = -((sz - 1) * 20) / 2;
    const out: any[] = [];
    const ox = part.x || 0, oy = part.y || 0, oz = part.z || 0;
    for (let ix = 0; ix < def.topStudsX; ix++) {
      for (let iz = 0; iz < sz; iz++) {
        out.push(xformPt([startX + ix * 20, 0, startZ + iz * 20], m, ox, oy, oz, 0));
      }
    }
    return out.length > 0 ? out : null;
  }
  return null;
}

// Compute tight world-space bottom footprint for upright parts whose underside is narrower
// than their outer AABB (e.g. inverted 45-degree slopes 3665/3660).
function computePartBottomFootprint(part: any, box: any, role: any) {
  if (!part || !box) return null;
  if (part.children && part.children.length > 0) return null;
  if (role === 'figure' || role === 'wheel' || role === 'axle' || role === 'pin' || role === 'axle_collar' || role === 'wheel_holder') {
    return null;
  }
  const m = part.m || R_ID;
  if (m[4] < 0.7) return null;
  const compiled = compileEmbeddedDat(part.p);
  if (compiled) {
    if (!compiled.bottomBox) return null;
    return transformLocalBox6ToWorld(compiled.bottomBox, m, part.x || 0, part.y || 0, part.z || 0);
  }
  const def = resolvePart(part.p);
  if (def && def.shape === 'slope_inv' && def.sx > 1.3) {
    const w = def.sx * 20, d = def.sz * 20, h = def.h;
    return transformLocalBox6ToWorld(
      [-w / 2, -h, -d / 2, -w / 2 + 20, -h + 4, d / 2],
      m,
      part.x || 0,
      part.y || 0,
      part.z || 0,
    );
  }
  return null;
}

// Strict LEGO clutch contact check:
// - Train wheels attach ONLY to wheel holders or Technic axles.
// - Smooth studless tiles cannot structurally clutch bricks resting on their top face.
// - Upright bricks/plates/slopes/tiles connect via vertical stud footprint overlap (ovX >= 3 && ovZ >= 3),
//   NOT by grazing smooth vertical side walls or hovering over studless sloped ramps.
// - Sideways contacts require either 3-axis interlocking (SNOT studs/pins/clips engaged >= 1.5 LDU)
//   or BOTH parts having sideways/SNOT/clip/hinge/window connection capability.
function boxesPhysicallyTouch(a: any, b: any, roleA: any, roleB: any, sideCapA = true, sideCapB = true, subA: any = null, subB: any = null, smoothTopA = false, smoothTopB = false, topStudsA: any = null, topStudsB: any = null, bottomFootA: any = null, bottomFootB: any = null) {
  return partsPhysicallyTouch(a, b, subA, subB, roleA, roleB, sideCapA, sideCapB, smoothTopA, smoothTopB, topStudsA, topStudsB, bottomFootA, bottomFootB);
}

function mat3Transpose(m: any) {
  return [m[0],m[3],m[6], m[1],m[4],m[7], m[2],m[5],m[8]];
}
function mat3Det(m: any) {
  return m[0]*(m[4]*m[8]-m[5]*m[7]) - m[1]*(m[3]*m[8]-m[5]*m[6]) + m[2]*(m[3]*m[7]-m[4]*m[6]);
}

// Normalize a single canonical copy of a submodel to centered local coordinates (bottom at y=0)
function normalizeCanonicalSubParts(rawList: any, prefix: any) {
  let mnX = Infinity, mnY = Infinity, mnZ = Infinity, mxX = -Infinity, mxZ = -Infinity;
  for (const p of rawList) {
    const b = computeWorldBox(p);
    if (b.min[0] < mnX) mnX = b.min[0]; if (b.max[0] > mxX) mxX = b.max[0];
    if (b.min[1] < mnY) mnY = b.min[1];
    if (b.min[2] < mnZ) mnZ = b.min[2]; if (b.max[2] > mxZ) mxZ = b.max[2];
  }
  const cx = isFinite(mnX) ? (mnX + mxX) / 2 : 0;
  const cy = isFinite(mnY) ? mnY : 0;
  const cz = isFinite(mnZ) ? (mnZ + mxZ) / 2 : 0;
  return rawList.map((p: any, idx: any) => ({
    ...p,
    id: `${prefix}_c${idx}`,
    x: p.x - cx,
    y: p.y - cy,
    z: p.z - cz,
    children: p.children ? p.children.map((ch: any, ci: any) => ({
      ...ch,
      id: `${prefix}_c${idx}_${ci}`,
      x: ch.x - cx,
      y: ch.y - cy,
      z: ch.z - cz,
    })) : undefined,
  }));
}

function getPartWorldHeadedShaftDir(part: any) {
  if (!part || (part.children && part.children.length > 0)) return null;
  const compiled = compileEmbeddedDat(part.p);
  if (!compiled || !compiled.headedShaftDir) return null;
  const wd = xformNorm(compiled.headedShaftDir, part.m || R_ID, 0);
  const len = Math.hypot(wd[0], wd[1], wd[2]);
  if (len < 1e-5) return null;
  return [wd[0] / len, wd[1] / len, wd[2] / len];
}

function buildArticulatedPartInputs(partList: any[], boxList: any[], roleList: any[]) {
  return partList.map((p: any, i: number) => {
    const def = resolvePart(p.p);
    const compiled = (!p.children || p.children.length === 0) ? compileEmbeddedDat(p.p) : null;
    return {
      index: i,
      partId: String(p.p || ''),
      partName: def.name || '',
      shape: def.shape,
      role: roleList[i],
      hasClip: Boolean(compiled?.clips && compiled.clips.length > 0),
      hasClickHinge: Boolean(compiled?.hasClickHinge),
      box: boxList[i],
    };
  });
}

function rotatePart180X(p: any) {
  const m = p.m || R_ID;
  const rotM = [
    m[0], m[1], m[2],
    -m[3], -m[4], -m[5],
    -m[6], -m[7], -m[8],
  ];
  return {
    ...p,
    y: -p.y,
    z: -p.z,
    m: rotM,
    children: p.children ? p.children.map(rotatePart180X) : undefined,
  };
}

function rotateCanonicalParts180X(rawList: any, prefix: any) {
  return normalizeCanonicalSubParts(rawList.map(rotatePart180X), prefix);
}

function autoNameDuplicateSubmodel(indices: any, parts: any, fallbackNum: any) {
  const names = indices.map((i: any) => (resolvePart(parts[i].p).name || '').toLowerCase());
  if (names.some((n: any) => /wheel|bogie/.test(n))) return 'Wheel Assembly';
  if (names.some((n: any) => /window|glass|windscreen/.test(n))) return 'Window Module';
  if (names.some((n: any) => /\bdoor\b(?!\s*rail)/.test(n))) return 'Door Assembly';
  if (names.some((n: any) => /seat|chair/.test(n))) return 'Seat Assembly';
  if (names.some((n: any) => /bracket|hinge|clip/.test(n))) return 'Side Assembly';
  if (names.some((n: any) => /slope|wedge|arch/.test(n))) return 'Body Module';
  return `Submodel ${fallbackNum}`;
}

function isPartObliqueTilted(part: any): boolean {
  const m = part?.m || R_ID;
  const ay = Math.abs(m[4]);
  return ay > 0.05 && ay < 0.98;
}

function isPlainStandardUprightBrickOrPlate(part: any, role: string): boolean {
  if (role !== 'structural') return false;
  const m = part?.m || R_ID;
  if (Math.abs(m[4]) < 0.98) return false;
  const def = resolvePart(part.p);
  const name = (def?.name || '').toLowerCase();
  if (!/\b(brick|plate)\b/.test(name)) return false;
  if (/\b(studs?\s+on|snot|modified|technic|hole|pin|axle|hinge|clip|bracket|bar|handle|rail|turntable|jumper|round|arch|slope|wedge|panel|wheel|door|window|windscreen|seat|chair|hook|holder|cylinder|cone|dish)\b/.test(name)) {
    return false;
  }
  return true;
}

// Detect duplicate submodels AUTOMATICALLY:
// Stage 1: Explicit file submodels (.io / .mpd) appearing >= 2 times
// Stage 2: Submodel-agnostic geometric rigid-body duplicate detection on remaining bricks!
function detectDuplicateSubassemblies(parts: any, boxes: any, adj: any, roles: any) {
  if (!deps.state.detectDuplicates || parts.length < 6) return [];
  const maxSubSize = Math.min(36, Math.max(8, Math.floor(parts.length * (parts.length <= 48 ? 0.35 : 0.28))));
  const candidates: any[] = [];
  const isHingeOrClipIdx = parts.map((p: any) => {
    const inp = { partId: normId(p.p), partName: resolvePart(p.p).name || '' };
    return isHingeLeafPart(inp) || isHingeBasePart(inp);
  });
  const obliqueFlags = parts.map((p: any) => isPartObliqueTilted(p));

  // Stage 1: Explicit submodel instances from .io / .mpd files
  const byInst = new Map<any, any>();
  for (let i = 0; i < parts.length; i++) {
    const chain = parts[i].subChain || [];
    for (const entry of chain) {
      if (!byInst.has(entry.instId)) byInst.set(entry.instId, { name: entry.name, indices: [] });
      byInst.get(entry.instId).indices.push(i);
    }
  }
  const byExplicitSig = new Map<any, any>();
  for (const rec of byInst.values()) {
    if (rec.indices.length < 2 || rec.indices.length > maxSubSize) continue;
    if (rec.indices.every((i: any) => roles[i] === 'figure')) continue;
    const sig = rec.indices.map((i: any) => `${parts[i].p}:${parts[i].c}`).sort().join('|');
    if (!byExplicitSig.has(sig)) byExplicitSig.set(sig, []);
    byExplicitSig.get(sig).push(rec);
  }
  for (const instList of byExplicitSig.values()) {
    const disjoint: any[] = [];
    const seen = new Set<any>();
    for (const rec of instList) {
      if (rec.indices.some((i: any) => seen.has(i))) continue;
      rec.indices.forEach((i: any) => seen.add(i));
      disjoint.push(rec.indices);
    }
    if (disjoint.length >= 2) {
      const sz = disjoint[0].length;
      const cleanName = (instList[0].name || 'Submodel').replace(/\s+copy(\s*\d+)?$/i, '').trim() || 'Submodel';
      candidates.push({
        name: cleanName,
        explicit: true,
        size: sz,
        count: disjoint.length,
        savings: (disjoint.length - 1) * sz + 20,
        instances: disjoint,
      });
    }
  }

  // Stage 2: Automatic geometric rigid-body duplicate detection (works even on flat .ldr files with ZERO submodels!)
  const byPC = new Map<any, any>();
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].children || roles[i] === 'figure') continue;
    const k = `${parts[i].p}:${parts[i].c}`;
    if (!byPC.has(k)) byPC.set(k, []);
    byPC.get(k).push(i);
  }

  const triedGeoSigs = new Set<any>();
  for (const idxs of byPC.values()) {
    if (idxs.length < 2 || idxs.length > 18) continue;
    const seedA = idxs[0];
    const mAT = mat3Transpose(parts[seedA].m || R_ID);
    const maxPairs = Math.min(idxs.length, 8);
    for (let bi = 1; bi < maxPairs; bi++) {
      const seedB = idxs[bi];
      const T = mat3Mul(parts[seedB].m || R_ID, mAT);
      if (Math.abs(mat3Det(T) - 1) > 0.08) continue;
      const rA = m3v(T, parts[seedA].x, parts[seedA].y, parts[seedA].z);
      const tx = parts[seedB].x - rA[0], ty = parts[seedB].y - rA[1], tz = parts[seedB].z - rA[2];
      if (Math.hypot(tx, ty, tz) < 5) continue;

      const setA = new Set<any>([seedA]), setB = new Set<any>([seedB]);
      const q = [seedA];
      while (q.length && setA.size < maxSubSize) {
        const u = q.shift();
        for (const nb of adj[u]) {
          if (setA.has(nb) || setB.has(nb) || parts[nb].children || roles[nb] === 'figure') continue;
          // Never cross an oblique-tilt grazing contact unless an actual hinge/clip connects them
          if (obliqueFlags[u] !== obliqueFlags[nb] && !isHingeOrClipIdx[u] && !isHingeOrClipIdx[nb]) continue;
          const pNb = parts[nb];
          const ru = m3v(T, pNb.x, pNb.y, pNb.z);
          const ex = ru[0] + tx, ey = ru[1] + ty, ez = ru[2] + tz;
          const pool = byPC.get(`${pNb.p}:${pNb.c}`);
          if (!pool) continue;
          let match = -1, bestD = 3.2;
          for (const cand of pool) {
            if (setA.has(cand) || setB.has(cand)) continue;
            const d = Math.hypot(parts[cand].x - ex, parts[cand].y - ey, parts[cand].z - ez);
            if (d < bestD) { bestD = d; match = cand; }
          }
          if (match >= 0) { setA.add(nb); setB.add(match); q.push(nb); }
        }
      }

      if (setA.size >= 3) {
        const arrA = Array.from<any>(setA).sort((a: any, b: any) => a - b);
        const geoSig = arrA.join(',');
        if (triedGeoSigs.has(geoSig)) continue;
        triedGeoSigs.add(geoSig);

        // Reject Stage 2 candidates composed purely of plain upright standard bricks/plates
        // (straightforward vertical brick walls should be built directly on the model, not as submodels).
        if (arrA.every((pi: any) => isPlainStandardUprightBrickOrPlate(parts[pi], roles[pi]))) continue;

        // Reject Stage 2 candidates containing oblique-tilted panels without a hinge/clip part anchoring them
        // (prevents extracting floating tilted roof/canopy plates before their hinges are placed).
        if (arrA.some((pi: any) => obliqueFlags[pi]) && !arrA.some((pi: any) => isHingeOrClipIdx[pi])) continue;

        const instances = [arrA];
        const used = new Set<any>(arrA);
        for (const candSeed of idxs) {
          if (used.has(candSeed)) continue;
          const Tc = mat3Mul(parts[candSeed].m || R_ID, mAT);
          if (Math.abs(mat3Det(Tc) - 1) > 0.08) continue;
          const rc = m3v(Tc, parts[seedA].x, parts[seedA].y, parts[seedA].z);
          const tcx = parts[candSeed].x - rc[0], tcy = parts[candSeed].y - rc[1], tcz = parts[candSeed].z - rc[2];
          const matched: any[] = [], localUsed = new Set<any>();
          let ok = true;
          for (const u of arrA) {
            const pu = parts[u];
            const ru = m3v(Tc, pu.x, pu.y, pu.z);
            const ex = ru[0] + tcx, ey = ru[1] + tcy, ez = ru[2] + tcz;
            const pool = byPC.get(`${pu.p}:${pu.c}`);
            let best = -1, bestD = 3.2;
            for (const v of pool) {
              if (used.has(v) || localUsed.has(v)) continue;
              const d = Math.hypot(parts[v].x - ex, parts[v].y - ey, parts[v].z - ez);
              if (d < bestD) { bestD = d; best = v; }
            }
            if (best < 0) { ok = false; break; }
            matched.push(best); localUsed.add(best);
          }
          if (ok) {
            instances.push(matched);
            matched.forEach((v: any) => used.add(v));
          }
        }
        if (instances.length >= 2) {
          // Reject Stage 2 geometric submodels that either:
          // (a) sandwich an external part vertically between lower and upper bricks of the submodel, OR
          // (b) have any member brick vertically sandwiched between external parts below AND above
          //     (load-bearing wall bricks that would leave an impossible-to-fill gap in the wall!).
          let hasVerticalSandwichConflict = false;
          for (const inst of instances) {
            const instSet = new Set<any>(inst);
            for (let u = 0; u < parts.length; u++) {
              if (instSet.has(u) || roles[u] === 'wheel' || roles[u] === 'figure') continue;
              const bu = boxes[u];
              let hasAbove = false, hasBelow = false;
              for (const pi of inst) {
                const bi = boxes[pi];
                const ovX = Math.min(bu.max[0], bi.max[0]) - Math.max(bu.min[0], bi.min[0]);
                const ovZ = Math.min(bu.max[2], bi.max[2]) - Math.max(bu.min[2], bi.min[2]);
                if (ovX < 3.0 || ovZ < 3.0) continue;
                if (!hasAbove && bi.min[1] >= bu.max[1] - 4.5 && bi.center[1] > bu.center[1] + 2.0 && (bi.min[1] - bu.max[1]) <= 36) hasAbove = true;
                if (!hasBelow && bu.min[1] >= bi.max[1] - 4.5 && bu.center[1] > bi.center[1] + 2.0 && (bu.min[1] - bi.max[1]) <= 36) hasBelow = true;
                if (hasAbove && hasBelow) break;
              }
              if (hasAbove && hasBelow) { hasVerticalSandwichConflict = true; break; }
            }
            if (hasVerticalSandwichConflict) break;
            for (const pi of inst) {
              const bi = boxes[pi];
              let extAbove = false, extBelow = false;
              for (let u = 0; u < parts.length; u++) {
                if (instSet.has(u) || roles[u] === 'wheel' || roles[u] === 'figure') continue;
                const bu = boxes[u];
                const ovX = Math.min(bu.max[0], bi.max[0]) - Math.max(bu.min[0], bi.min[0]);
                const ovZ = Math.min(bu.max[2], bi.max[2]) - Math.max(bu.min[2], bi.min[2]);
                if (ovX < 3.0 || ovZ < 3.0) continue;
                if (!extAbove && bu.min[1] >= bi.max[1] - 4.5 && bu.center[1] > bi.center[1] + 2.0 && (bu.min[1] - bi.max[1]) <= 12) extAbove = true;
                if (!extBelow && bi.min[1] >= bu.max[1] - 4.5 && bi.center[1] > bu.center[1] + 2.0 && (bi.min[1] - bu.max[1]) <= 12) extBelow = true;
                if (extAbove && extBelow) break;
              }
              if (extAbove && extBelow) { hasVerticalSandwichConflict = true; break; }
            }
            if (hasVerticalSandwichConflict) break;
          }
          if (!hasVerticalSandwichConflict) {
            candidates.push({
              name: null,
              explicit: false,
              size: arrA.length,
              count: instances.length,
              savings: (instances.length - 1) * arrA.length,
              instances,
            });
          }
        }
      }
    }
  }

  candidates.sort((a: any, b: any) => (b.explicit ? 1 : 0) - (a.explicit ? 1 : 0) || b.savings - a.savings || b.count - a.count || b.size - a.size);
  const claimed = new Uint8Array(parts.length);
  const groups: any[] = [];
  let gSeq = 0;
  for (const c of candidates) {
    if (c.instances.some((inst: any) => inst.some((i: any) => claimed[i]))) continue;
    c.instances.forEach((inst: any) => inst.forEach((i: any) => { claimed[i] = 1; }));
    gSeq++;
    const name = c.name || autoNameDuplicateSubmodel(c.instances[0], parts, gSeq);
    const gid = `dupsub_${gSeq}`;
    groups.push({
      id: gid,
      name,
      repeatCount: c.instances.length,
      instances: c.instances,
      canonicalParts: normalizeCanonicalSubParts(c.instances[0].map((i: any) => parts[i]), gid),
    });
  }
  return groups;
}

// Build strict bottom-up vertical prerequisite DAG:
// belowMap[i] = parts sitting directly underneath `i` that have lower/side support and MUST be
// placed before `i` (pure top-hung/underside-attached pieces are excluded so they snap cleanly
// onto the spanning upper plate after it is placed, instead of floating in mid-air before it!).
function buildVerticalPrereqMap(boxes: any, adj: any, roles: any, claddingFlags: any, activeIndices: any, subBoxes: any = null, smoothTopFlags: any = null) {
  return buildPhysicalVerticalPrereqMap(boxes, adj, roles, claddingFlags, activeIndices, subBoxes, smoothTopFlags);
}

// Build bottom-up zero-floating steps for 1 canonical copy of a duplicate submodel or modular section.
// When a large section has a broad Primary Structural Deck sitting above isolated suspended underside
// pockets (e.g. hanging underside housings, wheel assemblies, or captured Technic axle mechanisms), it automatically:
//   0. Pre-builds any multi-part Technic axle/bar mechanisms and cohesive multi-part underside modules as standalone sub-chapters
//   1. Builds the visible Primary Structural Deck right-side up (deferring hidden underside-only deck plates)
//   2. Flips the model upside down (side: 'bottom', cue: 'flip_vertical') to place deferred deck-underside plates,
//      insert pre-built Technic mechanisms into deck holes, and snap completed underside sub-modules into place
//   3. Flips right-side up (side: 'top', cue: 'flip_vertical') and builds the upper structure bottom-up
function buildLocalSubmodelSteps(rawCanonicalParts: any, groupId: any, repeatCount: any, outPrebuiltSubChapters: any = null) {
  const n = rawCanonicalParts.length;
  const roles = rawCanonicalParts.map((p: any) => classifyPartRole(p));
  const origBoxes = rawCanonicalParts.map((p: any) => computeWorldBox(p));
  const origSubBoxes = rawCanonicalParts.map((p: any) => computeWorldSubBoxes(p));
  const origSideCaps = rawCanonicalParts.map((p: any, i: any) => canConnectSideways(p, roles[i]));
  const origSmoothTopFlags = rawCanonicalParts.map((p: any, i: any) => isSmoothStudlessTopPart(p, origBoxes[i], roles[i], origSideCaps[i]));
  const origAdj = buildSpatialAdjacency(rawCanonicalParts, origBoxes, roles, origSideCaps, origSubBoxes, origSmoothTopFlags);

  // Detect oblique-tilted hinged assemblies (e.g. angled windshields / hoods / canopies)
  // so hinge tops snap straight down upright (0°), build straight up-and-down, and tilt into
  // their final angled pose only AFTER any adjacent roof/frame rest-stop pieces are attached!
  const hingeInputs = rawCanonicalParts.map((p: any, i: any) => ({
    index: i,
    partId: normId(p.p),
    partName: resolvePart(p.p)?.name || '',
    role: roles[i],
    x: p.x || 0,
    y: p.y || 0,
    z: p.z || 0,
    m: p.m || R_ID,
    box: origBoxes[i],
  }));
  const hingePlan = analyzeTiltedHingedAssemblies(hingeInputs, origAdj);
  const hasHingeTilt = hingePlan.assemblies.length > 0;
  let canonicalParts = rawCanonicalParts;
  let boxes = origBoxes;
  let subBoxes = origSubBoxes;
  let sideCaps = origSideCaps;
  let smoothTopFlags = origSmoothTopFlags;
  let adj = origAdj;

  if (hasHingeTilt) {
    const uprightByIdx = new Map<any, any>();
    for (const asm of hingePlan.assemblies) {
      for (const [idx, xf] of asm.uprightTransforms.entries()) {
        uprightByIdx.set(idx, xf);
      }
    }
    canonicalParts = rawCanonicalParts.map((p: any, i: any) => {
      const xf = uprightByIdx.get(i);
      return xf ? { ...p, x: xf.x, y: xf.y, z: xf.z, m: xf.m } : p;
    });
    boxes = canonicalParts.map((p: any) => computeWorldBox(p));
    subBoxes = canonicalParts.map((p: any) => computeWorldSubBoxes(p));
    sideCaps = canonicalParts.map((p: any, i: any) => canConnectSideways(p, roles[i]));
    smoothTopFlags = canonicalParts.map((p: any, i: any) => isSmoothStudlessTopPart(p, boxes[i], roles[i], sideCaps[i]));
    adj = buildSpatialAdjacency(canonicalParts, boxes, roles, sideCaps, subBoxes, smoothTopFlags);
  }

  const claddingFlags = canonicalParts.map((p: any, i: any) => isSidewaysCladdingPart(p, boxes[i]));
  const localHingedPartSet = new Set<number>();
  for (const asm of hingePlan.assemblies) {
    for (const pi of asm.partIndices) localHingedPartSet.add(pi);
  }
  const articulatedInputs = buildArticulatedPartInputs(canonicalParts, boxes, roles);
  const layerY = canonicalParts.map((p: any, i: any) => computeBuildLayerY(p, boxes[i]));
  const { belowMap } = buildVerticalPrereqMap(boxes, adj, roles, claddingFlags, undefined, subBoxes, smoothTopFlags);

  // Enforce physical hinge base -> hinge top prerequisites (e.g. 3937 base before 3938/6134 top)
  const hingeBaseToTops = new Map<number, number[]>();
  for (const [topIdx, baseIdx] of hingePlan.allBasePrereqPairs) {
    if (!adj[topIdx].includes(baseIdx)) adj[topIdx].push(baseIdx);
    if (!adj[baseIdx].includes(topIdx)) adj[baseIdx].push(topIdx);
    if (!belowMap[topIdx].includes(baseIdx)) belowMap[topIdx].push(baseIdx);
    const list = hingeBaseToTops.get(baseIdx);
    if (list) {
      if (!list.includes(topIdx)) list.push(topIdx);
    } else {
      hingeBaseToTops.set(baseIdx, [topIdx]);
    }
  }

  const fastenerGuards = createHorizontalFastenerGuards(boxes, adj, roles, belowMap);
  const verticalRodGuards = createVerticalRodHostGuards(boxes, adj, roles, belowMap, undefined, claddingFlags);
  const verticalSandwichGuards = createVerticalSandwichGuards(boxes, adj, roles, claddingFlags, undefined, subBoxes, smoothTopFlags);
  const snotAppendages = analyzeSnotAppendages(
    canonicalParts.map((p: any, i: any) => {
      const def = resolvePart(p.p);
      return {
        index: i,
        partId: normId(p.p),
        partName: def?.name || '',
        shape: def?.shape,
        role: roles[i],
        m: p.m || R_ID,
        box: boxes[i],
        isCladding: claddingFlags[i],
        hasChildren: Boolean(p.children && p.children.length > 0),
      };
    }),
    adj,
    belowMap,
  );
  for (const [idx, effY] of snotAppendages.deferredLayerY.entries()) {
    if (effY > layerY[idx]) layerY[idx] = effY;
  }
  const tallDeferredY = computeTallPartDeferredLayerY(boxes, adj, belowMap, claddingFlags, layerY);
  for (const [idx, effY] of tallDeferredY.entries()) {
    if (effY > layerY[idx]) layerY[idx] = effY;
  }
  for (const [capIdx, supIdx] of snotAppendages.overheadCapPrereqPairs) {
    if (!belowMap[capIdx].includes(supIdx)) belowMap[capIdx].push(supIdx);
  }
  const subDescriptors = canonicalParts.map((p: any, i: any) => {
    const def = resolvePart(p.p);
    return {
      index: i,
      partId: normId(p.p),
      colorId: p.c,
      sku: `${normId(p.p)}|${p.c}`,
      role: roles[i],
      box: boxes[i],
      layerY: layerY[i],
      isCladding: claddingFlags[i],
      partName: def?.name || '',
      shape: def?.shape,
    };
  });
  const subModelBounds = computeBoundsFromBoxes(boxes);
  let builtBounds: any = null;
  const builtBoxes: any[] = [];
  let activeCam = { ...DEFAULT_STUDIO_CAMERA };
  const placed = new Set<any>();
  const remaining = new Set<any>(Array.from({ length: n }, (_: any, i: any) => i));
  const steps: any[] = [];
  let sNum = 0;

  const emittedHingePoses = new Set<any>();
  const flushReadyHingePoses = (forceAll = false) => {
    if (!hasHingeTilt) return;
    for (const asm of hingePlan.assemblies) {
      if (emittedHingePoses.has(asm.id)) continue;
      if (!forceAll) {
        if (asm.partIndices.some((i: any) => !placed.has(i))) continue;
        if (asm.restStopIndices.some((i: any) => !placed.has(i))) continue;
      } else {
        if (asm.partIndices.some((i: any) => !placed.has(i))) continue;
      }
      emittedHingePoses.add(asm.id);
      const posedParts = asm.partIndices.map((i: any) => rawCanonicalParts[i]);
      const ghostParts = asm.partIndices.map((i: any) => canonicalParts[i]);
      for (const i of asm.partIndices) {
        builtBounds = expandBoundsWithBox(builtBounds, origBoxes[i]);
        builtBoxes.push(origBoxes[i]);
      }
      sNum++;
      steps.push({
        id: `${groupId}_hinge_${asm.id}`,
        num: sNum,
        side: 'top',
        corner: activeCam.corner,
        az: activeCam.az,
        el: 28,
        cue: 'none',
        isHingePoseStep: true,
        parts: [],
        hingePose: {
          id: asm.id,
          pivot: asm.pivot,
          axis: asm.axis,
          angleDeg: asm.angleDeg,
          tangent: asm.tangent,
          partIds: asm.partIndices.map((i: any) => rawCanonicalParts[i].id),
          posedParts,
          ghostParts,
          indicators: asm.indicators,
        },
        isSubmodelStep: true,
      });
    }
  };

  const undersideInputs = canonicalParts.map((p: any, i: any) => {
    const def = resolvePart(p.p);
    return {
      index: i,
      partId: normId(p.p),
      partName: def?.name || '',
      shape: def?.shape,
      hasStuds: def?.studs,
      role: roles[i],
      box: boxes[i],
      isCladding: claddingFlags[i],
    };
  });
  const undersidePlan = analyzeUndersideAssembly(undersideInputs, adj);

  if (undersidePlan.hasSuspendedUnderside) {
    // Phase 0: Pre-build any multi-part Technic axle/bar mechanisms AND cohesive multi-part
    // underside structural modules as standalone right-side-up sub-chapters
    const mechSubMap = new Map<any, any>();
    const undersideSubMap = new Map<any, any>();
    if (Array.isArray(outPrebuiltSubChapters)) {
      for (const mech of undersidePlan.mechanisms) {
        const mechSubId = `${groupId}_${mech.id}`;
        let mechCanonical = normalizeCanonicalSubParts(
          mech.partIndices.map((i: any) => canonicalParts[i]),
          mechSubId,
        );
        // Gravity stability: if net vertical headed shafts (e.g. towball-axles, stop-axles)
        // have their wide head hanging downward, flip the standalone mechanism 180 deg around X
        // so the wide head drops in from above and rests stably on the beam by gravity (matching
        // the flipped underside orientation used when attaching it in Phase 2).
        let downHeaded = 0;
        let upHeaded = 0;
        for (const mp of mechCanonical) {
          const hd = getPartWorldHeadedShaftDir(mp);
          if (!hd) continue;
          if (hd[1] < -0.85) downHeaded++;
          else if (hd[1] > 0.85) upHeaded++;
        }
        if (downHeaded > upHeaded) {
          mechCanonical = rotateCanonicalParts180X(mechCanonical, mechSubId);
        }
        const mechSteps = buildLocalSubmodelSteps(mechCanonical, mechSubId, 1);
        const mechInline = shouldInlineSimpleSubmodel(mechSteps, mechCanonical);
        if (!mechInline) {
          outPrebuiltSubChapters.push({
            id: mechSubId,
            name: mech.name,
            pieceCount: mech.partIndices.length,
            canonicalParts: mechCanonical,
            steps: mechSteps,
          });
        }
        mechSubMap.set(mech.id, {
          id: `${mechSubId}_c0`,
          subChapterId: mechSubId,
          name: mech.name,
          repeatCount: 1,
          totalRepeatCount: 1,
          canonicalParts: mechCanonical,
          ...(mechInline ? { isInline: true, inlineCam: mechSteps[0], inlineSteps: serializeInlineBuildSteps(mechSteps) } : {}),
        });
      }

      for (const subSpec of undersidePlan.subassemblies || []) {
        const modSubId = `${groupId}_${subSpec.id}`;
        const modCanonical = normalizeCanonicalSubParts(
          subSpec.partIndices.map((i: any) => canonicalParts[i]),
          modSubId,
        );
        const modNestedChapters: any[] = [];
        const modSteps = buildLocalSubmodelSteps(modCanonical, modSubId, 1, modNestedChapters);
        const modInline = shouldInlineSimpleSubmodel(modSteps, modCanonical, modNestedChapters);
        if (!modInline) {
          outPrebuiltSubChapters.push({
            id: modSubId,
            name: subSpec.name,
            repeatCount: 1,
            pieceCount: subSpec.partIndices.length,
            canonicalParts: modCanonical,
            steps: modSteps,
            ...(modNestedChapters.length > 0 ? { nestedSubChapters: modNestedChapters } : {}),
          });
        }
        undersideSubMap.set(subSpec.id, {
          id: `${modSubId}_c0`,
          subChapterId: modSubId,
          name: subSpec.name,
          repeatCount: 1,
          totalRepeatCount: 1,
          attachVerb: 'Attach',
          canonicalParts: modCanonical,
          ...(modInline ? { isInline: true, inlineCam: modSteps[0], inlineSteps: serializeInlineBuildSteps(modSteps) } : {}),
        });
      }
    }

    // Phase 1: Build the visible Primary Structural Deck right-side up before flipping.
    // Respect bottom-up vertical prerequisites within the deck AND defer ONLY genuine
    // underside-only deck plates (clutched strictly underneath already-placed spanning
    // deck plates) into Phase 2 — never routing top-of-deck plates into upside-down steps!
    const deckRem = new Set<any>(undersidePlan.deckPartIndices);
    const deferredDeckUnderside: any[] = [];
    while (deckRem.size > 0) {
      const placedBeforeStep = new Set<any>(placed);
      const strictUnderInDeck = new Set<any>();
      if (placedBeforeStep.size > 0) {
        for (const di of deckRem) {
          if (isStrictDeckUndersidePart(di, boxes, adj, placedBeforeStep)) {
            strictUnderInDeck.add(di);
          }
        }
      }
      const isDeckPrereqGrounded = placedBeforeStep.size > 0
        ? createGroundedPrereqChecker(adj, belowMap, placedBeforeStep, deckRem)
        : null;
      let frontier: any;
      if (placed.size === 0) {
        const unblockedFirst = Array.from<any>(deckRem).filter((i: any) => !belowMap[i].some((u: any) => deckRem.has(u)));
        const pool = unblockedFirst.length > 0 ? unblockedFirst : Array.from<any>(deckRem);
        pool.sort((a: any, b: any) => layerY[a] - layerY[b]);
        const minY = layerY[pool[0]];
        const lowBand = pool.filter((i: any) => layerY[i] <= minY + 16);
        lowBand.sort((a: any, b: any) => {
          const sa = (roles[a] === 'structural' ? 50 : 0) + adj[a].length * 6 - (layerY[a] - minY) * 0.8;
          const sb = (roles[b] === 'structural' ? 50 : 0) + adj[b].length * 6 - (layerY[b] - minY) * 0.8;
          return sb - sa;
        });
        frontier = lowBand;
      } else {
        const rawFrontier = Array.from<any>(deckRem).filter((i: any) => adj[i].some((nb: any) => placedBeforeStep.has(nb)));
        // Deferred underside-only plates sitting below the already-placed deck never block
        // placing top-of-deck plates on the exposed upper face of the deck!
        const baseUnblocked = rawFrontier.filter((i: any) =>
          !belowMap[i].some((u: any) => deckRem.has(u) && !strictUnderInDeck.has(u) && isDeckPrereqGrounded!(u)),
        );
        const candFrontier = baseUnblocked.length > 0 ? baseUnblocked : rawFrontier;
        const uprightFrontier = candFrontier.filter((i: any) => !strictUnderInDeck.has(i));
        if (uprightFrontier.length > 0) {
          frontier = uprightFrontier;
        } else if (rawFrontier.length > 0) {
          // Only defer genuinely underside-only deck parts to Phase 2 (after flipping over).
          // Any remaining upper/non-underside deck parts stay in `remaining` for upright Phase 3!
          for (const remIdx of deckRem) {
            if (strictUnderInDeck.has(remIdx)) {
              deferredDeckUnderside.push(remIdx);
            }
          }
          deckRem.clear();
          break;
        } else {
          const nonUnderRem = Array.from<any>(deckRem).filter((i: any) => !strictUnderInDeck.has(i));
          frontier = (nonUnderRem.length > 0 ? nonUnderRem : Array.from<any>(deckRem)).sort((a: any, b: any) => layerY[a] - layerY[b]);
        }
        const skuCountsInBand = new Map<any, any>();
        const avoidableOverhangSet = new Set<any>();
        const isDeckExcluded = (idx: number) => strictUnderInDeck.has(idx);
        for (const idx of frontier) {
          const sku = subDescriptors[idx].sku;
          skuCountsInBand.set(sku, (skuCountsInBand.get(sku) || 0) + 1);
          if (
            hasAvoidableOverhang(idx, boxes, adj, placedBeforeStep, deckRem, roles, claddingFlags) ||
            findOverhangSupportPartners(idx, placedBeforeStep, deckRem, boxes, adj, roles, claddingFlags, belowMap, isDeckExcluded).size > 0
          ) {
            avoidableOverhangSet.add(idx);
          }
        }
        const refBounds = builtBounds || subModelBounds;
        const bridgingCandidatesSet = findComponentBridgingCandidates(frontier, placedBeforeStep, adj);
        frontier.sort((a: any, b: any) => compareFrontierCandidates(subDescriptors[a], subDescriptors[b], activeCam.corner, refBounds, skuCountsInBand, avoidableOverhangSet, undefined, bridgingCandidatesSet));
      }
      const anchor = frontier[0];
      const anchorY = layerY[anchor];
      const anchorConnectedToPrev = placedBeforeStep.size > 0 && adj[anchor].some((nb: any) => placedBeforeStep.has(nb));
      const isDeckExcluded = (idx: number) => strictUnderInDeck.has(idx);
      const overhangSupportPartners = placedBeforeStep.size > 0
        ? findOverhangSupportPartners(anchor, placedBeforeStep, deckRem, boxes, adj, roles, claddingFlags, belowMap, isDeckExcluded)
        : undefined;
      const anchorHasAvoidableOverhang = placedBeforeStep.size > 0 && (
        hasAvoidableOverhang(anchor, boxes, adj, placedBeforeStep, deckRem, roles, claddingFlags) ||
        Boolean(overhangSupportPartners && overhangSupportPartners.size > 0)
      );
      const coPlanarFloorPartners = placedBeforeStep.size === 0
        ? findCoPlanarFloorFoundation(anchor, deckRem, boxes, adj, roles, claddingFlags, belowMap, isDeckExcluded)
        : undefined;
      const stepIdx = selectDynamicStepIndices({
        anchor,
        parts: subDescriptors,
        getEligibleCandidates: (placedInStep: any) =>
          Array.from<any>(deckRem).filter((i: any) => {
            if (placedInStep.has(i)) return false;
            const isOverhangPartner = Boolean(overhangSupportPartners && overhangSupportPartners.has(i));
            if (Math.abs(layerY[i] - anchorY) > (isOverhangPartner ? 24.5 : 12)) return false;
            if (placedBeforeStep.size > 0) {
              if (strictUnderInDeck.has(i)) return false;
              if (isOverhangPartner) return true;
              if (
                !anchorHasAvoidableOverhang &&
                (hasAvoidableOverhang(i, boxes, adj, placedBeforeStep, deckRem, roles, claddingFlags) ||
                  findOverhangSupportPartners(i, placedBeforeStep, deckRem, boxes, adj, roles, claddingFlags, belowMap, isDeckExcluded).size > 0)
              ) return false;
              if (belowMap[i].some((u: any) => deckRem.has(u) && !strictUnderInDeck.has(u) && !placedBeforeStep.has(u) && isDeckPrereqGrounded!(u))) return false;
            } else {
              if (belowMap[i].some((u: any) => deckRem.has(u))) return false;
              if (coPlanarFloorPartners?.has(i)) return true;
            }
            return isCandidateConnectedForStep(i, anchorConnectedToPrev, adj, placedBeforeStep, placedInStep);
          }),
        modelBounds: subModelBounds,
        builtBounds,
        activeCam,
        isFirstStep: sNum === 0,
        totalPartsInScope: n,
        isSubmodel: true,
        coPlanarFloorPartners,
        overhangSupportPartners,
      });
      for (const i of stepIdx) { deckRem.delete(i); remaining.delete(i); placed.add(i); }
      const stepBoxes = stepIdx.map((i: any) => boxes[i]);
      const camChoice = chooseStickyStepCamera(stepBoxes, builtBoxes, builtBounds, activeCam);
      activeCam = { side: camChoice.side, corner: camChoice.corner, az: camChoice.az, el: camChoice.el };
      for (const b of stepBoxes) {
        builtBounds = expandBoundsWithBox(builtBounds, b);
        builtBoxes.push(b);
      }
      sNum++;
      steps.push({
        id: `${groupId}_s${sNum}`,
        num: sNum,
        side: camChoice.side,
        corner: camChoice.corner,
        az: camChoice.az,
        el: camChoice.el,
        cue: sNum === 1 ? 'none' : camChoice.cue,
        parts: stepIdx.map((i: any) => canonicalParts[i]),
        isSubmodelStep: true,
      });
    }

    // Phase 2: Flip model upside down (side: 'bottom') and build all underside work in one clean batch:
    //   2.0 Deferred deck-underside plates (clutched directly to the now-exposed underside of the deck)
    //   2a  Pre-built Technic axle/bar mechanisms inserted into deck holes
    //   2b  Pre-built cohesive multi-part underside modules snapped straight onto the inverted deck/axle
    //   2c  Any remaining small/flat non-module pocket parts in inverted-gravity order
    activeCam = { side: 'bottom', corner: activeCam.corner, az: activeCam.az, el: -30 };
    let isFirstUpsideDownStep = true;

    const emitInvertedStepBatch = (indexList: any) => {
      const batchRem = new Set<any>(indexList.filter((i: any) => remaining.has(i)));
      if (batchRem.size === 0) return;
      const aboveMap = buildInvertedVerticalPrereqMap(boxes, adj, roles, claddingFlags, Array.from<any>(batchRem), placed);
      while (batchRem.size > 0) {
        const placedBeforeStep = new Set<any>(placed);
        const rawFrontier = Array.from<any>(batchRem).filter((i: any) => adj[i].some((nb: any) => placedBeforeStep.has(nb)));
        const unblocked = rawFrontier.filter((i: any) => !aboveMap[i].some((u: any) => batchRem.has(u)));
        let frontier = unblocked.length > 0 ? unblocked : (rawFrontier.length > 0 ? rawFrontier : Array.from<any>(batchRem));
        // Defer loose round-hole bearings until their retaining cap/host is placed so they never float alone
        const nonLoose = frontier.filter((i: any) => !isLooseHoleBearing(undersideInputs[i]));
        if (nonLoose.length > 0) frontier = nonLoose;
        // Inverted gravity: highest world Y (closest to the inverted deck) comes FIRST, wheels last
        frontier.sort((a: any, b: any) => {
          const wa = roles[a] === 'wheel' ? 1 : 0;
          const wb = roles[b] === 'wheel' ? 1 : 0;
          if (wa !== wb) return wa - wb;
          const dy = boxes[b].max[1] - boxes[a].max[1];
          if (Math.abs(dy) > 4) return dy;
          return boxes[b].center[1] - boxes[a].center[1];
        });
        const anchor = frontier[0];
        const anchorTopY = boxes[anchor].max[1];
        const anchorConnectedToPrev = adj[anchor].some((nb: any) => placedBeforeStep.has(nb));
        let stepIdx = selectDynamicStepIndices({
          anchor,
          parts: subDescriptors,
          getEligibleCandidates: (placedInStep: any) =>
            Array.from<any>(batchRem).filter((i: any) => {
              if (placedInStep.has(i)) return false;
              if (isLooseHoleBearing(undersideInputs[i]) && !isLooseHoleBearing(undersideInputs[anchor])) return false;
              if (Math.abs(boxes[i].max[1] - anchorTopY) > 12) return false;
              if (aboveMap[i].some((u: any) => batchRem.has(u))) return false;
              return isCandidateConnectedForStep(i, anchorConnectedToPrev, adj, placedBeforeStep, placedInStep);
            }),
          modelBounds: subModelBounds,
          builtBounds,
          activeCam,
          isFirstStep: false,
          totalPartsInScope: n,
          isSubmodel: true,
        });
        // Pull in any inner-face cap attachments (e.g. tiles/round-hole retainers clutched to the cap plate)
        const capExtras = collectCapInnerAttachments(stepIdx, batchRem, boxes, adj, roles);
        if (capExtras.length > 0) {
          // Never co-place a perforated/open-stud part with its solid same-size, same-color
          // counterpart in one step (e.g. Technic plate 2x6 on top of plate 2x6).
          const accepted: number[] = [...stepIdx];
          for (const extra of capExtras) {
            if (wouldIntroduceAmbiguousCounterpart(subDescriptors[extra], accepted, subDescriptors)) continue;
            accepted.push(extra);
          }
          stepIdx = accepted;
        }
        for (const i of stepIdx) { batchRem.delete(i); remaining.delete(i); placed.add(i); }
        const stepBoxes = stepIdx.map((i: any) => boxes[i]);
        for (const b of stepBoxes) {
          builtBounds = expandBoundsWithBox(builtBounds, b);
          builtBoxes.push(b);
        }
        sNum++;
        steps.push({
          id: `${groupId}_s${sNum}`,
          num: sNum,
          side: 'bottom',
          corner: activeCam.corner,
          az: activeCam.az,
          el: -30,
          cue: isFirstUpsideDownStep ? 'flip_vertical' : 'none',
          isUpsideDownUndersideStep: true,
          parts: stepIdx.map((i: any) => canonicalParts[i]),
          isSubmodelStep: true,
        });
        isFirstUpsideDownStep = false;
      }
    };

    // 2.0 Place deferred deck-underside plates & standalone underside pieces (e.g. inverted slopes
    // clutching directly to the deck floor) onto the now-exposed inverted deck first, before any
    // adjacent underside sub-modules are attached.
    const floorUnderside: any[] = [];
    const seenFloorUnderside = new Set<any>();
    for (const idx of [...deferredDeckUnderside, ...(undersidePlan.deckUndersideIndices || [])]) {
      if (remaining.has(idx) && !seenFloorUnderside.has(idx)) {
        seenFloorUnderside.add(idx);
        floorUnderside.push(idx);
      }
    }
    if (floorUnderside.length > 0) {
      emitInvertedStepBatch(floorUnderside);
    }

    for (const pocket of undersidePlan.pockets) {
      // 2a. Insert pre-built Technic axle/bar mechanisms into the upside-down deck FIRST
      for (const mech of pocket.mechanisms) {
        const mechIndices = mech.partIndices.filter((i: any) => remaining.has(i));
        if (mechIndices.length === 0) continue;
        for (const i of mechIndices) { remaining.delete(i); placed.add(i); }
        const stepBoxes = mechIndices.map((i: any) => boxes[i]);
        for (const b of stepBoxes) {
          builtBounds = expandBoundsWithBox(builtBounds, b);
          builtBoxes.push(b);
        }
        sNum++;
        const attachedSub = mechSubMap.get(mech.id) || null;
        steps.push({
          id: `${groupId}_s${sNum}`,
          num: sNum,
          side: 'bottom',
          corner: activeCam.corner,
          az: activeCam.az,
          el: -30,
          cue: isFirstUpsideDownStep ? 'flip_vertical' : 'none',
          isUpsideDownUndersideStep: true,
          ...(attachedSub?.isInline
            ? {
                subassembly: {
                  name: attachedSub.name,
                  repeatCount: 1,
                  direction: 'horizontal',
                  asPages: false,
                  buildParts: attachedSub.canonicalParts,
                  ...(attachedSub.inlineSteps ? { buildSteps: attachedSub.inlineSteps } : {}),
                  instancePartIds: [mechIndices.map((i: any) => canonicalParts[i].id)],
                  ...(typeof attachedSub.inlineCam?.az === 'number' ? { az: attachedSub.inlineCam.az } : {}),
                  ...(typeof attachedSub.inlineCam?.el === 'number' ? { el: attachedSub.inlineCam.el } : {}),
                  ...(attachedSub.inlineCam?.side ? { side: attachedSub.inlineCam.side } : {}),
                },
              }
            : { attachedSubmodel: attachedSub || undefined }),
          parts: mechIndices.map((i: any) => canonicalParts[i]),
          isSubmodelStep: true,
        });
        isFirstUpsideDownStep = false;
      }

      // 2b. Snap each pre-built cohesive underside sub-module onto the inverted deck/axle in one step
      for (const subSpec of pocket.subassemblies || []) {
        const subIndices = subSpec.partIndices.filter((i: any) => remaining.has(i));
        if (subIndices.length === 0) continue;
        let subCx = 0, subCz = 0;
        for (const i of subIndices) {
          subCx += boxes[i].center[0];
          subCz += boxes[i].center[2];
        }
        subCx /= subIndices.length;
        subCz /= subIndices.length;
        let leadArrowId = canonicalParts[subIndices[0]]?.id || null;
        let bestLeadScore = Infinity;
        for (const i of subIndices) {
          const dXZ = Math.hypot(boxes[i].center[0] - subCx, boxes[i].center[2] - subCz);
          const score = dXZ - boxes[i].max[1] * 0.25;
          if (score < bestLeadScore) { bestLeadScore = score; leadArrowId = canonicalParts[i].id; }
        }
        const subOffsets: any = {};
        for (const i of subIndices) {
          remaining.delete(i);
          placed.add(i);
          // Offset in -Y world space (UP on screen on the flipped model) with arrow pointing DOWN onto the deck
          subOffsets[canonicalParts[i].id] = {
            x: 0,
            y: -44,
            z: 0,
            tilt: 0,
            arrow: canonicalParts[i].id === leadArrowId,
          };
        }
        const stepBoxes = subIndices.map((i: any) => boxes[i]);
        for (const b of stepBoxes) {
          builtBounds = expandBoundsWithBox(builtBounds, b);
          builtBoxes.push(b);
        }
        sNum++;
        const attachedMod = undersideSubMap.get(subSpec.id) || null;
        steps.push({
          id: `${groupId}_s${sNum}`,
          num: sNum,
          side: 'bottom',
          corner: activeCam.corner,
          az: activeCam.az,
          el: -30,
          cue: isFirstUpsideDownStep ? 'flip_vertical' : 'none',
          isUpsideDownUndersideStep: true,
          defaultPartOffsets: subOffsets,
          ...(attachedMod?.isInline
            ? {
                subassembly: {
                  name: attachedMod.name,
                  repeatCount: 1,
                  direction: 'horizontal',
                  asPages: false,
                  buildParts: attachedMod.canonicalParts,
                  ...(attachedMod.inlineSteps ? { buildSteps: attachedMod.inlineSteps } : {}),
                  instancePartIds: [subIndices.map((i: any) => canonicalParts[i].id)],
                  ...(typeof attachedMod.inlineCam?.az === 'number' ? { az: attachedMod.inlineCam.az } : {}),
                  ...(typeof attachedMod.inlineCam?.el === 'number' ? { el: attachedMod.inlineCam.el } : {}),
                  ...(attachedMod.inlineCam?.side ? { side: attachedMod.inlineCam.side } : {}),
                },
              }
            : { attachedSubmodel: attachedMod || undefined }),
          parts: subIndices.map((i: any) => canonicalParts[i]),
          isSubmodelStep: true,
        });
        isFirstUpsideDownStep = false;
      }

      // 2c. Stack any remaining small/flat non-module pocket parts in inverted-gravity order
      const looseIndices = pocket.looseStructuralIndices ?? pocket.structuralIndices;
      if (looseIndices.length > 0) {
        emitInvertedStepBatch(looseIndices);
      }
    }
    // Phase 3 resumes upright ('top') in the main bottom-up loop below;
    // optimizeManualStepCameras will emit the matching flip_vertical cue automatically.
    activeCam = { side: 'top', corner: activeCam.corner, az: activeCam.az, el: 30 };
  }

  // Gravity-stable two-sided headed-shaft mechanism builder:
  // When a compact standalone Technic sub-assembly (`3..16` parts) contains an upward-headed
  // vertical shaft (e.g. towball-axle or stop-axle whose wide head rests on top of a host
  // beam by gravity) AND underside retaining collars/bushes below that host beam, assemble
  // the host beam + gravity-stable headed shafts first, and defer unretained headless vertical
  // through-axles to the retaining-collar step so they are never left dangling to fall out.
  if (!undersidePlan.hasSuspendedUnderside && placed.size === 0 && n >= 3 && n <= 16) {
    const headedShaftDirs = canonicalParts.map((p: any) => {
      const hd = getPartWorldHeadedShaftDir(p);
      return hd ? ([hd[0], hd[1], hd[2]] as const) : null;
    });
    const mechBatches = planTwoSidedMechanismSteps(boxes, adj, roles, headedShaftDirs);
    if (mechBatches) {
      for (const idxs of mechBatches) {
        if (idxs.length === 0) continue;
        for (const i of idxs) { remaining.delete(i); placed.add(i); }
        const stepBoxes = idxs.map((i: any) => boxes[i]);
        for (const b of stepBoxes) {
          builtBounds = expandBoundsWithBox(builtBounds, b);
          builtBoxes.push(b);
        }
        sNum++;
        steps.push({
          id: `${groupId}_s${sNum}`,
          num: sNum,
          side: 'top',
          corner: activeCam.corner,
          az: activeCam.az,
          el: 30,
          cue: 'none',
          keepUpright: true,
          parts: idxs.map((i: any) => canonicalParts[i]),
          isSubmodelStep: true,
        });
      }
    }
  }

  // Detect repeated sub-assemblies inside compact standalone submodels (e.g. symmetric
  // left/right bracket side assemblies or dual wheel hubs inside a wheel assembly) so each
  // repeated unit is built once with clear stud-facing steps and attached atomically.
  const localPartToDup = new Map<any, any>();
  const localDupSubId = new Map<any, any>();
  if (Array.isArray(outPrebuiltSubChapters) && !undersidePlan.hasSuspendedUnderside && placed.size === 0 && n >= 12) {
    const rawLocalDups = detectDuplicateSubassemblies(canonicalParts, boxes, adj, roles);
    let claimedByDups = 0;
    for (const g of rawLocalDups) {
      const gTotal = g.instances.reduce((s: any, inst: any) => s + inst.length, 0);
      if (g.instances.length < 2 || g.canonicalParts.length < 3) continue;
      if (claimedByDups + gTotal > n - 2) continue;
      claimedByDups += gTotal;
      const nestedSubId = `${groupId}_${g.id}`;
      const nestedCanonical = normalizeCanonicalSubParts(g.canonicalParts, nestedSubId);
      const previewSteps = buildLocalSubmodelSteps(nestedCanonical, nestedSubId, 1);
      const isInlineNested = shouldInlineSimpleSubmodel(previewSteps, nestedCanonical);
      localDupSubId.set(g.id, {
        subId: nestedSubId,
        canonicalParts: nestedCanonical,
        batchSeq: 0,
        ...(isInlineNested ? { isInline: true, inlineCam: previewSteps[0], inlineSteps: serializeInlineBuildSteps(previewSteps) } : {}),
      });
      g.instances.forEach((inst: any, instIdx: any) => {
        for (const pi of inst) localPartToDup.set(pi, { group: g, instIdx });
      });
    }
  }

  // Detect compact self-contained inline micro-subassemblies (books, hinged containers/chests,
  // suitcases, laptops) so each is built in ONE step with an inline submodel callout box.
  const localInlineClusters = detectInlineSubassemblies(
    undersideInputs,
    adj,
    belowMap,
    { excludedIndices: new Set<any>(localPartToDup.keys()) },
  );
  const localPartToInlineSub = new Map<any, any>();
  const localInlineMemberSets = new Map<any, any>();
  for (const cl of localInlineClusters) {
    localInlineMemberSets.set(cl.id, new Set<any>(cl.partIndices));
    for (const pi of cl.partIndices) {
      localPartToInlineSub.set(pi, cl);
    }
  }

  while (remaining.size > 0) {
    const placedBeforeStep = new Set<any>(placed);
    const isPrereqGrounded = placedBeforeStep.size > 0
      ? createGroundedPrereqChecker(adj, belowMap, placedBeforeStep, remaining)
      : null;
    let frontier: any;
    if (placed.size === 0) {
      const coreNonDup = Array.from<any>(remaining).filter((i: any) => !localPartToDup.has(i) && !localPartToInlineSub.has(i));
      const basePool = coreNonDup.length > 0 ? coreNonDup : Array.from<any>(remaining);
      const nonWheels = basePool.filter((i: any) => roles[i] !== 'wheel' && roles[i] !== 'pin' && !claddingFlags[i] && !snotAppendages.deferredLayerY.has(i) && !belowMap[i].some((u: any) => remaining.has(u)));
      const pool = nonWheels.length > 0 ? nonWheels : basePool;
      pool.sort((a: any, b: any) => layerY[a] - layerY[b]);
      const minY = layerY[pool[0]];
      const lowBand = pool.filter((i: any) => layerY[i] <= minY + 32);
      lowBand.sort((a: any, b: any) => {
        const sa = (roles[a] === 'structural' || roles[a] === 'wheel_holder' ? 50 : 0) + adj[a].length * 6 - (layerY[a] - minY) * 0.8;
        const sb = (roles[b] === 'structural' || roles[b] === 'wheel_holder' ? 50 : 0) + adj[b].length * 6 - (layerY[b] - minY) * 0.8;
        return sb - sa;
      });
      frontier = lowBand;
    } else {
      const rawFrontier = Array.from<any>(remaining).filter((i: any) => adj[i].some((nb: any) => placedBeforeStep.has(nb)));
      const emptyStepSet = new Set<any>();
      const isLocalSandwichBlocked = (i: any): boolean => {
        const dup = localPartToDup.get(i);
        if (dup) return verticalSandwichGuards.isGroupBlocked(dup.group.instances[dup.instIdx], placedBeforeStep, remaining);
        const inl = localPartToInlineSub.get(i);
        if (inl) return verticalSandwichGuards.isGroupBlocked(inl.partIndices, placedBeforeStep, remaining);
        return verticalSandwichGuards.isBlocked(i, placedBeforeStep, emptyStepSet, remaining);
      };
      const isLocalRodBlocked = (i: any): boolean => {
        const dup = localPartToDup.get(i);
        if (dup) return verticalRodGuards.isGroupBlocked(dup.group.instances[dup.instIdx], placedBeforeStep, remaining);
        const inl = localPartToInlineSub.get(i);
        if (inl) return verticalRodGuards.isGroupBlocked(inl.partIndices, placedBeforeStep, remaining);
        return verticalRodGuards.isBlocked(i, placedBeforeStep, remaining);
      };
      const baseUnblocked = rawFrontier.filter((i: any) => {
        if (isCladdingWaitingForUpperSupport(i, claddingFlags, boxes, adj, placedBeforeStep)) return false;
        if (snotAppendages.isWaitingForAnchors(i, placedBeforeStep, remaining)) return false;
        const dup = localPartToDup.get(i);
        if (dup) {
          const instIndices = dup.group.instances[dup.instIdx];
          const instSet = new Set<any>(instIndices);
          return !instIndices.some((m: any) =>
            remaining.has(m)
            && !verticalSandwichGuards.hasPlacedAbove(m, placedBeforeStep, remaining)
            && (belowMap[m] || []).some((u: any) => !instSet.has(u) && remaining.has(u) && (isPrereqGrounded as any)(u))
          );
        }
        const inl = localPartToInlineSub.get(i);
        if (inl) {
          const mSet = localInlineMemberSets.get(inl.id);
          return !inl.partIndices.some((m: any) =>
            remaining.has(m)
            && !verticalSandwichGuards.hasPlacedAbove(m, placedBeforeStep, remaining)
            && (belowMap[m] || []).some((u: any) => !mSet.has(u) && remaining.has(u) && (isPrereqGrounded as any)(u))
          );
        }
        if (verticalSandwichGuards.hasPlacedAbove(i, placedBeforeStep, remaining)) return true;
        return !belowMap[i].some((u: any) => remaining.has(u) && (isPrereqGrounded as any)(u));
      });
      const physicalUnblocked = baseUnblocked.filter((i: any) =>
        !fastenerGuards.isBlocked(i, placedBeforeStep, emptyStepSet, remaining)
        && !isLocalRodBlocked(i)
        && !isLocalSandwichBlocked(i)
      );
      const sandwichUnblocked = physicalUnblocked.length > 0
        ? physicalUnblocked
        : baseUnblocked.filter((i: any) => !isLocalSandwichBlocked(i) && !isLocalRodBlocked(i));
      const fastenerUnblocked = sandwichUnblocked.length > 0
        ? sandwichUnblocked
        : baseUnblocked.filter((i: any) => !fastenerGuards.isBlocked(i, placedBeforeStep, emptyStepSet, remaining));
      if (fastenerUnblocked.length > 0) {
        frontier = fastenerUnblocked;
      } else if (baseUnblocked.length > 0) {
        frontier = baseUnblocked;
      } else {
        const claddingReady = rawFrontier.filter((i: any) => !isCladdingWaitingForUpperSupport(i, claddingFlags, boxes, adj, placedBeforeStep) && !snotAppendages.isWaitingForAnchors(i, placedBeforeStep, remaining));
        frontier = claddingReady.length > 0 ? claddingReady : rawFrontier;
      }
      if (frontier.length === 0) frontier = Array.from<any>(remaining).sort((a: any, b: any) => layerY[a] - layerY[b]);
      // Avoid interleaving hidden strict-underside overhang parts with visible upright parts:
      // finish upright parts in the active layer band first so underside parts batch together cleanly.
      const uprightInFrontier = frontier.filter((i: any) => !isStrictDeckUndersidePart(i, boxes, adj, placedBeforeStep));
      if (uprightInFrontier.length > 0 && uprightInFrontier.length < frontier.length) {
        let minUnderY = Infinity;
        for (const i of frontier) {
          if (isStrictDeckUndersidePart(i, boxes, adj, placedBeforeStep) && layerY[i] < minUnderY) {
            minUnderY = layerY[i];
          }
        }
        const uprightNearBand = uprightInFrontier.filter((i: any) => layerY[i] <= minUnderY + 32);
        if (uprightNearBand.length > 0) {
          frontier = uprightNearBand;
        }
      }
      const skuCountsInBand = new Map<any, any>();
      const avoidableOverhangSet = new Set<any>();
      const isSubExcluded = (idx: number) => localPartToDup.has(idx) || localPartToInlineSub.has(idx);
      for (const idx of frontier) {
        const sku = subDescriptors[idx].sku;
        skuCountsInBand.set(sku, (skuCountsInBand.get(sku) || 0) + 1);
        if (
          hasAvoidableOverhang(idx, boxes, adj, placedBeforeStep, remaining, roles, claddingFlags) ||
          findOverhangSupportPartners(idx, placedBeforeStep, remaining, boxes, adj, roles, claddingFlags, belowMap, isSubExcluded).size > 0
        ) {
          avoidableOverhangSet.add(idx);
        }
      }
      const refBounds = builtBounds || subModelBounds;
      const frontierOccludedSet = builtBoxes.length >= 3
        ? findCameraOccludedBackSideParts(frontier, boxes, builtBoxes, activeCam)
        : undefined;
      const bridgingCandidatesSet = findComponentBridgingCandidates(frontier, placedBeforeStep, adj);
      frontier.sort((a: any, b: any) => compareFrontierCandidates(subDescriptors[a], subDescriptors[b], activeCam.corner, refBounds, skuCountsInBand, avoidableOverhangSet, frontierOccludedSet, bridgingCandidatesSet));
    }
    const anchor = frontier[0];
    const dupInfo = localPartToDup.get(anchor);
    if (dupInfo) {
      const g = dupInfo.group;
      const meta = localDupSubId.get(g.id);
      const readyInsts: any[] = [];
      g.instances.forEach((instIndices: any, instIdx: any) => {
        const unplacedInInst = instIndices.filter((pi: any) => remaining.has(pi));
        if (unplacedInInst.length === 0) return;
        const instSet = new Set<any>(instIndices);
        const isAnchorInst = instIdx === dupInfo.instIdx;
        const touchesPlaced = placedBeforeStep.size > 0 && unplacedInInst.some((pi: any) => (adj[pi] || []).some((nb: any) => placedBeforeStep.has(nb)));
        const blockedBelow = unplacedInInst.some((pi: any) =>
          !verticalSandwichGuards.hasPlacedAbove(pi, placedBeforeStep, remaining)
          && (belowMap[pi] || []).some((u: any) => !instSet.has(u) && remaining.has(u) && isPrereqGrounded && (isPrereqGrounded as any)(u))
        );
        const blockedSandwich = verticalSandwichGuards.isGroupBlocked(unplacedInInst, placedBeforeStep, remaining);
        const blockedRod = verticalRodGuards.isGroupBlocked(unplacedInInst, placedBeforeStep, remaining);
        if (isAnchorInst || (touchesPlaced && !blockedBelow && !blockedSandwich && !blockedRod)) {
          readyInsts.push(unplacedInInst);
        }
      });
      const attachIndices = readyInsts.flat();
      for (const pi of attachIndices) { remaining.delete(pi); placed.add(pi); }
      const attachBoxes = attachIndices.map((i: any) => boxes[i]);
      const camChoice = chooseStickyStepCamera(attachBoxes, builtBoxes, builtBounds, activeCam);
      activeCam = { side: camChoice.side, corner: camChoice.corner, az: camChoice.az, el: camChoice.el };
      for (const b of attachBoxes) {
        builtBounds = expandBoundsWithBox(builtBounds, b);
        builtBoxes.push(b);
      }
      const batchCount = readyInsts.length;
      let batchSubChapterId = meta.subId;
      if (!meta.isInline && Array.isArray(outPrebuiltSubChapters)) {
        meta.batchSeq = (meta.batchSeq || 0) + 1;
        batchSubChapterId = meta.batchSeq === 1 ? meta.subId : `${meta.subId}_b${meta.batchSeq}`;
        const batchSteps = buildLocalSubmodelSteps(meta.canonicalParts, batchSubChapterId, batchCount);
        outPrebuiltSubChapters.push({
          id: batchSubChapterId,
          name: g.name,
          repeatCount: batchCount,
          pieceCount: meta.canonicalParts.length,
          canonicalParts: meta.canonicalParts,
          steps: batchSteps,
        });
      }
      sNum++;
      steps.push({
        id: `${groupId}_s${sNum}`,
        num: sNum,
        side: camChoice.side,
        corner: camChoice.corner,
        az: camChoice.az,
        el: camChoice.el,
        cue: sNum === 1 ? 'none' : camChoice.cue,
        parts: attachIndices.map((i: any) => canonicalParts[i]),
        ...(meta.isInline
          ? {
              subassembly: {
                name: g.name,
                repeatCount: batchCount,
                direction: 'horizontal',
                asPages: false,
                buildParts: meta.canonicalParts,
                ...(meta.inlineSteps ? { buildSteps: meta.inlineSteps } : {}),
                instancePartIds: readyInsts.map((inst: any) => inst.map((i: any) => canonicalParts[i].id)),
                ...(typeof meta.inlineCam?.az === 'number' ? { az: meta.inlineCam.az } : {}),
                ...(typeof meta.inlineCam?.el === 'number' ? { el: meta.inlineCam.el } : {}),
                ...(meta.inlineCam?.side ? { side: meta.inlineCam.side } : {}),
              },
            }
          : {
              attachedSubmodel: {
                id: `${batchSubChapterId}_c0`,
                subChapterId: batchSubChapterId,
                name: g.name,
                repeatCount: batchCount,
                totalRepeatCount: batchCount,
                attachVerb: 'Attach',
                canonicalParts: meta.canonicalParts,
              },
            }),
        isSubmodelStep: true,
      });
      flushReadyHingePoses();
      continue;
    }

    const inlineCluster = localPartToInlineSub.get(anchor);
    if (inlineCluster) {
      const inlineIndices = inlineCluster.partIndices.filter((pi: any) => remaining.has(pi));
      for (const pi of inlineIndices) { remaining.delete(pi); placed.add(pi); }
      const inlineParts = inlineIndices.map((i: any) => canonicalParts[i]);
      const inlineBoxes = inlineIndices.map((i: any) => boxes[i]);
      const camChoice = chooseStickyStepCamera(inlineBoxes, builtBoxes, builtBounds, activeCam);
      activeCam = { side: camChoice.side, corner: camChoice.corner, az: camChoice.az, el: camChoice.el };
      for (const b of inlineBoxes) {
        builtBounds = expandBoundsWithBox(builtBounds, b);
        builtBoxes.push(b);
      }
      sNum++;
      const buildParts = normalizeCanonicalSubParts(inlineParts, `${groupId}_${inlineCluster.id}`);
      steps.push({
        id: `${groupId}_s${sNum}`,
        num: sNum,
        side: camChoice.side,
        corner: camChoice.corner,
        az: camChoice.az,
        el: camChoice.el,
        cue: sNum === 1 ? 'none' : camChoice.cue,
        parts: inlineParts,
        subassembly: {
          name: inlineCluster.name,
          repeatCount: 1,
          direction: 'horizontal',
          asPages: false,
          buildParts,
          instancePartIds: [inlineParts.map((p: any) => p.id)],
        },
        isSubmodelStep: true,
      });
      flushReadyHingePoses();
      continue;
    }

    const isSubExcluded = (idx: number) => localPartToDup.has(idx) || localPartToInlineSub.has(idx);
    const isSubArticulatedExcluded = (idx: number) => isSubExcluded(idx) || localHingedPartSet.has(idx);
    const hangingIndices = placedBeforeStep.size > 0
      ? (detectHangingSubassembly(anchor, boxes, adj, placedBeforeStep, remaining, roles, claddingFlags, { isExcluded: isSubExcluded }) ||
         detectArticulatedClipSubassembly(anchor, articulatedInputs, adj, placedBeforeStep, remaining, { isExcluded: isSubArticulatedExcluded }))
      : null;
    if (
      hangingIndices &&
      !verticalSandwichGuards.isGroupBlocked(hangingIndices, placedBeforeStep, remaining)
    ) {
      for (const pi of hangingIndices) { remaining.delete(pi); placed.add(pi); }
      const hangParts = hangingIndices.map((i: any) => canonicalParts[i]);
      const hangBoxes = hangingIndices.map((i: any) => boxes[i]);
      const camChoice = chooseStickyStepCamera(hangBoxes, builtBoxes, builtBounds, activeCam);
      activeCam = { side: camChoice.side, corner: camChoice.corner, az: camChoice.az, el: camChoice.el };
      for (const b of hangBoxes) {
        builtBounds = expandBoundsWithBox(builtBounds, b);
        builtBoxes.push(b);
      }
      sNum++;
      const hangSubId = `${groupId}_hang_${sNum}`;
      const hangCanonical = normalizeCanonicalSubParts(hangParts, hangSubId);
      const hangNested: any[] = [];
      const hangSteps = buildLocalSubmodelSteps(hangCanonical, hangSubId, 1, hangNested);
      const isInlineHang = !Array.isArray(outPrebuiltSubChapters) || shouldInlineSimpleSubmodel(hangSteps, hangCanonical, hangNested);
      const hangName = 'Sub-Assembly';
      if (!isInlineHang) {
        outPrebuiltSubChapters.push({
          id: hangSubId,
          name: hangName,
          repeatCount: 1,
          pieceCount: hangCanonical.length,
          canonicalParts: hangCanonical,
          steps: hangSteps,
          nestedSubChapters: hangNested,
        });
      }
      steps.push({
        id: `${groupId}_s${sNum}`,
        num: sNum,
        side: camChoice.side,
        corner: camChoice.corner,
        az: camChoice.az,
        el: camChoice.el,
        cue: sNum === 1 ? 'none' : camChoice.cue,
        parts: hangParts,
        ...(isInlineHang
          ? {
              subassembly: {
                name: hangName,
                repeatCount: 1,
                direction: 'horizontal',
                asPages: false,
                buildParts: hangCanonical,
                ...(serializeInlineBuildSteps(hangSteps) ? { buildSteps: serializeInlineBuildSteps(hangSteps) } : {}),
                instancePartIds: [hangParts.map((p: any) => p.id)],
                ...(typeof hangSteps[0]?.az === 'number' ? { az: hangSteps[0].az } : {}),
                ...(typeof hangSteps[0]?.el === 'number' ? { el: hangSteps[0].el } : {}),
                ...(hangSteps[0]?.side ? { side: hangSteps[0].side } : {}),
              },
            }
          : {
              attachedSubmodel: {
                id: `${hangSubId}_c0`,
                subChapterId: hangSubId,
                name: hangName,
                repeatCount: 1,
                totalRepeatCount: 1,
                attachVerb: 'Attach',
                canonicalParts: hangCanonical,
              },
            }),
        isSubmodelStep: true,
      });
      flushReadyHingePoses();
      continue;
    }

    const anchorY = layerY[anchor];
    const anchorConnectedToPrev = placedBeforeStep.size > 0 && adj[anchor].some((nb: any) => placedBeforeStep.has(nb));
    const anchorIsStrictUnderside = placedBeforeStep.size > 0 && isStrictDeckUndersidePart(anchor, boxes, adj, placedBeforeStep);
    const overhangSupportPartners = placedBeforeStep.size > 0 && !anchorIsStrictUnderside
      ? findOverhangSupportPartners(anchor, placedBeforeStep, remaining, boxes, adj, roles, claddingFlags, belowMap, isSubExcluded)
      : undefined;
    const anchorHasAvoidableOverhang = placedBeforeStep.size > 0 && (
      hasAvoidableOverhang(anchor, boxes, adj, placedBeforeStep, remaining, roles, claddingFlags) ||
      Boolean(overhangSupportPartners && overhangSupportPartners.size > 0)
    );
    const coPlanarFloorPartners = placedBeforeStep.size === 0
      ? findCoPlanarFloorFoundation(anchor, remaining, boxes, adj, roles, claddingFlags, belowMap, isSubExcluded)
      : undefined;
    const stepLayerIndices = builtBoxes.length >= 3
      ? Array.from<any>(remaining).filter((i: any) => Math.abs(layerY[i] - anchorY) <= 24.5)
      : [];
    const cameraOccludedSet = stepLayerIndices.length > 0
      ? findCameraOccludedBackSideParts(stepLayerIndices, boxes, builtBoxes, activeCam)
      : undefined;
    const stepIdx = selectDynamicStepIndices({
      anchor,
      parts: subDescriptors,
      getEligibleCandidates: (placedInStep: any) => {
        const supportSet = placedBeforeStep.size > 0 ? placedBeforeStep : placedInStep;
        return Array.from<any>(remaining).filter((i: any) => {
          if (placedInStep.has(i)) return false;
          if (localPartToDup.has(i)) return false;
          if (localPartToInlineSub.has(i)) return false;
          if (
            placedBeforeStep.size > 0 &&
            ((isHangingFromPlaced(i, boxes, adj, placedBeforeStep, roles, claddingFlags) &&
              detectHangingSubassembly(i, boxes, adj, placedBeforeStep, remaining, roles, claddingFlags, { isExcluded: isSubExcluded }) !== null) ||
             detectArticulatedClipSubassembly(i, articulatedInputs, adj, placedBeforeStep, remaining, { isExcluded: isSubArticulatedExcluded }) !== null)
          ) return false;
          const isOverhangPartner = Boolean(overhangSupportPartners && overhangSupportPartners.has(i));
          if (Math.abs(layerY[i] - anchorY) > (isOverhangPartner ? 24.5 : 12)) return false;
          if (!isOverhangPartner && isCladdingWaitingForUpperSupport(i, claddingFlags, boxes, adj, supportSet)) return false;
          if (!isOverhangPartner && snotAppendages.isWaitingForAnchors(i, supportSet, remaining)) return false;
          if (fastenerGuards.isBlocked(i, placedBeforeStep, placedInStep, remaining)) return false;
          if (verticalRodGuards.isBlocked(i, placedBeforeStep, remaining)) return false;
          if (verticalSandwichGuards.isBlocked(i, placedBeforeStep, placedInStep, remaining)) return false;
          if (placedBeforeStep.size > 0) {
            if (isOverhangPartner) return true;
            if (isStrictDeckUndersidePart(i, boxes, adj, placedBeforeStep) !== anchorIsStrictUnderside) return false;
            if (
              !anchorHasAvoidableOverhang &&
              (hasAvoidableOverhang(i, boxes, adj, placedBeforeStep, remaining, roles, claddingFlags) ||
                findOverhangSupportPartners(i, placedBeforeStep, remaining, boxes, adj, roles, claddingFlags, belowMap, isSubExcluded).size > 0)
            ) return false;
            if (!verticalSandwichGuards.hasPlacedAbove(i, placedBeforeStep, remaining) && belowMap[i].some((u: any) => !placedBeforeStep.has(u) && (isPrereqGrounded as any)(u))) return false;
          } else {
            if (belowMap[i].length > 0) return false;
            if (coPlanarFloorPartners?.has(i)) return true;
          }
          return isCandidateConnectedForStep(i, anchorConnectedToPrev, adj, placedBeforeStep, placedInStep);
        });
      },
      modelBounds: subModelBounds,
      builtBounds,
      activeCam,
      isFirstStep: sNum === 0,
      totalPartsInScope: n,
      isSubmodel: true,
      coPlanarFloorPartners,
      overhangSupportPartners,
      cameraOccludedSet,
    });
    // Co-place matching hinge upper halves (e.g. 3938/6134 top plate) together with their
    // hinge base (e.g. 3937) when ready, and batch any remaining identical ready hinge tops
    // in the same layer band together instead of placing them one at a time across separate steps.
    const stepIdxSet = new Set<number>(stepIdx);
    for (const placedIdx of [...stepIdx]) {
      const tops = hingeBaseToTops.get(placedIdx);
      if (!tops) continue;
      for (const topIdx of tops) {
        if (!remaining.has(topIdx) || stepIdxSet.has(topIdx)) continue;
        if (localPartToDup.has(topIdx) || localPartToInlineSub.has(topIdx)) continue;
        if (verticalSandwichGuards.isBlocked(topIdx, placedBeforeStep, stepIdxSet, remaining)) continue;
        const hasOtherUnplacedPrereq = (belowMap[topIdx] || []).some((u: any) =>
          !placedBeforeStep.has(u) && !stepIdxSet.has(u) && remaining.has(u)
        );
        if (hasOtherUnplacedPrereq) continue;
        stepIdx.push(topIdx);
        stepIdxSet.add(topIdx);
      }
    }
    if (isHingeLeafPart(hingeInputs[anchor])) {
      const anchorSku = subDescriptors[anchor].sku;
      for (const cand of remaining) {
        if (stepIdxSet.has(cand)) continue;
        if (localPartToDup.has(cand) || localPartToInlineSub.has(cand)) continue;
        if (subDescriptors[cand].sku !== anchorSku) continue;
        if (!isHingeLeafPart(hingeInputs[cand])) continue;
        if (Math.abs(layerY[cand] - anchorY) > 16) continue;
        if (verticalSandwichGuards.isBlocked(cand, placedBeforeStep, stepIdxSet, remaining)) continue;
        const hasUnplacedPrereq = (belowMap[cand] || []).some((u: any) =>
          !placedBeforeStep.has(u) && !stepIdxSet.has(u) && remaining.has(u)
        );
        if (hasUnplacedPrereq) continue;
        stepIdx.push(cand);
        stepIdxSet.add(cand);
      }
    }
    // Co-place required Technic retaining collars/washers for downward-headed vertical shafts
    // (e.g. towball-axle held by a top half-bush) and attaching axles/pins for studless
    // hole-bearing liftarms stacked face-to-face so Technic parts never hang or float loose.
    const localHeadedShaftDirs = canonicalParts.map((p: any) => {
      const hd = getPartWorldHeadedShaftDir(p);
      return hd ? ([hd[0], hd[1], hd[2]] as const) : null;
    });
    const localLooseHoleFlags = undersideInputs.map((u: any) => isLooseHoleBearing(u));
    const expandedStepIdx = expandTechnicAttachingPartners(
      stepIdx,
      placedBeforeStep,
      remaining,
      boxes,
      adj,
      roles,
      localHeadedShaftDirs,
      localLooseHoleFlags,
      isSubExcluded,
    );
    for (const i of expandedStepIdx) { remaining.delete(i); placed.add(i); }
    const stepBoxes = expandedStepIdx.map((i: any) => boxes[i]);
    const camChoice = chooseStickyStepCamera(stepBoxes, builtBoxes, builtBounds, activeCam);
    activeCam = { side: camChoice.side, corner: camChoice.corner, az: camChoice.az, el: camChoice.el };
    for (const b of stepBoxes) {
      builtBounds = expandBoundsWithBox(builtBounds, b);
      builtBoxes.push(b);
    }
    sNum++;
    steps.push({
      id: `${groupId}_s${sNum}`,
      num: sNum,
      side: camChoice.side,
      corner: camChoice.corner,
      az: camChoice.az,
      el: camChoice.el,
      cue: sNum === 1 ? 'none' : camChoice.cue,
      parts: expandedStepIdx.map((i: any) => canonicalParts[i]),
      isSubmodelStep: true,
    });
    flushReadyHingePoses();
  }
  flushReadyHingePoses(true);
  const finalSteps = mergeSinglePartFirstStep(steps);
  // Indicate ×N on ONLY the last step of repeated submodels (repeatCount > 1)
  if (finalSteps.length > 0 && repeatCount > 1) {
    finalSteps[finalSteps.length - 1].isSubmodelFinal = true;
    finalSteps[finalSteps.length - 1].submodelRepeat = repeatCount;
  }
  return finalSteps;
}

// Fast 3D spatial hash broad-phase adjacency builder (wheel-aware & rejects smooth side-wall grazing + concave AABB cutouts!)
function buildSpatialAdjacency(parts: any, boxes: any, roles: any, sideCaps: any = null, subBoxes: any = null, smoothTopFlags: any = null) {
  const n = parts.length;
  const caps = sideCaps || parts.map((p: any, i: any) => canConnectSideways(p, roles[i]));
  const subs = subBoxes || parts.map((p: any) => computeWorldSubBoxes(p));
  const smoothTops = smoothTopFlags || parts.map((p: any, i: any) => isSmoothStudlessTopPart(p, boxes[i], roles[i], caps[i]));
  const topStuds = parts.map((p: any, i: any) => computePartUpwardStuds(p, boxes[i], roles[i]));
  const bottomFoots = parts.map((p: any, i: any) => computePartBottomFootprint(p, boxes[i], roles[i]));
  const adj = Array.from({ length: n }, (): any[] => []);
  const cellSize = 80;
  const pad = 12;
  const cells = new Map<any, any>();
  const oversized: any[] = [];

  for (let i = 0; i < n; i++) {
    const b = boxes[i];
    const minCx = Math.floor((b.min[0] - pad) / cellSize);
    const maxCx = Math.floor((b.max[0] + pad) / cellSize);
    const minCy = Math.floor((b.min[1] - pad) / cellSize);
    const maxCy = Math.floor((b.max[1] + pad) / cellSize);
    const minCz = Math.floor((b.min[2] - pad) / cellSize);
    const maxCz = Math.floor((b.max[2] + pad) / cellSize);
    const cellCount = (maxCx - minCx + 1) * (maxCy - minCy + 1) * (maxCz - minCz + 1);
    if (cellCount > 256) {
      oversized.push(i);
      continue;
    }
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cy = minCy; cy <= maxCy; cy++) {
        for (let cz = minCz; cz <= maxCz; cz++) {
          const key = `${cx},${cy},${cz}`;
          let bucket = cells.get(key);
          if (!bucket) { bucket = []; cells.set(key, bucket); }
          bucket.push(i);
        }
      }
    }
  }

  const tested = new Set<any>();
  const testPair = (i: any, j: any) => {
    const lo = i < j ? i : j;
    const hi = i < j ? j : i;
    const pk = lo * n + hi;
    if (tested.has(pk)) return;
    tested.add(pk);
    if (boxesPhysicallyTouch(
      boxes[lo], boxes[hi],
      roles[lo], roles[hi],
      caps[lo], caps[hi],
      subs[lo], subs[hi],
      smoothTops[lo], smoothTops[hi],
      topStuds[lo], topStuds[hi],
      bottomFoots[lo], bottomFoots[hi],
    )) {
      adj[lo].push(hi);
      adj[hi].push(lo);
    }
  };

  for (const bucket of cells.values()) {
    for (let a = 0; a < bucket.length; a++) {
      for (let b = a + 1; b < bucket.length; b++) {
        testPair(bucket[a], bucket[b]);
      }
    }
  }
  for (const oi of oversized) {
    for (let j = 0; j < n; j++) {
      if (oi !== j) testPair(oi, j);
    }
  }

  // Pass 1: Fallback for any isolated wheel/detail whose axle wasn't tagged wheel_holder: connect to nearest structural/axle neighbor
  const fallbackDist = new Float64Array(n);
  fallbackDist.fill(-1);
  for (let i = 0; i < n; i++) {
    parts[i]._detachedGap = 0;
    parts[i]._floatHeight = 0;
    if (adj[i].length > 0) continue;
    let bestJ = -1, bestD = 12, bestVert = false;
    for (let j = 0; j < n; j++) {
      if (i === j || roles[j] === 'wheel') continue;
      const gx = Math.max(0, boxes[i].min[0]-boxes[j].max[0], boxes[j].min[0]-boxes[i].max[0]);
      const gy = Math.max(0, boxes[i].min[1]-boxes[j].max[1], boxes[j].min[1]-boxes[i].max[1]);
      const gz = Math.max(0, boxes[i].min[2]-boxes[j].max[2], boxes[j].min[2]-boxes[i].max[2]);
      if (Math.hypot(gx, gy, gz) >= bestD + 0.01) continue;
      const { gap: d, hasVerticalOverlap: vert } = minSubBoxGap(boxes[i], boxes[j], subs[i], subs[j]);
      if (d < bestD - 1e-4 || (Math.abs(d - bestD) <= 1e-4 && vert && !bestVert)) {
        bestD = d; bestJ = j; bestVert = vert;
      }
    }
    if (bestJ >= 0) {
      adj[i].push(bestJ); adj[bestJ].push(i);
      fallbackDist[i] = bestD;
    } else {
      fallbackDist[i] = Infinity;
    }
  }

  // Pass 2: Ground-aware floating/weak-connection classification.
  // Standalone pieces resting on the model's ground plane (e.g., loose props/accessories)
  // are NOT flagged as floating; only pieces actually elevated above ground are flagged.
  if (n > 1) {
    const groundY = computeGroundPlaneY(boxes, (idx: any) => adj[idx].length > 0);
    for (let i = 0; i < n; i++) {
      if (fallbackDist[i] < 0) continue;
      const res = classifyDetachedPart({
        box: boxes[i],
        groundY,
        nearestGapLdu: fallbackDist[i],
        isWheel: roles[i] === 'wheel',
      });
      parts[i]._detachedGap = res.detachedGap;
      parts[i]._floatHeight = res.floatHeight;
    }
  }

  // Pass 3: Bridge small non-figure sub-assemblies (e.g., 2–16 part bogies, pantographs, headlights, mirrors)
  // that have a tiny CAD clearance gap (<= 12 LDU) to the main structure so they never detach during subdivision.
  const compVisited = new Uint8Array(n);
  const subComps: any[] = [];
  for (let i = 0; i < n; i++) {
    if (compVisited[i] || roles[i] === 'figure') continue;
    const comp: any[] = [];
    const q = [i];
    compVisited[i] = 1;
    let head = 0;
    while (head < q.length) {
      const u = q[head++];
      comp.push(u);
      for (const v of adj[u]) {
        if (!compVisited[v] && roles[v] !== 'figure') {
          compVisited[v] = 1;
          q.push(v);
        }
      }
    }
    subComps.push(comp);
  }
  if (subComps.length > 1) {
    subComps.sort((a: any, b: any) => b.length - a.length);
    const compIdOf = new Int32Array(n).fill(-1);
    subComps.forEach((comp: any, cid: any) => {
      for (const u of comp) compIdOf[u] = cid;
    });
    for (let cid = 1; cid < subComps.length; cid++) {
      const comp = subComps[cid];
      if (comp.length > 16) continue;
      let bestU = -1, bestV = -1, bestD = 12, bestVert = false;
      for (const u of comp) {
        const bu = boxes[u];
        for (let v = 0; v < n; v++) {
          if (compIdOf[v] < 0 || compIdOf[v] === cid || roles[v] === 'wheel' || roles[v] === 'figure') continue;
          const bv = boxes[v];
          const gx = Math.max(0, bu.min[0] - bv.max[0], bv.min[0] - bu.max[0]);
          const gy = Math.max(0, bu.min[1] - bv.max[1], bv.min[1] - bu.max[1]);
          const gz = Math.max(0, bu.min[2] - bv.max[2], bv.min[2] - bu.max[2]);
          if (Math.hypot(gx, gy, gz) >= bestD + 0.01) continue;
          const { gap: d, hasVerticalOverlap: vert } = minSubBoxGap(bu, bv, subs[u], subs[v]);
          if (d < bestD - 1e-4 || (Math.abs(d - bestD) <= 1e-4 && vert && !bestVert)) {
            bestD = d; bestU = u; bestV = v; bestVert = vert;
          }
        }
      }
      if (bestU >= 0 && bestV >= 0) {
        adj[bestU].push(bestV);
        adj[bestV].push(bestU);
        const targetCid = compIdOf[bestV];
        for (const u of comp) compIdOf[u] = targetCid;
      }
    }
  }
  return adj;
}

function hasEmbeddedAxleHole(pid: any) {
  const k = normId(pid);
  const lines = embeddedDatRaw.get(k) || userLibRaw.get(k);
  if (!lines) return false;
  return lines.some((l: any) => /axlehol/i.test(l));
}

function prepareSubdivisionData(parsed: any) {
  const parts = parsed.parts;
  const boxes = parts.map((p: any) => computeWorldBox(p));
  const subBoxes = parts.map((p: any) => computeWorldSubBoxes(p));
  const roles = parts.map((p: any) => classifyPartRole(p));
  const sideCaps = parts.map((p: any, i: any) => canConnectSideways(p, roles[i]));
  const adjacency = buildSpatialAdjacency(parts, boxes, roles, sideCaps, subBoxes);
  const {
    groups: minifigGroups,
    claimed: mfClaimed,
  } = extractMinifigureGroups(parts, boxes, (pid: any) => resolvePart(pid).name, adjacency);
  const inputs = parts.map((p: any, index: any) => {
    const def = resolvePart(p.p);
    const m = p.m || R_ID;
    const isUpright = Math.abs(m[4]) >= 0.7;
    const isInverted = m[4] <= -0.7;
    const lastSub = p.subChain && p.subChain.length > 0 ? p.subChain[p.subChain.length - 1] : null;
    const compiled = compileEmbeddedDat(p.p);
    const studHints = deriveCompiledPartStudHints(def.name, compiled, def);
    const flags = classifySubdivisionPartFlags(normId(p.p), def.name, boxes[index], {
      ...studHints,
      hasEmbeddedAxleHole: hasEmbeddedAxleHole(p.p),
      isSidewaysCapable: sideCaps[index] !== 'none',
      isUpright,
      isInverted,
    });
    return {
      index,
      id: p.id,
      partId: normId(p.p),
      partName: def.name,
      colorId: p.c,
      box: boxes[index],
      ...flags,
      isMinifig: Boolean(mfClaimed[index]),
      submodelKey: p.sub || undefined,
      submodelInstanceId: lastSub ? String(lastSub.instId) : undefined,
    };
  });
  return { boxes, roles, adjacency, inputs, mfClaimed, minifigGroups };
}

function extractTargetBoxesForMinifig(partsList: any) {
  const out: any[] = [];
  for (const p of partsList || []) {
    if (p.children && p.children.length > 0) {
      for (const ch of p.children) {
        out.push({
          box: computeLeafWorldBox(ch),
          role: classifyMinifigLeafRole(ch.p, resolvePart(ch.p).name),
        });
      }
    } else {
      out.push({
        box: computeLeafWorldBox(p),
        role: classifyMinifigLeafRole(p.p, resolvePart(p.p).name),
      });
    }
  }
  return out;
}

function appendOccluderBoxes(partsList: any, out: any) {
  for (const p of partsList || []) {
    if (p.children && p.children.length > 0) {
      for (const ch of p.children) {
        const col = resolveColorInfo(ch.c);
        const subBoxes = computeWorldSubBoxes(ch);
        out.push({
          box: computeLeafWorldBox(ch),
          transparent: Boolean(col && typeof col.alpha === 'number' && col.alpha < 0.99),
          ...(subBoxes && subBoxes.length > 1 ? { subBoxes } : {}),
        });
      }
    } else {
      const col = resolveColorInfo(p.c);
      const subBoxes = computeWorldSubBoxes(p);
      out.push({
        box: computeLeafWorldBox(p),
        transparent: Boolean(col && typeof col.alpha === 'number' && col.alpha < 0.99),
        ...(subBoxes && subBoxes.length > 1 ? { subBoxes } : {}),
      });
    }
  }
}

function getActivePageLayoutAspect() {
  try {
    const dims = computePageFrameDimensions();
    if (dims && dims.widthIn > 0 && dims.heightIn > 0) {
      const ctx = buildSmartAutoPageContext({
        pageWidthIn: dims.widthIn,
        pageHeightIn: dims.heightIn,
        density: deps.state.density,
        hasSubmodelIntro: false,
      });
      if (ctx.gridWidthIn > 0 && ctx.gridHeightIn > 0) {
        return ctx.gridWidthIn / ctx.gridHeightIn;
      }
      return dims.widthIn / dims.heightIn;
    }
  } catch {
    // Fallback before state is initialized
  }
  return 1.38;
}

// Globally optimizes step-to-step cameras across every build section, bag chain, join sequence,
// and submodel using orthographic ray-AABB occlusion + Viterbi DP smoothing (preventing needless
// spinning and 1-step ping-pongs), aligns elongated models with the active page layout aspect
// ratio, keeps minifigure placement steps unobstructed, and synchronizes all rotation cue badges.
function optimizeManualStepCameras(chapters: any, targetAspect = getActivePageLayoutAspect()) {
  const safeTargetAspect =
    typeof targetAspect === 'number' && Number.isFinite(targetAspect) && targetAspect > 0.1
      ? targetAspect
      : null;

  const optimizeStepList = (steps: any, outSplits: Map<any, { visibleParts: any[]; hiddenParts: any[] }> | null = null) => {
    // Compute the optimal layout-aligned canonical 3/4 base azimuth once for the whole sequence
    // so both normal build steps and minifigure placements share one steady, page-aligned frame.
    let seqBaseAzimuth = 38;
    if (safeTargetAspect) {
      const seqBoxes: any[] = [];
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        if (s.isStandaloneFigure || s.isMinifigPoseStep) continue;
        for (const p of s.parts || []) {
          seqBoxes.push(computeWorldBox(p));
        }
      }
      if (seqBoxes.length > 0) {
        seqBaseAzimuth = computeLayoutAlignedCanonicalAzimuth(seqBoxes, safeTargetAspect, 30);
      }
    }

    const allOccluders: any[] = [];
    let builtBounds: any = null;
    let lastModelCam: any = null;

    let pendingSteps: any[] = [];
    let pendingInputs: any[] = [];

    const flushPendingRun = () => {
      if (pendingSteps.length === 0) return;
      const chosenList = optimizeStudioStepCameraSequence(pendingInputs, {
        initialCamera: lastModelCam,
        targetAspect: safeTargetAspect,
        baseAzimuthDeg: seqBaseAzimuth,
      });
      for (let k = 0; k < pendingSteps.length; k++) {
        const s = pendingSteps[k];
        const ch = chosenList[k];
        s.side = ch.side;
        s.corner = ch.corner;
        s.az = ch.az;
        s.el = ch.el;
        s.canonicalBaseAz = seqBaseAzimuth;
        s.cue = lastModelCam ? computeStudioRotationCue(lastModelCam, ch) : 'none';
        lastModelCam = { side: ch.side, corner: ch.corner, az: ch.az, el: ch.el };
        if (
          outSplits &&
          Array.isArray(s.parts) &&
          s.parts.length >= 2 &&
          !s.attachedSubmodel &&
          !s.attachedMinifig &&
          !s.subassembly &&
          !s.isStandaloneFigure &&
          !s.isMinifigPoseStep &&
          !s.isHingePoseStep &&
          !(s.defaultPartOffsets && Object.keys(s.defaultPartOffsets).length > 0) &&
          !s.parts.some((p: any) => p.children && p.children.length > 0)
        ) {
          const partBoxes = s.parts.map((p: any) => computeLeafWorldBox(p));
          const partSplit = partitionMixedVisibilityStepParts(
            partBoxes,
            pendingInputs[k].occludersBefore,
            pendingInputs[k].occluderCountBefore ?? pendingInputs[k].occludersBefore.length,
            ch,
            seqBaseAzimuth,
          );
          if (partSplit) {
            outSplits.set(s, {
              visibleParts: partSplit.visibleIndices.map((idx) => s.parts[idx]),
              hiddenParts: partSplit.hiddenIndices.map((idx) => s.parts[idx]),
            });
          }
        }
      }
      if (pendingSteps.length >= 2) {
        const proximityOrder = computeCameraProximityStepOrder(
          pendingSteps.map((s: any, k: any) => ({
            stepBoxes: pendingInputs[k].stepBoxes,
            occludersBefore: pendingInputs[k].occludersBefore,
            occluderCountBefore: pendingInputs[k].occluderCountBefore,
            camera: { side: s.side, corner: s.corner, az: s.az, el: s.el },
            cue: s.cue || 'none',
            reorderable: Boolean(
              !s.attachedSubmodel &&
              !s.attachedMinifig &&
              !s.subassembly &&
              !s.isStandaloneFigure &&
              !s.isMinifigPoseStep &&
              !(s.defaultPartOffsets && Object.keys(s.defaultPartOffsets).length > 0) &&
              !(s.callouts && s.callouts.length > 0) &&
              !(s.substeps && s.substeps.length > 0) &&
              Array.isArray(s.parts) &&
              s.parts.length > 0,
            ),
          })),
        );
        if (proximityOrder.some((idx: any, k: any) => idx !== k)) {
          const origParts = pendingSteps.map((s: any) => s.parts);
          for (let k = 0; k < pendingSteps.length; k++) {
            if (proximityOrder[k] !== k) {
              pendingSteps[k].parts = origParts[proximityOrder[k]];
            }
          }
        }
      }
      pendingSteps = [];
      pendingInputs = [];
    };

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      if (step.isStandaloneFigure || step.isMinifigPoseStep) continue;

      if (step.attachedMinifig) {
        flushPendingRun();
        const prevCam = lastModelCam || {
          ...DEFAULT_STUDIO_CAMERA,
          az: seqBaseAzimuth,
        };
        const targets = extractTargetBoxesForMinifig(step.parts);
        const chosen = chooseMinifigPlacementCamera(
          targets,
          allOccluders,
          step.attachedMinifig.worldForward,
          prevCam,
          {
            targetAspect: safeTargetAspect,
            baseAzimuthDeg: seqBaseAzimuth,
          },
        );
        step.side = chosen.side;
        step.corner = chosen.corner;
        step.az = chosen.az;
        step.el = chosen.el;
        step.canonicalBaseAz = seqBaseAzimuth;
        step.cue = lastModelCam ? chosen.cue : 'none';
        lastModelCam = {
          side: chosen.side,
          corner: chosen.corner,
          az: chosen.az,
          el: chosen.el,
        };
        const beforeLen = allOccluders.length;
        appendOccluderBoxes(step.parts, allOccluders);
        for (let k = beforeLen; k < allOccluders.length; k++) {
          builtBounds = expandBoundsWithBox(builtBounds, allOccluders[k].box);
        }
      } else if (step.isHingePoseStep && step.hingePose) {
        flushPendingRun();
        const refAz = lastModelCam?.az ?? seqBaseAzimuth;
        const hingeAxis = step.hingePose.axis || step.hingePose.indicators?.[0]?.axis || [1, 0, 0];
        const profileCam = computeHingeSideProfileCamera(hingeAxis, refAz);
        step.side = profileCam.side;
        step.corner = lastModelCam?.corner || DEFAULT_STUDIO_CAMERA.corner;
        step.az = profileCam.az;
        step.el = profileCam.el;
        step.canonicalBaseAz = seqBaseAzimuth;
        step.cue = 'none';
        const activeParts = Array.isArray(step.hingePose.posedParts) ? step.hingePose.posedParts : step.parts;
        const beforeLen = allOccluders.length;
        appendOccluderBoxes(activeParts, allOccluders);
        for (let k = beforeLen; k < allOccluders.length; k++) {
          builtBounds = expandBoundsWithBox(builtBounds, allOccluders[k].box);
        }
      } else {
        const occluderCountBefore = allOccluders.length;
        const builtBoundsBefore = builtBounds;
        const activeParts = (step.isHingePoseStep && step.hingePose?.posedParts)
          ? step.hingePose.posedParts
          : step.parts;
        const stepOccs: any[] = [];
        appendOccluderBoxes(activeParts, stepOccs);
        const stepBoxes = stepOccs.map((o: any) => o.box);

        const isSubmodelAttach = Boolean(step.attachedSubmodel);
        let shiftedStepBoxes: any;
        if (isSubmodelAttach && step.defaultPartOffsets) {
          shiftedStepBoxes = [];
          for (const p of step.parts || []) {
            const off = step.defaultPartOffsets[p.id];
            const ox = off ? (off.x || 0) : 0;
            const oy = off ? (off.y || 0) : 0;
            const oz = off ? (off.z || 0) : 0;
            if (p.children && p.children.length > 0) {
              for (const ch of p.children) {
                const b = computeLeafWorldBox(ch);
                shiftedStepBoxes.push({
                  min: [b.min[0] + ox, b.min[1] + oy, b.min[2] + oz],
                  max: [b.max[0] + ox, b.max[1] + oy, b.max[2] + oz],
                  center: [b.center[0] + ox, b.center[1] + oy, b.center[2] + oz],
                });
              }
            } else {
              const b = computeLeafWorldBox(p);
              shiftedStepBoxes.push({
                min: [b.min[0] + ox, b.min[1] + oy, b.min[2] + oz],
                max: [b.max[0] + ox, b.max[1] + oy, b.max[2] + oz],
                center: [b.center[0] + ox, b.center[1] + oy, b.center[2] + oz],
              });
            }
          }
        }

        const engagedSideNormals: any[] = [];
        const exposedSideStudNormals: any[] = [];
        if (step.isHingePoseStep && Array.isArray(step.hingePose?.tangent)) {
          const [tx, , tz] = step.hingePose.tangent;
          if (Math.hypot(tx, tz) > 0.1) {
            engagedSideNormals.push([-tx, 0, -tz]);
          }
        } else if (!isSubmodelAttach && !step.isHingePoseStep) {
          const collectLeafSideNormals = (leaf: any) => {
            const role = classifyPartRole(leaf);
            const m = leaf.m || R_ID;
            if (role !== 'wheel' && role !== 'axle' && role !== 'pin' && role !== 'figure') {
              const localUp = xformNorm([0, 1, 0], m, 0);
              if (Math.abs(localUp[1]) < 0.7) {
                engagedSideNormals.push([localUp[0], localUp[1], localUp[2]]);
              }
            }
            const compiled = compileEmbeddedDat(leaf.p);
            if (compiled && compiled.studs && compiled.studs.length > 0 && compiled.studs.length <= 512) {
              for (let si = 0; si < compiled.studs.length; si++) {
                const st = compiled.studs[si];
                const wn = xformNorm([st[3], st[4], st[5]], m, 0);
                if (Math.abs(wn[1]) < 0.7) {
                  exposedSideStudNormals.push([wn[0], wn[1], wn[2]]);
                }
              }
            }
          };
          for (const p of step.parts || []) {
            if (p.children && p.children.length > 0) {
              for (const ch of p.children) collectLeafSideNormals(ch);
            } else {
              collectLeafSideNormals(p);
            }
          }
        }

        pendingSteps.push(step);
        pendingInputs.push({
          stepBoxes,
          occludersBefore: allOccluders,
          occluderCountBefore,
          builtBoundsBefore,
          isSectionAttach: Boolean(step.attachedSubmodel?.isSectionAttach),
          isSubmodelAttach,
          shiftedStepBoxes,
          ...(engagedSideNormals.length > 0 ? { engagedSideNormals } : {}),
          ...(exposedSideStudNormals.length > 0 ? { exposedSideStudNormals } : {}),
          forceSide: step.isUpsideDownUndersideStep ? 'bottom' : (step.keepUpright ? 'top' : undefined),
        });

        for (let k = 0; k < stepOccs.length; k++) {
          allOccluders.push(stepOccs[k]);
          builtBounds = expandBoundsWithBox(builtBounds, stepOccs[k].box);
        }
      }
    }

    flushPendingRun();
  };

  // 1. Group each continuous submodel or main/bag/join sequence by kind + sectionId
  //    so split submodel continuation chunks optimize together as one unified step sequence.
  const sectionSteps = new Map<any, any>();
  for (const ch of chapters) {
    if (ch.kind === 'minifigure') continue;
    const secKey = ch.kind === 'submodel'
      ? `submodel:${ch.sectionId || ch.id}`
      : `main:${ch.sectionId || ch.id}`;
    if (!sectionSteps.has(secKey)) sectionSteps.set(secKey, []);
    const list = sectionSteps.get(secKey);
    for (const s of ch.steps || []) list.push(s);
  }

  // 2. Optimize each continuous sequence as one unified step sequence, splitting any
  //    multi-part step where severely occluded parts were mixed with visible front parts.
  const allSplits = new Map<any, { visibleParts: any[]; hiddenParts: any[] }>();
  for (const list of sectionSteps.values()) {
    optimizeStepList(list, allSplits);
  }
  if (allSplits.size > 0) {
    const affectedSecKeys = new Set<string>();
    for (const ch of chapters) {
      if (ch.kind === 'minifigure' || !Array.isArray(ch.steps)) continue;
      let changed = false;
      const nextSteps: any[] = [];
      for (const s of ch.steps) {
        const sp = allSplits.get(s);
        if (sp) {
          s.parts = sp.visibleParts;
          nextSteps.push(s);
          nextSteps.push({
            ...s,
            id: `${s.id}_vis`,
            parts: sp.hiddenParts,
            isSubmodelFinal: false,
            submodelRepeat: undefined,
          });
          changed = true;
        } else {
          nextSteps.push(s);
        }
      }
      if (changed) {
        ch.steps = nextSteps;
        const secKey = ch.kind === 'submodel'
          ? `submodel:${ch.sectionId || ch.id}`
          : `main:${ch.sectionId || ch.id}`;
        affectedSecKeys.add(secKey);
      }
    }
    // Renumber affected sections and re-run Viterbi so newly split steps get unobstructed views
    for (const secKey of affectedSecKeys) {
      const rebuilt: any[] = [];
      let num = 0;
      for (const ch of chapters) {
        if (ch.kind === 'minifigure') continue;
        const k = ch.kind === 'submodel'
          ? `submodel:${ch.sectionId || ch.id}`
          : `main:${ch.sectionId || ch.id}`;
        if (k !== secKey) continue;
        for (const s of ch.steps || []) {
          num++;
          s.num = num;
          rebuilt.push(s);
        }
      }
      optimizeStepList(rebuilt, null);
    }
  }

  // 2.5. Post-Viterbi same-camera small-step merge pass: combine nearby 1–2 piece steps
  //      (adjacent or skipping up to 2 physically independent intervening steps) when they
  //      remain clearly unobstructed and within LEGO cognitive budget, then re-sync cameras.
  {
    const secOccluders = new Map<string, any[]>();
    const mergedSecKeys = new Set<string>();
    for (const ch of chapters) {
      if (ch.kind === 'minifigure' || !Array.isArray(ch.steps) || ch.steps.length === 0) continue;
      const secKey = ch.kind === 'submodel'
        ? `submodel:${ch.sectionId || ch.id}`
        : `main:${ch.sectionId || ch.id}`;
      if (!secOccluders.has(secKey)) secOccluders.set(secKey, []);
      const baseOccs = secOccluders.get(secKey)!;

      if (ch.steps.length >= 2) {
        const mergeInputs = ch.steps.map((s: any, idx: number) => {
          const activeParts = (s.isHingePoseStep && s.hingePose?.posedParts)
            ? s.hingePose.posedParts
            : (s.parts || []);
          const isPlainStep = Boolean(
            !s.attachedSubmodel &&
            !s.attachedMinifig &&
            !s.subassembly &&
            !s.isStandaloneFigure &&
            !s.isMinifigPoseStep &&
            !s.isHingePoseStep &&
            !s.isSubmodelFinal &&
            !(s.defaultPartOffsets && Object.keys(s.defaultPartOffsets).length > 0) &&
            !(s.callouts && s.callouts.length > 0) &&
            !(s.substeps && s.substeps.length > 0) &&
            Array.isArray(s.parts) &&
            s.parts.length > 0 &&
            !s.parts.some((p: any) => p.children && p.children.length > 0),
          );
          let stepBoxes: any[];
          let stepColors: Array<number | string | undefined> | undefined;
          if (isPlainStep) {
            stepBoxes = s.parts.map((p: any) => computeLeafWorldBox(p));
            stepColors = s.parts.map((p: any) => p.c);
          } else {
            const stepOccs: any[] = [];
            appendOccluderBoxes(activeParts, stepOccs);
            stepBoxes = stepOccs.map((o: any) => o.box);
          }
          // Protect Step 1 foundation when nothing has been built yet in this section
          const isInitialFoundation = idx === 0 && baseOccs.length === 0;
          return {
            stepBoxes,
            ...(stepColors ? { stepColors } : {}),
            partCount: Array.isArray(s.parts) ? s.parts.length : 0,
            camera: {
              side: (s.side || 'top') as 'top' | 'bottom',
              corner: (s.corner || DEFAULT_STUDIO_CAMERA.corner),
              az: typeof s.az === 'number' ? s.az : DEFAULT_STUDIO_CAMERA.az,
              el: typeof s.el === 'number' ? s.el : DEFAULT_STUDIO_CAMERA.el,
            },
            mergeable: isPlainStep && !isInitialFoundation,
            isPoseBarrier: Boolean(s.isHingePoseStep || s.isStandaloneFigure || s.isMinifigPoseStep),
          };
        });

        const stepPartInfos = ch.steps.map((s: any) =>
          (Array.isArray(s.parts) ? s.parts : []).map((p: any) => {
            const pid = normId(p.p);
            const def = resolvePart(p.p);
            return { partId: pid, colorId: p.c, partName: def?.name || '', shape: def?.shape };
          }),
        );
        const mergePlan = planPostViterbiSmallStepMerges(mergeInputs, baseOccs, (aIdx, bIdx) => {
          for (const ai of aIdx) {
            for (const bi of bIdx) {
              for (const pa of stepPartInfos[ai]) {
                for (const pb of stepPartInfos[bi]) {
                  if (partsConflictInStep(pa, pb)) return false;
                }
              }
            }
          }
          return true;
        });
        if (mergePlan) {
          ch.steps = mergePlan.map((grp) => {
            const primary = ch.steps[grp[0]];
            if (grp.length > 1) {
              const combinedParts: any[] = [];
              for (const gIdx of grp) {
                for (const p of ch.steps[gIdx].parts || []) combinedParts.push(p);
              }
              primary.parts = combinedParts;
            }
            return primary;
          });
          mergedSecKeys.add(secKey);
        }
      }

      for (const s of ch.steps) {
        if (s.isStandaloneFigure || s.isMinifigPoseStep) continue;
        const activeParts = (s.isHingePoseStep && s.hingePose?.posedParts)
          ? s.hingePose.posedParts
          : (s.parts || []);
        appendOccluderBoxes(activeParts, baseOccs);
      }
    }

    for (const secKey of mergedSecKeys) {
      const rebuilt: any[] = [];
      let num = 0;
      for (const ch of chapters) {
        if (ch.kind === 'minifigure') continue;
        const k = ch.kind === 'submodel'
          ? `submodel:${ch.sectionId || ch.id}`
          : `main:${ch.sectionId || ch.id}`;
        if (k !== secKey) continue;
        for (const s of ch.steps || []) {
          num++;
          s.num = num;
          rebuilt.push(s);
        }
      }
      optimizeStepList(rebuilt, null);
    }
  }

  // 2.6. Final safety net: every earlier pass (sizer, cap pulls, merges, ...) is supposed to
  //      honor the central step-composition constraints, but if any path ever lets a
  //      violating combination through, split it here so the invariant holds across the board.
  {
    const getInfo = (p: any) => {
      if (!p || typeof p.p !== 'string' || typeof p.c !== 'number') return null;
      const def = resolvePart(p.p);
      return { partId: normId(p.p), colorId: p.c, partName: def?.name || '', shape: def?.shape };
    };
    const touchedSecKeys = new Set<string>();
    for (const ch of chapters) {
      if (ch.kind === 'minifigure' || !Array.isArray(ch.steps)) continue;
      const enforced = enforceStepPartConstraints(ch.steps, getInfo);
      if (!enforced.changed) continue;
      ch.steps = enforced.steps;
      touchedSecKeys.add(ch.kind === 'submodel'
        ? `submodel:${ch.sectionId || ch.id}`
        : `main:${ch.sectionId || ch.id}`);
    }
    for (const secKey of touchedSecKeys) {
      const rebuilt: any[] = [];
      let num = 0;
      for (const ch of chapters) {
        if (ch.kind === 'minifigure') continue;
        const k = ch.kind === 'submodel'
          ? `submodel:${ch.sectionId || ch.id}`
          : `main:${ch.sectionId || ch.id}`;
        if (k !== secKey) continue;
        for (const s of ch.steps || []) {
          num++;
          s.num = num;
          rebuilt.push(s);
        }
      }
      optimizeStepList(rebuilt, null);
    }
  }

  // 3. Assign LEGO-style automatic placement offsets & arrows (first steps + hard-to-notice pieces)
  assignAutoPlacementOffsets(chapters);
}

function assignAutoPlacementOffsets(chapters: any) {
  if (!Array.isArray(chapters)) return;
  const computeLeafWorldStuds = (leaf: any, out: any) => {
    const compiled = compileEmbeddedDat(leaf.p);
    if (!compiled || !compiled.studs || compiled.studs.length === 0 || compiled.studs.length > 512) return;
    const m = leaf.m || R_ID;
    const ox = leaf.x || 0, oy = leaf.y || 0, oz = leaf.z || 0;
    for (let i = 0; i < compiled.studs.length; i++) {
      const st = compiled.studs[i];
      const wb = xformPt([st[0], st[1], st[2]], m, ox, oy, oz, 0);
      const wn = xformNorm([st[3], st[4], st[5]], m, 0);
      out.push([wb[0], wb[1], wb[2], wn[0], wn[1], wn[2]]);
    }
  };
  const computeLeafWorldClips = (leaf: any, out: any) => {
    const compiled = compileEmbeddedDat(leaf.p);
    if (!compiled || !compiled.clips || compiled.clips.length === 0 || compiled.clips.length > 64) return;
    const m = leaf.m || R_ID;
    const ox = leaf.x || 0, oy = leaf.y || 0, oz = leaf.z || 0;
    for (let i = 0; i < compiled.clips.length; i++) {
      const cl = compiled.clips[i];
      const wc = xformPt([cl[0], cl[1], cl[2]], m, ox, oy, oz, 0);
      const wg = xformNorm([cl[3], cl[4], cl[5]], m, 0);
      out.push([wc[0], wc[1], wc[2], wg[0], wg[1], wg[2]]);
    }
  };
  const partToInput = (part: any) => {
    const cInfo = resolveColorInfo(part.c) || COLORS[71];
    const rgb = hexToRgb255(cInfo.hex || '#9ca3af', 0);
    const studs: any[] = [];
    const clips: any[] = [];
    if (part.children && part.children.length > 0) {
      for (const ch of part.children) {
        computeLeafWorldStuds(ch, studs);
        computeLeafWorldClips(ch, clips);
      }
    } else {
      computeLeafWorldStuds(part, studs);
      computeLeafWorldClips(part, clips);
    }
    const localUp = (!part.children || part.children.length === 0)
      ? xformNorm([0, 1, 0], part.m || R_ID, 0)
      : undefined;
    const headedShaftDir = getPartWorldHeadedShaftDir(part);
    const subBoxes = computeWorldSubBoxes(part);
    const box = computeWorldBox(part);
    const role = classifyPartRole(part);
    const smoothTop = isSmoothStudlessTopPart(part, box, role, canConnectSideways(part, role));
    return {
      id: part.id,
      box,
      rgb: [rgb[0], rgb[1], rgb[2]],
      sku: `${part.p}:${part.c}`,
      ...(localUp ? { localUp } : {}),
      ...(studs.length > 0 ? { studs } : {}),
      ...(clips.length > 0 ? { clips } : {}),
      ...(headedShaftDir ? { headedShaftDir } : {}),
      ...(subBoxes && subBoxes.length > 1 ? { subBoxes } : {}),
      ...(smoothTop ? { smoothTop: true } : {}),
    };
  };

  const applyToSequence = (steps: any) => {
    if (!Array.isArray(steps) || steps.length === 0) return;
    const inputs = steps.map((step: any) => {
      const hasStructuralOffsets = Boolean(
        step.defaultPartOffsets && Object.keys(step.defaultPartOffsets).length > 0,
      );
      const skip = Boolean(
        step.isStandaloneFigure ||
        step.isMinifigPoseStep ||
        step.isHingePoseStep ||
        step.attachedMinifig ||
        step.attachedSubmodel ||
        step.subassembly ||
        hasStructuralOffsets,
      );
      return {
        id: step.id,
        parts: (step.parts || []).map(partToInput),
        camera: {
          az: typeof step.az === 'number' ? step.az : DEFAULT_STUDIO_CAMERA.az,
          el: typeof step.el === 'number' ? step.el : DEFAULT_STUDIO_CAMERA.el,
          side: (step.side === 'bottom' ? 'bottom' : 'top') as 'top' | 'bottom',
        },
        skip,
      };
    });

    const offsetMap = computeAutoPlacementOffsetsForSequence(inputs);
    const prevPartInputs: any[] = [];
    for (let si = 0; si < steps.length; si++) {
      const step = steps[si];
      const stepInp = inputs[si];
      if (
        ((step.attachedSubmodel && !step.attachedSubmodel.isSectionAttach) || step.subassembly) &&
        step.defaultPartOffsets &&
        stepInp.parts.length > 0 &&
        prevPartInputs.length > 0
      ) {
        const firstOff = step.defaultPartOffsets[stepInp.parts[0].id];
        if (firstOff) {
          const ox = Number(firstOff.x) || 0;
          const oy = Number(firstOff.y) || 0;
          const oz = Number(firstOff.z) || 0;
          const mag = Math.hypot(ox, oy, oz);
          if (mag >= 6) {
            const refined = computeSubassemblyAttachmentOffsets(
              stepInp.parts,
              prevPartInputs,
              [ox / mag, oy / mag, oz / mag],
              Math.round(mag),
              stepInp.camera,
            );
            if (Object.keys(refined.offsets).length > 0) {
              step.defaultPartOffsets = refined.offsets;
            }
          }
        }
      }
      if (
        step.subassembly &&
        Array.isArray(step.subassembly.buildSteps) &&
        step.subassembly.buildSteps.length >= 2
      ) {
        const subStepInputs = step.subassembly.buildSteps.map((bs: any, bi: number) => ({
          id: `${step.id}_sub_${bi}`,
          parts: (bs.parts || []).map(partToInput),
          camera: {
            az: typeof bs.az === 'number' ? bs.az : (typeof step.subassembly.az === 'number' ? step.subassembly.az : 38),
            el: typeof bs.el === 'number' ? bs.el : (typeof step.subassembly.el === 'number' ? step.subassembly.el : 30),
            side: ((bs.side || step.subassembly.side) === 'bottom' ? 'bottom' : 'top') as 'top' | 'bottom',
          },
        }));
        const subOffsetMap = computeAutoPlacementOffsetsForSequence(subStepInputs);
        step.subassembly.buildSteps.forEach((bs: any, bi: number) => {
          const bsOffs = subOffsetMap.get(`${step.id}_sub_${bi}`);
          if (bsOffs && Object.keys(bsOffs).length > 0) {
            bs.autoPartOffsets = bsOffs;
          } else {
            delete bs.autoPartOffsets;
          }
        });
        delete step.subassembly.autoPartOffsets;
      } else if (
        step.subassembly &&
        Array.isArray(step.subassembly.buildParts) &&
        step.subassembly.buildParts.length >= 2
      ) {
        const subCam = {
          az: typeof step.subassembly.az === 'number' ? step.subassembly.az : 38,
          el: typeof step.subassembly.el === 'number' ? step.subassembly.el : 30,
          side: (step.subassembly.side === 'bottom' ? 'bottom' : 'top') as 'top' | 'bottom',
        };
        const subOffsetMap = computeAutoPlacementOffsetsForSequence([
          {
            id: `${step.id}_sub`,
            parts: step.subassembly.buildParts.map(partToInput),
            camera: subCam,
          },
        ]);
        const subOffs = subOffsetMap.get(`${step.id}_sub`);
        if (subOffs && Object.keys(subOffs).length > 0) {
          step.subassembly.autoPartOffsets = subOffs;
        } else {
          delete step.subassembly.autoPartOffsets;
        }
      }
      const autoOffs = offsetMap.get(step.id);
      if (autoOffs && Object.keys(autoOffs).length > 0) {
        step.autoPartOffsets = autoOffs;
      } else {
        delete step.autoPartOffsets;
      }
      if (step.isHingePoseStep && step.hingePose?.posedParts) {
        const posedMap = new Map<any, any>(step.hingePose.posedParts.map((p: any) => [p.id, partToInput(p)]));
        for (let k = 0; k < prevPartInputs.length; k++) {
          const repl = posedMap.get(prevPartInputs[k].id);
          if (repl) prevPartInputs[k] = repl;
        }
      } else {
        for (const pi of stepInp.parts) prevPartInputs.push(pi);
      }
    }
  };

  const sectionSteps = new Map<any, any>();
  for (const ch of chapters) {
    if (ch.kind === 'minifigure') continue;
    const secKey = ch.kind === 'submodel'
      ? `submodel:${ch.sectionId || ch.id}`
      : `main:${ch.sectionId || ch.id}`;
    if (!sectionSteps.has(secKey)) sectionSteps.set(secKey, []);
    const list = sectionSteps.get(secKey);
    for (const s of ch.steps || []) list.push(s);
  }
  for (const list of sectionSteps.values()) {
    applyToSequence(list);
  }
}

// ZERO-FLOATING CHASSIS-FIRST STEP GENERATOR (with dynamic cognitive-budget step sizing, sticky camera-corner selection, duplicate submodels & subdivision chapters!)
function buildManualFromParsed(parsed: any, mode: any, subdivisionPlan: any = null, partialSpec: any = null, stepGenOpts: any = null) {
  const effectiveMethod = normalizeStepGenMethod(stepGenOpts?.method || (mode === 'keep' ? 'keep' : 'auto'));
  const effectivePacing = normalizeStepGenPacing(stepGenOpts?.pacing);
  const isLayerByLayer = effectiveMethod === 'layer_by_layer';
  const layerBandTol = isLayerByLayer ? 8.5 : 12;
  const resolvedStepGenOpts = { method: effectiveMethod, pacing: effectivePacing };
  const parts = parsed.parts;
  const boxes = parts.map((p: any) => computeWorldBox(p));
  const roles = parts.map((p: any) => classifyPartRole(p));
  const claddingFlags = parts.map((p: any, i: any) => isSidewaysCladdingPart(p, boxes[i]));
  const layerY = parts.map((p: any, i: any) => computeBuildLayerY(p, boxes[i]));
  const allPartDescriptors = parts.map((p: any, i: any) => {
    const def = resolvePart(p.p);
    return {
      index: i,
      partId: normId(p.p),
      colorId: p.c,
      sku: `${normId(p.p)}|${p.c}`,
      role: roles[i],
      box: boxes[i],
      layerY: layerY[i],
      isCladding: claddingFlags[i],
      m: p.m || R_ID,
      partName: def?.name || '',
      shape: def?.shape,
    };
  });

  if (!partialSpec && (mode === 'keep' || effectiveMethod === 'keep') && parsed.hasSteps) {
    for (const p of parts) { p._detachedGap = 0; p._floatHeight = 0; }
    const bySub = new Map<any, any>();
    for (const p of parts) {
      const k = cleanSubName(p.sub);
      if (!bySub.has(k)) bySub.set(k, []);
      bySub.get(k).push(p);
    }
    const chapters: any[] = [];
    let globalStep = 0, chIdx = 0;
    for (const [subName, list] of Array.from<any>(bySub.entries()).sort((a: any,b: any) => a[1].length - b[1].length)) {
      chIdx++;
      const byOrig = new Map<any, any>();
      for (const p of list) {
        const k = p.origStep || 0;
        if (!byOrig.has(k)) byOrig.set(k, []);
        byOrig.get(k).push(p);
      }
      const steps = Array.from<any>(byOrig.keys()).sort((a: any,b: any)=>a-b).map((k: any) => ({
        id: `kc${chIdx}_s${++globalStep}`, num: globalStep,
        side: 'top', corner: 'front_right', cue: 'none', parts: byOrig.get(k),
      }));
      chapters.push({ id: `kch_${chIdx}`, name: subName, kind: 'main', sectionId: `ksec_${chIdx}`, steps });
    }
    return { title: parsed.title, subtitle: `${parts.length} pieces · ${globalStep} steps`, chapters, _parsed: parsed, _mode: mode, _subdivisionPlan: null, _stepGenOpts: resolvedStepGenOpts };
  }

  // 1. Build strict physical adjacency graph via 3D spatial hash broad-phase (wheel-aware & rejects smooth side-wall grazing + concave AABB cutouts!)
  const subBoxes = parts.map((p: any) => computeWorldSubBoxes(p));
  const sideCaps = parts.map((p: any, i: any) => canConnectSideways(p, roles[i]));
  const smoothTopFlags = parts.map((p: any, i: any) => isSmoothStudlessTopPart(p, boxes[i], roles[i], sideCaps[i]));
  const adj = buildSpatialAdjacency(parts, boxes, roles, sideCaps, subBoxes, smoothTopFlags);

  // 1.1 Extract compiled LDraw mechanical connectors (studs, anti-studs, Technic holes, clips),
  //     score exact mate counts per edge, and prune flush-only non-mating side edges.
  const partConnectors = parts.map((p: any) => {
    if (p.children && p.children.length > 0) return null;
    const compiled = compileEmbeddedDat(p.p);
    if (!compiled) return null;
    return transformLocalConnectorsToWorld(compiled, [p.x, p.y, p.z], p.m || R_ID);
  });
  const edgeMateCounts = new Map<string, number>();
  for (let u = 0; u < adj.length; u++) {
    const nbs = adj[u];
    const kept: number[] = [];
    for (let k = 0; k < nbs.length; k++) {
      const v = nbs[k];
      const key = edgeMateKey(u, v);
      let mates = edgeMateCounts.get(key);
      if (mates === undefined) {
        const res = countTrueMechanicalMates(
          partConnectors[u],
          partConnectors[v],
          boxes[u],
          boxes[v],
          roles[u],
          roles[v],
        );
        if (res.isFlushNonMating) {
          edgeMateCounts.set(key, 0);
          continue;
        }
        mates = Math.max(1, res.mates);
        edgeMateCounts.set(key, mates);
      } else if (mates === 0) {
        continue;
      }
      kept.push(v);
    }
    if (kept.length !== nbs.length) adj[u] = kept;
  }

  // 1a. Whole-Minifigure Assembly Grouping (NEVER build just a head — and NEVER sweep chairs/seats or furniture into figures!)
  const {
    groups: minifigGroups,
    kinds: mfKinds,
    claimed: mfClaimed,
  } = extractMinifigureGroups(parts, boxes, (pid: any) => resolvePart(pid).name, adj);
  for (let i = 0; i < parts.length; i++) {
    if (mfClaimed[i]) parts[i]._floatHeight = 0;
  }

  // 1b. Automatic Duplicate Submodel Detection (explicit submodels + geometric-only duplicates!)
  const dupGroups = detectDuplicateSubassemblies(parts, boxes, adj, roles).filter((g: any) =>
    !g.instances.some((inst: any) => inst.some((pi: any) => mfClaimed[pi]))
  );
  const partToDup = new Map<any, any>();
  for (const g of dupGroups) {
    g.instances.forEach((inst: any, instIdx: any) => {
      for (const pi of inst) partToDup.set(pi, { group: g, instIdx });
    });
  }

  // 2. Connected components for non-minifigure model parts
  const visited = new Uint8Array(parts.length);
  for (let i = 0; i < parts.length; i++) if (mfClaimed[i]) visited[i] = 1;
  const rawComps: any[] = [];
  for (let i = 0; i < parts.length; i++) {
    if (visited[i]) continue;
    const q = [i], comp: any[] = []; visited[i] = 1;
    while (q.length) {
      const u = q.shift()!; comp.push(u);
      for (const v of adj[u]) if (!visited[v]) { visited[v] = 1; q.push(v); }
    }
    rawComps.push(comp);
  }
  rawComps.sort((a: any, b: any) => b.length - a.length);
  const largeComps = rawComps.filter((c: any) => c.length > 20 || rawComps.length === 1);
  const straySmall = rawComps.filter((c: any) => c.length <= 20 && rawComps.length > 1);
  // Fold tiny stray non-figure clips/bars into the primary model component so they build with the model, not as fake figures!
  if (largeComps.length > 0 && straySmall.length > 0) {
    for (const sc of straySmall) largeComps[0].push(...sc);
  } else if (largeComps.length === 0 && straySmall.length > 0) {
    largeComps.push(straySmall.flat());
  }
  const groupedComps = largeComps.map((c: any, idx: any) => ({
    name: largeComps.length === 1 ? parsed.title : `${parsed.title} · Section ${idx + 1}`,
    indices: c,
  }));

  // 3. Normalize all detected minifigures into canonical standing-up front-facing construction pose,
  //    and prepare their placement transforms to run right before they are placed on the model!
  const hasMainModel = groupedComps.length > 0;
  const normalizedMinifigs = minifigGroups.map((mg: any, mfIdx: any) => {
    const order: Record<string, number> = { legs: 0, torso: 1, head: 2, headgear: 3 };
    const sortedIdx = [...mg.indices].sort((a: any, b: any) =>
      (order[mfKinds[a] || ''] ?? 4) - (order[mfKinds[b] || ''] ?? 4) || boxes[a].min[1] - boxes[b].min[1]
    );
    const worldParts = sortedIdx.map((i: any) => parts[i]);
    const mfId = `mf_${mfIdx + 1}`;
    const norm = normalizeMinifigureForBuild(
      worldParts,
      (pid: any) => resolvePart(pid).name,
      computeWorldBox as any,
      mfId,
    );
    const wMin = [Infinity, Infinity, Infinity], wMax = [-Infinity, -Infinity, -Infinity];
    for (const idx of sortedIdx) {
      for (let k = 0; k < 3; k++) {
        if (boxes[idx].min[k] < wMin[k]) wMin[k] = boxes[idx].min[k];
        if (boxes[idx].max[k] > wMax[k]) wMax[k] = boxes[idx].max[k];
      }
    }
    const worldBox = {
      min: wMin, max: wMax,
      center: [(wMin[0] + wMax[0]) / 2, (wMin[1] + wMax[1]) / 2, (wMin[2] + wMax[2]) / 2],
    };
    return {
      id: mfId,
      name: mg.name || `Minifigure ${mfIdx + 1}`,
      indices: sortedIdx,
      worldParts,
      worldBox,
      ...norm,
    };
  });

  // Assign each minifigure to its closest main-model section so it is posed & placed right onto the model
  const sectionMinifigs = groupedComps.map((): any[] => []);
  const mfMainSectionHostId = new Map<string, string>();
  if (hasMainModel && normalizedMinifigs.length > 0) {
    const mainHostMap = assignMinifigsToHostSections(
      normalizedMinifigs.map((nm: any) => ({ id: nm.id, worldBox: nm.worldBox })),
      groupedComps.map((g: any, secIdx: number) => ({ id: `sec_${secIdx + 1}`, partIndices: g.indices })),
      boxes,
    );
    for (const nm of normalizedMinifigs) {
      const hostId = mainHostMap.get(nm.id) || 'sec_1';
      mfMainSectionHostId.set(nm.id, hostId);
      const secIdx = Math.max(0, Math.min(groupedComps.length - 1, Number(hostId.replace(/^sec_/, '')) - 1 || 0));
      sectionMinifigs[secIdx].push(nm);
    }
  }

  // 4. Emit complete Minifigures chapter FIRST (standing upright, facing camera in front 3/4 view),
  //    then Chassis-First Main Build with pre-placement pose/rotation + placement steps!
  //    (Final placement mode — beginning / section_start / before_placement — is applied cleanly at the end.)
  const chapters: any[] = [];
  const emittedSubChapters = new Set<any>();
  let globalStep = 0, chSeq = 0;

  const emitSubmodelWithNested = (subCh: any, extraProps: any = {}) => {
    const subSecId = extraProps.sectionId || `subsec_${++chSeq}_${subCh.id}`;
    const nestedOwnerSecId = extraProps.ownerSectionId || subSecId;
    const nested = Array.isArray(subCh.nestedSubChapters) ? subCh.nestedSubChapters : [];
    const subSteps = Array.isArray(subCh.steps) ? subCh.steps : [];
    if (nested.length === 0) {
      chapters.push({
        id: `subch_${++chSeq}_${subCh.id}`,
        name: subCh.name,
        kind: 'submodel',
        sectionId: subSecId,
        repeatCount: subCh.repeatCount || 1,
        ...(typeof subCh.pieceCount === 'number' ? { pieceCount: subCh.pieceCount } : {}),
        canonicalParts: subCh.canonicalParts,
        steps: subSteps,
        ...extraProps,
      });
      return;
    }

    // Authentic official LEGO manual flow: emit every nested submodel inline RIGHT BEFORE
    // the parent step that attaches it, so a finished submodel is always attached on the very
    // next step rather than held aside for several unrelated steps.
    const nestedById = new Map<any, any>();
    for (const nch of nested) {
      nestedById.set(nch.id, nch);
      nestedById.set(`${nch.id}_c0`, nch);
    }
    const emittedNested = new Set<any>();
    let curChunk: any[] = [];
    let chunkSeq = 0;
    const flushSubChunk = () => {
      if (curChunk.length === 0) return;
      chapters.push({
        id: `subch_${++chSeq}_${subCh.id}${chunkSeq > 0 ? `_p${chunkSeq + 1}` : ''}`,
        name: subCh.name,
        kind: 'submodel',
        isSectionContinuation: chunkSeq > 0,
        sectionId: subSecId,
        repeatCount: subCh.repeatCount || 1,
        ...(typeof subCh.pieceCount === 'number' ? { pieceCount: subCh.pieceCount } : {}),
        canonicalParts: subCh.canonicalParts,
        steps: curChunk,
        ...extraProps,
      });
      curChunk = [];
      chunkSeq++;
    };
    for (const st of subSteps) {
      const key = st.attachedSubmodel?.subChapterId || st.attachedSubmodel?.id;
      const nch = key ? nestedById.get(key) : null;
      if (nch && !emittedNested.has(nch.id)) {
        flushSubChunk();
        emitSubmodelWithNested(nch, { ownerSectionId: nestedOwnerSecId });
        emittedNested.add(nch.id);
      }
      curChunk.push(st);
    }
    flushSubChunk();
    for (const nch of nested) {
      if (!emittedNested.has(nch.id)) {
        emitSubmodelWithNested(nch, { ownerSectionId: nestedOwnerSecId });
        emittedNested.add(nch.id);
      }
    }
  };

  const mfBuildStepById = new Map<string, any>();
  if (normalizedMinifigs.length > 0) {
    const mfSteps = normalizedMinifigs.map((nm: any, mfIdx: number) => {
      globalStep++;
      const stepObj: any = {
        id: `mf_s${globalStep}`,
        num: globalStep,
        side: MINIFIG_BUILD_CAMERA.side,
        corner: MINIFIG_BUILD_CAMERA.corner,
        az: MINIFIG_BUILD_CAMERA.az,
        el: MINIFIG_BUILD_CAMERA.el,
        cue: 'none',
        isStandaloneFigure: true,
        isMinifigBuildStep: true,
        placedInMain: hasMainModel,
        minifigId: nm.id,
        minifigOrder: mfIdx,
        minifigHostSectionId: mfMainSectionHostId.get(nm.id) || undefined,
        minifigName: nm.name,
        minifigMetrics: nm.metrics,
        parts: nm.canonicalParts,
      };
      mfBuildStepById.set(nm.id, stepObj);
      return stepObj;
    });
    chapters.push({
      id: `ach_${++chSeq}`,
      name: normalizedMinifigs.length === 1 ? 'Minifigure' : 'Minifigures',
      kind: 'minifigure',
      sectionId: 'sec_minifigs',
      steps: mfSteps,
    });
  }

  // Compute horizontal span for adaptive spatial spread guard (stops far-end pieces from grouping on long builds)
  let mMinX = Infinity, mMaxX = -Infinity, mMinZ = Infinity, mMaxZ = -Infinity;
  for (let i = 0; i < parts.length; i++) {
    if (mfClaimed[i]) continue;
    if (boxes[i].min[0] < mMinX) mMinX = boxes[i].min[0];
    if (boxes[i].max[0] > mMaxX) mMaxX = boxes[i].max[0];
    if (boxes[i].min[2] < mMinZ) mMinZ = boxes[i].min[2];
    if (boxes[i].max[2] > mMaxZ) mMaxZ = boxes[i].max[2];
  }
  const modelHorizSpan = isFinite(mMinX) ? Math.max(mMaxX - mMinX, mMaxZ - mMinZ) : 0;
  const adaptiveMaxSpread = modelHorizSpan >= 400 ? 120 : 160;
  const allArticulatedInputs = buildArticulatedPartInputs(parts, boxes, roles);
  const worldHeadedShaftDirs = parts.map((p: any) => {
    const hd = getPartWorldHeadedShaftDir(p);
    return hd ? ([hd[0], hd[1], hd[2]] as const) : null;
  });
  const worldLooseHoleFlags = parts.map((p: any, i: number) =>
    isLooseHoleBearing({
      index: i,
      partId: normId(p.p),
      partName: resolvePart(p.p)?.name || '',
      role: roles[i],
      box: boxes[i],
      isCladding: claddingFlags[i],
    }),
  );

  // Helper: zero-floating chassis-first step generation for any subset of world part indices
  const buildStepsForIndexList = (idxList: any, idPrefix: any, prePlacedSet = new Set<any>(), _maxSpread = adaptiveMaxSpread, initialCam = DEFAULT_STUDIO_CAMERA, bandCameraHints?: Map<number, any>): any => {
    const startGlobalStep = globalStep;
    const placed = new Set<any>(prePlacedSet);
    const remaining = new Set<any>(idxList);
    const outSteps: any[] = [];
    const scopeIndices = Array.from<any>(new Set<any>([...Array.from<any>(prePlacedSet), ...idxList]));
    const { belowMap } = buildVerticalPrereqMap(boxes, adj, roles, claddingFlags, scopeIndices, subBoxes, smoothTopFlags);
    const fastenerGuards = createHorizontalFastenerGuards(boxes, adj, roles, belowMap, scopeIndices);
    const verticalRodGuards = createVerticalRodHostGuards(boxes, adj, roles, belowMap, scopeIndices, claddingFlags);
    const verticalSandwichGuards = createVerticalSandwichGuards(boxes, adj, roles, claddingFlags, scopeIndices, subBoxes, smoothTopFlags);
    const sweptInsertionGuards = createSweptInsertionGuards(boxes, adj, roles, belowMap, scopeIndices, subBoxes, partConnectors);
    const scopePrincipalAxes = computePrincipalAxes2D(scopeIndices.map((i: any) => boxes[i]));
    const scopeFeatureMap = detectGeometricFeatureCommunities(scopeIndices, adj, boxes, edgeMateCounts);
    const snotInputs = new Map<number, any>();
    for (const gi of scopeIndices) {
      const p = parts[gi];
      const def = resolvePart(p.p);
      snotInputs.set(gi, {
        index: gi,
        partId: normId(p.p),
        partName: def?.name || '',
        shape: def?.shape,
        role: roles[gi],
        m: p.m || R_ID,
        box: boxes[gi],
        isCladding: claddingFlags[gi],
        hasChildren: Boolean(p.children && p.children.length > 0),
      });
    }
    const snotAppendages = analyzeSnotAppendages(snotInputs, adj, belowMap, scopeIndices);
    const tallDeferredY = computeTallPartDeferredLayerY(boxes, adj, belowMap, claddingFlags, layerY, scopeIndices);
    const hasDeferredLayer = snotAppendages.deferredLayerY.size > 0 || tallDeferredY.size > 0;
    const scopeLayerY = hasDeferredLayer ? layerY.slice() : layerY;
    const scopeDescriptors = allPartDescriptors.slice();
    for (const gi of scopeIndices) {
      const fid = scopeFeatureMap.get(gi);
      if (fid !== undefined) {
        scopeDescriptors[gi] = { ...scopeDescriptors[gi], featureId: fid };
      }
    }
    for (const [gi, effY] of snotAppendages.deferredLayerY.entries()) {
      if (effY > scopeLayerY[gi]) {
        scopeLayerY[gi] = effY;
        scopeDescriptors[gi] = { ...scopeDescriptors[gi], layerY: effY };
      }
    }
    for (const [gi, effY] of tallDeferredY.entries()) {
      if (effY > scopeLayerY[gi]) {
        scopeLayerY[gi] = effY;
        scopeDescriptors[gi] = { ...scopeDescriptors[gi], layerY: effY };
      }
    }
    for (const [capIdx, supIdx] of snotAppendages.overheadCapPrereqPairs) {
      if (!belowMap[capIdx].includes(supIdx)) belowMap[capIdx].push(supIdx);
    }
    const scopeBounds = computeBoundsFromBoxes(scopeIndices.map((i: any) => boxes[i]));
    let builtBounds = prePlacedSet.size > 0
      ? computeBoundsFromBoxes(Array.from<any>(prePlacedSet).map((i: any) => boxes[i]))
      : null;
    const builtBoxes = Array.from<any>(prePlacedSet).map((i: any) => boxes[i]);
    let activeCam = { ...(initialCam || DEFAULT_STUDIO_CAMERA) };
    let activeFeatureId: number | null = null;
    let localStepCount = 0;

    // Detect compact self-contained inline micro-subassemblies (books, hinged containers/chests,
    // suitcases, laptops) within this step scope so each is built in ONE step with an inline submodel.
    const idxToLocal = new Map<any, any>();
    idxList.forEach((gi: any, li: any) => idxToLocal.set(gi, li));
    const localInlineInputs = idxList.map((gi: any, li: any) => ({
      index: li,
      partId: normId(parts[gi].p),
      partName: resolvePart(parts[gi].p).name || '',
      role: roles[gi],
      box: boxes[gi],
    }));
    const localInlineAdj = idxList.map((gi: any) =>
      (adj[gi] || []).map((nb: any) => idxToLocal.get(nb)).filter((v: any) => v !== undefined)
    );
    const localInlineBelow = idxList.map((gi: any) =>
      (belowMap[gi] || []).map((u: any) => idxToLocal.get(u)).filter((v: any) => v !== undefined)
    );
    const localExcluded = new Set<any>();
    idxList.forEach((gi: any, li: any) => {
      if (partToDup.has(gi) || mfClaimed[gi]) localExcluded.add(li);
    });
    const scopeInlineClusters = detectInlineSubassemblies(
      localInlineInputs,
      localInlineAdj,
      localInlineBelow,
      { excludedIndices: localExcluded },
    );
    const scopePartToInlineSub = new Map<any, any>();
    const scopeInlineMemberSets = new Map<any, any>();
    for (const cl of scopeInlineClusters) {
      const globalMembers = cl.partIndices.map((li: any) => idxList[li]);
      const globalCluster = { ...cl, baseIndex: idxList[cl.baseIndex], partIndices: globalMembers };
      scopeInlineMemberSets.set(cl.id, new Set<any>(globalMembers));
      for (const gi of globalMembers) scopePartToInlineSub.set(gi, globalCluster);
    }

    while (remaining.size > 0) {
      const placedBeforeStep = new Set<any>(placed);
      const isPrereqGrounded = placedBeforeStep.size > 0
        ? createGroundedPrereqChecker(adj, belowMap, placedBeforeStep, remaining)
        : null;
      let frontier: any;
      if (placed.size === 0) {
        const coreNonInline = Array.from<any>(remaining).filter((i: any) => !scopePartToInlineSub.has(i));
        const basePool = coreNonInline.length > 0 ? coreNonInline : Array.from<any>(remaining);
        const nonWheels = basePool.filter((i: any) => roles[i] !== 'wheel' && roles[i] !== 'pin' && !claddingFlags[i] && !snotAppendages.deferredLayerY.has(i) && !belowMap[i].some((u: any) => remaining.has(u)));
        const pool = nonWheels.length > 0 ? nonWheels : basePool;
        pool.sort((a: any, b: any) => scopeLayerY[a] - scopeLayerY[b]);
        const minY = scopeLayerY[pool[0]];
        const lowBand = pool.filter((i: any) => scopeLayerY[i] <= minY + 32);
        lowBand.sort((a: any, b: any) => {
          const sa = (roles[a] === 'structural' || roles[a] === 'wheel_holder' ? 50 : 0) + adj[a].length * 6 - (scopeLayerY[a] - minY) * 0.8;
          const sb = (roles[b] === 'structural' || roles[b] === 'wheel_holder' ? 50 : 0) + adj[b].length * 6 - (scopeLayerY[b] - minY) * 0.8;
          return sb - sa;
        });
        frontier = lowBand;
      } else {
        const rawFrontier = Array.from<any>(remaining).filter((i: any) => adj[i].some((nb: any) => placedBeforeStep.has(nb)));
        const emptyStepSet = new Set<any>();
        const isScopeSandwichBlocked = (i: any): boolean => {
          const inl = scopePartToInlineSub.get(i);
          if (inl) return verticalSandwichGuards.isGroupBlocked(inl.partIndices, placedBeforeStep, remaining);
          return verticalSandwichGuards.isBlocked(i, placedBeforeStep, emptyStepSet, remaining);
        };
        const isScopeRodBlocked = (i: any): boolean => {
          const inl = scopePartToInlineSub.get(i);
          if (inl) return verticalRodGuards.isGroupBlocked(inl.partIndices, placedBeforeStep, remaining);
          return verticalRodGuards.isBlocked(i, placedBeforeStep, remaining);
        };
        const isScopeSweptBlocked = (i: any): boolean => {
          const inl = scopePartToInlineSub.get(i);
          if (inl) return sweptInsertionGuards.isGroupBlocked(inl.partIndices, placedBeforeStep, remaining);
          return sweptInsertionGuards.isBlocked(i, placedBeforeStep, emptyStepSet, remaining);
        };
        const baseUnblocked = rawFrontier.filter((i: any) => {
          if (isCladdingWaitingForUpperSupport(i, claddingFlags, boxes, adj, placedBeforeStep)) return false;
          if (snotAppendages.isWaitingForAnchors(i, placedBeforeStep, remaining)) return false;
          const inl = scopePartToInlineSub.get(i);
          if (inl) {
            const mSet = scopeInlineMemberSets.get(inl.id);
            return !inl.partIndices.some((m: any) =>
              remaining.has(m)
              && !verticalSandwichGuards.hasPlacedAbove(m, placedBeforeStep, remaining)
              && (belowMap[m] || []).some((u: any) => !mSet.has(u) && remaining.has(u) && (isPrereqGrounded as any)(u))
            );
          }
          if (verticalSandwichGuards.hasPlacedAbove(i, placedBeforeStep, remaining)) return true;
          return !belowMap[i].some((u: any) => remaining.has(u) && (isPrereqGrounded as any)(u));
        });
        const physicalUnblocked = baseUnblocked.filter((i: any) =>
          !fastenerGuards.isBlocked(i, placedBeforeStep, emptyStepSet, remaining)
          && !isScopeRodBlocked(i)
          && !isScopeSandwichBlocked(i)
          && !isScopeSweptBlocked(i)
        );
        const sandwichUnblocked = physicalUnblocked.length > 0
          ? physicalUnblocked
          : baseUnblocked.filter((i: any) => !isScopeSandwichBlocked(i) && !isScopeRodBlocked(i));
        const fastenerUnblocked = sandwichUnblocked.length > 0
          ? sandwichUnblocked
          : baseUnblocked.filter((i: any) => !fastenerGuards.isBlocked(i, placedBeforeStep, emptyStepSet, remaining));
        if (fastenerUnblocked.length > 0) {
          frontier = fastenerUnblocked;
        } else if (baseUnblocked.length > 0) {
          frontier = baseUnblocked;
        } else {
          const readyFrontier = rawFrontier.filter((i: any) => !isCladdingWaitingForUpperSupport(i, claddingFlags, boxes, adj, placedBeforeStep) && !snotAppendages.isWaitingForAnchors(i, placedBeforeStep, remaining));
          frontier = readyFrontier.length > 0 ? readyFrontier : rawFrontier;
        }
        if (frontier.length === 0) {
          frontier = Array.from<any>(remaining).sort((a: any, b: any) => scopeLayerY[a] - scopeLayerY[b]);
        }
        const uprightInFrontier = frontier.filter((i: any) => !isStrictDeckUndersidePart(i, boxes, adj, placedBeforeStep));
        if (uprightInFrontier.length > 0 && uprightInFrontier.length < frontier.length) {
          let minUnderY = Infinity;
          for (const i of frontier) {
            if (isStrictDeckUndersidePart(i, boxes, adj, placedBeforeStep) && scopeLayerY[i] < minUnderY) {
              minUnderY = scopeLayerY[i];
            }
          }
          const uprightNearBand = uprightInFrontier.filter((i: any) => scopeLayerY[i] <= minUnderY + 32);
          if (uprightNearBand.length > 0) {
            frontier = uprightNearBand;
          }
        }
        const skuCountsInBand = new Map<any, any>();
        const avoidableOverhangSet = new Set<any>();
        const isScopeExcluded = (idx: number) => scopePartToInlineSub.has(idx);
        for (const idx of frontier) {
          const sku = scopeDescriptors[idx].sku;
          skuCountsInBand.set(sku, (skuCountsInBand.get(sku) || 0) + 1);
          if (
            hasAvoidableOverhang(idx, boxes, adj, placedBeforeStep, remaining, roles, claddingFlags) ||
            findOverhangSupportPartners(idx, placedBeforeStep, remaining, boxes, adj, roles, claddingFlags, belowMap, isScopeExcluded).size > 0
          ) {
            avoidableOverhangSet.add(idx);
          }
        }
        if (bandCameraHints && frontier.length > 0) {
          let minBandY = Infinity;
          for (const fi of frontier) {
            if (scopeLayerY[fi] < minBandY) minBandY = scopeLayerY[fi];
          }
          const hinted = bandCameraHints.get(Math.round(minBandY / 32));
          if (hinted) {
            activeCam = { side: hinted.side, corner: hinted.corner, az: hinted.az, el: hinted.el };
          }
        }
        const refBounds = builtBounds || scopeBounds;
        const frontierOccludedSet = builtBoxes.length >= 3
          ? findCameraOccludedBackSideParts(frontier, boxes, builtBoxes, activeCam)
          : undefined;
        const bridgingCandidatesSet = findComponentBridgingCandidates(frontier, placedBeforeStep, adj);
        const unstableFrontierSet = findUnstableFrontierParts(frontier, placedBeforeStep, boxes, adj, edgeMateCounts, subBoxes);
        frontier.sort((a: any, b: any) => compareFrontierCandidates(scopeDescriptors[a], scopeDescriptors[b], activeCam.corner, refBounds, skuCountsInBand, avoidableOverhangSet, frontierOccludedSet, bridgingCandidatesSet, unstableFrontierSet, activeFeatureId));
      }

      const anchor = frontier[0];
      activeFeatureId = scopeFeatureMap.get(anchor) ?? activeFeatureId;
      const inlineCluster = scopePartToInlineSub.get(anchor);
      if (inlineCluster) {
        const inlineIndices = inlineCluster.partIndices.filter((pi: any) => remaining.has(pi));
        for (const pi of inlineIndices) {
          remaining.delete(pi);
          placed.add(pi);
        }
        const inlineParts = inlineIndices.map((i: any) => parts[i]);
        const inlineBoxes = inlineIndices.map((i: any) => boxes[i]);
        const camChoice = chooseStickyStepCamera(inlineBoxes, builtBoxes, builtBounds, activeCam);
        activeCam = { side: camChoice.side, corner: camChoice.corner, az: camChoice.az, el: camChoice.el };
        for (const b of inlineBoxes) {
          builtBounds = expandBoundsWithBox(builtBounds, b);
          builtBoxes.push(b);
        }
        localStepCount++;
        globalStep++;
        const buildParts = normalizeCanonicalSubParts(inlineParts, `${idPrefix}_${inlineCluster.id}`);
        outSteps.push({
          id: `${idPrefix}_s${globalStep}`,
          num: globalStep,
          side: camChoice.side,
          corner: camChoice.corner,
          az: camChoice.az,
          el: camChoice.el,
          cue: localStepCount === 1 && prePlacedSet.size === 0 ? 'none' : camChoice.cue,
          parts: inlineParts,
          subassembly: {
            name: inlineCluster.name,
            repeatCount: 1,
            direction: 'horizontal',
            asPages: false,
            buildParts,
            instancePartIds: [inlineParts.map((p: any) => p.id)],
          },
        });
        continue;
      }

      const isScopeExcluded = (idx: number) => scopePartToInlineSub.has(idx);
      const hangingIndices = placedBeforeStep.size > 0
        ? (detectHangingSubassembly(anchor, boxes, adj, placedBeforeStep, remaining, roles, claddingFlags, { isExcluded: isScopeExcluded }) ||
           detectArticulatedClipSubassembly(anchor, allArticulatedInputs, adj, placedBeforeStep, remaining, { isExcluded: isScopeExcluded }))
        : null;
      if (
        hangingIndices &&
        !verticalSandwichGuards.isGroupBlocked(hangingIndices, placedBeforeStep, remaining)
      ) {
        for (const pi of hangingIndices) { remaining.delete(pi); placed.add(pi); }
        const hangParts = hangingIndices.map((i: any) => parts[i]);
        const hangBoxes = hangingIndices.map((i: any) => boxes[i]);
        const camChoice = chooseStickyStepCamera(hangBoxes, builtBoxes, builtBounds, activeCam);
        activeCam = { side: camChoice.side, corner: camChoice.corner, az: camChoice.az, el: camChoice.el };
        for (const b of hangBoxes) {
          builtBounds = expandBoundsWithBox(builtBounds, b);
          builtBoxes.push(b);
        }
        localStepCount++;
        globalStep++;
        const hangSubId = `${idPrefix}_hang_${globalStep}`;
        const hangCanonical = normalizeCanonicalSubParts(hangParts, hangSubId);
        const hangSteps = buildLocalSubmodelSteps(hangCanonical, hangSubId, 1);
        outSteps.push({
          id: `${idPrefix}_s${globalStep}`,
          num: globalStep,
          side: camChoice.side,
          corner: camChoice.corner,
          az: camChoice.az,
          el: camChoice.el,
          cue: localStepCount === 1 && prePlacedSet.size === 0 ? 'none' : camChoice.cue,
          parts: hangParts,
          subassembly: {
            name: 'Sub-Assembly',
            repeatCount: 1,
            direction: 'horizontal',
            asPages: false,
            buildParts: hangCanonical,
            instancePartIds: [hangParts.map((p: any) => p.id)],
            ...(typeof hangSteps[0]?.az === 'number' ? { az: hangSteps[0].az } : {}),
            ...(typeof hangSteps[0]?.el === 'number' ? { el: hangSteps[0].el } : {}),
            ...(hangSteps[0]?.side ? { side: hangSteps[0].side } : {}),
          },
        });
        continue;
      }

      const anchorY = scopeLayerY[anchor];
      const anchorConnectedToPrev = placedBeforeStep.size > 0 && adj[anchor].some((nb: any) => placedBeforeStep.has(nb));
      const anchorIsStrictUnderside = placedBeforeStep.size > 0 && isStrictDeckUndersidePart(anchor, boxes, adj, placedBeforeStep);
      const overhangSupportPartners = placedBeforeStep.size > 0 && !anchorIsStrictUnderside
        ? findOverhangSupportPartners(anchor, placedBeforeStep, remaining, boxes, adj, roles, claddingFlags, belowMap, isScopeExcluded)
        : undefined;
      const anchorHasAvoidableOverhang = placedBeforeStep.size > 0 && (
        hasAvoidableOverhang(anchor, boxes, adj, placedBeforeStep, remaining, roles, claddingFlags) ||
        Boolean(overhangSupportPartners && overhangSupportPartners.size > 0)
      );
      const coPlanarFloorPartners = placedBeforeStep.size === 0
        ? findCoPlanarFloorFoundation(anchor, remaining, boxes, adj, roles, claddingFlags, belowMap, isScopeExcluded)
        : undefined;
      const stepLayerIndices = builtBoxes.length >= 3
        ? Array.from<any>(remaining).filter((i: any) => Math.abs(layerY[i] - anchorY) <= 24.5)
        : [];
      const cameraOccludedSet = stepLayerIndices.length > 0
        ? findCameraOccludedBackSideParts(stepLayerIndices, boxes, builtBoxes, activeCam)
        : undefined;
      const stepIndices = selectDynamicStepIndices({
        anchor,
        parts: scopeDescriptors,
        getEligibleCandidates: (placedInStep: any) => {
          const supportSet = placedBeforeStep.size > 0 ? placedBeforeStep : placedInStep;
          return Array.from<any>(remaining).filter((i: any) => {
            if (placedInStep.has(i)) return false;
            if (scopePartToInlineSub.has(i)) return false;
            if (
              placedBeforeStep.size > 0 &&
              ((isHangingFromPlaced(i, boxes, adj, placedBeforeStep, roles, claddingFlags) &&
                detectHangingSubassembly(i, boxes, adj, placedBeforeStep, remaining, roles, claddingFlags, { isExcluded: isScopeExcluded }) !== null) ||
               detectArticulatedClipSubassembly(i, allArticulatedInputs, adj, placedBeforeStep, remaining, { isExcluded: isScopeExcluded }) !== null)
            ) return false;
            const isOverhangPartner = Boolean(overhangSupportPartners && overhangSupportPartners.has(i));
            if (!isOverhangPartner && isCladdingWaitingForUpperSupport(i, claddingFlags, boxes, adj, supportSet)) return false;
            if (!isOverhangPartner && snotAppendages.isWaitingForAnchors(i, supportSet, remaining)) return false;
            if (Math.abs(scopeLayerY[i] - anchorY) > (isOverhangPartner ? 24.5 : layerBandTol)) return false;
            if (fastenerGuards.isBlocked(i, placedBeforeStep, placedInStep, remaining)) return false;
            if (verticalRodGuards.isBlocked(i, placedBeforeStep, remaining)) return false;
            if (verticalSandwichGuards.isBlocked(i, placedBeforeStep, placedInStep, remaining)) return false;
            if (sweptInsertionGuards.isBlocked(i, placedBeforeStep, placedInStep, remaining)) return false;
            if (placedBeforeStep.size > 0) {
              if (isOverhangPartner) return true;
              if (isStrictDeckUndersidePart(i, boxes, adj, placedBeforeStep) !== anchorIsStrictUnderside) return false;
              if (
                !anchorHasAvoidableOverhang &&
                (hasAvoidableOverhang(i, boxes, adj, placedBeforeStep, remaining, roles, claddingFlags) ||
                  findOverhangSupportPartners(i, placedBeforeStep, remaining, boxes, adj, roles, claddingFlags, belowMap, isScopeExcluded).size > 0)
              ) return false;
              if (!verticalSandwichGuards.hasPlacedAbove(i, placedBeforeStep, remaining) && belowMap[i].some((u: any) => !placedBeforeStep.has(u) && (isPrereqGrounded as any)(u))) return false;
            } else {
              if (belowMap[i].length > 0) return false;
              if (coPlanarFloorPartners?.has(i)) return true;
            }
            return isCandidateConnectedForStep(i, anchorConnectedToPrev, adj, placedBeforeStep, placedInStep);
          });
        },
        modelBounds: scopeBounds,
        builtBounds,
        activeCam,
        isFirstStep: localStepCount === 0 && prePlacedSet.size === 0,
        totalPartsInScope: idxList.length,
        coPlanarFloorPartners,
        overhangSupportPartners,
        cameraOccludedSet,
        pacing: effectivePacing,
        layerByLayer: isLayerByLayer,
        principalAxes2D: scopePrincipalAxes,
      });

      const expandedStepIndices = expandTechnicAttachingPartners(
        stepIndices,
        placedBeforeStep,
        remaining,
        boxes,
        adj,
        roles,
        worldHeadedShaftDirs,
        worldLooseHoleFlags,
        isScopeExcluded,
      );

      for (const i of expandedStepIndices) {
        remaining.delete(i);
        placed.add(i);
      }

      const stepBoxes = expandedStepIndices.map((i: any) => boxes[i]);
      const camChoice = chooseStickyStepCamera(stepBoxes, builtBoxes, builtBounds, activeCam);
      activeCam = { side: camChoice.side, corner: camChoice.corner, az: camChoice.az, el: camChoice.el };
      for (const b of stepBoxes) {
        builtBounds = expandBoundsWithBox(builtBounds, b);
        builtBoxes.push(b);
      }

      localStepCount++;
      globalStep++;
      outSteps.push({
        id: `${idPrefix}_s${globalStep}`,
        num: globalStep,
        side: camChoice.side,
        corner: camChoice.corner,
        az: camChoice.az,
        el: camChoice.el,
        cue: localStepCount === 1 && prePlacedSet.size === 0 ? 'none' : camChoice.cue,
        parts: expandedStepIndices.map((i: any) => parts[i]),
      });
    }
    const finalOutSteps = prePlacedSet.size === 0 ? mergeSinglePartFirstStep(outSteps) : outSteps;
    // 2-Pass camera-aligned refinement (#10): if Pass 1's greedy activeCam diverged from
    // the global Viterbi DP camera on >= 2 steps, re-run step grouping once with Viterbi's
    // per-band camera hints so frontier ordering and visibility coherence match the final view.
    if (!bandCameraHints && idxList.length >= 16 && finalOutSteps.length >= 4) {
      const passOccs: any[] = Array.from<any>(prePlacedSet).map((gi: any) => ({
        box: boxes[gi],
        ...(subBoxes[gi] && subBoxes[gi].length > 1 ? { subBoxes: subBoxes[gi] } : {}),
      }));
      let passBuiltBounds = prePlacedSet.size > 0
        ? computeBoundsFromBoxes(Array.from<any>(prePlacedSet).map((gi: any) => boxes[gi]))
        : null;
      const viterbiInputs: any[] = [];
      const stepBands: number[] = [];
      for (let si = 0; si < finalOutSteps.length; si++) {
        const st = finalOutSteps[si];
        const stBoxes = (st.parts || []).map((p: any) => computeWorldBox(p));
        let sumY = 0;
        for (let b = 0; b < stBoxes.length; b++) sumY += stBoxes[b].min[1];
        stepBands.push(Math.round((stBoxes.length > 0 ? sumY / stBoxes.length : 0) / 32));
        viterbiInputs.push({
          stepBoxes: stBoxes,
          occludersBefore: passOccs,
          occluderCountBefore: passOccs.length,
          builtBoundsBefore: passBuiltBounds,
        });
        for (let b = 0; b < stBoxes.length; b++) {
          passOccs.push({ box: stBoxes[b] });
          passBuiltBounds = expandBoundsWithBox(passBuiltBounds, stBoxes[b]);
        }
      }
      const viterbiChosen = optimizeStudioStepCameraSequence(viterbiInputs, {
        initialCamera: initialCam || DEFAULT_STUDIO_CAMERA,
      });
      let divergeCount = 0;
      const hints = new Map<number, any>();
      for (let si = 0; si < finalOutSteps.length; si++) {
        const st = finalOutSteps[si];
        const vc = viterbiChosen[si];
        if (!vc) continue;
        if (vc.corner !== st.corner || vc.side !== st.side) divergeCount++;
        if (!hints.has(stepBands[si])) {
          hints.set(stepBands[si], { side: vc.side, corner: vc.corner, az: vc.az, el: vc.el });
        }
      }
      if (divergeCount >= 2 && hints.size > 0) {
        globalStep = startGlobalStep;
        return buildStepsForIndexList(idxList, idPrefix, prePlacedSet, _maxSpread, initialCam, hints);
      }
    }
    return { steps: finalOutSteps, placed, lastCam: activeCam };
  };

  // 3a-partial. PARTIAL / SUBSECTION STEP REGENERATION (reuses exact buildStepsForIndexList with prePlacedSet!)
  if (partialSpec && Array.isArray(partialSpec.spans)) {
    const regenEpoch = partialSpec.regenEpoch || Date.now().toString(36);
    const subsetIndexToGlobal: number[] | null = Array.isArray(partialSpec.subsetIndexToGlobal)
      ? partialSpec.subsetIndexToGlobal
      : null;
    const spanResults: any[] = [];

    for (let sIdx = 0; sIdx < partialSpec.spans.length; sIdx++) {
      const sp = partialSpec.spans[sIdx];
      const prefix = `pgen_${regenEpoch}_r${sIdx + 1}`;
      const prePlacedSet = new Set<number>(sp.prePlacedIndices || []);
      const targetSet = new Set<number>(sp.targetIndices || []);

      if (mode === 'keep') {
        const byOrig = new Map<number, any[]>();
        for (const gi of sp.targetIndices || []) {
          const p = parts[gi];
          if (!p) continue;
          const k = Number(p.origStep) || 0;
          if (!byOrig.has(k)) byOrig.set(k, []);
          byOrig.get(k)!.push(p);
        }
        const sortedKeys = Array.from(byOrig.keys()).sort((a, b) => a - b);
        const keepSteps = sortedKeys.map((k, idx) => ({
          id: `${prefix}_k${idx + 1}`,
          num: idx + 1,
          side: sp.initialCam?.side || 'top',
          corner: sp.initialCam?.corner || 'front_right',
          cue: 'none',
          parts: byOrig.get(k)!,
        }));
        spanResults.push({
          origStart: sp.origStart,
          origEnd: sp.origEnd,
          outputMode: 'inline',
          sections: [{ name: '', steps: keepSteps, isBag: false }],
        });
        continue;
      }

      if (
        subdivisionPlan
        && subdivisionPlan.strategy !== 'none'
        && Array.isArray(subdivisionPlan.sections)
        && subdivisionPlan.sections.length >= 1
      ) {
        const usedInSpan = new Set<number>();
        const sectionEntries: Array<{ name: string; indices: number[]; isBag: boolean }> = [];
        for (const sec of subdivisionPlan.sections) {
          const rawList: number[] = [];
          if (Array.isArray(sec.repeatPartIndexGroups) && sec.repeatPartIndexGroups.length > 0) {
            for (const grp of sec.repeatPartIndexGroups) {
              for (const idx of grp || []) rawList.push(idx);
            }
          } else {
            for (const idx of sec.partIndices || []) rawList.push(idx);
          }
          const mapped: number[] = [];
          for (const rawIdx of rawList) {
            const gi = subsetIndexToGlobal ? subsetIndexToGlobal[rawIdx] : rawIdx;
            if (gi !== undefined && targetSet.has(gi) && !usedInSpan.has(gi)) {
              usedInSpan.add(gi);
              mapped.push(gi);
            }
          }
          if (mapped.length > 0) {
            sectionEntries.push({
              name: sec.name || `Section ${sectionEntries.length + 1}`,
              indices: mapped,
              isBag: subdivisionPlan.outputMode === 'numbered_bags' || sec.role === 'bag',
            });
          }
        }
        // Any remaining unassigned parts in this span go into the last section (or a single fallback section)
        const leftover: number[] = [];
        for (const gi of sp.targetIndices || []) {
          if (!usedInSpan.has(gi)) {
            usedInSpan.add(gi);
            leftover.push(gi);
          }
        }
        if (leftover.length > 0) {
          if (sectionEntries.length > 0) {
            sectionEntries[sectionEntries.length - 1].indices.push(...leftover);
          } else {
            sectionEntries.push({ name: '', indices: leftover, isBag: false });
          }
        }

        let runningPlaced = new Set<number>(prePlacedSet);
        let runningCam = sp.initialCam || DEFAULT_STUDIO_CAMERA;
        const builtSections: Array<{ name: string; steps: any[]; isBag: boolean }> = [];
        for (let secIdx = 0; secIdx < sectionEntries.length; secIdx++) {
          const entry = sectionEntries[secIdx];
          const res = buildStepsForIndexList(
            entry.indices,
            `${prefix}_sec${secIdx + 1}`,
            runningPlaced,
            adaptiveMaxSpread,
            runningCam,
          );
          runningPlaced = res.placed;
          runningCam = res.lastCam || runningCam;
          if (res.steps.length > 0) {
            builtSections.push({ name: entry.name, steps: res.steps, isBag: entry.isBag });
          }
        }
        spanResults.push({
          origStart: sp.origStart,
          origEnd: sp.origEnd,
          outputMode: subdivisionPlan.outputMode === 'numbered_bags' ? 'numbered_bags' : 'modular_chapters',
          sections: builtSections,
        });
        continue;
      }

      // Single Continuous Build for this span
      const res = buildStepsForIndexList(
        sp.targetIndices || [],
        prefix,
        prePlacedSet,
        adaptiveMaxSpread,
        sp.initialCam || DEFAULT_STUDIO_CAMERA,
      );
      spanResults.push({
        origStart: sp.origStart,
        origEnd: sp.origEnd,
        outputMode: 'inline',
        sections: [{ name: '', steps: res.steps, isBag: false }],
      });
    }

    return { spanResults };
  }

  // 3b. SUBDIVISION PLAN EXECUTION (Modular Halves / Floors / Modules + Connect, OR Numbered Build Bags!)
  if (subdivisionPlan && subdivisionPlan.strategy !== 'none' && Array.isArray(subdivisionPlan.sections) && subdivisionPlan.sections.length >= 1) {
    // Track every non-minifig part index so zero bricks are ever duplicated or dropped
    const assigned = new Set<any>();
    const filterUnassigned = (list: any) => {
      const clean: any[] = [];
      for (const idx of list || []) {
        if (idx >= 0 && idx < parts.length && !mfClaimed[idx] && !assigned.has(idx)) {
          assigned.add(idx);
          clean.push(idx);
        }
      }
      return clean;
    };

    const resolvedSections = subdivisionPlan.sections.map((sec: any) => {
      if (sec.repeatPartIndexGroups && sec.repeatPartIndexGroups.length > 1) {
        const groups = sec.repeatPartIndexGroups.map((g: any) => filterUnassigned(g)).filter((g: any) => g.length > 0);
        return { ...sec, cleanIndices: groups[0] || [], cleanRepeatGroups: groups };
      }
      const clean = filterUnassigned(sec.partIndices);
      return { ...sec, cleanIndices: clean, cleanRepeatGroups: clean.length > 0 ? [clean] : [] };
    }).filter((s: any) => s.cleanIndices.length > 0);

    // Fold any stray unassigned non-minifig parts into a join/final bucket
    const leftover: any[] = [];
    for (let i = 0; i < parts.length; i++) {
      if (!mfClaimed[i] && !assigned.has(i)) leftover.push(i);
    }

    const appendMinifigPlacementSteps = (targetSteps: any, nm: any, idPrefix: any) => {
      // Official LEGO manuals never insert a separate pose/rotate step before placing a minifigure;
      // the minifigure is built standing upright and then placed directly in its final scene pose.
      globalStep++;
      targetSteps.push({
        id: `${idPrefix}_mfplace_${nm.id}_s${globalStep}`,
        num: globalStep,
        side: 'top',
        corner: 'front_right',
        cue: 'none',
        attachedMinifig: {
          id: nm.id,
          name: nm.name,
          repeatCount: 1,
          previewParts: nm.posedPreviewParts,
          canonicalParts: nm.canonicalParts,
          needsTransform: nm.needsTransform,
          transformLabel: nm.transformLabel,
          worldForward: nm.worldForward,
        },
        parts: nm.worldParts,
      });
    };

    if (subdivisionPlan.outputMode === 'numbered_bags') {
      const runningPlaced = new Set<any>();
      const rawBagSections = [...resolvedSections];
      if (leftover.length > 0) {
        if (rawBagSections.length > 0) {
          rawBagSections[rawBagSections.length - 1].cleanRepeatGroups[0].push(...leftover);
          rawBagSections[rawBagSections.length - 1].cleanIndices.push(...leftover);
        } else {
          rawBagSections.push({ id: 'bag_rest', name: 'Final Bag', role: 'bag', cleanIndices: leftover, cleanRepeatGroups: [leftover] });
        }
      }

      const bagScenePlan = planFreestandingScenePlacements(
        rawBagSections.map((sec: any, idx: any) => ({
          id: `bag_${idx}_${sec.id}`,
          indices: sec.cleanRepeatGroups.flat(),
          repeatCount: sec.cleanRepeatGroups.length,
        })),
        [],
        normalizedMinifigs.map((nm: any) => ({ id: nm.id, worldBox: nm.worldBox })),
        [],
        boxes,
        adj,
      );
      const pairedBagPropById = new Map<any, any>();
      const pairedBagPropSecIds = new Set<any>();
      for (const propList of Object.values(bagScenePlan.propsAfterMinifig)) {
        for (const pid of propList) pairedBagPropSecIds.add(pid);
      }
      const bagSections: any[] = [];
      rawBagSections.forEach((sec: any, idx: any) => {
        const candId = `bag_${idx}_${sec.id}`;
        if (pairedBagPropSecIds.has(candId)) {
          pairedBagPropById.set(candId, sec.cleanRepeatGroups.flat());
        } else {
          bagSections.push(sec);
        }
      });
      if (bagSections.length === 0) {
        bagSections.push(...rawBagSections);
        pairedBagPropById.clear();
      }

      // Assign each minifigure to the bag whose non-baseplate bricks are closest to its placement spot
      const bagMinifigs = bagSections.map((): any[] => []);
      if (normalizedMinifigs.length > 0 && bagSections.length > 0) {
        const bagHostMap = assignMinifigsToHostSections(
          normalizedMinifigs.map((nm: any) => ({ id: nm.id, worldBox: nm.worldBox })),
          bagSections.map((sec: any, bIdx: number) => ({
            id: String(bIdx),
            partIndices: sec.cleanRepeatGroups.flat(),
            isCap: Boolean(sec.isDetachableCap),
          })),
          boxes,
        );
        for (const nm of normalizedMinifigs) {
          const bIdx = Math.max(0, Math.min(bagSections.length - 1, Number(bagHostMap.get(nm.id)) || 0));
          if (bagMinifigs[bIdx]) bagMinifigs[bIdx].push(nm);
        }
      }

      let runningCam = { ...DEFAULT_STUDIO_CAMERA };
      bagSections.forEach((sec: any, bIdx: any) => {
        const bagIndices = [...sec.cleanRepeatGroups.flat()];
        const { steps: bagSteps, placed: afterPlaced, lastCam } = buildStepsForIndexList(
          bagIndices,
          `bag${bIdx + 1}`,
          runningPlaced,
          adaptiveMaxSpread,
          runningCam,
        );
        if (lastCam) runningCam = lastCam;
        for (const pi of afterPlaced) runningPlaced.add(pi);
        for (const nm of (bagMinifigs[bIdx] || [])) {
          appendMinifigPlacementSteps(bagSteps, nm, `bag${bIdx + 1}`);
          for (const propId of (bagScenePlan.propsAfterMinifig[nm.id] || [])) {
            const propIndices = pairedBagPropById.get(propId);
            if (!propIndices || propIndices.length === 0) continue;
            bagIndices.push(...propIndices);
            if (propIndices.length === 1) {
              runningPlaced.add(propIndices[0]);
              globalStep++;
              bagSteps.push({
                id: `bag${bIdx + 1}_prop_s${globalStep}`,
                num: globalStep,
                side: runningCam.side || 'top',
                corner: runningCam.corner || 'front_right',
                cue: 'none',
                parts: [parts[propIndices[0]]],
              });
            } else {
              const { steps: propSteps, placed: afterProp, lastCam: propCam } = buildStepsForIndexList(
                propIndices,
                `bag${bIdx + 1}_prop`,
                runningPlaced,
                adaptiveMaxSpread,
                runningCam,
              );
              if (propCam) runningCam = propCam;
              for (const pi of afterProp) runningPlaced.add(pi);
              bagSteps.push(...propSteps);
            }
          }
        }
        if (bagSteps.length > 0) {
          const bagChId = `bagch_${++chSeq}_${sec.id}`;
          for (const nm of (bagMinifigs[bIdx] || [])) {
            const mfBuild = mfBuildStepById.get(nm.id);
            if (mfBuild) mfBuild.minifigHostSectionId = bagChId;
          }
          chapters.push({
            id: bagChId,
            name: sec.name || `Bag ${bIdx + 1}`,
            kind: 'bag',
            sectionId: 'sec_bags',
            bagNumber: bIdx + 1,
            pieceCount: bagIndices.length,
            bagPreviewParts: bagIndices.map((i: any) => parts[i]),
            steps: bagSteps,
          });
        }
      });

      const placedBagChapters = applyMinifigPlacementToChapters(chapters, deps.state?.minifigPlacement);
      const camAspect = getActivePageLayoutAspect();
      optimizeManualStepCameras(placedBagChapters, camAspect);
      return {
        title: parsed.title,
        subtitle: `${parts.length} pieces · ${globalStep} steps · ${bagSections.length} build bags`,
        chapters: placedBagChapters,
        _parsed: parsed,
        _mode: mode,
        _subdivisionPlan: subdivisionPlan,
        _stepGenOpts: resolvedStepGenOpts,
        _cameraLayoutAspect: camAspect,
      };
    } else {
      // MODULAR CHAPTERS + CONNECT / FINAL ASSEMBLY
      const moduleSecs = resolvedSections.filter((s: any) => s.role !== 'join');
      const joinSecs = resolvedSections.filter((s: any) => s.role === 'join');
      const joinIndices = [
        ...joinSecs.flatMap((s: any) => s.cleanRepeatGroups.flat()),
        ...leftover,
      ];
      const artJoinSecs = joinSecs.filter((s: any) => s.articulatedJoin);

      // Pre-classify structural modules vs. disconnected freestanding scene assemblies (e.g., loose
      // scene props near minifigures) so 1-piece freestanding props skip redundant 1-step section
      // chapters and freestanding assemblies never interrupt the main structural join.
      const preNonCapCandidates: any[] = [];
      const preCapCandidates: any[] = [];
      moduleSecs.forEach((sec: any, mIdx: any) => {
        const repeatCount = sec.cleanRepeatGroups.length;
        const subId = `mod_${mIdx + 1}_${sec.id}`;
        sec.cleanRepeatGroups.forEach((grpIndices: any, copyIdx: any) => {
          const cand = { id: `${subId}_c${copyIdx}`, indices: grpIndices, repeatCount };
          if (sec.isDetachableCap) preCapCandidates.push(cand);
          else preNonCapCandidates.push(cand);
        });
      });
      const scenePlan = planFreestandingScenePlacements(
        preNonCapCandidates.length > 0 ? preNonCapCandidates : preCapCandidates,
        joinIndices,
        normalizedMinifigs.map((nm: any) => ({ id: nm.id, worldBox: nm.worldBox })),
        preNonCapCandidates.length > 0 ? preCapCandidates : [],
        boxes,
        adj,
      );

      // Detect oblique-tilted hinged assemblies whose rest-stop structure (e.g. a removable roof edge)
      // lives in a DIFFERENT section module. Keep those assemblies upright (0°) while building their
      // owner module and during section joining, then tilt them in Connect Sections & Finish right
      // AFTER their rest-stop module is attached!
      const globalPartToModuleKey = new Map<any, any>();
      const moduleRepeatCountByKey = new Map<any, any>();
      moduleSecs.forEach((sec: any, mIdx: any) => {
        const repeatCount = sec.cleanRepeatGroups.length;
        const subId = `mod_${mIdx + 1}_${sec.id}`;
        sec.cleanRepeatGroups.forEach((grpIndices: any, copyIdx: any) => {
          const mKey = `${subId}_c${copyIdx}`;
          moduleRepeatCountByKey.set(mKey, repeatCount);
          for (const gi of grpIndices) globalPartToModuleKey.set(gi, mKey);
        });
      });
      for (const gi of joinIndices) globalPartToModuleKey.set(gi, '__join__');
      const fullHingeInputs = parts.map((p: any, i: any) => ({
        index: i,
        partId: normId(p.p),
        partName: resolvePart(p.p)?.name || '',
        role: roles[i],
        x: p.x || 0,
        y: p.y || 0,
        z: p.z || 0,
        m: p.m || R_ID,
        box: boxes[i],
      }));
      const fullHingePlan = analyzeTiltedHingedAssemblies(fullHingeInputs, adj);
      const crossSectionHingeAssemblies: any[] = [];
      const crossSectionUprightPartByIdx = new Map<any, any>();
      for (const asm of fullHingePlan.assemblies) {
        const ownerKeys = new Set<any>(asm.partIndices.map((gi: any) => globalPartToModuleKey.get(gi)).filter(Boolean));
        if (ownerKeys.size !== 1) continue;
        const ownerKey = Array.from<any>(ownerKeys)[0];
        if (ownerKey === '__join__' || (moduleRepeatCountByKey.get(ownerKey) || 1) !== 1) continue;
        const hasExternalRestStop = asm.restStopIndices.some((ri: any) => {
          const rk = globalPartToModuleKey.get(ri);
          return Boolean(rk && rk !== ownerKey);
        });
        if (!hasExternalRestStop) continue;
        crossSectionHingeAssemblies.push(asm);
        for (const [gi, xf] of asm.uprightTransforms.entries()) {
          crossSectionUprightPartByIdx.set(gi, { ...parts[gi], x: xf.x, y: xf.y, z: xf.z, m: xf.m });
        }
      }
      const joinBuildPart = (i: any) => crossSectionUprightPartByIdx.get(i) || parts[i];

      const attachQueue: any[] = [];
      const deferredModuleChapters: any[] = [];
      let builtSectionChapterCount = 0;
      moduleSecs.forEach((sec: any, mIdx: any) => {
        const repeatCount = sec.cleanRepeatGroups.length;
        const subId = `mod_${mIdx + 1}_${sec.id}`;
        const firstCopyId = `${subId}_c0`;
        const isSinglePartProp = repeatCount === 1 && scenePlan.singlePartPropIds.has(firstCopyId);

        let canonicalParts: any = null;
        if (!isSinglePartProp) {
          canonicalParts = normalizeCanonicalSubParts(sec.cleanIndices.map((i: any) => joinBuildPart(i)), subId);
          const prebuiltMechChapters: any[] = [];
          const subSteps = buildLocalSubmodelSteps(canonicalParts, subId, repeatCount, prebuiltMechChapters);
          // Defer each section submodel chapter so it is emitted just-in-time RIGHT BEFORE
          // the Connect Sections & Finish step that first places or attaches it (never up front
          // before it is needed, and removable roofs/caps always build right before placement).
          deferredModuleChapters.push({
            id: subId,
            sectionId: `subsec_${subId}`,
            name: sec.name || `Section ${mIdx + 1}`,
            repeatCount,
            pieceCount: sec.cleanIndices.length,
            canonicalParts,
            steps: subSteps,
            nestedSubChapters: prebuiltMechChapters,
            copyKeys: sec.cleanRepeatGroups.map((_: any, copyIdx: any) => `${subId}_c${copyIdx}`),
          });
          builtSectionChapterCount++;
        }

        sec.cleanRepeatGroups.forEach((grpIndices: any, copyIdx: any) => {
          const itemId = `${subId}_c${copyIdx}`;
          attachQueue.push({
            id: itemId,
            sectionId: `subsec_${subId}`,
            name: repeatCount > 1 ? `${sec.name} #${copyIdx + 1}` : sec.name,
            baseName: sec.name,
            indices: grpIndices,
            canonicalParts,
            isDetachableCap: Boolean(sec.isDetachableCap),
            isFreestanding: scenePlan.freestandingModuleIds.has(itemId),
            isSinglePartProp: scenePlan.singlePartPropIds.has(itemId),
          });
        });
      });

      const primaryAttachQueue = attachQueue.filter((item: any) => !item.isDetachableCap);
      const capAttachQueue = attachQueue.filter((item: any) => item.isDetachableCap);
      const allMainCandidates = primaryAttachQueue.length > 0 ? primaryAttachQueue : attachQueue;
      const structuralCandidates = allMainCandidates.filter((item: any) => !item.isFreestanding);
      const mainAttachList = structuralCandidates.length > 0 ? structuralCandidates : allMainCandidates;
      const freestandingById = new Map<any, any>(
        allMainCandidates.filter((item: any) => item.isFreestanding).map((item: any) => [item.id, item]),
      );
      const deferredCaps = primaryAttachQueue.length > 0 ? capAttachQueue : [];

      // Partition join indices cleanly when 1 or more articulated axle-through-round-hole joints are present
      const preparedArtJoints: any[] = [];
      const deferredJointChapters: any[] = [];
      const cleanFinishIndices: any[] = [];

      if (artJoinSecs.length > 0 && mainAttachList.length >= 2) {
        const joinPool = new Set<any>(joinIndices);
        const takeFromPool = (list: any) => {
          const out: any[] = [];
          for (const idx of list || []) {
            if (joinPool.has(idx)) {
              joinPool.delete(idx);
              out.push(idx);
            }
          }
          return out;
        };

        artJoinSecs.forEach((artSec: any, jIdx: any) => {
          const aj = artSec.articulatedJoin;
          if (!aj) return;
          const cleanCollarIndices = takeFromPool(aj.floatingCollarIndices);
          const cleanRodIndices = takeFromPool(aj.pivotRodIndices);
          const cleanBogieIndices = takeFromPool(aj.bogiePartIndices);
          cleanFinishIndices.push(...takeFromPool(aj.finishPartIndices));

          if (cleanBogieIndices.length > 0 || cleanRodIndices.length > 0) {
            let bogieSubId: any = null;
            let bogieCanonical: any = null;
            // Prepare each intact end assembly (e.g., Center Wheel Assembly / Pivot Assembly) as its own
            // zoomed-in chapter, deferred until immediately before the join step that attaches it!
            if (cleanBogieIndices.length >= 2) {
              bogieSubId = artJoinSecs.length === 1 ? 'mod_center_end_asm' : `mod_joint_${jIdx + 1}_end_asm`;
              bogieCanonical = normalizeCanonicalSubParts(cleanBogieIndices.map((i: any) => parts[i]), bogieSubId);
              const bogieNested: any[] = [];
              const bogieSteps = buildLocalSubmodelSteps(bogieCanonical, bogieSubId, 1, bogieNested);
              const baseBogieName = aj.bogieName || 'Center Assembly';
              const bogieTitle = artJoinSecs.length === 1 ? baseBogieName : `${baseBogieName} ${jIdx + 1}`;
              deferredJointChapters.push({
                id: bogieSubId,
                name: bogieTitle,
                repeatCount: 1,
                pieceCount: cleanBogieIndices.length,
                canonicalParts: bogieCanonical,
                steps: bogieSteps,
                nestedSubChapters: bogieNested,
              });
            }
            preparedArtJoints.push({
              artJoin: aj,
              allIndices: [...cleanCollarIndices, ...cleanRodIndices, ...cleanBogieIndices],
              cleanCollarIndices,
              cleanRodIndices,
              cleanBogieIndices,
              bogieSubId,
              bogieCanonical,
              bogieTitle: artJoinSecs.length === 1
                ? (aj.bogieName || 'Center Assembly')
                : `${aj.bogieName || 'Center Assembly'} ${jIdx + 1}`,
            });
          }
        });
        cleanFinishIndices.push(...Array.from<any>(joinPool));
      }

      const useArticulatedSequence = preparedArtJoints.length > 0;

      // Emit Connect & Finish chapter joining all completed sections + any articulated joints or connector bricks!
      const joinSteps: any[] = [];
      const joinedPlaced = new Set<any>();
      const emittedJoinHingePoses = new Set<any>();
      const flushReadyJoinHingePoses = (forceAll = false) => {
        if (crossSectionHingeAssemblies.length === 0) return;
        for (const asm of crossSectionHingeAssemblies) {
          if (emittedJoinHingePoses.has(asm.id)) continue;
          if (asm.partIndices.some((gi: any) => !joinedPlaced.has(gi))) continue;
          if (!forceAll && asm.restStopIndices.some((gi: any) => !joinedPlaced.has(gi))) continue;
          emittedJoinHingePoses.add(asm.id);
          const posedParts = asm.partIndices.map((gi: any) => parts[gi]);
          const ghostParts = asm.partIndices.map((gi: any) => joinBuildPart(gi));
          globalStep++;
          joinSteps.push({
            id: `join_hinge_${asm.id}_s${globalStep}`,
            num: globalStep,
            side: 'top',
            corner: 'front_right',
            cue: 'none',
            isHingePoseStep: true,
            parts: [],
            hingePose: {
              id: asm.id,
              angleDeg: asm.angleDeg,
              tangent: asm.tangent,
              partIds: asm.partIndices.map((gi: any) => parts[gi].id),
              posedParts,
              ghostParts,
              indicators: asm.indicators,
            },
          });
        }
      };

      const mainAttachIdSet = new Set<any>(mainAttachList.map((item: any) => item.id));
      const emittedFreestanding = new Set<any>();
      const emittedMinifigs = new Set<string>();
      const minifigById = new Map<any, any>(normalizedMinifigs.map((nm: any) => [nm.id, nm]));

      // Unified physical host assignment: map each minifigure to its exact host module copy
      // (structural copy, multi-part unpaired freestanding module, or cap it stands on top of)
      // so both `section_start` build timing and scene placement happen in the SAME section.
      const pairedPropIdSet = new Set<string>();
      for (const propList of Object.values(scenePlan.propsAfterMinifig)) {
        for (const pid of propList) pairedPropIdSet.add(pid);
      }
      const copyHostCandidates: any[] = [
        ...mainAttachList,
        ...Array.from(freestandingById.values()).filter(
          (item: any) => !item.isSinglePartProp && !pairedPropIdSet.has(item.id),
        ),
        ...deferredCaps,
      ];
      const copyById = new Map<string, any>(copyHostCandidates.map((item: any) => [item.id, item]));
      const interiorMinifigSet = new Set<string>(scenePlan.interiorMinifigIds);
      const minifigsByHostCopyId = new Map<string, string[]>();
      const joinSupportedMinifigs: Array<{ mfId: string; supportIndices: number[] }> = [];

      if (normalizedMinifigs.length > 0 && copyHostCandidates.length > 0) {
        const mfHostCopyMap = assignMinifigsToHostSections(
          normalizedMinifigs.map((nm: any) => ({ id: nm.id, worldBox: nm.worldBox })),
          copyHostCandidates.map((item: any) => ({
            id: item.id,
            partIndices: item.indices,
            isCap: Boolean(item.isDetachableCap),
          })),
          boxes,
        );
        for (const nm of normalizedMinifigs) {
          const hostCopyId = mfHostCopyMap.get(nm.id);
          const hostCopy = hostCopyId ? copyById.get(hostCopyId) : null;
          if (!hostCopy) continue;
          const mfBuild = mfBuildStepById.get(nm.id);
          if (mfBuild && hostCopy.sectionId) {
            mfBuild.minifigHostSectionId = hostCopy.sectionId;
          }
          const joinSups = joinIndices.length > 0
            ? findDirectVerticalSupportIndices(nm.worldBox, joinIndices, boxes)
            : [];
          const hostSups = findDirectVerticalSupportIndices(nm.worldBox, hostCopy.indices, boxes);
          if (joinSups.length > 0 && hostSups.length === 0) {
            joinSupportedMinifigs.push({ mfId: nm.id, supportIndices: joinSups });
          } else {
            const list = minifigsByHostCopyId.get(hostCopy.id) || [];
            list.push(nm.id);
            minifigsByHostCopyId.set(hostCopy.id, list);
          }
        }
        // Within each host copy, seat interior figures first (preserving canonical order),
        // then exterior figures alongside any paired freestanding props.
        for (const [cid, list] of minifigsByHostCopyId.entries()) {
          if (list.length <= 1) continue;
          const interior = list.filter((id) => interiorMinifigSet.has(id));
          const exterior = list.filter((id) => !interiorMinifigSet.has(id));
          minifigsByHostCopyId.set(cid, [...interior, ...exterior]);
        }
      }

      const emitFreestandingItem = (item: any) => {
        if (!item || mainAttachIdSet.has(item.id) || emittedFreestanding.has(item.id)) return;
        emittedFreestanding.add(item.id);
        for (const pi of item.indices) joinedPlaced.add(pi);
        globalStep++;
        if (item.isSinglePartProp) {
          joinSteps.push({
            id: `join_prop_s${globalStep}`,
            num: globalStep,
            side: 'top',
            corner: 'front_right',
            cue: 'none',
            parts: item.indices.map((i: any) => joinBuildPart(i)),
          });
        } else {
          joinSteps.push({
            id: `join_prop_s${globalStep}`,
            num: globalStep,
            side: 'top',
            corner: 'front_right',
            cue: 'none',
            parts: item.indices.map((i: any) => joinBuildPart(i)),
            attachedSubmodel: {
              id: item.id,
              name: item.name,
              repeatCount: 1,
              totalRepeatCount: 1,
              isSectionAttach: true,
              attachVerb: 'Place',
              canonicalParts: item.canonicalParts,
            },
          });
        }
        flushReadyJoinHingePoses();
        flushHostedMinifigsForCopy(item.id);
      };

      const emitMinifigWithPairedProps = (mfId: any) => {
        if (!mfId || emittedMinifigs.has(mfId)) return;
        const nm = minifigById.get(mfId);
        if (!nm) return;
        emittedMinifigs.add(mfId);
        appendMinifigPlacementSteps(joinSteps, nm, 'join');
        for (const propId of (scenePlan.propsAfterMinifig[mfId] || [])) {
          emitFreestandingItem(freestandingById.get(propId));
        }
      };

      const flushHostedMinifigsForCopy = (copyId: string | null | undefined) => {
        if (!copyId) return;
        const mfIds = minifigsByHostCopyId.get(copyId);
        if (!mfIds || mfIds.length === 0) return;
        for (const mfId of mfIds) {
          emitMinifigWithPairedProps(mfId);
        }
      };

      const flushReadyJoinSupportedMinifigs = (forceAll = false) => {
        for (const entry of joinSupportedMinifigs) {
          if (emittedMinifigs.has(entry.mfId)) continue;
          if (forceAll || entry.supportIndices.every((pi) => joinedPlaced.has(pi))) {
            emitMinifigWithPairedProps(entry.mfId);
          }
        }
      };

      if (useArticulatedSequence) {
        const countTouchEdges = (indices: any, targetSet: any) => {
          let edges = 0;
          for (const pi of indices) {
            for (const nb of (adj[pi] || [])) {
              if (targetSet.has(nb)) edges++;
            }
          }
          return edges;
        };
        const centroidXZ = (idxList: any) => {
          let sx = 0, sz = 0;
          for (const i of idxList) { sx += boxes[i].center[0]; sz += boxes[i].center[2]; }
          const denom = Math.max(1, idxList.length);
          return [sx / denom, sz / denom];
        };
        const emitNormalAttach = (item: any, isFirst: any) => {
          for (const pi of item.indices) joinedPlaced.add(pi);
          globalStep++;
          joinSteps.push({
            id: `join_s${globalStep}`,
            num: globalStep,
            side: 'top',
            corner: 'front_right',
            cue: 'none',
            parts: item.indices.map((i: any) => joinBuildPart(i)),
            attachedSubmodel: {
              id: item.id,
              name: item.name,
              repeatCount: 1,
              totalRepeatCount: 1,
              isSectionAttach: true,
              attachVerb: isFirst ? 'Place' : 'Connect',
              canonicalParts: item.canonicalParts,
            },
          });
          flushReadyJoinHingePoses();
          flushHostedMinifigsForCopy(item.id);
        };
        const emitArticulatedJointSteps = (joint: any, nextMod: any) => {
          const aj = joint.artJoin;
          const endSide = aj.endAttachSide === 'top' ? 'top' : 'bottom';
          const endName = joint.bogieTitle;
          const [ax, az] = aj.slideAxis || [1, 0];
          const cPlaced = centroidXZ(Array.from<any>(joinedPlaced));
          const cNext = nextMod ? centroidXZ(nextMod.indices) : centroidXZ(joint.allIndices);
          const dirSign = ((cNext[0] - cPlaced[0]) * ax + (cNext[1] - cPlaced[1]) * az) >= 0 ? 1 : -1;
          const slideDir = [ax * dirSign, 0, az * dirSign];

          // Stage 2: Drop floating circular cross-axle pieces into the cavity/scoop before closing sections
          if (joint.cleanCollarIndices.length > 0) {
            const sortedCollars = [...joint.cleanCollarIndices].sort((a: any, b: any) => boxes[a].min[1] - boxes[b].min[1]);
            const chunkSize = Math.max(1, computeEvenRunTarget(sortedCollars.length, 8, 6));
            for (let ci = 0; ci < sortedCollars.length; ci += chunkSize) {
              const chunk = sortedCollars.slice(ci, ci + chunkSize);
              const defaultPartOffsets: any = {};
              chunk.forEach((idx: any, posInChunk: any) => {
                joinedPlaced.add(idx);
                defaultPartOffsets[parts[idx].id] = {
                  x: Math.round(slideDir[0] * 18),
                  y: 28,
                  z: Math.round(slideDir[2] * 18),
                  tilt: 0,
                  arrow: posInChunk === 0 || posInChunk === chunk.length - 1,
                };
              });
              globalStep++;
              joinSteps.push({
                id: `join_collar_s${globalStep}`,
                num: globalStep,
                side: 'top',
                corner: 'front_right',
                cue: 'none',
                stepHint: 'Drop into joint',
                defaultPartOffsets,
                parts: chunk.map((i: any) => parts[i]),
              });
            }
          }

          // Stage 3: Slide the next section together around the center pieces
          if (nextMod) {
            const modOffsets: any = {};
            let minProjB = Infinity, midYB = 0;
            for (const i of nextMod.indices) midYB += boxes[i].center[1];
            midYB /= Math.max(1, nextMod.indices.length);
            let leadArrowId = parts[nextMod.indices[0]]?.id || null;
            let bestLeadScore = Infinity;
            for (const i of nextMod.indices) {
              const pr = boxes[i].center[0] * slideDir[0] + boxes[i].center[2] * slideDir[2];
              if (pr < minProjB) minProjB = pr;
            }
            for (const i of nextMod.indices) {
              const pr = boxes[i].center[0] * slideDir[0] + boxes[i].center[2] * slideDir[2];
              const score = (pr - minProjB) + Math.abs(boxes[i].center[1] - midYB) * 0.4;
              if (score < bestLeadScore) { bestLeadScore = score; leadArrowId = parts[i].id; }
            }
            const slideOffX = Math.round(slideDir[0] * 60);
            const slideOffZ = Math.round(slideDir[2] * 60);
            for (const i of nextMod.indices) {
              joinedPlaced.add(i);
              modOffsets[parts[i].id] = {
                x: slideOffX,
                y: 0,
                z: slideOffZ,
                tilt: 0,
                arrow: parts[i].id === leadArrowId,
              };
            }
            globalStep++;
            joinSteps.push({
              id: `join_slide_s${globalStep}`,
              num: globalStep,
              side: 'top',
              corner: 'front_right',
              cue: 'none',
              stepHint: 'Slide sections together',
              defaultPartOffsets: modOffsets,
              parts: nextMod.indices.map((i: any) => joinBuildPart(i)),
              attachedSubmodel: {
                id: nextMod.id,
                name: nextMod.name,
                repeatCount: 1,
                totalRepeatCount: 1,
                isSectionAttach: true,
                attachVerb: 'Slide Together',
                canonicalParts: nextMod.canonicalParts,
              },
            });
            flushReadyJoinHingePoses();
          }

          // Stage 4: Push the vertical Technic axle/rod through both sections & cross-axle pieces
          let rodTargetXZ: any = null;
          if (joint.cleanRodIndices.length > 0) {
            const rodOffsets: any = {};
            let rSx = 0, rSz = 0;
            for (const rIdx of joint.cleanRodIndices) {
              joinedPlaced.add(rIdx);
              const rb = boxes[rIdx];
              rSx += rb.center[0];
              rSz += rb.center[2];
              if (endSide === 'bottom') {
                let seamMaxY = rb.max[1];
                for (const pi of joinedPlaced) {
                  if (pi === rIdx) continue;
                  const pb = boxes[pi];
                  if (Math.hypot(pb.center[0] - rb.center[0], pb.center[2] - rb.center[2]) <= 60 && pb.max[1] > seamMaxY) {
                    seamMaxY = pb.max[1];
                  }
                }
                const liftY = Math.round(Math.max(48, Math.min(96, (seamMaxY - rb.max[1]) + 34)));
                rodOffsets[parts[rIdx].id] = { x: 0, y: liftY, z: 0, tilt: 0, arrow: true };
              } else {
                rodOffsets[parts[rIdx].id] = { x: 0, y: -56, z: 0, tilt: 0, arrow: true };
              }
            }
            rodTargetXZ = [rSx / joint.cleanRodIndices.length, rSz / joint.cleanRodIndices.length];
            globalStep++;
            joinSteps.push({
              id: `join_rod_s${globalStep}`,
              num: globalStep,
              side: 'top',
              corner: 'front_right',
              cue: 'none',
              stepHint: 'Push axle through',
              defaultPartOffsets: rodOffsets,
              parts: joint.cleanRodIndices.map((i: any) => parts[i]),
            });
          }

          // Stage 5: Attach the intact end assembly (e.g., Center Wheel Assembly / Pivot Assembly) onto the protruding end of the rod
          if (joint.cleanBogieIndices.length > 0) {
            const bogieOffsets: any = {};
            let bCx = 0, bCz = 0;
            for (const i of joint.cleanBogieIndices) { bCx += boxes[i].center[0]; bCz += boxes[i].center[2]; }
            bCx /= joint.cleanBogieIndices.length;
            bCz /= joint.cleanBogieIndices.length;
            const refX = rodTargetXZ ? rodTargetXZ[0] : bCx;
            const refZ = rodTargetXZ ? rodTargetXZ[1] : bCz;
            let bogieArrowId = parts[joint.cleanBogieIndices[0]]?.id || null;
            let bestBogieScore = Infinity;
            for (const i of joint.cleanBogieIndices) {
              const dXZ = Math.hypot(boxes[i].center[0] - refX, boxes[i].center[2] - refZ);
              const yBias = endSide === 'bottom' ? -boxes[i].max[1] * 0.25 : boxes[i].min[1] * 0.25;
              const score = dXZ + yBias;
              if (score < bestBogieScore) { bestBogieScore = score; bogieArrowId = parts[i].id; }
            }
            const endOffY = endSide === 'bottom' ? -44 : 44;
            for (const i of joint.cleanBogieIndices) {
              joinedPlaced.add(i);
              bogieOffsets[parts[i].id] = {
                x: 0,
                y: endOffY,
                z: 0,
                tilt: 0,
                arrow: parts[i].id === bogieArrowId,
              };
            }
            globalStep++;
            const bogieStep: any = {
              id: `join_bogie_s${globalStep}`,
              num: globalStep,
              side: 'top',
              corner: 'front_right',
              cue: 'none',
              stepHint: joint.cleanRodIndices.length > 0 ? `Attach ${endName.toLowerCase()} to axle` : `Attach ${endName.toLowerCase()}`,
              defaultPartOffsets: bogieOffsets,
              parts: joint.cleanBogieIndices.map((i: any) => parts[i]),
            };
            if (joint.bogieCanonical && joint.bogieSubId) {
              bogieStep.attachedSubmodel = {
                id: `${joint.bogieSubId}_c0`,
                name: endName,
                repeatCount: 1,
                totalRepeatCount: 1,
                isSectionAttach: true,
                attachVerb: joint.cleanRodIndices.length > 0 ? 'Attach to Axle' : 'Attach',
                canonicalParts: joint.bogieCanonical,
              };
            }
            joinSteps.push(bogieStep);
          }
          if (nextMod) flushHostedMinifigsForCopy(nextMod.id);
          flushReadyJoinSupportedMinifigs();
        };

        const pendingAttach = [...mainAttachList];
        const pendingJoints = [...preparedArtJoints];

        // Stage 1: Place First Section
        emitNormalAttach(pendingAttach.shift(), true);

        // Iteratively connect each next section via its bridging articulated joint (or direct physical contact)
        while (pendingAttach.length > 0) {
          let matchedJointIdx = -1;
          let matchedModIdx = -1;
          let bestBridgeScore = 0;

          for (let ji = 0; ji < pendingJoints.length; ji++) {
            const jEdgesPlaced = countTouchEdges(pendingJoints[ji].allIndices, joinedPlaced);
            if (jEdgesPlaced <= 0) continue;
            const jSet = new Set<any>(pendingJoints[ji].allIndices);
            for (let mi = 0; mi < pendingAttach.length; mi++) {
              const mEdgesJoint = countTouchEdges(pendingAttach[mi].indices, jSet);
              if (mEdgesJoint > 0) {
                const score = jEdgesPlaced + mEdgesJoint;
                if (score > bestBridgeScore) {
                  bestBridgeScore = score;
                  matchedJointIdx = ji;
                  matchedModIdx = mi;
                }
              }
            }
          }

          if (matchedJointIdx >= 0 && matchedModIdx >= 0) {
            const joint = pendingJoints.splice(matchedJointIdx, 1)[0];
            const nextMod = pendingAttach.splice(matchedModIdx, 1)[0];
            emitArticulatedJointSteps(joint, nextMod);
            continue;
          }

          // Fallback for single remaining joint + single remaining module
          if (pendingJoints.length === 1 && pendingAttach.length === 1) {
            emitArticulatedJointSteps(pendingJoints.shift(), pendingAttach.shift());
            continue;
          }

          // Otherwise attach the next directly touching module
          let bestModIdx = 0;
          let bestModEdges = -1;
          for (let mi = 0; mi < pendingAttach.length; mi++) {
            const edges = countTouchEdges(pendingAttach[mi].indices, joinedPlaced);
            if (edges > bestModEdges) {
              bestModEdges = edges;
              bestModIdx = mi;
            }
          }
          emitNormalAttach(pendingAttach.splice(bestModIdx, 1)[0], false);
        }

        // Flush any remaining articulated joint (e.g., end-mounted pivot)
        while (pendingJoints.length > 0) {
          emitArticulatedJointSteps(pendingJoints.shift(), null);
        }

        // Stage 6: Any remaining finish/connector pieces after articulated joints are locked
        if (cleanFinishIndices.length > 0) {
          const { steps: connectorSteps, placed: afterFinish } = buildStepsForIndexList(
            cleanFinishIndices,
            'join_conn',
            joinedPlaced,
            adaptiveMaxSpread,
          );
          for (const pi of afterFinish) joinedPlaced.add(pi);
          joinSteps.push(...connectorSteps);
          flushReadyJoinHingePoses();
          flushReadyJoinSupportedMinifigs();
        }
      } else {
        const pendingAttach = [...mainAttachList];
        let pendingJoin = [...joinIndices];
        const countTouchEdges = (indices: any, targetSet: any) => {
          let edges = 0;
          for (const pi of indices) {
            for (const nb of (adj[pi] || [])) {
              if (targetSet.has(nb)) edges++;
            }
          }
          return edges;
        };
        const emitAttachItem = (item: any, isFirst: any) => {
          for (const pi of item.indices) joinedPlaced.add(pi);
          globalStep++;
          joinSteps.push({
            id: `join_s${globalStep}`,
            num: globalStep,
            side: 'top',
            corner: 'front_right',
            cue: 'none',
            parts: item.indices.map((i: any) => joinBuildPart(i)),
            attachedSubmodel: {
              id: item.id,
              name: item.name,
              repeatCount: 1,
              totalRepeatCount: 1,
              isSectionAttach: true,
              attachVerb: isFirst ? 'Place' : 'Connect',
              canonicalParts: item.canonicalParts,
            },
          });
          flushReadyJoinHingePoses();
          flushHostedMinifigsForCopy(item.id);
        };

        if (pendingAttach.length > 0) {
          emitAttachItem(pendingAttach.shift(), true);
        }
        while (pendingAttach.length > 0) {
          let bestIdx = -1, bestEdges = 0;
          for (let i = 0; i < pendingAttach.length; i++) {
            const edges = countTouchEdges(pendingAttach[i].indices, joinedPlaced);
            if (edges > bestEdges) { bestEdges = edges; bestIdx = i; }
          }
          if (bestIdx >= 0) {
            emitAttachItem(pendingAttach.splice(bestIdx, 1)[0], false);
            continue;
          }
          if (pendingJoin.length > 0 && countTouchEdges(pendingJoin, joinedPlaced) > 0) {
            const { steps: bridgeSteps, placed: afterBridge } = buildStepsForIndexList(
              pendingJoin,
              'join_conn',
              joinedPlaced,
              adaptiveMaxSpread,
            );
            for (const pi of afterBridge) joinedPlaced.add(pi);
            joinSteps.push(...bridgeSteps);
            flushReadyJoinHingePoses();
            flushReadyJoinSupportedMinifigs();
            pendingJoin = [];
            continue;
          }
          emitAttachItem(pendingAttach.shift(), false);
        }

        if (pendingJoin.length > 0) {
          const { steps: connectorSteps, placed: afterConn } = buildStepsForIndexList(
            pendingJoin,
            'join_conn',
            joinedPlaced,
            adaptiveMaxSpread,
          );
          for (const pi of afterConn) joinedPlaced.add(pi);
          joinSteps.push(...connectorSteps);
          flushReadyJoinHingePoses();
          flushReadyJoinSupportedMinifigs();
        }
      }

      // Safety net: ensure any join-supported or remaining interior/mounted minifigures are seated
      // BEFORE snapping on removable roofs/caps!
      flushReadyJoinSupportedMinifigs(true);
      for (const mfId of scenePlan.interiorMinifigIds) {
        emitMinifigWithPairedProps(mfId);
      }

      // Snap removable tile-majority roofs / caps cleanly onto the finished model with crisp downward arrows!
      for (const cap of deferredCaps) {
        const capOffsets: any = {};
        let cx = 0, cz = 0;
        for (const i of cap.indices) { cx += boxes[i].center[0]; cz += boxes[i].center[2]; }
        cx /= Math.max(1, cap.indices.length);
        cz /= Math.max(1, cap.indices.length);
        let capArrowId = parts[cap.indices[0]]?.id || null;
        let bestCapD = Infinity;
        for (const i of cap.indices) {
          const d = Math.hypot(boxes[i].center[0] - cx, boxes[i].center[2] - cz);
          if (d < bestCapD) { bestCapD = d; capArrowId = parts[i].id; }
        }
        for (const i of cap.indices) {
          joinedPlaced.add(i);
          capOffsets[parts[i].id] = {
            x: 0,
            y: 44,
            z: 0,
            tilt: 0,
            arrow: parts[i].id === capArrowId,
          };
        }
        globalStep++;
        joinSteps.push({
          id: `join_cap_s${globalStep}`,
          num: globalStep,
          side: 'top',
          corner: 'front_right',
          cue: 'none',
          stepHint: /roof/i.test(cap.name) ? 'Place removable roof' : 'Place removable cap',
          defaultPartOffsets: capOffsets,
          parts: cap.indices.map((i: any) => parts[i]),
          attachedSubmodel: {
            id: cap.id,
            name: cap.name,
            repeatCount: 1,
            totalRepeatCount: 1,
            isSectionAttach: true,
            attachVerb: 'Place',
            canonicalParts: cap.canonicalParts,
          },
        });
        flushReadyJoinHingePoses();
        flushHostedMinifigsForCopy(cap.id);
      }
      flushReadyJoinHingePoses(true);

      // Place any remaining unpaired freestanding scene assemblies (and any minifigures hosted on them)!
      for (const propId of scenePlan.unpairedFreestandingIds) {
        emitFreestandingItem(freestandingById.get(propId));
      }

      // Final safety net: emit any exterior or unassigned minifigures not already placed with a section!
      for (const mfId of scenePlan.exteriorMinifigIds) {
        emitMinifigWithPairedProps(mfId);
      }
      for (const nm of normalizedMinifigs) {
        emitMinifigWithPairedProps(nm.id);
      }

      const allDeferredChapters = [...deferredModuleChapters, ...deferredJointChapters];
      if (joinSteps.length > 0) {
        const joinName = 'Connect Sections & Finish';
        if (allDeferredChapters.length > 0) {
          const deferredByKey = new Map<any, any>();
          for (const spec of allDeferredChapters) {
            deferredByKey.set(spec.id, spec);
            deferredByKey.set(`${spec.id}_c0`, spec);
            if (Array.isArray(spec.copyKeys)) {
              for (const ck of spec.copyKeys) deferredByKey.set(ck, spec);
            }
          }
          const emittedDeferred = new Set<any>();
          let curJoinChunk: any[] = [];
          let joinChunkSeq = 0;
          const flushJoinChunk = () => {
            if (curJoinChunk.length === 0) return;
            chapters.push({
              id: `ach_${++chSeq}_connect${joinChunkSeq > 0 ? `_p${joinChunkSeq + 1}` : ''}`,
              name: joinName,
              kind: 'main',
              isSectionContinuation: joinChunkSeq > 0,
              sectionId: 'sec_connect',
              steps: curJoinChunk,
            });
            curJoinChunk = [];
            joinChunkSeq++;
          };
          const emitDeferredSpec = (spec: any) => {
            const extra: any = { isSectionModule: true };
            if (spec.sectionId) extra.sectionId = spec.sectionId;
            emitSubmodelWithNested(spec, extra);
          };
          for (const st of joinSteps) {
            const attId = st.attachedSubmodel?.subChapterId || st.attachedSubmodel?.id;
            const spec = attId ? deferredByKey.get(attId) : null;
            if (spec && !emittedDeferred.has(spec.id)) {
              flushJoinChunk();
              emitDeferredSpec(spec);
              emittedDeferred.add(spec.id);
            }
            curJoinChunk.push(st);
          }
          flushJoinChunk();
          for (const spec of allDeferredChapters) {
            if (!emittedDeferred.has(spec.id)) {
              emitDeferredSpec(spec);
            }
          }
        } else {
          chapters.push({
            id: `ach_${++chSeq}_connect`,
            name: joinName,
            kind: 'main',
            sectionId: 'sec_connect',
            steps: joinSteps,
          });
        }
      } else {
        for (const spec of allDeferredChapters) {
          const extra: any = { isSectionModule: true };
          if (spec.sectionId) extra.sectionId = spec.sectionId;
          emitSubmodelWithNested(spec, extra);
        }
      }

      const placedModChapters = applyMinifigPlacementToChapters(chapters, deps.state?.minifigPlacement);
      const camAspect = getActivePageLayoutAspect();
      optimizeManualStepCameras(placedModChapters, camAspect);
      const modCount = builtSectionChapterCount + preparedArtJoints.filter((j: any) => j.bogieCanonical).length;
      return {
        title: parsed.title,
        subtitle: `${parts.length} pieces · ${modCount} section${modCount === 1 ? '' : 's'} + final join`,
        chapters: placedModChapters,
        _parsed: parsed,
        _mode: mode,
        _subdivisionPlan: subdivisionPlan,
        _stepGenOpts: resolvedStepGenOpts,
        _cameraLayoutAspect: camAspect,
      };
    }
  }

  groupedComps.forEach((group: any, secIdx: any) => {
    const sectionId = `sec_${secIdx + 1}`;
    const isFigSec = false;
    const indices = group.indices;
    const placed = new Set<any>();
    const remaining = new Set<any>(indices);

    // Detect oblique-tilted hinged assemblies & enforce physical hinge base -> top prerequisites
    const localIdxToGlobal = indices;
    const globalToLocalIdx = new Map<any, any>();
    for (let li = 0; li < indices.length; li++) globalToLocalIdx.set(indices[li], li);
    const localOrigAdj = indices.map((gi: any) =>
      adj[gi].filter((nb: any) => globalToLocalIdx.has(nb)).map((nb: any) => globalToLocalIdx.get(nb)),
    );
    const localHingeInputs = indices.map((gi: any, li: any) => {
      const p = parts[gi];
      return {
        index: li,
        partId: normId(p.p),
        partName: resolvePart(p.p)?.name || '',
        role: roles[gi],
        x: p.x || 0,
        y: p.y || 0,
        z: p.z || 0,
        m: p.m || R_ID,
        box: boxes[gi],
      };
    });
    const rawHingePlan = analyzeTiltedHingedAssemblies(localHingeInputs, localOrigAdj);
    const hingeAssemblies = rawHingePlan.assemblies
      .map((asm: any) => ({
        ...asm,
        globalPartIndices: asm.partIndices.map((li: any) => localIdxToGlobal[li]),
        globalRestStopIndices: asm.restStopIndices.map((li: any) => localIdxToGlobal[li]),
      }))
      .filter((asm: any) => !asm.globalPartIndices.some((gi: any) => partToDup.has(gi)));
    const hasHingeTilt = hingeAssemblies.length > 0;
    const secParts = hasHingeTilt ? parts.slice() : parts;
    const secBoxes = hasHingeTilt ? boxes.slice() : boxes;
    const secSubBoxes = hasHingeTilt ? subBoxes.slice() : subBoxes;
    const secAdj = (hasHingeTilt || rawHingePlan.allBasePrereqPairs.length > 0) ? adj.map((a: any) => a.slice()) : adj;
    let secLayerY = hasHingeTilt ? layerY.slice() : layerY;
    let secDescriptors = hasHingeTilt ? allPartDescriptors.slice() : allPartDescriptors;
    const secHingedPartSet = new Set<number>();
    const secArticulatedInputs = hasHingeTilt ? allArticulatedInputs.slice() : allArticulatedInputs;

    if (hasHingeTilt) {
      for (const asm of hingeAssemblies) {
        for (const gi of asm.globalPartIndices) secHingedPartSet.add(gi);
        for (const [li, xf] of asm.uprightTransforms.entries()) {
          const gi = localIdxToGlobal[li];
          const upPart = { ...parts[gi], x: xf.x, y: xf.y, z: xf.z, m: xf.m };
          secParts[gi] = upPart;
          secBoxes[gi] = computeWorldBox(upPart);
          secSubBoxes[gi] = computeWorldSubBoxes(upPart);
          secLayerY[gi] = computeBuildLayerY(upPart, secBoxes[gi]);
          secDescriptors[gi] = { ...allPartDescriptors[gi], box: secBoxes[gi], layerY: secLayerY[gi] };
          secArticulatedInputs[gi] = { ...allArticulatedInputs[gi], box: secBoxes[gi] };
        }
      }
      const localUpParts = indices.map((gi: any) => secParts[gi]);
      const localUpBoxes = indices.map((gi: any) => secBoxes[gi]);
      const localUpSubBoxes = indices.map((gi: any) => secSubBoxes[gi]);
      const localUpRoles = indices.map((gi: any) => roles[gi]);
      const localUpSideCaps = indices.map((gi: any) => canConnectSideways(secParts[gi], roles[gi]));
      const localUpSmoothTop = indices.map((gi: any, li: any) => isSmoothStudlessTopPart(secParts[gi], localUpBoxes[li], roles[gi], localUpSideCaps[li]));
      const rebuiltLocalAdj = buildSpatialAdjacency(localUpParts, localUpBoxes, localUpRoles, localUpSideCaps, localUpSubBoxes, localUpSmoothTop);
      for (let li = 0; li < indices.length; li++) {
        const gi = indices[li];
        const externalNbs = secAdj[gi].filter((nb: any) => !globalToLocalIdx.has(nb));
        secAdj[gi] = [...externalNbs, ...rebuiltLocalAdj[li].map((nli: any) => localIdxToGlobal[nli])];
      }
    }

    const { belowMap } = buildVerticalPrereqMap(secBoxes, secAdj, roles, claddingFlags, indices, secSubBoxes, smoothTopFlags);
    for (const [topLi, baseLi] of rawHingePlan.allBasePrereqPairs) {
      const topGi = localIdxToGlobal[topLi];
      const baseGi = localIdxToGlobal[baseLi];
      if (!secAdj[topGi].includes(baseGi)) secAdj[topGi].push(baseGi);
      if (!secAdj[baseGi].includes(topGi)) secAdj[baseGi].push(topGi);
      if (!belowMap[topGi].includes(baseGi)) belowMap[topGi].push(baseGi);
    }

    const secSnotInputs = new Map<number, any>();
    for (const gi of indices) {
      const p = secParts[gi];
      const def = resolvePart(p.p);
      secSnotInputs.set(gi, {
        index: gi,
        partId: normId(p.p),
        partName: def?.name || '',
        shape: def?.shape,
        role: roles[gi],
        m: p.m || R_ID,
        box: secBoxes[gi],
        isCladding: claddingFlags[gi],
        hasChildren: Boolean(p.children && p.children.length > 0),
      });
    }
    const secSnotAppendages = analyzeSnotAppendages(secSnotInputs, secAdj, belowMap, indices);
    const secTallDeferredY = computeTallPartDeferredLayerY(secBoxes, secAdj, belowMap, claddingFlags, secLayerY, indices);
    if (secSnotAppendages.deferredLayerY.size > 0 || secTallDeferredY.size > 0) {
      if (!hasHingeTilt) {
        secLayerY = layerY.slice();
        secDescriptors = allPartDescriptors.slice();
      }
      for (const [gi, effY] of secSnotAppendages.deferredLayerY.entries()) {
        if (effY > secLayerY[gi]) {
          secLayerY[gi] = effY;
          secDescriptors[gi] = { ...secDescriptors[gi], layerY: effY };
        }
      }
      for (const [gi, effY] of secTallDeferredY.entries()) {
        if (effY > secLayerY[gi]) {
          secLayerY[gi] = effY;
          secDescriptors[gi] = { ...secDescriptors[gi], layerY: effY };
        }
      }
    }
    for (const [capIdx, supIdx] of secSnotAppendages.overheadCapPrereqPairs) {
      if (!belowMap[capIdx].includes(supIdx)) belowMap[capIdx].push(supIdx);
    }

    let curSteps: any[] = [];

    // Analyze support & overhead enclosure for minifigures belonging to this model section
    const indexSet = new Set<any>(indices);
    const unplacedMinifigs = (sectionMinifigs[secIdx] || []).map((nm: any) => {
      const mfIdxSet = new Set<any>(nm.indices);
      const wb = nm.worldBox;
      const supportSet = new Set<any>();
      const overheadSet = new Set<any>();
      for (const j of indices) {
        const b = secBoxes[j];
        const ovX = Math.min(wb.max[0] + 8, b.max[0]) - Math.max(wb.min[0] - 8, b.min[0]);
        const ovZ = Math.min(wb.max[2] + 8, b.max[2]) - Math.max(wb.min[2] - 8, b.min[2]);
        if (ovX > 2 && ovZ > 2 && b.max[1] <= wb.min[1] + 28 && b.max[1] >= wb.min[1] - 32) {
          supportSet.add(j);
        }
        const strictOvX = Math.min(wb.max[0], b.max[0]) - Math.max(wb.min[0], b.min[0]);
        const strictOvZ = Math.min(wb.max[2], b.max[2]) - Math.max(wb.min[2], b.min[2]);
        if (strictOvX >= 6 && strictOvZ >= 6 && b.min[1] >= wb.max[1] - 12) {
          overheadSet.add(j);
        }
      }
      for (const mi of mfIdxSet) {
        for (const nb of secAdj[mi]) {
          if (indexSet.has(nb) && secBoxes[nb].max[1] <= wb.min[1] + 32) supportSet.add(nb);
        }
      }
      return {
        nm,
        supportIndices: Array.from<any>(supportSet),
        overheadIndices: overheadSet,
        isEnclosed: overheadSet.size > 0,
      };
    });

    const emitMinifigPlacement = (nm: any) => {
      // Official LEGO manuals place minifigures directly in their final scene pose without a
      // standalone pre-placement pose/rotation step.
      globalStep++;
      curSteps.push({
        id: `ac${secIdx + 1}_mfplace_${nm.id}_s${globalStep}`,
        num: globalStep,
        side: 'top',
        corner: 'front_right',
        cue: 'none',
        attachedMinifig: {
          id: nm.id,
          name: nm.name,
          repeatCount: 1,
          previewParts: nm.posedPreviewParts,
          canonicalParts: nm.canonicalParts,
          needsTransform: nm.needsTransform,
          transformLabel: nm.transformLabel,
          worldForward: nm.worldForward,
        },
        parts: nm.worldParts,
      });
    };

    const flushReadyEnclosedMinifigs = (upcomingIndices: any = null) => {
      for (let mi = 0; mi < unplacedMinifigs.length; ) {
        const entry = unplacedMinifigs[mi];
        if (!entry.isEnclosed) { mi++; continue; }
        const supportReady = entry.supportIndices.length > 0 && entry.supportIndices.every((s: any) => placed.has(s));
        const aboutToEnclose = Boolean(upcomingIndices && placed.size > 0 && upcomingIndices.some((u: any) => entry.overheadIndices.has(u)));
        if (supportReady || aboutToEnclose) {
          unplacedMinifigs.splice(mi, 1);
          emitMinifigPlacement(entry.nm);
        } else {
          mi++;
        }
      }
    };

    const verticalSandwichGuards = createVerticalSandwichGuards(secBoxes, secAdj, roles, claddingFlags, indices, secSubBoxes, smoothTopFlags);

    const isInstBlockedFromBelow = (instIndices: any, isPrereqGrounded: ((idx: number) => boolean) | null = null) => {
      const instSet = new Set<any>(instIndices);
      for (const pi of instIndices) {
        if (!remaining.has(pi)) continue;
        if (placed.size > 0 && verticalSandwichGuards.hasPlacedAbove(pi, placed, remaining)) continue;
        for (const u of belowMap[pi]) {
          if (!instSet.has(u) && remaining.has(u) && (!isPrereqGrounded || (isPrereqGrounded as any)(u))) {
            return true;
          }
        }
      }
      return false;
    };

    // Detect compact self-contained inline micro-subassemblies (books, hinged containers/chests,
    // suitcases, laptops) within this section so each is built in ONE step with an inline callout.
    const secIdxToLocal = new Map<any, any>();
    indices.forEach((gi: any, li: any) => secIdxToLocal.set(gi, li));
    const secInlineInputs = indices.map((gi: any, li: any) => ({
      index: li,
      partId: normId(secParts[gi].p),
      partName: resolvePart(secParts[gi].p).name || '',
      role: roles[gi],
      box: secBoxes[gi],
    }));
    const secInlineAdj = indices.map((gi: any) =>
      (secAdj[gi] || []).map((nb: any) => secIdxToLocal.get(nb)).filter((v: any) => v !== undefined)
    );
    const secInlineBelow = indices.map((gi: any) =>
      (belowMap[gi] || []).map((u: any) => secIdxToLocal.get(u)).filter((v: any) => v !== undefined)
    );
    const secInlineExcluded = new Set<any>();
    indices.forEach((gi: any, li: any) => {
      if (partToDup.has(gi) || mfClaimed[gi]) secInlineExcluded.add(li);
    });
    const secInlineClusters = detectInlineSubassemblies(
      secInlineInputs,
      secInlineAdj,
      secInlineBelow,
      { excludedIndices: secInlineExcluded },
    );
    const secPartToInlineSub = new Map<any, any>();
    const secInlineMemberSets = new Map<any, any>();
    for (const cl of secInlineClusters) {
      const globalMembers = cl.partIndices.map((li: any) => indices[li]);
      const globalCluster = { ...cl, baseIndex: indices[cl.baseIndex], partIndices: globalMembers };
      secInlineMemberSets.set(cl.id, new Set<any>(globalMembers));
      for (const gi of globalMembers) secPartToInlineSub.set(gi, globalCluster);
    }

    const isPartBlockedFromBelow = (i: any, isPrereqGrounded: ((idx: number) => boolean) | null = null) => {
      const di = partToDup.get(i);
      if (di) return isInstBlockedFromBelow(di.group.instances[di.instIdx], isPrereqGrounded);
      const inl = secPartToInlineSub.get(i);
      if (inl) {
        const mSet = secInlineMemberSets.get(inl.id);
        return inl.partIndices.some((pi: any) =>
          (belowMap[pi] || []).some((u: any) => !mSet.has(u) && remaining.has(u) && (!isPrereqGrounded || (isPrereqGrounded as any)(u)))
        );
      }
      if (placed.size > 0 && verticalSandwichGuards.hasPlacedAbove(i, placed, remaining)) return false;
      return belowMap[i].some((u: any) => remaining.has(u) && (!isPrereqGrounded || (isPrereqGrounded as any)(u)));
    };

    const isPartBlockedBySandwich = (i: any, emptyStepSet: ReadonlySet<number>) => {
      const di = partToDup.get(i);
      if (di) return verticalSandwichGuards.isGroupBlocked(di.group.instances[di.instIdx], placed, remaining);
      const inl = secPartToInlineSub.get(i);
      if (inl) return verticalSandwichGuards.isGroupBlocked(inl.partIndices, placed, remaining);
      return verticalSandwichGuards.isBlocked(i, placed, emptyStepSet, remaining);
    };

    let isFirstSectionChunk = true;
    const inlineDupSubmodels = new Map<any, any>();
    const flushMainSteps = () => {
      if (curSteps.length === 0) return;
      const chunkSteps = (isFirstSectionChunk && !isFigSec)
        ? mergeSinglePartFirstStep(curSteps)
        : curSteps;
      isFirstSectionChunk = false;
      chapters.push({
        id: `ach_${++chSeq}`,
        name: group.name,
        kind: isFigSec ? 'minifigure' : 'main',
        sectionId,
        steps: chunkSteps,
      });
      curSteps = [];
    };

    const sectionBounds = computeBoundsFromBoxes(indices.map((i: any) => secBoxes[i]));
    const fastenerGuards = createHorizontalFastenerGuards(secBoxes, secAdj, roles, belowMap, indices);
    const verticalRodGuards = createVerticalRodHostGuards(secBoxes, secAdj, roles, belowMap, indices, claddingFlags);
    let builtBounds: any = null;
    const builtBoxes: any[] = [];
    let activeCam = { ...DEFAULT_STUDIO_CAMERA };
    let emittedInSection = 0;

    const emittedHingePoses = new Set<any>();
    const flushReadyHingePoses = (forceAll = false) => {
      if (!hasHingeTilt) return;
      for (const asm of hingeAssemblies) {
        if (emittedHingePoses.has(asm.id)) continue;
        if (asm.globalPartIndices.some((gi: any) => !placed.has(gi))) continue;
        if (!forceAll && asm.globalRestStopIndices.some((gi: any) => !placed.has(gi))) continue;
        emittedHingePoses.add(asm.id);
        const posedParts = asm.globalPartIndices.map((gi: any) => parts[gi]);
        const ghostParts = asm.globalPartIndices.map((gi: any) => secParts[gi]);
        for (const gi of asm.globalPartIndices) {
          builtBounds = expandBoundsWithBox(builtBounds, boxes[gi]);
          builtBoxes.push(boxes[gi]);
        }
        emittedInSection++;
        globalStep++;
        curSteps.push({
          id: `ac${secIdx + 1}_hinge_${asm.id}_s${globalStep}`,
          num: globalStep,
          side: 'top',
          corner: activeCam.corner,
          az: activeCam.az,
          el: 28,
          cue: 'none',
          isHingePoseStep: true,
          parts: [],
          hingePose: {
            id: asm.id,
            angleDeg: asm.angleDeg,
            tangent: asm.tangent,
            partIds: asm.globalPartIndices.map((gi: any) => parts[gi].id),
            posedParts,
            ghostParts,
            indicators: asm.indicators,
          },
        });
      }
    };

    // Gravity-stable two-sided headed-shaft mechanism builder (parity with buildLocalSubmodelSteps):
    // When a compact standalone Technic section (3..16 parts) contains an upward-headed vertical
    // shaft (e.g. towball-axle or stop-axle resting on top of a host beam by gravity) AND underside
    // retaining collars/bushes below that host beam, assemble the host beam + gravity-stable headed
    // shafts first, and install unretained headless vertical through-axles together with their
    // retaining collars in the next step so the host beam never floats on an unretained axle.
    if (!isFigSec && placed.size === 0 && remaining.size >= 3 && remaining.size <= 16) {
      const remArr = Array.from<number>(remaining);
      const globalToLocal = new Map<number, number>();
      remArr.forEach((gi, li) => globalToLocal.set(gi, li));
      const localBoxes = remArr.map((gi) => secBoxes[gi]);
      const localRoles = remArr.map((gi) => roles[gi]);
      const localAdj = remArr.map((gi) =>
        (secAdj[gi] || [])
          .map((nb: number) => globalToLocal.get(nb))
          .filter((li: number | undefined): li is number => li !== undefined),
      );
      const localHeadedDirs = remArr.map((gi) => {
        const hd = getPartWorldHeadedShaftDir(secParts[gi]);
        return hd ? ([hd[0], hd[1], hd[2]] as const) : null;
      });
      const mechBatches = planTwoSidedMechanismSteps(localBoxes, localAdj, localRoles, localHeadedDirs);
      if (mechBatches) {
        for (const localIdxs of mechBatches) {
          if (localIdxs.length === 0) continue;
          const globalIdxs = localIdxs.map((li) => remArr[li]);
          for (const gi of globalIdxs) { remaining.delete(gi); placed.add(gi); }
          const stepBoxes = globalIdxs.map((gi) => secBoxes[gi]);
          for (const b of stepBoxes) {
            builtBounds = expandBoundsWithBox(builtBounds, b);
            builtBoxes.push(b);
          }
          emittedInSection++;
          globalStep++;
          curSteps.push({
            id: `ac${secIdx + 1}_s${globalStep}`,
            num: globalStep,
            side: 'top',
            corner: activeCam.corner,
            az: activeCam.az,
            el: 30,
            cue: 'none',
            keepUpright: true,
            parts: globalIdxs.map((gi) => secParts[gi]),
          });
        }
      }
    }

    while (remaining.size > 0) {
      const isPrereqGrounded = placed.size > 0
        ? createGroundedPrereqChecker(secAdj, belowMap, placed, remaining)
        : null;
      let frontier: any;
      if (placed.size === 0) {
        const coreNonInline = Array.from<any>(remaining).filter((i: any) => !secPartToInlineSub.has(i));
        const basePool = coreNonInline.length > 0 ? coreNonInline : Array.from<any>(remaining);
        const nonWheels = basePool.filter((i: any) => roles[i] !== 'wheel' && roles[i] !== 'pin' && !claddingFlags[i] && !secSnotAppendages.deferredLayerY.has(i) && !isPartBlockedFromBelow(i, null));
        const pool = nonWheels.length > 0 ? nonWheels : basePool;
        pool.sort((a: any, b: any) => secLayerY[a] - secLayerY[b]);
        const minY = secLayerY[pool[0]];
        const lowBand = pool.filter((i: any) => secLayerY[i] <= minY + 32);
        lowBand.sort((a: any, b: any) => {
          const sa = (partToDup.has(a) ? -80 : 0) + (roles[a] === 'structural' || roles[a] === 'wheel_holder' ? 50 : 0) + secAdj[a].length * 6 - (secLayerY[a] - minY) * 0.8;
          const sb = (partToDup.has(b) ? -80 : 0) + (roles[b] === 'structural' || roles[b] === 'wheel_holder' ? 50 : 0) + secAdj[b].length * 6 - (secLayerY[b] - minY) * 0.8;
          return sb - sa;
        });
        frontier = lowBand;
      } else {
        const rawFrontier = Array.from<any>(remaining).filter((i: any) => secAdj[i].some((nb: any) => placed.has(nb)));
        const emptyStepSet = new Set<any>();
        const baseUnblocked = rawFrontier.filter((i: any) =>
          !isCladdingWaitingForUpperSupport(i, claddingFlags, secBoxes, secAdj, placed)
          && !secSnotAppendages.isWaitingForAnchors(i, placed, remaining)
          && !isPartBlockedFromBelow(i, isPrereqGrounded)
        );
        const isPartBlockedByRod = (i: any): boolean => {
          const dup = partToDup.get(i);
          if (dup) return verticalRodGuards.isGroupBlocked(dup.group.instances[dup.instIdx], placed, remaining);
          const inl = secPartToInlineSub.get(i);
          if (inl) return verticalRodGuards.isGroupBlocked(inl.partIndices, placed, remaining);
          return verticalRodGuards.isBlocked(i, placed, remaining);
        };
        const physicalUnblocked = baseUnblocked.filter((i: any) =>
          !fastenerGuards.isBlocked(i, placed, emptyStepSet, remaining)
          && !isPartBlockedByRod(i)
          && !isPartBlockedBySandwich(i, emptyStepSet)
        );
        const sandwichUnblocked = physicalUnblocked.length > 0
          ? physicalUnblocked
          : baseUnblocked.filter((i: any) => !isPartBlockedBySandwich(i, emptyStepSet) && !isPartBlockedByRod(i));
        const fastenerUnblocked = sandwichUnblocked.length > 0
          ? sandwichUnblocked
          : baseUnblocked.filter((i: any) => !fastenerGuards.isBlocked(i, placed, emptyStepSet, remaining));
        if (fastenerUnblocked.length > 0) {
          frontier = fastenerUnblocked;
        } else if (baseUnblocked.length > 0) {
          frontier = baseUnblocked;
        } else {
          const claddingReady = rawFrontier.filter((i: any) => !isCladdingWaitingForUpperSupport(i, claddingFlags, secBoxes, secAdj, placed) && !secSnotAppendages.isWaitingForAnchors(i, placed, remaining));
          frontier = claddingReady.length > 0 ? claddingReady : rawFrontier;
        }
        if (frontier.length === 0) {
          frontier = Array.from<any>(remaining).sort((a: any, b: any) => secLayerY[a] - secLayerY[b]);
        }
        const uprightInFrontier = frontier.filter((i: any) => !isStrictDeckUndersidePart(i, secBoxes, secAdj, placed));
        if (uprightInFrontier.length > 0 && uprightInFrontier.length < frontier.length) {
          let minUnderY = Infinity;
          for (const i of frontier) {
            if (isStrictDeckUndersidePart(i, secBoxes, secAdj, placed) && secLayerY[i] < minUnderY) {
              minUnderY = secLayerY[i];
            }
          }
          const uprightNearBand = uprightInFrontier.filter((i: any) => secLayerY[i] <= minUnderY + 32);
          if (uprightNearBand.length > 0) {
            frontier = uprightNearBand;
          }
        }
        const skuCountsInBand = new Map<any, any>();
        const avoidableOverhangSet = new Set<any>();
        const isSecExcluded = (idx: number) => partToDup.has(idx) || secPartToInlineSub.has(idx);
        for (const idx of frontier) {
          const sku = secDescriptors[idx].sku;
          skuCountsInBand.set(sku, (skuCountsInBand.get(sku) || 0) + 1);
          if (
            hasAvoidableOverhang(idx, secBoxes, secAdj, placed, remaining, roles, claddingFlags) ||
            findOverhangSupportPartners(idx, placed, remaining, secBoxes, secAdj, roles, claddingFlags, belowMap, isSecExcluded).size > 0
          ) {
            avoidableOverhangSet.add(idx);
          }
        }
        const refBounds = builtBounds || sectionBounds;
        const frontierOccludedSet = builtBoxes.length >= 3
          ? findCameraOccludedBackSideParts(frontier, secBoxes, builtBoxes, activeCam)
          : undefined;
        const bridgingCandidatesSet = findComponentBridgingCandidates(frontier, placed, secAdj);
        frontier.sort((a: any, b: any) => compareFrontierCandidates(secDescriptors[a], secDescriptors[b], activeCam.corner, refBounds, skuCountsInBand, avoidableOverhangSet, frontierOccludedSet, bridgingCandidatesSet));
      }

      const anchor = frontier[0];
      const secInlineCluster = secPartToInlineSub.get(anchor);
      if (secInlineCluster) {
        const inlineIndices = secInlineCluster.partIndices.filter((pi: any) => remaining.has(pi));
        flushReadyEnclosedMinifigs(inlineIndices);
        for (const pi of inlineIndices) {
          remaining.delete(pi);
          placed.add(pi);
        }
        const inlineParts = inlineIndices.map((i: any) => secParts[i]);
        const inlineBoxes = inlineIndices.map((i: any) => secBoxes[i]);
        const camChoice = chooseStickyStepCamera(inlineBoxes, builtBoxes, builtBounds, activeCam);
        activeCam = { side: camChoice.side, corner: camChoice.corner, az: camChoice.az, el: camChoice.el };
        for (const b of inlineBoxes) {
          builtBounds = expandBoundsWithBox(builtBounds, b);
          builtBoxes.push(b);
        }
        emittedInSection++;
        globalStep++;
        const buildParts = normalizeCanonicalSubParts(inlineParts, `ac${secIdx + 1}_${secInlineCluster.id}`);
        curSteps.push({
          id: `ac${secIdx + 1}_s${globalStep}`,
          num: globalStep,
          side: camChoice.side,
          corner: camChoice.corner,
          az: camChoice.az,
          el: camChoice.el,
          cue: emittedInSection === 1 ? 'none' : camChoice.cue,
          parts: inlineParts,
          subassembly: {
            name: secInlineCluster.name,
            repeatCount: 1,
            direction: 'horizontal',
            asPages: false,
            buildParts,
            instancePartIds: [inlineParts.map((p: any) => p.id)],
          },
        });
        flushReadyHingePoses(false);
        continue;
      }

      const dupInfo = partToDup.get(anchor);

      // DUPLICATE SUBMODEL HANDLING: Build 1 canonical copy with ×N, then attach copies cleanly!
      if (dupInfo) {
        const g = dupInfo.group;
        const readyInsts: any[] = [];
        g.instances.forEach((instIndices: any, instIdx: any) => {
          const unplacedInSec = instIndices.filter((pi: any) => remaining.has(pi));
          if (unplacedInSec.length === 0) return;
          const isAnchorInst = instIdx === dupInfo.instIdx;
          const touchesPlaced = placed.size > 0 && unplacedInSec.some((pi: any) => secAdj[pi].some((nb: any) => placed.has(nb)));
          const underClear = !isInstBlockedFromBelow(instIndices, isPrereqGrounded)
            && !verticalSandwichGuards.isGroupBlocked(unplacedInSec, placed, remaining)
            && !verticalRodGuards.isGroupBlocked(unplacedInSec, placed, remaining);
          if (isAnchorInst || (touchesPlaced && underClear)) readyInsts.push(unplacedInSec);
        });

        const attachIndices = readyInsts.flat();
        flushReadyEnclosedMinifigs(attachIndices);

        // Emit the submodel's own step-by-step chapter ONCE right before its first attachment,
        // unless it is a compact 1-step submodel that reads more clearly as an inline callout box!
        let inlineMeta = inlineDupSubmodels.get(g.id) || null;
        if (!emittedSubChapters.has(g.id)) {
          const subNested: any[] = [];
          const subSteps = buildLocalSubmodelSteps(g.canonicalParts, g.id, g.repeatCount, subNested);
          if (shouldInlineSimpleSubmodel(subSteps, g.canonicalParts, subNested)) {
            inlineMeta = { inlineCam: subSteps[0], inlineSteps: serializeInlineBuildSteps(subSteps) };
            inlineDupSubmodels.set(g.id, inlineMeta);
          } else {
            const firstCur = curSteps[0];
            const isDeferrableSingleFirst = Boolean(
              isFirstSectionChunk &&
              !isFigSec &&
              curSteps.length === 1 &&
              firstCur &&
              Array.isArray(firstCur.parts) &&
              firstCur.parts.length === 1 &&
              !firstCur.attachedSubmodel &&
              !firstCur.subassembly &&
              !firstCur.isHingePoseStep &&
              !firstCur.isMinifigPoseStep &&
              !firstCur.isStandaloneFigure &&
              !firstCur.attachedMinifig &&
              !firstCur.minifigPrep,
            );
            if (!isDeferrableSingleFirst) {
              flushMainSteps();
            }
            emitSubmodelWithNested({
              id: g.id,
              name: g.name,
              repeatCount: g.repeatCount,
              canonicalParts: g.canonicalParts,
              steps: subSteps,
              nestedSubChapters: subNested,
            }, { ownerSectionId: sectionId });
          }
          emittedSubChapters.add(g.id);
        }

        for (const pi of attachIndices) { remaining.delete(pi); placed.add(pi); }
        const attachBoxes = attachIndices.map((i: any) => secBoxes[i]);
        const camChoice = chooseStickyStepCamera(attachBoxes, builtBoxes, builtBounds, activeCam);
        activeCam = { side: camChoice.side, corner: camChoice.corner, az: camChoice.az, el: camChoice.el };
        for (const b of attachBoxes) {
          builtBounds = expandBoundsWithBox(builtBounds, b);
          builtBoxes.push(b);
        }
        emittedInSection++;
        globalStep++;
        curSteps.push({
          id: `ac${secIdx+1}_s${globalStep}`,
          num: globalStep,
          side: camChoice.side,
          corner: camChoice.corner,
          az: camChoice.az,
          el: camChoice.el,
          cue: emittedInSection === 1 ? 'none' : camChoice.cue,
          parts: attachIndices.map((i: any) => secParts[i]),
          ...(inlineMeta
            ? {
                subassembly: {
                  name: g.name,
                  repeatCount: readyInsts.length,
                  direction: 'horizontal',
                  asPages: false,
                  buildParts: g.canonicalParts,
                  ...(inlineMeta.inlineSteps ? { buildSteps: inlineMeta.inlineSteps } : {}),
                  instancePartIds: readyInsts.map((inst: any) => inst.map((i: any) => secParts[i].id)),
                  ...(typeof inlineMeta.inlineCam?.az === 'number' ? { az: inlineMeta.inlineCam.az } : {}),
                  ...(typeof inlineMeta.inlineCam?.el === 'number' ? { el: inlineMeta.inlineCam.el } : {}),
                  ...(inlineMeta.inlineCam?.side ? { side: inlineMeta.inlineCam.side } : {}),
                },
              }
            : {
                attachedSubmodel: {
                  id: g.id,
                  name: g.name,
                  repeatCount: readyInsts.length,
                  totalRepeatCount: g.repeatCount,
                  canonicalParts: g.canonicalParts,
                },
              }),
        });
        flushReadyHingePoses();
        flushReadyEnclosedMinifigs();
        continue;
      }

      // NORMAL STEP (non-duplicate-submodel bricks)
      const placedBeforeStep = new Set<any>(placed);
      const isSecExcluded = (idx: number) => partToDup.has(idx);
      const isSecArticulatedExcluded = (idx: number) => partToDup.has(idx) || secHingedPartSet.has(idx);
      const hangingIndices = placedBeforeStep.size > 0
        ? (detectHangingSubassembly(anchor, secBoxes, secAdj, placedBeforeStep, remaining, roles, claddingFlags, { isExcluded: isSecExcluded }) ||
           detectArticulatedClipSubassembly(anchor, secArticulatedInputs, secAdj, placedBeforeStep, remaining, { isExcluded: isSecArticulatedExcluded }))
        : null;
      if (
        hangingIndices &&
        !verticalSandwichGuards.isGroupBlocked(hangingIndices, placedBeforeStep, remaining)
      ) {
        flushReadyEnclosedMinifigs(hangingIndices);
        const hangParts = hangingIndices.map((i: any) => secParts[i]);
        const hangBoxes = hangingIndices.map((i: any) => secBoxes[i]);
        const hangSubId = `ac${secIdx + 1}_hang_${globalStep + 1}`;
        const hangCanonical = normalizeCanonicalSubParts(hangParts, hangSubId);
        const hangNested: any[] = [];
        const hangSteps = buildLocalSubmodelSteps(hangCanonical, hangSubId, 1, hangNested);
        const hangName = 'Sub-Assembly';
        const isInlineHang = shouldInlineSimpleSubmodel(hangSteps, hangCanonical, hangNested);
        if (!isInlineHang) {
          flushMainSteps();
          emitSubmodelWithNested({
            id: hangSubId,
            name: hangName,
            repeatCount: 1,
            canonicalParts: hangCanonical,
            steps: hangSteps,
            nestedSubChapters: hangNested,
          }, { ownerSectionId: sectionId });
        }
        for (const pi of hangingIndices) { remaining.delete(pi); placed.add(pi); }
        const camChoice = chooseStickyStepCamera(hangBoxes, builtBoxes, builtBounds, activeCam);
        activeCam = { side: camChoice.side, corner: camChoice.corner, az: camChoice.az, el: camChoice.el };
        for (const b of hangBoxes) {
          builtBounds = expandBoundsWithBox(builtBounds, b);
          builtBoxes.push(b);
        }
        emittedInSection++;
        globalStep++;
        curSteps.push({
          id: `ac${secIdx + 1}_s${globalStep}`,
          num: globalStep,
          side: camChoice.side,
          corner: camChoice.corner,
          az: camChoice.az,
          el: camChoice.el,
          cue: emittedInSection === 1 ? 'none' : camChoice.cue,
          parts: hangParts,
          ...(isInlineHang
            ? {
                subassembly: {
                  name: hangName,
                  repeatCount: 1,
                  direction: 'horizontal',
                  asPages: false,
                  buildParts: hangCanonical,
                  ...(serializeInlineBuildSteps(hangSteps) ? { buildSteps: serializeInlineBuildSteps(hangSteps) } : {}),
                  instancePartIds: [hangParts.map((p: any) => p.id)],
                  ...(typeof hangSteps[0]?.az === 'number' ? { az: hangSteps[0].az } : {}),
                  ...(typeof hangSteps[0]?.el === 'number' ? { el: hangSteps[0].el } : {}),
                  ...(hangSteps[0]?.side ? { side: hangSteps[0].side } : {}),
                },
              }
            : {
                attachedSubmodel: {
                  id: hangSubId,
                  name: hangName,
                  repeatCount: 1,
                  totalRepeatCount: 1,
                  canonicalParts: hangCanonical,
                },
              }),
        });
        flushReadyHingePoses();
        flushReadyEnclosedMinifigs();
        continue;
      }

      const anchorY = secLayerY[anchor];
      const anchorConnectedToPrev = placedBeforeStep.size > 0 && secAdj[anchor].some((nb: any) => placedBeforeStep.has(nb));
      const anchorIsStrictUnderside = placedBeforeStep.size > 0 && isStrictDeckUndersidePart(anchor, secBoxes, secAdj, placedBeforeStep);
      const overhangSupportPartners = placedBeforeStep.size > 0 && !anchorIsStrictUnderside
        ? findOverhangSupportPartners(anchor, placedBeforeStep, remaining, secBoxes, secAdj, roles, claddingFlags, belowMap, isSecExcluded)
        : undefined;
      const anchorHasAvoidableOverhang = placedBeforeStep.size > 0 && (
        hasAvoidableOverhang(anchor, secBoxes, secAdj, placedBeforeStep, remaining, roles, claddingFlags) ||
        Boolean(overhangSupportPartners && overhangSupportPartners.size > 0)
      );
      const coPlanarFloorPartners = placedBeforeStep.size === 0
        ? findCoPlanarFloorFoundation(anchor, remaining, secBoxes, secAdj, roles, claddingFlags, belowMap, isSecExcluded)
        : undefined;
      const stepLayerIndices = builtBoxes.length >= 3
        ? Array.from<any>(remaining).filter((i: any) => Math.abs(secLayerY[i] - anchorY) <= 24.5)
        : [];
      const cameraOccludedSet = stepLayerIndices.length > 0
        ? findCameraOccludedBackSideParts(stepLayerIndices, secBoxes, builtBoxes, activeCam)
        : undefined;
      const stepIndices = selectDynamicStepIndices({
        anchor,
        parts: secDescriptors,
        getEligibleCandidates: (placedInStep: any) => {
          const supportSet = placedBeforeStep.size > 0 ? placedBeforeStep : placedInStep;
          return Array.from<any>(remaining).filter((i: any) => {
            if (placedInStep.has(i)) return false;
            if (partToDup.has(i)) return false;
            if (secPartToInlineSub.has(i)) return false;
            if (
              placedBeforeStep.size > 0 &&
              ((isHangingFromPlaced(i, secBoxes, secAdj, placedBeforeStep, roles, claddingFlags) &&
                detectHangingSubassembly(i, secBoxes, secAdj, placedBeforeStep, remaining, roles, claddingFlags, { isExcluded: isSecExcluded }) !== null) ||
               detectArticulatedClipSubassembly(i, secArticulatedInputs, secAdj, placedBeforeStep, remaining, { isExcluded: isSecArticulatedExcluded }) !== null)
            ) return false;
            const isOverhangPartner = Boolean(overhangSupportPartners && overhangSupportPartners.has(i));
            if (!isOverhangPartner && isCladdingWaitingForUpperSupport(i, claddingFlags, secBoxes, secAdj, supportSet)) return false;
            if (!isOverhangPartner && secSnotAppendages.isWaitingForAnchors(i, supportSet, remaining)) return false;
            if (Math.abs(secLayerY[i] - anchorY) > (isOverhangPartner ? 24.5 : layerBandTol)) return false;
            if (fastenerGuards.isBlocked(i, placedBeforeStep, placedInStep, remaining)) return false;
            if (verticalRodGuards.isBlocked(i, placedBeforeStep, remaining)) return false;
            if (verticalSandwichGuards.isBlocked(i, placedBeforeStep, placedInStep, remaining)) return false;
            if (placedBeforeStep.size > 0) {
              if (isOverhangPartner) return true;
              if (isStrictDeckUndersidePart(i, secBoxes, secAdj, placedBeforeStep) !== anchorIsStrictUnderside) return false;
              if (
                !anchorHasAvoidableOverhang &&
                (hasAvoidableOverhang(i, secBoxes, secAdj, placedBeforeStep, remaining, roles, claddingFlags) ||
                  findOverhangSupportPartners(i, placedBeforeStep, remaining, secBoxes, secAdj, roles, claddingFlags, belowMap, isSecExcluded).size > 0)
              ) return false;
              if (!verticalSandwichGuards.hasPlacedAbove(i, placedBeforeStep, remaining) && belowMap[i].some((u: any) => !placedBeforeStep.has(u) && (isPrereqGrounded as any)(u))) return false;
            } else {
              if (belowMap[i].length > 0) return false;
              if (coPlanarFloorPartners?.has(i)) return true;
            }
            return isCandidateConnectedForStep(i, anchorConnectedToPrev, secAdj, placedBeforeStep, placedInStep);
          });
        },
        modelBounds: sectionBounds,
        builtBounds,
        activeCam,
        isFirstStep: placedBeforeStep.size === 0,
        totalPartsInScope: indices.length,
        coPlanarFloorPartners,
        overhangSupportPartners,
        cameraOccludedSet,
        pacing: effectivePacing,
        layerByLayer: isLayerByLayer,
      });

      for (const i of stepIndices) {
        remaining.delete(i);
        placed.add(i);
      }

      // If this step places an overhead roof brick over an enclosed minifig, pose & place that minifig right BEFORE!
      flushReadyEnclosedMinifigs(stepIndices);

      const stepBoxes = stepIndices.map((i: any) => secBoxes[i]);
      const camChoice = chooseStickyStepCamera(stepBoxes, builtBoxes, builtBounds, activeCam);
      activeCam = { side: camChoice.side, corner: camChoice.corner, az: camChoice.az, el: camChoice.el };
      for (const b of stepBoxes) {
        builtBounds = expandBoundsWithBox(builtBounds, b);
        builtBoxes.push(b);
      }

      emittedInSection++;
      globalStep++;
      curSteps.push({
        id: `ac${secIdx+1}_s${globalStep}`,
        num: globalStep,
        side: camChoice.side,
        corner: camChoice.corner,
        az: camChoice.az,
        el: camChoice.el,
        cue: emittedInSection === 1 ? 'none' : camChoice.cue,
        parts: stepIndices.map((i: any) => secParts[i]),
      });

      flushReadyHingePoses();

      // If this step finished the floor/seat under an enclosed minifig, pose & place it right now!
      flushReadyEnclosedMinifigs();
    }

    flushReadyHingePoses(true);

    // Place any remaining open-air / exterior minifigures at the end of this build section
    while (unplacedMinifigs.length > 0) {
      const entry = unplacedMinifigs.shift()!;
      emitMinifigPlacement(entry.nm);
    }

    flushMainSteps();
  });

  const placedChapters = applyMinifigPlacementToChapters(chapters, deps.state?.minifigPlacement);
  const camAspect = getActivePageLayoutAspect();
  optimizeManualStepCameras(placedChapters, camAspect);
  const dupSummary = dupGroups.length > 0 ? ` · ${dupGroups.length} repeated submodel${dupGroups.length === 1 ? '' : 's'}` : '';
  return { title: parsed.title, subtitle: `${parts.length} pieces · ${globalStep} steps${dupSummary}`, chapters: placedChapters, _parsed: parsed, _mode: mode, _subdivisionPlan: null, _stepGenOpts: resolvedStepGenOpts, _cameraLayoutAspect: camAspect };
}

// =========================================================================
// PARTIAL / SUBSECTION STEP REGENERATION
// =========================================================================
function buildSyntheticParsedFromModel(model: any) {
  if (!model || !Array.isArray(model.chapters)) return null;
  const parts: any[] = [];
  const seenIds = new Set<string>();
  let absStep = 0;
  for (const ch of model.chapters) {
    for (const step of ch.steps || []) {
      absStep++;
      for (const p of step.parts || []) {
        if (!p || !p.id || seenIds.has(p.id)) continue;
        seenIds.add(p.id);
        parts.push({ ...p, origStep: p.origStep ?? absStep, sub: p.sub ?? ch.name ?? '' });
      }
    }
  }
  return {
    title: model.title || 'Model',
    parts,
    hasSteps: absStep > 1,
    submodelCount: Math.max(0, (model.chapters?.length || 1) - 1),
  };
}

function regenerateModelStepsSubset({
  model,
  parsed,
  effectiveSpans,
  mode = 'auto',
  subdivisionPlan = null,
  overrides = {},
  stepGenOpts = null,
}: {
  model: any;
  parsed: any;
  effectiveSpans: Array<{ start: number; end: number }>;
  mode?: 'auto' | 'keep';
  subdivisionPlan?: any;
  overrides?: Record<string, any>;
  stepGenOpts?: any;
}) {
  if (!model || !Array.isArray(model.chapters) || !Array.isArray(effectiveSpans) || effectiveSpans.length === 0) {
    return null;
  }

  const parsedPartById = new Map<string, any>();
  for (const p of parsed?.parts || []) {
    if (p?.id) parsedPartById.set(p.id, p);
  }

  const workingParts: any[] = [];
  const partSpaceKeyToIdx = new Map<string, number>();
  const flatSteps: Array<{
    chIdx: number;
    stepIdx: number;
    absNum: number;
    ch: any;
    step: any;
    spaceKey: string;
    partIndices: number[];
  }> = [];

  let absNum = 0;
  model.chapters.forEach((ch: any, chIdx: number) => {
    const spaceKey = ch?.kind === 'submodel' ? `sub:${ch.sectionId || ch.id || chIdx}` : 'world';
    (ch.steps || []).forEach((step: any, stepIdx: number) => {
      absNum++;
      const partIndices: number[] = [];
      for (const p of step.parts || []) {
        if (!p?.id) continue;
        const compositeKey = `${spaceKey}|${p.id}`;
        let gi = partSpaceKeyToIdx.get(compositeKey);
        if (gi === undefined) {
          const orig = parsedPartById.get(p.id);
          gi = workingParts.length;
          partSpaceKeyToIdx.set(compositeKey, gi);
          workingParts.push({
            ...p,
            origStep: orig?.origStep ?? p.origStep ?? absNum,
            sub: orig?.sub ?? p.sub ?? '',
          });
        }
        partIndices.push(gi);
      }
      flatSteps.push({ chIdx, stepIdx, absNum, ch, step, spaceKey, partIndices });
    });
  });

  // Partition spans so no span crosses between a `kind: 'submodel'` chapter (local coords)
  // and a `kind !== 'submodel'` chapter (world coords), or between two distinct submodels.
  const rawSortedSpans = [...effectiveSpans]
    .filter((sp) => sp.start >= 1 && sp.end >= sp.start && sp.start <= flatSteps.length)
    .map((sp) => ({ start: sp.start, end: Math.min(flatSteps.length, sp.end) }))
    .sort((a, b) => a.start - b.start);

  const sortedSpans: Array<{ start: number; end: number; spaceKey: string }> = [];
  for (const sp of rawSortedSpans) {
    let curStart = sp.start;
    let curKey = flatSteps[sp.start - 1].spaceKey;
    for (let a = sp.start + 1; a <= sp.end; a++) {
      const k = flatSteps[a - 1].spaceKey;
      if (k !== curKey) {
        sortedSpans.push({ start: curStart, end: a - 1, spaceKey: curKey });
        curStart = a;
        curKey = k;
      }
    }
    sortedSpans.push({ start: curStart, end: sp.end, spaceKey: curKey });
  }

  if (sortedSpans.length === 0) return null;

  // Build subsetIndexToGlobal matching the exact concatenation order of target parts across effectiveSpans
  const subsetIndexToGlobal: number[] = [];
  const subsetSeen = new Set<number>();
  const partialSpansPayload: any[] = [];

  for (const sp of sortedSpans) {
    const prePlacedIndices: number[] = [];
    for (let a = 1; a < sp.start; a++) {
      if (flatSteps[a - 1].spaceKey !== sp.spaceKey) continue;
      for (const gi of flatSteps[a - 1].partIndices) prePlacedIndices.push(gi);
    }
    const targetIndices: number[] = [];
    for (let a = sp.start; a <= sp.end; a++) {
      for (const gi of flatSteps[a - 1].partIndices) {
        targetIndices.push(gi);
        if (!subsetSeen.has(gi)) {
          subsetSeen.add(gi);
          subsetIndexToGlobal.push(gi);
        }
      }
    }
    const prevEntry = sp.start > 1 && flatSteps[sp.start - 2].spaceKey === sp.spaceKey
      ? flatSteps[sp.start - 2]
      : null;
    const prevOv = prevEntry ? overrides?.[prevEntry.step.id] : null;
    const initialCam = prevEntry
      ? {
          side: prevOv?.side || prevEntry.step.side || 'top',
          corner: prevOv?.corner || prevEntry.step.corner || 'front_right',
        }
      : { side: 'top', corner: 'front_right' };

    partialSpansPayload.push({
      origStart: sp.start,
      origEnd: sp.end,
      prePlacedIndices,
      targetIndices,
      initialCam,
    });
  }

  const regenEpoch = Date.now().toString(36);
  const workingParsed = {
    ...(parsed || {}),
    title: model.title || parsed?.title || 'Model',
    parts: workingParts,
    hasSteps: Boolean(parsed?.hasSteps),
  };

  const genOut: any = buildManualFromParsed(workingParsed, mode, subdivisionPlan, {
    spans: partialSpansPayload,
    subsetIndexToGlobal,
    regenEpoch,
  }, stepGenOpts);
  const spanResults: any[] = genOut?.spanResults || [];
  const spanByStart = new Map<number, any>();
  const stepToSpan = new Map<number, any>();
  for (const res of spanResults) {
    spanByStart.set(res.origStart, res);
    for (let a = res.origStart; a <= res.origEnd; a++) {
      stepToSpan.set(a, res);
    }
  }

  // Splice generated steps/chapters back into model.chapters while keeping every untouched step intact
  const nextChapters: any[] = [];
  const removedStepIds = new Set<string>();
  const bagBreakStepIds: string[] = [];
  const spanChanges: Array<{ origStart: number; origEnd: number; newCount: number }> = [];
  let firstNewStepId: string | null = null;
  let totalOldStepsReplaced = 0;
  let totalNewStepsCreated = 0;
  let totalPartsRegenerated = 0;
  let chapterSplitSeq = 0;

  for (let chIdx = 0; chIdx < model.chapters.length; chIdx++) {
    const origCh = model.chapters[chIdx];
    const chEntries = flatSteps.filter((e) => e.chIdx === chIdx);
    let pendingSteps: any[] = [];
    let hasEmittedSplitFromThisCh = false;

    const flushPending = (suffixName?: string) => {
      if (pendingSteps.length === 0) return;
      nextChapters.push({
        ...origCh,
        id: hasEmittedSplitFromThisCh ? `${origCh.id}_p${++chapterSplitSeq}` : origCh.id,
        name: suffixName !== undefined ? suffixName : origCh.name,
        steps: pendingSteps,
      });
      pendingSteps = [];
      hasEmittedSplitFromThisCh = true;
    };

    for (const entry of chEntries) {
      const spRes = stepToSpan.get(entry.absNum);
      if (!spRes) {
        pendingSteps.push(entry.step);
        continue;
      }

      removedStepIds.add(entry.step.id);
      totalOldStepsReplaced++;

      if (entry.absNum !== spRes.origStart) {
        // Already spliced when we encountered spRes.origStart
        continue;
      }

      const sections = (spRes.sections || []).filter((s: any) => s.steps && s.steps.length > 0);
      const flatNewSteps = sections.flatMap((s: any) => s.steps);
      totalNewStepsCreated += flatNewSteps.length;
      for (const s of flatNewSteps) {
        totalPartsRegenerated += (s.parts?.length || 0);
        if (!firstNewStepId) firstNewStepId = s.id;
      }
      spanChanges.push({
        origStart: spRes.origStart,
        origEnd: spRes.origEnd,
        newCount: flatNewSteps.length,
      });

      if (spRes.outputMode === 'modular_chapters' && sections.length > 1) {
        flushPending();
        sections.forEach((sec: any, secIdx: number) => {
          nextChapters.push({
            id: `pgen_ch_${regenEpoch}_${++chapterSplitSeq}_${secIdx + 1}`,
            name: sec.name || `Section ${secIdx + 1}`,
            kind: 'module',
            sectionId: `pgen_sec_${regenEpoch}_${secIdx + 1}`,
            steps: sec.steps,
          });
        });
      } else {
        if (spRes.outputMode === 'numbered_bags' && sections.length > 1) {
          for (const sec of sections) {
            if (sec.steps[0]?.id) bagBreakStepIds.push(sec.steps[0].id);
          }
        }
        pendingSteps.push(...flatNewSteps);
      }
    }

    flushPending();
  }

  return {
    chapters: nextChapters,
    removedStepIds: Array.from(removedStepIds),
    bagBreakStepIds,
    spanChanges,
    firstNewStepId,
    regeneratedStepCount: totalOldStepsReplaced,
    newStepCount: totalNewStepsCreated,
    totalPartsRegenerated,
  };
}

// =========================================================================

  return {
    cleanSubName,
    readZipEntryBytes,
    readZipEntryText,
    bytesToBase64,
    extractIoArchive,
    parseImportedModel,
    computeWorldBox,
    computeWorldSubBoxes,
    prepareSubdivisionData,
    getActivePageLayoutAspect,
    optimizeManualStepCameras,
    assignAutoPlacementOffsets,
    buildManualFromParsed,
    buildSyntheticParsedFromModel,
    regenerateModelStepsSubset,
  };
}
