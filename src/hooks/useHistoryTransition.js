// Variable Mapping: _ -> lastHistoryPath, x -> intercepted, w -> skipGroundCover, A -> leaveRef, j -> enterRef
import { useEffect } from 'react';
import { setPendingTransitionPath } from '@/lib/routing/pendingTransitionPath'; // NOTE: module id: 842365

const debug = () => 0;

// NOTE: module id: 791141
export function useHistoryTransition(lastHistoryPath, intercepted, skipGroundCover, leaveRef, enterRef) {
  useEffect(() => {
    debug('Setting up Navigation API listener');
    if (!('navigation' in window)) {
      debug('Navigation API not supported, using popstate fallback');
      const handlePopState = () => {
        const pathname = window.location.pathname;
        if (pathname !== lastHistoryPath.current) {
          lastHistoryPath.current = pathname;
          if (enterRef.current) enterRef.current();
        }
      };
      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
    }

    debug('Navigation API supported, setting up intercept');
    const handleNavigate = (event) => {
      debug('navigate event:', {
        type: event.navigationType,
        destination: event.destination?.url,
        canIntercept: event.canIntercept,
        hashChange: event.hashChange,
      });
      if (event.navigationType !== 'traverse') {
        debug('Skipping - not a traverse navigation (handled by TransitionRouter)');
        return;
      }
      if (event.hashChange) {
        debug('Skipping hash-only change');
        return;
      }

      const destination = new URL(event.destination.url);
      const pathname = window.location.pathname;
      if (destination.pathname === pathname) {
        debug('Skipping - same pathname');
      } else if (event.canIntercept && leaveRef.current) {
        debug('Intercepting back/forward navigation, running leave animation');
        intercepted.current = true;
        skipGroundCover.current = true;
        setPendingTransitionPath(destination.pathname);
        event.intercept({
          handler: async () => {
            debug('Intercept handler: running leave animation');
            await leaveRef.current();
            debug('Intercept handler: leave animation complete');
          },
        });
      } else {
        debug('Cannot intercept:', { canIntercept: event.canIntercept, hasLeaveRef: !!leaveRef.current });
      }
    };
    const handleSuccess = () => {
      debug('navigatesuccess event, isIntercepted:', intercepted.current);
      if (intercepted.current && enterRef.current) {
        intercepted.current = false;
        debug('Running enter animation');
        enterRef.current();
      }
    };
    window.navigation.addEventListener('navigate', handleNavigate);
    window.navigation.addEventListener('navigatesuccess', handleSuccess);
    return () => {
      window.navigation.removeEventListener('navigate', handleNavigate);
      window.navigation.removeEventListener('navigatesuccess', handleSuccess);
    };
  }, []);
}
