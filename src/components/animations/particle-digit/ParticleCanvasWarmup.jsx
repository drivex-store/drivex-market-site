'use client';

import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';

// NOTE: module id: 628271
export function ParticleCanvasWarmup() {
  const { gl, scene, camera } = useThree();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const compile = () => {
      try {
        gl.compile(scene, camera);
      } catch {}
    };

    if (typeof requestIdleCallback === 'function') {
      const callback = requestIdleCallback(compile, { timeout: 500 });
      return () => cancelIdleCallback(callback);
    }

    const timer = setTimeout(compile, 0);
    return () => clearTimeout(timer);
  }, [gl, scene, camera]);

  return null;
}
