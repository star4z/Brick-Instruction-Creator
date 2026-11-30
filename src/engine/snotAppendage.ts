/**
 * General Exterior SNOT-Mounted Appendage Detection & Deferred Build Ordering.
 *
 * Official LEGO manuals build the upright structural core (chassis, floor,
 * interior, and walls) before hanging cantilevered SNOT-mounted assemblies
 * (front nose/windshield fascias, side panels, grilles, bumpers, or wing pods)
 * onto exposed side studs.
 *
 * Without appendage-aware deferral, sideways pieces that hang downward from
 * floor-level SNOT bricks (such as 11211, 87087, 4733, or brackets) have a low
 * `box.min[1]` and immediately enter the build frontier right after their host
 * SNOT brick is placed—before the surrounding walls, interior, or upper SNOT
 * anchors behind the appendage even exist.
 *
 * This module identifies minority exterior SNOT-mounted appendages purely from
 * 3D orientation, vertical-stacking connectivity, and `belowMap` support DAGs:
 *   1. Partition eligible parts into a Primary Upright Core (connected via
 *      upright vertical stacking) vs. cantilevered SNOT-rooted appendages
 *      (sideways parts, upright brackets/parts cantilevered horizontally off
 *      SNOT hosts, and any upright parts supported solely by them).
 *   2. Exclude structural bridges between separate core components and exclude
 *      any appendage that would form the majority of a sideways-built model.
 *   3. Compute cycle-free prerequisite upright anchors (excluding any core
 *      part that transitively depends on the appendage via `belowMap`, such as
 *      a roof overhang resting on top of a SNOT front window).
 *   4. Defer the appendage's `layerY` above `max(clusterMaxY, maxAnchorMaxY)`
 *      with a gentle internal vertical gradient so the entire appendage waits
 *      for the surrounding walls & anchors, then builds cleanly together.
 */

import type { WorldBox } from './minifigPose';

export interface SnotAppendagePartInput {
  index: number;
  partId?: string;
  partName?: string;
  shape?: string;
  role: string;
  /** 9-element row-major 3x3 rotation matrix (local -> world). */
  m: readonly number[];
  box: WorldBox;
  isCladding?: boolean;
  hasChildren?: boolean;
}

export interface SnotAppendageCluster {
  /** Indices of all parts belonging to this exterior SNOT-mounted appendage. */
  partIndices: number[];
  /** Non-dependent upright core anchor indices adjacent to this appendage. */
  prereqAnchorIndices: number[];
  /** Effective deferred base layerY for the appendage. */
  deferBaseY: number;
  /** Highest world Y of the appendage itself. */
  clusterMaxY: number;
}

export interface SnotAppendagePlan {
  clusters: SnotAppendageCluster[];
  /** Map from part index -> effective deferred layerY (only for parts in deferred SNOT appendages). */
  deferredLayerY: Map<number, number>;
  /** Map from part index -> prerequisite upright anchor indices that must be placed first. */
  prereqAnchorsByPart: Map<number, readonly number[]>;
  /**
   * Prerequisite pairs `[overheadCapIdx, appendagePartIdx]` for core parts (such as
   * roof overhangs) that sit strictly on top of a SNOT appendage, ensuring the roof
   * never closes over the appendage before it is built.
   */
  overheadCapPrereqPairs: Array<[number, number]>;
  /**
   * Returns true when `idx` belongs to a SNOT appendage whose non-dependent
   * upright anchor(s) are still unplaced in `remaining`.
   */
  isWaitingForAnchors: (
    idx: number,
    placed: ReadonlySet<number>,
    remaining: ReadonlySet<number>,
  ) => boolean;
}

const SNOT_HOST_ID_RE =
  /^(?:bl_)?(?:4070|87087|11211|4733|47905|22885|99206|99207|99780|99781|44728|36840|36841|32952|26604|18677|30414|30042|2436|73825|79389|79757|41682|6541)[a-z]?$/i;

const ARTICULATED_NAME_RE =
  /\b(?:hinge|clip|bar|handle|hook|grab|magnet|coupler|buffer|ball|socket|hose|antenna|lever|turntable)\b/i;

function isSidewaysMatrix(m: readonly number[] | undefined): boolean {
  if (!m || m.length < 5) return false;
  return Math.abs(m[4]) < 0.5;
}

function isExcludedRole(role: string): boolean {
  return (
    role === 'wheel' ||
    role === 'axle' ||
    role === 'pin' ||
    role === 'figure' ||
    role === 'wheel_holder'
  );
}

