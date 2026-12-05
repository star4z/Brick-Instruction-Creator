import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildConnectivityGraph } from '../connectivity';
import { parseLDrawSource } from '../ldrawParser';
import { generateInstructionPlan } from '../stepGenerator';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES_DIR = path.resolve(__dirname, '../../../e2e/fixtures/regression');

function loadAndPlan(filename: string) {
  const source = fs.readFileSync(path.join(FIXTURES_DIR, filename), 'utf8');
  const model = parseLDrawSource(source, filename, 'ldr');
  const graph = buildConnectivityGraph(model.parts);
  const plan = generateInstructionPlan(model, graph, 'standard', 'regenerate_all', {});

  // Map each part ID -> chronological step order index across all chapters
  const stepOrderByPartId = new Map<string, number>();
  let seq = 0;
  for (const ch of plan.chapters) {
    for (const stepId of ch.stepIds) {
      const step = plan.steps[stepId];
      const added = [
        ...step.partIds,
        ...step.attachedSubassemblyIds.flatMap(
          (subId) => plan.subassemblies[subId]?.instancePartIdGroups.flat() ?? [],
        ),
      ];
      for (const pid of added) {
        if (!stepOrderByPartId.has(pid)) {
          stepOrderByPartId.set(pid, seq);
        }
      }
      seq++;
    }
  }

  return { model, graph, plan, stepOrderByPartId };
}

