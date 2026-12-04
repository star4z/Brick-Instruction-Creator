import {
  STUD_INNER_COLOR_FLAG,
  STUD_SIDE_COLOR_FLAG,
  ensureCompiledCavityAo,
  isDirectRgbColor,
  type CompiledDatMesh,
} from '../engine/datCompiler';
import { computeStepCameraFraming } from '../engine/stepCamera';
import {
  DEFAULT_ARROW_COLOR,
  collectArrowNeighborRgbs,
  resolveContrastArrowColor,
  type ArrowColorNeighbor,
  type ArrowOccluder,
  type PlacementArrowSpec,
} from '../engine/placementArrows';
import { buildPlayFeatureArrowSpec } from '../engine/playFeatures';
import {
  COLORS,
  isBrickLinkTorsoAssemblyId,
  normId,
  resolveColorInfo,
  type PartCatalogEntry,
} from './catalog';
import {
  ByteBuf,
  FloatBuf,
  R_ID,
  hexToRgb255,
  xformNorm,
  xformPt,
} from './math3d';
import type { RuntimeMeshBuffers } from './webglEngine';

export interface MeshBuilderDeps {
  compileEmbeddedDat: (partId: string) => CompiledDatMesh | null;
  resolvePart: (partId: string) => PartCatalogEntry;
  computeWorldBox: (part: any) => any;
}

