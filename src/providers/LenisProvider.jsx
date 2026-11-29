'use client';

// Variable Mapping: e -> children, r -> lerp
import { ReactLenis } from 'lenis/react';
import { LenisGsapBridge } from '@/providers/LenisGsapBridge'; // NOTE: module id: 776017

// NOTE: module id: 776017
export default function LenisProvider({ children, lerp = 0.5 }) {
  return (
    <ReactLenis
      root
      options={{
        lerp,
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        autoRaf: false,
      }}
    >
      <LenisGsapBridge />
      {children}
    </ReactLenis>
  );
}
