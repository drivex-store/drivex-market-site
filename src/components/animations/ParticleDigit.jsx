'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Color } from 'three';
import { useBreakpoint } from '@/hooks/useBreakpoint'; // NOTE: module id: 400701
import { useWebGLSupport } from '@/hooks/useWebGLSupport'; // NOTE: module id: 143848
import { ParticleCanvasWarmup } from '@/components/animations/particle-digit/ParticleCanvasWarmup'; // NOTE: module id: 628271
import { ParticleScene } from '@/components/animations/particle-digit/ParticleScene'; // NOTE: module id: 628271

// Variable Mapping: C -> ParticleDigit, C.current -> containerRef.current, F -> apiRef, N -> reducedMotion, k -> isDesktop, Y -> canRender, V -> isNearViewport

// NOTE: module id: 628271
const ParticleDigit = forwardRef(function ParticleDigit({
  className = '',
  color = '#0a0a0a',
  triggerRef = null,
  intensityRef = null,
  colorFrom = '#888888',
  colorTo = '#eeeeee',
  digit = null,
  count = 24000,
  pointSize = 0.38,
  waveSpeed = 1.3,
  interactive = false,
  trailDecay = 0.945,
  trailDiffuse = 0.12,
  trailAdvect = 0.25,
  splatRadius = 0.05,
  velocityScale = 6,
  forceStrength = 0.45,
  forceGate = 0.05,
  damping = 0.962,
  fadeStart = 0.05,
  fadeEnd = 0.32,
  respawnDist = 0.34,
  respawnJitter = 0.25,
  idlePush = 0.0028,
  cameraZ = 4,
}, ref) {
  const containerRef = useRef(null);
  const apiRef = useRef({
    setPreview: () => {},
    morphToDigit: () => {},
    _readScrollAndApply: null,
    digitMode: false,
  });
  const colorFromObjRef = useRef(null);
  const colorToObjRef = useRef(null);
  if (!colorFromObjRef.current) colorFromObjRef.current = new Color(colorFrom);
  if (!colorToObjRef.current) colorToObjRef.current = new Color(colorTo);

  useEffect(() => { colorFromObjRef.current.set(colorFrom); }, [colorFrom]);
  useEffect(() => { colorToObjRef.current.set(colorTo); }, [colorTo]);
  useImperativeHandle(ref, () => ({ setPreview: (enabled) => apiRef.current.setPreview(enabled) }), []);
  useEffect(() => {
    if (digit != null) apiRef.current.morphToDigit?.(digit);
  }, [digit]);

  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = (event) => setReducedMotion(event.matches);
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, []);

  const isDesktop = useBreakpoint('lg');
  const canRender = useWebGLSupport();
  const [isNearViewport, setIsNearViewport] = useState(false);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(([entry]) => {
      setIsNearViewport(entry?.isIntersecting ?? false);
    }, { rootMargin: '300px 0px 300px 0px' });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  if (!isDesktop || !canRender) {
    return <div ref={containerRef} className={`relative ${className}`} />;
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <Canvas
        className="absolute inset-0 block h-full w-full"
        dpr={[1, 1.5]}
        frameloop={isNearViewport ? 'always' : 'never'}
        gl={{ alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, cameraZ], fov: 50, near: 0.1, far: 100 }}
        style={{ background: 'transparent' }}
        onCreated={({ gl }) => {
          gl.setClearColor(0, 0);
          gl.domElement.addEventListener('webglcontextlost', (event) => event.preventDefault());
        }}
      >
        <ParticleCanvasWarmup />
        <ParticleScene
          color={color}
          triggerRef={triggerRef}
          intensityRef={intensityRef}
          colorFromObjRef={colorFromObjRef}
          colorToObjRef={colorToObjRef}
          digit={digit}
          reduced={reducedMotion}
          apiRef={apiRef}
          count={count}
          pointSize={pointSize}
          waveSpeed={waveSpeed}
          interactive={interactive}
          trailDecay={trailDecay}
          trailDiffuse={trailDiffuse}
          trailAdvect={trailAdvect}
          splatRadius={splatRadius}
          velocityScale={velocityScale}
          forceStrength={forceStrength}
          forceGate={forceGate}
          damping={damping}
          fadeStart={fadeStart}
          fadeEnd={fadeEnd}
          respawnDist={respawnDist}
          respawnJitter={respawnJitter}
          idlePush={idlePush}
        />
      </Canvas>
    </div>
  );
});

// NOTE: module id: 628271
export default ParticleDigit;
