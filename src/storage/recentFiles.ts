import { openDB, type IDBPDatabase } from 'idb';

const DB_NAME = 'brick-instruction-creator-recent-v1';
const STORE_NAME = 'recent';
export const MAX_RECENT_FILES = 6;
/** Skip very large files so the recent list can't exhaust browser storage. */
export const MAX_RECENT_FILE_BYTES = 40 * 1024 * 1024;

export interface RecentFileEntry {
  name: string;
  openedAt: number;
  size: number;
  blob: Blob;
}

export type RecentFileInfo = Omit<RecentFileEntry, 'blob'>;

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> | null {
  if (typeof indexedDB === 'undefined') return null;
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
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

/** Newest first, de-duplicated by name, capped. Pure helper for testing. */
export function trimRecentList<T extends { name: string; openedAt: number }>(
  entries: T[],
  max = MAX_RECENT_FILES,
): T[] {
  const seen = new Set<string>();
  return [...entries]
    .sort((a, b) => b.openedAt - a.openedAt)
    .filter((e) => (seen.has(e.name) ? false : (seen.add(e.name), true)))
    .slice(0, max);
}

export async function addRecentFile(file: File): Promise<void> {
  if (!file || file.size > MAX_RECENT_FILE_BYTES) return;
  const db = getDb();
  if (!db) return;
  try {
    const h = await db;
    const entry: RecentFileEntry = { name: file.name, openedAt: Date.now(), size: file.size, blob: file };
    await h.put(STORE_NAME, entry, file.name);
    const all = (await h.getAll(STORE_NAME)) as RecentFileEntry[];
    const keep = new Set(trimRecentList(all).map((e) => e.name));
    for (const e of all) if (!keep.has(e.name)) await h.delete(STORE_NAME, e.name);
  } catch {
    // Ignore quota/private-mode failures
  }
}

export async function listRecentFiles(): Promise<RecentFileInfo[]> {
  const db = getDb();
  if (!db) return [];
  try {
    const h = await db;
    const all = (await h.getAll(STORE_NAME)) as RecentFileEntry[];
    return trimRecentList(all).map(({ name, openedAt, size }) => ({ name, openedAt, size }));
  } catch {
    return [];
  }
}

export async function loadRecentFile(name: string): Promise<File | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const h = await db;
    const e = (await h.get(STORE_NAME, name)) as RecentFileEntry | undefined;
    return e ? new File([e.blob], e.name) : null;
  } catch {
    return null;
  }
}

export async function removeRecentFile(name: string): Promise<void> {
  const db = getDb();
  if (!db) return;
  try {
    await (await db).delete(STORE_NAME, name);
  } catch {
    // ignore
  }
}

export async function clearRecentFiles(): Promise<void> {
  const db = getDb();
  if (!db) return;
  try {
    await (await db).clear(STORE_NAME);
  } catch {
    // ignore
  }
}