function isSnotHostOrBracket(p: SnotAppendagePartInput): boolean {
  const shape = p.shape || '';
  if (shape === 'snot1' || shape === 'snot4' || shape === 'bracket' || shape === 'bracket_inv') {
    return true;
  }
  const id = (p.partId || '').toLowerCase().replace(/\.dat$/i, '').trim();
  if (SNOT_HOST_ID_RE.test(id)) return true;
  const name = (p.partName || '').toLowerCase();
  return /\b(?:snot|bracket)\b/.test(name) || /studs?\s+on\s+\d+\s+side/.test(name);
}

function isArticulatedPart(p: SnotAppendagePartInput): boolean {
  const shape = p.shape || '';
  if (shape === 'clip_h' || shape === 'clip_v' || shape === 'bar' || shape === 'axle') return true;
  return ARTICULATED_NAME_RE.test(p.partName || '');
}

function hasVerticalStackingOverlap(a: WorldBox, b: WorldBox): boolean {
  const ovX = Math.min(a.max[0], b.max[0]) - Math.max(a.min[0], b.min[0]);
  const ovZ = Math.min(a.max[2], b.max[2]) - Math.max(a.min[2], b.min[2]);
  return ovX >= 3.0 && ovZ >= 3.0;
}

/**
 * Returns the dominant horizontal back-face axis (`0` for X, `2` for Z) and
 * outward normal sign (`+1` or `-1`) of a sideways part's hollow underside
 * (local `-Y` in Y-up world space, where anti-studs / stud tubes sit).
 */
function getSidewaysBackFaceNormal(
  m: readonly number[] | undefined,
): { axis: 0 | 2; dir: 1 | -1 } | null {
  if (!m || m.length < 9) return null;
  const bx = -m[1];
  const bz = -m[7];
  if (Math.abs(bx) >= 0.7 && Math.abs(bx) >= Math.abs(bz)) {
    return { axis: 0, dir: bx > 0 ? 1 : -1 };
  }
  if (Math.abs(bz) >= 0.7 && Math.abs(bz) > Math.abs(bx)) {
    return { axis: 2, dir: bz > 0 ? 1 : -1 };
  }
  return null;
}

/**
 * Returns true when an upright core part `uBox` sits flush directly behind a
 * sideways part `cBox`'s hollow underside/back face (e.g., an ordinary wall
 * brick without side studs sitting directly behind the overhanging portion of
 * a sideways tile or plate).
 */
function isFlushBackingCorePart(
  cBox: WorldBox,
  backAxis: 0 | 2,
  backDir: 1 | -1,
  uBox: WorldBox,
): boolean {
  const otherAxis = backAxis === 0 ? 2 : 0;
  if (backDir > 0) {
    if (uBox.center[backAxis] <= cBox.center[backAxis]) return false;
    if (Math.abs(uBox.min[backAxis] - cBox.max[backAxis]) > 2.5) return false;
  } else {
    if (uBox.center[backAxis] >= cBox.center[backAxis]) return false;
    if (Math.abs(cBox.min[backAxis] - uBox.max[backAxis]) > 2.5) return false;
  }
  const ovOther =
    Math.min(cBox.max[otherAxis], uBox.max[otherAxis]) -
    Math.max(cBox.min[otherAxis], uBox.min[otherAxis]);
  if (ovOther < 6.0) return false;
  const ovY =
    Math.min(cBox.max[1], uBox.max[1]) - Math.max(cBox.min[1], uBox.min[1]);
  return ovY >= 6.0;
}

function emptyPlan(): SnotAppendagePlan {
  return {
    clusters: [],
    deferredLayerY: new Map<number, number>(),
    prereqAnchorsByPart: new Map<number, readonly number[]>(),
    overheadCapPrereqPairs: [],
    isWaitingForAnchors: () => false,
  };
}

/**
 * Analyzes a build scope (section, bag, or submodel) to detect minority exterior
 * SNOT-mounted appendages and compute cycle-free deferral heights and anchor guards.
 */
