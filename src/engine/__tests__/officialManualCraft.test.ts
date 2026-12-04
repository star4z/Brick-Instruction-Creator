import { describe, expect, it } from 'vitest';
import {
  build1to1SilhouetteSvg,
  buildCoaxialPositionCalloutSvg,
  buildLengthBadgeSvg,
  classifyPartLengthBadge,
  detectCoaxialPositionCallout,
  shouldShowCoaxialPositionCallout,
} from '../lengthBadges';
import {
  buildAttachmentStarburstSvg,
  buildCurvedMotionArrowSvg,
  buildOrthogonalLeadersSvg,
  computeAttachmentStarburstPlacement,
  detectMirroredSubassemblyPairs,
  detectNonOrthogonalArticulationAngle,
  routeOrthogonalLeaders,
  shouldShowGhostSubmodelPreview,
} from '../calloutCraft';
import {
  buildProgressBarHtml,
  classifyLooseUnbaggedParts,
  computeAbsoluteStepProgressFraction,
  computeBagProgressFraction,
  computeBuildRoadmapPages,
  computeProgressBarSegmentRender,
  resolvePageProgressBar,
} from '../buildRoadmap';
import { assignAbsoluteStepNumbers, getAbsStepNum } from '../stepNumbering';
import {
  CONTRAST_ARROW_BLUE,
  CONTRAST_ARROW_GREEN,
  DEFAULT_ARROW_COLOR,
  collectArrowNeighborRgbs,
  computePlacementArrowSegments,
  resolveContrastArrowColor,
} from '../placementArrows';
import { buildMeshBuffers } from '../../runtime/meshBuilder';
import { computeStepCameraFraming } from '../stepCamera';
import {
  computeRelativeBomScales,
  packVariableWidthBomColumns,
} from '../partsList';
import { buildPdfBinary } from '../../export/pdfBinary';
import {
  BUILT_IN_THEMES,
  DEFAULT_THEME_STYLE_OPTIONS,
  normalizeThemeStyleOptions,
  sanitizeProgressBarSpan,
} from '../../themes/customThemes';

describe('Official Manual Craft — Length Badges & 1:1 Coaxial Callouts', () => {
  it('classifies axles & bars as circled (N) and liftarms/beams as squared [N]', () => {
    const axle4 = classifyPartLengthBadge('Technic Axle 4');
    expect(axle4).toMatchObject({ lengthL: 4, label: '4', shape: 'circle', kind: 'axle', mm: 32 });

    const bar32 = classifyPartLengthBadge('Bar 3.2L');
    expect(bar32).toMatchObject({ lengthL: 3.2, label: '3.2', shape: 'circle', kind: 'bar' });

    const liftarm5 = classifyPartLengthBadge('Technic Liftarm 1 x 5 Thick');
    expect(liftarm5).toMatchObject({ lengthL: 5, label: '5', shape: 'square', kind: 'liftarm', mm: 40 });

    const techBrick7 = classifyPartLengthBadge('Technic Brick 1 x 7 with Holes');
    expect(techBrick7).toMatchObject({ lengthL: 7, label: '7', shape: 'square', kind: 'technic_brick', mm: 56 });

    expect(classifyPartLengthBadge('Brick 2 x 4')).toBeNull();
    // Non-uniform, bent, angled, branched, or 2D-dimension bar parts never receive 1:1 callouts
    expect(classifyPartLengthBadge('Bar 2 x 3.6 with Bent Ends')).toBeNull();
    expect(classifyPartLengthBadge('Bar 3.6L with Angled Ends')).toBeNull();
    expect(classifyPartLengthBadge('Bar 3.6L', '99999', [72, 16, 36])).toBeNull();
    // Straight slender 6L / 8L bars pass both title and geometric slenderness checks
    expect(classifyPartLengthBadge('Bar 6L', '63965', [8, 120, 8])).toMatchObject({ lengthL: 6, label: '6', shape: 'circle', kind: 'bar' });
    expect(classifyPartLengthBadge('Bar 8L', '30374', [8, 160, 8])).toMatchObject({ lengthL: 8, label: '8', shape: 'circle', kind: 'bar' });
  });

  it('generates valid SVG badges and true-scale orthographic silhouettes', () => {
    const axle = classifyPartLengthBadge('Technic Axle 4')!;
    const liftarm = classifyPartLengthBadge('Technic Liftarm 1 x 5 Thick')!;

    expect(buildLengthBadgeSvg(axle, 18)).toContain('<circle');
    expect(buildLengthBadgeSvg(liftarm, 18)).toContain('<rect');
    expect(build1to1SilhouetteSvg(axle, 36, 10, '#111827')).toContain('<line');
    expect(build1to1SilhouetteSvg(liftarm, 45, 12, '#9ca3af')).toContain('<circle');
  });

  it('detects coaxial gear/bush interior stop positions on axles and builds 1:1 callout SVG', () => {
    const axle = {
      id: 'axle-1',
      title: 'Technic Axle 4',
      colorHex: '#1e293b',
      box: { min: [-4, 0, -4] as [number, number, number], max: [4, 80, 4] as [number, number, number], center: [0, 40, 0] as [number, number, number] },
    };
    const gear = {
      id: 'gear-1',
      title: 'Technic Gear 12 Tooth Bevel',
      colorHex: '#d4a84f',
      box: { min: [-12, 12, -12] as [number, number, number], max: [12, 24, 12] as [number, number, number], center: [0, 18, 0] as [number, number, number] },
    };
    const callout = detectCoaxialPositionCallout([gear], [axle]);
    expect(callout).not.toBeNull();
    expect(callout!.axleLengthL).toBe(4);
    expect(callout!.collarKind).toBe('gear');
    expect(callout!.positionRatio).toBeGreaterThan(0.15);
    expect(callout!.positionRatio).toBeLessThan(0.35);
    const svg = buildCoaxialPositionCalloutSvg(callout!);
    expect(svg).toContain('1:1');
    expect(svg).toContain('#fff5cc');
  });

  it('suppresses 1:1 coaxial assembly callouts on pre-built submodel, minifigure, pose, and separate-page callout attachment steps', () => {
    expect(shouldShowCoaxialPositionCallout({}, { showSizeGuides: true })).toBe(true);
    expect(shouldShowCoaxialPositionCallout({ subassembly: { name: 'Inline' } }, { showSizeGuides: true, calloutAsPages: false })).toBe(true);

    // Submodel was already constructed in its own submodel steps — do not repeat its 1:1 coaxial diagram on the attachment step
    expect(shouldShowCoaxialPositionCallout({ attachedSubmodel: { id: 'sub_1', name: 'Coupler' } }, { showSizeGuides: true })).toBe(false);
    expect(shouldShowCoaxialPositionCallout({ attachedMinifig: { id: 'mf_1' } }, { showSizeGuides: true })).toBe(false);
    expect(shouldShowCoaxialPositionCallout({ minifigPrep: { id: 'mf_1' } }, { showSizeGuides: true })).toBe(false);
    expect(shouldShowCoaxialPositionCallout({ isHingePoseStep: true }, { showSizeGuides: true })).toBe(false);
    expect(shouldShowCoaxialPositionCallout({ subassembly: { name: 'Separate' } }, { showSizeGuides: true, calloutAsPages: true })).toBe(false);
    expect(shouldShowCoaxialPositionCallout({}, { showSizeGuides: false })).toBe(false);
    expect(shouldShowCoaxialPositionCallout({}, { showSizeGuides: true, isOfficialMfStyle: true })).toBe(false);
  });
});

