export type LaunchFileKind = 'project' | 'theme' | 'model' | 'unsupported';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

export interface LaunchFileHandleLike {
  readonly name?: string;
  getFile(): Promise<File>;
}

export interface LaunchParamsLike {
  readonly targetURL?: string;
  readonly files?: ReadonlyArray<LaunchFileHandleLike>;
}

export interface LaunchQueueLike {
  setConsumer(consumer: (launchParams: LaunchParamsLike) => void | Promise<void>): void;
}

export interface PwaSupportOptions {
  isProd?: boolean;
  installButton?: HTMLButtonElement | null;
  onProjectFile: (file: File) => Promise<void> | void;
  onThemeFile: (file: File) => Promise<void> | void;
  onModelFile: (file: File) => Promise<void> | void;
  onToast?: (message: string) => void;
  win?: Window & { launchQueue?: LaunchQueueLike };
}

export interface PwaController {
  /** Signal that initial app session wiring has completed so queued launch files can be opened. */
  markReady: () => Promise<void>;
  /** Returns true when a deferred browser install prompt is currently available. */
  canPromptInstall: () => boolean;
  /** Triggers the deferred install prompt if available. */
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  /** Cleans up window event listeners (primarily for tests). */
  dispose: () => void;
}

const MODEL_LAUNCH_EXTS = new Set(['.io', '.ldr', '.mpd']);

export function classifyLaunchFileName(fileName: string): LaunchFileKind {
  const lower = String(fileName || '').trim().toLowerCase();
  if (!lower) return 'unsupported';
  if (lower.endsWith('.biw')) return 'project';
  if (lower.endsWith('.biwtheme')) return 'theme';
  const dotIdx = lower.lastIndexOf('.');
  if (dotIdx >= 0 && MODEL_LAUNCH_EXTS.has(lower.slice(dotIdx))) return 'model';
  return 'unsupported';
}

export function shouldBypassServiceWorkerRequest(params: {
  method: string;
  requestUrl: string;
  scopeOrigin: string;
  scopePathname: string;
  hasRangeHeader: boolean;
  mode?: string;
  isOnline?: boolean;
}): boolean {
  if (params.method.toUpperCase() !== 'GET') return true;
  if (params.hasRangeHeader) return true;
  if (params.mode === 'navigate' && params.isOnline !== false) return true;
  let parsed: URL;
  try {
    parsed = new URL(params.requestUrl);
  } catch {
    return true;
  }
  if (parsed.origin !== params.scopeOrigin) return true;
  const normalizedScope = params.scopePathname.endsWith('/')
    ? params.scopePathname
    : `${params.scopePathname}/`;
  if (!parsed.pathname.startsWith(normalizedScope)) return true;
  const relativePath = parsed.pathname.slice(normalizedScope.length);
  if (relativePath === 'parts-chunks' || relativePath.startsWith('parts-chunks/')) return true;
  if (relativePath === 'guide' || relativePath.startsWith('guide/')) return true;
  if (relativePath === 'sw.js') return true;
  return false;
}

export function isStandaloneDisplayMode(win: Window = window): boolean {
  try {
    if (win.matchMedia?.('(display-mode: standalone)').matches) return true;
  } catch {
    // Ignore matchMedia errors in non-browser environments.
  }
  return Boolean((win.navigator as Navigator & { standalone?: boolean } | undefined)?.standalone);
}

