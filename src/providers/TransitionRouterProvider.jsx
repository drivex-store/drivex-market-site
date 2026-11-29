'use client';

/*
 * Variable Mapping: e -> children, a -> router, o -> pathname, d -> transition,
 * f -> startRouteTransition, p -> push, m -> replace, g -> value
 */
import { useCallback, useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useRouterTransition } from '@/hooks/useRouterTransition'; // NOTE: module id: 406262
import { setPendingTransitionPath } from '@/lib/routing/pendingTransitionPath'; // NOTE: module id: 842365
import { resolvePathname } from '@/lib/routing/resolvePathname'; // NOTE: module id: 676040
import { TransitionRouterContext } from '@/providers/TransitionRouterContext'; // NOTE: module id: 676040

const debug = (...args) => 0;

function skipTransition(pathname, href) {
  const target = resolvePathname(href);
  return !!(!target || pathname === target || (typeof href === 'string' && href.startsWith('#')));
}

// NOTE: module id: 676040
export function TransitionRouterProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [transition, startRouteTransition] = useRouterTransition();
  debug('Provider mounted, pathname:', pathname, 'transition:', transition);

  const push = useCallback((href, options) => {
    debug('push() called:', { href, pathname, options });
    if (skipTransition(pathname, href)) {
      debug('push() - skipping transition (same pathname or query-only)');
      return router.push(href, options);
    }
    const target = resolvePathname(href);
    debug('push() - starting transition to:', target);
    setPendingTransitionPath(target);
    router.prefetch?.(href);
    startRouteTransition(() => {
      debug('push() - executing navigation');
      router.push(href, options);
    }, target);
  }, [router, pathname, startRouteTransition]);

  const replace = useCallback((href, options) => {
    debug('replace() called:', { href, pathname, options });
    if (skipTransition(pathname, href)) {
      debug('replace() - skipping transition (same pathname or query-only)');
      return router.replace(href, options);
    }
    const target = resolvePathname(href);
    debug('replace() - starting transition to:', target);
    setPendingTransitionPath(target);
    router.prefetch?.(href);
    startRouteTransition(() => {
      debug('replace() - executing navigation');
      router.replace(href, options);
    }, target);
  }, [router, pathname, startRouteTransition]);

  const value = useMemo(
    () => ({ ...router, push, replace, transition }),
    [router, push, replace, transition],
  );
  return <TransitionRouterContext.Provider value={value}>{children}</TransitionRouterContext.Provider>;
}