describe('Official Manual Craft — Callout Routing, Chiral Pairing & Articulation', () => {
  it('routes single and multi-forked orthogonal leaders cleanly with arrowheads', () => {
    const rect = { x: 40, y: 20, w: 120, h: 60 };
    const single = routeOrthogonalLeaders(rect, [{ x: 100, y: 180 }]);
    expect(single).toHaveLength(1);
    expect(single[0].points[0].y).toBe(80);
    expect(single[0].tipDir).toEqual({ x: 0, y: 1 });

    const forked = routeOrthogonalLeaders(rect, [
      { x: 60, y: 180 },
      { x: 180, y: 200 },
    ]);
    expect(forked).toHaveLength(2);
    expect(forked[0].points).toHaveLength(4);
    expect(forked[1].points).toHaveLength(4);
    const svg = buildOrthogonalLeadersSvg(forked, 300, 240);
    expect(svg).toContain('<polyline');
    expect(svg).toContain('<polygon');
  });

  it('pairs chiral mirror-symmetric subassemblies while skipping rigidly identical ones', () => {
    const left = {
      id: 'sub-L',
      parts: [
        { partId: '3001', colorId: 71, pos: [0, 0, 0] as [number, number, number] },
        { partId: '3023', colorId: 4, pos: [20, 0, 0] as [number, number, number] },
        { partId: '3024', colorId: 14, pos: [20, 0, 20] as [number, number, number] },
      ],
    };
    const rightMirror = {
      id: 'sub-R',
      parts: [
        { partId: '3001', colorId: 71, pos: [0, 0, 0] as [number, number, number] },
        { partId: '3023', colorId: 4, pos: [-20, 0, 0] as [number, number, number] },
        { partId: '3024', colorId: 14, pos: [-20, 0, 20] as [number, number, number] },
      ],
    };
    const pairs = detectMirroredSubassemblyPairs([left, rightMirror]);
    expect(pairs).toHaveLength(1);
    expect(pairs[0]).toMatchObject({ leftId: 'sub-L', rightId: 'sub-R' });

    // Rigidly identical copy (not chiral) must NOT be paired as mirrored
    expect(detectMirroredSubassemblyPairs([left, { ...left, id: 'sub-copy' }])).toHaveLength(0);
  });

  it('renders ghost preview rule, starbursts, curved motion arrows, and hinge angles', () => {
    expect(shouldShowGhostSubmodelPreview(3, true)).toBe(true);
    expect(shouldShowGhostSubmodelPreview(1, true)).toBe(false);
    expect(buildAttachmentStarburstSvg(120)).toContain('<polygon');
    expect(buildCurvedMotionArrowSvg(44, 'cw')).toContain('#facc15');
    expect(detectNonOrthogonalArticulationAngle([1, 0, 0, 0, 1, 0, 0, 0, 1])).toBeNull();
    const c = Math.cos(Math.PI / 4);
    const s = Math.sin(Math.PI / 4);
    expect(detectNonOrthogonalArticulationAngle([c, -s, 0, s, c, 0, 0, 0, 1])).toBe(45);
  });

  it('anchors attachment starbursts to the projected 2D bounds of newly added submodel parts and defaults off', () => {
    expect(DEFAULT_THEME_STYLE_OPTIONS.showAttachmentStarburst).toBe(false);

    // Identity MVP maps world [-1, 1] directly to NDC [-1, 1]
    const identityMvp = [
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ];

    // Submodel positioned in the lower-right quadrant (NDC x in [0.2, 0.6], y in [-0.6, -0.2])
    // inside a 400x500 slot containing an 800x800 square snapshot (letterboxed y in [50, 450])
    const placed = computeAttachmentStarburstPlacement({
      containerW: 400,
      containerH: 500,
      snapW: 800,
      snapH: 800,
      mvp: identityMvp,
      newPartBoxes: [{ min: [0.2, -0.6, -0.1], max: [0.6, -0.2, 0.1] }],
    });
    expect(placed.anchoredToSubmodel).toBe(true);
    // NDC x center = 0.4 -> 0 + (0.4 * 0.5 + 0.5) * 400 = 280
    // NDC y center = -0.4 -> 50 + (0.5 - (-0.4) * 0.5) * 400 = 330
    expect(placed.cx).toBeCloseTo(280, 1);
    expect(placed.cy).toBeCloseTo(330, 1);
    expect(placed.radius).toBeGreaterThanOrEqual(56);
    expect(placed.radius).toBeLessThanOrEqual(168);

    // Fallback centers cleanly when MVP or boxes are absent
    const fallback = computeAttachmentStarburstPlacement({
      containerW: 400,
      containerH: 500,
      mvp: null,
      newPartBoxes: [],
    });
    expect(fallback.anchoredToSubmodel).toBe(false);
    expect(fallback.cx).toBe(200);
    expect(fallback.cy).toBe(250);
  });
});

