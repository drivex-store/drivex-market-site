'use client';

// Variable Mapping: e -> lenis, t -> tick, t (tick argument) -> time
import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLenis } from 'lenis/react';

gsap.registerPlugin(ScrollTrigger);

// NOTE: module id: 776017
export function LenisGsapBridge() {
  const lenis = useLenis(() => {
    ScrollTrigger.update();
  });

  useEffect(() => {
    if (!lenis) return;

    window.lenis = lenis;
    const tick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick, false, true);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      delete window.lenis;
    };
  }, [lenis]);

  return null;
}
