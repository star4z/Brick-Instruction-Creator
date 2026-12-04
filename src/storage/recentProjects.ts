import { openDB, type IDBPDatabase } from 'idb';
import { PROJECT_FILE_FORMAT, PROJECT_FILE_STUDIO_VERSION } from './fileFormats';

const DB_NAME = 'brick-instruction-creator-recent-projects-v1';
const META_STORE = 'meta';
const PAYLOAD_STORE = 'payloads';

export const MAX_RECENT_PROJECTS = 6;

export interface RecentProjectInfo {
  id: string;
  title: string;
  updatedAt: number;
  fileName?: string;
}

export interface LoadedRecentProject {
  meta: RecentProjectInfo;
  project: Record<string, unknown>;
}

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> | null {
  if (typeof indexedDB === 'undefined') return null;
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(META_STORE)) db.createObjectStore(META_STORE);
        if (!db.objectStoreNames.contains(PAYLOAD_STORE)) db.createObjectStore(PAYLOAD_STORE);
      },
      terminated() {
        dbPromise = null;
      },
    }).catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

export function createProjectId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `proj_${Date.now().toString(36)}_${rand}`;
}

export function normalizeProjectTitle(title?: unknown, fallbackFileName?: unknown): string {
  const cleanTitle = typeof title === 'string' ? title.trim() : '';
  if (cleanTitle) return cleanTitle;
  const rawFile = typeof fallbackFileName === 'string' ? fallbackFileName.trim() : '';
  if (rawFile) {
    const stripped = rawFile.replace(/\.(biw|io|ldr|mpd)$/i, '').trim();
    if (stripped) return stripped;
  }
  return 'Untitled Manual';
}

export function isRecentProjectPayloadValid(data: unknown): data is Record<string, unknown> {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const obj = data as Record<string, unknown>;
  return (
    obj.format === PROJECT_FILE_FORMAT &&
    obj.version === PROJECT_FILE_STUDIO_VERSION &&
    Array.isArray(obj.chapters)
  );
}

/** Newest first, de-duplicated by id, capped. Pure helper for testing. */
export function trimRecentProjects<T extends { id: string; updatedAt: number }>(
  entries: ReadonlyArray<T>,
  max = MAX_RECENT_PROJECTS,
): T[] {
  const seen = new Set<string>();
  return [...entries]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .filter((e) => (seen.has(e.id) ? false : (seen.add(e.id), true)))
    .slice(0, max);
}

/**
 * Resolves a stable project ID when importing a model or `.biw` project:
 * - Preserves an explicit `projectId` stored inside a `.biw` file.
 * - Reuses an existing recent project's ID when re-importing the same untouched source file & title,
 *   avoiding duplicate identical rows while keeping renamed variants separate.
 * - Generates a fresh ID otherwise.
 */
export function resolveProjectIdForImport(args: {
  existing: ReadonlyArray<RecentProjectInfo>;
  explicitProjectId?: unknown;
  title?: unknown;
  fileName?: unknown;
}): string {
  const explicit = typeof args.explicitProjectId === 'string' ? args.explicitProjectId.trim() : '';
  if (explicit) return explicit;

  const normFile = typeof args.fileName === 'string' ? args.fileName.trim().toLowerCase() : '';
  const normTitle = normalizeProjectTitle(args.title, args.fileName).toLowerCase();
  if (normFile) {
    const matched = args.existing.find(
      (entry) =>
        (entry.fileName || '').trim().toLowerCase() === normFile &&
        entry.title.trim().toLowerCase() === normTitle,
    );
    if (matched) return matched.id;
  }
  return createProjectId();
}