describe('Official Manual Craft — Contrast Arrows, Roadmap, Progress Bar, Regional Framing & BOM', () => {
  it('switches red arrows to high-contrast green on red bricks and preserves red on gray/white', () => {
    expect(resolveContrastArrowColor(DEFAULT_ARROW_COLOR, [201, 26, 9])).toBe(CONTRAST_ARROW_GREEN);
    expect(resolveContrastArrowColor(DEFAULT_ARROW_COLOR, [160, 165, 169])).toBe(DEFAULT_ARROW_COLOR);
    expect(resolveContrastArrowColor(CONTRAST_ARROW_GREEN, [22, 163, 74])).toBe(CONTRAST_ARROW_BLUE);
  });

  it('switches red arrows to high-contrast green when a gray part/subassembly lands on a red destination brick', () => {
    const landingBox = { min: [-30, 8, -20] as [number, number, number], max: [30, 32, 20] as [number, number, number], center: [0, 20, 0] as [number, number, number] };
    const redBasePlate = { min: [-40, 0, -30] as [number, number, number], max: [40, 8, 30] as [number, number, number], center: [0, 4, 0] as [number, number, number] };
    const farRedBrick = { min: [200, 0, 200] as [number, number, number], max: [240, 24, 240] as [number, number, number], center: [220, 12, 220] as [number, number, number] };
    const grayBasePlate = { min: [-40, 0, -30] as [number, number, number], max: [40, 8, 30] as [number, number, number], center: [0, 4, 0] as [number, number, number] };

    // Gray subassembly landing directly onto red plate -> green arrow
    const touchingRed = collectArrowNeighborRgbs(landingBox, [
      { box: redBasePlate, rgb: [201, 26, 9] },
    ]);
    expect(touchingRed).toEqual([[201, 26, 9]]);
    expect(resolveContrastArrowColor(DEFAULT_ARROW_COLOR, [108, 110, 104], touchingRed)).toBe(CONTRAST_ARROW_GREEN);

    // When both red AND green bricks touch the landing zone -> falls back to high-contrast blue
    expect(resolveContrastArrowColor(DEFAULT_ARROW_COLOR, [35, 120, 65], touchingRed)).toBe(CONTRAST_ARROW_BLUE);

    // Gray subassembly landing onto gray plate with a distant red brick elsewhere -> stays red
    const distantOnly = collectArrowNeighborRgbs(landingBox, [
      { box: grayBasePlate, rgb: [108, 110, 104] },
      { box: farRedBrick, rgb: [201, 26, 9] },
    ]);
    expect(resolveContrastArrowColor(DEFAULT_ARROW_COLOR, [108, 110, 104], distantOnly)).toBe(DEFAULT_ARROW_COLOR);

    // Suppress-primary extraSegments arrow landing on a red brick -> green arrow
    const extraRed = collectArrowNeighborRgbs(
      { min: [500, 500, 500], max: [520, 520, 520], center: [510, 510, 510] },
      [{ box: redBasePlate, rgb: [201, 26, 9] }],
      {
        suppressPrimary: true,
        extraSegments: [{ from: [0, 44, 0], to: [0, 8, 0] }],
      },
    );
    expect(resolveContrastArrowColor(DEFAULT_ARROW_COLOR, [108, 110, 104], extraRed)).toBe(CONTRAST_ARROW_GREEN);
  });

  it('buildMeshBuffers adapts placement arrow color to green when a gray part lands on a red plate (both prevParts and step-1 stationary siblings)', () => {
    const makeBox = (p: any) => ({
      min: [p.x - 20, p.y, p.z - 20] as [number, number, number],
      max: [p.x + 20, p.y + (p.h ?? 8), p.z + 20] as [number, number, number],
      center: [p.x, p.y + (p.h ?? 8) * 0.5, p.z] as [number, number, number],
    });
    const deps = {
      compileEmbeddedDat: () => null,
      resolvePart: () => ({ name: 'Brick', sx: 2, sz: 2, h: 8, studs: true }),
      computeWorldBox: makeBox,
    };

    const redPlate = { id: 'p_red', p: '3020', c: 4, x: 0, y: 0, z: 0, h: 8 };
    const graySub = { id: 'p_gray', p: '3001', c: 72, x: 0, y: 8, z: 0, h: 24 };
    const farRed = { id: 'p_far_red', p: '3001', c: 4, x: 300, y: 0, z: 300, h: 24 };
    const grayPlate = { id: 'p_gray_base', p: '3020', c: 72, x: 0, y: 0, z: 0, h: 8 };

    // Subsequent step: gray part/subassembly landing onto red prevPart plate -> green [22, 163, 74]
    const meshOnRed = buildMeshBuffers([redPlate], [graySub], {
      showArrows: true,
      partOffsets: { p_gray: { x: 0, y: 40, z: 0, arrow: true } },
    }, deps);
    expect(meshOnRed.placementArrowSpecs?.length).toBe(1);
    expect(meshOnRed.placementArrowSpecs?.[0].rgb).toEqual([22, 163, 74]);

    // Subsequent step: gray part landing onto gray plate with far-away red brick -> red [220, 38, 38]
    const meshOnGray = buildMeshBuffers([grayPlate, farRed], [graySub], {
      showArrows: true,
      partOffsets: { p_gray: { x: 0, y: 40, z: 0, arrow: true } },
    }, deps);
    expect(meshOnGray.placementArrowSpecs?.length).toBe(1);
    expect(meshOnGray.placementArrowSpecs?.[0].rgb).toEqual([220, 38, 38]);

    // Step 1 (empty prevParts): offset gray brick listed BEFORE stationary red baseplate -> green [22, 163, 74]
    const meshStep1 = buildMeshBuffers([], [graySub, redPlate], {
      showArrows: true,
      partOffsets: { p_gray: { x: 0, y: 40, z: 0, arrow: true } },
    }, deps);
    expect(meshStep1.placementArrowSpecs?.length).toBe(1);
    expect(meshStep1.placementArrowSpecs?.[0].rgb).toEqual([22, 163, 74]);
  });

  it('emits through-hole pass-through guide segments when throughGuideTo is provided', () => {
    const segs = computePlacementArrowSegments(
      { min: [-10, -10, -10], max: [10, 10, 10], center: [0, 0, 0] },
      [40, 0, 0],
      [12, 0, 0],
      [-18, 0, 0],
    );
    expect(segs.some((s) => !s.isGuideLine)).toBe(true);
    expect(segs.some((s) => s.isGuideLine)).toBe(true);
  });

  it('paginates Build Roadmap, classifies loose parts, and builds progress bar HTML', () => {
    const stages = Array.from({ length: 8 }, (_, i) => ({
      stageNumber: i + 1,
      title: `Bag ${i + 1}`,
      partCount: 100,
      stepStart: i * 10 + 1,
      stepEnd: (i + 1) * 10,
    }));
    const pages = computeBuildRoadmapPages(stages, 6);
    expect(pages).toHaveLength(2);
    expect(pages[0].cols).toBe(2);
    expect(pages[0].stages).toHaveLength(6);
    expect(pages[1].stages).toHaveLength(2);

    const loose = classifyLooseUnbaggedParts([
      { partId: '3703', colorId: 72, title: 'Technic Brick 1x16', maxDimLdu: 320 },
      { partId: '3703', colorId: 72, title: 'Technic Brick 1x16', maxDimLdu: 320 },
      { partId: '3024', colorId: 4, title: 'Plate 1x1', maxDimLdu: 20 },
    ]);
    expect(loose).toHaveLength(1);
    expect(loose[0]).toMatchObject({ partId: '3703', count: 2 });

    expect(computeBagProgressFraction(0, 10)).toBe(0);
    expect(computeBagProgressFraction(9, 10)).toBe(1);
    expect(computeAbsoluteStepProgressFraction(1, 10)).toBe(0);
    expect(computeAbsoluteStepProgressFraction(10, 10)).toBe(1);
    expect(computeAbsoluteStepProgressFraction(1, 1)).toBe(1);
    expect(computeAbsoluteStepProgressFraction(0, 10)).toBe(0);
    expect(computeAbsoluteStepProgressFraction(15, 10)).toBe(1);
    expect(computeAbsoluteStepProgressFraction(Number.NaN, 10)).toBe(0);

    // Multi-chapter manual where printed step labels restart at 1 in each submodel/minifig chapter
    const chapters = [
      { kind: 'minifigure', steps: [{ num: 1 }, { num: 2 }] },
      { kind: 'submodel', steps: [{ num: 1 }, { num: 2 }, { num: 3 }] },
      { kind: 'bag', steps: [{ num: 1 }, { num: 2 }, { num: 3 }] },
      { kind: 'bag', steps: [{ num: 4 }, { num: 5 }] },
    ];
    const totalAbs = assignAbsoluteStepNumbers(chapters);
    expect(totalAbs).toBe(10);
    const fracs = chapters
      .flatMap((ch) => ch.steps)
      .map((s) => computeAbsoluteStepProgressFraction(getAbsStepNum(s), totalAbs));
    expect(fracs[0]).toBe(0);
    expect(fracs[fracs.length - 1]).toBe(1);
    for (let i = 1; i < fracs.length; i++) {
      expect(fracs[i]).toBeGreaterThan(fracs[i - 1]);
    }
    // Never hits 1.0 early at intermediate chapter boundaries (e.g. end of minifig or submodel)
    for (let i = 0; i < fracs.length - 1; i++) {
      expect(fracs[i]).toBeLessThan(1);
    }

    const barHtml = buildProgressBarHtml(0.5);
    expect(barHtml).toContain('50.00%');
    expect(barHtml).toContain('data-progress-fraction="0.5000"');
    expect(barHtml).toContain('data-progress-segment="full"');
  });

  it('starts progress bar all the way to the left on the first step page and spans two facing pages in spread mode', () => {
    // Single-page mode with multiple steps packed onto the first step page (steps 1-3 on p.2)
    const multiStepPages = [
      { pageNum: 1, isStepPage: false, lastAbsStepNum: 0 }, // Cover
      { pageNum: 2, isStepPage: true, lastAbsStepNum: 3 },  // Steps 1-3 (first step page)
      { pageNum: 3, isStepPage: true, lastAbsStepNum: 6 },  // Steps 4-6
      { pageNum: 4, isStepPage: true, lastAbsStepNum: 8 },  // Steps 7-8
      { pageNum: 5, isStepPage: true, lastAbsStepNum: 10 }, // Steps 9-10 (last step page)
    ];
    expect(resolvePageProgressBar(multiStepPages, 1, 'page')).toBeNull();
    expect(resolvePageProgressBar(multiStepPages, 2, 'page')).toEqual({ fraction: 0, segment: 'full' });
    expect(resolvePageProgressBar(multiStepPages, 3, 'page')!.fraction).toBeCloseTo(3 / 7, 5);
    expect(resolvePageProgressBar(multiStepPages, 4, 'page')!.fraction).toBeCloseTo(5 / 7, 5);
    expect(resolvePageProgressBar(multiStepPages, 5, 'page')).toEqual({ fraction: 1, segment: 'full' });

    // Single-step-page manual still starts all the way to the left (0)
    const singlePage = [
      { pageNum: 1, isStepPage: false, lastAbsStepNum: 0 },
      { pageNum: 2, isStepPage: true, lastAbsStepNum: 4 },
    ];
    expect(resolvePageProgressBar(singlePage, 2, 'page')).toEqual({ fraction: 0, segment: 'full' });

    // Two-page spread mode: facing pairs (2,3), (4,5), (6,7)
    const spreadPages = [
      { pageNum: 1, isStepPage: false, lastAbsStepNum: 0 }, // Cover
      { pageNum: 2, isStepPage: true, lastAbsStepNum: 2 },
      { pageNum: 3, isStepPage: true, lastAbsStepNum: 4 },
      { pageNum: 4, isStepPage: true, lastAbsStepNum: 6 },
      { pageNum: 5, isStepPage: true, lastAbsStepNum: 8 },
      { pageNum: 6, isStepPage: true, lastAbsStepNum: 10 },
      { pageNum: 7, isStepPage: true, lastAbsStepNum: 12 },
    ];
    expect(resolvePageProgressBar(spreadPages, 2, 'spread')).toEqual({ fraction: 0, segment: 'left' });
    expect(resolvePageProgressBar(spreadPages, 3, 'spread')).toEqual({ fraction: 0, segment: 'right' });
    expect(resolvePageProgressBar(spreadPages, 4, 'spread')).toEqual({ fraction: 0.5, segment: 'left' });
    expect(resolvePageProgressBar(spreadPages, 5, 'spread')).toEqual({ fraction: 0.5, segment: 'right' });
    expect(resolvePageProgressBar(spreadPages, 6, 'spread')).toEqual({ fraction: 1, segment: 'left' });
    expect(resolvePageProgressBar(spreadPages, 7, 'spread')).toEqual({ fraction: 1, segment: 'right' });

    // Solo step pages facing non-step pages fall back to 'full' so the bead never disappears
    const mixedSpreadPages = [
      { pageNum: 1, isStepPage: false, lastAbsStepNum: 0 }, // Cover
      { pageNum: 2, isStepPage: false, lastAbsStepNum: 0 }, // Roadmap
      { pageNum: 3, isStepPage: true, lastAbsStepNum: 2 },  // Solo first step page
      { pageNum: 4, isStepPage: true, lastAbsStepNum: 4 },  // Spread left
      { pageNum: 5, isStepPage: true, lastAbsStepNum: 6 },  // Spread right
      { pageNum: 6, isStepPage: true, lastAbsStepNum: 8 },  // Solo last step page
      { pageNum: 7, isStepPage: false, lastAbsStepNum: 0 }, // Build Complete
    ];
    expect(resolvePageProgressBar(mixedSpreadPages, 3, 'spread')).toEqual({ fraction: 0, segment: 'full' });
    expect(resolvePageProgressBar(mixedSpreadPages, 4, 'spread')!.segment).toBe('left');
    expect(resolvePageProgressBar(mixedSpreadPages, 5, 'spread')!.segment).toBe('right');
    expect(resolvePageProgressBar(mixedSpreadPages, 4, 'spread')!.fraction).toBeCloseTo(4 / 6, 5);
    expect(resolvePageProgressBar(mixedSpreadPages, 5, 'spread')!.fraction).toBeCloseTo(4 / 6, 5);
    expect(resolvePageProgressBar(mixedSpreadPages, 6, 'spread')).toEqual({ fraction: 1, segment: 'full' });

    // Segment geometry projection (left = 0..0.5, right = 0.5..1.0)
    expect(computeProgressBarSegmentRender(0, 'left')).toEqual({
      localFill: 0, beadPos: 0, roundLeft: true, roundRight: false,
    });
    expect(computeProgressBarSegmentRender(0, 'right')).toEqual({
      localFill: 0, beadPos: null, roundLeft: false, roundRight: true,
    });
    expect(computeProgressBarSegmentRender(0.25, 'left')).toEqual({
      localFill: 0.5, beadPos: 0.5, roundLeft: true, roundRight: false,
    });
    expect(computeProgressBarSegmentRender(0.75, 'left')).toEqual({
      localFill: 1, beadPos: null, roundLeft: true, roundRight: false,
    });
    expect(computeProgressBarSegmentRender(0.75, 'right')).toEqual({
      localFill: 0.5, beadPos: 0.5, roundLeft: false, roundRight: true,
    });

    // HTML output reflects segment, bead presence, and flat spine ends
    const leftHtml = buildProgressBarHtml(0, { segment: 'left' });
    expect(leftHtml).toContain('data-progress-segment="left"');
    expect(leftHtml).toContain('biw-progress-bead');
    expect(leftHtml).toContain('left:0.00%');

    const rightStartHtml = buildProgressBarHtml(0, { segment: 'right' });
    expect(rightStartHtml).toContain('data-progress-segment="right"');
    expect(rightStartHtml).not.toContain('biw-progress-bead');

    const rightEndHtml = buildProgressBarHtml(1, { segment: 'right' });
    expect(rightEndHtml).toContain('biw-progress-bead');
    expect(rightEndHtml).toContain('left:100.00%');

    // Theme option defaults & sanitization
    expect(DEFAULT_THEME_STYLE_OPTIONS.progressBarSpan).toBe('page');
    expect(sanitizeProgressBarSpan('spread')).toBe('spread');
    expect(sanitizeProgressBarSpan('invalid')).toBe('page');
    expect(normalizeThemeStyleOptions({ progressBarSpan: 'spread' }).progressBarSpan).toBe('spread');
    expect(normalizeThemeStyleOptions({ progressBarSpan: 'bogus' }).progressBarSpan).toBe('page');
  });

  it('computes regional cropped close-up framing with normalized locator bounds', () => {
    const framing = computeStepCameraFraming({
      focusMode: 'regional',
      hasPrevParts: true,
      fullCenter: [0, 0, 0],
      fullRadius: 480,
      newCenter: [240, 20, -120],
      newRadius: 45,
    });
    expect(framing.isZoomedIn).toBe(true);
    expect(framing.radius).toBeLessThan(480 * 0.75);
    expect(framing.locator).toBeDefined();
    expect(framing.locator!.cxNorm).toBeGreaterThan(0.6);
  });

  it('computes relative-scale BOM factors and packs variable-width masonry columns', () => {
    const items = [
      { key: 'pin', projW: 20, projH: 20 },
      { key: 'brick24', projW: 70, projH: 48 },
      { key: 'beam16', projW: 280, projH: 42 },
    ];
    const scales = computeRelativeBomScales(items);
    expect(scales.get('pin')!.scaleFactor).toBeLessThan(scales.get('beam16')!.scaleFactor);

    const pages = packVariableWidthBomColumns(items, (it) => it.key, scales, 400, 160);
    expect(pages.length).toBeGreaterThanOrEqual(1);
    const totalPacked = pages.reduce((n, p) => n + p.columns.reduce((m, c) => m + c.items.length, 0), 0);
    expect(totalPacked).toBe(3);
  });

  it('embeds invisible Ctrl+F searchable text metadata in PDF binary output and provides Technical Gray theme', () => {
    const pdf = buildPdfBinary(
      [
        {
          bytes: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]),
          pxW: 100,
          pxH: 100,
          searchableText: ['Step 1', '3001', '3023'],
        },
      ],
      612,
      792,
    );
    const text = new TextDecoder('latin1').decode(pdf);
    expect(text).toContain('/BaseFont /Helvetica');
    expect(text).toContain('3 Tr');
    expect(text).toContain('(Step 1 3001 3023) Tj');

    expect(BUILT_IN_THEMES.gray).toBeDefined();
    expect(BUILT_IN_THEMES.gray.bgColor).toBe('#e3e4e5');
    expect(BUILT_IN_THEMES.gray.stepBorderStyle).toBe('lines');
    expect(DEFAULT_THEME_STYLE_OPTIONS.showProgressBar).toBe(true);
    expect(DEFAULT_THEME_STYLE_OPTIONS.stepBorderStyle).toBe('lines');
  });
});

