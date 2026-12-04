import { describe, expect, it } from 'vitest';
import {
  createProjectId,
  isRecentProjectPayloadValid,
  normalizeProjectTitle,
  resolveProjectIdForImport,
  trimRecentProjects,
} from '../recentProjects';
import { PROJECT_FILE_FORMAT, PROJECT_FILE_STUDIO_VERSION } from '../fileFormats';

describe('recentProjects helpers', () => {
  it('sorts newest first, dedupes by id, and caps', () => {
    const out = trimRecentProjects(
      [
        { id: 'a', updatedAt: 1 },
        { id: 'b', updatedAt: 3 },
        { id: 'a', updatedAt: 5 },
        { id: 'c', updatedAt: 2 },
      ],
      2,
    );
    expect(out.map((e) => e.id)).toEqual(['a', 'b']);
  });

  it('normalizes project titles and strips model/project extensions from fallback filenames', () => {
    expect(normalizeProjectTitle('  Muni Metro LRV4  ', 'Muni.io')).toBe('Muni Metro LRV4');
    expect(normalizeProjectTitle('', 'Noe Valley Toilet 4.io')).toBe('Noe Valley Toilet 4');
    expect(normalizeProjectTitle('', 'castle_tower.ldr')).toBe('castle_tower');
    expect(normalizeProjectTitle('', 'My_Manual.biw')).toBe('My_Manual');
    expect(normalizeProjectTitle('', '')).toBe('Untitled Manual');
  });

  it('resolves project IDs cleanly across explicit .biw IDs, re-imports, and renamed variants', () => {
    const existing = [
      { id: 'proj_train', title: 'Muni Metro', fileName: 'Muni Metro.io', updatedAt: 100 },
      { id: 'proj_custom', title: 'Custom Train v1', fileName: 'Train.io', updatedAt: 200 },
    ];

    expect(
      resolveProjectIdForImport({
        existing,
        explicitProjectId: 'proj_from_biw',
        title: 'Muni Metro',
        fileName: 'Muni Metro.io',
      }),
    ).toBe('proj_from_biw');

    // Re-importing the same untouched source model & title reuses the existing project ID
    expect(
      resolveProjectIdForImport({
        existing,
        title: 'muni metro',
        fileName: 'muni metro.io',
      }),
    ).toBe('proj_train');

    // Re-importing a source file whose previous project was renamed creates a distinct project ID
    const freshId = resolveProjectIdForImport({
      existing,
      title: 'Train',
      fileName: 'Train.io',
    });
    expect(freshId).not.toBe('proj_custom');
    expect(freshId.startsWith('proj_')).toBe(true);
  });

  it('validates Studio v4 .biw project payloads and rejects invalid data', () => {
    expect(
      isRecentProjectPayloadValid({
        format: PROJECT_FILE_FORMAT,
        version: PROJECT_FILE_STUDIO_VERSION,
        chapters: [],
      }),
    ).toBe(true);
    expect(isRecentProjectPayloadValid(null)).toBe(false);
    expect(isRecentProjectPayloadValid({ format: 'wrong', version: 4, chapters: [] })).toBe(false);
    expect(isRecentProjectPayloadValid({ format: PROJECT_FILE_FORMAT, version: 1, chapters: [] })).toBe(false);
    expect(isRecentProjectPayloadValid({ format: PROJECT_FILE_FORMAT, version: PROJECT_FILE_STUDIO_VERSION })).toBe(false);
    expect(createProjectId().startsWith('proj_')).toBe(true);
  });
});
