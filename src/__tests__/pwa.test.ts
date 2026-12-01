import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  classifyLaunchFileName,
  initPwaSupport,
  shouldBypassServiceWorkerRequest,
  type LaunchParamsLike,
} from '../runtime/pwa';

function createFakeButton() {
  const classes = new Set<string>(['hidden']);
  const listeners = new Map<string, Set<() => void>>();
  return {
    classList: {
      toggle(name: string, force?: boolean) {
        if (force === undefined) {
          if (classes.has(name)) {
            classes.delete(name);
            return false;
          }
          classes.add(name);
          return true;
        }
        if (force) classes.add(name);
        else classes.delete(name);
        return force;
      },
      contains(name: string) {
        return classes.has(name);
      },
    },
    addEventListener(type: string, fn: () => void) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
    removeEventListener(type: string, fn: () => void) {
      listeners.get(type)?.delete(fn);
    },
    click() {
      for (const fn of listeners.get('click') ?? []) fn();
    },
  } as unknown as HTMLButtonElement & { click: () => void };
}

function createFakeWindow(options: { standalone?: boolean; registerSw?: ReturnType<typeof vi.fn> } = {}) {
  const listeners = new Map<string, Set<(e: Event) => void>>();
  let launchConsumer: ((params: LaunchParamsLike) => void | Promise<void>) | null = null;

  const win = {
    location: { protocol: 'https:' },
    document: { readyState: 'complete' },
    navigator: {
      standalone: Boolean(options.standalone),
      serviceWorker: options.registerSw ? { register: options.registerSw } : undefined,
    },
    matchMedia: (query: string) => ({
      matches: Boolean(options.standalone) && query.includes('standalone'),
    }),
    launchQueue: {
      setConsumer(consumer: (params: LaunchParamsLike) => void | Promise<void>) {
        launchConsumer = consumer;
      },
    },
    addEventListener(type: string, fn: (e: Event) => void) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
    removeEventListener(type: string, fn: (e: Event) => void) {
      listeners.get(type)?.delete(fn);
    },
    dispatch(type: string, event: Event) {
      for (const fn of listeners.get(type) ?? []) fn(event);
    },
    triggerLaunch(params: LaunchParamsLike) {
      return launchConsumer?.(params);
    },
  };

  return win;
}

describe('PWA manifest and static icons', () => {
  const publicDir = path.resolve(process.cwd(), 'public');
  const manifestPath = path.join(publicDir, 'site.webmanifest');

  it('provides a valid relative-path Web App Manifest with icons and file_handlers', () => {
    const raw = fs.readFileSync(manifestPath, 'utf8');
    const manifest = JSON.parse(raw);

    expect(manifest.name).toBe('Brick Instruction Works');
    expect(manifest.start_url).toBe('./');
    expect(manifest.scope).toBe('./');
    expect(manifest.display).toBe('standalone');
    expect(Array.isArray(manifest.icons)).toBe(true);

    const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect(manifest.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true);

    for (const icon of manifest.icons) {
      expect(icon.src.startsWith('./')).toBe(true);
      const diskPath = path.resolve(publicDir, icon.src);
      expect(fs.existsSync(diskPath)).toBe(true);
    }

    expect(fs.existsSync(path.join(publicDir, 'apple-touch-icon.png'))).toBe(true);

    const handler = manifest.file_handlers?.[0];
    expect(handler?.action).toBe('./');
    const allExts = Object.values(handler?.accept ?? {}).flat();
    expect(allExts).toEqual(expect.arrayContaining(['.biw', '.biwtheme', '.io', '.ldr', '.mpd']));
  });
});

describe('classifyLaunchFileName', () => {
  it('classifies supported project, theme, and model extensions case-insensitively', () => {
    expect(classifyLaunchFileName('MyTrain.BIW')).toBe('project');
    expect(classifyLaunchFileName('custom-style.biwtheme')).toBe('theme');
    expect(classifyLaunchFileName('LRV4.io')).toBe('model');
    expect(classifyLaunchFileName('station.LDR')).toBe('model');
    expect(classifyLaunchFileName('modular.mpd')).toBe('model');
    expect(classifyLaunchFileName('readme.txt')).toBe('unsupported');
    expect(classifyLaunchFileName('')).toBe('unsupported');
  });
});

