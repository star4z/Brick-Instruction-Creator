import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  enforceStepPartConstraints,
  findStepConstraintConflict,
  partitionByStepConstraints,
  partsConflictInStep,
} from '../stepConstraints';

const info = (p: any) => ({ partId: p.p, colorId: p.c });
const tech = { p: '32001', c: 4 };
const plate = { p: '3795', c: 4 };
const otherColor = { p: '3795', c: 0 };
const pin = { p: '2780', c: 0 };

describe('stepConstraints', () => {
  it('flags Technic plate vs solid plate of the same size and color', () => {
    expect(partsConflictInStep(info(tech), info(plate))).toBe(true);
    expect(partsConflictInStep(info(tech), info(otherColor))).toBe(false);
  });

  it('partitions conflicting parts into stable conflict-free groups', () => {
    const groups = partitionByStepConstraints([tech, pin, plate, otherColor], info);
    expect(groups).toEqual([[tech, pin, otherColor], [plate]]);
    for (const g of groups) expect(findStepConstraintConflict(g.map(info))).toBeNull();
  });

  it('splits violating plain steps and leaves clean/non-plain steps alone', () => {
    const clean = { id: 'a', parts: [plate, pin] };
    const bad = { id: 'b', parts: [tech, plate, pin], isSubmodelFinal: true, submodelRepeat: 2 };
    const attached = { id: 'c', parts: [tech, plate], attachedSubmodel: {} };
    const res = enforceStepPartConstraints<any>([clean, bad, attached], info);
    expect(res.changed).toBe(true);
    expect(res.steps.map((s) => s.id)).toEqual(['a', 'b', 'b_c1', 'c']);
    expect(res.steps[1].isSubmodelFinal).toBe(false);
    expect(res.steps[2].isSubmodelFinal).toBe(true);
    expect(res.steps[2].parts).toEqual([plate]);
    expect(enforceStepPartConstraints([clean], info).changed).toBe(false);
  });

  it('architecture: step-composition code only consults the central constraint registry', () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((f) => {
        const full = join(dir, f);
        if (statSync(full).isDirectory()) return f === '__tests__' ? [] : walk(full);
        return full.endsWith('.ts') ? [full] : [];
      });
    const offenders = walk(join(__dirname, '..', '..')).filter((f) => {
      if (f.endsWith('stepConstraints.ts')) return false;
      return /areAmbiguousSameColorCounterparts/.test(readFileSync(f, 'utf8'));
    });
    // dynamicStepSizer only re-exports it for backwards compatibility.
    expect(offenders.map((f) => f.split('/').pop())).toEqual(['dynamicStepSizer.ts']);
  });
});
