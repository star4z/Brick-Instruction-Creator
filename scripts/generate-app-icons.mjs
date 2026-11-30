#!/usr/bin/env node
/**
 * Generates the web app icon set (PNG favicons, multi-size favicon.ico,
 * Apple Touch Icon, and PWA/maskable icons) from public/logo.svg using
 * headless Chromium so vector rendering matches the live app 1:1.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const LOGO_SVG_PATH = path.join(PUBLIC_DIR, 'logo.svg');

const ARCHIVAL_PAPER = '#fcfcfd';

function extractInnerLogoMarkup(svgSource) {
  const match = svgSource.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  if (!match) {
    throw new Error(`Could not extract inner markup from ${LOGO_SVG_PATH}`);
  }
  return match[1].trim();
}

function buildSvgMarkup({ innerLogo, mode }) {
  if (mode === 'transparent') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%" fill="none">${innerLogo}</svg>`;
  }

  if (mode === 'apple-touch') {
    // Full-bleed opaque archival-paper square; iOS applies its own squircle mask.
    // Logo scaled to 80% centered (6.4px inset in 64x64 viewBox) for clean breathing room.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%" fill="none">
      <rect width="64" height="64" fill="${ARCHIVAL_PAPER}"/>
      <g transform="translate(6.4 6.4) scale(0.8)">${innerLogo}</g>
    </svg>`;
  }

  if (mode === 'maskable') {
    // Full-bleed opaque archival-paper square; logo scaled to 70% centered so all artwork
    // sits comfortably inside the W3C 80% maskable safe circle.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%" fill="none">
      <rect width="64" height="64" fill="${ARCHIVAL_PAPER}"/>
      <g transform="translate(9.6 9.6) scale(0.7)">${innerLogo}</g>
    </svg>`;
  }

  if (mode === 'tile') {
    // Rounded archival-paper tile with a whisper-thin hairline so the icon edge reads on light backgrounds.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%" fill="none">
      <rect x="0.3" y="0.3" width="63.4" height="63.4" rx="14" fill="${ARCHIVAL_PAPER}" stroke="#dfe4ec" stroke-width="0.6"/>
      <g transform="translate(6.4 6.4) scale(0.8)">${innerLogo}</g>
    </svg>`;
  }

  throw new Error(`Unknown icon mode: ${mode}`);
}

/**
 * Packs PNG buffers into a standard multi-resolution ICO binary (PNG-in-ICO format).
 * @param {Array<{ size: number, data: Buffer }>} entries
 * @returns {Buffer}
 */
function buildIco(entries) {
  const headerSize = 6;
  const dirEntrySize = 16;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // Type: 1 = ICO
  header.writeUInt16LE(entries.length, 4);

  let offset = headerSize + dirEntrySize * entries.length;
  const dirBuffers = [];
  for (const { size, data } of entries) {
    const dir = Buffer.alloc(dirEntrySize);
    dir.writeUInt8(size >= 256 ? 0 : size, 0); // Width
    dir.writeUInt8(size >= 256 ? 0 : size, 1); // Height
    dir.writeUInt8(0, 2); // Color palette
    dir.writeUInt8(0, 3); // Reserved
    dir.writeUInt16LE(1, 4); // Color planes
    dir.writeUInt16LE(32, 6); // Bits per pixel
    dir.writeUInt32LE(data.length, 8); // Image data size
    dir.writeUInt32LE(offset, 12); // Image data offset
    dirBuffers.push(dir);
    offset += data.length;
  }

  return Buffer.concat([header, ...dirBuffers, ...entries.map((e) => e.data)]);
}

async function renderPng(page, svgMarkup, size, omitBackground) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<!doctype html>
    <html>
      <head>
        <style>
          html, body { margin: 0; padding: 0; width: ${size}px; height: ${size}px; overflow: hidden; background: transparent; }
          svg { display: block; width: ${size}px; height: ${size}px; }
        </style>
      </head>
      <body>${svgMarkup}</body>
    </html>`,
    { waitUntil: 'load' },
  );
  return page.screenshot({ type: 'png', omitBackground });
}

async function main() {
  const logoSvg = fs.readFileSync(LOGO_SVG_PATH, 'utf8');
  const innerLogo = extractInnerLogoMarkup(logoSvg);

  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ deviceScaleFactor: 1 });
    const page = await context.newPage();

    const transparentSvg = buildSvgMarkup({ innerLogo, mode: 'transparent' });
    const appleTouchSvg = buildSvgMarkup({ innerLogo, mode: 'apple-touch' });
    const tileSvg = buildSvgMarkup({ innerLogo, mode: 'tile' });
    const maskableSvg = buildSvgMarkup({ innerLogo, mode: 'maskable' });

    const png16 = await renderPng(page, transparentSvg, 16, true);
    const png32 = await renderPng(page, transparentSvg, 32, true);
    const png48 = await renderPng(page, transparentSvg, 48, true);
    const apple180 = await renderPng(page, appleTouchSvg, 180, false);
    const icon192 = await renderPng(page, tileSvg, 192, true);
    const icon512 = await renderPng(page, tileSvg, 512, true);
    const maskable512 = await renderPng(page, maskableSvg, 512, false);

    const outputs = [
      ['favicon-16x16.png', png16],
      ['favicon-32x32.png', png32],
      ['favicon.ico', buildIco([
        { size: 16, data: png16 },
        { size: 32, data: png32 },
        { size: 48, data: png48 },
      ])],
      ['apple-touch-icon.png', apple180],
      ['icon-192.png', icon192],
      ['icon-512.png', icon512],
      ['icon-maskable-512.png', maskable512],
    ];

    for (const [filename, data] of outputs) {
      const outPath = path.join(PUBLIC_DIR, filename);
      fs.writeFileSync(outPath, data);
      console.log(`Wrote public/${filename} (${data.length} bytes)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