export function analyzeSnotAppendages(
  partsByIndex: ReadonlyMap<number, SnotAppendagePartInput> | readonly SnotAppendagePartInput[],
  adj: readonly (readonly number[])[],
  belowMap: readonly (readonly number[])[],
  activeIndices?: readonly number[],
): SnotAppendagePlan {
  const getPart = (idx: number): SnotAppendagePartInput | undefined =>
    Array.isArray(partsByIndex) ? partsByIndex[idx] : (partsByIndex as ReadonlyMap<number, SnotAppendagePartInput>).get(idx);

  const idxList: number[] = activeIndices
    ? Array.from(activeIndices)
    : Array.isArray(partsByIndex)
      ? partsByIndex.map((_, i) => i)
      : Array.from((partsByIndex as ReadonlyMap<number, SnotAppendagePartInput>).keys());

  const activeSet = new Set<number>(idxList);
  const eligible: number[] = [];
  const sidewaysSet = new Set<number>();
  const uprightEligible: number[] = [];

  for (const idx of idxList) {
    const p = getPart(idx);
    if (!p || p.hasChildren || isExcludedRole(p.role)) continue;
    eligible.push(idx);
    if (isSidewaysMatrix(p.m)) {
      sidewaysSet.add(idx);
    } else {
      uprightEligible.push(idx);
    }
  }

  // Require a dominant upright core (never defer a predominantly sideways-built model)
  if (eligible.length < 5 || uprightEligible.length < 4) return emptyPlan();
  if (uprightEligible.length < sidewaysSet.size) return emptyPlan();

  const eligibleSet = new Set<number>(eligible);

  // 1. Propagate SNOT-supported status upward: any upright part whose direct
  //    geometric lower support lies ENTIRELY inside `snotSupported` (with no
  //    non-SNOT lower/horizontal support) is physically supported by the SNOT
  //    assembly even if its lower SNOT mount hangs below its anchor (and thus
  //    isn't in `belowMap`) or its top edge meets an upright roof overhang.
  const snotSupported = new Set<number>(sidewaysSet);
  let changed = true;
  while (changed) {
    changed = false;
    for (const idx of uprightEligible) {
      if (snotSupported.has(idx)) continue;
      const p = getPart(idx)!;
      const lowerNbs: number[] = [];
      let hasExternalLowerOrSideSupport = false;
      for (const nb of adj[idx] ?? []) {
        if (!eligibleSet.has(nb)) continue;
        const nbBox = getPart(nb)!.box;
        const isDirectlyBelow =
          hasVerticalStackingOverlap(nbBox, p.box) &&
          nbBox.max[1] <= p.box.min[1] + 4.5 &&
          nbBox.center[1] < p.box.center[1] - 1.0;
        if (isDirectlyBelow) {
          lowerNbs.push(nb);
        } else if (!snotSupported.has(nb) && nbBox.min[1] < p.box.max[1] - 4.0 && nbBox.center[1] <= p.box.center[1] + 4.0) {
          hasExternalLowerOrSideSupport = true;
        }
      }
      if (lowerNbs.length === 0 || hasExternalLowerOrSideSupport) continue;
      if (lowerNbs.every((u) => snotSupported.has(u))) {
        snotSupported.add(idx);
        changed = true;
      }
    }
  }

  // 2. Find Primary Upright Core components using vertical-stacking edges among
  //    non-SNOT-supported upright parts. Parts attached ONLY horizontally via
  //    SNOT side studs or brackets naturally separate from the upright core.
  const coreCandidates = uprightEligible.filter((i) => !snotSupported.has(i));
  if (coreCandidates.length < 4) return emptyPlan();
  const coreCandSet = new Set<number>(coreCandidates);

  const visitedCore = new Set<number>();
  const coreComps: number[][] = [];
  for (const start of coreCandidates) {
    if (visitedCore.has(start)) continue;
    const comp: number[] = [];
    const queue: number[] = [start];
    visitedCore.add(start);
    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      comp.push(cur);
      const curBox = getPart(cur)!.box;
      for (const nb of adj[cur] ?? []) {
        if (!coreCandSet.has(nb) || visitedCore.has(nb)) continue;
        const nbBox = getPart(nb)!.box;
        if (!hasVerticalStackingOverlap(curBox, nbBox)) continue;
        visitedCore.add(nb);
        queue.push(nb);
      }
    }
    coreComps.push(comp);
  }

  if (coreComps.length === 0) return emptyPlan();
  coreComps.sort((a, b) => b.length - a.length);
  const largestCoreSize = coreComps[0].length;
  if (largestCoreSize < 4) return emptyPlan();

  const minMajorCoreSize = Math.max(4, Math.ceil(largestCoreSize * 0.25));
  const coreSet = new Set<number>();
  const coreCompIdByPart = new Map<number, number>();
  coreComps.forEach((comp, compId) => {
    if (compId === 0 || comp.length >= minMajorCoreSize) {
      for (const idx of comp) {
        coreSet.add(idx);
        coreCompIdByPart.set(idx, compId);
      }
    }
  });

  // Build reverse belowMap (u -> list of parts i where u in belowMap[i]) within activeSet
  // so we can find transitive vertical dependents of any candidate cluster in O(V+E).
  const aboveMap = new Map<number, number[]>();
  for (const i of idxList) {
    for (const u of belowMap[i] ?? []) {
      if (!activeSet.has(u)) continue;
      let list = aboveMap.get(u);
      if (!list) {
        list = [];
        aboveMap.set(u, list);
      }
      list.push(i);
    }
  }

  // 3. Find connected components of `nonCore` in the full adjacency graph `adj`.
  const nonCore = eligible.filter((i) => !coreSet.has(i));
  if (nonCore.length === 0) return emptyPlan();
  const nonCoreSet = new Set<number>(nonCore);

  const visitedNonCore = new Set<number>();
  const clusters: SnotAppendageCluster[] = [];
  const deferredLayerY = new Map<number, number>();
  const prereqAnchorsByPart = new Map<number, readonly number[]>();
  const overheadCapPrereqPairs: Array<[number, number]> = [];

  const maxAppendageSize = Math.floor(eligible.length * 0.45);
  const coreArray = Array.from(coreSet);

  for (const start of nonCore) {
    if (visitedNonCore.has(start)) continue;
    const comp: number[] = [];
    const queue: number[] = [start];
    visitedNonCore.add(start);
    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      comp.push(cur);
      for (const nb of adj[cur] ?? []) {
        if (!nonCoreSet.has(nb) || visitedNonCore.has(nb)) continue;
        visitedNonCore.add(nb);
        queue.push(nb);
      }
    }

    if (comp.length === 0 || comp.length > maxAppendageSize || comp.length >= coreSet.size) {
      continue;
    }

    const compSet = new Set<number>(comp);
    const hasSidewaysPart = comp.some((i) => sidewaysSet.has(i));

    // Find all upright core neighbors touching this component
    const coreNeighbors = new Set<number>();
    const touchedCoreCompIds = new Set<number>();
    let hasSnotHostBoundary = false;

    for (const c of comp) {
      const cp = getPart(c)!;
      for (const nb of adj[c] ?? []) {
        if (!coreSet.has(nb)) continue;
        coreNeighbors.add(nb);
        const cid = coreCompIdByPart.get(nb);
        if (cid !== undefined) touchedCoreCompIds.add(cid);
        const nbp = getPart(nb)!;
        if (
          !isArticulatedPart(cp) &&
          !isArticulatedPart(nbp) &&
          (isSnotHostOrBracket(cp) || isSnotHostOrBracket(nbp))
        ) {
          hasSnotHostBoundary = true;
        }
      }
    }

    if (coreNeighbors.size === 0) continue;
    // Never defer a structural bridge connecting two separate major core components
    if (touchedCoreCompIds.size > 1) continue;
    // Must be a genuine SNOT appendage (contains sideways part(s) OR cantilevered off a SNOT/bracket host)
    if (!hasSidewaysPart && !hasSnotHostBoundary) continue;

    // Exclude any core neighbor that transitively depends on `comp` via `belowMap`
    // (e.g. a roof overhang resting on top of a front SNOT window) to guarantee zero cycles.
    const dependents = new Set<number>();
    const depQueue: number[] = [...comp];
    let depHead = 0;
    while (depHead < depQueue.length) {
      const cur = depQueue[depHead++];
      for (const upper of aboveMap.get(cur) ?? []) {
        if (compSet.has(upper) || dependents.has(upper)) continue;
        dependents.add(upper);
        depQueue.push(upper);
      }
    }

    const isOverheadCap = (a: number): boolean => {
      const ab = getPart(a)!.box;
      let touchesStrictlyAbove = false;
      for (const c of comp) {
        if (!(adj[c] ?? []).includes(a)) continue;
        const cb = getPart(c)!.box;
        if (
          hasVerticalStackingOverlap(cb, ab) &&
          ab.min[1] >= cb.max[1] - 4.5 &&
          ab.center[1] > cb.center[1] + 1.0
        ) {
          touchesStrictlyAbove = true;
        } else {
          return false;
        }
      }
      return touchesStrictlyAbove;
    };

    const overheadCaps: number[] = [];
    const prereqAnchors: number[] = [];
    const prereqAnchorSet = new Set<number>();
    for (const a of coreNeighbors) {
      if (dependents.has(a)) continue;
      if (isOverheadCap(a)) {
        overheadCaps.push(a);
      } else {
        prereqAnchors.push(a);
        prereqAnchorSet.add(a);
      }
    }
    if (prereqAnchors.length === 0) continue;

    // Also wait for any non-dependent upright core part sitting flush directly
    // behind a sideways part's hollow underside/back face (e.g., an ordinary wall
    // brick with no side studs behind the overhanging portion of a sideways tile).
    // Exclude overheadCaps and anything transitively above them via `aboveMap`
    // so adding flush-backing prerequisites is strictly cycle-free.
    const blockedForFlush = new Set<number>(dependents);
    if (overheadCaps.length > 0) {
      const capQueue: number[] = [];
      for (const cap of overheadCaps) {
        if (!blockedForFlush.has(cap)) {
          blockedForFlush.add(cap);
          capQueue.push(cap);
        }
      }
      let capHead = 0;
      while (capHead < capQueue.length) {
        const cur = capQueue[capHead++];
        for (const upper of aboveMap.get(cur) ?? []) {
          if (compSet.has(upper) || blockedForFlush.has(upper)) continue;
          blockedForFlush.add(upper);
          capQueue.push(upper);
        }
      }
    }

    for (const c of comp) {
      if (!sidewaysSet.has(c)) continue;
      const cp = getPart(c)!;
      const backNorm = getSidewaysBackFaceNormal(cp.m);
      if (!backNorm) continue;
      for (const u of coreArray) {
        if (prereqAnchorSet.has(u) || blockedForFlush.has(u)) continue;
        const uCompId = coreCompIdByPart.get(u);
        if (uCompId === undefined || !touchedCoreCompIds.has(uCompId)) continue;
        const ub = getPart(u)!.box;
        if (isFlushBackingCorePart(cp.box, backNorm.axis, backNorm.dir, ub)) {
          prereqAnchors.push(u);
          prereqAnchorSet.add(u);
        }
      }
    }

    for (const cap of overheadCaps) {
      for (const c of comp) {
        if ((adj[c] ?? []).includes(cap)) {
          overheadCapPrereqPairs.push([cap, c]);
        }
      }
    }
    // Also record internal vertical stacking pairs inside `comp` so grounded-prereq
    // checks chain cleanly from hanging SNOT mounts up through SNOT-supported upper parts.
    for (const upper of comp) {
      const ub = getPart(upper)!.box;
      for (const lower of comp) {
        if (lower === upper || !(adj[upper] ?? []).includes(lower)) continue;
        const lb = getPart(lower)!.box;
        if (
          hasVerticalStackingOverlap(lb, ub) &&
          lb.max[1] <= ub.min[1] + 4.5 &&
          lb.center[1] < ub.center[1] - 1.0
        ) {
          overheadCapPrereqPairs.push([upper, lower]);
        }
      }
    }

    let clusterMinY = Infinity;
    let clusterMaxY = -Infinity;
    for (const c of comp) {
      const b = getPart(c)!.box;
      if (b.min[1] < clusterMinY) clusterMinY = b.min[1];
      if (b.max[1] > clusterMaxY) clusterMaxY = b.max[1];
    }
    let maxAnchorMaxY = -Infinity;
    for (const a of prereqAnchors) {
      const b = getPart(a)!.box;
      if (b.max[1] > maxAnchorMaxY) maxAnchorMaxY = b.max[1];
    }

    // Place the appendage above the surrounding walls (which start at <= clusterMaxY - 8)
    // and above its anchors' top height (+4), while staying below any overhead roof cap
    // starting at clusterMaxY so the appendage attaches cleanly before the roof closes over it.
    const deferBaseY = Math.max(clusterMaxY - 4, maxAnchorMaxY + 4);
    const clusterSpanY = Math.max(1, clusterMaxY - clusterMinY);
    const maxInternalSpread = Math.min(12, clusterSpanY * 0.25);

    for (const c of comp) {
      const b = getPart(c)!.box;
      const relY = ((b.min[1] - clusterMinY) / clusterSpanY) * maxInternalSpread;
      deferredLayerY.set(c, deferBaseY + relY);
      prereqAnchorsByPart.set(c, prereqAnchors);
    }

    clusters.push({
      partIndices: comp,
      prereqAnchorIndices: prereqAnchors,
      deferBaseY,
      clusterMaxY,
    });
  }

  const isWaitingForAnchors = (
    idx: number,
    placed: ReadonlySet<number>,
    remaining: ReadonlySet<number>,
  ): boolean => {
    const anchors = prereqAnchorsByPart.get(idx);
    if (!anchors || anchors.length === 0) return false;
    return anchors.some((a) => remaining.has(a) && !placed.has(a));
  };

  return {
    clusters,
    deferredLayerY,
    prereqAnchorsByPart,
    overheadCapPrereqPairs,
    isWaitingForAnchors,
  };
}
