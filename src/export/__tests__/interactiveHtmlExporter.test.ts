import { describe, expect, it } from 'vitest';
import {
  buildInteractiveHtmlFilename,
  DEFAULT_EDITOR_URL,
  encodeTypedArrayBase64,
  generateInteractiveHtmlDocument,
  getIosHtmlExportWarningDialog,
  isIosDevice,
  serializeJsonForScriptTag,
  type InteractiveHtmlPayload,
} from '../interactiveHtmlExporter';

describe('interactiveHtmlExporter', () => {
  it('encodes Float32Array and Uint8Array to base64 losslessly', () => {
    const f = new Float32Array([1.5, -2.25, 0, 42]);
    const b64 = encodeTypedArrayBase64(f);
    expect(b64.length).toBeGreaterThan(0);
    const decoded = Buffer.from(b64, 'base64');
    const back = new Float32Array(decoded.buffer, decoded.byteOffset, decoded.byteLength / 4);
    expect(Array.from(back)).toEqual([1.5, -2.25, 0, 42]);

    const u = new Uint8Array([255, 0, 128, 255]);
    const uBack = Buffer.from(encodeTypedArrayBase64(u), 'base64');
    expect(Array.from(uBack)).toEqual([255, 0, 128, 255]);
  });

  it('prevents </script> injection in embedded JSON payload', () => {
    const raw = serializeJsonForScriptTag({ title: '</script><script>alert(1)</script>' });
    expect(raw).not.toContain('</script>');
    expect(raw).toContain('\\u003c/script\\u003e');
  });

  it('generates slugified filenames for interactive HTML exports', () => {
    expect(buildInteractiveHtmlFilename('SF Muni LRV4 Train!')).toBe('sf-muni-lrv4-train-interactive-3d.html');
    expect(buildInteractiveHtmlFilename('')).toBe('manual-interactive-3d.html');
  });

  it('generates a complete self-contained HTML document with WebGL viewer, all pages, and editor link', () => {
    const payload: InteractiveHtmlPayload = {
      version: 1,
      title: 'Space Rover',
      subtitle: 'Custom MOC',
      author: 'Builder',
      editorUrl: DEFAULT_EDITOR_URL,
      totalPieces: 2,
      totalSteps: 1,
      theme: {
        bg: '#d8ecfd',
        bgEnd: '#b7daf9',
        bgType: 'gradient',
        bgAngle: 180,
        text: '#172536',
        muted: '#4a607a',
        accent: '#1a73e8',
        pliBg: '#ffffff',
        pliBorder: '#8ab8e6',
        calloutBg: '#fffbe6',
        calloutBorder: '#eab308',
        isDark: false,
      },
      highlightNew: true,
      highlightColor: '#ff2d55',
      fadePrev: true,
      fadeOpacity: 0.65,
      prototypes: [
        {
          tp: encodeTypedArrayBase64(new Float32Array([0, 0, 0, 10, 0, 0, 0, 10, 0])),
          tn: encodeTypedArrayBase64(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1])),
          tc: encodeTypedArrayBase64(new Uint8Array([200, 30, 30, 255, 200, 30, 30, 255, 200, 30, 30, 255])),
          oc: 3,
          xc: 0,
          lp: '',
          lc: '',
          b: [0, 0, 0, 10, 10, 1],
        },
      ],
      textures: {},
      parts: [{ k: 0, x: 0, y: 0, z: 0 }],
      pages: [
        {
          id: 'cover',
          kind: 'cover',
          num: 1,
          label: 'Cover',
          title: 'Space Rover',
          previewUrl: 'data:image/jpeg;base64,COVERPREVIEW',
          scene: { prevPartIdx: [], newPartIdx: [0], az: 38, el: 28, zoom: 1.0, hero: true },
        },
        {
          id: 'pg_s1',
          kind: 'steps',
          num: 2,
          label: 'Step 1',
          steps: [
            {
              stepId: 's1',
              stepNum: 1,
              label: 'Step 1',
              previewUrl: 'data:image/jpeg;base64,STEP1PREVIEW',
              prevPartIdx: [],
              newPartIdx: [0],
              az: 38,
              el: 28,
              zoom: 1.0,
              pli: [{ partId: '3001', name: 'Brick 2 x 4', qty: 1, thumb: '' }],
            },
          ],
        },
        {
          id: 'complete',
          kind: 'complete',
          num: 3,
          label: 'Build Complete',
          title: 'Build Complete!',
          scene: { prevPartIdx: [], newPartIdx: [0], az: 38, el: 28, zoom: 1.0, hero: true },
        },
      ],
    };

    const html = generateInteractiveHtmlDocument(payload);
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('Space Rover — Interactive 3D Instructions');
    expect(html).toContain(DEFAULT_EDITOR_URL);
    expect(html).toContain('Brick Instruction Creator ↗');
    expect(html).not.toContain('Brick Studio');
    expect(html).toContain('id="noJsFallback"');
    expect(html).toContain('data:image/jpeg;base64,COVERPREVIEW');
    expect(html).toContain('data:image/jpeg;base64,STEP1PREVIEW');
    expect(html).toContain('canvas id="glStage"');
    expect(html).not.toContain('id="heroStartBtn"');
    expect(html).not.toContain('id="btnPagesTop"');
    expect(html).not.toContain('id="viewerProgressBar"');
    expect(html).not.toContain('page-step-tabs');
    expect(html).not.toContain('class="drawer-num"');
    expect(html).toContain('class="drawer-thumb"');
    expect(html).toContain('--scrub-track:');
    expect(html).toContain('computeStageVerticalFraming');
    expect(html).toContain('id="btnToggleExplode"');
    expect(html).not.toContain('id="btnToggleHl"');
    expect(html).toContain('Fade previous & outline new pieces');
    expect(html).toContain('gl.uniformMatrix4fv(progs.line.model, false, mn.m4)');
    expect(html).toContain('scene.newPartOffsets');
    expect(html).not.toContain('id="explodeSlider"');
    expect(html).toContain('lookAtMat4(eye, c, [0, 1, 0])');
    expect(html).toContain('"kind":"cover"');
    expect(html).toContain('"kind":"complete"');
    expect(html).toContain('id="btnFirst"');
    expect(html).toContain('id="btnLast"');
    expect(html).toContain('id="btnDrawerJumpTop"');
    expect(html).toContain('id="btnDrawerJumpBottom"');
    const drawerJumpTopChunk = html.slice(html.indexOf('id="btnDrawerJumpTop"'), html.indexOf('id="btnDrawerJumpBottom"'));
    const drawerJumpBottomStart = html.indexOf('id="btnDrawerJumpBottom"');
    const drawerJumpBottomChunk = html.slice(drawerJumpBottomStart, html.indexOf('</button>', drawerJumpBottomStart));
    expect(drawerJumpTopChunk).toContain('<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>');
    expect(drawerJumpTopChunk).not.toContain('M5 4h14');
    expect(drawerJumpBottomChunk).toContain('<path d="m5 12 7 7 7-7"/><path d="M12 5v14"/>');
    expect(drawerJumpBottomChunk).not.toContain('M5 20h14');
    // Zero external script tags (100% offline self-contained)
    expect(html).not.toMatch(/<script[^>]+src=/i);

    // Inline script must parse with zero syntax errors and omit duplicated previewUrl blobs
    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).toBeTruthy();
    expect(() => new Function(scriptMatch![1])).not.toThrow();
    expect(scriptMatch![1]).not.toContain('STEP1PREVIEW');
  });
});