describe('shouldBypassServiceWorkerRequest', () => {
  const base = {
    method: 'GET',
    scopeOrigin: 'https://star4z.github.io',
    scopePathname: '/Brick-Instruction-Creator/',
    hasRangeHeader: false,
  };

  it('bypasses non-GET, Range requests, cross-origin, out-of-scope, sw.js, and parts-chunks', () => {
    expect(shouldBypassServiceWorkerRequest({ ...base, method: 'POST', requestUrl: 'https://star4z.github.io/Brick-Instruction-Creator/index.html' })).toBe(true);
    expect(shouldBypassServiceWorkerRequest({ ...base, hasRangeHeader: true, requestUrl: 'https://star4z.github.io/Brick-Instruction-Creator/assets/app.js' })).toBe(true);
    expect(shouldBypassServiceWorkerRequest({ ...base, requestUrl: 'https://library.ldraw.org/library/official/parts/3001.dat' })).toBe(true);
    expect(shouldBypassServiceWorkerRequest({ ...base, requestUrl: 'https://star4z.github.io/other-app/index.html' })).toBe(true);
    expect(shouldBypassServiceWorkerRequest({ ...base, requestUrl: 'https://star4z.github.io/Brick-Instruction-Creator/parts-chunks/pack-0.bin' })).toBe(true);
    expect(shouldBypassServiceWorkerRequest({ ...base, requestUrl: 'https://star4z.github.io/Brick-Instruction-Creator/guide/' })).toBe(true);
    expect(shouldBypassServiceWorkerRequest({ ...base, requestUrl: 'https://star4z.github.io/Brick-Instruction-Creator/sw.js' })).toBe(true);
  });

  it('allows same-origin in-scope GET app shell, hashed assets, icons, and parts-catalog', () => {
    expect(shouldBypassServiceWorkerRequest({ ...base, requestUrl: 'https://star4z.github.io/Brick-Instruction-Creator/' })).toBe(false);
    expect(shouldBypassServiceWorkerRequest({ ...base, requestUrl: 'https://star4z.github.io/Brick-Instruction-Creator/assets/index-abc.js' })).toBe(false);
    expect(shouldBypassServiceWorkerRequest({ ...base, requestUrl: 'https://star4z.github.io/Brick-Instruction-Creator/parts-catalog/catalog.json' })).toBe(false);
  });
});

describe('initPwaSupport', () => {
  it('reveals install button on beforeinstallprompt, prompts on click, and hides on accept/install', async () => {
    const win = createFakeWindow();
    const btn = createFakeButton();
    const toasts: string[] = [];

    const controller = initPwaSupport({
      isProd: false,
      installButton: btn,
      onProjectFile: vi.fn(),
      onThemeFile: vi.fn(),
      onModelFile: vi.fn(),
      onToast: (m) => toasts.push(m),
      win: win as unknown as Window,
    });

    expect(btn.classList.contains('hidden')).toBe(true);
    expect(controller.canPromptInstall()).toBe(false);

    const promptFn = vi.fn().mockResolvedValue(undefined);
    const fakeEvent = {
      preventDefault: vi.fn(),
      prompt: promptFn,
      userChoice: Promise.resolve({ outcome: 'accepted' as const, platform: 'web' }),
    } as unknown as Event;

    win.dispatch('beforeinstallprompt', fakeEvent);
    expect(btn.classList.contains('hidden')).toBe(false);
    expect(controller.canPromptInstall()).toBe(true);

    const outcome = await controller.promptInstall();
    expect(promptFn).toHaveBeenCalledTimes(1);
    expect(outcome).toBe('accepted');
    expect(btn.classList.contains('hidden')).toBe(true);

    win.dispatch('appinstalled', {} as Event);
    expect(toasts).toContain('Brick Instruction Works installed.');
    controller.dispose();
  });

  it('queues launchQueue files until markReady and routes them to the right handlers', async () => {
    const win = createFakeWindow();
    const onProjectFile = vi.fn();
    const onThemeFile = vi.fn();
    const onModelFile = vi.fn();
    const onToast = vi.fn();

    const controller = initPwaSupport({
      isProd: false,
      onProjectFile,
      onThemeFile,
      onModelFile,
      onToast,
      win: win as unknown as Window,
    });

    const projectFile = new File(['{}'], 'tram.biw', { type: 'application/json' });
    const themeFile = new File(['{}'], 'retro.biwtheme', { type: 'application/json' });
    const modelFile = new File(['0 test'], 'house.ldr', { type: 'text/plain' });

    await win.triggerLaunch({
      files: [
        { getFile: async () => projectFile },
        { getFile: async () => themeFile },
        { getFile: async () => modelFile },
      ],
    });

    // Queued until app startup completes
    expect(onProjectFile).not.toHaveBeenCalled();
    expect(onThemeFile).not.toHaveBeenCalled();
    expect(onModelFile).not.toHaveBeenCalled();

    await controller.markReady();

    expect(onProjectFile).toHaveBeenCalledWith(projectFile);
    expect(onThemeFile).toHaveBeenCalledWith(themeFile);
    expect(onModelFile).toHaveBeenCalledWith(modelFile);
    expect(onToast).not.toHaveBeenCalled();
    controller.dispose();
  });

  it('registers ./sw.js in production builds and skips registration in dev mode', () => {
    const registerProd = vi.fn().mockResolvedValue({});
    const prodWin = createFakeWindow({ registerSw: registerProd });
    const prodCtrl = initPwaSupport({
      isProd: true,
      onProjectFile: vi.fn(),
      onThemeFile: vi.fn(),
      onModelFile: vi.fn(),
      win: prodWin as unknown as Window,
    });
    expect(registerProd).toHaveBeenCalledWith('./sw.js', { scope: './', updateViaCache: 'none' });
    prodCtrl.dispose();

    const registerDev = vi.fn().mockResolvedValue({});
    const devWin = createFakeWindow({ registerSw: registerDev });
    const devCtrl = initPwaSupport({
      isProd: false,
      onProjectFile: vi.fn(),
      onThemeFile: vi.fn(),
      onModelFile: vi.fn(),
      win: devWin as unknown as Window,
    });
    expect(registerDev).not.toHaveBeenCalled();
    devCtrl.dispose();
  });
});