describe('Official Manual Craft Pass 2 — Substep Strips, Vertical Stacks, Celebration, Confusable Colors & Precision Lines', () => {
  it('detects radial symmetric ring completion and plans horizontal numbered substep strips', async () => {
    const { detectRadialSymmetricCompletion, planInlineSubstepStrip } = await import('../substepStrips');
    const ringParts = [
      { id: 'r1', partId: '24246', colorId: 71, center: [30, 0, 0] as [number, number, number] },
      { id: 'r2', partId: '24246', colorId: 71, center: [0, 0, 30] as [number, number, number] },
      { id: 'r3', partId: '24246', colorId: 71, center: [-30, 0, 0] as [number, number, number] },
      { id: 'r4', partId: '24246', colorId: 71, center: [0, 0, -30] as [number, number, number] },
    ];
    const match = detectRadialSymmetricCompletion(ringParts);
    expect(match).not.toBeNull();
    expect(match!.count).toBe(4);

    const strip = planInlineSubstepStrip([
      { stepId: 's1', parts: [{ id: 'p0', partId: '3024', colorId: 4, center: [0, 0, 0] }] },
      { stepId: 's2', parts: ringParts },
    ]);
    expect(strip).not.toBeNull();
    expect(strip!.substeps).toHaveLength(2);
    expect(strip!.radialCompletion).toBe(true);
    expect(strip!.consolidatedPli.find((c) => c.partId === '24246')?.qty).toBe(4);
  });

  it('detects general 2-4 layer vertical exploded-stack columns', async () => {
    const { detectVerticalStackColumn } = await import('../calloutCraft');
    const stack = detectVerticalStackColumn([
      { id: 'b1', box: { min: [-10, 0, -10], max: [10, 8, 10], center: [0, 4, 0] } },
      { id: 'b2', box: { min: [-10, 8, -10], max: [10, 16, 10], center: [0, 12, 0] } },
      { id: 'b3', box: { min: [-10, 16, -10], max: [10, 24, 10], center: [0, 20, 0] } },
    ]);
    expect(stack).not.toBeNull();
    expect(stack!.orderedPartIds).toEqual(['b1', 'b2', 'b3']);
  });

  it('renders 2025 calm celebration SVG, flags confusable dark PLI colors, and emits precision dual alignment lines', async () => {
    const { buildCalmCelebrationSvg, detectConfusablePliColors } = await import('../calloutCraft');
    const { computePrecisionAlignmentLines } = await import('../placementArrows');
    const { FOCUS_MODE_OPTIONS } = await import('../stepToolbar');

    const celebSvg = buildCalmCelebrationSvg(800, 600);
    expect(celebSvg).toContain('<polygon');
    expect(celebSvg).toContain('fill="none"');

    const flagged = detectConfusablePliColors([
      { colorId: 0, hex: '#1b2a34', name: 'Black' },
      { colorId: 72, hex: '#545955', name: 'Dark Bluish Gray' },
      { colorId: 14, hex: '#f2cd37', name: 'Yellow' },
    ]);
    expect(flagged.has(0)).toBe(true);
    expect(flagged.has(72)).toBe(true);
    expect(flagged.has(14)).toBe(false);

    const prec = computePrecisionAlignmentLines(
      { min: [-6, -10, -20], max: [6, 10, 20], center: [0, 0, 0] },
      [32, 0, 0],
    );
    expect(prec).toHaveLength(2);
    expect(prec!.every((s) => s.isPrecisionLine)).toBe(true);
    expect(FOCUS_MODE_OPTIONS.some((o) => o.id === 'regional')).toBe(true);
  });

  it('auto-detects through-hole alignment guide targets for lateral pins penetrating host beams', async () => {
    const { detectThroughHoleGuideTarget } = await import('../placementArrows');
    const pinBox = {
      min: [-20, -4, -4] as [number, number, number],
      max: [20, 4, 4] as [number, number, number],
      center: [0, 0, 0] as [number, number, number],
    };
    const hostBeam = {
      min: [-10, -10, -80] as [number, number, number],
      max: [10, 10, 80] as [number, number, number],
      center: [0, 0, 0] as [number, number, number],
    };

    // Pin withdrawn along +X (inserting in -X through the beam)
    const tip = detectThroughHoleGuideTarget(pinBox, [36, 0, 0], [hostBeam]);
    expect(tip).not.toBeNull();
    expect(tip![0]).toBeLessThan(pinBox.min[0]);
    expect(tip![1]).toBe(0);
    expect(tip![2]).toBe(0);

    // Vertical drop should not emit lateral through-hole guide
    expect(detectThroughHoleGuideTarget(pinBox, [0, 36, 0], [hostBeam])).toBeNull();

    // 1-stud-wide (20 LDU) click-hinge plate interlocking shallowly at the edge must NOT emit a second red through-hole guide
    const hingePlate = {
      min: [-44, 0, -10] as [number, number, number],
      max: [4, 12, 10] as [number, number, number],
      center: [-20, 6, 0] as [number, number, number],
    };
    const matingHingePlate = {
      min: [-4, 0, -10] as [number, number, number],
      max: [44, 12, 10] as [number, number, number],
      center: [20, 6, 0] as [number, number, number],
    };
    expect(detectThroughHoleGuideTarget(hingePlate, [-36, 0, 0], [matingHingePlate])).toBeNull();
  });

  it('scales column widths proportionally in packBomGridPages when variableWidthColumns is enabled', async () => {
    const { packBomGridPages } = await import('../partsList');
    const items = [
      { id: 'stud', sx: 1, sz: 1, h: 8 },
      { id: 'beam16', sx: 16, sz: 1, h: 20 },
    ];
    const spans = [
      { colSpan: 1, rowSpan: 1 },
      { colSpan: 1, rowSpan: 1 },
    ];
    const pages = packBomGridPages(items, spans, 2, 1, {
      flowAxis: 'rows',
      horizontalDir: 'ltr',
      verticalDir: 'ttb',
      align: 'start',
      variableWidthColumns: true,
    });
    expect(pages).toHaveLength(1);
    const [studCell, beamCell] = pages[0];
    expect(studCell.wFrac).toBeLessThan(beamCell.wFrac);
    expect(studCell.xFrac + studCell.wFrac).toBeCloseTo(beamCell.xFrac, 5);
    expect(beamCell.xFrac + beamCell.wFrac).toBeCloseTo(1, 5);
  });

  it('provides Collector Black, Botanical Stone, stepNumWeight, and Pocket Booklet presets (Phase A)', async () => {
    const { BUILT_IN_THEMES, normalizeThemeStyleOptions } = await import('../../themes/customThemes');
    const { PAPER_FORMAT_SPECS } = await import('../stepToolbar');

    expect(BUILT_IN_THEMES['collector-black']).toBeDefined();
    expect(BUILT_IN_THEMES['collector-black'].bgColor).toBe('#000000');
    expect(BUILT_IN_THEMES['collector-black'].highlightNew).toBe(true);
    expect(BUILT_IN_THEMES['collector-black'].stepNumWeight).toBe(300);

    expect(BUILT_IN_THEMES['botanical-stone']).toBeDefined();
    expect(BUILT_IN_THEMES['botanical-stone'].bgColor).toBe('#e8e6e1');
    expect(BUILT_IN_THEMES['botanical-stone'].stepNumWeight).toBe(300);

    expect(normalizeThemeStyleOptions({ stepNumWeight: 500 }).stepNumWeight).toBe(500);
    expect(normalizeThemeStyleOptions({ stepNumWeight: 999 }).stepNumWeight).toBe(800);

    expect(PAPER_FORMAT_SPECS.pocket).toBeDefined();
    expect(PAPER_FORMAT_SPECS.pocket.wIn).toBeCloseTo(4.02, 2);
    expect(PAPER_FORMAT_SPECS.pocket.hIn).toBeCloseTo(5.31, 2);
  });

  it('renders Technic multi-part 1:1 cards, DO/DONT checks, target rings, and 3-axis rotation icons (Phase B)', async () => {
    const { buildMultiPart1to1CardSvg, classifyPartLengthBadge } = await import('../lengthBadges');
    const { buildOrientationCheckSvg, buildTargetRingSvg, build3AxisRotationIconSvg } = await import('../calloutCraft');

    const b4 = classifyPartLengthBadge('Technic Axle 4', '3705')!;
    const b8 = classifyPartLengthBadge('Technic Axle 8', '3707')!;
    const cardSvg = buildMultiPart1to1CardSvg([
      { badge: b8, colorHex: '#1b2a34' },
      { badge: b4, colorHex: '#dc2626' },
    ]);
    expect(cardSvg).toContain('1:1');
    expect(cardSvg).toContain('#dc2626');
    expect(cardSvg).toContain('>4<');
    expect(cardSvg).toContain('>8<');

    expect(buildOrientationCheckSvg()).toContain('#16a34a');
    expect(buildOrientationCheckSvg()).toContain('#dc2626');
    expect(buildTargetRingSvg()).toContain('<circle');
    expect(build3AxisRotationIconSvg('flipVertical')).toContain('flipVertical');
    expect(build3AxisRotationIconSvg('yaw180')).toContain('yaw180');
  });

  it('detects and renders LEGO Art mosaic charts, sticker badges, and swap arrows (Phase D)', async () => {
    const { detectMosaicGridStep, buildMosaicChartSvg } = await import('../mosaicChart');
    const { buildStickerBadgeSvg, buildSwapArrowSvg } = await import('../calloutCraft');

    const tiles = Array.from({ length: 16 }, (_, i) => ({
      id: `t_${i}`,
      partId: '98138',
      colorId: i % 2 === 0 ? 1 : 4,
      colorHex: i % 2 === 0 ? '#1e5aa8' : '#b40000',
      center: [(i % 4) * 20, 0, Math.floor(i / 4) * 20] as [number, number, number],
      spanLdu: [20, 8, 20] as [number, number, number],
    }));
    const plan = detectMosaicGridStep(tiles);
    expect(plan).not.toBeNull();
    expect(plan!.cols).toBe(4);
    expect(plan!.rows).toBe(4);
    expect(plan!.legend).toHaveLength(2);
    const chartSvg = buildMosaicChartSvg(plan!);
    expect(chartSvg).toContain('Color-numbered mosaic chart');

    expect(buildStickerBadgeSvg(7)).toContain('>7<');
    expect(buildStickerBadgeSvg(3, 30, { transparent: true })).toContain('stroke-dasharray');
    expect(buildSwapArrowSvg()).toContain('#1d4ed8');
  });

  it('emits PDF /Outlines bookmarks and runs Manual Quality Preflight checks (Phase E)', async () => {
    const { buildPdfBinary } = await import('../../export/pdfBinary');
    const { runManualPreflight } = await import('../manualPreflight');

    const pdf = buildPdfBinary(
      [
        { bytes: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), pxW: 10, pxH: 10, bookmarkTitle: 'Cover' },
        { bytes: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), pxW: 10, pxH: 10, bookmarkTitle: 'Parts List' },
      ],
      612,
      792,
    );
    const text = new TextDecoder('latin1').decode(pdf);
    expect(text).toContain('/Outlines');
    expect(text).toContain('/Title (Cover)');
    expect(text).toContain('/Title (Parts List)');

    const findings = runManualPreflight({
      pageCount: 220,
      stepCount: 300,
      isDarkTheme: true,
      showSizeGuides: false,
      hasLongAxlesOrBeams: true,
      floatingStepCount: 2,
      hasPageSizeWarning: true,
    });
    expect(findings.map((f) => f.id)).toEqual([
      'floating-steps',
      'page-size-fit',
      'missing-size-guides',
      'dark-theme-ink',
      'multi-booklet-hint',
    ]);
  });

  it('defines 4 physically aligned 3D LDraw Brick Separator Guide panels with projected action arrows', async () => {
    const {
      BRICK_SEPARATOR_PANELS,
      BRICK_SEPARATOR_PART_IDS,
      drawBrickSeparatorActionArrows,
      projectBrickSeparatorPoint,
    } = await import('../brickSeparatorGuide');
    expect(BRICK_SEPARATOR_PANELS).toHaveLength(4);
    const allowedIds = new Set<string>(BRICK_SEPARATOR_PART_IDS);
    const identityMvp = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    expect(projectBrickSeparatorPoint([0, 0, 0], identityMvp, 400, 300)).toEqual([200, 150]);

    for (const pn of BRICK_SEPARATOR_PANELS) {
      expect(pn.parts.length).toBeGreaterThanOrEqual(3);
      expect(pn.el).toBeGreaterThan(0);
      expect(pn.zoom).toBeGreaterThan(0.5);
      expect(pn.arrows.length).toBeGreaterThanOrEqual(1);
      // Every panel must include the built-in logo-free orange Brick Separator
      const tool = pn.parts.find((p) => p.p === '96874_nologo');
      expect(tool).toBeTruthy();
      expect(tool!.c).toBe(25);
      for (const part of pn.parts) {
        expect(allowedIds.has(part.p)).toBe(true);
        expect(Number.isFinite(part.x)).toBe(true);
        expect(Number.isFinite(part.y)).toBe(true);
        expect(Number.isFinite(part.z)).toBe(true);
        const m = part.m;
        const det = m[0] * (m[4] * m[8] - m[5] * m[7])
          - m[1] * (m[3] * m[8] - m[5] * m[6])
          + m[2] * (m[3] * m[7] - m[4] * m[6]);
        expect(Math.abs(det - 1)).toBeLessThan(1e-5);
      }

      // Smoke-test 3D-projected action arrow canvas drawing
      let strokeCalls = 0;
      let fillCalls = 0;
      const mockCtx = {
        save() {},
        restore() {},
        beginPath() {},
        moveTo() {},
        lineTo() {},
        quadraticCurveTo() {},
        closePath() {},
        stroke() { strokeCalls += 1; },
        fill() { fillCalls += 1; },
        lineCap: 'butt',
        lineJoin: 'miter',
        lineWidth: 1,
        strokeStyle: '',
        fillStyle: '',
      } as unknown as CanvasRenderingContext2D;
      drawBrickSeparatorActionArrows(mockCtx, pn, identityMvp, 720, 500);
      expect(strokeCalls).toBeGreaterThan(0);
      expect(fillCalls).toBeGreaterThan(0);
    }
  });

  it('unifies single-part, multi-part, and coaxial 1:1 displays into one true-scale Ruler Card', async () => {
    const {
      build1to1RulerCardSvg,
      classifyPartLengthBadge,
      collectStep1to1RulerRows,
      computeRulerCardLayout,
      detectCoaxialPositionCallout,
    } = await import('../lengthBadges');

    const bar4 = classifyPartLengthBadge('Bar 4L', '30374')!;
    const liftarm5 = classifyPartLengthBadge('Technic Liftarm 1 x 5 Thick', '32316')!;

    // Single measurable part produces a 1-row Ruler Card at exact physical mm scale
    const singleRows = collectStep1to1RulerRows([{ badge: bar4, colorHex: '#facc15' }], null);
    expect(singleRows).toHaveLength(1);
    const pxPerMm = 2.5;
    const singleLayout = computeRulerCardLayout(singleRows, pxPerMm);
    expect(singleLayout.isExact).toBe(true);
    expect(singleLayout.headerBadgeText).toBe('1:1');
    expect(singleLayout.rows[0].barW).toBe(Math.round(32 * pxPerMm)); // 4L = 32 mm

    // Coaxial position callout deduplicates against matching axle in PLI & renders inside the same card
    const axle6 = classifyPartLengthBadge('Technic Axle 6', '3706')!;
    const coax = detectCoaxialPositionCallout(
      [{ id: 'g1', title: 'Technic Gear 16 Tooth', colorHex: '#9ca3af', box: { min: [-12, 24, -12], max: [12, 34, 12], center: [0, 29, 0] } }],
      [{ id: 'a1', title: 'Technic Axle 6', colorHex: '#1b2a34', box: { min: [-4, 0, -4], max: [4, 120, 4], center: [0, 60, 0] } }],
    );
    expect(coax).not.toBeNull();
    const combinedRows = collectStep1to1RulerRows(
      [
        { badge: axle6, colorHex: '#1b2a34' },
        { badge: liftarm5, colorHex: '#dc2626' },
      ],
      coax,
    );
    // Matching 6L black axle is deduplicated into the coaxial row; liftarm 5 stays
    expect(combinedRows).toHaveLength(2);
    expect(combinedRows.map((r) => r.kind)).toEqual(['part', 'coaxial']);

    const combinedSvg = build1to1RulerCardSvg(combinedRows, 2.5, { wordless: true });
    expect(combinedSvg).toContain('>1:1<');
    expect(combinedSvg).toContain('<circle'); // liftarm holes + circled axle badge
    expect(combinedSvg).toContain('>5<');
    expect(combinedSvg).toContain('>6<');

    // Constraining maxWidthPx scales all rows uniformly and switches header to ≈1:1 (wordless) / 1:1 · Fit (labeled)
    const clampedWordless = computeRulerCardLayout(combinedRows, 4.0, { maxWidthPx: 110, wordless: true });
    expect(clampedWordless.isExact).toBe(false);
    expect(clampedWordless.headerBadgeText).toBe('≈1:1');
    expect(clampedWordless.fitScale).toBeLessThan(1);
    const clampedLabeled = computeRulerCardLayout(combinedRows, 4.0, { maxWidthPx: 110, wordless: false });
    expect(clampedLabeled.headerBadgeText).toBe('1:1 · Fit');
  });

  it('scales PLI thumbnails 1:1 relative to each other from exact orthographic half-extents', async () => {
    const { computePliEqualScaleSizes } = await import('../lengthBadges');

    // Part A (60 LDU) vs Part B (30 LDU) -> exact 2:1 display pixel ratio (identical px/LDU scale)
    const sizes = computePliEqualScaleSizes([60, 30, 45], 60, 12);
    expect(sizes).toEqual([60, 30, 45]);

    // Tiny stud next to huge baseplate respects readability floor without distorting normal parts
    const extreme = computePliEqualScaleSizes([200, 100, 10], 60, 12);
    expect(extreme).toEqual([60, 30, 12]);
  });

  it('triggers an inline callout highlighting Technic plates attached underside-up using the inline submodel UI', async () => {
    const {
      isPartTopFaceHiddenFromCamera,
      resolveUndersideTechnicPlateCallout,
    } = await import('../calloutCraft');
    const { PLI_TECHNIC_PLATE_THUMB_EL, PLI_THUMB_AZ } = await import('../pliProportional');

    const upright = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const inverted = [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const bottomCam = { az: 35, el: -30, side: 'bottom' as const };
    const topCam = { az: 35, el: 30, side: 'top' as const };

    // Upright plate's top face is hidden from a flipped bottom camera, visible from a top camera
    expect(isPartTopFaceHiddenFromCamera(upright, bottomCam)).toBe(true);
    expect(isPartTopFaceHiddenFromCamera(upright, topCam)).toBe(false);
    // Inverted plate's top face is hidden from a top camera, visible from a bottom camera
    expect(isPartTopFaceHiddenFromCamera(inverted, topCam)).toBe(true);
    expect(isPartTopFaceHiddenFromCamera(inverted, bottomCam)).toBe(false);

    // Bottom step placing a red 2x6 Technic plate alongside regular red plates -> highlights ONLY the Technic plate
    const bottomCallout = resolveUndersideTechnicPlateCallout(
      [
        { id: 'p_reg', p: '3795', c: 4, m: upright, name: 'Plate 2×6' },
        { id: 'p_1x6', p: '3666', c: 4, m: upright, name: 'Plate 1×6' },
        { id: 'p_tech', p: '32001', c: 4, m: upright, name: 'Technic Plate 2×6', shape: 'technic_plate' },
      ],
      bottomCam,
    );
    expect(bottomCallout).not.toBeNull();
    expect(bottomCallout!.kind).toBe('technic_plate_highlight');
    expect(bottomCallout!.isSynthetic).toBe(true);
    expect(bottomCallout!.name).toBe('Technic Plate 2×6');
    expect(bottomCallout!.repeatCount).toBe(1);
    expect(bottomCallout!.az).toBe(PLI_THUMB_AZ);
    expect(bottomCallout!.el).toBe(PLI_TECHNIC_PLATE_THUMB_EL);
    expect(bottomCallout!.side).toBe('top');
    expect(bottomCallout!.buildParts).toHaveLength(1);
    expect(bottomCallout!.buildParts[0].p).toBe('32001');
    expect(bottomCallout!.buildParts[0].c).toBe(4);
    expect(bottomCallout!.targetPartIds).toEqual(['p_tech']);

    // Two identical Technic plates attached to bottom -> single upright buildPart with 2x repeat + both target IDs
    const pairCallout = resolveUndersideTechnicPlateCallout(
      [
        { id: 'tp1', p: '3709b', c: 0, m: upright, name: 'Technic Plate 2×4' },
        { id: 'tp2', p: '3709b.dat', c: 0, m: upright, name: 'Technic Plate 2×4' },
      ],
      bottomCam,
    );
    expect(pairCallout).not.toBeNull();
    expect(pairCallout!.repeatCount).toBe(2);
    expect(pairCallout!.buildParts).toHaveLength(1);
    expect(pairCallout!.targetPartIds).toEqual(['tp1', 'tp2']);

    // Two distinct Technic plate SKUs -> shows both side-by-side and targets both
    const multiSkuCallout = resolveUndersideTechnicPlateCallout(
      [
        { id: 'tp_red', p: '32001', c: 4, m: upright, name: 'Technic Plate 2×6' },
        { id: 'tp_blk', p: '3709b', c: 0, m: upright, name: 'Technic Plate 2×4' },
      ],
      bottomCam,
    );
    expect(multiSkuCallout).not.toBeNull();
    expect(multiSkuCallout!.name).toBe('Technic Plates');
    expect(multiSkuCallout!.repeatCount).toBe(1);
    expect(multiSkuCallout!.buildParts).toHaveLength(2);
    expect(multiSkuCallout!.targetPartIds).toEqual(['tp_red', 'tp_blk']);

    // Top-side step placing upright Technic plates -> top holes already visible -> no callout
    expect(
      resolveUndersideTechnicPlateCallout(
        [{ id: 'tp_top', p: '32001', c: 4, m: upright, name: 'Technic Plate 2×6' }],
        topCam,
      ),
    ).toBeNull();

    // Bottom step with only regular plates -> no callout
    expect(
      resolveUndersideTechnicPlateCallout(
        [{ id: 'reg_bot', p: '3795', c: 4, m: upright, name: 'Plate 2×6' }],
        bottomCam,
      ),
    ).toBeNull();

    // Never overrides a step that already has a real inline subassembly callout
    expect(
      resolveUndersideTechnicPlateCallout(
        [{ id: 'tp_sub', p: '32001', c: 4, m: upright, name: 'Technic Plate 2×6' }],
        bottomCam,
        { hasExistingCallout: true },
      ),
    ).toBeNull();
  });

  it('projects 3D target part boxes into exact 2D visual-rect coordinates for orthogonal callout leaders', async () => {
    const { projectInlineCalloutLeaderTargets } = await import('../calloutCraft');

    // Simple identity orthographic MVP: world [-1..1] maps directly to NDC [-1..1]
    const identityMvp = [
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ];
    // Visual rect 200x100 at (120, 10) hosting a 100x100 square snapshot -> object-contain centered with ox=50, drawW=100, drawH=100
    const targets = projectInlineCalloutLeaderTargets({
      visualRect: { x: 120, y: 10, w: 200, h: 100 },
      snapW: 100,
      snapH: 100,
      mvp: identityMvp,
      targetBoxes: [
        { min: [0.4, -0.6, 0], max: [0.6, -0.4, 0] }, // center (0.5, -0.5) -> ndc (0.5, -0.5)
      ],
    });
    expect(targets).toHaveLength(1);
    // x = 120 + 50 + (0.5*0.5 + 0.5)*100 = 170 + 75 = 245
    // y = 10 + 0 + (0.5 - (-0.5)*0.5)*100 = 10 + 75 = 85
    expect(targets[0].x).toBeCloseTo(245, 3);
    expect(targets[0].y).toBeCloseTo(85, 3);

    // When calloutRect is above the part, target pulls toward the top rim facing the callout
    const rimTargets = projectInlineCalloutLeaderTargets({
      visualRect: { x: 120, y: 10, w: 200, h: 100 },
      calloutRect: { x: 200, y: 0, w: 80, h: 20 },
      snapW: 100,
      snapH: 100,
      mvp: identityMvp,
      targetBoxes: [
        { min: [0.4, -0.6, 0], max: [0.6, -0.4, 0] }, // y spans [80..90] in visualRect
      ],
    });
    expect(rimTargets[0].x).toBeCloseTo(245, 3);
    expect(rimTargets[0].y).toBeLessThan(85);
    expect(rimTargets[0].y).toBeGreaterThanOrEqual(80);

    // Graceful fallback when MVP is missing
    const fallback = projectInlineCalloutLeaderTargets({
      visualRect: { x: 120, y: 10, w: 200, h: 100 },
      mvp: null,
      targetBoxes: null,
      fallbackCount: 2,
    });
    expect(fallback).toHaveLength(2);
    expect(fallback[0].x).toBeGreaterThan(120);
    expect(fallback[1].x).toBeLessThan(320);
  });

  it('resolves one callout instance group per repeated submodel instance even with a merged companion base brick', async () => {
    const { resolveInlineCalloutInstanceGroups } = await import('../calloutCraft');

    const stepParts = [
      { id: 'base_2x10', p: '3006', c: 0, box: { min: [-100, 0, -20] as [number, number, number], max: [100, 24, 20] as [number, number, number] } },
      { id: 'b1_holder', p: '38339', c: 0, box: { min: [-90, 24, -20] as [number, number, number], max: [-30, 48, 20] as [number, number, number] } },
      { id: 'b1_w1', p: '38340', c: 0, box: { min: [-85, 8, -24] as [number, number, number], max: [-65, 36, 24] as [number, number, number] } },
      { id: 'b1_w2', p: '38340', c: 0, box: { min: [-55, 8, -24] as [number, number, number], max: [-35, 36, 24] as [number, number, number] } },
      { id: 'b2_holder', p: '38339', c: 0, box: { min: [30, 24, -20] as [number, number, number], max: [90, 48, 20] as [number, number, number] } },
      { id: 'b2_w1', p: '38340', c: 0, box: { min: [35, 8, -24] as [number, number, number], max: [55, 36, 24] as [number, number, number] } },
      { id: 'b2_w2', p: '38340', c: 0, box: { min: [65, 8, -24] as [number, number, number], max: [85, 36, 24] as [number, number, number] } },
    ];

    // Explicit instancePartIds: returns exactly the 2 bogie groups without the base brick
    const explicit = resolveInlineCalloutInstanceGroups(stepParts, {
      repeatCount: 2,
      instancePartIds: [
        ['b1_holder', 'b1_w1', 'b1_w2'],
        ['b2_holder', 'b2_w1', 'b2_w2'],
      ],
      buildParts: [{ p: '38339', c: 0 }, { p: '38340', c: 0 }, { p: '38340', c: 0 }],
    });
    expect(explicit).toHaveLength(2);
    expect(explicit[0].map((p) => p.id)).toEqual(['b1_holder', 'b1_w1', 'b1_w2']);
    expect(explicit[1].map((p) => p.id)).toEqual(['b2_holder', 'b2_w1', 'b2_w2']);

    // Legacy fallback without instancePartIds: SKU filtering excludes base_2x10 and connected components split the 2 bogies
    const fallback = resolveInlineCalloutInstanceGroups(stepParts, {
      repeatCount: 2,
      buildParts: [{ p: '38339', c: 0 }, { p: '38340', c: 0 }, { p: '38340', c: 0 }],
    });
    expect(fallback).toHaveLength(2);
    expect(fallback.flat().some((p) => p.id === 'base_2x10')).toBe(false);
    expect(fallback[0]).toHaveLength(3);
    expect(fallback[1]).toHaveLength(3);
  });

  it('selects callout arrow colors that contrast with both the pieces and the page background', async () => {
    const { resolveCalloutLeaderColor } = await import('../calloutCraft');

    // Black pieces on light sky-blue page: black text ink clashes -> switches to high-contrast crimson red
    expect(
      resolveCalloutLeaderColor({
        defaultColor: '#0f172a',
        pageBgColor: '#d6ecff',
        preferredArrowColor: '#dc2626',
        fallbackArrowColor: '#16a34a',
        pieceHexColors: ['#1e2126'],
      }),
    ).toBe('#dc2626');

    // Black + Red pieces on light sky-blue page: both black and red clash -> switches to emerald green
    expect(
      resolveCalloutLeaderColor({
        defaultColor: '#0f172a',
        pageBgColor: '#d6ecff',
        preferredArrowColor: '#dc2626',
        fallbackArrowColor: '#16a34a',
        pieceHexColors: ['#1e2126', '#c91a09'],
      }),
    ).toBe('#16a34a');

    // Bright yellow / light bluish gray pieces on light sky-blue page: crisp dark ink already contrasts well
    expect(
      resolveCalloutLeaderColor({
        defaultColor: '#0f172a',
        pageBgColor: '#d6ecff',
        preferredArrowColor: '#dc2626',
        fallbackArrowColor: '#16a34a',
        pieceHexColors: ['#f2cd37', '#a0a5a9'],
      }),
    ).toBe('#0f172a');

    // White pieces on Collector Black dark theme: white ink clashes -> switches to high-contrast crimson
    expect(
      resolveCalloutLeaderColor({
        defaultColor: '#ffffff',
        pageBgColor: '#000000',
        preferredArrowColor: '#dc2626',
        fallbackArrowColor: '#16a34a',
        pieceHexColors: ['#f6f7f9'],
      }),
    ).toBe('#dc2626');

    // Dark pieces on Collector Black dark theme: crisp white ink contrasts with both black bg and black pieces
    expect(
      resolveCalloutLeaderColor({
        defaultColor: '#ffffff',
        pageBgColor: '#000000',
        preferredArrowColor: '#dc2626',
        fallbackArrowColor: '#16a34a',
        pieceHexColors: ['#1e2126'],
      }),
    ).toBe('#ffffff');
  });

  it('targets each submodel instance floating slightly above its stud furthest from the camera', async () => {
    const { projectInlineCalloutLeaderTargets, routeOrthogonalLeaders } = await import('../calloutCraft');
    const { lookAtMat4, mulMat4, orthoMat4 } = await import('../../runtime/math3d');

    // Isometric camera at az=35 deg, el=30 deg looking at origin
    const az = (35 * Math.PI) / 180;
    const el = (30 * Math.PI) / 180;
    const dist = 400;
    const eye = [dist * Math.sin(az) * Math.cos(el), dist * Math.sin(el), dist * Math.cos(az) * Math.cos(el)];
    const mvp = mulMat4(orthoMat4(-200, 200, -150, 150, 10, 900), lookAtMat4(eye, [0, 0, 0], [0, 1, 0]));

    const visualRect = { x: 0, y: 120, w: 400, h: 300 };
    const calloutRect = { x: 120, y: 10, w: 160, h: 90 };

    // Two submodel instances, each with a front stud (+X,+Z, closer to camera) and a back stud (-X,-Z, furthest from camera)
    const inst1BackStud = { base: [-90, 24, -30] as [number, number, number], normal: [0, 1, 0] as [number, number, number], partId: 'i1' };
    const inst1FrontStud = { base: [-50, 24, 30] as [number, number, number], normal: [0, 1, 0] as [number, number, number], partId: 'i1' };
    const inst2BackStud = { base: [50, 24, -30] as [number, number, number], normal: [0, 1, 0] as [number, number, number], partId: 'i2' };
    const inst2FrontStud = { base: [90, 24, 30] as [number, number, number], normal: [0, 1, 0] as [number, number, number], partId: 'i2' };

    const targets = projectInlineCalloutLeaderTargets({
      visualRect,
      calloutRect,
      snapW: 400,
      snapH: 300,
      mvp,
      targetInstances: [
        {
          box: { min: [-100, 0, -40], max: [-40, 28, 40] },
          studs: [inst1FrontStud, inst1BackStud],
        },
        {
          box: { min: [40, 0, -40], max: [100, 28, 40] },
          studs: [inst2FrontStud, inst2BackStud],
        },
      ],
    });

    expect(targets).toHaveLength(2);

    // Helper to project a 3D stud tip to visualRect screen coords
    const projTip = (st: { base: [number, number, number]; normal: [number, number, number] }) => {
      const x = st.base[0] + st.normal[0] * 4;
      const y = st.base[1] + st.normal[1] * 4;
      const z = st.base[2] + st.normal[2] * 4;
      const cx = mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12];
      const cy = mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13];
      const cw = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
      return {
        x: visualRect.x + ((cx / cw) * 0.5 + 0.5) * visualRect.w,
        y: visualRect.y + (0.5 - (cy / cw) * 0.5) * visualRect.h,
      };
    };

    const tip1Back = projTip(inst1BackStud);
    const tip2Back = projTip(inst2BackStud);

    // Each target aligns horizontally with its back-most (furthest from camera) stud and floats strictly above the stud top
    expect(targets[0].x).toBeCloseTo(tip1Back.x, 1);
    expect(targets[0].y).toBeLessThan(tip1Back.y - 4);
    expect(targets[1].x).toBeCloseTo(tip2Back.x, 1);
    expect(targets[1].y).toBeLessThan(tip2Back.y - 4);

    // Routing from both a top-mounted and side-mounted callout produces 2 downward-pointing arrows
    const topPaths = routeOrthogonalLeaders(calloutRect, targets, { preferTopApproach: true });
    expect(topPaths).toHaveLength(2);
    expect(topPaths[0].tipDir).toEqual({ x: 0, y: 1 });
    expect(topPaths[1].tipDir).toEqual({ x: 0, y: 1 });

    const sideCallout = { x: 0, y: 140, w: 80, h: 100 };
    const sideTargets = targets.map((t) => ({ x: t.x + 120, y: t.y }));
    const sidePaths = routeOrthogonalLeaders(sideCallout, sideTargets, { preferTopApproach: true });
    expect(sidePaths).toHaveLength(2);
    expect(sidePaths[0].tipDir).toEqual({ x: 0, y: 1 });
    expect(sidePaths[1].tipDir).toEqual({ x: 0, y: 1 });

    // Camera-occluded interior stud under a lid (e.g. inside a treasure chest) must be skipped in favor of visible lid stud
    const occludedBaseStud = { base: [0, 4, -20] as [number, number, number], normal: [0, 1, 0] as [number, number, number], partId: 'chest_base' };
    const visibleLidStud = { base: [0, 32, -10] as [number, number, number], normal: [0, 1, 0] as [number, number, number], partId: 'chest_lid' };
    const chestTargets = projectInlineCalloutLeaderTargets({
      visualRect,
      calloutRect,
      snapW: 400,
      snapH: 300,
      mvp,
      targetInstances: [
        {
          box: { min: [-20, 0, -30], max: [20, 36, 30] },
          studs: [occludedBaseStud, visibleLidStud],
        },
      ],
      stepPartBoxes: [
        { partId: 'chest_base', min: [-20, 0, -30], max: [20, 20, 30] },
        { partId: 'chest_lid', min: [-20, 20, -30], max: [20, 36, 30] },
      ],
    });
    const tipLid = projTip(visibleLidStud);
    expect(chestTargets).toHaveLength(1);
    expect(chestTargets[0].x).toBeCloseTo(tipLid.x, 1);
    expect(chestTargets[0].y).toBeLessThan(tipLid.y - 4);
  });
});






