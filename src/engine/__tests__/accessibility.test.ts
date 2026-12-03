import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const [rs, gs, bs] = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(hexToRgb(fgHex));
  const l2 = relativeLuminance(hexToRgb(bgHex));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function extractCssVar(block: string, varName: string): string {
  const m = block.match(new RegExp(`${varName}\\s*:\\s*(#[0-9a-fA-F]{3,6})`));
  if (!m) throw new Error(`Missing CSS var ${varName}`);
  return m[1];
}

describe('Accessibility invariants (WCAG 2.2 AA)', () => {
  const rootDir = resolve(__dirname, '../../..');
  const indexHtml = readFileSync(resolve(rootDir, 'index.html'), 'utf8');
  const indexCss = readFileSync(resolve(rootDir, 'src/index.css'), 'utf8');
  const exporterSrc = readFileSync(resolve(rootDir, 'src/export/interactiveHtmlExporter.ts'), 'utf8');

  it('meets WCAG AA contrast ratios for all light and dark mode semantic tokens', () => {
    const lightBlock = indexCss.match(/:root\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
    const darkBlock = indexCss.match(/:root\[data-appearance="dark"\]\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';

    const checkTheme = (block: string) => {
      const card = extractCssVar(block, '--card');
      const sunken = extractCssVar(block, '--surface-sunken');
      const bg = extractCssVar(block, '--background');
      const fg = extractCssVar(block, '--foreground');
      const muted = extractCssVar(block, '--muted-foreground');
      const primary = extractCssVar(block, '--primary');
      const primaryFg = extractCssVar(block, '--primary-foreground');
      const primaryInk = extractCssVar(block, '--primary-ink');
      const focusRing = extractCssVar(block, '--focus-ring');
      const accentWarm = extractCssVar(block, '--accent-warm');
      const info = extractCssVar(block, '--info');
      const success = extractCssVar(block, '--success');
      const warning = extractCssVar(block, '--warning');
      const danger = extractCssVar(block, '--danger');

      expect(contrastRatio(fg, card)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(muted, card)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(muted, sunken)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(primaryFg, primary)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(primaryInk, card)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(primaryInk, sunken)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(accentWarm, card)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(info, card)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(success, card)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(warning, card)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(danger, card)).toBeGreaterThanOrEqual(4.5);
      // Focus ring non-text contrast >= 3:1 (WCAG 1.4.11)
      expect(contrastRatio(focusRing, card)).toBeGreaterThanOrEqual(3.0);
      expect(contrastRatio(focusRing, bg)).toBeGreaterThanOrEqual(3.0);
    };

    checkTheme(lightBlock);
    checkTheme(darkBlock);
  });

  it('includes skip link, live regions, landmarks, and clean SVG/button semantics in index.html', () => {
    expect(indexHtml).toContain('id="skipToMainLink"');
    expect(indexHtml).toContain('id="a11yLivePolite"');
    expect(indexHtml).toContain('id="a11yLiveAssertive"');
    expect(indexHtml).toContain('<header id="menuHeaderBar"');
    expect(indexHtml).toContain('<main id="stageViewport"');
    expect(indexHtml).toContain('<nav aria-label="Page navigation"');

    // No decorative SVGs without aria-hidden or role="img"
    const missingSvgAria: string[] = [];
    for (const m of indexHtml.matchAll(/<svg\b([^>]*)>/g)) {
      if (!/aria-hidden=|role="img"|aria-label=/.test(m[1])) {
        missingSvgAria.push(m[0].slice(0, 80));
      }
    }
    expect(missingSvgAria).toEqual([]);

    // No dark-mode illegible text-[var(--primary)] in studio chrome
    expect(indexHtml).not.toContain('text-[var(--primary)]');
    const menuAndOverviewSrc = readFileSync(resolve(rootDir, 'src/runtime/menuAndOverview.ts'), 'utf8');
    expect(menuAndOverviewSrc).not.toContain('text-[var(--primary)]');

    // No buttons nested inside any individual <label>...</label>
    const nestedButtons: string[] = [];
    for (const m of indexHtml.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/g)) {
      if (/<button\b/.test(m[1])) nestedButtons.push(m[0].slice(0, 120));
    }
    expect(nestedButtons).toEqual([]);
  });

  it('includes forced-colors, reduced-motion, and slider thumb focus styles in src/index.css', () => {
    expect(indexCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(indexCss).toContain('@media (forced-colors: active)');
    expect(indexCss).toContain('.dual-range-input:focus-visible::-webkit-slider-thumb');
    expect(indexCss).toContain('.skip-link:focus-visible');
  });

  it('includes full accessibility parity in Interactive 3D HTML export', () => {
    expect(exporterSrc).toContain('class="skip-link"');
    expect(exporterSrc).toContain('<main id="mainStage"');
    expect(exporterSrc).toContain('id="srStatus"');
    expect(exporterSrc).toContain('aria-current="page"');
    expect(exporterSrc).toContain('@media (prefers-reduced-motion: reduce)');
    expect(exporterSrc).toContain('@media (forced-colors: active)');
    expect(exporterSrc).toContain(':focus-visible');
  });
});
