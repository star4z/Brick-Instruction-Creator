import { describe, expect, it } from 'vitest';
import {
  appendDebugReportEntry,
  buildDebugReportFilename,
  buildDebugScreenshotFilename,
  buildGitHubBugReportUrl,
  buildGitHubFeedbackChooserUrl,
  buildImportSettingsSnapshot,
  captureDebugStateSnapshot,
  collectPagesForStepIds,
  createEmptyDebugReportLog,
  describePageObject,
  diffDebugStateSnapshots,
  formatCompactNumberRanges,
  formatDebugReportJson,
  formatDebugReportText,
  formatPageNumbers,
  formatStepNumbers,
  MAX_DEBUG_REPORT_ENTRIES,
  normalizeDebugReportLog,
  parseDebugEnvironmentInfo,
} from '../debugReport';

describe('debugReport engine', () => {
  it('formats compact page and step number ranges accurately', () => {
    expect(formatCompactNumberRanges([])).toBe('');
    expect(formatCompactNumberRanges([4])).toBe('4');
    expect(formatCompactNumberRanges([4, 5, 6])).toBe('4–6');
    expect(formatCompactNumberRanges([8, 4, 5, 10, 11, 5])).toBe('4–5, 8, 10–11');
    expect(formatPageNumbers([3])).toBe('Page 3');
    expect(formatPageNumbers([3, 4, 5])).toBe('Pages 3–5');
    expect(formatStepNumbers([2])).toBe('Step 2');
    expect(formatStepNumbers([2, 3, 6])).toBe('Steps 2–3, 6');
  });

  it('describes page objects and maps step IDs to page numbers', () => {
    const pages = [
      { num: 1, kind: 'cover' },
      { num: 2, kind: 'roadmap' },
      { num: 3, kind: 'step', slots: [{ step: { id: 's1', absNum: 1 } }, { step: { id: 's2', absNum: 2 } }] },
      { num: 4, kind: 'step', slots: [{ step: { id: 's3', absNum: 3 } }] },
      { num: 5, kind: 'bom' },
      { num: 6, kind: 'complete' },
      { num: 7, kind: 'back' },
    ];
    expect(describePageObject(pages[0])).toBe('Page 1 (Front Cover)');
    expect(describePageObject(pages[1])).toBe('Page 2 (Build Roadmap)');
    expect(describePageObject(pages[2])).toBe('Page 3 (Steps 1–2)');
    expect(describePageObject(pages[3])).toBe('Page 4 (Step 3)');
    expect(describePageObject(pages[4])).toBe('Page 5 (Parts List)');
    expect(describePageObject(pages[5])).toBe('Page 6 (Build Complete)');
    expect(describePageObject(pages[6])).toBe('Page 7 (Back Cover)');
    expect(collectPagesForStepIds(pages, ['s2', 's3'])).toEqual([3, 4]);
  });

  it('appends sequential entries and preserves origin import entry when trimming at cap', () => {
    let log = createEmptyDebugReportLog(new Date('2026-12-02T19:00:00.000Z'));
    log = appendDebugReportEntry(
      log,
      {
        kind: 'import',
        fileName: 'train.io',
        fileKind: 'io',
        summary: 'Imported train.io',
      },
      new Date('2026-12-02T19:00:01.000Z'),
    );
    for (let i = 0; i < MAX_DEBUG_REPORT_ENTRIES + 25; i++) {
      log = appendDebugReportEntry(
        log,
        { kind: 'modification', summary: `Edit ${i + 1}`, page: 'Page 3' },
        new Date(Date.parse('2026-12-02T19:00:02.000Z') + i * 1000),
      );
    }
    expect(log.entries.length).toBe(MAX_DEBUG_REPORT_ENTRIES);
    expect(log.entries[0].seq).toBe(1);
    expect(log.entries[0].kind).toBe('import');
    expect(log.entries[0].fileName).toBe('train.io');
    expect(log.entries[log.entries.length - 1].seq).toBe(MAX_DEBUG_REPORT_ENTRIES + 26);
  });

  it('normalizes raw persisted logs safely', () => {
    const normalized = normalizeDebugReportLog({
      version: 1,
      createdAt: '2026-12-02T18:00:00.000Z',
      entries: [
        { seq: 1, timestamp: '2026-12-02T18:00:01.000Z', kind: 'import', fileName: 'car.ldr', summary: 'Imported car.ldr' },
        { seq: 2, timestamp: '2026-12-02T18:00:05.000Z', kind: 'unknown_kind', summary: 'Fallback kind' },
        { seq: 3, summary: '' }, // dropped
      ],
    });
    expect(normalized.entries).toHaveLength(2);
    expect(normalized.entries[0].fileName).toBe('car.ldr');
    expect(normalized.entries[1].kind).toBe('modification');
  });

  it('captures import settings snapshot and formats text & JSON reports', () => {
    const mockState = {
      themeId: 'blue',
      paperFormat: 'letter',
      orientation: 'landscape',
      density: 'balanced',
      layout: 'auto',
      layoutConfig: { cols: 'auto', rows: 'auto' },
      wordlessMode: true,
      bomShowTextFields: false,
      pageNumberFormat: 'number',
      pageNumberPosition: 'outside',
      stepLighting: 'none',
      highQualityStepRender: false,
      starkBlackOutlines: true,
      outlineLineWeight: 'medium',
      fadePrev: false,
      fadeOpacity: 1,
      highlightNew: false,
      autoPlacementArrows: true,
      arrowStyle: 'flat',
      stepBorderStyle: 'lines',
      minifigStyle: 'exploded',
      minifigPlacement: 'beginning',
      showMinifig1to1: false,
      showCover: true,
      showBuildComplete: true,
      showPartsList: true,
      showBackCover: true,
    };

    const settingsSnap = buildImportSettingsSnapshot({
      state: mockState,
      theme: { id: 'blue', name: 'Classic Blue', builtIn: true },
      appSettings: {
        defaultsMode: 'builtin',
        importWizardMode: 'always',
        missingPartsPolicy: 'ask',
        measurementUnit: 'in',
        language: 'en',
      },
      importMode: 'auto',
      stepMethod: 'auto',
      stepPacing: 'standard',
      subdivisionPlan: {
        strategy: 'subassemblies',
        title: 'Natural Sub-Assemblies',
        sections: [{}, {}, {}],
      },
    });

    let log = createEmptyDebugReportLog(new Date('2026-12-02T19:00:00.000Z'));
    log = appendDebugReportEntry(
      log,
      {
        kind: 'import',
        fileName: 'Muni Metro LRV4 5.io',
        fileKind: 'io',
        modelTitle: 'Muni Metro LRV4 5',
        page: 'Pages 1–12',
        stepsAfter: '24 steps',
        generationKind: 'Initial Import',
        method: 'auto',
        pacing: 'standard',
        subdivision: 'Natural Sub-Assemblies (3 sections)',
        summary: 'Imported Muni Metro LRV4 5.io (500 parts, 24 steps, 12 pages)',
        importSettings: settingsSnap,
      },
      new Date('2026-12-02T19:01:00.000Z'),
    );
    log = appendDebugReportEntry(
      log,
      {
        kind: 'partial_step_regeneration',
        generationKind: 'Partial Step Regeneration',
        method: 'layer',
        pacing: 'gentle',
        subdivision: 'None',
        conflictPolicy: 'keep',
        stepsBefore: 'Steps 5–8 (4 steps)',
        stepsAfter: '6 steps (Total: 24 → 26 steps)',
        page: 'Pages 3–5 → Pages 3–6',
        pagesBefore: [3, 4, 5],
        pagesAfter: [3, 4, 5, 6],
        summary: 'Regenerated 4 steps into 6 steps (Layer-by-Layer, Gentle pacing)',
      },
      new Date('2026-12-02T19:03:00.000Z'),
    );

    const txt = formatDebugReportText(log, {
      appVersion: '0.1.0',
      modelTitle: 'Muni Metro LRV4 5',
      fileName: 'Muni Metro LRV4 5.io',
      fileKind: 'io',
      totalSteps: 26,
      totalPages: 13,
      totalParts: 500,
      activePageLabel: 'Page 4 (Steps 6–7)',
      viewport: '1280×800 (DPR 2)',
      now: new Date('2026-12-02T19:05:00.000Z'),
    });

    expect(txt).toContain('BRICK INSTRUCTION WORKS — DEBUG REPORT');
    expect(txt).toContain('Muni Metro LRV4 5.io (io)');
    expect(txt).toContain('#1');
    expect(txt).toContain('IMPORT');
    expect(txt).toContain('Natural Sub-Assemblies (3 sections)');
    expect(txt).toContain('Classic Blue (blue, built-in)');
    expect(txt).toContain('Wordless Mode: On');
    expect(txt).toContain('#2');
    expect(txt).toContain('PARTIAL STEP REGENERATION');
    expect(txt).toContain('Pages 3–5 → Pages 3–6');
    expect(txt).toContain('method: layer, pacing: gentle');
    expect(txt).toContain('Conflict:   keep');

    const json = JSON.parse(formatDebugReportJson(log, { modelTitle: 'Muni Metro LRV4 5' }));
    expect(json.format).toBe('brick-instruction-works-debug-report');
    expect(json.log.entries).toHaveLength(2);
    expect(json.log.entries[0].importSettings.themeName).toBe('Classic Blue');
  });

  it('diffs state snapshots to detect camera, step, note, cover, and setting modifications with exact pages', () => {
    const baseState: any = {
      themeId: 'blue',
      paperFormat: 'screen',
      orientation: 'landscape',
      density: 'balanced',
      layoutConfig: { cols: 'auto', rows: 'auto' },
      layoutGroups: [],
      wordlessMode: true,
      bomShowTextFields: false,
      pageNumberFormat: 'number',
      pageNumberPosition: 'right',
      stepLighting: 'none',
      starkBlackOutlines: true,
      outlineLineWeight: 'medium',
      fadePrev: false,
      fadeOpacity: 1,
      highlightNew: false,
      autoPlacementArrows: true,
      arrowStyle: 'flat',
      stepBorderStyle: 'lines',
      minifigStyle: 'exploded',
      minifigPlacement: 'beginning',
      coverMeta: { title: 'My Model', subtitle: '', showText: false, az: 35, el: 22, zoom: 1 },
      completeMeta: { title: '', subtitle: '', showText: false, showFireworks: true },
      backMeta: { note: '' },
      overrides: {},
      stepInserts: {},
      dividerAfter: {},
      pageIdx: 1,
      pages: [
        { num: 1, kind: 'cover' },
        { num: 2, kind: 'step', slots: [{ step: { id: 's1', absNum: 1 } }, { step: { id: 's2', absNum: 2 } }] },
      ],
      model: {
        chapters: [
          {
            title: 'Main',
            kind: 'main',
            steps: [
              { id: 's1', absNum: 1, num: 1, parts: [{ id: 'p1' }, { id: 'p2' }] },
              { id: 's2', absNum: 2, num: 2, parts: [{ id: 'p3' }] },
            ],
          },
        ],
      },
    };

    const snap1 = captureDebugStateSnapshot({ state: baseState, themeName: 'Classic Blue' });

    const nextState = JSON.parse(JSON.stringify(baseState));
    nextState.overrides.s2 = { az: 135, el: 30, pageBreak: true };
    nextState.stepInserts.s1 = [{ id: 'n1', kind: 'text', text: 'Push firmly' }];
    nextState.coverMeta.title = 'Renamed Model';
    nextState.themeId = 'techgray';

    const snap2 = captureDebugStateSnapshot({ state: nextState, themeName: 'Technical Gray' });
    const diffs = diffDebugStateSnapshots(snap1, snap2);

    const summaries = diffs.map((d) => d.summary);
    expect(summaries).toContain('Adjusted camera angle on Step 2');
    expect(summaries).toContain('Updated page break on Step 2');
    expect(summaries).toContain('Added text note on Step 1');
    expect(summaries).toContain('Updated Front Cover');
    expect(summaries).toContain('Changed Theme: Classic Blue → Technical Gray');

    const camDiff = diffs.find((d) => d.summary === 'Adjusted camera angle on Step 2');
    expect(camDiff?.page).toBe('Page 2 (Step 2)');
    expect(camDiff?.details?.[0]).toContain('az auto° → 135°');

    const coverDiff = diffs.find((d) => d.summary === 'Updated Front Cover');
    expect(coverDiff?.page).toBe('Page 1 (Front Cover)');
  });

  it('builds safe download filenames', () => {
    const dt = new Date(2026, 11, 2, 11, 5, 9);
    const fn = buildDebugReportFilename('Muni Metro LRV4 5!', 'txt', dt);
    expect(fn).toBe('muni-metro-lrv4-5-debug-report-20261202-110509.txt');
    expect(buildDebugScreenshotFilename('Muni Metro LRV4 5!', dt)).toBe(
      'muni-metro-lrv4-5-debug-screenshot-20261202-110509.png',
    );
    expect(buildDebugScreenshotFilename(undefined, dt)).toBe(
      'brick-instruction-works-debug-screenshot-20261202-110509.png',
    );
  });

  it('parses device model, OS version, browser name/version, and screen orientation across platforms', () => {
    const iphone = parseDebugEnvironmentInfo({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
      innerWidth: 390,
      innerHeight: 844,
      screenWidth: 390,
      screenHeight: 844,
      devicePixelRatio: 3,
      orientationType: 'portrait-primary',
      orientationAngle: 0,
    });
    expect(iphone.deviceModel).toBe('iPhone');
    expect(iphone.os).toBe('iOS 18.1.1');
    expect(iphone.browser).toBe('Safari 18.1');
    expect(iphone.screenOrientation).toBe('Portrait (portrait-primary, 0°)');

    const ipadDesktop = parseDebugEnvironmentInfo({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
      maxTouchPoints: 5,
      innerWidth: 1024,
      innerHeight: 768,
    });
    expect(ipadDesktop.deviceModel).toBe('iPad');
    expect(ipadDesktop.os).toBe('iPadOS 18.0');
    expect(ipadDesktop.browser).toBe('Safari 18.0');
    expect(ipadDesktop.screenOrientation).toBe('Landscape');

    const pixelAndroid = parseDebugEnvironmentInfo({
      userAgent: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
      userAgentData: {
        mobile: true,
        platform: 'Android',
        platformVersion: '15.0.0',
        model: 'Pixel 9 Pro',
        fullVersionList: [
          { brand: 'Chromium', version: '131.0.6778.81' },
          { brand: 'Google Chrome', version: '131.0.6778.81' },
        ],
      },
      innerWidth: 412,
      innerHeight: 915,
      orientationType: 'portrait-primary',
      orientationAngle: 0,
    });
    expect(pixelAndroid.deviceModel).toBe('Pixel 9 Pro');
    expect(pixelAndroid.os).toBe('Android 15.0.0');
    expect(pixelAndroid.browser).toBe('Chrome 131.0.6778.81');

    const winEdge = parseDebugEnvironmentInfo({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0',
      userAgentData: {
        platform: 'Windows',
        platformVersion: '15.0.0',
        fullVersionList: [
          { brand: 'Microsoft Edge', version: '131.0.2903.70' },
          { brand: 'Chromium', version: '131.0.6778.86' },
        ],
      },
      innerWidth: 1920,
      innerHeight: 1080,
      orientationType: 'landscape-primary',
      orientationAngle: 0,
    });
    expect(winEdge.deviceModel).toBe('Windows PC');
    expect(winEdge.os).toBe('Windows 11 (15.0.0)');
    expect(winEdge.browser).toBe('Edge 131.0.2903.70');
  });

  it('builds pre-filled GitHub Bug Report URLs and trims middle entries when exceeding URL limit', () => {
    let log = createEmptyDebugReportLog(new Date('2026-12-02T19:00:00.000Z'));
    log = appendDebugReportEntry(
      log,
      { kind: 'import', fileName: 'train.io', fileKind: 'io', summary: 'Imported train.io' },
      new Date('2026-12-02T19:00:01.000Z'),
    );
    const env = parseDebugEnvironmentInfo({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
      innerWidth: 390,
      innerHeight: 844,
      orientationType: 'portrait-primary',
      orientationAngle: 0,
    });

    const built = buildGitHubBugReportUrl(log, {
      modelTitle: 'Train',
      fileName: 'train.io',
      fileKind: 'io',
      totalSteps: 10,
      totalPages: 6,
      environment: env,
      now: new Date('2026-12-02T19:05:00.000Z'),
    });
    expect(built.truncated).toBe(false);
    const parsed = new URL(built.url);
    expect(parsed.origin + parsed.pathname).toBe('https://github.com/star4z/Brick-Instruction-Creator/issues/new');
    expect(parsed.searchParams.get('labels')).toBe('bug');
    expect(parsed.searchParams.get('title')).toBe('[Bug]: ');
    const bodyParam = parsed.searchParams.get('body') || '';
    expect(bodyParam).toContain('### What happened?');
    expect(bodyParam).toContain('- **Model / File Type:** BrickLink Studio (.io)');
    expect(bodyParam).toContain('- **Browser & Device:** Safari 18.1 on iPhone (iOS 18.1, Portrait)');
    expect(bodyParam).toContain('Device:         iPhone');
    expect(bodyParam).toContain('OS:             iOS 18.1');
    expect(bodyParam).toContain('Browser:        Safari 18.1');
    expect(bodyParam).toContain('Orientation:    Portrait (portrait-primary, 0°)');
    expect(bodyParam).toContain('train.io');

    // Add many entries to verify URL length capping preserves #1 and latest entries
    for (let i = 0; i < 60; i++) {
      log = appendDebugReportEntry(
        log,
        { kind: 'modification', page: `Page ${(i % 5) + 1}`, summary: `Camera adjustment #${i + 1}` },
        new Date(Date.parse('2026-12-02T19:00:02.000Z') + i * 1000),
      );
    }
    const capped = buildGitHubBugReportUrl(log, {
      modelTitle: 'Train',
      fileName: 'train.io',
      fileKind: 'io',
      environment: env,
    }, 3500);
    expect(capped.truncated).toBe(true);
    expect(capped.url.length).toBeLessThanOrEqual(3500);
    const cappedBody = new URL(capped.url).searchParams.get('body') || '';
    expect(cappedBody).toContain('Imported train.io');
    expect(cappedBody).toContain('Camera adjustment #60');

    // iOS standalone PWA User-Agent omits Safari/Version tokens — should report Safari (PWA), not Unknown Browser
    const iosPwaEnv = parseDebugEnvironmentInfo({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
      innerWidth: 390,
      innerHeight: 844,
      orientationType: 'portrait-primary',
      orientationAngle: 0,
      standalone: true,
    });
    expect(iosPwaEnv.browser).toBe('Safari (PWA)');
    expect(iosPwaEnv.deviceModel).toBe('iPhone');
    expect(iosPwaEnv.os).toBe('iOS 18.3');

    const chooser = buildGitHubFeedbackChooserUrl(log, {
      modelTitle: 'Train',
      fileName: 'train.io',
      fileKind: 'io',
      environment: iosPwaEnv,
    });
    const chooserUrl = new URL(chooser.url);
    expect(chooserUrl.origin + chooserUrl.pathname).toBe('https://github.com/star4z/Brick-Instruction-Creator/issues/new/choose');
    expect(chooserUrl.searchParams.get('template')).toBeNull();
    const chooserBody = chooserUrl.searchParams.get('body') || '';
    expect(chooserBody).toContain('- **Browser & Device:** Safari (PWA) on iPhone (iOS 18.3, Portrait)');
    expect(chooserBody).toContain('- **Model / File Type:** BrickLink Studio (.io)');
    expect(chooserBody).toContain('Safari (PWA)');
  });
});