export async function saveRecentProject(
  project: Record<string, unknown>,
  opts: { id?: string; title?: string; fileName?: string; updatedAt?: number } = {},
): Promise<RecentProjectInfo | null> {
  if (!isRecentProjectPayloadValid(project)) return null;
  const sessionMeta =
    project._sessionMeta && typeof project._sessionMeta === 'object'
      ? (project._sessionMeta as Record<string, unknown>)
      : null;
  const rawId =
    opts.id ??
    (typeof project.projectId === 'string' ? project.projectId : '') ??
    (typeof sessionMeta?.projectId === 'string' ? sessionMeta.projectId : '');
  const id = String(rawId || '').trim();
  if (!id) return null;

  const fileNameRaw = opts.fileName ?? (typeof sessionMeta?.fileName === 'string' ? sessionMeta.fileName : '');
  const fileName = String(fileNameRaw || '').trim();
  const entry: RecentProjectInfo = {
    id,
    title: normalizeProjectTitle(opts.title ?? project.title, fileName),
    updatedAt: typeof opts.updatedAt === 'number' && Number.isFinite(opts.updatedAt) ? opts.updatedAt : Date.now(),
    ...(fileName ? { fileName } : {}),
  };

  const db = getDb();
  if (!db) return entry;
  try {
    const h = await db;
    const tx = h.transaction([META_STORE, PAYLOAD_STORE], 'readwrite');
    const metaStore = tx.objectStore(META_STORE);
    const payloadStore = tx.objectStore(PAYLOAD_STORE);
    await metaStore.put(entry, id);
    await payloadStore.put(project, id);

    const allMeta = (await metaStore.getAll()) as RecentProjectInfo[];
    const keep = new Set(trimRecentProjects(allMeta).map((e) => e.id));
    for (const item of allMeta) {
      if (!keep.has(item.id)) {
        await metaStore.delete(item.id);
        await payloadStore.delete(item.id);
      }
    }
    await tx.done;
    return entry;
  } catch {
    // Ignore quota/private-mode IndexedDB failures
    return null;
  }
}

export async function listRecentProjects(): Promise<RecentProjectInfo[]> {
  const db = getDb();
  if (!db) return [];
  try {
    const h = await db;
    const all = (await h.getAll(META_STORE)) as RecentProjectInfo[];
    return trimRecentProjects(
      all.filter((item): item is RecentProjectInfo => Boolean(item && typeof item.id === 'string' && typeof item.title === 'string')),
    );
  } catch {
    return [];
  }
}

export async function loadRecentProject(id: string): Promise<LoadedRecentProject | null> {
  const cleanId = String(id || '').trim();
  if (!cleanId) return null;
  const db = getDb();
  if (!db) return null;
  try {
    const h = await db;
    const tx = h.transaction([META_STORE, PAYLOAD_STORE], 'readonly');
    const [meta, project] = await Promise.all([
      tx.objectStore(META_STORE).get(cleanId) as Promise<RecentProjectInfo | undefined>,
      tx.objectStore(PAYLOAD_STORE).get(cleanId) as Promise<unknown>,
    ]);
    await tx.done;
    if (!isRecentProjectPayloadValid(project)) return null;
    const resolvedMeta: RecentProjectInfo = meta && typeof meta.id === 'string'
      ? meta
      : {
          id: cleanId,
          title: normalizeProjectTitle(project.title),
          updatedAt: Date.now(),
        };
    return { meta: resolvedMeta, project };
  } catch {
    return null;
  }
}

export async function removeRecentProject(id: string): Promise<void> {
  const cleanId = String(id || '').trim();
  if (!cleanId) return;
  const db = getDb();
  if (!db) return;
  try {
    const h = await db;
    const tx = h.transaction([META_STORE, PAYLOAD_STORE], 'readwrite');
    await Promise.all([
      tx.objectStore(META_STORE).delete(cleanId),
      tx.objectStore(PAYLOAD_STORE).delete(cleanId),
    ]);
    await tx.done;
  } catch {
    // ignore
  }
}

export async function clearRecentProjects(): Promise<void> {
  const db = getDb();
  if (!db) return;
  try {
    const h = await db;
    const tx = h.transaction([META_STORE, PAYLOAD_STORE], 'readwrite');
    await Promise.all([
      tx.objectStore(META_STORE).clear(),
      tx.objectStore(PAYLOAD_STORE).clear(),
    ]);
    await tx.done;
  } catch {
    // ignore
  }
}