describe('interactiveHtmlExporter font stacks', () => {
  it('strips characters that could break out of the inline style block', async () => {
    const { sanitizeFontStack } = await import('../interactiveHtmlExporter');
    expect(sanitizeFontStack('"Public Sans", sans-serif')).toBe('"Public Sans", sans-serif');
    expect(sanitizeFontStack('x; } </style><script>alert(1)</script>')).not.toMatch(/[;{}<>()/]/);
    expect(sanitizeFontStack(undefined)).toContain('sans-serif');
  });

  it('renders Table format Parts List pages with ordered columns and color swatches in fallback & viewer script', () => {
    const html = generateInteractiveHtmlDocument({
      version: 1,
      title: 'BOM Test',
      subtitle: '',
      author: '',
      editorUrl: DEFAULT_EDITOR_URL,
      totalPieces: 4,
      totalSteps: 1,
      theme: {
        bg: '#ffffff',
        text: '#111111',
        muted: '#666666',
        accent: '#1a73e8',
        pliBg: '#f5f5f5',
        pliBorder: '#cccccc',
        calloutBg: '#fffbe6',
        calloutBorder: '#eab308',
        isDark: false,
      },
      highlightNew: true,
      highlightColor: '#ff2d55',
      fadePrev: false,
      fadeOpacity: 1,
      prototypes: [],
      textures: {},
      parts: [],
      pages: [
        {
          id: 'bom_0',
          kind: 'bom',
          num: 1,
          label: 'Parts List',
          title: 'Parts List',
          bomFormat: 'table',
          bomFields: ['partId', 'qty', 'color', 'name'],
          bomItems: [
            { partId: '3001', name: 'Brick 2×4', qty: 4, thumb: '', colorName: 'Red', colorHex: '#c91a09' },
          ],
        },
      ],
    });

    expect(html).toContain('class="sf-bom-table"');
    expect(html).toContain('<th class="col-partId">Part ID</th><th class="col-qty">Qty</th><th class="col-color">Color</th><th class="col-name">Part Name</th>');
    expect(html).toContain('#c91a09');
    expect(html).toContain('3001');
    expect(html).toContain('uniform float uUnlit;');
    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).toBeTruthy();
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });

  it('omits English UI chrome and uses icons/numerals when wordless mode is enabled', () => {
    const html = generateInteractiveHtmlDocument({
      version: 1,
      title: 'Wordless Rover',
      subtitle: '',
      author: '',
      editorUrl: DEFAULT_EDITOR_URL,
      wordless: true,
      totalPieces: 6,
      totalSteps: 2,
      theme: {
        bg: '#ffffff',
        text: '#111111',
        muted: '#666666',
        accent: '#1a73e8',
        pliBg: '#f5f5f5',
        pliBorder: '#cccccc',
        calloutBg: '#fffbe6',
        calloutBorder: '#eab308',
        isDark: false,
      },
      highlightNew: true,
      highlightColor: '#ff2d55',
      fadePrev: true,
      fadeOpacity: 0.7,
      prototypes: [],
      textures: {},
      parts: [],
      pages: [
        {
          id: 'cover',
          kind: 'cover',
          num: 1,
          label: 'Cover',
          title: '',
          subtitle: '',
          badge: '',
          scene: { prevPartIdx: [], newPartIdx: [], az: 38, el: 28, zoom: 1.0, hero: true },
        },
        {
          id: 'bag_1',
          kind: 'section_divider',
          num: 2,
          bagNumber: 1,
          label: '1',
          title: '',
          subtitle: '6',
          badge: '1',
        },
        {
          id: 'pg_s1',
          kind: 'steps',
          num: 3,
          label: '1',
          steps: [
            {
              stepId: 's1',
              stepNum: 1,
              label: '1',
              rotationCue: '',
              rotationCueKind: 'flip_vertical',
              prevPartIdx: [],
              newPartIdx: [],
              az: 38,
              el: 28,
              zoom: 1.0,
              pli: [{ partId: '3001', name: 'Brick 2×4', qty: 4, thumb: '' }],
            },
          ],
        },
        {
          id: 'bom_0',
          kind: 'bom',
          num: 4,
          label: 'Parts List',
          title: '',
          bomFormat: 'table',
          bomFields: ['image', 'qty', 'partId'],
          bomItems: [
            { partId: '3001', name: 'Brick 2×4', qty: 4, thumb: '' },
          ],
        },
      ],
    });

    const [markup, scriptPart] = html.split('<script>');
    expect(scriptPart).toBeTruthy();

    // Interactive chrome & static fallback markup omit English navigation/instruction words
    expect(markup).not.toContain('Start Building');
    expect(markup).not.toContain('Drag to rotate · Pinch or scroll to zoom');
    expect(markup).not.toContain('All Steps');
    expect(markup).not.toContain('Parts List');
    expect(markup).not.toContain('Part Name');
    // Wordless BOM table headers use unified vector icons (brick + × + #)
    expect(markup).toContain('<th class="col-image"><svg ');
    expect(markup).toContain('<th class="col-qty"><svg ');
    expect(markup).toContain('<th class="col-partId"><svg ');
    // Numbered bag SVG is rendered in static fallback
    expect(markup).toContain('viewBox="0 0 64 76"');
    // Wordless payload flag, rotation cue kind, and wordless runtime branch are embedded
    expect(scriptPart).toContain('"wordless":true');
    expect(scriptPart).toContain('"rotationCueKind":"flip_vertical"');
    expect(scriptPart).not.toContain('heroStartBtn');
    // Inline script must parse cleanly
    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).toBeTruthy();
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });

  it('detects iPhone, iPad, iPod, and iPadOS desktop-mode Safari via isIosDevice', () => {
    expect(isIosDevice({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)' })).toBe(true);
    expect(isIosDevice({ userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X)' })).toBe(true);
    expect(isIosDevice({ userAgent: 'Mozilla/5.0 (iPod touch; CPU iPhone OS 15_0 like Mac OS X)' })).toBe(true);
    // iPadOS 13+ desktop Safari reports MacIntel with touch points
    expect(
      isIosDevice({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
        platform: 'MacIntel',
        maxTouchPoints: 5,
      }),
    ).toBe(true);

    // Non-iOS platforms
    expect(
      isIosDevice({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
        platform: 'MacIntel',
        maxTouchPoints: 0,
      }),
    ).toBe(false);
    expect(
      isIosDevice({
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36',
        platform: 'Linux armv8l',
        maxTouchPoints: 5,
      }),
    ).toBe(false);
    expect(
      isIosDevice({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        platform: 'Win32',
        maxTouchPoints: 0,
      }),
    ).toBe(false);
    expect(isIosDevice(null)).toBe(false);
  });

  it('returns a warning dialog spec on iOS/iPadOS and null on non-iOS platforms', () => {
    expect(
      getIosHtmlExportWarningDialog({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        platform: 'MacIntel',
        maxTouchPoints: 0,
      }),
    ).toBeNull();
    expect(
      getIosHtmlExportWarningDialog({
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8)',
        platform: 'Linux armv8l',
        maxTouchPoints: 5,
      }),
    ).toBeNull();

    const iphoneSpec = getIosHtmlExportWarningDialog({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)',
    });
    expect(iphoneSpec).not.toBeNull();
    expect(iphoneSpec!.tone).toBe('warning');
    expect(iphoneSpec!.title).toMatch(/iOS/i);
    expect(iphoneSpec!.message).toMatch(/cannot be viewed directly on iOS/i);
    expect(iphoneSpec!.detail).toMatch(/Preview/i);
    expect(iphoneSpec!.detail).toMatch(/PDF/i);
    expect(iphoneSpec!.confirmLabel).toBe('Export Anyway');
    expect(iphoneSpec!.cancelLabel).toBe('Cancel');

    const ipadosSpec = getIosHtmlExportWarningDialog({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      platform: 'MacIntel',
      maxTouchPoints: 5,
    });
    expect(ipadosSpec).toEqual(iphoneSpec);
  });

  it('supports skipStaticFallback and includes iOS memory guards (lazy GPU upload, DPR cap, pagehide WebGL disposal)', () => {
    const html = generateInteractiveHtmlDocument({
      version: 1,
      title: 'iOS Memory Test',
      editorUrl: DEFAULT_EDITOR_URL,
      totalPieces: 1,
      totalSteps: 1,
      skipStaticFallback: true,
      theme: {
        bg: '#ffffff',
        text: '#111111',
        muted: '#666666',
        accent: '#1a73e8',
        pliBg: '#ffffff',
        pliBorder: '#cccccc',
        calloutBg: '#fffbe6',
        calloutBorder: '#eab308',
        isDark: false,
      },
      highlightNew: true,
      highlightColor: '#ff2d55',
      fadePrev: false,
      fadeOpacity: 1,
      prototypes: [],
      textures: {},
      parts: [],
      pages: [{ id: 'cover', kind: 'cover', num: 1, label: 'Cover', title: 'iOS Memory Test' }],
    });

    expect(html).toContain('<div id="noJsFallback" class="sf-root"></div>');
    expect(html).not.toContain('Static Preview Mode');
    expect(html).not.toContain('class="pill editor-link"');
    expect(html).toContain('DATA.prototypes = [];');
    expect(html).toContain('pr.raw = null;');
    expect(html).toContain('const maxDpr = isCompactViewport ? 2 : 2.5;');
    expect(html).toContain("window.addEventListener('pagehide', disposeGlResources);");
    expect(html).toContain("gl.getExtension('WEBGL_lose_context')");

    const darkHtml = generateInteractiveHtmlDocument({
      version: 1,
      title: 'Dark Theme Test',
      editorUrl: DEFAULT_EDITOR_URL,
      totalPieces: 1,
      totalSteps: 1,
      theme: {
        bg: '#05070a',
        text: '#f8fafc',
        muted: '#94a3b8',
        accent: '#ef4444',
        pliBg: '#0f172a',
        pliBorder: '#334155',
        calloutBg: '#111827',
        calloutBorder: '#374151',
        isDark: false,
      },
      highlightNew: true,
      highlightColor: '#ff2d55',
      fadePrev: false,
      fadeOpacity: 1,
      prototypes: [],
      textures: {},
      parts: [],
      pages: [{ id: 'cover', kind: 'cover', num: 1, label: 'Cover', title: 'Dark Theme Test' }],
    });
    expect(darkHtml).toContain('--glass-bg: rgba(24, 28, 38, 0.88);');
    expect(darkHtml).toContain('--glass-text: #f8fafc;');
  });

  it('renders finished submodel preview thumbnail with optional multiplier, drawer submodel preview, and omits cryptic hintChip', () => {
    const html = generateInteractiveHtmlDocument({
      version: 1,
      title: 'Submodel Preview Test',
      editorUrl: DEFAULT_EDITOR_URL,
      wordless: true,
      totalPieces: 8,
      totalSteps: 2,
      theme: {
        bg: '#0b0e14',
        text: '#f8fafc',
        muted: '#94a3b8',
        accent: '#ef4444',
        pliBg: '#0f172a',
        pliBorder: '#334155',
        calloutBg: '#111827',
        calloutBorder: '#374151',
        isDark: true,
      },
      highlightNew: false,
      highlightColor: '#ef4444',
      fadePrev: true,
      fadeOpacity: 0.7,
      prototypes: [],
      textures: {},
      submodelThumbs: {
        ch_wing: 'data:image/png;base64,SUBMODEL_THUMB_DATA',
      },
      parts: [],
      pages: [
        {
          id: 'p1',
          kind: 'steps',
          num: 1,
          label: '1',
          steps: [
            {
              stepId: 's1',
              stepNum: 1,
              label: '1',
              isSubmodelStep: true,
              submodelThumbKey: 'ch_wing',
              submodelRepeat: 2,
              pli: [],
              prevPartIdx: [],
              newPartIdx: [],
              az: 38,
              el: 28,
              zoom: 1,
            },
          ],
        },
      ],
    });

    expect(html).not.toContain('id="hintChip"');
    expect(html).not.toContain('360°');
    expect(html).toContain('SUBMODEL_THUMB_DATA');
    expect(html).toContain('class="submodel-pill"');
    expect(html).toContain('class="submodel-rep"');
    expect(html).toContain('class="drawer-sub-preview"');
    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).toBeTruthy();
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });

  it('adapts the emphasis toggle and SVG icons to editor fadePrev/highlightNew settings without double-fading', () => {
    const basePayload = {
      version: 1 as const,
      title: 'Emphasis Test',
      editorUrl: DEFAULT_EDITOR_URL,
      wordless: true,
      totalPieces: 4,
      totalSteps: 1,
      theme: {
        bg: '#0b0e14',
        text: '#f8fafc',
        muted: '#94a3b8',
        accent: '#ef4444',
        pliBg: '#0f172a',
        pliBorder: '#334155',
        calloutBg: '#111827',
        calloutBorder: '#374151',
        isDark: true,
      },
      highlightColor: '#ef4444',
      fadeOpacity: 0.7,
      prototypes: [],
      textures: {},
      parts: [],
      pages: [{ id: 'cover', kind: 'cover' as const, num: 1, label: 'Cover' }],
    };

    const outlineOnly = generateInteractiveHtmlDocument({
      ...basePayload,
      highlightNew: true,
      fadePrev: false,
    });
    expect(outlineOnly).toContain('aria-label="Outline new pieces"');
    expect(outlineOnly).toContain('aria-label="Toggle parts list"');
    expect(outlineOnly).not.toContain('>▤<');
    expect(outlineOnly).not.toContain('>◎<');
    expect(outlineOnly).toContain('gl.uniform1f(progs.line.useOv, grp.hl ? 1.0 : 0.0);');

    const fadeOnly = generateInteractiveHtmlDocument({
      ...basePayload,
      highlightNew: false,
      fadePrev: true,
    });
    expect(fadeOnly).toContain('aria-label="Fade previous pieces"');
    expect(fadeOnly).toContain('let emphasisActive = editorFadePrev || editorHighlightNew;');
    expect(fadeOnly).not.toContain('useXray ? 0.78');

    const neitherEnabled = generateInteractiveHtmlDocument({
      ...basePayload,
      highlightNew: false,
      fadePrev: false,
    });
    expect(neitherEnabled).toContain('aria-label="Fade previous pieces"');
    expect(neitherEnabled).toContain('touch-action: manipulation;');
    expect(neitherEnabled).toContain('touch-action: none; cursor: grab;');

    const withPoseHtml = generateInteractiveHtmlDocument({
      ...basePayload,
      highlightNew: false,
      fadePrev: false,
      pages: [
        {
          id: 'p_pose',
          kind: 'steps',
          num: 1,
          label: 'Step 3',
          steps: [
            {
              stepId: 's_pose',
              stepNum: 3,
              label: 'Step 3',
              pli: [],
              prevPartIdx: [0],
              newPartIdx: [1],
              poseRotation: {
                pivot: [0, 12, 0],
                axis: [0, 0, 1],
                angleDeg: 55,
              },
              az: 0,
              el: 10,
              zoom: 1,
            },
          ],
        },
      ],
    });
    expect(withPoseHtml).toContain('"poseRotation":{"pivot":[0,12,0],"axis":[0,0,1],"angleDeg":55}');
    expect(withPoseHtml).toContain('POSE_REWIND_ICON_SVG');
    expect(withPoseHtml).toContain('POSE_FORWARD_ICON_SVG');
    expect(withPoseHtml).toContain('Rewind rotation animation');
    expect(withPoseHtml).toContain('Play rotation animation forward');
    expect(withPoseHtml).not.toContain('poseReplayPhase');
  });

  it('expands play_features pages into separate navigable animated steps with arrows and zoom focusBounds', () => {
    const html = generateInteractiveHtmlDocument({
      version: 1,
      title: 'Articulated Vehicle',
      subtitle: '',
      author: 'Builder',
      editorUrl: DEFAULT_EDITOR_URL,
      totalPieces: 2,
      totalSteps: 1,
      theme: {
        bg: '#d8ecfd',
        bgEnd: '#b7daf9',
        bgType: 'solid',
        bgAngle: 180,
        text: '#172536',
        muted: '#4a607a',
        accent: '#1a73e8',
        pliBg: '#ffffff',
        pliBorder: '#8ab8e6',
        calloutBg: '#fffbe6',
        calloutBorder: '#eab308',
        isDark: false,
      },
      highlightNew: false,
      highlightColor: '#ff2d55',
      fadePrev: false,
      fadeOpacity: 1,
      arrowStyle: '3d',
      arrowColor: '#dc2626',
      arrowOutlines: true,
      arrowLighting: true,
      prototypes: [
        {
          tp: encodeTypedArrayBase64(new Float32Array([0, 0, 0, 10, 0, 0, 0, 10, 0])),
          tn: encodeTypedArrayBase64(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1])),
          tc: encodeTypedArrayBase64(new Uint8Array([200, 30, 30, 255, 200, 30, 30, 255, 200, 30, 30, 255])),
          oc: 3,
          xc: 0,
          lp: '',
          lc: '',
          b: [0, 0, 0, 10, 10, 1],
        },
      ],
      textures: {},
      parts: [
        { k: 0, x: 0, y: 0, z: 0 },
        { k: 0, x: 0, y: 40, z: 0 },
      ],
      pages: [
        {
          id: 'play_features',
          kind: 'play_features',
          num: 2,
          label: 'Play Features',
          title: 'Play Features',
          steps: [
            {
              stepId: 'pf_hinge_0',
              stepNum: 1,
              label: 'Articulated Motion',
              pli: [],
              isPlayFeature: true,
              prevPartIdx: [0],
              newPartIdx: [1],
              az: 50,
              el: 24,
              zoom: 1,
              hero: true,
              focusBounds: { center: [0, 40, 0], radius: 32 },
              playFeatureAnim: {
                type: 'rotate',
                pivot: [0, 30, 0],
                axis: [1, 0, 0],
                angleDeg: 28,
                mode: 'oscillate',
              },
              playFeatureArrow: {
                kind: 'hinge',
                anchor: [0, 30, 0],
                axis: [1, 0, 0],
                tangent: [0, 1, 0],
                spanLdu: 24,
                startAngleDeg: -10,
                endAngleDeg: 38,
                headAtStart: true,
                headAtEnd: true,
                color: '#dc2626',
              },
              previewUrl: 'data:image/jpeg;base64,PFSTEP1',
            },
            {
              stepId: 'pf_rotate_1',
              stepNum: 2,
              label: 'Articulated Joint',
              pli: [],
              isPlayFeature: true,
              prevPartIdx: [0],
              newPartIdx: [1],
              az: 64,
              el: 36,
              zoom: 1,
              hero: true,
              playFeatureAnim: {
                type: 'rotate',
                pivot: [0, 0, 0],
                axis: [0, 1, 0],
                angleDeg: 18,
                mode: 'oscillate',
              },
              playFeatureArrow: {
                kind: 'hinge',
                anchor: [0, 50, 0],
                axis: [0, 1, 0],
                tangent: [0, 0, 1],
                spanLdu: 45,
                startAngleDeg: -46,
                endAngleDeg: 46,
                headAtStart: true,
                headAtEnd: true,
                color: '#16a34a',
              },
              previewUrl: 'data:image/jpeg;base64,PFSTEP2',
            },
          ],
        },
      ],
    });

    expect(html).toContain('"kind":"play_features"');
    expect(html).toContain('"isPlayFeature":true');
    expect(html).toContain('"focusBounds":{"center":[0,40,0],"radius":32}');
    expect(html).toContain('"playFeatureAnim":{"type":"rotate","pivot":[0,30,0],"axis":[1,0,0],"angleDeg":28,"mode":"oscillate"}');
    expect(html).toContain('"playFeatureArrow":{"kind":"hinge"');
    expect(html).toContain('buildPlayFeatureArrowGpu');
    expect(html).toContain('data-page-kind="');
    expect(html).toContain('data:image/jpeg;base64,PFSTEP1');
    expect(html).toContain('data:image/jpeg;base64,PFSTEP2');
  });
});




