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
});