export function buildMeshBuffers(prevParts: readonly any[], newParts: readonly any[], opts: any, deps: MeshBuilderDeps): RuntimeMeshBuffers {
  const totalParts = prevParts.length + newParts.length;
  const starkBlack = Boolean(opts.starkBlackOutlines);
  const heroQuality = Boolean(opts.heroQuality);
  const emitHeroEdges = Boolean(opts.includeHeroEdges) || starkBlack;
  const skipEdges = Boolean(opts.skipEdges);
  const includeEdges = !skipEdges && (starkBlack || totalParts <= 520);
  const emitProcEdges = !skipEdges && (!heroQuality || emitHeroEdges) && includeEdges;
  const skipCondLines = Boolean(opts.skipCondLines) || skipEdges;
  const mayHighlight = Boolean(opts.highlightNew || opts.highlightOnlyPartIds);
  let estTriFloats = 0;
  const countPartTriFloats = (p: any) => {
    if (!p) return;
    if (p.children && p.children.length > 0) {
      for (const ch of p.children) countPartTriFloats(ch);
      return;
    }
    const c = deps.compileEmbeddedDat(p.p);
    if (c) {
      estTriFloats += c.tris.length;
      if (c.texBatches && c.texBatches.length > 0 && opts.partColorOverrides) {
        for (const tb of c.texBatches) estTriFloats += tb.tris.length;
      }
    } else {
      estTriFloats += 180;
    }
  };
  for (const p of prevParts) countPartTriFloats(p);
  for (const p of newParts) countPartTriFloats(p);
  const opCap = Math.max(totalParts * 180, estTriFloats);
  const opColCap = Math.max(totalParts * 240, Math.ceil((opCap / 3) * 4));
  const opPos = new FloatBuf(opCap), opNorm = new FloatBuf(opCap), opCol = new ByteBuf(opColCap);
  const trPos = new FloatBuf(2048), trNorm = new FloatBuf(2048), trCol = new ByteBuf(2048);
  const lnPos = new FloatBuf(skipEdges ? 0 : totalParts * 60), lnCol = new ByteBuf(skipEdges ? 0 : totalParts * 80);
  const hlLnPos = new FloatBuf(mayHighlight ? Math.max(256, newParts.length * 60) : 0), hlLnCol = new ByteBuf(mayHighlight ? Math.max(256, newParts.length * 80) : 0);
  const cCap = skipCondLines ? 0 : totalParts * 48;
  const cColCap = skipCondLines ? 0 : totalParts * 64;
  const hlCCap = (skipCondLines || !mayHighlight) ? 0 : Math.max(256, newParts.length * 48);
  const hlCColCap = (skipCondLines || !mayHighlight) ? 0 : Math.max(256, newParts.length * 64);
  const cPos = new FloatBuf(cCap), cOther = new FloatBuf(cCap), cC1 = new FloatBuf(cCap), cC2 = new FloatBuf(cCap), cCol = new ByteBuf(cColCap);
  const hlCPos = new FloatBuf(hlCCap), hlCOther = new FloatBuf(hlCCap), hlCC1 = new FloatBuf(hlCCap), hlCC2 = new FloatBuf(hlCCap), hlCCol = new ByteBuf(hlCColCap);
  let activeLineHighlighted = false;
  const texGroups = new Map();
  const placementArrowSpecs: PlacementArrowSpec[] = [];

  const smoothCurves = true;

  const pushTri = (a: any, b: any, c: any, n: any, col: any, aByte: any) => {
    const isTrans = aByte < 245;
    const P = isTrans ? trPos : opPos, N = isTrans ? trNorm : opNorm, C = isTrans ? trCol : opCol;
    P.push9(a[0],a[1],a[2], b[0],b[1],b[2], c[0],c[1],c[2]);
    N.push9(n[0],n[1],n[2], n[0],n[1],n[2], n[0],n[1],n[2]);
    C.push12(col[0], col[1], col[2], aByte);
  };
  const pushTriSmooth = (a: any, b: any, c: any, na: any, nb: any, nc: any, col: any, aByte: any) => {
    const isTrans = aByte < 245;
    const P = isTrans ? trPos : opPos, N = isTrans ? trNorm : opNorm, C = isTrans ? trCol : opCol;
    P.push9(a[0],a[1],a[2], b[0],b[1],b[2], c[0],c[1],c[2]);
    N.push9(na[0],na[1],na[2], nb[0],nb[1],nb[2], nc[0],nc[1],nc[2]);
    C.push12(col[0], col[1], col[2], aByte);
  };
  const pushEdge = (a: any, b: any, col: any, aByte: any) => {
    const P = activeLineHighlighted ? hlLnPos : lnPos;
    const C = activeLineHighlighted ? hlLnCol : lnCol;
    P.push3(a[0],a[1],a[2]); P.push3(b[0],b[1],b[2]);
    C.push4(col[0],col[1],col[2],aByte); C.push4(col[0],col[1],col[2],aByte);
  };
  const pushCondEdge = (a: any, b: any, ctrl1: any, ctrl2: any, col: any, aByte: any) => {
    if (skipCondLines) return;
    const P = activeLineHighlighted ? hlCPos : cPos;
    const O = activeLineHighlighted ? hlCOther : cOther;
    const C1 = activeLineHighlighted ? hlCC1 : cC1;
    const C2 = activeLineHighlighted ? hlCC2 : cC2;
    const Col = activeLineHighlighted ? hlCCol : cCol;
    P.push3(a[0],a[1],a[2]); O.push3(b[0],b[1],b[2]); C1.push3(ctrl1[0],ctrl1[1],ctrl1[2]); C2.push3(ctrl2[0],ctrl2[1],ctrl2[2]); Col.push4(col[0],col[1],col[2],aByte);
    P.push3(b[0],b[1],b[2]); O.push3(a[0],a[1],a[2]); C1.push3(ctrl1[0],ctrl1[1],ctrl1[2]); C2.push3(ctrl2[0],ctrl2[1],ctrl2[2]); Col.push4(col[0],col[1],col[2],aByte);
  };

  const addBox = (cx: any, cy: any, cz: any, w: any, h: any, d: any, m: any, ox: any, oy: any, oz: any, hinge: any, col: any, eCol: any, aByte: any, eAlpha = aByte) => {
    const hw=w/2, hh=h/2, hd=d/2;
    if (heroQuality && hw > 0.6 && hh > 0.6 && hd > 0.6) {
      // Micro-beveled LEGO ABS brick: inset main faces + 12 chamfered 45° edges + 8 corner facets
      // catches realistic glossy studio softbox highlights along every brick seam!
      const b = Math.min(0.48, hw * 0.16, hh * 0.16, hd * 0.16);
      const iw = hw - b, ih = hh - b, id = hd - b;
      const pt = (x: any, y: any, z: any) => xformPt([cx + x, cy + y, cz + z], m, ox, oy, oz, hinge);
      const qFace = (p0: any, p1: any, p2: any, p3: any, nLocal: any) => {
        const wn = xformNorm(nLocal, m, hinge);
        pushTri(p0, p1, p2, wn, col, aByte);
        pushTri(p0, p2, p3, wn, col, aByte);
      };
      // 6 inset face quads (4 corners per face)
      const fZ1 = [pt(-iw,-ih, hd), pt( iw,-ih, hd), pt( iw, ih, hd), pt(-iw, ih, hd)];
      const fZ0 = [pt( iw,-ih,-hd), pt(-iw,-ih,-hd), pt(-iw, ih,-hd), pt( iw, ih,-hd)];
      const fY1 = [pt(-iw, hh, id), pt( iw, hh, id), pt( iw, hh,-id), pt(-iw, hh,-id)];
      const fY0 = [pt(-iw,-hh,-id), pt( iw,-hh,-id), pt( iw,-hh, id), pt(-iw,-hh, id)];
      const fX1 = [pt( hw,-ih, id), pt( hw,-ih,-id), pt( hw, ih,-id), pt( hw, ih, id)];
      const fX0 = [pt(-hw,-ih,-id), pt(-hw,-ih, id), pt(-hw, ih, id), pt(-hw, ih,-id)];

      qFace(fZ1[0], fZ1[1], fZ1[2], fZ1[3], [0, 0, 1]);
      qFace(fZ0[0], fZ0[1], fZ0[2], fZ0[3], [0, 0,-1]);
      qFace(fY1[0], fY1[1], fY1[2], fY1[3], [0, 1, 0]);
      qFace(fY0[0], fY0[1], fY0[2], fY0[3], [0,-1, 0]);
      qFace(fX1[0], fX1[1], fX1[2], fX1[3], [1, 0, 0]);
      qFace(fX0[0], fX0[1], fX0[2], fX0[3], [-1, 0, 0]);

      const s2 = 0.70710678;
      const s3 = 0.57735027;
      // 4 top edge bevels
      qFace(fZ1[3], fZ1[2], fY1[1], fY1[0], [0, s2, s2]);
      qFace(fZ0[3], fZ0[2], fY1[3], fY1[2], [0, s2,-s2]);
      qFace(fX1[3], fX1[2], fY1[2], fY1[1], [s2, s2, 0]);
      qFace(fX0[3], fX0[2], fY1[0], fY1[3], [-s2, s2, 0]);
      // 4 bottom edge bevels
      qFace(fY0[3], fY0[2], fZ1[1], fZ1[0], [0,-s2, s2]);
      qFace(fY0[1], fY0[0], fZ0[1], fZ0[0], [0,-s2,-s2]);
      qFace(fY0[2], fY0[1], fX1[1], fX1[0], [s2,-s2, 0]);
      qFace(fY0[0], fY0[3], fX0[1], fX0[0], [-s2,-s2, 0]);
      // 4 vertical edge bevels
      qFace(fZ1[1], fX1[0], fX1[3], fZ1[2], [s2, 0, s2]);
      qFace(fX1[1], fZ0[0], fZ0[3], fX1[2], [s2, 0,-s2]);
      qFace(fZ0[1], fX0[0], fX0[3], fZ0[2], [-s2, 0,-s2]);
      qFace(fX0[1], fZ1[0], fZ1[3], fX0[2], [-s2, 0, s2]);
      // 8 corner bevel triangles
      pushTri(fZ1[2], fX1[3], fY1[1], xformNorm([ s3, s3, s3], m, hinge), col, aByte);
      pushTri(fX1[2], fZ0[3], fY1[2], xformNorm([ s3, s3,-s3], m, hinge), col, aByte);
      pushTri(fZ0[2], fX0[3], fY1[3], xformNorm([-s3, s3,-s3], m, hinge), col, aByte);
      pushTri(fX0[2], fZ1[3], fY1[0], xformNorm([-s3, s3, s3], m, hinge), col, aByte);
      pushTri(fZ1[1], fY0[2], fX1[0], xformNorm([ s3,-s3, s3], m, hinge), col, aByte);
      pushTri(fX1[1], fY0[1], fZ0[0], xformNorm([ s3,-s3,-s3], m, hinge), col, aByte);
      pushTri(fZ0[1], fY0[0], fX0[0], xformNorm([-s3,-s3,-s3], m, hinge), col, aByte);
      pushTri(fX0[1], fY0[3], fZ1[0], xformNorm([-s3,-s3, s3], m, hinge), col, aByte);
      if (emitProcEdges) {
        const eh = hw + 0.04, ey = hh + 0.04, ed = hd + 0.04;
        const ev = [
          pt(-eh,-ey, ed), pt( eh,-ey, ed), pt( eh, ey, ed), pt(-eh, ey, ed),
          pt(-eh,-ey,-ed), pt( eh,-ey,-ed), pt( eh, ey,-ed), pt(-eh, ey,-ed),
        ];
        for (const [i,j] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])
          pushEdge(ev[i], ev[j], eCol, eAlpha);
      }
      return;
    }

    const v = [
      xformPt([cx-hw,cy-hh,cz+hd],m,ox,oy,oz,hinge), xformPt([cx+hw,cy-hh,cz+hd],m,ox,oy,oz,hinge),
      xformPt([cx+hw,cy+hh,cz+hd],m,ox,oy,oz,hinge), xformPt([cx-hw,cy+hh,cz+hd],m,ox,oy,oz,hinge),
      xformPt([cx-hw,cy-hh,cz-hd],m,ox,oy,oz,hinge), xformPt([cx+hw,cy-hh,cz-hd],m,ox,oy,oz,hinge),
      xformPt([cx+hw,cy+hh,cz-hd],m,ox,oy,oz,hinge), xformPt([cx-hw,cy+hh,cz-hd],m,ox,oy,oz,hinge),
    ];
    const faces = [
      [[0,1,2,3],[0,0,1]], [[5,4,7,6],[0,0,-1]], [[3,2,6,7],[0,1,0]],
      [[4,5,1,0],[0,-1,0]], [[1,5,6,2],[1,0,0]], [[4,0,3,7],[-1,0,0]],
    ];
    for (const [q, n] of faces) {
      const wn = xformNorm(n, m, hinge);
      pushTri(v[q[0]],v[q[1]],v[q[2]], wn, col, aByte);
      pushTri(v[q[0]],v[q[2]],v[q[3]], wn, col, aByte);
    }
    if (includeEdges) {
      for (const [i,j] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])
        pushEdge(v[i], v[j], eCol, eAlpha);
    }
  };

  const addCyl = (cx: any, cy: any, cz: any, rTop: any, rBot: any, h: any, axis: any, segs: any, m: any, ox: any, oy: any, oz: any, hinge: any, col: any, eCol: any, aByte: any, bevelTop = false, sideCol : any = null) => {
    const wallCol = sideCol || col;
    const effSegs = heroQuality
      ? Math.max(segs, 24)
      : Math.max(segs, Math.max(rTop, rBot) > 7 ? 20 : 16);
    const hh = h / 2;
    const mk = (u: any, v: any, t: any) => axis === 'y' ? [cx+u,cy+t,cz+v] : axis === 'x' ? [cx+t,cy+u,cz+v] : [cx+u,cy+v,cz+t];
    const mkN = (u: any, v: any, t: any) => xformNorm(axis === 'y' ? [u, t, v] : axis === 'x' ? [t, u, v] : [u, v, t], m, hinge);
    const nTop = xformNorm(axis==='y'?[0,1,0]:axis==='x'?[1,0,0]:[0,0,1], m, hinge);
    const nBot = [-nTop[0], -nTop[1], -nTop[2]];
    const topC = xformPt(mk(0,0,hh), m, ox, oy, oz, hinge);
    const botC = xformPt(mk(0,0,-hh), m, ox, oy, oz, hinge);
    const useBevel = heroQuality && bevelTop && rTop > 1.0 && h > 1.2;
    const bev = useBevel ? Math.min(0.42, rTop * 0.12, h * 0.16) : 0;
    const sideTopY = hh - bev;
    const capR = rTop - bev;
    const topRimPts = [];
    const botRimPts = [];
    for (let i = 0; i < effSegs; i++) {
      const a0 = (i/effSegs)*Math.PI*2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      topRimPts.push(xformPt(mk(c0*(useBevel ? capR : rTop), s0*(useBevel ? capR : rTop), hh), m, ox, oy, oz, hinge));
      botRimPts.push(xformPt(mk(c0*rBot, s0*rBot, -hh), m, ox, oy, oz, hinge));
    }
    for (let i = 0; i < effSegs; i++) {
      const next = (i + 1) % effSegs;
      const prev = (i + effSegs - 1) % effSegs;
      const a0 = (i/effSegs)*Math.PI*2, a1 = ((i+1)/effSegs)*Math.PI*2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const t0 = xformPt(mk(c0*rTop, s0*rTop, sideTopY), m, ox, oy, oz, hinge);
      const t1 = xformPt(mk(c1*rTop, s1*rTop, sideTopY), m, ox, oy, oz, hinge);
      const b0 = botRimPts[i];
      const b1 = botRimPts[next];
      if (smoothCurves) {
        const sn0 = mkN(c0, s0, 0);
        const sn1 = mkN(c1, s1, 0);
        pushTriSmooth(b0, b1, t1, sn0, sn1, sn1, wallCol, aByte);
        pushTriSmooth(b0, t1, t0, sn0, sn1, sn0, wallCol, aByte);
      } else {
        const am = (a0+a1)/2;
        const sn = mkN(Math.cos(am), Math.sin(am), 0);
        pushTri(b0, b1, t1, sn, wallCol, aByte); pushTri(b0, t1, t0, sn, wallCol, aByte);
      }
      if (useBevel) {
        const ct0 = topRimPts[i];
        const ct1 = topRimPts[next];
        const bn0 = mkN(c0 * 0.7071, s0 * 0.7071, 0.7071);
        const bn1 = mkN(c1 * 0.7071, s1 * 0.7071, 0.7071);
        pushTriSmooth(t0, t1, ct1, bn0, bn1, bn1, col, aByte);
        pushTriSmooth(t0, ct1, ct0, bn0, bn1, bn0, col, aByte);
        pushTri(topC, ct0, ct1, nTop, col, aByte);
      } else {
        if (rTop > 0.05) pushTri(topC, t0, t1, nTop, col, aByte);
      }
      if (rBot > 0.05) pushTri(botC, b1, b0, nBot, col, aByte);
      if (emitProcEdges) {
        const ea = starkBlack ? 255 : aByte;
        if (rTop > 0.05) pushEdge(topRimPts[i], topRimPts[next], eCol, ea);
        if (starkBlack && rBot > 0.05) pushEdge(b0, b1, eCol, 255);
        if (rTop > 0.05 && rBot > 0.05) {
          pushCondEdge(topRimPts[i], b0, topRimPts[prev], topRimPts[next], eCol, ea);
        }
      }
    }
  };

  // Hollow cylindrical ring / annulus (for round tiles with holes, Technic hole collars, and clips)
  const addAnnulus = (cx: any, cy: any, cz: any, rOut: any, rIn: any, h: any, axis: any, segs: any, m: any, ox: any, oy: any, oz: any, hinge: any, col: any, eCol: any, aByte: any, startAng = 0, endAng = Math.PI * 2, outerSideCol : any = null, innerSideCol : any = null) => {
    const outWallCol = outerSideCol || col;
    const inWallCol = innerSideCol || col;
    const isFull = Math.abs((endAng - startAng) - Math.PI * 2) < 1e-4;
    const effSegs = heroQuality
      ? Math.max(segs, isFull ? 24 : 16)
      : Math.max(segs, isFull ? 20 : 14);
    const hh = h / 2;
    const mk = (u: any, v: any, t: any) => axis === 'y' ? [cx+u,cy+t,cz+v] : axis === 'x' ? [cx+t,cy+u,cz+v] : [cx+u,cy+v,cz+t];
    const mkN = (u: any, v: any, t: any) => xformNorm(axis === 'y' ? [u, t, v] : axis === 'x' ? [t, u, v] : [u, v, t], m, hinge);
    const nTop = xformNorm(axis==='y'?[0,1,0]:axis==='x'?[1,0,0]:[0,0,1], m, hinge);
    const nBot = [-nTop[0], -nTop[1], -nTop[2]];
    for (let i = 0; i < effSegs; i++) {
      const a0 = startAng + (i / effSegs) * (endAng - startAng);
      const a1 = startAng + ((i + 1) / effSegs) * (endAng - startAng);
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const ot0 = xformPt(mk(c0*rOut, s0*rOut, hh), m, ox, oy, oz, hinge);
      const ot1 = xformPt(mk(c1*rOut, s1*rOut, hh), m, ox, oy, oz, hinge);
      const ob0 = xformPt(mk(c0*rOut, s0*rOut, -hh), m, ox, oy, oz, hinge);
      const ob1 = xformPt(mk(c1*rOut, s1*rOut, -hh), m, ox, oy, oz, hinge);
      const it0 = xformPt(mk(c0*rIn, s0*rIn, hh), m, ox, oy, oz, hinge);
      const it1 = xformPt(mk(c1*rIn, s1*rIn, hh), m, ox, oy, oz, hinge);
      const ib0 = xformPt(mk(c0*rIn, s0*rIn, -hh), m, ox, oy, oz, hinge);
      const ib1 = xformPt(mk(c1*rIn, s1*rIn, -hh), m, ox, oy, oz, hinge);
      if (smoothCurves) {
        const on0 = mkN(c0, s0, 0), on1 = mkN(c1, s1, 0);
        const in0 = mkN(-c0, -s0, 0), in1 = mkN(-c1, -s1, 0);
        pushTriSmooth(ob0, ob1, ot1, on0, on1, on1, outWallCol, aByte);
        pushTriSmooth(ob0, ot1, ot0, on0, on1, on0, outWallCol, aByte);
        pushTriSmooth(it0, it1, ib1, in0, in1, in1, inWallCol, aByte);
        pushTriSmooth(it0, ib1, ib0, in0, in1, in0, inWallCol, aByte);
      } else {
        const am = (a0 + a1) / 2;
        const on = mkN(Math.cos(am), Math.sin(am), 0);
        const inn = mkN(-Math.cos(am), -Math.sin(am), 0);
        pushTri(ob0, ob1, ot1, on, outWallCol, aByte); pushTri(ob0, ot1, ot0, on, outWallCol, aByte);
        pushTri(it0, it1, ib1, inn, inWallCol, aByte); pushTri(it0, ib1, ib0, inn, inWallCol, aByte);
      }
      pushTri(it0, ot0, ot1, nTop, col, aByte); pushTri(it0, ot1, it1, nTop, col, aByte);
      pushTri(ob0, ib0, ib1, nBot, col, aByte); pushTri(ob0, ib1, ob1, nBot, col, aByte);
      if (emitProcEdges) {
        const ea = starkBlack ? 255 : aByte;
        pushEdge(ot0, ot1, eCol, ea);
        pushEdge(it0, it1, eCol, ea);
        if (starkBlack) {
          pushEdge(ob0, ob1, eCol, ea);
          pushEdge(ib0, ib1, eCol, ea);
        }
      }
      if (!isFull && i === 0) {
        const capN = mkN(s0, -c0, 0);
        pushTri(ib0, ob0, ot0, capN, col, aByte); pushTri(ib0, ot0, it0, capN, col, aByte);
      }
      if (!isFull && i === effSegs - 1) {
        const capN = mkN(-s1, c1, 0);
        pushTri(ob1, ib1, it1, capN, col, aByte); pushTri(ob1, it1, ot1, capN, col, aByte);
      }
    }
  };

  // Extrude a CCW 2D polygon in the XY plane along Z from z0 to z1 (slopes, curved slopes, wedges)
  const addExtrudedProfile = (pts2D: any, z0: any, z1: any, m: any, ox: any, oy: any, oz: any, hinge: any, col: any, eCol: any, aByte: any, eAlpha = aByte, smoothNorms : any = null) => {
    const nPts = pts2D.length;
    if (nPts < 3) return;
    let cx2 = 0, cy2 = 0;
    for (let i = 0; i < nPts; i++) { cx2 += pts2D[i][0]; cy2 += pts2D[i][1]; }
    cx2 /= nPts; cy2 /= nPts;
    const fCenter = xformPt([cx2, cy2, z1], m, ox, oy, oz, hinge);
    const bCenter = xformPt([cx2, cy2, z0], m, ox, oy, oz, hinge);
    const nFront = xformNorm([0, 0, 1], m, hinge);
    const nBack = xformNorm([0, 0, -1], m, hinge);
    const fPts = pts2D.map(([x, y]: any) => xformPt([x, y, z1], m, ox, oy, oz, hinge));
    const bPts = pts2D.map(([x, y]: any) => xformPt([x, y, z0], m, ox, oy, oz, hinge));
    for (let i = 0; i < nPts; i++) {
      const j = (i + 1) % nPts;
      pushTri(fCenter, fPts[i], fPts[j], nFront, col, aByte);
      pushTri(bCenter, bPts[j], bPts[i], nBack, col, aByte);
      const dx = pts2D[j][0] - pts2D[i][0];
      const dy = pts2D[j][1] - pts2D[i][1];
      const len = Math.hypot(dx, dy) || 1;
      const flatN = xformNorm([dy / len, -dx / len, 0], m, hinge);
      if (smoothCurves && smoothNorms && smoothNorms[i] && smoothNorms[j]) {
        const sn0 = xformNorm([smoothNorms[i][0], smoothNorms[i][1], 0], m, hinge);
        const sn1 = xformNorm([smoothNorms[j][0], smoothNorms[j][1], 0], m, hinge);
        pushTriSmooth(fPts[i], bPts[i], bPts[j], sn0, sn0, sn1, col, aByte);
        pushTriSmooth(fPts[i], bPts[j], fPts[j], sn0, sn1, sn1, col, aByte);
      } else {
        pushTri(fPts[i], bPts[i], bPts[j], flatN, col, aByte);
        pushTri(fPts[i], bPts[j], fPts[j], flatN, col, aByte);
      }
      if (emitProcEdges) {
        pushEdge(fPts[i], fPts[j], eCol, eAlpha);
        pushEdge(bPts[i], bPts[j], eCol, eAlpha);
        if (!smoothNorms || !smoothNorms[i]) {
          pushEdge(fPts[i], bPts[i], eCol, eAlpha);
        }
      }
    }
  };

  // Curved 3D Rotation Arc Arrow (shows FROM starting pose -> TO target pose around any 3D joint/axis!)
  const addCurvedArrow3D = (ind: any) => {
    const totalAng = ((ind.angleDeg || 0) * Math.PI) / 180;
    const r = ind.radius || 22;
    if (totalAng < 0.12 || r < 4) return;
    const al = Math.hypot(ind.axis[0], ind.axis[1], ind.axis[2]) || 1;
    const ax = [ind.axis[0] / al, ind.axis[1] / al, ind.axis[2] / al];
    const sd = ind.startDir;
    const d0 = sd[0] * ax[0] + sd[1] * ax[1] + sd[2] * ax[2];
    let u0 = [sd[0] - ax[0] * d0, sd[1] - ax[1] * d0, sd[2] - ax[2] * d0];
    const u0l = Math.hypot(u0[0], u0[1], u0[2]);
    if (u0l < 1e-4) return;
    u0 = [u0[0] / u0l, u0[1] / u0l, u0[2] / u0l];
    const u1 = [
      ax[1] * u0[2] - ax[2] * u0[1],
      ax[2] * u0[0] - ax[0] * u0[2],
      ax[0] * u0[1] - ax[1] * u0[0],
    ];
    const lat = ind.lateralOffset || [0, 0, 0];
    const ctr = [ind.pivot[0] + lat[0], ind.pivot[1] + lat[1], ind.pivot[2] + lat[2]];
    const isHingeTilt = ind.kind === 'hinge_tilt';
    let arrowHex = ind.color || opts.accent || '#f97316';
    if (isHingeTilt) {
      const baseHex = ind.color || opts.arrowColor || DEFAULT_ARROW_COLOR;
      const midPt = [
        ctr[0] + (Math.cos(totalAng * 0.5) * u0[0] + Math.sin(totalAng * 0.5) * u1[0]) * r,
        ctr[1] + (Math.cos(totalAng * 0.5) * u0[1] + Math.sin(totalAng * 0.5) * u1[1]) * r,
        ctr[2] + (Math.cos(totalAng * 0.5) * u0[2] + Math.sin(totalAng * 0.5) * u1[2]) * r,
      ];
      const probeBox = {
        min: [midPt[0] - r, midPt[1] - r, midPt[2] - r] as [number, number, number],
        max: [midPt[0] + r, midPt[1] + r, midPt[2] + r] as [number, number, number],
        center: [midPt[0], midPt[1], midPt[2]] as [number, number, number],
      };
      const neighborRgbs = collectArrowNeighborRgbs(probeBox, arrowColorNeighbors, {
        cameraAzDeg: typeof opts.cameraAz === 'number' ? opts.cameraAz : null,
        cameraElDeg: typeof opts.cameraEl === 'number' ? opts.cameraEl : null,
        margin: 12,
      });
      const primaryRgb = neighborRgbs[0] || ([128, 128, 128] as const);
      arrowHex = resolveContrastArrowColor(baseHex, primaryRgb, neighborRgbs.slice(1), opts.arrowFallbackColor);
    }
    const col = hexToRgb255(arrowHex, 0);
    const ink = [24, 34, 48];

    const radAt = (a: any) => {
      const ca = Math.cos(a), sa = Math.sin(a);
      return [ca * u0[0] + sa * u1[0], ca * u0[1] + sa * u1[1], ca * u0[2] + sa * u1[2]];
    };
    const arcPt = (a: any, radScale = 1) => {
      const rd = radAt(a);
      return [ctr[0] + rd[0] * r * radScale, ctr[1] + rd[1] * r * radScale, ctr[2] + rd[2] * r * radScale];
    };

    const arcLen = r * totalAng;
    const headLen = isHingeTilt
      ? Math.min(13.5, Math.max(9.0, arcLen * 0.36))
      : Math.min(10.5, Math.max(5.5, arcLen * 0.34));
    const headAng = Math.min(totalAng * 0.42, headLen / Math.max(6, r));
    const shaftEndAng = Math.max(0.05, totalAng - headAng);
    const isBodyYaw = ind.kind === 'body_yaw';
    const tubeR = isHingeTilt ? 2.8 : (isBodyYaw ? 1.85 : 2.05);
    const coneR = isHingeTilt ? 7.2 : (isBodyYaw ? 5.1 : 5.5);
    const segs = Math.max(10, Math.min(32, Math.ceil(((shaftEndAng * 180) / Math.PI) / 7)));
    const crossSegs = 8;

    // For hinge_tilt, follow the active placement arrow style ('flat' 2D ribbon vs '3d' cylindrical tube)
    const useFlatRibbon = isHingeTilt && opts.arrowStyle !== '3d';
    const drawOutlines = isHingeTilt ? Boolean(opts.arrowOutlines) : true;
    if (useFlatRibbon) {
      const shaftHalfW = 2.5;
      const headHalfW = 6.6;
      const negAx = [-ax[0], -ax[1], -ax[2]];
      const ribbonPt = (a: number, rOff: number) => {
        const rd = radAt(a);
        const rr = r + rOff;
        return [ctr[0] + rd[0] * rr, ctr[1] + rd[1] * rr, ctr[2] + rd[2] * rr];
      };
      let prevIn = ribbonPt(0, -shaftHalfW);
      let prevOut = ribbonPt(0, shaftHalfW);
      if (drawOutlines) pushEdge(prevIn, prevOut, ink, 225);
      for (let i = 1; i <= segs; i++) {
        const a = (i / segs) * shaftEndAng;
        const curIn = ribbonPt(a, -shaftHalfW);
        const curOut = ribbonPt(a, shaftHalfW);
        // Double-sided flat ribbon in the rotation plane so it is crisp from either side profile
        pushTri(prevIn, prevOut, curOut, ax, col, 255);
        pushTri(prevIn, curOut, curIn, ax, col, 255);
        pushTri(prevIn, curOut, prevOut, negAx, col, 255);
        pushTri(prevIn, curIn, curOut, negAx, col, 255);
        if (drawOutlines) {
          pushEdge(prevIn, curIn, ink, 225);
          pushEdge(prevOut, curOut, ink, 225);
        }
        prevIn = curIn;
        prevOut = curOut;
      }
      const headIn = ribbonPt(shaftEndAng, -headHalfW);
      const headOut = ribbonPt(shaftEndAng, headHalfW);
      const tip = arcPt(totalAng);
      pushTri(headIn, headOut, tip, ax, col, 255);
      pushTri(headIn, tip, headOut, negAx, col, 255);
      if (drawOutlines) {
        pushEdge(prevIn, headIn, ink, 225);
        pushEdge(prevOut, headOut, ink, 225);
        pushEdge(headIn, tip, ink, 225);
        pushEdge(headOut, tip, ink, 225);
      }
      return;
    }

    // 1. Start anchor marker ("FROM" node at angle = 0) — omitted on hinge_tilt for clean LEGO manual curved arrows
    if (!isHingeTilt) {
      const startC = arcPt(0);
      const nodeR = tubeR * 1.75;
      const nodeH = tubeR * 0.95;
      const nodeSegs = 10;
      const nTopC = [startC[0] + ax[0] * nodeH, startC[1] + ax[1] * nodeH, startC[2] + ax[2] * nodeH];
      const nBotC = [startC[0] - ax[0] * nodeH, startC[1] - ax[1] * nodeH, startC[2] - ax[2] * nodeH];
      for (let k = 0; k < nodeSegs; k++) {
        const p0 = (k / nodeSegs) * Math.PI * 2, p1 = ((k + 1) / nodeSegs) * Math.PI * 2, pm = (p0 + p1) / 2;
        const dA = [Math.cos(p0) * u0[0] + Math.sin(p0) * u1[0], Math.cos(p0) * u0[1] + Math.sin(p0) * u1[1], Math.cos(p0) * u0[2] + Math.sin(p0) * u1[2]];
        const dB = [Math.cos(p1) * u0[0] + Math.sin(p1) * u1[0], Math.cos(p1) * u0[1] + Math.sin(p1) * u1[1], Math.cos(p1) * u0[2] + Math.sin(p1) * u1[2]];
        const sn = [Math.cos(pm) * u0[0] + Math.sin(pm) * u1[0], Math.cos(pm) * u0[1] + Math.sin(pm) * u1[1], Math.cos(pm) * u0[2] + Math.sin(pm) * u1[2]];
        const t0 = [nTopC[0] + dA[0] * nodeR, nTopC[1] + dA[1] * nodeR, nTopC[2] + dA[2] * nodeR];
        const t1 = [nTopC[0] + dB[0] * nodeR, nTopC[1] + dB[1] * nodeR, nTopC[2] + dB[2] * nodeR];
        const b0 = [nBotC[0] + dA[0] * nodeR, nBotC[1] + dA[1] * nodeR, nBotC[2] + dA[2] * nodeR];
        const b1 = [nBotC[0] + dB[0] * nodeR, nBotC[1] + dB[1] * nodeR, nBotC[2] + dB[2] * nodeR];
        pushTri(b0, b1, t1, sn, col, 255); pushTri(b0, t1, t0, sn, col, 255);
        pushTri(nTopC, t0, t1, ax, col, 255);
        pushTri(nBotC, b1, b0, [-ax[0], -ax[1], -ax[2]], col, 255);
        pushEdge(t0, t1, ink, 220);
        pushEdge(b0, b1, ink, 220);
      }
    }

    // Crisp start & target reference ticks for whole-body/head turns so "from -> to" is unmistakable
    if (isBodyYaw || ind.kind === 'head') {
      pushEdge(arcPt(0, 0.72), arcPt(0, 0.96), ink, 210);
      pushEdge(arcPt(totalAng, 0.72), arcPt(totalAng, 0.96), col, 240);
    }

    // 2. Smooth 3D curved tube shaft with crisp inner & outer silhouette rails
    const ringAt = (a: any) => {
      const c = arcPt(a);
      const rd = radAt(a);
      const pts = [];
      const norms = [];
      for (let k = 0; k < crossSegs; k++) {
        const phi = (k / crossSegs) * Math.PI * 2;
        const cp = Math.cos(phi), sp = Math.sin(phi);
        const n = [cp * rd[0] + sp * ax[0], cp * rd[1] + sp * ax[1], cp * rd[2] + sp * ax[2]];
        norms.push(n);
        pts.push([c[0] + n[0] * tubeR, c[1] + n[1] * tubeR, c[2] + n[2] * tubeR]);
      }
      return { pts, norms };
    };

    let prevRing = ringAt(0);
    const halfCross = crossSegs >> 1;
    for (let i = 1; i <= segs; i++) {
      const a = (i / segs) * shaftEndAng;
      const curRing = ringAt(a);
      for (let k = 0; k < crossSegs; k++) {
        const kn = (k + 1) % crossSegs;
        const n = [
          (prevRing.norms[k][0] + prevRing.norms[kn][0] + curRing.norms[k][0] + curRing.norms[kn][0]) * 0.25,
          (prevRing.norms[k][1] + prevRing.norms[kn][1] + curRing.norms[k][1] + curRing.norms[kn][1]) * 0.25,
          (prevRing.norms[k][2] + prevRing.norms[kn][2] + curRing.norms[k][2] + curRing.norms[kn][2]) * 0.25,
        ];
        pushTri(prevRing.pts[k], prevRing.pts[kn], curRing.pts[kn], n, col, 255);
        pushTri(prevRing.pts[k], curRing.pts[kn], curRing.pts[k], n, col, 255);
      }
      if (drawOutlines) {
        pushEdge(prevRing.pts[0], curRing.pts[0], ink, 225);
        pushEdge(prevRing.pts[halfCross], curRing.pts[halfCross], ink, 225);
      }
      prevRing = curRing;
    }

    // 3. Sharp 3D cone arrowhead pointing directly into the target pose ("TO" tip)
    const baseC = arcPt(shaftEndAng);
    const tip = arcPt(totalAng);
    const cdx = tip[0] - baseC[0], cdy = tip[1] - baseC[1], cdz = tip[2] - baseC[2];
    const clen = Math.hypot(cdx, cdy, cdz) || 1;
    const cu = [cdx / clen, cdy / clen, cdz / clen];
    const rdEnd = radAt(shaftEndAng);
    const dEnd = rdEnd[0] * cu[0] + rdEnd[1] * cu[1] + rdEnd[2] * cu[2];
    let b1 = [rdEnd[0] - cu[0] * dEnd, rdEnd[1] - cu[1] * dEnd, rdEnd[2] - cu[2] * dEnd];
    const b1l = Math.hypot(b1[0], b1[1], b1[2]) || 1;
    b1 = [b1[0] / b1l, b1[1] / b1l, b1[2] / b1l];
    const b2 = [
      cu[1] * b1[2] - cu[2] * b1[1],
      cu[2] * b1[0] - cu[0] * b1[2],
      cu[0] * b1[1] - cu[1] * b1[0],
    ];
    const coneSegs = 10;
    const coneRing = (ang: any) => [
      baseC[0] + (Math.cos(ang) * b1[0] + Math.sin(ang) * b2[0]) * coneR,
      baseC[1] + (Math.cos(ang) * b1[1] + Math.sin(ang) * b2[1]) * coneR,
      baseC[2] + (Math.cos(ang) * b1[2] + Math.sin(ang) * b2[2]) * coneR,
    ];
    for (let k = 0; k < coneSegs; k++) {
      const a0 = (k / coneSegs) * Math.PI * 2, a1 = ((k + 1) / coneSegs) * Math.PI * 2, am = (a0 + a1) / 2;
      const sn = [
        Math.cos(am) * b1[0] + Math.sin(am) * b2[0],
        Math.cos(am) * b1[1] + Math.sin(am) * b2[1],
        Math.cos(am) * b1[2] + Math.sin(am) * b2[2],
      ];
      const h0 = coneRing(a0), h1 = coneRing(a1);
      pushTri(h0, h1, tip, sn, col, 255);
      pushTri(baseC, h1, h0, [-cu[0], -cu[1], -cu[2]], col, 255);
      if (drawOutlines) pushEdge(h0, h1, ink, 225);
    }
    if (drawOutlines) {
      pushEdge(coneRing(0), tip, ink, 225);
      pushEdge(coneRing(Math.PI), tip, ink, 225);
    }
  };

  const addTopStuds = (def: any, m: any, ox: any, oy: any, oz: any, hinge: any, col: any, eCol: any, aByte: any) => {
    if (!def.studs) return;
    const studSegs = heroQuality ? 24 : (totalParts <= 320 ? 20 : totalParts <= 650 ? 16 : 12);
    const studLuma = 0.299 * col[0] + 0.587 * col[1] + 0.114 * col[2];
    const studSideCol = starkBlack && studLuma >= 56 ? [0, 0, 0] : col;
    const isHollowTechnicStud = def.shape === 'technic_brick';
    const emitStud = (x: any, z: any) => {
      if (isHollowTechnicStud) {
        const innerCol = starkBlack ? [0, 0, 0] : [Math.max(12, Math.round(col[0] * 0.45)), Math.max(12, Math.round(col[1] * 0.45)), Math.max(12, Math.round(col[2] * 0.45))];
        addAnnulus(x, 1.8, z, 5.8, 3.8, 4.4, 'y', studSegs, m, ox, oy, oz, hinge, col, eCol, aByte, 0, Math.PI * 2, studSideCol, innerCol);
        // Solid dark floor inside the hollow Technic stud cavity
        const floorC = xformPt([x, 0.15, z], m, ox, oy, oz, hinge);
        const nUp = xformNorm([0, 1, 0], m, hinge);
        for (let i = 0; i < studSegs; i++) {
          const a0 = (i / studSegs) * Math.PI * 2, a1 = ((i + 1) / studSegs) * Math.PI * 2;
          const p0 = xformPt([x + Math.cos(a0) * 3.8, 0.15, z + Math.sin(a0) * 3.8], m, ox, oy, oz, hinge);
          const p1 = xformPt([x + Math.cos(a1) * 3.8, 0.15, z + Math.sin(a1) * 3.8], m, ox, oy, oz, hinge);
          pushTri(floorC, p0, p1, nUp, innerCol, aByte);
        }
      } else {
        addCyl(x, 1.8, z, 5.8, 5.8, 4.4, 'y', studSegs, m, ox, oy, oz, hinge, col, eCol, aByte, true, studSideCol);
      }
    };
    if (def.studLayout === 'center') {
      emitStud(0, 0);
      return;
    }
    const topX = def.topStudsX || Math.round(def.sx);
    const sx = Math.round(def.sx), sz = Math.round(def.sz);
    const startX = -((sx - 1) * 20) / 2, startZ = -((sz - 1) * 20) / 2;
    if (def.studLayout === 'ends') {
      emitStud(startX, 0);
      if (sx > 1) emitStud(startX + (sx - 1) * 20, 0);
      return;
    }
    const roundR = def.shape === 'round' ? (def.sx * 20) / 2 - 2.5 : Infinity;
    for (let ix = 0; ix < topX; ix++) {
      for (let iz = 0; iz < sz; iz++) {
        if (def.studLayout === 'corner' && ix === sx - 1 && iz === sz - 1) continue;
        const px = startX + ix * 20;
        const pz = startZ + iz * 20;
        if (def.shape === 'round' && sx >= 4 && Math.hypot(px, pz) + 4.5 > roundR) continue;
        emitStud(px, pz);
      }
    }
  };

  // Tapered arbitrary-axis limb segment (for sculpted minifigure arms & wrists)
  const addLimb = (p0: any, p1: any, r0: any, r1: any, segs: any, m: any, ox: any, oy: any, oz: any, hinge: any, col: any, eCol: any, aByte: any, capEdges = false) => {
    const effSegs = heroQuality ? Math.max(segs, 14) : (smoothCurves ? Math.max(segs, 12) : segs);
    const dx = p1[0]-p0[0], dy = p1[1]-p0[1], dz = p1[2]-p0[2];
    const len = Math.hypot(dx, dy, dz);
    if (len < 0.1) return;
    const ux = dx/len, uy = dy/len, uz = dz/len;
    const rx = Math.abs(uy) < 0.9 ? 0 : 1, ry = Math.abs(uy) < 0.9 ? 1 : 0, rz = 0;
    let bx = uy*rz - uz*ry, by = uz*rx - ux*rz, bz = ux*ry - uy*rx;
    const bl = Math.hypot(bx, by, bz) || 1; bx/=bl; by/=bl; bz/=bl;
    const cx = by*uz - bz*uy, cy = bz*ux - bx*uz, cz = bx*uy - by*ux;
    const c0 = xformPt(p0, m, ox, oy, oz, hinge);
    const c1 = xformPt(p1, m, ox, oy, oz, hinge);
    const n0 = xformNorm([-ux, -uy, -uz], m, hinge);
    const n1 = xformNorm([ux, uy, uz], m, hinge);
    const ringPt = (center: any, r: any, ang: any) => xformPt([
      center[0] + (Math.cos(ang)*bx + Math.sin(ang)*cx)*r,
      center[1] + (Math.cos(ang)*by + Math.sin(ang)*cy)*r,
      center[2] + (Math.cos(ang)*bz + Math.sin(ang)*cz)*r,
    ], m, ox, oy, oz, hinge);
    const ringNorm = (ang: any) => xformNorm([
      Math.cos(ang)*bx + Math.sin(ang)*cx,
      Math.cos(ang)*by + Math.sin(ang)*cy,
      Math.cos(ang)*bz + Math.sin(ang)*cz,
    ], m, hinge);
    for (let i = 0; i < effSegs; i++) {
      const a0 = (i/effSegs)*Math.PI*2, a1 = ((i+1)/effSegs)*Math.PI*2, am = (a0+a1)/2;
      const v00 = ringPt(p0, r0, a0), v01 = ringPt(p0, r0, a1);
      const v10 = ringPt(p1, r1, a0), v11 = ringPt(p1, r1, a1);
      if (smoothCurves) {
        const sn0 = ringNorm(a0), sn1 = ringNorm(a1);
        pushTriSmooth(v00, v01, v11, sn0, sn1, sn1, col, aByte);
        pushTriSmooth(v00, v11, v10, sn0, sn1, sn0, col, aByte);
      } else {
        const sn = ringNorm(am);
        pushTri(v00, v01, v11, sn, col, aByte);
        pushTri(v00, v11, v10, sn, col, aByte);
      }
      if (r0 > 0.1) pushTri(c0, v01, v00, n0, col, aByte);
      if (r1 > 0.1) pushTri(c1, v10, v11, n1, col, aByte);
      if (!heroQuality && capEdges && includeEdges) {
        pushEdge(v10, v11, eCol, aByte);
      }
    }
  };

  // Sculpted authentic LEGO minifigure torso (exact LDraw 973.dat trapezoid + optional arms & yellow C-hands)
  const addMinifigTorso = (sh: any, withArms: any, m: any, ox: any, oy: any, oz: any, hinge: any, col: any, eCol: any, handCol: any, handEdge: any, aByte: any) => {
    const [sx, sy, sz] = sh;
    const tp = (x: any, y: any, z: any) => xformPt([sx + x, sy + y, sz + z], m, ox, oy, oz, hinge);
    const quad = (p0: any, p1: any, p2: any, p3: any, nLocal: any) => {
      const a = tp(p0[0], p0[1], p0[2]), b = tp(p1[0], p1[1], p1[2]);
      const c = tp(p2[0], p2[1], p2[2]), d = tp(p3[0], p3[1], p3[2]);
      const wn = xformNorm(nLocal, m, hinge);
      pushTri(a, b, c, wn, col, aByte);
      pushTri(a, c, d, wn, col, aByte);
    };
    const edge = (p0: any, p1: any) => {
      if (!includeEdges) return;
      pushEdge(tp(p0[0], p0[1], p0[2]), tp(p1[0], p1[1], p1[2]), eCol, aByte);
    };

    // Tapered torso tiers matching LDraw 973.dat (waist y=-32, band y=-29, bevel y=-2, top y=0, depth z=±10)
    const tiers = [
      { y0: -32, w0: 19, y1: -29, w1: 19 },
      { y0: -29, w0: 19, y1: -2,  w1: 14.345 },
      { y0: -2,  w0: 14.345, y1: 0, w1: 12 },
    ];
    for (const t of tiers) {
      // Front (+Z) & Back (-Z)
      quad([-t.w0, t.y0, 10], [t.w0, t.y0, 10], [t.w1, t.y1, 10], [-t.w1, t.y1, 10], [0, 0, 1]);
      quad([t.w0, t.y0, -10], [-t.w0, t.y0, -10], [-t.w1, t.y1, -10], [t.w1, t.y1, -10], [0, 0, -1]);
      // Sloped Left (-X) & Right (+X) walls
      const dy = t.y1 - t.y0, dw = t.w0 - t.w1;
      const nl = Math.hypot(dy, dw) || 1;
      quad([-t.w0, t.y0, -10], [-t.w0, t.y0, 10], [-t.w1, t.y1, 10], [-t.w1, t.y1, -10], [-dy/nl, dw/nl, 0]);
      quad([t.w0, t.y0, 10], [t.w0, t.y0, -10], [t.w1, t.y1, -10], [t.w1, t.y1, 10], [dy/nl, dw/nl, 0]);
    }
    // Top & bottom caps
    quad([-12, 0, 10], [12, 0, 10], [12, 0, -10], [-12, 0, -10], [0, 1, 0]);
    quad([-19, -32, -10], [19, -32, -10], [19, -32, 10], [-19, -32, 10], [0, -1, 0]);
    // Clean outer silhouette edges
    for (const z of [-10, 10]) {
      edge([-19, -32, z], [19, -32, z]);
      edge([-19, -32, z], [-19, -29, z]); edge([19, -32, z], [19, -29, z]);
      edge([-19, -29, z], [-14.345, -2, z]); edge([19, -29, z], [14.345, -2, z]);
      edge([-14.345, -2, z], [-12, 0, z]); edge([14.345, -2, z], [12, 0, z]);
      edge([-12, 0, z], [12, 0, z]);
    }
    edge([-19, -32, -10], [-19, -32, 10]); edge([19, -32, -10], [19, -32, 10]);
    edge([-12, 0, -10], [-12, 0, 10]); edge([12, 0, -10], [12, 0, 10]);
    // Neck post
    addCyl(sx, sy + 5.6, sz, 5.8, 5.8, 11.2, 'y', 12, m, ox, oy, oz, hinge, col, eCol, aByte);

    if (!withArms) return;

    // Sculpted angled LEGO minifigure arms & yellow C-shaped hands (matching LDraw 973c01.dat)
    for (const s of [-1, 1]) {
      // Rounded shoulder cap seated flush against torso slope + upper arm + forward-angled forearm
      addLimb([sx + s*14.6, sy - 9.0, sz], [sx + s*18.6, sy - 9.4, sz], 4.6, 4.7, 10, m, ox, oy, oz, hinge, col, eCol, aByte);
      addLimb([sx + s*18.0, sy - 6.2, sz], [sx + s*18.6, sy - 9.6, sz], 3.4, 4.9, 10, m, ox, oy, oz, hinge, col, eCol, aByte);
      addLimb([sx + s*18.6, sy - 9.4, sz], [sx + s*21.0, sy - 20.6, sz + 0.6], 4.9, 4.6, 10, m, ox, oy, oz, hinge, col, eCol, aByte);
      addLimb([sx + s*21.0, sy - 20.6, sz + 0.6], [sx + s*23.3, sy - 26.4, sz + 9.2], 4.5, 3.8, 10, m, ox, oy, oz, hinge, col, eCol, aByte, true);
      // Wrist pin (yellow)
      addLimb([sx + s*23.3, sy - 26.4, sz + 9.2], [sx + s*23.6, sy - 27.0, sz + 11.4], 2.5, 2.5, 8, m, ox, oy, oz, hinge, handCol, handEdge, aByte);
      // C-shaped LEGO hand claw (250° arc opening forward toward +Z, grip axis tilted slightly forward)
      const hc = [sx + s*23.8, sy - 27.4, sz + 14.0];
      const segs = 8, rOut = 5.4, rIn = 3.2, hh = 3.1;
      // Local hand basis: up axis tilted forward ~18°, forward axis points +Z/-Y
      const ux = 0, uy = 0.951, uz = 0.309;
      const fy = -0.309, fz = 0.951;
      const hpt = (r: any, ang: any, hOff: any) => xformPt([
        hc[0] + Math.sin(ang)*r + ux*hOff,
        hc[1] + Math.cos(ang)*r*fy + uy*hOff,
        hc[2] + Math.cos(ang)*r*fz + uz*hOff,
      ], m, ox, oy, oz, hinge);
      const startA = 0.72, endA = Math.PI * 2 - 0.72;
      const nTop = xformNorm([ux, uy, uz], m, hinge);
      const nBot = xformNorm([-ux, -uy, -uz], m, hinge);
      for (let i = 0; i < segs; i++) {
        const a0 = startA + (i / segs) * (endA - startA);
        const a1 = startA + ((i + 1) / segs) * (endA - startA);
        const am = (a0 + a1) / 2;
        const outN = xformNorm([Math.sin(am), Math.cos(am)*fy, Math.cos(am)*fz], m, hinge);
        const inN = [-outN[0], -outN[1], -outN[2]];
        const ot0 = hpt(rOut, a0, hh), ot1 = hpt(rOut, a1, hh), ob0 = hpt(rOut, a0, -hh), ob1 = hpt(rOut, a1, -hh);
        const it0 = hpt(rIn, a0, hh),  it1 = hpt(rIn, a1, hh),  ib0 = hpt(rIn, a0, -hh),  ib1 = hpt(rIn, a1, -hh);
        pushTri(ob0, ob1, ot1, outN, handCol, aByte); pushTri(ob0, ot1, ot0, outN, handCol, aByte);
        pushTri(it0, it1, ib1, inN, handCol, aByte);  pushTri(it0, ib1, ib0, inN, handCol, aByte);
        pushTri(it0, ot0, ot1, nTop, handCol, aByte); pushTri(it0, ot1, it1, nTop, handCol, aByte);
        pushTri(ob0, ib0, ib1, nBot, handCol, aByte); pushTri(ob0, ib1, ob1, nBot, handCol, aByte);
        if (includeEdges) {
          pushEdge(ot0, ot1, handEdge, aByte);
          pushEdge(ob0, ob1, handEdge, aByte);
        }
        if (i === 0) {
          const capN = xformNorm([-Math.cos(a0), Math.sin(a0)*fy, Math.sin(a0)*fz], m, hinge);
          pushTri(ib0, ob0, ot0, capN, handCol, aByte); pushTri(ib0, ot0, it0, capN, handCol, aByte);
        }
        if (i === segs - 1) {
          const capN = xformNorm([Math.cos(a1), -Math.sin(a1)*fy, -Math.sin(a1)*fz], m, hinge);
          pushTri(ob1, ib1, it1, capN, handCol, aByte); pushTri(ob1, it1, ot1, capN, handCol, aByte);
        }
      }
    }
  };

  const emitSingleLeaf = (leafPart: any, isNew: any, isSelected: any, offX: any, offY: any, offZ: any, hingeRad: any, parentId : any = null, isGhost = false) => {
    const def = deps.resolvePart(leafPart.p);
    const cInfo = resolveColorInfo(leafPart.c) || COLORS[71];
    const lookupId = parentId || leafPart.id;
    const overrideHex = isGhost ? null : (opts.partColorOverrides?.[lookupId] || opts.partColorOverrides?.[leafPart.id] || null);
    const isDimmed = !isGhost && Boolean(opts.dimPartIds && (opts.dimPartIds.has(lookupId) || opts.dimPartIds.has(leafPart.id)));
    const isFaded = (!isNew && opts.fadePrev) || isDimmed;
    const isRealTrans = !isGhost && !overrideHex && (cInfo.alpha || 1) < 0.96;
    // Fade solid earlier bricks via clean color muting (NOT alpha transparency with depthMask=false!)
    // so bricks underneath ALWAYS stay properly depth-occluded by plates above them!
    const fadeMix = isGhost
      ? 0.62
      : isDimmed
        ? 0.72
        : isFaded
          ? Math.max(0, Math.min(0.76, (1.0 - opts.fadeOpacity) * 0.95 + (opts.fadeOpacity < 0.99 ? 0.16 : 0)))
          : 0;
    const hasSelectiveHighlight = Boolean(opts.highlightOnlyPartIds);
    const matchesSelectiveHighlight = hasSelectiveHighlight && (opts.highlightOnlyPartIds.has(leafPart.id) || opts.highlightOnlyPartIds.has(lookupId));
    const shouldHighlight = !isGhost && isNew && (
      hasSelectiveHighlight ? matchesSelectiveHighlight : Boolean(opts.highlightNew)
    );
    const hlColorHex = (hasSelectiveHighlight && !opts.highlightNew) ? '#f97316' : (opts.highlightColor || '#f97316');
    const baseHex = overrideHex || cInfo.hex;
    const baseCol = isGhost
      ? hexToRgb255(baseHex, 0.58)
      : isSelected
        ? [26, 115, 232]
        : hexToRgb255(baseHex, fadeMix);
    const baseLuma = 0.299 * baseCol[0] + 0.587 * baseCol[1] + 0.114 * baseCol[2];
    const isWarmDark = baseLuma < 64 && baseCol[0] > baseCol[2] * 1.45;
    const darkBgBoost = Boolean(opts.darkBackground);
    const lightEdgeTarget = darkBgBoost
      ? [226, 232, 240]
      : (isWarmDark ? [196, 181, 165] : [204, 212, 222]);
    const starkEdgeCol = baseLuma < 64 ? lightEdgeTarget : [0, 0, 0];
    const standardEdgeCol = baseLuma < 60
      ? [
          Math.round(lightEdgeTarget[0] * (1 - fadeMix * 0.35) + 148 * (fadeMix * 0.35)),
          Math.round(lightEdgeTarget[1] * (1 - fadeMix * 0.35) + 163 * (fadeMix * 0.35)),
          Math.round(lightEdgeTarget[2] * (1 - fadeMix * 0.35) + 184 * (fadeMix * 0.35)),
        ]
      : hexToRgb255(cInfo.edge, fadeMix * 0.85);
    const edgeCol = isGhost
      ? [51, 65, 85]
      : isSelected
        ? [255, 255, 255]
        : overrideHex
          ? hexToRgb255('#1e293b', isDimmed ? 0.72 : 0.25)
          : (shouldHighlight ? hexToRgb255(hlColorHex, 0) : (starkBlack ? starkEdgeCol : standardEdgeCol));
    const aByte = isGhost
      ? 82
      : isRealTrans
        ? Math.round(255 * (cInfo.alpha || 0.7) * (isFaded ? Math.max(0.55, opts.fadeOpacity) : 1))
        : 255;
    const edgeAlpha = isGhost ? 185 : (starkBlack ? 255 : aByte);
    activeLineHighlighted = Boolean(shouldHighlight || isSelected);
    const m = leafPart.m || R_ID;
    const ox = leafPart.x + offX, oy = leafPart.y + offY, oz = leafPart.z + offZ;

    const compiled = deps.compileEmbeddedDat(leafPart.p);
    if (compiled) {
      const T = compiled.tris, N = compiled.norms, E = compiled.edges, TC = compiled.triCols;
      const allowSubCols = !isSelected && !overrideHex && !isGhost;
      const subColCache = allowSubCols ? new Map() : null;
      const subEdgeColCache = (allowSubCols && !shouldHighlight) ? new Map() : null;
      const resolveSubColor = (cid: any) => {
        if (!subColCache || cid === 16) return null;
        if (cid === STUD_SIDE_COLOR_FLAG) {
          return (starkBlack && baseLuma >= 64) ? { rgb: [0, 0, 0], alpha: aByte } : null;
        }
        if (cid === STUD_INNER_COLOR_FLAG) {
          return starkBlack ? { rgb: [0, 0, 0], alpha: aByte } : null;
        }
        if (cid < 0) return null;
        let cached = subColCache.get(cid);
        if (cached !== undefined) return cached;
        if (isDirectRgbColor(cid)) {
          const r = (cid >> 16) & 255, g = (cid >> 8) & 255, b = cid & 255;
          cached = {
            rgb: [
              Math.round(r * (1 - fadeMix) + 218 * fadeMix),
              Math.round(g * (1 - fadeMix) + 222 * fadeMix),
              Math.round(b * (1 - fadeMix) + 228 * fadeMix),
            ],
            alpha: 255,
          };
        } else if (COLORS[cid]) {
          const sc = COLORS[cid];
          const scTrans = (sc.alpha || 1) < 0.96;
          cached = {
            rgb: hexToRgb255(sc.hex, fadeMix),
            alpha: scTrans ? Math.round(255 * (sc.alpha || 0.7) * (isFaded ? Math.max(0.55, opts.fadeOpacity) : 1)) : 255,
          };
        } else {
          cached = null;
        }
        subColCache.set(cid, cached);
        return cached;
      };
      const resolveSubEdgeColor = (cid: any) => {
        if (!subEdgeColCache || cid === 16 || cid < 0) return edgeCol;
        let cached = subEdgeColCache.get(cid);
        if (cached !== undefined) return cached;
        const sc = resolveSubColor(cid);
        if (!sc) {
          cached = edgeCol;
        } else if (starkBlack) {
          const luma = 0.299 * sc.rgb[0] + 0.587 * sc.rgb[1] + 0.114 * sc.rgb[2];
          cached = luma < 56 ? [204, 212, 222] : [0, 0, 0];
        } else if (!isDirectRgbColor(cid) && COLORS[cid]?.edge) {
          cached = hexToRgb255(COLORS[cid].edge, fadeMix * 0.85);
        } else {
          const luma = 0.299 * sc.rgb[0] + 0.587 * sc.rgb[1] + 0.114 * sc.rgb[2];
          cached = luma < 56
            ? [168, 178, 190]
            : [
                Math.max(0, Math.round(sc.rgb[0] * 0.45)),
                Math.max(0, Math.round(sc.rgb[1] * 0.45)),
                Math.max(0, Math.round(sc.rgb[2] * 0.45)),
              ];
        }
        subEdgeColCache.set(cid, cached);
        return cached;
      };
      // Precompute effective 3x3 position matrix (with optional hingeRad around X) and cofactor normal matrix ONCE per part
      // to eliminate millions of temporary JS array allocations on large models.
      let pm0 = m[0], pm1 = m[1], pm2 = m[2];
      let pm3 = m[3], pm4 = m[4], pm5 = m[5];
      let pm6 = m[6], pm7 = m[7], pm8 = m[8];
      if (hingeRad) {
        const ch = Math.cos(hingeRad);
        const sh = Math.sin(hingeRad);
        const m1 = pm1, m2 = pm2, m4 = pm4, m5 = pm5, m7 = pm7, m8 = pm8;
        pm1 = m1 * ch + m2 * sh; pm2 = -m1 * sh + m2 * ch;
        pm4 = m4 * ch + m5 * sh; pm5 = -m4 * sh + m5 * ch;
        pm7 = m7 * ch + m8 * sh; pm8 = -m7 * sh + m8 * ch;
      }
      const c00 = pm4 * pm8 - pm5 * pm7;
      const c01 = -(pm3 * pm8 - pm5 * pm6);
      const c02 = pm3 * pm7 - pm4 * pm6;
      const c10 = -(pm1 * pm8 - pm2 * pm7);
      const c11 = pm0 * pm8 - pm2 * pm6;
      const c12 = -(pm0 * pm7 - pm1 * pm6);
      const c20 = pm1 * pm5 - pm2 * pm4;
      const c21 = -(pm0 * pm5 - pm2 * pm3);
      const c22 = pm0 * pm4 - pm1 * pm3;
      const det = pm0 * c00 + pm1 * c01 + pm2 * c02;
      const nSign = det < 0 ? -1 : 1;
      const nm0 = c00 * nSign, nm1 = c01 * nSign, nm2 = c02 * nSign;
      const nm3 = c10 * nSign, nm4 = c11 * nSign, nm5 = c12 * nSign;
      const nm6 = c20 * nSign, nm7 = c21 * nSign, nm8 = c22 * nSign;

      const CAO = ensureCompiledCavityAo(compiled);
      for (let i = 0, ti = 0, vi = 0; i < T.length; i += 9, ti++, vi += 3) {
        const x0 = T[i], y0 = T[i + 1], z0 = T[i + 2];
        const x1 = T[i + 3], y1 = T[i + 4], z1 = T[i + 5];
        const x2 = T[i + 6], y2 = T[i + 7], z2 = T[i + 8];
        const ax = pm0 * x0 + pm1 * y0 + pm2 * z0 + ox;
        const ay = pm3 * x0 + pm4 * y0 + pm5 * z0 + oy;
        const az = pm6 * x0 + pm7 * y0 + pm8 * z0 + oz;
        const bx = pm0 * x1 + pm1 * y1 + pm2 * z1 + ox;
        const by = pm3 * x1 + pm4 * y1 + pm5 * z1 + oy;
        const bz = pm6 * x1 + pm7 * y1 + pm8 * z1 + oz;
        const cx = pm0 * x2 + pm1 * y2 + pm2 * z2 + ox;
        const cy = pm3 * x2 + pm4 * y2 + pm5 * z2 + oy;
        const cz = pm6 * x2 + pm7 * y2 + pm8 * z2 + oz;

        const nx0 = N[i], ny0 = N[i + 1], nz0 = N[i + 2];
        const r0x = nm0 * nx0 + nm1 * ny0 + nm2 * nz0;
        const r0y = nm3 * nx0 + nm4 * ny0 + nm5 * nz0;
        const r0z = nm6 * nx0 + nm7 * ny0 + nm8 * nz0;
        const il0 = 1 / (Math.hypot(r0x, r0y, r0z) || 1);

        const nx1 = N[i + 3], ny1 = N[i + 4], nz1 = N[i + 5];
        const r1x = nm0 * nx1 + nm1 * ny1 + nm2 * nz1;
        const r1y = nm3 * nx1 + nm4 * ny1 + nm5 * nz1;
        const r1z = nm6 * nx1 + nm7 * ny1 + nm8 * nz1;
        const il1 = 1 / (Math.hypot(r1x, r1y, r1z) || 1);

        const nx2 = N[i + 6], ny2 = N[i + 7], nz2 = N[i + 8];
        const r2x = nm0 * nx2 + nm1 * ny2 + nm2 * nz2;
        const r2y = nm3 * nx2 + nm4 * ny2 + nm5 * nz2;
        const r2z = nm6 * nx2 + nm7 * ny2 + nm8 * nz2;
        const il2 = 1 / (Math.hypot(r2x, r2y, r2z) || 1);

        let triRgb = baseCol;
        let triAlpha = aByte;
        if (TC && subColCache) {
          const sc = resolveSubColor(TC[ti]);
          if (sc) { triRgb = sc.rgb; triAlpha = sc.alpha; }
        }
        const isTrans = triAlpha < 245;
        const P = isTrans ? trPos : opPos;
        const NB = isTrans ? trNorm : opNorm;
        const C = isTrans ? trCol : opCol;
        P.push9(ax, ay, az, bx, by, bz, cx, cy, cz);
        NB.push9(r0x * il0, r0y * il0, r0z * il0, r1x * il1, r1y * il1, r1z * il1, r2x * il2, r2y * il2, r2z * il2);
        if (CAO && !isGhost) {
          const aoA = CAO[vi], aoB = CAO[vi + 1], aoC = CAO[vi + 2];
          if (aoA || aoB || aoC) {
            const kA = 1 - (aoA / 255) * 0.36;
            const kB = 1 - (aoB / 255) * 0.36;
            const kC = 1 - (aoC / 255) * 0.36;
            C.push4(Math.round(triRgb[0] * kA), Math.round(triRgb[1] * kA), Math.round(triRgb[2] * kA), triAlpha);
            C.push4(Math.round(triRgb[0] * kB), Math.round(triRgb[1] * kB), Math.round(triRgb[2] * kB), triAlpha);
            C.push4(Math.round(triRgb[0] * kC), Math.round(triRgb[1] * kC), Math.round(triRgb[2] * kC), triAlpha);
            continue;
          }
        }
        C.push12(triRgb[0], triRgb[1], triRgb[2], triAlpha);
      }
      if (compiled.texBatches && compiled.texBatches.length > 0) {
        const useTextures = !isSelected && !overrideHex && !isGhost;
        for (const tb of compiled.texBatches) {
          const BT = tb.tris, BN = tb.norms, BU = tb.uvs, BTC = tb.triCols;
          let texG: any = null;
          if (useTextures) {
            const fadeKey = Math.round(fadeMix * 100);
            const gKey = `${tb.texKey}|${fadeKey}`;
            texG = texGroups.get(gKey);
            if (!texG) {
              texG = {
                texKey: tb.texKey,
                fadeMix,
                pos: new FloatBuf(512),
                norm: new FloatBuf(512),
                uv: new FloatBuf(342),
                col: new ByteBuf(684),
                prevPosEnd: 0,
              };
              texGroups.set(gKey, texG);
            }
          }
          for (let i = 0, ui = 0, ti = 0; i < BT.length; i += 9, ui += 6, ti++) {
            const x0 = BT[i], y0 = BT[i + 1], z0 = BT[i + 2];
            const x1 = BT[i + 3], y1 = BT[i + 4], z1 = BT[i + 5];
            const x2 = BT[i + 6], y2 = BT[i + 7], z2 = BT[i + 8];
            const ax = pm0 * x0 + pm1 * y0 + pm2 * z0 + ox;
            const ay = pm3 * x0 + pm4 * y0 + pm5 * z0 + oy;
            const az = pm6 * x0 + pm7 * y0 + pm8 * z0 + oz;
            const bx = pm0 * x1 + pm1 * y1 + pm2 * z1 + ox;
            const by = pm3 * x1 + pm4 * y1 + pm5 * z1 + oy;
            const bz = pm6 * x1 + pm7 * y1 + pm8 * z1 + oz;
            const cx = pm0 * x2 + pm1 * y2 + pm2 * z2 + ox;
            const cy = pm3 * x2 + pm4 * y2 + pm5 * z2 + oy;
            const cz = pm6 * x2 + pm7 * y2 + pm8 * z2 + oz;

            const nx0 = BN[i], ny0 = BN[i + 1], nz0 = BN[i + 2];
            const r0x = nm0 * nx0 + nm1 * ny0 + nm2 * nz0;
            const r0y = nm3 * nx0 + nm4 * ny0 + nm5 * nz0;
            const r0z = nm6 * nx0 + nm7 * ny0 + nm8 * nz0;
            const il0 = 1 / (Math.hypot(r0x, r0y, r0z) || 1);

            const nx1 = BN[i + 3], ny1 = BN[i + 4], nz1 = BN[i + 5];
            const r1x = nm0 * nx1 + nm1 * ny1 + nm2 * nz1;
            const r1y = nm3 * nx1 + nm4 * ny1 + nm5 * nz1;
            const r1z = nm6 * nx1 + nm7 * ny1 + nm8 * nz1;
            const il1 = 1 / (Math.hypot(r1x, r1y, r1z) || 1);

            const nx2 = BN[i + 6], ny2 = BN[i + 7], nz2 = BN[i + 8];
            const r2x = nm0 * nx2 + nm1 * ny2 + nm2 * nz2;
            const r2y = nm3 * nx2 + nm4 * ny2 + nm5 * nz2;
            const r2z = nm6 * nx2 + nm7 * ny2 + nm8 * nz2;
            const il2 = 1 / (Math.hypot(r2x, r2y, r2z) || 1);

            let triRgb = baseCol;
            let triAlpha = aByte;
            if (BTC && subColCache) {
              const sc = resolveSubColor(BTC[ti]);
              if (sc) { triRgb = sc.rgb; triAlpha = sc.alpha; }
            }
            if (texG) {
              if (!isNew) texG.prevPosEnd = texG.pos.len + 9;
              texG.pos.push9(ax, ay, az, bx, by, bz, cx, cy, cz);
              texG.norm.push9(r0x * il0, r0y * il0, r0z * il0, r1x * il1, r1y * il1, r1z * il1, r2x * il2, r2y * il2, r2z * il2);
              texG.uv.push6(BU[ui], BU[ui + 1], BU[ui + 2], BU[ui + 3], BU[ui + 4], BU[ui + 5]);
              texG.col.push12(triRgb[0], triRgb[1], triRgb[2], triAlpha);
            } else {
              const isTrans = triAlpha < 245;
              const P = isTrans ? trPos : opPos;
              const NB = isTrans ? trNorm : opNorm;
              const C = isTrans ? trCol : opCol;
              P.push9(ax, ay, az, bx, by, bz, cx, cy, cz);
              NB.push9(r0x * il0, r0y * il0, r0z * il0, r1x * il1, r1y * il1, r1z * il1, r2x * il2, r2y * il2, r2z * il2);
              C.push12(triRgb[0], triRgb[1], triRgb[2], triAlpha);
            }
          }
        }
      }
      const EC = compiled.edgeCols;
      if (!skipEdges && (includeEdges || isNew || isSelected || isGhost) && E.length > 0) {
        const EP = activeLineHighlighted ? hlLnPos : lnPos;
        const ECol = activeLineHighlighted ? hlLnCol : lnCol;
        for (let i = 0, ei = 0; i < E.length; i += 6, ei++) {
          const x0 = E[i], y0 = E[i + 1], z0 = E[i + 2];
          const x1 = E[i + 3], y1 = E[i + 4], z1 = E[i + 5];
          const eRgb = (EC && subEdgeColCache) ? resolveSubEdgeColor(EC[ei]) : edgeCol;
          EP.push3(pm0 * x0 + pm1 * y0 + pm2 * z0 + ox, pm3 * x0 + pm4 * y0 + pm5 * z0 + oy, pm6 * x0 + pm7 * y0 + pm8 * z0 + oz);
          EP.push3(pm0 * x1 + pm1 * y1 + pm2 * z1 + ox, pm3 * x1 + pm4 * y1 + pm5 * z1 + oy, pm6 * x1 + pm7 * y1 + pm8 * z1 + oz);
          ECol.push4(eRgb[0], eRgb[1], eRgb[2], edgeAlpha);
          ECol.push4(eRgb[0], eRgb[1], eRgb[2], edgeAlpha);
        }
      }
      const CE = compiled.condEdges;
      const CEC = compiled.condEdgeCols;
      if (!skipCondLines && !skipEdges && (includeEdges || isNew || isSelected || isGhost) && CE && CE.length > 0) {
        const CP = activeLineHighlighted ? hlCPos : cPos;
        const CO = activeLineHighlighted ? hlCOther : cOther;
        const CC1 = activeLineHighlighted ? hlCC1 : cC1;
        const CC2 = activeLineHighlighted ? hlCC2 : cC2;
        const CCol = activeLineHighlighted ? hlCCol : cCol;
        for (let i = 0, ci = 0; i < CE.length; i += 12, ci++) {
          const x0 = CE[i], y0 = CE[i + 1], z0 = CE[i + 2];
          const x1 = CE[i + 3], y1 = CE[i + 4], z1 = CE[i + 5];
          const x2 = CE[i + 6], y2 = CE[i + 7], z2 = CE[i + 8];
          const x3 = CE[i + 9], y3 = CE[i + 10], z3 = CE[i + 11];
          const ax = pm0 * x0 + pm1 * y0 + pm2 * z0 + ox, ay = pm3 * x0 + pm4 * y0 + pm5 * z0 + oy, az = pm6 * x0 + pm7 * y0 + pm8 * z0 + oz;
          const bx = pm0 * x1 + pm1 * y1 + pm2 * z1 + ox, by = pm3 * x1 + pm4 * y1 + pm5 * z1 + oy, bz = pm6 * x1 + pm7 * y1 + pm8 * z1 + oz;
          const c1x = pm0 * x2 + pm1 * y2 + pm2 * z2 + ox, c1y = pm3 * x2 + pm4 * y2 + pm5 * z2 + oy, c1z = pm6 * x2 + pm7 * y2 + pm8 * z2 + oz;
          const c2x = pm0 * x3 + pm1 * y3 + pm2 * z3 + ox, c2y = pm3 * x3 + pm4 * y3 + pm5 * z3 + oy, c2z = pm6 * x3 + pm7 * y3 + pm8 * z3 + oz;
          const cRgb = (CEC && subEdgeColCache) ? resolveSubEdgeColor(CEC[ci]) : edgeCol;
          CP.push3(ax, ay, az); CO.push3(bx, by, bz); CC1.push3(c1x, c1y, c1z); CC2.push3(c2x, c2y, c2z); CCol.push4(cRgb[0], cRgb[1], cRgb[2], edgeAlpha);
          CP.push3(bx, by, bz); CO.push3(ax, ay, az); CC1.push3(c1x, c1y, c1z); CC2.push3(c2x, c2y, c2z); CCol.push4(cRgb[0], cRgb[1], cRgb[2], edgeAlpha);
        }
      }
      activeLineHighlighted = false;
      return;
    }

    const w = def.sx * 20 - 0.5, d = def.sz * 20 - 0.5, h = def.h;
    const holeCol = [
      Math.max(12, Math.round(baseCol[0] * 0.28)),
      Math.max(12, Math.round(baseCol[1] * 0.28)),
      Math.max(12, Math.round(baseCol[2] * 0.28)),
    ];
    if (def.shape === 'bar') {
      addCyl(0, def.centered ? 0 : -h/2, 0, 3.8, 3.8, h, 'y', heroQuality ? 20 : 10, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
    } else if (def.shape === 'axle') {
      const cy = def.centered ? 0 : -h/2;
      addBox(0, cy, 0, 7.6, h, 2.5, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addBox(0, cy, 0, 2.5, h, 7.6, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
    } else if (def.shape === 'round') {
      addCyl(0, -h/2, 0, (def.sx*20)/2-0.3, (def.sx*20)/2-0.3, h, 'y', heroQuality ? 24 : 14, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
      addTopStuds(def, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
    } else if (def.shape === 'round_hole') {
      const rOut = (def.sx * 20) / 2 - 0.3;
      addAnnulus(0, -h/2, 0, rOut, 4.8, h, 'y', heroQuality ? 24 : 14, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
    } else if (def.shape === 'rounded_plate') {
      const rEnd = d / 2;
      const midW = Math.max(2, w - d);
      addBox(0, -h/2, 0, midW, h, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addCyl(-midW/2, -h/2, 0, rEnd, rEnd, h, 'y', heroQuality ? 20 : 12, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
      addCyl(midW/2, -h/2, 0, rEnd, rEnd, h, 'y', heroQuality ? 20 : 12, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
      addTopStuds(def, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
    } else if (def.shape === 'quarter_round') {
      // True 90° quarter-circle tile extrusion in XZ plane (center at back-left corner)
      const segs = heroQuality ? 16 : 12;
      const ox0 = -w / 2, oz0 = -d / 2, r = Math.min(w, d);
      const nTop = xformNorm([0, 1, 0], m, hingeRad);
      const nBot = xformNorm([0, -1, 0], m, hingeRad);
      const cTop = xformPt([ox0, 0, oz0], m, ox, oy, oz, hingeRad);
      const cBot = xformPt([ox0, -h, oz0], m, ox, oy, oz, hingeRad);
      const pTop = (ang: any) => xformPt([ox0 + Math.cos(ang)*r, 0, oz0 + Math.sin(ang)*r], m, ox, oy, oz, hingeRad);
      const pBot = (ang: any) => xformPt([ox0 + Math.cos(ang)*r, -h, oz0 + Math.sin(ang)*r], m, ox, oy, oz, hingeRad);
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * (Math.PI / 2), a1 = ((i + 1) / segs) * (Math.PI / 2);
        const t0 = pTop(a0), t1 = pTop(a1), b0 = pBot(a0), b1 = pBot(a1);
        pushTri(cTop, t1, t0, nTop, baseCol, aByte);
        pushTri(cBot, b0, b1, nBot, baseCol, aByte);
        const sn0 = xformNorm([Math.cos(a0), 0, Math.sin(a0)], m, hingeRad);
        const sn1 = xformNorm([Math.cos(a1), 0, Math.sin(a1)], m, hingeRad);
        pushTriSmooth(b0, b1, t1, sn0, sn1, sn1, baseCol, aByte);
        pushTriSmooth(b0, t1, t0, sn0, sn1, sn0, baseCol, aByte);
        if (emitProcEdges) { pushEdge(t0, t1, edgeCol, edgeAlpha); pushEdge(b0, b1, edgeCol, edgeAlpha); }
      }
      // Two straight radial walls along -Z and -X
      const tStart = pTop(0), bStart = pBot(0), tEnd = pTop(Math.PI / 2), bEnd = pBot(Math.PI / 2);
      const nBackZ = xformNorm([0, 0, -1], m, hingeRad);
      const nBackX = xformNorm([-1, 0, 0], m, hingeRad);
      pushTri(cBot, bStart, tStart, nBackZ, baseCol, aByte); pushTri(cBot, tStart, cTop, nBackZ, baseCol, aByte);
      pushTri(cBot, cTop, tEnd, nBackX, baseCol, aByte); pushTri(cBot, tEnd, bEnd, nBackX, baseCol, aByte);
      if (!heroQuality && includeEdges) {
        pushEdge(cTop, tStart, edgeCol, edgeAlpha); pushEdge(cTop, tEnd, edgeCol, edgeAlpha);
        pushEdge(cBot, bStart, edgeCol, edgeAlpha); pushEdge(cBot, bEnd, edgeCol, edgeAlpha);
        pushEdge(cBot, cTop, edgeCol, edgeAlpha); pushEdge(bStart, tStart, edgeCol, edgeAlpha); pushEdge(bEnd, tEnd, edgeCol, edgeAlpha);
      }
    } else if (def.shape === 'corner') {
      // Authentic L-shaped 2×2 corner brick/plate (3 quadrants)
      const armW = w / 2 - 0.1, armD = d / 2 - 0.1;
      addBox(0, -h/2, -d/4, w, h, d/2, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addBox(-w/4, -h/2, d/4, armW, h, armD, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addTopStuds(def, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
    } else if (def.shape === 'grille') {
      // Base rim + 4 parallel raised grille slats with open air gaps
      addBox(0, -h + 1.5, 0, w, 3.0, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addBox(0, -h/2, -d/2 + 2.2, w, h, 4.4, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addBox(0, -h/2,  d/2 - 2.2, w, h, 4.4, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      const slats = 4;
      const span = w - 8;
      for (let i = 0; i < slats; i++) {
        const sxPos = -span / 2 + (i / (slats - 1)) * span;
        addBox(sxPos, -h/2, 0, 4.2, h, d - 2.0, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      }
    } else if (def.shape === 'technic_brick') {
      addBox(0, -h/2, 0, w, h, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addTopStuds(def, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
      const sxCount = Math.round(def.sx);
      const holeCount = sxCount <= 1 ? 1 : sxCount - 1;
      const holeY = -13.6;
      const startHX = holeCount <= 1 ? 0 : -((holeCount - 1) * 20) / 2;
      for (let i = 0; i < holeCount; i++) {
        const hx = startHX + i * 20;
        for (const zs of [-1, 1]) {
          addAnnulus(hx, holeY, zs * (d/2 + 0.12), 6.2, 4.6, 0.9, 'z', heroQuality ? 18 : 10, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
          addCyl(hx, holeY, zs * (d/2 + 0.04), 4.6, 4.6, 0.4, 'z', heroQuality ? 16 : 10, m,ox,oy,oz,hingeRad,holeCol,edgeCol,aByte);
        }
      }
    } else if (def.shape === 'technic_plate') {
      addBox(0, -h/2, 0, w, h, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addTopStuds(def, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
      const holeCount = Math.max(1, Math.round(def.sx) - 1);
      const startHX = -((holeCount - 1) * 20) / 2;
      for (let i = 0; i < holeCount; i++) {
        const hx = startHX + i * 20;
        addAnnulus(hx, 0.15, 0, 5.6, 4.3, 0.7, 'y', heroQuality ? 16 : 10, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
        addCyl(hx, 0.08, 0, 4.3, 4.3, 0.4, 'y', heroQuality ? 16 : 10, m,ox,oy,oz,hingeRad,holeCol,edgeCol,aByte);
      }
    } else if (def.shape === 'slope') {
      const lipH = h <= 16 ? 3.2 : 4.2;
      const flatEnd = def.topStudsX ? (-w/2 + def.topStudsX * 20 - 0.5) : (-w/2 + 3.2);
      const pts = [
        [-w/2, -h],
        [ w/2, -h],
        [ w/2, -h + lipH],
        [flatEnd, 0],
        [-w/2, 0],
      ];
      addExtrudedProfile(pts, -d/2, d/2, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addTopStuds(def, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
    } else if (def.shape === 'slope_inv') {
      const baseEnd = -w/2 + 19.5;
      const pts = [
        [-w/2, -h],
        [baseEnd, -h],
        [ w/2, -4.5],
        [ w/2, 0],
        [-w/2, 0],
      ];
      addExtrudedProfile(pts, -d/2, d/2, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addTopStuds(def, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
    } else if (def.shape === 'curved_slope') {
      // Smooth curved arch slope with interpolated top normals
      const steps = heroQuality ? 14 : 10;
      const lipH = 3.2;
      const pts = [[-w/2, -h], [w/2, -h], [w/2, -h + lipH]];
      const norms: Array<[number, number] | null> = [null, null, null];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps; // 0 at front (+w/2), 1 at back (-w/2)
        const ang = t * (Math.PI / 2);
        const px = -w/2 + Math.cos(ang) * w;
        const py = (-h + lipH) + Math.sin(ang) * (h - lipH);
        pts.push([px, py]);
        const nx = Math.cos(ang) * (h - lipH);
        const ny = Math.sin(ang) * w;
        const nl = Math.hypot(nx, ny) || 1;
        norms.push([nx / nl, ny / nl]);
      }
      addExtrudedProfile(pts, -d/2, d/2, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha, norms);
    } else if (def.shape === 'snot4' || def.shape === 'snot1') {
      addBox(0,-h/2,0, w,h,d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addTopStuds(def, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
      addCyl(w/2+1.9,-h/2,0, 5.8,5.8,4.6,'x', heroQuality ? 18 : 10, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
      if (def.shape === 'snot4') {
        addCyl(-w/2-1.9,-h/2,0, 5.8,5.8,4.6,'x', heroQuality ? 18 : 10, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
        addCyl(0,-h/2,d/2+1.9, 5.8,5.8,4.6,'z', heroQuality ? 18 : 10, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
        addCyl(0,-h/2,-d/2-1.9, 5.8,5.8,4.6,'z', heroQuality ? 18 : 10, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
      }
    } else if (def.shape === 'bracket' || def.shape === 'bracket_inv') {
      const plateH = 8;
      const flangeT = 4.2;
      const inv = def.shape === 'bracket_inv';
      if (!inv) {
        addBox(0, -plateH/2, 0, w, plateH, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
        addTopStuds(def, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
        const flH = Math.max(12, h);
        addBox(0, -flH/2, d/2 - flangeT/2, w, flH, flangeT, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
        const sxC = Math.round(def.sx);
        const startX = -((sxC - 1) * 20) / 2;
        const rows = flH >= 22 ? 2 : 1;
        for (let ix = 0; ix < sxC; ix++) {
          for (let ry = 0; ry < rows; ry++) {
            const syPos = rows === 2 ? (-6 - ry * 12) : (-flH / 2);
            addCyl(startX + ix*20, syPos, d/2 + 2.0, 5.8, 5.8, 4.4, 'z', heroQuality ? 16 : 8, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
          }
        }
      } else {
        addBox(0, -h + plateH/2, 0, w, plateH, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
        addBox(0, -h/2, d/2 - flangeT/2, w, h, flangeT, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
        const sxC = Math.round(def.sx);
        const startX = -((sxC - 1) * 20) / 2;
        for (let ix = 0; ix < sxC; ix++) {
          addCyl(startX + ix*20, -h + plateH + 1.8, 0, 5.8, 5.8, 4.4, 'y', heroQuality ? 16 : 8, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
          addCyl(startX + ix*20, -h/2 + 4, d/2 + 2.0, 5.8, 5.8, 4.4, 'z', heroQuality ? 16 : 8, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
        }
      }
    } else if (def.shape === 'clip_h') {
      addBox(0, -h/2, 0, w, h, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addTopStuds(def, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
      const clips = Math.round(def.sx);
      const startX = -((clips - 1) * 20) / 2;
      const clipY = h > 12 ? -h/2 : -4;
      for (let i = 0; i < clips; i++) {
        const cx = startX + i * 20;
        addBox(cx, clipY, d/2 + 3.0, 6.2, 5.2, 6.0, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
        addAnnulus(cx, clipY, d/2 + 8.8, 6.2, 3.6, 6.4, 'x', heroQuality ? 16 : 10, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, 0.55, Math.PI * 2 - 0.55);
      }
    } else if (def.shape === 'clip_v') {
      addBox(0, -h/2, 0, w, h, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addBox(0, 2.5, 0, 6.4, 5.0, 7.6, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addAnnulus(0, 9.2, 0, 6.4, 3.7, 7.6, 'z', heroQuality ? 16 : 10, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, Math.PI * 0.5 + 0.55, Math.PI * 2.5 - 0.55);
    } else if (def.shape === 'window_frame') {
      // True hollow rectangular window frame: sill, lintel, left & right jambs
      const frameT = 5.4;
      const sillH = 6.0;
      const innerH = Math.max(8, h - sillH * 2);
      addBox(0, -sillH/2, 0, w, sillH, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addBox(0, -h + sillH/2, 0, w, sillH, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addBox(-w/2 + frameT/2, -h/2, 0, frameT, innerH, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addBox( w/2 - frameT/2, -h/2, 0, frameT, innerH, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addTopStuds(def, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
    } else if (def.shape === 'seat') {
      // Sculpted LEGO minifigure chair: seat cushion, backrest, and side armrests
      addBox(0, -h + 4, 0, w, 8, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addBox(0, -h/2, -d/2 + 4.2, w, h, 8.4, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addBox(-w/2 + 3.2, -h + 10.5, 2, 6.4, 13, d - 6, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addBox( w/2 - 3.2, -h + 10.5, 2, 6.4, 13, d - 6, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
    } else if (def.shape === 'wheel_holder') {
      // Train bogie plate + recessed lower wheel housing + axle bearings
      addBox(0, -4, 0, w, 8, d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addTopStuds(def, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
      addBox(0, -14, 0, w * 0.72, 14, d * 0.86, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      for (const zOff of [-d * 0.28, d * 0.28]) {
        addCyl(0, -16, zOff, 5.2, 5.2, w + 1.5, 'x', heroQuality ? 16 : 10, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
        addCyl(0, -16, zOff, 2.4, 2.4, w + 2.1, 'x', heroQuality ? 12 : 8, m,ox,oy,oz,hingeRad,holeCol,edgeCol,aByte);
      }
    } else if (def.shape === 'wheel') {
      // Flanged horizontal train wheel oriented along X axis
      const treadR = 13.5, flangeR = 16.5;
      addCyl(-3.6, -treadR, 0, flangeR, flangeR, 2.6, 'x', heroQuality ? 24 : 14, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
      addCyl(0.8, -treadR, 0, treadR, treadR, 8.2, 'x', heroQuality ? 24 : 14, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
      addCyl(5.0, -treadR, 0, 5.4, 5.4, 2.8, 'x', heroQuality ? 18 : 10, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
      addCyl(5.6, -treadR, 0, 2.8, 2.8, 2.0, 'x', heroQuality ? 14 : 8, m,ox,oy,oz,hingeRad,holeCol,edgeCol,aByte);
    } else if (def.shape === 'mf_legs') {
      // Sculpted minifigure hips + cylindrical hip joint + legs with foot toes
      addBox(0, -2.8, 0, 32, 5.6, 16, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addBox(0, -8.5, 0, 3.6, 9.5, 14, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addCyl(0, -9.2, 0, 6.8, 6.8, 30.5, 'x', heroQuality ? 18 : 10, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
      for (const sx of [-8.6, 8.6]) {
        addBox(sx, -18.5, -0.5, 13.6, 19, 13.5, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
        addBox(sx, -25.8, 1.8, 13.6, 5.2, 16.5, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      }
    } else if (def.shape === 'mf_torso_body') {
      // Bare minifigure torso (exact LDraw 973.dat proportions: y=0 shoulders, y=-32 waist, neck +0..+11.2)
      addMinifigTorso([0, 0, 0], false, m, ox, oy, oz, hingeRad, baseCol, edgeCol, baseCol, edgeCol, aByte);
    } else if (def.shape === 'mf_torso') {
      const sh = isBrickLinkTorsoAssemblyId(normId(leafPart.p)) ? [-20, 32, -10] : [0, 0, 0];
      const yellowInfo = COLORS[14];
      const handCol = (isSelected || overrideHex || isGhost) ? baseCol : hexToRgb255(yellowInfo.hex, fadeMix);
      const handEdge = (isSelected || overrideHex || isGhost)
        ? edgeCol
        : (shouldHighlight ? hexToRgb255(hlColorHex, 0) : (starkBlack ? [0, 0, 0] : hexToRgb255(yellowInfo.edge, fadeMix * 0.85)));
      addMinifigTorso(sh, true, m, ox, oy, oz, hingeRad, baseCol, edgeCol, handCol, handEdge, aByte);
    } else if (def.shape === 'mf_head') {
      // Authentic LEGO minifigure head proportions (matches LDraw 3626c / 28621: crown y=0, neck bottom y=-24)
      addCyl(0, 2.0, 0, 5.8, 5.8, 4.4, 'y', heroQuality ? 18 : 10, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
      addCyl(0, -1.8, 0, 8.6, 12.6, 3.6, 'y', heroQuality ? 22 : 14, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
      addCyl(0, -10.5, 0, 12.6, 12.6, 13.8, 'y', heroQuality ? 22 : 14, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
      addCyl(0, -19.2, 0, 12.6, 8.6, 3.6, 'y', heroQuality ? 22 : 14, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
      addCyl(0, -22.5, 0, 8.0, 8.0, 3.2, 'y', heroQuality ? 18 : 12, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
    } else if (def.shape === 'mf_helmet') {
      // Smooth domed helmet shell + open face visor guard
      const hSegs = heroQuality ? 22 : 12;
      addCyl(0, -1.2, 0, 4.5, 9.2, 2.4, 'y', hSegs, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, true);
      addCyl(0, -4.4, 0, 9.2, 13.0, 4.0, 'y', hSegs, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
      addCyl(0, -8.2, 0, 13.0, 13.6, 3.8, 'y', hSegs, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
      addAnnulus(0, -16.2, 0, 13.6, 11.2, 12.4, 'y', hSegs, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, Math.PI * 0.28, Math.PI * 1.72);
      // Curved front brow brim
      addAnnulus(0, -9.8, 0, 15.2, 12.2, 2.4, 'y', hSegs, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte, -Math.PI * 0.34, Math.PI * 0.34);
    } else if (def.shape === 'missing_error') {
      // Unmistakable missing-part error placeholder: pale-rose/white cube with bold 3D red X's on all 6 faces
      const boxCol = isSelected ? [219, 234, 254] : hexToRgb255('#fef2f2', fadeMix * 0.5);
      const redCol = isSelected ? [37, 99, 235] : hexToRgb255('#dc2626', fadeMix * 0.35);
      const redEdge = isSelected ? [29, 78, 216] : hexToRgb255('#991b1b', fadeMix * 0.35);
      const cy = -h / 2;
      addBox(0, cy, 0, w, h, d, m, ox, oy, oz, hingeRad, boxCol, redCol, aByte, 255);
      const hw = w / 2, hh = h / 2, hd = d / 2;
      const eps = 0.28;
      const faces: Array<{
        c: [number, number, number];
        u: [number, number, number];
        v: [number, number, number];
        n: [number, number, number];
        hu: number;
        hv: number;
      }> = [
        { c: [0, cy, hd + eps], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1], hu: hw, hv: hh },
        { c: [0, cy, -hd - eps], u: [-1, 0, 0], v: [0, 1, 0], n: [0, 0, -1], hu: hw, hv: hh },
        { c: [0, cy + hh + eps, 0], u: [1, 0, 0], v: [0, 0, -1], n: [0, 1, 0], hu: hw, hv: hd },
        { c: [0, cy - hh - eps, 0], u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0], hu: hw, hv: hd },
        { c: [hw + eps, cy, 0], u: [0, 0, -1], v: [0, 1, 0], n: [1, 0, 0], hu: hd, hv: hh },
        { c: [-hw - eps, cy, 0], u: [0, 0, 1], v: [0, 1, 0], n: [-1, 0, 0], hu: hd, hv: hh },
      ];
      for (const f of faces) {
        const wn = xformNorm(f.n, m, hingeRad);
        const su = f.hu * 0.72;
        const sv = f.hv * 0.72;
        const t = Math.min(f.hu, f.hv) * 0.16;
        const ptUV = (uu: number, vv: number) =>
          xformPt(
            [
              f.c[0] + f.u[0] * uu + f.v[0] * vv,
              f.c[1] + f.u[1] * uu + f.v[1] * vv,
              f.c[2] + f.u[2] * uu + f.v[2] * vv,
            ],
            m, ox, oy, oz, hingeRad,
          );
        const emitBar = (du: number, dv: number) => {
          const len = Math.hypot(du, dv) || 1;
          const pu = (-dv / len) * t;
          const pv = (du / len) * t;
          const q0 = ptUV(-du - pu, -dv - pv);
          const q1 = ptUV(du - pu, dv - pv);
          const q2 = ptUV(du + pu, dv + pv);
          const q3 = ptUV(-du + pu, -dv + pv);
          pushTri(q0, q1, q2, wn, redCol, aByte);
          pushTri(q0, q2, q3, wn, redCol, aByte);
          if (emitProcEdges) {
            pushEdge(q0, q1, redEdge, 255);
            pushEdge(q1, q2, redEdge, 255);
            pushEdge(q2, q3, redEdge, 255);
            pushEdge(q3, q0, redEdge, 255);
          }
        };
        emitBar(su, sv);
        emitBar(su, -sv);
      }
    } else {
      addBox(0,-h/2,0, w,h,d, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte,edgeAlpha);
      addTopStuds(def, m,ox,oy,oz,hingeRad,baseCol,edgeCol,aByte);
    }
    activeLineHighlighted = false;
  };

  const partBoxes: any[] = [];
  const liftedPartBoxes: any[] = [];
  const newPartBoxes: any[] = [];
  const arrowOccluders: ArrowOccluder[] = [];
  const arrowColorNeighbors: ArrowColorNeighbor[] = [];
  const pendingArrows: Array<{
    pOv: any;
    box: any;
    offX: number;
    offY: number;
    offZ: number;
    partRgbs: Array<readonly [number, number, number]>;
  }> = [];

  const recordLeafOccluder = (triStart: number, triEnd: number) => {
    if (triEnd <= triStart) return;
    const d = opPos.d;
    let lx0 = Infinity, ly0 = Infinity, lz0 = Infinity;
    let lx1 = -Infinity, ly1 = -Infinity, lz1 = -Infinity;
    for (let i = triStart; i + 2 < triEnd; i += 3) {
      const vx = d[i], vy = d[i + 1], vz = d[i + 2];
      if (vx < lx0) lx0 = vx; if (vx > lx1) lx1 = vx;
      if (vy < ly0) ly0 = vy; if (vy > ly1) ly1 = vy;
      if (vz < lz0) lz0 = vz; if (vz > lz1) lz1 = vz;
    }
    if (!Number.isFinite(lx0)) return;
    arrowOccluders.push({
      box: {
        min: [lx0, ly0, lz0],
        max: [lx1, ly1, lz1],
        center: [(lx0 + lx1) * 0.5, (ly0 + ly1) * 0.5, (lz0 + lz1) * 0.5],
      },
      triStart,
      triEnd,
    });
  };

  const resolvePartRgb = (p: any): [number, number, number] => {
    const info = resolveColorInfo(p.c) || COLORS[71];
    const rgb = hexToRgb255(info.hex, 0);
    return [rgb[0], rgb[1], rgb[2]];
  };

  const emitPart = (part: any, isNew: any) => {
    const pOv = isNew ? (opts.partOffsets?.[part.id] || null) : null;
    const stepOv = isNew ? (opts.ov || null) : null;
    const offX = (pOv?.x || 0) + (stepOv?.offX || 0);
    const offY = (pOv?.y || 0) + (stepOv?.offY || 0);
    const offZ = (pOv?.z || 0) + (stepOv?.offZ || 0);
    const hingeRad = (((pOv?.tilt || 0) + (stepOv?.hingeDeg || 0)) * Math.PI) / 180;
    const isSel = isNew && Boolean(opts.selectedPartIds?.has(part.id));

    if (part.children && part.children.length > 0) {
      for (const ch of part.children) {
        const triStart = opPos.len;
        emitSingleLeaf(ch, isNew, isSel, offX, offY, offZ, hingeRad, part.id);
        recordLeafOccluder(triStart, opPos.len);
      }
    } else {
      const triStart = opPos.len;
      emitSingleLeaf(part, isNew, isSel, offX, offY, offZ, hingeRad, part.id);
      recordLeafOccluder(triStart, opPos.len);
    }

    const box = deps.computeWorldBox(part);
    const hasOffset = Math.hypot(offX, offY, offZ) >= 6;
    partBoxes.push(box);
    if (hasOffset) {
      const shiftedBox = {
        min: [box.min[0] + offX, box.min[1] + offY, box.min[2] + offZ],
        max: [box.max[0] + offX, box.max[1] + offY, box.max[2] + offZ],
        center: [box.center[0] + offX, box.center[1] + offY, box.center[2] + offZ],
      };
      liftedPartBoxes.push(shiftedBox);
      if (isNew) newPartBoxes.push(shiftedBox);
    } else {
      if (isNew) newPartBoxes.push(box);
    }

    if (!isNew || !hasOffset) {
      if (part.children && part.children.length > 0) {
        for (const ch of part.children) {
          arrowColorNeighbors.push({ box: deps.computeWorldBox(ch), rgb: resolvePartRgb(ch) });
        }
      } else {
        arrowColorNeighbors.push({ box, rgb: resolvePartRgb(part) });
      }
    }

    // Placement Arrows ONLY when a piece is ACTUALLY offset/exploded! (Zero random arrows!)
    const arrowEnabled = pOv ? (pOv.arrow !== false) : (opts.showArrows !== false);
    if (isNew && hasOffset && arrowEnabled) {
      const partRgbs: Array<readonly [number, number, number]> =
        part.children && part.children.length > 0
          ? part.children.map((ch: any) => resolvePartRgb(ch))
          : [resolvePartRgb(part)];
      pendingArrows.push({ pOv, box, offX, offY, offZ, partRgbs });
    }
  };

  prevParts.forEach((p: any) => emitPart(p, false));
  const prevOpEnd = opPos.len, prevTrEnd = trPos.len;
  newParts.forEach((p: any) => emitPart(p, true));

  for (const pa of pendingArrows) {
    const { pOv, box, offX, offY, offZ, partRgbs } = pa;
    const arrowBox = pOv?.arrowBox || box;
    const neighborRgbs = collectArrowNeighborRgbs(arrowBox, arrowColorNeighbors, {
      arrowTo: pOv?.arrowTo || null,
      offset: [offX, offY, offZ],
      cameraAzDeg: typeof opts.cameraAz === 'number' ? opts.cameraAz : null,
      cameraElDeg: typeof opts.cameraEl === 'number' ? opts.cameraEl : null,
      extraSegments: pOv?.extraArrows || null,
      suppressPrimary: Boolean(pOv?.suppressPrimaryArrow),
    });
    const [primaryPartRgb, ...extraPartRgbs] = partRgbs;
    const baseArrowHex = pOv?.arrowColorOverride || opts.arrowColor || DEFAULT_ARROW_COLOR;
    const adaptiveHex = resolveContrastArrowColor(
      baseArrowHex,
      primaryPartRgb,
      extraPartRgbs.length > 0 ? [...extraPartRgbs, ...neighborRgbs] : neighborRgbs,
      opts.arrowFallbackColor,
    );
    const arrowRgb = hexToRgb255(adaptiveHex, 0);
    placementArrowSpecs.push({
      box: arrowBox,
      offset: [offX, offY, offZ],
      arrowTo: pOv?.arrowTo || null,
      throughGuideTo: pOv?.throughGuideTo || null,
      extraSegments: pOv?.extraArrows || null,
      suppressPrimary: Boolean(pOv?.suppressPrimaryArrow),
      rgb: [arrowRgb[0], arrowRgb[1], arrowRgb[2]],
    });
  }

  // Starting-pose translucent ghost limbs & 3D curved rotation indicators (for minifigure Prepare steps!)
  if (Array.isArray(opts.ghostParts) && opts.ghostParts.length > 0) {
    for (const gp of opts.ghostParts) {
      partBoxes.push(deps.computeWorldBox(gp));
      if (gp.children && gp.children.length > 0) {
        for (const ch of gp.children) emitSingleLeaf(ch, false, false, 0, 0, 0, 0, gp.id, true);
      } else {
        emitSingleLeaf(gp, false, false, 0, 0, 0, 0, gp.id, true);
      }
    }
  }
  if (Array.isArray(opts.minifigIndicators) && opts.minifigIndicators.length > 0) {
    for (const ind of opts.minifigIndicators) addCurvedArrow3D(ind);
  }

  const opPLen = opPos.len, trPLen = trPos.len;
  let triPos: Float32Array;
  let triNorm: Float32Array;
  let triCol: Uint8Array;
  if (
    trPLen === 0
    && opPos.d.length <= Math.max(4096, Math.ceil(opPLen * 1.15))
    && opNorm.d.length <= Math.max(4096, Math.ceil(opNorm.len * 1.15))
    && opCol.d.length <= Math.max(4096, Math.ceil(opCol.len * 1.15))
  ) {
    triPos = opPos.slice();
    triNorm = opNorm.slice();
    triCol = opCol.slice();
    opPos.release(); trPos.release();
    opNorm.release(); trNorm.release();
    opCol.release(); trCol.release();
  } else {
    triPos = new Float32Array(opPLen + trPLen);
    triPos.set(opPos.slice(), 0);
    if (trPLen > 0) triPos.set(trPos.slice(), opPLen);
    opPos.release(); trPos.release();

    triNorm = new Float32Array(opNorm.len + trNorm.len);
    triNorm.set(opNorm.slice(), 0);
    if (trNorm.len > 0) triNorm.set(trNorm.slice(), opNorm.len);
    opNorm.release(); trNorm.release();

    triCol = new Uint8Array(opCol.len + trCol.len);
    triCol.set(opCol.slice(), 0);
    if (trCol.len > 0) triCol.set(trCol.slice(), opCol.len);
    opCol.release(); trCol.release();
  }

  const texDraws = [];
  for (const g of texGroups.values()) {
    if (g.pos.len < 9) continue;
    const gPos = new Float32Array(g.pos.slice()); g.pos.release();
    const gNorm = new Float32Array(g.norm.slice()); g.norm.release();
    const gUv = new Float32Array(g.uv.slice()); g.uv.release();
    const gCol = new Uint8Array(g.col.slice()); g.col.release();
    texDraws.push({
      texKey: g.texKey,
      fadeMix: g.fadeMix,
      prevPosEnd: g.prevPosEnd,
      triPos: gPos,
      triNorm: gNorm,
      triUv: gUv,
      triCol: gCol,
    });
  }

  // 1. Full model bounding sphere
  let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
  const scanBounds = (arr: any) => {
    for (let i=0; i<arr.length; i+=3) {
      const x=arr[i], y=arr[i+1], z=arr[i+2];
      if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;if(z<minZ)minZ=z;if(z>maxZ)maxZ=z;
    }
  };
  scanBounds(triPos);
  for (const td of texDraws) scanBounds(td.triPos);
  const fcx=isFinite(minX)?(minX+maxX)/2:0, fcy=isFinite(minY)?(minY+maxY)/2:0, fcz=isFinite(minZ)?(minZ+maxZ)/2:0;
  let fullR2 = 0;
  const scanFullR = (arr: any) => {
    for (let i=0; i<arr.length; i+=3) {
      const dx=arr[i]-fcx, dy=arr[i+1]-fcy, dz=arr[i+2]-fcz;
      const r2 = dx*dx + dy*dy + dz*dz;
      if (r2 > fullR2) fullR2 = r2;
    }
  };
  scanFullR(triPos);
  for (const td of texDraws) scanFullR(td.triPos);
  const fullRadius = Math.max(Math.sqrt(fullR2), 20);

  // 2. New-pieces-only bounding sphere (for smart Close-Up framing on large models!)
  let nMinX=Infinity,nMinY=Infinity,nMinZ=Infinity,nMaxX=-Infinity,nMaxY=-Infinity,nMaxZ=-Infinity;
  const scanRange = (arr: any, start: any, end: any) => {
    for (let i = start; i < end; i += 3) {
      const x = arr[i], y = arr[i+1], z = arr[i+2];
      if(x<nMinX)nMinX=x;if(x>nMaxX)nMaxX=x;if(y<nMinY)nMinY=y;if(y>nMaxY)nMaxY=y;if(z<nMinZ)nMinZ=z;if(z>nMaxZ)nMaxZ=z;
    }
  };
  scanRange(triPos, prevOpEnd, opPLen);
  if (trPLen > 0) scanRange(triPos, opPLen + prevTrEnd, opPLen + trPLen);
  for (const td of texDraws) scanRange(td.triPos, td.prevPosEnd, td.triPos.length);

  let targetCenter: [number, number, number] = [fcx, fcy, fcz];
  let viewRadius = fullRadius;
  let clipFullRadius = fullRadius;
  let isZoomedIn = false;
  let targetHalfW;
  let targetHalfH;
  let locator;
  let focusPartBoxes: typeof partBoxes | null = null;
  let focusBounds: { minX: number; minY: number; minZ: number; maxX: number; maxY: number; maxZ: number } | null = null;

  if (prevParts.length > 0 && isFinite(nMinX)) {
    const ncx = (nMinX + nMaxX) / 2, ncy = (nMinY + nMaxY) / 2, ncz = (nMinZ + nMaxZ) / 2;
    let newR2 = 0;
    const scanR = (arr: any, start: any, end: any) => {
      for (let i = start; i < end; i += 3) {
        const dx = arr[i]-ncx, dy = arr[i+1]-ncy, dz = arr[i+2]-ncz;
        const r2 = dx*dx + dy*dy + dz*dz;
        if (r2 > newR2) newR2 = r2;
      }
    };
    scanR(triPos, prevOpEnd, opPLen);
    if (trPLen > 0) scanR(triPos, opPLen + prevTrEnd, opPLen + trPLen);
    for (const td of texDraws) scanR(td.triPos, td.prevPosEnd, td.triPos.length);
    const newRadius = Math.max(Math.sqrt(newR2), 18);
    const framing = computeStepCameraFraming({
      focusMode: opts.ov?.focusMode || 'auto',
      hasPrevParts: prevParts.length > 0,
      fullCenter: [fcx, fcy, fcz],
      fullRadius,
      newCenter: [ncx, ncy, ncz],
      newRadius,
      readableTarget: opts.readableTarget || null,
    });
    targetCenter = framing.center;
    viewRadius = framing.radius;
    isZoomedIn = framing.isZoomedIn;
    targetHalfW = framing.targetHalfW;
    targetHalfH = framing.targetHalfH;
    locator = framing.locator;
  } else if (opts.focusBox?.min && opts.focusBox?.max) {
    const fb = opts.focusBox;
    targetCenter = [
      (fb.min[0] + fb.max[0]) * 0.5,
      (fb.min[1] + fb.max[1]) * 0.5,
      (fb.min[2] + fb.max[2]) * 0.5,
    ];
    const fbRadius = Math.hypot(
      fb.max[0] - fb.min[0],
      fb.max[1] - fb.min[1],
      fb.max[2] - fb.min[2],
    ) * 0.5;
    viewRadius = Math.min(fullRadius, Math.max(24, fbRadius));
    isZoomedIn = viewRadius < fullRadius * 0.85;
    // Keep near/far clip range covering the entire model even when centered on an end-mounted feature
    const centerShift = Math.hypot(targetCenter[0] - fcx, targetCenter[1] - fcy, targetCenter[2] - fcz);
    clipFullRadius = Math.max(fullRadius, fullRadius + centerShift * 0.65);
    // Scope ortho framing boxes to focusBox so computeStepOrthoFrustum frames the zoomed feature directly
    focusPartBoxes = [{
      min: [fb.min[0], fb.min[1], fb.min[2]],
      max: [fb.max[0], fb.max[1], fb.max[2]],
      center: [targetCenter[0], targetCenter[1], targetCenter[2]],
    }];
    focusBounds = {
      minX: fb.min[0],
      minY: fb.min[1],
      minZ: fb.min[2],
      maxX: fb.max[0],
      maxY: fb.max[1],
      maxZ: fb.max[2],
    };
  }

  if (opts.playFeatureArrow && opts.playFeatureArrow.kind !== 'view') {
    const pfArrow = opts.playFeatureArrow;
    const probeSpan = Math.max(18, pfArrow.spanLdu || 28);
    const probeBox = {
      min: [pfArrow.anchor[0] - probeSpan, pfArrow.anchor[1] - probeSpan, pfArrow.anchor[2] - probeSpan] as [number, number, number],
      max: [pfArrow.anchor[0] + probeSpan, pfArrow.anchor[1] + probeSpan, pfArrow.anchor[2] + probeSpan] as [number, number, number],
      center: [pfArrow.anchor[0], pfArrow.anchor[1], pfArrow.anchor[2]] as [number, number, number],
    };
    const neighborRgbs = collectArrowNeighborRgbs(probeBox, arrowColorNeighbors, {
      cameraAzDeg: typeof opts.cameraAz === 'number' ? opts.cameraAz : null,
      cameraElDeg: typeof opts.cameraEl === 'number' ? opts.cameraEl : null,
      margin: 14,
    });
    const baseHex = opts.arrowColor || DEFAULT_ARROW_COLOR;
    const primaryRgb = neighborRgbs[0] || ([128, 128, 128] as const);
    const resolvedHex = resolveContrastArrowColor(
      baseHex,
      primaryRgb,
      neighborRgbs.slice(1),
      opts.arrowFallbackColor,
    );
    const rgb = hexToRgb255(resolvedHex, 0);
    const pfSpec = buildPlayFeatureArrowSpec(pfArrow, viewRadius, [rgb[0], rgb[1], rgb[2]]);
    if (pfSpec) placementArrowSpecs.push(pfSpec);
  }

  const linePos = new Float32Array(lnPos.slice()); lnPos.release();
  const lineCol = new Uint8Array(lnCol.slice()); lnCol.release();
  const hlLinePos = new Float32Array(hlLnPos.slice()); hlLnPos.release();
  const hlLineCol = new Uint8Array(hlLnCol.slice()); hlLnCol.release();
  const condPos = new Float32Array(cPos.slice()); cPos.release();
  const condOther = new Float32Array(cOther.slice()); cOther.release();
  const condC1 = new Float32Array(cC1.slice()); cC1.release();
  const condC2 = new Float32Array(cC2.slice()); cC2.release();
  const condCol = new Uint8Array(cCol.slice()); cCol.release();
  const hlCondPos = new Float32Array(hlCPos.slice()); hlCPos.release();
  const hlCondOther = new Float32Array(hlCOther.slice()); hlCOther.release();
  const hlCondC1 = new Float32Array(hlCC1.slice()); hlCC1.release();
  const hlCondC2 = new Float32Array(hlCC2.slice()); hlCC2.release();
  const hlCondCol = new Uint8Array(hlCCol.slice()); hlCCol.release();

  return {
    triPos, triNorm, triCol,
    opaqueCount: opPLen / 3,
    transCount: trPLen / 3,
    lineCount: linePos.length / 3,
    hlLineCount: hlLinePos.length / 3,
    condCount: condPos.length / 3,
    hlCondCount: hlCondPos.length / 3,
    texDraws,
    placementArrowSpecs,
    arrowOccluders: placementArrowSpecs.length > 0 ? arrowOccluders : undefined,
    linePos,
    lineCol,
    hlLinePos,
    hlLineCol,
    condPos,
    condOther,
    condC1,
    condC2,
    condCol,
    hlCondPos,
    hlCondOther,
    hlCondC1,
    hlCondC2,
    hlCondCol,
    center: targetCenter,
    radius: viewRadius,
    fullRadius: clipFullRadius,
    isZoomedIn,
    partBoxes: focusPartBoxes ?? partBoxes,
    liftedPartBoxes: focusPartBoxes ? [] : liftedPartBoxes,
    newPartBoxes: focusPartBoxes ?? newPartBoxes,
    targetHalfW,
    targetHalfH,
    locator,
    pliObstacle: opts.pliObstacle || null,
    bounds: focusBounds ?? (isFinite(minX) ? { minX, minY, minZ, maxX, maxY, maxZ } : { minX: -20, minY: 0, minZ: -10, maxX: 20, maxY: 100, maxZ: 10 }),
  };
}

