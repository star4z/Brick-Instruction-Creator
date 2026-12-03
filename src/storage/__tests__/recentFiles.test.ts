import { describe, expect, it } from 'vitest';
import { trimRecentList } from '../recentFiles';

describe('trimRecentList', () => {
  it('sorts newest first, dedupes by name, and caps', () => {
    const out = trimRecentList(
      [
        { name: 'a', openedAt: 1 },
        { name: 'b', openedAt: 3 },
        { name: 'a', openedAt: 5 },
        { name: 'c', openedAt: 2 },
      ],
      2,
    );
    expect(out.map((e) => e.name)).toEqual(['a', 'b']);
  });
});
