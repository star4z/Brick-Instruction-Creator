/**
 * LDraw (.mpd) & BrickLink Studio (.io) Exporter.
 *
 * Serializes the calculated instruction manual (chapters, steps, submodels,
 * repeated subassembly instances, and embedded custom `.dat` definitions) back
 * into standards-compliant LDraw MPD text and BrickLink Studio `.io` archives
 * with `0 STEP` directives and `0 FILE` submodel hierarchy.
 *
 * Coordinate convention:
 *   Import (`parseImportedModel` in studioRuntime.ts) maps LDraw Y-down ->
 *   canonical Y-up via S = diag(1, -1, -1):
 *     pos_canon = [wx, -wy, -wz]
 *     rot_canon = S * rot_ldraw * S
 *   Since S = S^-1 = S^T, the exact inverse back to LDraw Y-down is identical.
 */

import JSZip from 'jszip';

export interface ExportablePart {
  id?: string;
  p: string;
  c: number;
  x: number;
  y: number;
  z: number;
  m: ReadonlyArray<number>;
  children?: ReadonlyArray<ExportablePart>;
}

export interface ExportableAttachedSubmodel {
  id?: string;
  subChapterId?: string;
  name?: string;
  repeatCount?: number;
  totalRepeatCount?: number;
  canonicalParts?: ReadonlyArray<ExportablePart>;
}

export interface ExportableStep {
  id: string;
  num?: number;
  absNum?: number;
  parts: ReadonlyArray<ExportablePart>;
  attachedSubmodel?: ExportableAttachedSubmodel;
  isMinifigPoseStep?: boolean;
  isMinifigBuildStep?: boolean;
  placedInMain?: boolean;
  isStandaloneFigure?: boolean;
}

export interface ExportableChapter {
  id: string;
  name?: string;
  kind?: string;
  repeatCount?: number;
  steps: ReadonlyArray<ExportableStep>;
}

export interface ExportableManualModel {
  title?: string;
  chapters: ReadonlyArray<ExportableChapter>;
}

export interface LDrawExportOptions {
  /** Include BrickLink Studio `0 IsSubModel True` tags on submodel `0 FILE` blocks (for `.io` `model2.ldr`). */
  studioSubmodelTags?: boolean;
  /** Optional embedded custom `.dat` definitions keyed by normalized part id. */
  embeddedDatRaw?: ReadonlyMap<string, string> | Readonly<Record<string, string>>;
  /** Author metadata line in LDraw headers. */
  author?: string;
}

type Mat3 = [number, number, number, number, number, number, number, number, number];
type Vec3 = [number, number, number];

const IDENTITY_MAT3: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const POSITION_MATCH_TOL_LDU = 0.75;

function sanitizeSlug(raw: string | undefined, fallback: string): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-z0-9_-]+/gi, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || fallback;
}

export function buildLDrawMpdFilename(title: string | undefined): string {
  return `${sanitizeSlug(title, 'manual')}.mpd`;
}

export function buildStudioIoFilename(title: string | undefined): string {
  return `${sanitizeSlug(title, 'manual')}.io`;
}

function formatLDrawNum(n: number): string {
  if (!Number.isFinite(n)) return '0';
  if (Math.abs(n) < 1e-6) return '0';
  const rounded = Math.round(n);
  if (Math.abs(n - rounded) < 1e-6) return String(rounded);
  return String(Number(n.toFixed(6)));
}

function normalizePartKey(partId: string): string {
  return String(partId || '')
    .trim()
    .replace(/^parts[\\/]/i, '')
    .replace(/\.dat$/i, '')
    .toLowerCase();
}

function formatPartRef(partId: string): string {
  const trimmed = String(partId || '')
    .trim()
    .replace(/^parts[\\/]/i, '');
  if (!trimmed) return '3001.dat';
  if (/\.(dat|ldr|mpd)$/i.test(trimmed)) return trimmed;
  return `${trimmed}.dat`;
}

function safeMat3(m: ReadonlyArray<number> | undefined): Mat3 {
  if (!m || m.length < 9) return IDENTITY_MAT3;
  return [m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8]];
}

/** Inverse of `diag(1, -1, -1)` transform used by `parseImportedModel`. */
function toLDrawPosition(x: number, y: number, z: number): Vec3 {
  return [x, -y, -z];
}