export function initPwaSupport(options: PwaSupportOptions): PwaController {
  const win = options.win ?? (window as Window & { launchQueue?: LaunchQueueLike });
  const installBtn = options.installButton ?? null;
  const isProd = options.isProd ?? Boolean((import.meta as ImportMeta & { env?: { PROD?: boolean } }).env?.PROD);

  let deferredPrompt: BeforeInstallPromptEvent | null = null;
  let isReady = false;
  let drainingQueue = false;
  const pendingLaunchFiles: File[] = [];

  const syncInstallButton = () => {
    if (!installBtn) return;
    const show = Boolean(deferredPrompt) && !isStandaloneDisplayMode(win);
    installBtn.classList.toggle('hidden', !show);
  };

  const handleBeforeInstallPrompt = (event: Event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    syncInstallButton();
  };

  const handleAppInstalled = () => {
    deferredPrompt = null;
    syncInstallButton();
    options.onToast?.('Brick Instruction Works installed.');
  };

  const promptInstall = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) return 'unavailable';
    const promptEvent = deferredPrompt;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice?.outcome === 'accepted') {
        deferredPrompt = null;
        syncInstallButton();
        return 'accepted';
      }
      return 'dismissed';
    } catch {
      deferredPrompt = null;
      syncInstallButton();
      return 'unavailable';
    }
  };

  const onInstallButtonClick = () => {
    void promptInstall();
  };

  const processLaunchFile = async (file: File) => {
    const kind = classifyLaunchFileName(file.name);
    if (kind === 'project') {
      await options.onProjectFile(file);
    } else if (kind === 'theme') {
      await options.onThemeFile(file);
    } else if (kind === 'model') {
      await options.onModelFile(file);
    } else {
      options.onToast?.(`Unsupported file type: ${file.name}`);
    }
  };

  const drainPendingLaunchFiles = async () => {
    if (!isReady || drainingQueue) return;
    drainingQueue = true;
    try {
      while (pendingLaunchFiles.length > 0) {
        const nextFile = pendingLaunchFiles.shift();
        if (!nextFile) continue;
        try {
          await processLaunchFile(nextFile);
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : 'Could not open launched file.';
          options.onToast?.(message);
        }
      }
    } finally {
      drainingQueue = false;
    }
  };

  win.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  win.addEventListener('appinstalled', handleAppInstalled);
  if (installBtn) {
    installBtn.addEventListener('click', onInstallButtonClick);
    syncInstallButton();
  }

  // Register Web File Handling API consumer (desktop installed PWAs).
  if (win.launchQueue && typeof win.launchQueue.setConsumer === 'function') {
    win.launchQueue.setConsumer(async (launchParams) => {
      const handles = launchParams?.files;
      if (!handles || handles.length === 0) return;
      for (const handle of handles) {
        try {
          const file = await handle.getFile();
          if (file) pendingLaunchFiles.push(file);
        } catch {
          // Ignore unreadable handle entries.
        }
      }
      if (isReady) {
        await drainPendingLaunchFiles();
      }
    });
  }

  // Register production Service Worker (relative ./sw.js for root and subpath deployments).
  const protocol = win.location?.protocol || '';
  const canRegisterSw =
    isProd &&
    (protocol === 'https:' || protocol === 'http:') &&
    Boolean(win.navigator?.serviceWorker && typeof win.navigator.serviceWorker.register === 'function');

  let swRegistration: ServiceWorkerRegistration | null = null;
  let reloadingForSwUpdate = false;
  const onVisibilityChange = () => {
    if (win.document?.visibilityState === 'visible' && swRegistration) {
      swRegistration.update().catch(() => {});
    }
  };
  const onControllerChange = () => {
    if (reloadingForSwUpdate) return;
    reloadingForSwUpdate = true;
    win.location?.reload?.();
  };

  if (canRegisterSw) {
    const hadController = Boolean(win.navigator.serviceWorker.controller);
    if (hadController && typeof win.navigator.serviceWorker.addEventListener === 'function') {
      win.navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    }
    const registerSw = () => {
      win.navigator.serviceWorker
        .register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then((reg) => {
          swRegistration = reg;
          reg.update().catch(() => {});
        })
        .catch(() => {
          // Non-fatal: app continues working normally without offline SW caching.
        });
    };
    win.document?.addEventListener?.('visibilitychange', onVisibilityChange);
    if (win.document?.readyState === 'complete') {
      registerSw();
    } else {
      win.addEventListener('load', registerSw, { once: true });
    }
  }

  return {
    markReady: async () => {
      isReady = true;
      await drainPendingLaunchFiles();
    },
    canPromptInstall: () => Boolean(deferredPrompt) && !isStandaloneDisplayMode(win),
    promptInstall,
    dispose: () => {
      win.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      win.removeEventListener('appinstalled', handleAppInstalled);
      win.document?.removeEventListener?.('visibilitychange', onVisibilityChange);
      if (canRegisterSw && typeof win.navigator.serviceWorker.removeEventListener === 'function') {
        win.navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      }
      if (installBtn) {
        installBtn.removeEventListener('click', onInstallButtonClick);
      }
    },
  };
}
