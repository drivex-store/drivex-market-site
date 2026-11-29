'use client';

/*
 * Variable Mapping: e -> scrolled, i -> shiftY, o -> phase, s -> items,
 * l -> trackRef, a -> playbackRef, c -> marqueeRef, h -> scrolledRef,
 * d -> visibleRef, u -> syncPlayback, m -> animateRate
 */
import { Fragment, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import TransitionLink from '@/components/navigations/TransitionLink'; // NOTE: module id: 101836
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682
import { getBlackFridayPhase } from '@/lib/black-friday/getBlackFridayPhase'; // NOTE: module id: 144143
// UNRESOLVED: This export gates the pricing banner. The source and original name are absent.
import { isOfferActive } from '@/lib/pricing/isOfferActive'; // NOTE: module id: 825740
import { marqueeItems } from '@/lib/config/marketingHeader.config'; // NOTE: module id: 76624

// NOTE: module id: 76624
export function MarketingMarquee({ scrolled = false, shiftY = 0 }) {
  const phase = getBlackFridayPhase();
  const items = marqueeItems
    .filter((item) => (!item.offer || isOfferActive()) && (!item.launch || phase !== 'ended'))
    .map((item) => item.launch
      ? { ...item, label: translate(`${item.launch}.${phase}`) }
      : item);
  const trackRef = useRef(null);
  const playbackRef = useRef(null);
  const marqueeRef = useRef(null);

  useEffect(() => {
    const marquee = marqueeRef.current;
    if (!marquee || typeof ResizeObserver === 'undefined') return;
    const root = document.documentElement;
    const setHeight = () => root.style.setProperty('--anm-marquee-h', `${marquee.offsetHeight}px`);
    setHeight();
    const observer = new ResizeObserver(setHeight);
    observer.observe(marquee);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--anm-marquee-h');
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const keyframes = () => [
      { transform: 'translateX(0px)' },
      { transform: `translateX(${-track.scrollWidth / 2}px)` },
    ];
    const animation = track.animate(keyframes(), {
      duration: 150000,
      iterations: Infinity,
      easing: 'linear',
    });
    const observer = new ResizeObserver(() => animation.effect.setKeyframes(keyframes()));
    observer.observe(track);
    playbackRef.current = { anim: animation, rate: 1 };
    return () => {
      observer.disconnect();
      gsap.killTweensOf(playbackRef.current);
      animation.cancel();
      playbackRef.current = null;
    };
  }, []);

  const scrolledRef = useRef(scrolled);
  const visibleRef = useRef(true);
  const syncPlayback = () => {
    const animation = playbackRef.current?.anim;
    if (animation) {
      if (scrolledRef.current && visibleRef.current) animation.play();
      else animation.pause();
    }
  };
  useEffect(() => {
    scrolledRef.current = scrolled;
    syncPlayback();
  }, [scrolled]);
  useEffect(() => {
    const marquee = marqueeRef.current;
    if (!marquee) return;
    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(marquee);
    return () => observer.disconnect();
  }, []);

  const animateRate = (rate) => {
    const playback = playbackRef.current;
    if (playback) {
      gsap.to(playback, {
        rate,
        duration: rate === 0 ? 0.6 : 0.9,
        ease: 'power3.out',
        overwrite: true,
        onUpdate: () => playback.anim.playbackRate = playback.rate,
      });
    }
  };

  return (
    <div
      data-visible={scrolled}
      aria-hidden={!scrolled}
      className="invisible absolute inset-x-0 top-full z-[290] hidden opacity-0 transition-[opacity,visibility] duration-(--duration-quick) ease-(--ease-power3-out) data-[visible=true]:visible data-[visible=true]:opacity-100 lg:block"
    >
      <div
        style={{ transform: `translateY(${shiftY}px)` }}
        className="transition-transform duration-(--duration-snap) ease-(--ease-expo-out)"
      >
        <div className="mx-auto w-[calc(100%-2*var(--v2-header-pad,0px))] max-w-[calc(var(--v2-max,1920px)-2*var(--v2-header-pad,0px))] transition-[width,max-width] duration-(--duration-quick) ease-(--ease-power3-out)">
          <div
            ref={marqueeRef}
            onMouseEnter={() => animateRate(0)}
            onMouseLeave={() => animateRate(1)}
            className="overflow-hidden border-y border-foreground/10 bg-background-muted text-foreground"
          >
            <div ref={trackRef} className="flex w-max items-center">
              {Array.from({ length: 20 }).map((_, copyIndex) => {
                const firstCopy = copyIndex === 0;
                return (
                  <Fragment key={copyIndex}>
                    {items.map((item, itemIndex) => (
                      <Fragment key={itemIndex}>
                        <TransitionLink
                          href={item.href}
                          aria-hidden={!firstCopy || undefined}
                          tabIndex={firstCopy ? undefined : -1}
                          className="text-mono-sm inline-flex items-center gap-10 whitespace-nowrap px-32 py-8 transition-colors duration-(--duration-quick) hover:text-brand"
                        >
                          {item.square ? <span aria-hidden="true" className="size-8 shrink-0 bg-brand" /> : null}
                          {item.label}
                        </TransitionLink>
                        <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-foreground/30" />
                      </Fragment>
                    ))}
                  </Fragment>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