function toLDrawMatrix(m: Mat3): Mat3 {
  return [
    m[0], -m[1], -m[2],
    -m[3], m[4], m[5],
    -m[6], m[7], m[8],
  ];
}

function mulMat3(a: Mat3, b: Mat3): Mat3 {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
    a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
    a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
    a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
    a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
    a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
    a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ];
}

function transposeMat3(m: Mat3): Mat3 {
  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
}

function detMat3(m: Mat3): number {
  return (
    m[0] * (m[4] * m[8] - m[5] * m[7]) -
    m[1] * (m[3] * m[8] - m[5] * m[6]) +
    m[2] * (m[3] * m[7] - m[4] * m[6])
  );
}

function mulMat3Vec3(m: Mat3, v: Vec3): Vec3 {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}

function flattenLeafParts(parts: ReadonlyArray<ExportablePart>): ExportablePart[] {
  const out: ExportablePart[] = [];
  for (const part of parts) {
    if (Array.isArray(part.children) && part.children.length > 0) {
      out.push(...flattenLeafParts(part.children));
    } else {
      out.push(part);
    }
  }
  return out;
}

function formatType1Line(colorId: number, pos: Vec3, mat: Mat3, ref: string): string {
  const c = Number.isFinite(colorId) ? Math.round(colorId) : 16;
  return [
    '1',
    String(c),
    formatLDrawNum(pos[0]),
    formatLDrawNum(pos[1]),
    formatLDrawNum(pos[2]),
    formatLDrawNum(mat[0]),
    formatLDrawNum(mat[1]),
    formatLDrawNum(mat[2]),
    formatLDrawNum(mat[3]),
    formatLDrawNum(mat[4]),
    formatLDrawNum(mat[5]),
    formatLDrawNum(mat[6]),
    formatLDrawNum(mat[7]),
    formatLDrawNum(mat[8]),
    ref,
  ].join(' ');
}

function formatPartLine(part: ExportablePart, referencedPartKeys: Set<string>): string {
  const ref = formatPartRef(part.p);
  referencedPartKeys.add(normalizePartKey(ref));
  const pos = toLDrawPosition(part.x, part.y, part.z);
  const mat = toLDrawMatrix(safeMat3(part.m));
  return formatType1Line(part.c, pos, mat, ref);
}

interface MatchedInstance {
  translation: Vec3;
  rotation: Mat3;
  worldIndices: number[];
}

/**
 * Finds all rigid-body (proper rotation + translation) instances of `canonLeaves`
 * inside `worldLeaves`. Returns matched transforms and the indices of any unmatched
 * world leaves.
 */
function matchRigidSubmodelInstances(
  canonLeaves: ReadonlyArray<ExportablePart>,
  worldLeaves: ReadonlyArray<ExportablePart>,
): { instances: MatchedInstance[]; unmatchedIndices: number[] } {
  if (canonLeaves.length === 0 || worldLeaves.length < canonLeaves.length) {
    return {
      instances: [],
      unmatchedIndices: worldLeaves.map((_, i) => i),
    };
  }

  const usedWorld = new Set<number>();
  const instances: MatchedInstance[] = [];

  const anchor = canonLeaves[0];
  const anchorKey = normalizePartKey(anchor.p);
  const anchorPos: Vec3 = [anchor.x, anchor.y, anchor.z];
  const anchorRotT = transposeMat3(safeMat3(anchor.m));

  const tryMatchFromWorldIdx = (wIdx: number): MatchedInstance | null => {
    const w0 = worldLeaves[wIdx];
    if (normalizePartKey(w0.p) !== anchorKey || Math.round(w0.c) !== Math.round(anchor.c)) {
      return null;
    }
    const R = mulMat3(safeMat3(w0.m), anchorRotT);
    if (detMat3(R) < 0.5) return null; // Reject reflections; only proper rigid motions

    const rAnchor = mulMat3Vec3(R, anchorPos);
    const t: Vec3 = [w0.x - rAnchor[0], w0.y - rAnchor[1], w0.z - rAnchor[2]];

    const matched: number[] = [];
    const localUsed = new Set<number>();

    for (let ci = 0; ci < canonLeaves.length; ci++) {
      const cp = canonLeaves[ci];
      const cpKey = normalizePartKey(cp.p);
      const cpColor = Math.round(cp.c);
      const rc = mulMat3Vec3(R, [cp.x, cp.y, cp.z]);
      const expected: Vec3 = [rc[0] + t[0], rc[1] + t[1], rc[2] + t[2]];

      let bestIdx = -1;
      let bestDistSq = POSITION_MATCH_TOL_LDU * POSITION_MATCH_TOL_LDU;

      for (let wi = 0; wi < worldLeaves.length; wi++) {
        if (usedWorld.has(wi) || localUsed.has(wi)) continue;
        const wp = worldLeaves[wi];
        if (Math.round(wp.c) !== cpColor || normalizePartKey(wp.p) !== cpKey) continue;
        const dx = wp.x - expected[0];
        const dy = wp.y - expected[1];
        const dz = wp.z - expected[2];
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq <= bestDistSq) {
          bestDistSq = dSq;
          bestIdx = wi;
        }
      }

      if (bestIdx === -1) return null;
      localUsed.add(bestIdx);
      matched.push(bestIdx);
    }

    return { translation: t, rotation: R, worldIndices: matched };
  };

  for (let wi = 0; wi < worldLeaves.length; wi++) {
    if (usedWorld.has(wi)) continue;
    const match = tryMatchFromWorldIdx(wi);
    if (match) {
      for (const idx of match.worldIndices) usedWorld.add(idx);
      instances.push(match);
    }
  }

  const unmatchedIndices: number[] = [];
  for (let wi = 0; wi < worldLeaves.length; wi++) {
    if (!usedWorld.has(wi)) unmatchedIndices.push(wi);
  }

  return { instances, unmatchedIndices };
}

