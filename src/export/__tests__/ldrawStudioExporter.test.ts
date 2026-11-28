import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import {
  buildLDrawMpd,
  buildLDrawMpdFilename,
  buildStudioIoArchive,
  buildStudioIoFilename,
  type ExportableManualModel,
} from '../ldrawStudioExporter';

const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const ROT_Y_90 = [0, 0, 1, 0, 1, 0, -1, 0, 0];

describe('ldrawStudioExporter', () => {
  it('builds safe .mpd and .io filenames from model titles', () => {
    expect(buildLDrawMpdFilename('Classic Red Car!')).toBe('Classic_Red_Car.mpd');
    expect(buildStudioIoFilename('Classic Red Car!')).toBe('Classic_Red_Car.io');
    expect(buildLDrawMpdFilename('')).toBe('manual.mpd');
    expect(buildStudioIoFilename(undefined)).toBe('manual.io');
  });

  it('exports calculated main steps with 0 STEP markers and exact inverse LDraw coordinates', () => {
    const model: ExportableManualModel = {
      title: 'Mini Tower',
      chapters: [
        {
          id: 'main',
          name: 'Main Build',
          kind: 'main',
          steps: [
            {
              id: 's1',
              num: 1,
              parts: [
                { id: 'p1', p: '3001', c: 4, x: 20, y: 24, z: -40, m: ID },
              ],
            },
            {
              id: 's2',
              num: 2,
              parts: [
                { id: 'p2', p: '3003.dat', c: 1, x: 20, y: 48, z: -40, m: ROT_Y_90 },
              ],
            },
          ],
        },
      ],
    };

    const mpd = buildLDrawMpd(model);
    expect(mpd).toContain('0 FILE Mini_Tower.ldr');
    // Inverse diag(1, -1, -1): (20, 24, -40) -> (20, -24, 40)
    expect(mpd).toContain('1 4 20 -24 40 1 0 0 0 1 0 0 0 1 3001.dat');
    expect(mpd).toContain('\n0 STEP\n');
    // ROT_Y_90 conjugated by diag(1, -1, -1): [0, 0, -1, 0, 1, 0, 1, 0, 0]
    expect(mpd).toContain('1 1 20 -48 40 0 0 -1 0 1 0 1 0 0 3003.dat');
    expect(mpd).toContain('0 NOFILE');
  });

  it('exports submodel chapters as reusable 0 FILE submodels with rigid-transform instances', () => {
    const model: ExportableManualModel = {
      title: 'Twin Wheel Cart',
      chapters: [
        {
          id: 'sub_wheel',
          name: 'Wheel Assembly',
          kind: 'submodel',
          repeatCount: 2,
          steps: [
            {
              id: 'sub_s1',
              num: 1,
              parts: [{ id: 'c1', p: '3001', c: 0, x: 0, y: 0, z: 0, m: ID }],
            },
            {
              id: 'sub_s2',
              num: 2,
              parts: [{ id: 'c2', p: '3024', c: 71, x: 0, y: 8, z: 0, m: ID }],
            },
          ],
        },
        {
          id: 'main',
          name: 'Main Build',
          kind: 'main',
          steps: [
            {
              id: 'm1',
              num: 1,
              parts: [{ id: 'base', p: '3020', c: 4, x: 0, y: 0, z: 0, m: ID }],
            },
            {
              id: 'm2',
              num: 2,
              attachedSubmodel: {
                id: 'sub_wheel_c0',
                subChapterId: 'sub_wheel',
                name: 'Wheel Assembly',
                repeatCount: 2,
              },
              parts: [
                // Instance 1 translated by (+40, 0, 0)
                { id: 'w1_1', p: '3001', c: 0, x: 40, y: 0, z: 0, m: ID },
                { id: 'w1_2', p: '3024', c: 71, x: 40, y: 8, z: 0, m: ID },
                // Instance 2 translated by (-40, 0, 0)
                { id: 'w2_1', p: '3001', c: 0, x: -40, y: 0, z: 0, m: ID },
                { id: 'w2_2', p: '3024', c: 71, x: -40, y: 8, z: 0, m: ID },
              ],
            },
          ],
        },
      ],
    };

    const mpd = buildLDrawMpd(model);
    // Root file references the single reusable Wheel_Assembly.ldr twice
    expect(mpd).toContain('1 16 40 0 0 1 0 0 0 1 0 0 0 1 Wheel_Assembly.ldr');
    expect(mpd).toContain('1 16 -40 0 0 1 0 0 0 1 0 0 0 1 Wheel_Assembly.ldr');
    // Submodel definition exists once with its internal 0 STEP
    const subMatches = mpd.match(/0 FILE Wheel_Assembly\.ldr/g) || [];
    expect(subMatches).toHaveLength(1);
    const subSection = mpd.slice(mpd.indexOf('0 FILE Wheel_Assembly.ldr'));
    expect(subSection).toContain('1 0 0 0 0 1 0 0 0 1 0 0 0 1 3001.dat');
    expect(subSection).toContain('\n0 STEP\n');
    expect(subSection).toContain('1 71 0 -8 0 1 0 0 0 1 0 0 0 1 3024.dat');
  });

  it('un-fuses composite assemblies, skips minifigure pose duplicates, and appends embedded .dat parts', () => {
    const model: ExportableManualModel = {
      title: 'Fig Scene',
      chapters: [
        {
          id: 'fig',
          name: 'Driver',
          kind: 'minifigure',
          steps: [
            {
              id: 'fig_build',
              isMinifigBuildStep: true,
              placedInMain: true,
              parts: [
                {
                  id: 'torso_asm',
                  p: 'asm_973_4',
                  c: 4,
                  x: 0,
                  y: 20,
                  z: 0,
                  m: ID,
                  children: [
                    { id: 't1', p: '973', c: 4, x: 0, y: 20, z: 0, m: ID },
                    { id: 'a1', p: '3818', c: 4, x: 10, y: 20, z: 0, m: ID },
                  ],
                },
              ],
            },
            {
              id: 'fig_pose',
              isMinifigPoseStep: true,
              parts: [{ id: 'torso_asm', p: 'asm_973_4', c: 4, x: 0, y: 20, z: 0, m: ID }],
            },
          ],
        },
        {
          id: 'main',
          name: 'Main Build',
          kind: 'main',
          steps: [
            {
              id: 'm1',
              parts: [
                {
                  id: 'torso_asm',
                  p: 'asm_973_4',
                  c: 4,
                  x: 0,
                  y: 20,
                  z: 0,
                  m: ID,
                  children: [
                    { id: 't1', p: '973', c: 4, x: 0, y: 20, z: 0, m: ID },
                    { id: 'a1', p: '3818', c: 4, x: 10, y: 20, z: 0, m: ID },
                  ],
                },
              ],
            },
          ],
        },
      ],
    };

    const embedded = new Map<string, string>([
      ['973', '0 Minifig Torso\n3 16 0 0 0 1 0 0 0 1 0'],
    ]);
    const mpd = buildLDrawMpd(model, { embeddedDatRaw: embedded });

    // Un-fused child parts emitted once (not synthetic asm_973_4)
    expect(mpd).not.toContain('asm_973_4');
    expect(mpd.match(/973\.dat/g)?.length).toBe(2); // 1 placement + 1 embedded 0 FILE 973.dat
    expect(mpd.match(/3818\.dat/g)?.length).toBe(1);
    expect(mpd).toContain('0 FILE 973.dat');
    expect(mpd).toContain('3 16 0 0 0 1 0 0 0 1 0');
  });

  it('packages a valid BrickLink Studio .io archive containing model.ldr and model2.ldr with IsSubModel tags', async () => {
    const model: ExportableManualModel = {
      title: 'Studio Export Test',
      chapters: [
        {
          id: 'sub_pod',
          name: 'Engine Pod',
          kind: 'submodel',
          repeatCount: 1,
          steps: [
            { id: 'ps1', parts: [{ id: 'pp1', p: '3001', c: 72, x: 0, y: 0, z: 0, m: ID }] },
          ],
        },
        {
          id: 'main',
          name: 'Main Build',
          kind: 'main',
          steps: [
            {
              id: 'ms1',
              attachedSubmodel: { subChapterId: 'sub_pod', name: 'Engine Pod', repeatCount: 1 },
              parts: [{ id: 'mp1', p: '3001', c: 72, x: 0, y: 0, z: 0, m: ID }],
            },
          ],
        },
      ],
    };

    const bytes = await buildStudioIoArchive(model);
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.byteLength).toBeGreaterThan(50);

    const zip = await JSZip.loadAsync(bytes);
    const m1 = await zip.file('model.ldr')?.async('string');
    const m2 = await zip.file('model2.ldr')?.async('string');
    expect(m1).toBeTruthy();
    expect(m2).toBeTruthy();
    expect(m1).not.toContain('0 IsSubModel True');
    expect(m2).toContain('0 FILE Engine_Pod.ldr');
    expect(m2).toContain('0 IsSubModel True');
  });
});
