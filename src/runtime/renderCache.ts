import { createPixelBudgetCache, type PixelBudgetCacheOptions } from '../engine/pageRenderCache';

export interface CanvasRenderEntry {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
  readonly url: string;
  [key: string]: unknown;
}

export interface ManagedRenderCache<T extends CanvasRenderEntry = CanvasRenderEntry> {
  get(key: string): T | undefined;
  has(key: string): boolean;
  set(key: string, value: T): void;
  delete(key: string): boolean;
  clear(): void;
  bumpEpoch(): number;
  getEpoch(): number;
  size(): number;
  totalPixels(): number;
}

export interface MountRenderedCanvasOptions {
  className?: string;
  style?: string;
  alt?: string;
  attrs?: Record<string, string | number | boolean | null | undefined>;
}

export function captureOffscreenCanvas(srcCanvas: HTMLCanvasElement | null | undefined): HTMLCanvasElement {
  const w = Math.max(1, srcCanvas?.width || 1);
  const h = Math.max(1, srcCanvas?.height || 1);
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  if (ctx && srcCanvas && srcCanvas.width > 0 && srcCanvas.height > 0) {
    ctx.drawImage(srcCanvas, 0, 0);
  }
  return out;
}

export function createCanvasRenderResult<T extends Record<string, unknown> = Record<string, unknown>>(
  canvas: HTMLCanvasElement,
  extra: T = {} as T,
): CanvasRenderEntry & T {
  let cachedUrl: string | null = null;
  const extraW = typeof extra.w === 'number' ? extra.w : undefined;
  const extraH = typeof extra.h === 'number' ? extra.h : undefined;
  return {
    ...extra,
    canvas,
    w: extraW ?? (canvas?.width || 0),
    h: extraH ?? (canvas?.height || 0),
    get url() {
      if (cachedUrl === null) {
        cachedUrl = canvas && canvas.width > 0 && canvas.height > 0
          ? canvas.toDataURL('image/png')
          : '';
      }
      return cachedUrl;
    },
  };
}

let activeRenderPinSet: Set<unknown> | null = null;

export function pinRenderEntry<T>(entry: T): T {
  if (activeRenderPinSet && entry) activeRenderPinSet.add(entry);
  return entry;
}

export function withPinnedRenderPass<T>(fn: () => T): T {
  const prev = activeRenderPinSet;
  const next = prev || new Set<unknown>();
  activeRenderPinSet = next;
  try {
    return fn();
  } finally {
    activeRenderPinSet = prev;
  }
}

export function isRenderEntryUsable(entry: CanvasRenderEntry | null | undefined): entry is CanvasRenderEntry {
  return Boolean(entry && entry.canvas && entry.canvas.width > 0 && entry.canvas.height > 0);
}

export function canEvictRenderEntry(entry: CanvasRenderEntry | null | undefined): boolean {
  return !entry?.canvas?.isConnected && !(activeRenderPinSet && activeRenderPinSet.has(entry));
}

export function releaseRenderEntryCanvas(entry: CanvasRenderEntry | null | undefined): void {
  if (entry?.canvas && !entry.canvas.isConnected && !(activeRenderPinSet && activeRenderPinSet.has(entry))) {
    entry.canvas.width = 0;
    entry.canvas.height = 0;
  }
}

export function createManagedRenderCache<T extends CanvasRenderEntry = CanvasRenderEntry>(
  options: PixelBudgetCacheOptions<T>,
): ManagedRenderCache<T> {
  const raw = createPixelBudgetCache(options);
  return {
    get(key: string) {
      const hit = raw.get(key);
      if (hit) pinRenderEntry(hit);
      return hit;
    },
    has(key: string) {
      return raw.has(key);
    },
    set(key: string, value: T) {
      pinRenderEntry(value);
      raw.set(key, value);
    },
    delete(key: string) {
      return raw.delete(key);
    },
    clear() {
      raw.clear();
    },
    bumpEpoch() {
      return raw.bumpEpoch();
    },
    getEpoch() {
      return raw.getEpoch();
    },
    size() {
      return raw.size();
    },
    totalPixels() {
      return raw.totalPixels();
    },
  };
}

export function getRenderEntryPixels(entry: CanvasRenderEntry | null | undefined): number {
  if (!entry) return 0;
  const w = entry.canvas?.width || entry.w || 0;
  const h = entry.canvas?.height || entry.h || 0;
  return w * h;
}

export function mountRenderedCanvas(
  placeholder: Element | null | undefined,
  entry: CanvasRenderEntry | null | undefined,
  opts: MountRenderedCanvasOptions = {},
  mountedSet: Set<HTMLCanvasElement> | null = null,
): HTMLCanvasElement | null {
  if (!placeholder || !isRenderEntryUsable(entry)) return null;
  let el = entry.canvas;
  if ((mountedSet && mountedSet.has(el)) || el.isConnected) {
    el = captureOffscreenCanvas(el);
  } else if (mountedSet) {
    mountedSet.add(el);
  }
  el.className = opts.className || '';
  el.style.cssText = opts.style || '';
  el.setAttribute('role', 'img');
  if (opts.alt) el.setAttribute('aria-label', opts.alt);
  else el.removeAttribute('aria-label');
  el.removeAttribute('data-pick-step');
  el.removeAttribute('data-cover-hero-img');
  if (opts.attrs) {
    for (const [k, v] of Object.entries(opts.attrs)) {
      if (v !== null && v !== undefined && v !== false) el.setAttribute(k, String(v));
    }
  }
  placeholder.replaceWith(el);
  return el;
}