interface SubfileBlock {
  fileName: string;
  title: string;
  lines: string[];
}

function getEmbeddedDatLookup(
  embeddedDatRaw: LDrawExportOptions['embeddedDatRaw'],
): Map<string, string> {
  const map = new Map<string, string>();
  if (!embeddedDatRaw) return map;
  if (embeddedDatRaw instanceof Map) {
    for (const [k, v] of embeddedDatRaw.entries()) {
      if (typeof v === 'string' && v.trim()) map.set(normalizePartKey(k), v);
    }
  } else {
    for (const [k, v] of Object.entries(embeddedDatRaw)) {
      if (typeof v === 'string' && v.trim()) map.set(normalizePartKey(k), v);
    }
  }
  return map;
}

function collectTransitiveEmbeddedDats(
  initialKeys: ReadonlySet<string>,
  embeddedMap: ReadonlyMap<string, string>,
): Array<{ key: string; content: string }> {
  const visited = new Set<string>();
  const queue = Array.from(initialKeys);
  const result: Array<{ key: string; content: string }> = [];

  while (queue.length > 0) {
    const key = queue.shift()!;
    if (visited.has(key)) continue;
    visited.add(key);
    const raw = embeddedMap.get(key);
    if (!raw) continue;
    result.push({ key, content: raw });
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('1 ')) continue;
      const tokens = trimmed.split(/\s+/);
      if (tokens.length >= 15) {
        const subRef = normalizePartKey(tokens.slice(14).join(' '));
        if (subRef && !visited.has(subRef) && embeddedMap.has(subRef)) {
          queue.push(subRef);
        }
      }
    }
  }

  return result;
}

/**
 * Generates an LDraw Multi-Part Document (`.mpd`) string from a calculated
 * Brick Instruction Works manual, preserving all calculated `0 STEP` markers
 * and `0 FILE` submodel chapters / repeated subassembly instances.
 */
