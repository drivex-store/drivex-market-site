/*
 * Variable Mapping: e -> ref, t -> active, r -> root, n -> banner, a -> frame,
 * l -> height, s -> scrollY, i -> lastOffset, o -> lastHeight, c -> update, d -> scheduleUpdate
 */
import { useEffect } from 'react';

// NOTE: module id: 245647
export function useBannerHeight(ref, active) {
  useEffect(() => {
    const root = document.documentElement;
    const banner = ref.current;
    if (!active || !banner) return;

    let frame = 0;
    let height = banner.offsetHeight;
    let scrollY = window.scrollY || 0;
    let lastOffset = null;
    let lastHeight = null;

    const update = () => {
      frame = 0;
      if (height !== lastHeight) {
        lastHeight = height;
        root.style.setProperty('--anm-top-strip-h', `${height}px`);
      }
      const offset = Math.max(0, height - scrollY);
      if (offset !== lastOffset) {
        lastOffset = offset;
        root.style.setProperty('--anm-ppp-offset', `${offset}px`);
      }
    };
    const scheduleUpdate = () => {
      scrollY = window.scrollY || 0;
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
      height = banner.offsetHeight;
      scheduleUpdate();
    }) : null;
    observer?.observe(banner);

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
      root.style.removeProperty('--anm-ppp-offset');
      root.style.removeProperty('--anm-top-strip-h');
    };
  }, [active]);
}
