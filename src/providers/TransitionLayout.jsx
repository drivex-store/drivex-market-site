'use client';

/*
 * Variable Mapping: s -> pathname, c -> triggerPageEnter, u -> revealPage, d -> onGatesClear,
 * v -> coverRef, w -> skipGroundCover, b -> layoutGroup, _ -> lastHistoryPath, x -> intercepted,
 * S -> selectedConfig, E -> fadedElements, k -> renderedPath, A -> leaveRef, j -> enterRef,
 * O -> leave, T -> enter
 */
import { useCallback, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
import { useAnimation } from '@/hooks/useAnimation'; // NOTE: module id: 488463
import { getPendingTransitionPath } from '@/lib/routing/pendingTransitionPath'; // NOTE: module id: 842365
import { TransitionProvider } from '@/providers/TransitionProvider'; // NOTE: module id: 406262
import { TransitionRouterProvider } from '@/providers/TransitionRouterProvider'; // NOTE: module id: 676040
import { useHistoryTransition } from '@/hooks/useHistoryTransition'; // NOTE: module id: 791141
import { scrollToTop } from '@/lib/routing/scrollToTop'; // NOTE: module id: 791141
import { getGroundTheme, getLayoutGroup, getTransitionConfig, isSameSection } from '@/lib/routing/transitionRoutes'; // NOTE: module id: 791141

const debug = () => 0;

// NOTE: module id: 791141
export default function TransitionLayout({ children }) {
  const pathname = usePathname();
  const { triggerPageEnter, revealPage, onGatesClear } = useAnimation();
  const coverRef = useRef(null);
  const skipGroundCover = useRef(false);
  const layoutGroup = useRef(null);
  const lastHistoryPath = useRef(pathname);
  const intercepted = useRef(false);
  const selectedConfig = useRef(null);
  const fadedElements = useRef([]);
  const renderedPath = useRef(pathname);

  renderedPath.current = pathname;
  debug('TransitionLayout render, pathname:', pathname);
  useEffect(() => {
    debug('Layout type updated:', getLayoutGroup(pathname));
    layoutGroup.current = getLayoutGroup(pathname);
  }, [pathname]);

  const leaveRef = useRef(null);
  const enterRef = useRef(null);
  useHistoryTransition(lastHistoryPath, intercepted, skipGroundCover, leaveRef, enterRef);

  const leave = useCallback(async () => {
    debug('leave() called');
    const from = layoutGroup.current;
    const target = getPendingTransitionPath();
    const to = target ? getLayoutGroup(target) : from;
    const currentPath = window.location.pathname;
    let config = from === to
      ? getTransitionConfig(from)
      : from === 'marketing' || to === 'marketing'
        ? getTransitionConfig('marketing')
        : getTransitionConfig(from);
    if (config && document.querySelector('[data-anon-sidebar-chrome]') && isSameSection(currentPath, target)) {
      config = getTransitionConfig('sectionFade');
    }
    selectedConfig.current = config;
    debug('leave() - from:', from, 'to:', to, 'sameSection:', isSameSection(currentPath, target), 'config:', config);
    if (!config) {
      debug('leave() - skipping (no config)');
      return Promise.resolve();
    }

    const theme = config.mechanism === 'ground' ? getGroundTheme(target) : null;
    queueMicrotask(() => window.dispatchEvent(new CustomEvent('anm:transition', { detail: { theme } })));

    if (config.mechanism === 'ground') {
      const cover = coverRef.current;
      const skip = skipGroundCover.current;
      skipGroundCover.current = false;
      if (!cover || skip || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return Promise.resolve();
      }
      gsap.set(cover, {
        backgroundColor: getGroundTheme(target) === 'light' ? '#eeeeee' : '#141314',
        pointerEvents: 'auto',
      });
      return new Promise((resolve) => {
        gsap.to(cover, {
          autoAlpha: 1, ...config.in, overwrite: true,
          onComplete: () => {
            scrollToTop();
            resolve();
          },
        });
      });
    }

    const content = document.querySelectorAll('[data-transition-content]');
    const footer = document.querySelector('footer');
    debug('leave() - found content elements:', content.length, 'footer:', !!footer);
    if (content.length === 0) {
      debug('leave() - no content elements found!');
      scrollToTop();
      return;
    }
    const { duration, ease } = config.leave;
    debug('leave() - animating with duration:', duration, 'ease:', ease);
    const elements = Array.from(content);
    if (footer) elements.push(footer);
    fadedElements.current = elements;

    return new Promise((resolve) => {
      const timeline = gsap.timeline({
        onComplete: () => {
          debug('leave() - animation complete');
          scrollToTop();
          resolve();
        },
      });
      timeline.to(content, { opacity: 0, duration, ease }, 0);
      if (footer) timeline.to(footer, { opacity: 0, duration, ease }, 0);
    });
  }, []);

  const enter = useCallback(async () => {
    debug('enter() called');
    const config = selectedConfig.current || getTransitionConfig(getLayoutGroup(pathname));
    debug('enter() - config:', config);
    if (!config) {
      debug('enter() - skipping (no config)');
      return Promise.resolve();
    }
    const startPageAnimations = () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          debug('enter() - triggering pageEnter animations');
          triggerPageEnter();
        });
      });
    };

    if (config.mechanism === 'ground') {
      for (let attempt = 0; attempt < 60 && renderedPath.current !== window.location.pathname; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 16));
      }
      scrollToTop();
      await new Promise((resolve) => {
        const fallback = setTimeout(resolve, 1500);
        onGatesClear(() => {
          clearTimeout(fallback);
          resolve();
        });
      });
      await new Promise((resolve) => {
        const fallback = setTimeout(resolve, 1000);
        let previousTime = performance.now();
        let stableFrames = 0;
        const check = (time) => {
          stableFrames = time - previousTime < 40 ? stableFrames + 1 : 0;
          previousTime = time;
          if (stableFrames >= 2) {
            clearTimeout(fallback);
            resolve();
          } else {
            requestAnimationFrame(check);
          }
        };
        requestAnimationFrame(check);
      });
      revealPage();
      const cover = coverRef.current;
      if (!cover) return;
      await new Promise((resolve) => {
        gsap.to(cover, {
          autoAlpha: 0, ...config.out, overwrite: true,
          onComplete: () => {
            gsap.set(cover, { pointerEvents: 'none' });
            resolve();
          },
        });
      });
      return;
    }

    const { enter: animation } = config;
    const content = document.querySelectorAll('[data-transition-content]');
    const footer = document.querySelector('footer');
    debug('enter() - found content elements:', content.length, 'footer:', !!footer);
    const nextElements = new Set(content);
    const detached = fadedElements.current.filter((element) => element && !nextElements.has(element));
    if (detached.length) gsap.set(detached, { opacity: 1 });
    fadedElements.current = [];
    if (content.length === 0) {
      debug('enter() - no content elements found!');
      startPageAnimations();
      return;
    }

    const { duration, ease } = animation;
    debug('enter() - animating with duration:', duration, 'ease:', ease);
    const timeline = gsap.timeline();
    return new Promise((resolve) => {
      timeline.fromTo(content, { opacity: 0 }, { opacity: 1, duration, ease }, 0);
      if (footer) timeline.fromTo(footer, { opacity: 0 }, { opacity: 1, duration, ease }, 0);
      timeline.call(startPageAnimations, [], 0);
      timeline.call(() => resolve(), [], '>');
    });
  }, [pathname, triggerPageEnter, revealPage, onGatesClear]);

  useEffect(() => {
    leaveRef.current = leave;
    enterRef.current = enter;
  }, [leave, enter]);

  return (
    <TransitionProvider leave={leave} enter={enter}>
      <TransitionRouterProvider>
        {children}
        <div ref={coverRef} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[299] opacity-0" />
      </TransitionRouterProvider>
    </TransitionProvider>
  );
}
