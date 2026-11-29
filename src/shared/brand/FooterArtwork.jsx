'use client';

/*
 * Variable Mapping: e -> className, o -> strokeWidth, i -> fit, c -> tone,
 * u -> playOnView, d -> props, f -> ref, m -> scopeRef, h -> timelineRef,
 * x -> getPaths, p -> hidePaths, g -> play, b -> pathClassName, v -> muted
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746
import { LogoArcPaths } from '@/shared/brand/LogoArcPaths'; // NOTE: module id: 503433

function hidePaths(paths) {
  paths.forEach((path) => {
    const length = path.getTotalLength();
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
  });
}

// NOTE: module id: 503433
export const FooterArtwork = forwardRef(function ({
  className, strokeWidth = 26, fit = 'height', tone = 'default', playOnView = false, ...props
}, ref) {
  const scopeRef = useRef(null);
  const timelineRef = useRef(null);
  const getPaths = () => {
    const element = scopeRef.current;
    return {
      brand: Array.from(element?.querySelectorAll('[data-pass="brand"] path') || []),
      fg: Array.from(element?.querySelectorAll('[data-pass="fg"] path') || []),
    };
  };

  const play = () => {
    const { brand, fg } = getPaths();
    if (!brand.length) return;
    timelineRef.current?.kill();
    hidePaths(brand);
    hidePaths(fg);
    const stagger = { each: 0.1 };
    const timeline = gsap.timeline();
    timeline.to(brand, { strokeDashoffset: 0, duration: 0.9, ease: 'expo.inOut', stagger }, 0);
    timeline.to(fg, { strokeDashoffset: 0, duration: 0.9, ease: 'expo.inOut', stagger }, 0.12);
    timelineRef.current = timeline;
  };

  useImperativeHandle(ref, () => ({ play }), []);

  useGSAP(() => {
    const { brand, fg } = getPaths();
    [...brand, ...fg].forEach((path) => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: 0 });
    });
    return () => timelineRef.current?.kill();
  }, { scope: scopeRef });

  useEffect(() => {
    if (!playOnView || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let ready = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (ready) play();
        ready = false;
      } else if (entry.boundingClientRect.top > 0 && !ready) {
        timelineRef.current?.kill();
        const { brand, fg } = getPaths();
        hidePaths(brand);
        hidePaths(fg);
        ready = true;
      }
    }, { rootMargin: '0px 0px -20% 0px' });
    observer.observe(scopeRef.current);
    return () => observer.disconnect();
  }, [playOnView]);

  const pathClassName = cn('col-start-1 row-start-1', fit === 'width' ? 'h-auto w-full' : 'h-full w-auto');
  const muted = tone === 'muted';
  return (
    <span ref={scopeRef} className={cn('grid place-items-center', className)} {...props}>
      <LogoArcPaths data-pass="brand" strokeWidth={strokeWidth} className={cn(pathClassName, muted ? 'text-foreground' : 'text-brand')} />
      <LogoArcPaths
        data-pass="fg"
        strokeWidth={strokeWidth}
        className={cn(pathClassName, muted ? 'text-[color-mix(in_srgb,var(--foreground)_10%,var(--background))]' : 'text-foreground')}
      />
    </span>
  );
});