describe('Regression Fixture Engine Invariants (e2e/fixtures/regression/)', () => {
  it('technic-axle-liftarm-assembly.ldr: all parts connect with zero floating warnings and valid build order', () => {
    const { model, graph, plan, stepOrderByPartId } = loadAndPlan('technic-axle-liftarm-assembly.ldr');

    expect(model.hasExistingSteps).toBe(false);
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(plan.chapters.length).toBeGreaterThan(0);

    // Every part in the model must be placed
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    // Base plate must be placed before or with the Technic bricks and axle/liftarm
    const basePlate = model.parts.find((p) => p.partId.toLowerCase() === '3031')!;
    const liftarm = model.parts.find((p) => p.partId.toLowerCase() === '32316')!;
    const axle = model.parts.find((p) => p.partId.toLowerCase() === '3705')!;
    expect(stepOrderByPartId.get(basePlate.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(liftarm.id)!);
    expect(stepOrderByPartId.get(basePlate.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(axle.id)!);
  });

  it('technic-plate-vs-standard-plate.ldr: preserves distinct part IDs for Technic plates vs identical-footprint standard plates', () => {
    const { model, graph, plan, stepOrderByPartId } = loadAndPlan('technic-plate-vs-standard-plate.ldr');

    expect(model.hasExistingSteps).toBe(false);
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    // Verify all 4 plate types remain distinct in the generated step parts
    const partIds = new Set(model.parts.map((p) => p.partId.toLowerCase()));
    expect(partIds.has('3020')).toBe(true);
    expect(partIds.has('3709b')).toBe(true);
    expect(partIds.has('3795')).toBe(true);
    expect(partIds.has('32001')).toBe(true);

    // Every step's part list must keep Technic plate partIds distinct from standard plate partIds
    const allStepPartIds = Object.values(plan.steps).flatMap((s) => s.partIds);
    const placedPartTypes = new Set(
      allStepPartIds.map((id) => model.parts.find((p) => p.id === id)?.partId.toLowerCase()),
    );
    expect(placedPartTypes.has('3020')).toBe(true);
    expect(placedPartTypes.has('3709b')).toBe(true);
    expect(placedPartTypes.has('3795')).toBe(true);
    expect(placedPartTypes.has('32001')).toBe(true);
  });

  it('snot-wall-brick-with-hanging-tiles.ldr: SNOT wall brick is placed before capping lintel and before/with hanging tiles', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('snot-wall-brick-with-hanging-tiles.ldr');

    expect(model.hasExistingSteps).toBe(false);
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    const snotBrick = model.parts.find((p) => p.partId.toLowerCase() === '11211')!;
    const lintelBrick = model.parts.find((p) => p.partId.toLowerCase() === '3010')!;
    const hangingPlate = model.parts.find((p) => p.partId.toLowerCase() === '3023')!;
    const hangingTile = model.parts.find((p) => p.partId.toLowerCase() === '2431')!;

    const snotStep = stepOrderByPartId.get(snotBrick.id)!;
    const lintelStep = stepOrderByPartId.get(lintelBrick.id)!;
    const hangingPlateStep = stepOrderByPartId.get(hangingPlate.id)!;
    const hangingTileStep = stepOrderByPartId.get(hangingTile.id)!;

    // Critical invariant: SNOT brick must NOT be pulled out of the wall after the capping lintel
    expect(snotStep).toBeLessThanOrEqual(lintelStep);
    // Hanging appendage pieces must attach on or after the SNOT brick
    expect(hangingPlateStep).toBeGreaterThanOrEqual(snotStep);
    expect(hangingTileStep).toBeGreaterThanOrEqual(hangingPlateStep);
  });

  it('umbrella-cap-vertical-occlusion.ldr: lower 2x2 plate is placed before or with the wider 4x4 umbrella cap', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('umbrella-cap-vertical-occlusion.ldr');
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    const innerPlate = model.parts.find((p) => p.partId.toLowerCase() === '3022')!;
    const upperCap = model.parts
      .filter((p) => p.partId.toLowerCase() === '3031')
      .sort((a, b) => b.position[1] - a.position[1])[0]!;
    const topBrick = model.parts.find((p) => p.partId.toLowerCase() === '3003')!;

    expect(stepOrderByPartId.get(innerPlate.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(upperCap.id)!);
    expect(stepOrderByPartId.get(upperCap.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(topBrick.id)!);
  });

  it('enclosed-cavity-sandwich.ldr: interior cavity brick is placed before or with the capping roof plate', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('enclosed-cavity-sandwich.ldr');
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    const interiorBrick = model.parts.find((p) => p.partId.toLowerCase() === '3003')!;
    const roofPlate = model.parts
      .filter((p) => p.partId.toLowerCase() === '3031')
      .sort((a, b) => b.position[1] - a.position[1])[0]!;
    expect(stepOrderByPartId.get(interiorBrick.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(roofPlate.id)!);
  });

  it('hinged-flap-assembly.ldr: hinge base precedes or matches hinge top and flap plate', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('hinged-flap-assembly.ldr');
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    const hingeBase = model.parts.find((p) => p.partId.toLowerCase() === '3937')!;
    const hingeTop = model.parts.find((p) => p.partId.toLowerCase() === '3938')!;
    const flapPlate = model.parts.find((p) => p.partId.toLowerCase() === '3020')!;
    expect(stepOrderByPartId.get(hingeBase.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(hingeTop.id)!);
    expect(stepOrderByPartId.get(hingeTop.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(flapPlate.id)!);
  });

  it('concave-arch-cutout.ldr: interior plates under arch connect to baseplate with zero floating warnings', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('concave-arch-cutout.ldr');
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    const arch = model.parts.find((p) => p.partId.toLowerCase() === '6182')!;
    const capBrick = model.parts.find((p) => p.partId.toLowerCase() === '3010')!;
    expect(stepOrderByPartId.get(arch.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(capBrick.id)!);
  });

  it('detachable-tiled-roof.ldr: tiled rim walls precede or match the removable roof plate', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('detachable-tiled-roof.ldr');
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    const roofPlate = model.parts
      .filter((p) => p.partId.toLowerCase() === '3031')
      .sort((a, b) => b.position[1] - a.position[1])[0]!;
    const wallTiles = model.parts.filter((p) => ['2431', '3069b'].includes(p.partId.toLowerCase()));
    expect(wallTiles.length).toBe(4);
    for (const tile of wallTiles) {
      expect(stepOrderByPartId.get(tile.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(roofPlate.id)!);
    }
  });

  it('dark-bricks-and-red-arrow-contrast.ldr: stacked dark and red layers build bottom-up with zero floating warnings', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('dark-bricks-and-red-arrow-contrast.ldr');
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    const basePlate = model.parts.find((p) => p.partId.toLowerCase() === '3020' && p.position[1] === 0)!;
    const topBricks = model.parts.filter((p) => p.partId.toLowerCase() === '3003');
    for (const top of topBricks) {
      expect(stepOrderByPartId.get(basePlate.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(top.id)!);
    }
  });

  it('minifig-exploded-callout.ldr: places all minifigure and companion stand parts cleanly', () => {
    const { model, stepOrderByPartId } = loadAndPlan('minifig-exploded-callout.ldr');
    expect(stepOrderByPartId.size).toBe(model.parts.length);
  });

  it('inline-micro-subassembly-prop.ldr: places treasure chest base, enclosed tile, and lid cleanly with zero floating warnings', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('inline-micro-subassembly-prop.ldr');
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    const chestBase = model.parts.find((p) => p.partId.toLowerCase() === '4738a')!;
    const chestLid = model.parts.find((p) => p.partId.toLowerCase() === '4739a')!;
    expect(stepOrderByPartId.get(chestBase.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(chestLid.id)!);
  });

  it('inverted-slope-submodel-arrow.ldr: all parts connect with zero floating warnings and preserve 3665 inverted slopes', () => {
    const { model, graph, plan, stepOrderByPartId } = loadAndPlan('inverted-slope-submodel-arrow.ldr');

    expect(model.hasExistingSteps).toBe(false);
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(plan.chapters.length).toBeGreaterThan(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    const slopes = model.parts.filter((p) => p.partId.toLowerCase() === '3665');
    expect(slopes).toHaveLength(8);
    for (const s of slopes) {
      expect(stepOrderByPartId.has(s.id)).toBe(true);
    }
  });

  it('hanging-cantilever-subassembly.ldr: connects elevated hanging plate, curved corner bricks, and red anchor plate with zero floating warnings', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('hanging-cantilever-subassembly.ldr');
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    const redAnchor = model.parts.find((p) => p.partId.toLowerCase() === '3020')!;
    const blackPlate = model.parts.find((p) => p.partId.toLowerCase() === '60474')!;
    const curvedBricks = model.parts.filter((p) => p.partId.toLowerCase() === '85080');
    expect(curvedBricks).toHaveLength(2);

    const anchorStep = stepOrderByPartId.get(redAnchor.id)!;
    const plateStep = stepOrderByPartId.get(blackPlate.id)!;
    expect(anchorStep).toBeLessThanOrEqual(plateStep);
    for (const cb of curvedBricks) {
      expect(plateStep).toBeLessThanOrEqual(stepOrderByPartId.get(cb.id)!);
    }
  });

  it('single-base-repeated-wheel-hubs.ldr: connects cleanly with zero floating warnings and places all base + repeated sub-assembly parts', () => {
    const { model, graph, plan, stepOrderByPartId } = loadAndPlan('single-base-repeated-wheel-hubs.ldr');

    expect(model.hasExistingSteps).toBe(false);
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(plan.chapters.length).toBeGreaterThan(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    // Base brick (3007) must be placed before or with the upper plates (3031, 3034)
    const baseBrick = model.parts.find((p) => p.partId.toLowerCase() === '3007')!;
    const upperPlate = model.parts.find((p) => p.partId.toLowerCase() === '3031')!;
    const topPlate = model.parts.find((p) => p.partId.toLowerCase() === '3034')!;
    expect(stepOrderByPartId.get(baseBrick.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(upperPlate.id)!);
    expect(stepOrderByPartId.get(upperPlate.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(topPlate.id)!);
  });

  it('arrow-overlapping-2x2-hanging-bracket.ldr: places vertical 2x4 plate and both 44728 hanging brackets cleanly', () => {
    const { model, stepOrderByPartId } = loadAndPlan('arrow-overlapping-2x2-hanging-bracket.ldr');
    expect(model.hasExistingSteps).toBe(false);
    expect(stepOrderByPartId.size).toBe(model.parts.length);
    expect(model.parts.filter((p) => p.partId.toLowerCase() === '44728')).toHaveLength(2);
    expect(model.parts.filter((p) => p.partId.toLowerCase() === '3020')).toHaveLength(1);
  });

  it('arrow-tip-shortened-recessed-pocket.ldr: connects recessed pocket bricks behind foreground wall with zero floating warnings', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('arrow-tip-shortened-recessed-pocket.ldr');
    expect(model.hasExistingSteps).toBe(false);
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);
  });

  it('technic-coupler-seated-axle.ldr: connects liftarm, towball-axle, headless 4L axle, and retaining bush cleanly', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('technic-coupler-seated-axle.ldr');
    expect(model.hasExistingSteps).toBe(false);
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);
  });

  it('baseplate-32x32-complete-studs.ldr: connects bricks cleanly onto 32x32 baseplate with zero floating warnings', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('baseplate-32x32-complete-studs.ldr');
    expect(model.hasExistingSteps).toBe(false);
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);
    const baseplate = model.parts.find((p) => p.partId.toLowerCase() === '3811')!;
    expect(stepOrderByPartId.get(baseplate.id)).toBe(0);
  });

  it('repeated-black-submodel-callout-arrows.ldr: places black base brick and both identical black wheel-holder submodels cleanly', () => {
    const { model, stepOrderByPartId } = loadAndPlan('repeated-black-submodel-callout-arrows.ldr');
    expect(model.hasExistingSteps).toBe(false);
    expect(stepOrderByPartId.size).toBe(model.parts.length);
    expect(model.parts.filter((p) => p.partId.toLowerCase() === '38339')).toHaveLength(2);
    expect(model.parts.filter((p) => p.partId.toLowerCase() === '38340')).toHaveLength(4);
    expect(model.parts.filter((p) => p.partId.toLowerCase() === '3006')).toHaveLength(1);
  });

  it('minifig-open-cabin-camera.ldr: builds elongated open cabin with zero floating warnings and places minifigure cleanly inside', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('minifig-open-cabin-camera.ldr');
    expect(model.hasExistingSteps).toBe(false);
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);

    const floorPlates = model.parts.filter((p) => p.partId.toLowerCase() === '3958');
    const minifigLegs = model.parts.find((p) => p.partId.toLowerCase() === '970c00')!;
    const minifigHead = model.parts.find((p) => p.partId.toLowerCase() === '3626c')!;
    expect(floorPlates).toHaveLength(3);
    expect(minifigLegs).toBeDefined();
    expect(minifigHead).toBeDefined();
    for (const fp of floorPlates) {
      expect(stepOrderByPartId.get(fp.id)!).toBeLessThanOrEqual(stepOrderByPartId.get(minifigLegs.id)!);
    }
  });

  it('rod-with-1to1-callout.ldr: connects 4L bar in C-clips with zero floating warnings', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('rod-with-1to1-callout.ldr');
    expect(model.hasExistingSteps).toBe(false);
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);
  });

  it('clip-on-bar-attachment.ldr: places handle bar and snapping C-clip cleanly', () => {
    const { model, stepOrderByPartId } = loadAndPlan('clip-on-bar-attachment.ldr');
    expect(model.hasExistingSteps).toBe(false);
    expect(stepOrderByPartId.size).toBe(model.parts.length);
    expect(model.parts.filter((p) => p.partId.toLowerCase() === '2540')).toHaveLength(1);
    expect(model.parts.filter((p) => p.partId.toLowerCase() === '15712')).toHaveLength(1);
  });

  it('hinged-piece-rotate-after-placing.ldr: connects base, angled hinge top, and flap plate cleanly', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('hinged-piece-rotate-after-placing.ldr');
    expect(model.hasExistingSteps).toBe(false);
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);
  });

  it('standalone-submodel-pages.ldr: connects baseplate and both 10-part repeated towers cleanly', () => {
    const { model, graph, stepOrderByPartId } = loadAndPlan('standalone-submodel-pages.ldr');
    expect(model.hasExistingSteps).toBe(false);
    expect(graph.floatingWarnings).toHaveLength(0);
    expect(stepOrderByPartId.size).toBe(model.parts.length);
  });
});


