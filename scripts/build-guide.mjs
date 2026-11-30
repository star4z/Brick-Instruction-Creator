#!/usr/bin/env node
/**
 * Builds the multi-page Markdown User Guide (docs/guide/) into a self-contained,
 * Neocities- and GitHub-Pages-ready static HTML site at dist/guide/.
 *
 * Features:
 * - Apple / Procreate / BrickLink Studio Docs style sidebar + mobile drawer
 * - Desktop / Mobile platform tabs with automatic platform detection on first visit
 *   and localStorage persistence across all guide pages
 * - Pure relative URLs + dynamic app base URL detection (works at any subpath on
 *   Neocities, GitHub Pages, or localhost)
 * - Zero external runtime dependencies
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const GUIDE_SRC = path.join(ROOT, 'docs', 'guide');
const IMG_SRC = path.join(ROOT, 'docs', 'images', 'guide');
const GUIDE_OUT = path.join(ROOT, 'dist', 'guide');

const LOCALES_DIR = path.join(ROOT, 'src', 'i18n', 'locales');

const GUIDE_LANGUAGES = [
  { code: 'en', nativeName: 'English', dir: 'ltr' },
  { code: 'da', nativeName: 'Dansk', dir: 'ltr' },
  { code: 'de', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', dir: 'ltr' },
  { code: 'it', nativeName: 'Italiano', dir: 'ltr' },
  { code: 'nl', nativeName: 'Nederlands', dir: 'ltr' },
  { code: 'pt', nativeName: 'Português', dir: 'ltr' },
  { code: 'sv', nativeName: 'Svenska', dir: 'ltr' },
  { code: 'nb', nativeName: 'Norsk bokmål', dir: 'ltr' },
  { code: 'fi', nativeName: 'Suomi', dir: 'ltr' },
  { code: 'pl', nativeName: 'Polski', dir: 'ltr' },
  { code: 'cs', nativeName: 'Čeština', dir: 'ltr' },
  { code: 'sk', nativeName: 'Slovenčina', dir: 'ltr' },
  { code: 'hu', nativeName: 'Magyar', dir: 'ltr' },
  { code: 'ro', nativeName: 'Română', dir: 'ltr' },
  { code: 'el', nativeName: 'Ελληνικά', dir: 'ltr' },
  { code: 'tr', nativeName: 'Türkçe', dir: 'ltr' },
  { code: 'ru', nativeName: 'Русский', dir: 'ltr' },
  { code: 'uk', nativeName: 'Українська', dir: 'ltr' },
  { code: 'et', nativeName: 'Eesti', dir: 'ltr' },
  { code: 'lv', nativeName: 'Latviešu', dir: 'ltr' },
  { code: 'lt', nativeName: 'Lietuvių', dir: 'ltr' },
  { code: 'ja', nativeName: '日本語', dir: 'ltr' },
  { code: 'ko', nativeName: '한국어', dir: 'ltr' },
  { code: 'zh-CN', nativeName: '简体中文', dir: 'ltr' },
  { code: 'zh-TW', nativeName: '繁體中文', dir: 'ltr' },
  { code: 'id', nativeName: 'Bahasa Indonesia', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', dir: 'rtl' },
];

function loadLocaleDict(code) {
  if (code === 'en') return null;
  const p = path.join(LOCALES_DIR, `${code}.json`);
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

function tr(dict, text) {
  return (dict && dict[text]) || text;
}

const NAV_SECTIONS = [
  {
    title: 'Getting Started',
    items: [
      { title: 'Welcome & Workspace', slug: 'getting-started/welcome-and-workspace' },
      { title: 'Importing Models', slug: 'getting-started/importing-models' },
      { title: 'Step Generation & Slicing', slug: 'getting-started/step-generation' },
      { title: 'Navigating Pages & Steps', slug: 'getting-started/navigating-pages' },
    ],
  },
  {
    title: 'Editing Your Manual',
    items: [
      { title: 'Step Camera & Framing', slug: 'editing/camera-and-framing' },
      { title: 'Page Breaks & Step Layout', slug: 'editing/page-breaks-and-layout' },
      { title: 'Parts, Offsets & Arrows', slug: 'editing/parts-and-offsets' },
      { title: 'Cover & Build Complete', slug: 'editing/cover-and-complete-pages' },
    ],
  },
  {
    title: 'Styling & Page Layout',
    items: [
      { title: 'Themes & Visual Styles', slug: 'styling-and-layout/themes-and-styles' },
      { title: 'Page Setup & Booklets', slug: 'styling-and-layout/page-setup' },
      { title: 'Parts List (BOM) Setup', slug: 'styling-and-layout/parts-list-bom' },
    ],
  },
  {
    title: 'Library, Projects & Export',
    items: [
      { title: 'Bricks Library', slug: 'library-and-export/bricks-library' },
      { title: 'Exporting & Printing', slug: 'library-and-export/exporting-and-printing' },
      { title: 'Saving & Smart Re-Import', slug: 'library-and-export/saving-and-reimporting' },
    ],
  },
  {
    title: 'Settings & Reference',
    items: [
      { title: 'App Settings', slug: 'reference/app-settings' },
      { title: 'Keyboard Shortcuts', slug: 'reference/keyboard-shortcuts' },
      { title: 'Mobile & Touch Gestures', slug: 'reference/mobile-and-touch' },
      { title: 'Troubleshooting & Issues', slug: 'reference/troubleshooting' },
    ],
  },
];

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

let activeSharedAssetsPrefix = './';

function rewriteLinkTarget(href, isSubpage) {
  if (/^(https?:\/\/|mailto:|#)/i.test(href)) return href;
  const [rawPath, hash] = href.split('#');
  let out = rawPath;
  // Rewrite guide image paths from docs/images/guide/... -> <activeSharedAssetsPrefix>images/...
  out = out.replace(/^(?:\.\.\/)+images\/guide\//, `${activeSharedAssetsPrefix}images/`);
  // Rewrite docs/guide/locales/<lang>/README.md links -> <lang>/index.html
  out = out.replace(/^\.\/locales\/([^/]+)\/README\.md$/, './$1/index.html');
  out = out.replace(/^\.\.\/\.\.\/README\.md$/, '../index.html');
  // Rewrite Markdown links to HTML
  if (out.endsWith('/README.md')) {
    out = out.slice(0, -'README.md'.length) + 'index.html';
  } else if (out === 'README.md') {
    out = 'index.html';
  } else if (out.endsWith('.md')) {
    out = out.slice(0, -3) + '.html';
  }
  return hash ? `${out}#${hash}` : out;
}

function renderInline(text, isSubpage) {
  let s = text;
  // Preserve inline code spans first
  const codeTokens = [];
  s = s.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeTokens.length;
    codeTokens.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  // Preserve dynamic app URL placeholder
  s = s.replace(/\{\{APP_URL\}\}/g, '\u0000APPURL\u0000');

  // Escape HTML except our safe placeholder tokens
  s = escapeHtml(s);

  // Images: ![alt](src)
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
    const resolved = rewriteLinkTarget(src, isSubpage);
    const isMobileImg = /\/mobile\//.test(resolved);
    const cls = isMobileImg ? 'guide-shot guide-shot-mobile' : 'guide-shot';
    return `<figure class="guide-figure"><img src="${resolved}" alt="${alt}" class="${cls}" loading="lazy" /></figure>`;
  });

  // Links: [label](href)
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const resolved = rewriteLinkTarget(href, isSubpage);
    const external = /^https?:\/\//i.test(resolved);
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${resolved}"${attrs}>${label}</a>`;
  });

  // Bold & italic
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // Restore dynamic app URL link
  s = s.replace(
    /\u0000APPURL\u0000/g,
    `<a href="${isSubpage ? '../../' : '../'}" data-app-url-link class="app-url-link"><span data-app-url-text>Brick Instruction Works</span></a>`,
  );

  // Restore inline code
  s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeTokens[Number(i)]);
  return s;
}

function renderMarkdownBlocks(md, isSubpage) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let i = 0;

  const isTableSep = (line) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
  const splitTableRow = (line) =>
    line
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());

  while (i < lines.length) {
    const line = lines[i];

    // Skip empty lines
    if (!line.trim()) {
      i++;
      continue;
    }

    // Fenced code blocks
    const fenceMatch = line.match(/^```(\w*)\s*$/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || '';
      const codeLines = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      html.push(
        `<pre class="guide-pre"><code${lang ? ` class="lang-${escapeHtml(lang)}"` : ''}>${escapeHtml(codeLines.join('\n'))}</code></pre>`,
      );
      continue;
    }

    // Horizontal rule
    if (/^\s*---+\s*$/.test(line)) {
      html.push('<hr />');
      i++;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const raw = headingMatch[2].trim();
      const id = slugifyHeading(raw);
      html.push(`<h${level} id="${id}">${renderInline(raw, isSubpage)}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote / callout
    if (line.startsWith('>')) {
      const qParagraphs = [[]];
      while (i < lines.length && lines[i].startsWith('>')) {
        const text = lines[i].replace(/^>\s?/, '').trim();
        if (text === '') {
          if (qParagraphs[qParagraphs.length - 1].length > 0) qParagraphs.push([]);
        } else {
          qParagraphs[qParagraphs.length - 1].push(text);
        }
        i++;
      }
      const nonEmpty = qParagraphs.filter((p) => p.length > 0);
      if (nonEmpty.length <= 1) {
        const content = nonEmpty[0] ? renderInline(nonEmpty[0].join(' '), isSubpage) : '';
        html.push(`<blockquote class="guide-callout">${content}</blockquote>`);
      } else {
        const inner = nonEmpty.map((p) => `<p>${renderInline(p.join(' '), isSubpage)}</p>`).join('');
        html.push(`<blockquote class="guide-callout">${inner}</blockquote>`);
      }
      continue;
    }

    // Table
    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2; // skip header + separator
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h, isSubpage)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map((r) => `<tr>${r.map((c) => `<td>${renderInline(c, isSubpage)}</td>`).join('')}</tr>`)
        .join('')}</tbody>`;
      html.push(`<div class="guide-table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        let itemText = lines[i].replace(/^\s*[-*]\s+/, '');
        i++;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*[-*]\s+/.test(lines[i])) {
          itemText += ' ' + lines[i].trim();
          i++;
        }
        items.push(`<li>${renderInline(itemText, isSubpage)}</li>`);
      }
      html.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        let itemText = lines[i].replace(/^\s*\d+\.\s+/, '');
        i++;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*\d+\.\s+/.test(lines[i])) {
          itemText += ' ' + lines[i].trim();
          i++;
        }
        items.push(`<li>${renderInline(itemText, isSubpage)}</li>`);
      }
      html.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // Standalone image line
    if (/^!\[[^\]]*\]\([^)]+\)\s*$/.test(line.trim())) {
      html.push(renderInline(line.trim(), isSubpage));
      i++;
      continue;
    }

    // Paragraph
    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|```|---+|>\s?|\s*[-*]\s+|\s*\d+\.\s+)/.test(lines[i])
    ) {
      pLines.push(lines[i].trim());
      i++;
    }
    html.push(`<p>${renderInline(pLines.join(' '), isSubpage)}</p>`);
  }

  return html.join('\n');
}

/**
 * Splits platform tab blocks:
 *   <!-- platform:desktop -->
 *   ...
 *   <!-- platform:mobile -->
 *   ...
 *   <!-- /platform -->
 * into interactive Desktop / Mobile tab panels, while rendering all surrounding
 * Markdown normally.
 */
