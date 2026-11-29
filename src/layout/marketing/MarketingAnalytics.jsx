'use client';

/*
 * Variable Mapping: l -> depthThresholds, e -> pathname, a -> page,
 * t -> startedAt, r -> trackedDepths, i -> maxDepth, o -> sentTimeOnPage,
 * c -> frameId, m -> root, s -> scrollRange, d -> resizeObserver, A -> scrollY,
 * h -> trackScrollDepth, u -> onScroll, f -> trackTimeOnPage, p -> onVisibilityChange
 */
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { logger } from '@/lib/utils/logger'; // NOTE: module id: 943348

const depthThresholds = [25, 50, 75, 100];

// NOTE: module id: 263227
export default function MarketingAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    const page = (pathname && pathname !== '/' && pathname.split('/')[1]) || 'home';
    const startedAt = Date.now();
    const trackedDepths = new Set();
    let maxDepth = 0;
    let sentTimeOnPage = false;
    let frameId = 0;

    const root = document.documentElement;
    let scrollRange = root.scrollHeight - window.innerHeight;
    const resizeObserver = new ResizeObserver(() => {
      scrollRange = root.scrollHeight - window.innerHeight;
    });
    resizeObserver.observe(root);

    let scrollY = window.scrollY;

    const trackScrollDepth = () => {
      frameId = 0;
      const depth = scrollRange > 0 ? Math.min(100, Math.round((scrollY / scrollRange) * 100)) : 100;
      if (depth > maxDepth) maxDepth = depth;

      for (const threshold of depthThresholds) {
        if (depth >= threshold && !trackedDepths.has(threshold)) {
          trackedDepths.add(threshold);
          logger.track('marketing_scroll_depth', { page, depth: threshold });
        }
      }
    };

    const onScroll = () => {
      scrollY = window.scrollY;
      if (!frameId) frameId = requestAnimationFrame(trackScrollDepth);
    };

    const trackTimeOnPage = () => {
      if (sentTimeOnPage) return;
      const seconds = Math.round((Date.now() - startedAt) / 1000);
      if (seconds < 1) return;

      sentTimeOnPage = true;
      logger.track(
        'marketing_time_on_page',
        { page, seconds, max_scroll_depth: maxDepth },
        { transport: 'sendBeacon' },
      );
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') trackTimeOnPage();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', trackTimeOnPage);
    trackScrollDepth();

    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', trackTimeOnPage);
      if (frameId) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      trackTimeOnPage();
    };
  }, [pathname]);

  return null;
}
