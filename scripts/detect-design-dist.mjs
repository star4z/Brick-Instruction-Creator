#!/usr/bin/env node
/**
 * Design gate for the BUILT app (run `npm run build` first).
 *
 * 1. Static scan of dist/index.html (tiny-text, undersized-ui-text, low-contrast, broken-image, ...).
 *    `cramped-padding` is excluded here: the static pass cannot resolve compiled Tailwind utilities
 *    (e.g. `px-5 py-4`) and reports false positives on every padded container.
 * 2. Rendered (Puppeteer) scan of the preview server at desktop and mobile viewports, where real
 *    computed padding is measured, so cramped-padding IS enforced on everything visible there.
 *
 * Exits non-zero when any primary (non-advisory) finding remains.
 */
import { spawn, spawnSync } from 'node:child_process';

const PORT = 4174;
let failed = false;

function detect(args) {
  const r = spawnSync('npx', ['impeccable', 'detect', '--no-advisory', '--json', ...args], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  try {
    return JSON.parse(r.stdout || '[]');
  } catch {
    console.error(r.stderr || r.stdout);
    failed = true;
    return [];
  }
}

function report(label, findings) {
  if (!findings.length) return console.log(`✓ ${label}: clean`);
  failed = true;
  console.error(`✗ ${label}: ${findings.length} finding(s)`);
  for (const f of findings) console.error(`  [${f.antipattern}] ${f.snippet}`);
}

report('static dist/index.html', detect(['dist/index.html']).filter((f) => f.antipattern !== 'cramped-padding'));

const server = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
try {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`http://127.0.0.1:${PORT}/`)).ok) break; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  for (const vp of ['1280x800', '390x844']) {
    report(`rendered ${vp}`, detect(['--viewport', vp, `http://127.0.0.1:${PORT}/`]));
  }
} finally {
  server.kill();
}
process.exit(failed ? 1 : 0);