function renderGuideMarkdown(rawMd, isSubpage) {
  // Strip top breadcrumb line and bottom prev/next line (rendered natively by the HTML shell)
  let md = rawMd.replace(/\r\n/g, '\n');
  md = md.replace(/^\[User Guide\]\([^)]+\)\s*›[^\n]+\n+/, '');
  md = md.replace(/\n---\n+\[←[^\n]+\s*$/, '');

  const parts = [];
  const regex =
    /<!--\s*platform:desktop\s*-->([\s\S]*?)<!--\s*platform:mobile\s*-->([\s\S]*?)<!--\s*\/platform\s*-->/g;
  let lastIndex = 0;
  let tabGroupIdx = 0;
  let match;

  while ((match = regex.exec(md)) !== null) {
    if (match.index > lastIndex) {
      parts.push(renderMarkdownBlocks(md.slice(lastIndex, match.index), isSubpage));
    }
    const desktopMd = match[1].replace(/^\s*####\s+Desktop\s*$/im, '').trim();
    const mobileMd = match[2].replace(/^\s*####\s+Mobile\s*$/im, '').trim();
    const gid = `ptab-${tabGroupIdx++}`;
    parts.push(`
<div class="platform-tabs" data-platform-tabs>
  <div class="platform-tablist" role="tablist" aria-label="Platform view">
    <button type="button" role="tab" class="platform-tab-btn" data-platform-tab="desktop" aria-selected="true" aria-controls="${gid}-desktop">Desktop</button>
    <button type="button" role="tab" class="platform-tab-btn" data-platform-tab="mobile" aria-selected="false" aria-controls="${gid}-mobile">Mobile</button>
  </div>
  <div id="${gid}-desktop" class="platform-panel" role="tabpanel" data-platform-panel="desktop">
    ${renderMarkdownBlocks(desktopMd, isSubpage)}
  </div>
  <div id="${gid}-mobile" class="platform-panel" role="tabpanel" data-platform-panel="mobile" hidden>
    ${renderMarkdownBlocks(mobileMd, isSubpage)}
  </div>
</div>`);
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < md.length) {
    parts.push(renderMarkdownBlocks(md.slice(lastIndex), isSubpage));
  }
  return parts.join('\n');
}

function renderShell({
  title,
  sectionTitle,
  slug,
  bodyHtml,
  prevItem,
  nextItem,
  lang = 'en',
  dir = 'ltr',
  dict = null,
}) {
  const isSubpage = Boolean(slug);
  const isNestedLocale = lang !== 'en';
  const rootPrefix = isSubpage ? '../' : './';
  const sharedAssetsPrefix = isNestedLocale ? (isSubpage ? '../../' : '../') : (isSubpage ? '../' : './');
  const appPrefix = isNestedLocale ? (isSubpage ? '../../../' : '../../') : (isSubpage ? '../../' : '../');

  const navHtml = NAV_SECTIONS.map((sec) => {
    const links = sec.items
      .map((item) => {
        const href = `${rootPrefix}${item.slug}.html`;
        const active = item.slug === slug ? ' aria-current="page" class="nav-link active"' : ' class="nav-link"';
        return `<li><a href="${href}"${active}>${escapeHtml(tr(dict, item.title))}</a></li>`;
      })
      .join('');
    return `<div class="nav-group"><div class="nav-group-title">${escapeHtml(tr(dict, sec.title))}</div><ul>${links}</ul></div>`;
  }).join('');

  const langOptionsHtml = GUIDE_LANGUAGES.map((l) => {
    const targetPath = l.code === 'en'
      ? `${sharedAssetsPrefix}${slug ? `${slug}.html` : 'index.html'}?lang=en`
      : `${sharedAssetsPrefix}${l.code}/${slug ? `${slug}.html` : 'index.html'}`;
    const selected = l.code === lang ? ' selected' : '';
    return `<option value="${escapeHtml(targetPath)}"${selected}>${escapeHtml(l.nativeName)}</option>`;
  }).join('');

  const breadcrumbHtml = isSubpage
    ? `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="${rootPrefix}index.html">${escapeHtml(tr(dict, 'User Guide'))}</a> <span aria-hidden="true">›</span> <span>${escapeHtml(tr(dict, sectionTitle))}</span></nav>`
    : '';

  const pagerHtml =
    prevItem || nextItem
      ? `<nav class="pager" aria-label="Guide pagination">
          ${prevItem ? `<a class="pager-link pager-prev" href="${rootPrefix}${prevItem.slug ? `${prevItem.slug}.html` : 'index.html'}"><span class="pager-dir">← ${escapeHtml(tr(dict, 'Previous'))}</span><span class="pager-title">${escapeHtml(tr(dict, prevItem.title))}</span></a>` : '<span></span>'}
          ${nextItem ? `<a class="pager-link pager-next" href="${rootPrefix}${nextItem.slug}.html"><span class="pager-dir">${escapeHtml(tr(dict, 'Next'))} →</span><span class="pager-title">${escapeHtml(tr(dict, nextItem.title))}</span></a>` : '<span></span>'}
        </nav>`
      : '';

  const autoLangRedirectScript = lang === 'en' && !isSubpage
    ? `
      try {
        if (!params.get('lang')) {
          var rawSettings = localStorage.getItem('bic_app_settings_v1');
          var parsedSettings = rawSettings ? JSON.parse(rawSettings) : null;
          var savedLang = parsedSettings && typeof parsedSettings.language === 'string' ? parsedSettings.language : '';
          var supported = ${JSON.stringify(GUIDE_LANGUAGES.map((l) => l.code))};
          if (savedLang && savedLang !== 'en' && supported.indexOf(savedLang) !== -1) {
            window.location.replace('./' + savedLang + '/index.html');
          }
        }
      } catch (e) {}`
    : '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}" dir="${escapeHtml(dir)}" data-platform="desktop">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(tr(dict, title))} — Brick Instruction Works ${escapeHtml(tr(dict, 'User Guide'))}</title>
  <link rel="stylesheet" href="${sharedAssetsPrefix}guide.css" />
  <script>
    (function () {
      var KEY = 'biw_guide_platform_v1';
      var params = new URLSearchParams(window.location.search);${autoLangRedirectScript}
      var q = params.get('platform');
      var saved = null;
      try { saved = localStorage.getItem(KEY); } catch (e) {}
      var platform = (q === 'desktop' || q === 'mobile')
        ? q
        : (saved === 'desktop' || saved === 'mobile')
          ? saved
          : (window.matchMedia('(max-width: 768px), (pointer: coarse)').matches ? 'mobile' : 'desktop');
      if (q === 'desktop' || q === 'mobile') {
        try { localStorage.setItem(KEY, q); } catch (e) {}
      }
      document.documentElement.setAttribute('data-platform', platform);
    })();
  </script>
</head>
<body data-app-root="${appPrefix}">
  <header class="guide-topbar">
    <div class="topbar-left">
      <button type="button" id="guideMenuBtn" class="icon-btn mobile-only" aria-label="Open guide navigation" aria-expanded="false" aria-controls="guideSidebar">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
      </button>
      <a href="${rootPrefix}index.html" class="brand-link">
        <img src="${appPrefix}logo.svg" alt="" width="22" height="22" class="brand-logo" />
        <span class="brand-title">Brick Instruction Works</span>
        <span class="brand-badge">${escapeHtml(tr(dict, 'User Guide'))}</span>
      </a>
    </div>
    <div class="topbar-right">
      <select id="guideLangSelect" class="lang-select" aria-label="${escapeHtml(tr(dict, 'Language'))}">${langOptionsHtml}</select>
      <div class="platform-switch" role="group" aria-label="Guide platform">
        <button type="button" class="platform-switch-btn" data-platform-set="desktop" aria-pressed="true">${escapeHtml(tr(dict, 'Desktop'))}</button>
        <button type="button" class="platform-switch-btn" data-platform-set="mobile" aria-pressed="false">${escapeHtml(tr(dict, 'Mobile'))}</button>
      </div>
      <a href="${appPrefix}" data-app-url-link class="open-app-btn">${escapeHtml(tr(dict, 'Open App'))}</a>
    </div>
  </header>

  <div id="guideBackdrop" class="guide-backdrop" hidden></div>

  <div class="guide-shell">
    <aside id="guideSidebar" class="guide-sidebar" aria-label="Guide navigation">
      <div class="sidebar-inner">
        <a href="${rootPrefix}index.html" class="nav-home${!isSubpage ? ' active' : ''}"${!isSubpage ? ' aria-current="page"' : ''}>${escapeHtml(tr(dict, 'User Guide'))}</a>
        ${navHtml}
      </div>
    </aside>

    <main class="guide-main">
      <article class="guide-article">
        ${breadcrumbHtml}
        ${bodyHtml}
        ${pagerHtml}
      </article>
      <footer class="guide-footer">
        <span>Brick Instruction Works · <a href="${appPrefix}" data-app-url-link><span data-app-url-text>${escapeHtml(tr(dict, 'Launch App'))}</span></a></span>
      </footer>
    </main>
  </div>

  <script src="${sharedAssetsPrefix}guide.js"></script>
</body>
</html>
`;
}

const GUIDE_CSS = `:root {
  --bg: #f6f5f2;
  --surface: #ffffff;
  --surface-sunken: #eeede8;
  --fg: #17181c;
  --muted: #5a5e69;
  --border: #dfddd6;
  --primary: #7c152e;
  --primary-hover: #631024;
  --primary-soft: rgba(124, 21, 46, 0.09);
  --topbar-h: 56px;
  --sidebar-w: 272px;
  color-scheme: light dark;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #131417;
    --surface: #1b1d22;
    --surface-sunken: #24272e;
    --fg: #f0f1f4;
    --muted: #a1a6b3;
    --border: #2e323c;
    --primary: #d95d79;
    --primary-hover: #e4748d;
    --primary-soft: rgba(217, 93, 121, 0.14);
  }
}

* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: var(--bg); color: var(--fg); font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.65; }
a { color: var(--primary); text-decoration: none; }
a:hover { text-decoration: underline; }

.guide-topbar {
  position: sticky; top: 0; z-index: 40;
  height: var(--topbar-h); padding: 0 14px;
  background: var(--surface); border-bottom: 1px solid var(--border);
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
}
.topbar-left { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1 1 auto; }
.topbar-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.brand-link { display: flex; align-items: center; gap: 8px; color: var(--fg); font-weight: 700; font-size: 14px; text-decoration: none; min-width: 0; }
.brand-link:hover { text-decoration: none; }
.brand-logo { flex-shrink: 0; }
.brand-title { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.brand-badge {
  font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
  padding: 2px 7px; border-radius: 999px; background: var(--primary-soft); color: var(--primary);
  white-space: nowrap; flex-shrink: 0;
}
.icon-btn {
  display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
  width: 36px; height: 36px; border: 1px solid var(--border); border-radius: 8px;
  background: var(--surface); color: var(--fg); cursor: pointer;
}
.mobile-only { display: none; }

.platform-switch {
  display: inline-flex; padding: 3px; border-radius: 999px; flex-shrink: 0;
  background: var(--surface-sunken); border: 1px solid var(--border);
}
.platform-switch-btn {
  border: 0; background: transparent; color: var(--muted); white-space: nowrap;
  font-size: 12px; font-weight: 600; padding: 5px 11px; border-radius: 999px; cursor: pointer;
}
.platform-switch-btn[aria-pressed="true"] {
  background: var(--primary); color: #fff;
}
.open-app-btn {
  padding: 6px 12px; border-radius: 8px; font-size: 12px; font-weight: 600;
  white-space: nowrap; flex-shrink: 0;
  background: var(--primary); color: #fff; white-space: nowrap;
}
.open-app-btn:hover { background: var(--primary-hover); text-decoration: none; }

.guide-shell { display: flex; min-height: calc(100vh - var(--topbar-h)); }
.guide-sidebar {
  width: var(--sidebar-w); flex-shrink: 0;
  background: var(--surface); border-right: 1px solid var(--border);
  position: sticky; top: var(--topbar-h); height: calc(100vh - var(--topbar-h));
  overflow-y: auto;
}
.sidebar-inner { padding: 18px 14px 32px; }
.nav-home {
  display: block; padding: 8px 10px; border-radius: 8px; font-size: 13px; font-weight: 700;
  color: var(--fg); margin-bottom: 14px;
}
.nav-home.active, .nav-link.active { background: var(--primary-soft); color: var(--primary); font-weight: 700; }
.nav-group { margin-bottom: 16px; }
.nav-group-title {
  font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
  color: var(--muted); padding: 0 10px 6px;
}
.nav-group ul { list-style: none; margin: 0; padding: 0; }
.nav-link {
  display: block; padding: 6px 10px; border-radius: 7px; font-size: 13px; color: var(--fg);
}
.nav-link:hover { background: var(--surface-sunken); text-decoration: none; }

.guide-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.guide-article {
  width: 100%; max-width: 880px; margin: 0 auto; padding: 32px 32px 48px; flex: 1;
}
.breadcrumb { font-size: 13px; color: var(--muted); margin-bottom: 10px; }
.guide-article h1 { font-size: 32px; line-height: 1.2; margin: 0 0 16px; letter-spacing: -0.02em; }
.guide-article h2 { font-size: 22px; line-height: 1.3; margin: 32px 0 12px; padding-top: 12px; border-top: 1px solid var(--border); }
.guide-article h3 { font-size: 17px; line-height: 1.35; margin: 22px 0 8px; }
.guide-article p { margin: 0 0 14px; }
.guide-article ul, .guide-article ol { margin: 0 0 16px; padding-left: 22px; }
.guide-article li { margin-bottom: 6px; }
.guide-article hr { border: 0; border-top: 1px solid var(--border); margin: 28px 0; }
.guide-article code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.88em; padding: 2px 5px; border-radius: 5px;
  background: var(--surface-sunken); border: 1px solid var(--border);
}
.guide-pre {
  background: var(--surface-sunken); border: 1px solid var(--border); border-radius: 10px;
  padding: 14px 16px; overflow-x: auto; margin: 0 0 18px;
}
.guide-pre code { border: 0; padding: 0; background: transparent; }

.guide-callout {
  margin: 16px 0 18px; padding: 12px 16px; border-radius: 10px;
  background: var(--primary-soft); border-left: 3px solid var(--primary); color: var(--fg);
}
.guide-callout p { margin: 0 0 10px; }
.guide-callout p:last-child { margin-bottom: 0; }

.guide-figure { margin: 16px 0 22px; text-align: center; }
.guide-shot {
  display: block; max-width: 100%; height: auto; margin: 0 auto;
  border-radius: 12px; border: 1px solid var(--border);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}
.guide-shot-mobile { max-width: 340px; border-radius: 20px; }

.platform-tabs {
  margin: 18px 0 24px; border: 1px solid var(--border); border-radius: 14px;
  background: var(--surface); overflow: hidden;
}
.platform-tablist {
  display: flex; gap: 6px; padding: 8px 12px;
  background: var(--surface-sunken); border-bottom: 1px solid var(--border);
}
.platform-tab-btn {
  border: 0; background: transparent; color: var(--muted);
  font-size: 13px; font-weight: 700; padding: 6px 14px; border-radius: 8px; cursor: pointer;
}
.platform-tab-btn[aria-selected="true"] {
  background: var(--surface); color: var(--primary); box-shadow: 0 1px 3px rgba(0,0,0,0.08);
}
.platform-panel { padding: 18px 20px 6px; }
.platform-panel[hidden] { display: none; }

.guide-table-wrap { overflow-x: auto; margin: 16px 0 20px; }
table { width: 100%; border-collapse: collapse; font-size: 14px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border); }
th { background: var(--surface-sunken); font-weight: 700; }