export function buildLDrawMpd(
  model: ExportableManualModel,
  options: LDrawExportOptions = {},
): string {
  const author = options.author || 'Brick Instruction Works';
  const studioSubmodelTags = Boolean(options.studioSubmodelTags);
  const title = (model.title || 'Untitled Model').trim();
  const rootFileName = `${sanitizeSlug(title, 'model')}.ldr`;

  const submodelChapters = new Map<string, ExportableChapter>();
  for (const ch of model.chapters || []) {
    if (ch.kind === 'submodel') {
      submodelChapters.set(ch.id, ch);
    }
  }

  const usedFileNames = new Set<string>([rootFileName.toLowerCase()]);
  const allocateSubfileName = (baseName: string, fallback: string): string => {
    const slug = sanitizeSlug(baseName, fallback);
    let candidate = `${slug}.ldr`;
    let suffix = 2;
    while (usedFileNames.has(candidate.toLowerCase())) {
      candidate = `${slug}_${suffix++}.ldr`;
    }
    usedFileNames.add(candidate.toLowerCase());
    return candidate;
  };

  const referencedPartKeys = new Set<string>();
  const emittedSubfiles = new Map<string, SubfileBlock>();
  const subChapterFileName = new Map<string, string>();
  const subChapterCanonLeaves = new Map<string, ExportablePart[]>();

  const getSubChapterCanonLeaves = (subCh: ExportableChapter): ExportablePart[] => {
    let cached = subChapterCanonLeaves.get(subCh.id);
    if (!cached) {
      cached = [];
      for (const st of subCh.steps || []) {
        cached.push(...flattenLeafParts(st.parts || []));
      }
      subChapterCanonLeaves.set(subCh.id, cached);
    }
    return cached;
  };

  const buildStepLines = (
    step: ExportableStep,
    emittedPartIds: Set<string> | null,
  ): string[] => {
    const rawParts = step.parts || [];
    const filteredTopParts = emittedPartIds
      ? rawParts.filter((p) => {
          if (!p.id) return true;
          if (emittedPartIds.has(p.id)) return false;
          return true;
        })
      : rawParts;

    const worldLeaves = flattenLeafParts(filteredTopParts);
    if (worldLeaves.length === 0) return [];

    if (emittedPartIds) {
      for (const p of filteredTopParts) {
        if (p.id) emittedPartIds.add(p.id);
      }
    }

    const lines: string[] = [];
    const attached = step.attachedSubmodel;
    const subKey = attached?.subChapterId || attached?.id;
    const subCh = subKey ? submodelChapters.get(subKey) : undefined;

    if (attached && subCh) {
      const canonLeaves = getSubChapterCanonLeaves(subCh);
      const { instances, unmatchedIndices } = matchRigidSubmodelInstances(canonLeaves, worldLeaves);

      if (instances.length > 0) {
        const subFile = ensureSubmodelChapterEmitted(subCh);
        for (const inst of instances) {
          const lPos = toLDrawPosition(inst.translation[0], inst.translation[1], inst.translation[2]);
          const lMat = toLDrawMatrix(inst.rotation);
          lines.push(formatType1Line(16, lPos, lMat, subFile));
        }
      }

      if (unmatchedIndices.length > 0) {
        const unmatchedLeaves = unmatchedIndices.map((idx) => worldLeaves[idx]);
        if (instances.length === 0) {
          // Preserve submodel grouping even if rigid transform didn't match (e.g. mirrored copy)
          const instName = attached.name || subCh.name || subCh.id;
          const instFile = allocateSubfileName(instName, 'submodel');
          const instLines = unmatchedLeaves.map((leaf) => formatPartLine(leaf, referencedPartKeys));
          emittedSubfiles.set(instFile, {
            fileName: instFile,
            title: instName,
            lines: instLines,
          });
          lines.push(formatType1Line(16, [0, 0, 0], IDENTITY_MAT3, instFile));
        } else {
          for (const leaf of unmatchedLeaves) {
            lines.push(formatPartLine(leaf, referencedPartKeys));
          }
        }
      }
      return lines;
    }

    for (const leaf of worldLeaves) {
      lines.push(formatPartLine(leaf, referencedPartKeys));
    }
    return lines;
  };

  const ensureSubmodelChapterEmitted = (subCh: ExportableChapter): string => {
    const existing = subChapterFileName.get(subCh.id);
    if (existing) return existing;

    const fileName = allocateSubfileName(subCh.name || subCh.id, 'submodel');
    subChapterFileName.set(subCh.id, fileName);

    const stepBlocks: string[][] = [];
    for (const st of subCh.steps || []) {
      const stLines = buildStepLines(st, null);
      if (stLines.length > 0) stepBlocks.push(stLines);
    }

    const bodyLines: string[] = [];
    stepBlocks.forEach((blk, idx) => {
      if (idx > 0) bodyLines.push('0 STEP');
      bodyLines.push(...blk);
    });

    emittedSubfiles.set(fileName, {
      fileName,
      title: subCh.name || subCh.id,
      lines: bodyLines,
    });
    return fileName;
  };

  const rootStepBlocks: string[][] = [];
  const emittedRootPartIds = new Set<string>();

  for (const ch of model.chapters || []) {
    if (ch.kind === 'submodel') continue;

    // Standalone minifigure chapter (not placed into the main build): emit as its own submodel
    const isStandaloneMinifigChapter =
      ch.kind === 'minifigure' &&
      (ch.steps || []).some((st) => !st.isMinifigPoseStep && !st.placedInMain);

    if (isStandaloneMinifigChapter) {
      const figStepBlocks: string[][] = [];
      for (const st of ch.steps || []) {
        if (st.isMinifigPoseStep || (st.isMinifigBuildStep && st.placedInMain)) continue;
        const stLines = buildStepLines(st, emittedRootPartIds);
        if (stLines.length > 0) figStepBlocks.push(stLines);
      }
      if (figStepBlocks.length > 0) {
        const figTitle = ch.name || 'Minifigure';
        const figFile = allocateSubfileName(figTitle, 'minifigure');
        const figLines: string[] = [];
        figStepBlocks.forEach((blk, idx) => {
          if (idx > 0) figLines.push('0 STEP');
          figLines.push(...blk);
        });
        emittedSubfiles.set(figFile, {
          fileName: figFile,
          title: figTitle,
          lines: figLines,
        });
        rootStepBlocks.push([formatType1Line(16, [0, 0, 0], IDENTITY_MAT3, figFile)]);
      }
      continue;
    }

    for (const st of ch.steps || []) {
      if (st.isMinifigPoseStep || (st.isMinifigBuildStep && st.placedInMain)) continue;
      const stLines = buildStepLines(st, emittedRootPartIds);
      if (stLines.length > 0) rootStepBlocks.push(stLines);
    }
  }

  const output: string[] = [];
  output.push(`0 FILE ${rootFileName}`);
  output.push(`0 ${title}`);
  output.push(`0 Name: ${rootFileName}`);
  output.push(`0 Author: ${author}`);
  output.push('0 !LDRAW_ORG Unofficial_Model');

  rootStepBlocks.forEach((blk, idx) => {
    if (idx > 0) output.push('0 STEP');
    output.push(...blk);
  });
  output.push('0 NOFILE');

  for (const sub of emittedSubfiles.values()) {
    output.push('');
    output.push(`0 FILE ${sub.fileName}`);
    output.push(`0 ${sub.title}`);
    output.push(`0 Name: ${sub.fileName}`);
    output.push(`0 Author: ${author}`);
    if (studioSubmodelTags) {
      output.push('0 IsSubModel True');
    }
    output.push(...sub.lines);
    output.push('0 NOFILE');
  }

  const embeddedMap = getEmbeddedDatLookup(options.embeddedDatRaw);
  if (embeddedMap.size > 0) {
    const embeddedEntries = collectTransitiveEmbeddedDats(referencedPartKeys, embeddedMap);
    for (const entry of embeddedEntries) {
      const datName = formatPartRef(entry.key);
      const rawTrimmed = entry.content.trim();
      output.push('');
      if (!/^0\s+FILE\s+/i.test(rawTrimmed)) {
        output.push(`0 FILE ${datName}`);
      }
      output.push(rawTrimmed);
      if (!/\b0\s+NOFILE\s*$/i.test(rawTrimmed)) {
        output.push('0 NOFILE');
      }
    }
  }

  return `${output.join('\n')}\n`;
}

/**
 * Generates a BrickLink Studio (`.io`) ZIP archive containing `model.ldr`
 * (standard LDraw MPD) and `model2.ldr` (Studio submodel-tagged MPD with
 * `0 IsSubModel True` headers) reflecting the calculated steps and submodels.
 */
export async function buildStudioIoArchive(
  model: ExportableManualModel,
  options: Omit<LDrawExportOptions, 'studioSubmodelTags'> = {},
): Promise<Uint8Array> {
  const m1 = buildLDrawMpd(model, { ...options, studioSubmodelTags: false });
  const m2 = buildLDrawMpd(model, { ...options, studioSubmodelTags: true });

  const zip = new JSZip();
  zip.file('model.ldr', m1);
  zip.file('model2.ldr', m2);

  return zip.generateAsync({
    type: 'uint8array',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
}
