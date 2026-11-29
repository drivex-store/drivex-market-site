/*
 * Variable Mapping: e -> ref, t -> mode, i -> build, c -> start, u -> inView,
 * d -> deps, f -> whenRevealed, m -> timelineRef, h -> played, x -> buildRef,
 * p -> inViewRef, g -> isInView, b -> play, o -> refreshPending
 */
import { useCallback, useEffect, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAnimation } from '@/hooks/useAnimation'; // NOTE: module id: 488463
import { measurePerf } from '@/lib/utils/perf'; // NOTE: module id: 991763

gsap.registerPlugin(ScrollTrigger);
let refreshPending = false;

// NOTE: module id: 228414
export function useRevealTimeline(ref, {
  mode = 'scroll',
  build,
  start = 'top 85%',
  inView,
  deps = [],
} = {}) {
  const { whenRevealed } = useAnimation();
  const timelineRef = useRef(null);
  const played = useRef(false);
  const buildRef = useRef(build);
  buildRef.current = build;
  const inViewRef = useRef(inView);
  inViewRef.current = inView;

  const isInView = useCallback(() => {
    if (inViewRef.current) return inViewRef.current();
    const target = ref.current;
    if (!target) return false;
    const bounds = target.getBoundingClientRect();
    const height = window.innerHeight || 0;
    return bounds.top < 0.9 * height && bounds.bottom > 0;
  }, [ref]);

  const play = useCallback(() => {
    if (!played.current && ref.current) {
      played.current = true;
      if (timelineRef.current) timelineRef.current.restart(true);
    }
  }, [ref]);

  useGSAP(() => {
    const target = ref.current;
    if (!target || !buildRef.current) return;
    const timeline = buildRef.current(target);
    timelineRef.current = timeline;
    if (played.current) timeline.restart(true);
    return () => {
      timeline?.kill();
      timelineRef.current = null;
    };
  }, { scope: ref, dependencies: [mode, start, ...deps] });

  useEffect(() => {
    if (mode === 'manual') return;
    let trigger = null;
    let frame = 0;
    const unsubscribe = whenRevealed(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        played.current = true;
        if (timelineRef.current) timelineRef.current.progress(1);
        return;
      }
      if (mode === 'hero' || isInView()) {
        play();
      } else {
        frame = requestAnimationFrame(() => {
          if (!ref.current) return;
          if (isInView()) {
            play();
            return;
          }
          trigger = ScrollTrigger.create({ trigger: ref.current, start, once: true, onEnter: play });
          if (!refreshPending) {
            refreshPending = true;
            requestAnimationFrame(() => {
              refreshPending = false;
              measurePerf(`ScrollTrigger.refresh (${ScrollTrigger.getAll().length} triggers)`, () => ScrollTrigger.refresh());
            });
          }
        });
      }
    });

    return () => {
      unsubscribe();
      if (frame) cancelAnimationFrame(frame);
      trigger?.kill();
    };
  }, [whenRevealed, mode, start]);

  return { play, reveal: play };
}