.pager {
  display: grid; grid-template-columns: 1fr 1fr; gap: 14px;
  margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--border);
}
.pager-link {
  display: flex; flex-direction: column; gap: 3px; padding: 14px 16px;
  border-radius: 10px; border: 1px solid var(--border); background: var(--surface);
  color: var(--fg); text-decoration: none;
}
.pager-link:hover { border-color: var(--primary); text-decoration: none; }
.pager-next { text-align: right; }
.pager-dir { font-size: 12px; color: var(--muted); font-weight: 600; }
.pager-title { font-size: 14px; font-weight: 700; color: var(--primary); }

.guide-footer {
  padding: 20px 32px; border-top: 1px solid var(--border); font-size: 13px; color: var(--muted);
  text-align: center;
}

.guide-backdrop {
  position: fixed; inset: 0; z-index: 45; background: rgba(0, 0, 0, 0.45);
}

@media (max-width: 960px) {
  .mobile-only { display: inline-flex; }
  .guide-sidebar {
    position: fixed; top: var(--topbar-h); left: 0; bottom: 0; z-index: 50;
    transform: translateX(-100%); transition: transform 180ms ease;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  }
  .guide-sidebar.open { transform: translateX(0); }
  .guide-article { padding: 22px 18px 40px; }
  .guide-article h1 { font-size: 26px; }
  .pager { grid-template-columns: 1fr; }
  .pager-next { text-align: left; }
}
@media (max-width: 1080px) {
  .brand-badge { display: none; }
}
@media (max-width: 768px) {
  .brand-title, .platform-switch { display: none; }
  .open-app-btn { padding: 6px 10px; }
  .lang-select { max-width: 132px; }
}
.lang-select {
  height: 32px;
  max-width: 148px;
  padding: 0 8px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--fg);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
}
.lang-select:focus { outline: 2px solid var(--primary); outline-offset: 1px; }
`;

const GUIDE_JS = `(function () {
  var KEY = 'biw_guide_platform_v1';

  function applyPlatform(platform, persist) {
    if (platform !== 'desktop' && platform !== 'mobile') platform = 'desktop';
    document.documentElement.setAttribute('data-platform', platform);
    if (persist) {
      try { localStorage.setItem(KEY, platform); } catch (e) {}
    }
    document.querySelectorAll('[data-platform-set]').forEach(function (btn) {
      var active = btn.getAttribute('data-platform-set') === platform;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('[data-platform-tab]').forEach(function (btn) {
      var active = btn.getAttribute('data-platform-tab') === platform;
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.querySelectorAll('[data-platform-panel]').forEach(function (panel) {
      var active = panel.getAttribute('data-platform-panel') === platform;
      panel.hidden = !active;
    });
  }

  // Resolve and display the live app base URL dynamically (Neocities, GitHub Pages, or localhost)
  var appRel = document.body.getAttribute('data-app-root') || '../';
  var resolvedAppUrl = appRel;
  try {
    resolvedAppUrl = new URL(appRel, window.location.href).href;
  } catch (e) {}
  document.querySelectorAll('[data-app-url-link]').forEach(function (a) {
    a.setAttribute('href', resolvedAppUrl);
  });
  document.querySelectorAll('[data-app-url-text]').forEach(function (el) {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      el.textContent = resolvedAppUrl;
    }
  });

  // Language switcher
  var langSelect = document.getElementById('guideLangSelect');
  if (langSelect) {
    langSelect.addEventListener('change', function () {
      if (langSelect.value) window.location.href = langSelect.value;
    });
  }

  // Initialize platform tabs from <html data-platform> set in <head>
  var initial = document.documentElement.getAttribute('data-platform') || 'desktop';
  applyPlatform(initial, false);

  document.addEventListener('click', function (e) {
    var target = e.target && e.target.closest ? e.target.closest('[data-platform-set], [data-platform-tab]') : null;
    if (!target) return;
    var next = target.getAttribute('data-platform-set') || target.getAttribute('data-platform-tab');
    applyPlatform(next, true);
  });

  // Mobile sidebar drawer toggle
  var menuBtn = document.getElementById('guideMenuBtn');
  var sidebar = document.getElementById('guideSidebar');
  var backdrop = document.getElementById('guideBackdrop');
  function setDrawer(open) {
    if (!sidebar || !backdrop || !menuBtn) return;
    sidebar.classList.toggle('open', open);
    backdrop.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setDrawer(!sidebar.classList.contains('open')); });
  if (backdrop) backdrop.addEventListener('click', function () { setDrawer(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setDrawer(false);
  });
})();
`;

function main() {
  if (!fs.existsSync(GUIDE_SRC)) {
    console.warn('docs/guide/ not found — skipping static guide build.');
    return;
  }

  fs.rmSync(GUIDE_OUT, { recursive: true, force: true });
  fs.mkdirSync(GUIDE_OUT, { recursive: true });

  // Copy guide CSS & JS
  fs.writeFileSync(path.join(GUIDE_OUT, 'guide.css'), GUIDE_CSS, 'utf8');
  fs.writeFileSync(path.join(GUIDE_OUT, 'guide.js'), GUIDE_JS, 'utf8');

  // Copy guide screenshots
  if (fs.existsSync(IMG_SRC)) {
    fs.cpSync(IMG_SRC, path.join(GUIDE_OUT, 'images'), { recursive: true });
  }

  // Build flat page order for Previous / Next navigation
  const flatPages = [{ title: 'User Guide', slug: '', sectionTitle: '' }];
  for (const sec of NAV_SECTIONS) {
    for (const item of sec.items) {
      flatPages.push({ ...item, sectionTitle: sec.title });
    }
  }

  let builtCount = 0;
  let builtLanguages = 0;

  for (const langMeta of GUIDE_LANGUAGES) {
    const isEn = langMeta.code === 'en';
    const langSrcDir = isEn ? GUIDE_SRC : path.join(GUIDE_SRC, 'locales', langMeta.code);
    if (!fs.existsSync(langSrcDir)) continue;
    const langOutDir = isEn ? GUIDE_OUT : path.join(GUIDE_OUT, langMeta.code);
    const dict = loadLocaleDict(langMeta.code);
    builtLanguages++;

    for (let idx = 0; idx < flatPages.length; idx++) {
      const page = flatPages[idx];
      const srcPath = page.slug
        ? path.join(langSrcDir, `${page.slug}.md`)
        : path.join(langSrcDir, 'README.md');
      if (!fs.existsSync(srcPath)) {
        throw new Error(`Missing guide source file: ${path.relative(ROOT, srcPath)}`);
      }
      const isSubpage = Boolean(page.slug);
      activeSharedAssetsPrefix = isEn ? (isSubpage ? '../' : './') : (isSubpage ? '../../' : '../');
      const rawMd = fs.readFileSync(srcPath, 'utf8');
      const bodyHtml = renderGuideMarkdown(rawMd, isSubpage);
      const html = renderShell({
        title: page.title,
        sectionTitle: page.sectionTitle,
        slug: page.slug,
        bodyHtml,
        prevItem: idx > 0 ? flatPages[idx - 1] : null,
        nextItem: idx < flatPages.length - 1 ? flatPages[idx + 1] : null,
        lang: langMeta.code,
        dir: langMeta.dir,
        dict,
      });
      const outPath = page.slug
        ? path.join(langOutDir, `${page.slug}.html`)
        : path.join(langOutDir, 'index.html');
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, html, 'utf8');
      builtCount++;
    }
  }

  console.log(`Built static User Guide: ${builtCount} HTML pages across ${builtLanguages} languages -> dist/guide/`);
}

main();
