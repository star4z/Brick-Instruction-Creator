/** Shared Build Complete fireworks artwork (live DOM, PDF canvas, interactive 3D viewer). */
export const FIREWORK_BURSTS = [
  { cx: 14, cy: 20, r: 9.5, rays: 12, color: '#f59e0b', sub: '#ef4444' },
  { cx: 86, cy: 19, r: 10.5, rays: 14, color: '#1a73e8', sub: '#38bdf8' },
  { cx: 12, cy: 76, r: 8.5, rays: 10, color: '#10b981', sub: '#fbbf24' },
  { cx: 88, cy: 74, r: 9.0, rays: 12, color: '#ec4899', sub: '#f59e0b' },
  { cx: 26, cy: 11, r: 5.5, rays: 8,  color: '#ef4444', sub: '#facc15' },
  { cx: 75, cy: 84, r: 6.0, rays: 8,  color: '#38bdf8', sub: '#8b5cf6' },
];

export function buildFireworksSvg() {
  const els: any[] = [];
  for (const b of FIREWORK_BURSTS) {
    for (let i = 0; i < b.rays; i++) {
      const a = (i / b.rays) * Math.PI * 2;
      const isLong = i % 2 === 0;
      const r0 = b.r * 0.28;
      const r1 = b.r * (isLong ? 1.0 : 0.68);
      const x0 = (b.cx + Math.cos(a) * r0).toFixed(2);
      const y0 = (b.cy + Math.sin(a) * r0).toFixed(2);
      const x1 = (b.cx + Math.cos(a) * r1).toFixed(2);
      const y1 = (b.cy + Math.sin(a) * r1).toFixed(2);
      const col = isLong ? b.color : b.sub;
      els.push(`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${col}" stroke-width="${isLong ? 0.65 : 0.45}" stroke-linecap="round" opacity="0.88"/>`);
      if (isLong) {
        const dx = (b.cx + Math.cos(a) * (r1 + 1.35)).toFixed(2);
        const dy = (b.cy + Math.sin(a) * (r1 + 1.35)).toFixed(2);
        els.push(`<circle cx="${dx}" cy="${dy}" r="0.52" fill="${b.sub}" opacity="0.9"/>`);
      }
    }
    els.push(`<circle cx="${b.cx}" cy="${b.cy}" r="0.9" fill="${b.color}" opacity="0.85"/>`);
  }
  return `<svg class="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${els.join('')}</svg>`;
}

