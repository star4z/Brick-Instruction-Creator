/**
 * Mobile page-zoom recovery. iOS/Android zoom the whole page when a text field is
 * focused, and the manual's own pinch/pan gestures make zooming back out hard.
 * When the visual viewport is zoomed in, show a top pill that resets page zoom.
 */
const ZOOM_THRESHOLD = 1.02;

export function initPageZoomReset(): void {
  const vv = window.visualViewport;
  if (!vv || typeof document === 'undefined') return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'btnResetPageZoom';
  btn.className =
    'studio-pill no-print hidden fixed left-1/2 -translate-x-1/2 z-[100] h-10 px-4 rounded-full text-sm font-medium text-[var(--foreground)] cursor-pointer';
  btn.style.top = 'calc(env(safe-area-inset-top, 0px) + 0.75rem)';
  btn.textContent = 'Reset page zoom';
  btn.setAttribute('aria-label', 'Reset page zoom');
  document.body.appendChild(btn);

  const update = () => {
    const zoomed = vv.scale > ZOOM_THRESHOLD;
    btn.classList.toggle('hidden', !zoomed);
    if (zoomed) {
      // Keep the pill in the visible (zoomed) area, counter-scaled to stay tappable.
      btn.style.transformOrigin = 'top center';
      btn.style.transform = `translate(calc(-50% + ${vv.offsetLeft + vv.width / 2 - window.innerWidth / 2}px), ${vv.offsetTop}px) scale(${1 / vv.scale})`;
      btn.style.left = '50%';
    }
  };

  btn.addEventListener('click', () => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    if (!meta) return;
    const original = meta.content;
    // Briefly pinning the scale makes mobile browsers snap back to 1x.
    meta.content = 'width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, viewport-fit=cover';
    (document.activeElement as HTMLElement | null)?.blur?.();
    window.setTimeout(() => {
      meta.content = original;
      update();
    }, 250);
  });

  vv.addEventListener('resize', update, { passive: true });
  vv.addEventListener('scroll', update, { passive: true });
  update();
}
