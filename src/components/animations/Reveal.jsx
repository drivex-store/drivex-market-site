'use client';

/*
 * Variable Mapping: e -> Component, l -> children, s -> className, o -> y,
 * i -> duration, c -> ease, u -> delay, d -> stagger, f -> trigger,
 * m -> start, h -> enabled, x -> onReady, p -> props, g -> ref, b -> play
 */
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useRevealTimeline } from '@/hooks/useRevealTimeline'; // NOTE: module id: 228414

// NOTE: module id: 460391
export default function Reveal({
  as: Component = 'div', children, className = '', y = 16,
  duration = 0.7, ease = 'power2.out', delay = 0, stagger = 0,
  trigger = 'pageEnter', start = 'top 85%', enabled = true, onReady, ...props
}) {
  const ref = useRef(null);
  const { play } = useRevealTimeline(ref, {
    mode: trigger === 'pageEnter' ? 'hero' : trigger === 'manual' ? 'manual' : 'scroll',
    build: enabled ? (element) => {
      const targets = stagger > 0 ? Array.from(element.children) : [element];
      return gsap.timeline({ paused: true }).fromTo(
        targets,
        { autoAlpha: 0, y },
        { autoAlpha: 1, y: 0, duration, ease, delay, stagger },
      );
    } : null,
    start,
    deps: [enabled, y, duration, ease, delay, stagger],
  });

  useEffect(() => {
    if (trigger === 'manual' && enabled && onReady) onReady(play);
  }, [trigger, enabled, onReady, play]);

  return <Component ref={ref} className={className} {...props}>{children}</Component>;
}
