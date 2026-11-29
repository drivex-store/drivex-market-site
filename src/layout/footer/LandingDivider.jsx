'use client';

/*
 * Variable Mapping: e -> orientation, i -> thickness, o -> length, s -> color,
 * l -> duration, a -> delay, c -> ease, h -> start, d -> triggerMode, u -> skip,
 * f -> className, p -> ref, v -> dividerRef, g -> horizontal, x -> scaleProperty,
 * b -> transformOrigin, w -> reveal, y -> dimensions, k -> style
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { gsap } from 'gsap';
import { useRevealTimeline } from '@/hooks/useRevealTimeline'; // NOTE: module id: 228414

// NOTE: module id: 297428
export const LandingDivider = forwardRef(function ({
  orientation = 'horizontal',
  thickness = 1,
  length = 'full',
  color,
  duration = 0.8,
  delay = 0,
  ease = 'power3.out',
  start = 'top 85%',
  triggerMode = 'scroll',
  skip = false,
  className = '',
}, ref) {
  const dividerRef = useRef(null);
  const horizontal = orientation === 'horizontal';
  const scaleProperty = horizontal ? 'scaleX' : 'scaleY';
  const transformOrigin = horizontal ? 'left center' : 'top center';
  const { reveal } = useRevealTimeline(dividerRef, {
    mode: triggerMode === 'scroll' ? 'scroll' : 'manual',
    build: skip ? null : (element) => gsap.timeline({ paused: true }).fromTo(
      element,
      { [scaleProperty]: 0, transformOrigin },
      { [scaleProperty]: 1, duration, delay, ease },
    ),
    start,
    deps: [horizontal, duration, delay, ease, skip],
  });

  useImperativeHandle(ref, () => ({ reveal }), [reveal]);
  useEffect(() => {
    if (triggerMode === 'immediate' && !skip) reveal();
  }, [triggerMode, skip, reveal]);

  const dimensions = horizontal
    ? { height: `${thickness}px`, width: length === 'full' ? '100%' : length }
    : { width: `${thickness}px`, height: length === 'full' ? '100%' : length };
  const style = color ? { ...dimensions, backgroundColor: color } : dimensions;

  return (
    <div
      ref={dividerRef}
      role="separator"
      aria-orientation={orientation}
      className={`landing-divider ${className}`.trim()}
      style={style}
    />
  );
});
