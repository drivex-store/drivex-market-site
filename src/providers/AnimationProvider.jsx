'use client';

/*
 * Variable Mapping: a -> pathname, i -> pathnameRef, o -> revealedPath,
 * c -> revealed, d -> setRevealed, f -> subscribers, p -> readyGates,
 * m -> gatesClearCallback, g -> revealRequested, h -> revealPage,
 * _ -> whenRevealed, v -> addReadyGate, b -> onGatesClear,
 * y -> triggerPageEnter, x -> getHasTriggered
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { logPerf, measurePerf } from '@/lib/utils/perf'; // NOTE: module id: 991763
import { AnimationContext } from '@/providers/AnimationContext'; // NOTE: module id: 488463

const debug = (...args) => 0;

// NOTE: module id: 488463
export function AnimationProvider({ children }) {
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;
  const revealedPath = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const subscribers = useRef(new Set());
  const readyGates = useRef(new Set());
  const gatesClearCallback = useRef(null);
  const revealRequested = useRef(false);

  const revealPage = useCallback(() => {
    if (revealedPath.current === pathnameRef.current) {
      debug('revealPage skipped - already revealed:', pathnameRef.current);
      return;
    }

    revealedPath.current = pathnameRef.current;
    setRevealed(true);
    debug(`revealPage (${pathnameRef.current}), subscribers: ${subscribers.current.size}`);
    logPerf('revealPage() fired', { path: pathnameRef.current, subscribers: subscribers.current.size });

    if (typeof document !== 'undefined') {
      document.querySelectorAll('[data-page-enter-animation]').forEach((element) => {
        element.setAttribute('data-animation-started', 'true');
      });
    }
    measurePerf('reveal wave (all whenRevealed callbacks)', () => {
      Array.from(subscribers.current).forEach((callback) => {
        try {
          callback();
        } catch (error) {
          console.error('Error in whenRevealed callback:', error);
        }
      });
    });
  }, []);

  const whenRevealed = useCallback((callback) => {
    if (revealedPath.current === pathnameRef.current) {
      try {
        callback();
      } catch (error) {
        console.error('Error in whenRevealed callback:', error);
      }
      return () => {};
    }
    subscribers.current.add(callback);
    return () => subscribers.current.delete(callback);
  }, []);

  useEffect(() => {
    if (revealedPath.current !== pathname) setRevealed(false);
  }, [pathname]);

  const addReadyGate = useCallback((name) => {
    readyGates.current.add(name);
    debug(`addReadyGate: ${name}, open: ${[...readyGates.current].join(', ')}`);
    let released = false;
    return () => {
      if (released) return;
      released = true;
      readyGates.current.delete(name);
      debug(`gate released: ${name}, remaining: ${[...readyGates.current].join(', ') || '(none)'}`);
      if (readyGates.current.size === 0) {
        gatesClearCallback.current?.();
        if (revealRequested.current) {
          revealRequested.current = false;
          revealPage();
        }
      }
    };
  }, []);

  const onGatesClear = useCallback((callback) => {
    gatesClearCallback.current = callback;
    if (readyGates.current.size === 0) callback();
    return () => {
      if (gatesClearCallback.current === callback) gatesClearCallback.current = null;
    };
  }, []);

  const triggerPageEnter = useCallback(() => {
    if (readyGates.current.size > 0) {
      revealRequested.current = true;
      return;
    }
    revealPage();
  }, [revealPage]);

  const getHasTriggered = useCallback(() => revealedPath.current === pathnameRef.current, []);

  return (
    <AnimationContext.Provider value={{
      revealed, revealPage, whenRevealed, addReadyGate, onGatesClear, triggerPageEnter, getHasTriggered,
    }}>
      {children}
    </AnimationContext.Provider>
  );
}
