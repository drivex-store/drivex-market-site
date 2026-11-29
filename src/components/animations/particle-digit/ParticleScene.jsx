'use client';

import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BufferAttribute,
  BufferGeometry,
  ClampToEdgeWrapping,
  Color,
  FloatType,
  HalfFloatType,
  LinearFilter,
  Matrix4,
  Mesh,
  NearestFilter,
  NormalBlending,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Sphere,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from 'three';
import {
  displacementFragmentShader,
  fullscreenVertexShader,
  particlesFragmentShader,
  particlesVertexShader,
  pointerFieldFragmentShader,
  positionFragmentShader,
} from '@/components/animations/particle-digit/particleShaders'; // NOTE: module id: 628271
import { getDigitTexture, getShapeTexture, getTextureDimensions } from '@/components/animations/particle-digit/particleTextures'; // NOTE: module id: 628271

gsap.registerPlugin(ScrollTrigger);

// NOTE: module id: 628271
export function ParticleScene({
  color,
  triggerRef,
  intensityRef,
  colorFromObjRef,
  colorToObjRef,
  digit,
  reduced,
  apiRef,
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
}) {
  const { gl, scene, camera, size } = useThree();
  const materialRef = useRef(null);
  const pointsRef = useRef(null);

  useEffect(() => {
    const { texW, texH } = getTextureDimensions(count);
    const positionTargetOptions = {
      format: RGBAFormat,
      type: FloatType,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      depthBuffer: false,
      stencilBuffer: false,
      generateMipmaps: false,
    };
    const firstPositionTarget = new WebGLRenderTarget(texW, texH, positionTargetOptions);
    const secondPositionTarget = new WebGLRenderTarget(texW, texH, positionTargetOptions);
    let positionRead = firstPositionTarget;
    let positionWrite = secondPositionTarget;

    const shapeTextures = new Map();
    const sphereTexture = getShapeTexture(shapeTextures, 'sphere', count);
    const gridTexture = getShapeTexture(shapeTextures, 'grid', count);
    const digitTextures = new Map();
    const positionScene = new Scene();
    const simulationCamera = new OrthographicCamera(-1, 1, 1, -1, -1, 1);
    const initialDigitTexture = digit != null ? getDigitTexture(digitTextures, digit, count) : null;
    const positionMaterial = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: positionFragmentShader,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uPositions: { value: null },
        uFromState: { value: initialDigitTexture ?? sphereTexture },
        uToState: { value: initialDigitTexture ?? gridTexture },
        uProgress: { value: Number(Boolean(initialDigitTexture)) },
        uTime: { value: 0 },
        uDt: { value: 1 / 60 },
        uSpringK: { value: 9 },
        uDrift: { value: 0.035 },
        uDriftScale: { value: 2.2 },
        uDriftSpeed: { value: 0.4 },
        uWaveScale: { value: 1 },
        uWaveSpeed: { value: waveSpeed },
        uWaveHeight: { value: 0.6 },
        uInit: { value: 0 },
      },
    });
    const positionQuad = new Mesh(new PlaneGeometry(2, 2), positionMaterial);
    positionScene.add(positionQuad);
    positionMaterial.uniforms.uInit.value = 1;
    gl.setRenderTarget(firstPositionTarget);
    gl.render(positionScene, simulationCamera);
    gl.setRenderTarget(secondPositionTarget);
    gl.render(positionScene, simulationCamera);
    gl.setRenderTarget(null);
    positionMaterial.uniforms.uInit.value = 0;

    const particleTexels = new Float32Array(2 * count);
    for (let index = 0; index < count; index++) {
      particleTexels[2 * index] = (index % texW + 0.5) / texW;
      particleTexels[2 * index + 1] = (Math.floor(index / texW) + 0.5) / texH;
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(3 * count), 3));
    geometry.setAttribute('aIndex', new BufferAttribute(particleTexels, 2));
    geometry.boundingSphere = new Sphere(new Vector3(0, 0, 0), Infinity);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    const particleMaterial = new ShaderMaterial({
      vertexShader: particlesVertexShader,
      fragmentShader: particlesFragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: NormalBlending,
      uniforms: {
        uPositions: { value: positionRead.texture },
        uDispTex: { value: null },
        uInteractive: { value: Number(Boolean(interactive)) },
        uFadeStart: { value: fadeStart },
        uFadeEnd: { value: fadeEnd },
        uProgress: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uSizeScale: { value: pointSize },
        uContainerScale: { value: 1 },
        uColor: { value: new Color(color) },
        uOpacity: { value: 0.55 },
      },
    });
    materialRef.current = particleMaterial;
    const points = new Points(geometry, particleMaterial);
    scene.add(points);
    pointsRef.current = points;
    const containerExtent = Math.sqrt(Math.max(1, size.width) * Math.max(1, size.height));
    particleMaterial.uniforms.uContainerScale.value = Math.max(0.5, Math.min(2.2, containerExtent / Math.sqrt(350000)));

    const hasIntensity = Boolean(intensityRef);
    const digitMode = digit != null;
    let fieldRead = null;
    let fieldWrite = null;
    let displacementRead = null;
    let displacementWrite = null;
    let fieldMaterial = null;
    let displacementMaterial = null;
    let interactionScene = null;
    let interactionQuad = null;
    let handlePointerMove = null;
    let handlePointerLeave = null;
    const pointer = {
      uvX: 0.5,
      uvY: 0.5,
      prevX: -1,
      prevY: -1,
      velX: 0,
      velY: 0,
      moved: false,
    };
    const viewProjection = new Matrix4();
    let scrollProgress = 0;
    let previewProgress = 0;
    let previewTween = null;
    apiRef.current.setPreview = (enabled) => {
      if (previewTween) previewTween.kill();
      if (reduced) {
        previewProgress = Number(Boolean(enabled));
        previewTween = null;
        return;
      }
      const progress = { v: previewProgress };
      previewTween = gsap.to(progress, {
        v: Number(Boolean(enabled)),
        duration: 0.8,
        ease: 'power2.inOut',
        onUpdate: () => { previewProgress = progress.v; },
        onComplete: () => { previewTween = null; },
      });
    };

    let currentDigit = digit ?? null;
    let morphTween = null;
    apiRef.current.morphToDigit = (nextDigit) => {
      if (nextDigit == null) return;
      const nextTexture = getDigitTexture(digitTextures, nextDigit, count);
      if (currentDigit === nextDigit) {
        positionMaterial.uniforms.uFromState.value = nextTexture;
        positionMaterial.uniforms.uToState.value = nextTexture;
        positionMaterial.uniforms.uProgress.value = 1;
        return;
      }
      if (morphTween) morphTween.kill();
      const currentTexture = getDigitTexture(digitTextures, currentDigit ?? nextDigit, count);
      positionMaterial.uniforms.uFromState.value = currentTexture;
      positionMaterial.uniforms.uToState.value = nextTexture;
      positionMaterial.uniforms.uProgress.value = 0;
      morphTween = gsap.to(positionMaterial.uniforms.uProgress, {
        value: 1,
        duration: 0.8,
        ease: 'power3.inOut',
        onComplete: () => {
          positionMaterial.uniforms.uFromState.value = nextTexture;
          positionMaterial.uniforms.uProgress.value = 1;
          currentDigit = nextDigit;
          morphTween = null;
        },
      });
    };

    apiRef.current._readScrollAndApply = (time, delta) => {
      if (hasIntensity) {
        const intensity = Math.max(0, Math.min(1, intensityRef.current || 0));
        if (digitMode) {
          particleMaterial.uniforms.uProgress.value = positionMaterial.uniforms.uProgress.value;
        } else {
          positionMaterial.uniforms.uProgress.value = 0;
          particleMaterial.uniforms.uProgress.value = 0;
        }
        positionMaterial.uniforms.uWaveHeight.value = 0.45;
        positionMaterial.uniforms.uDrift.value = 0.018;
        positionMaterial.uniforms.uWaveSpeed.value = 0.85;
        particleMaterial.uniforms.uOpacity.value = 0.55;
        particleMaterial.uniforms.uSizeScale.value = 0.36;
        particleMaterial.uniforms.uColor.value.lerpColors(colorFromObjRef.current, colorToObjRef.current, intensity);
      } else {
        const progress = scrollProgress + (1 - scrollProgress) * previewProgress;
        positionMaterial.uniforms.uProgress.value = progress;
        particleMaterial.uniforms.uProgress.value = progress;
      }

      positionMaterial.uniforms.uTime.value = time;
      positionMaterial.uniforms.uDt.value = delta;
      positionMaterial.uniforms.uPositions.value = positionRead.texture;
      gl.setRenderTarget(positionWrite);
      gl.render(positionScene, simulationCamera);
      gl.setRenderTarget(null);
      const previousPosition = positionRead;
      positionRead = positionWrite;
      positionWrite = previousPosition;
      particleMaterial.uniforms.uPositions.value = positionRead.texture;

      if (interactive && fieldRead) {
        fieldMaterial.uniforms.uField.value = fieldRead.texture;
        fieldMaterial.uniforms.uSplatActive.value = Number(Boolean(pointer.moved));
        fieldMaterial.uniforms.uPoint.value.set(pointer.uvX, pointer.uvY);
        fieldMaterial.uniforms.uVelocity.value.set(pointer.velX, pointer.velY);
        pointer.moved = false;
        interactionQuad.material = fieldMaterial;
        gl.setRenderTarget(fieldWrite);
        gl.render(interactionScene, simulationCamera);
        gl.setRenderTarget(null);
        const previousField = fieldRead;
        fieldRead = fieldWrite;
        fieldWrite = previousField;

        viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        displacementMaterial.uniforms.uStateTex.value = displacementRead.texture;
        displacementMaterial.uniforms.uHomeTex.value = positionRead.texture;
        displacementMaterial.uniforms.uField.value = fieldRead.texture;
        displacementMaterial.uniforms.uDt.value = delta;
        interactionQuad.material = displacementMaterial;
        gl.setRenderTarget(displacementWrite);
        gl.render(interactionScene, simulationCamera);
        gl.setRenderTarget(null);
        const previousDisplacement = displacementRead;
        displacementRead = displacementWrite;
        displacementWrite = previousDisplacement;
        particleMaterial.uniforms.uDispTex.value = displacementRead.texture;
      }
    };
    apiRef.current.digitMode = digitMode;

    const scrollTrigger = hasIntensity ? null : ScrollTrigger.create({
      trigger: triggerRef?.current || gl.domElement.parentElement,
      start: 'top 10%',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: ({ progress }) => { scrollProgress = progress; },
    });

    if (interactive) {
      const fieldTargetOptions = {
        type: HalfFloatType,
        format: RGBAFormat,
        minFilter: LinearFilter,
        magFilter: LinearFilter,
        wrapS: ClampToEdgeWrapping,
        wrapT: ClampToEdgeWrapping,
        depthBuffer: false,
        stencilBuffer: false,
        generateMipmaps: false,
      };
      fieldRead = new WebGLRenderTarget(256, 256, fieldTargetOptions);
      fieldWrite = new WebGLRenderTarget(256, 256, fieldTargetOptions);
      displacementRead = new WebGLRenderTarget(texW, texH, positionTargetOptions);
      displacementWrite = new WebGLRenderTarget(texW, texH, positionTargetOptions);
      for (const target of [fieldRead, fieldWrite, displacementRead, displacementWrite]) {
        gl.setRenderTarget(target);
        gl.clearColor();
      }
      gl.setRenderTarget(null);

      fieldMaterial = new ShaderMaterial({
        vertexShader: fullscreenVertexShader,
        fragmentShader: pointerFieldFragmentShader,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uField: { value: null },
          uDecay: { value: trailDecay },
          uDiffuse: { value: trailDiffuse },
          uAdvect: { value: trailAdvect },
          uTexel: { value: new Vector2(1 / 256, 1 / 256) },
          uPoint: { value: new Vector2(0.5, 0.5) },
          uVelocity: { value: new Vector2(0, 0) },
          uRadius: { value: splatRadius },
          uSplatActive: { value: 0 },
        },
      });
      displacementMaterial = new ShaderMaterial({
        vertexShader: fullscreenVertexShader,
        fragmentShader: displacementFragmentShader,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uStateTex: { value: null },
          uHomeTex: { value: null },
          uField: { value: null },
          uViewProjection: { value: viewProjection },
          uDt: { value: 1 / 60 },
          uDamping: { value: damping },
          uForce: { value: forceStrength },
          uForceGate: { value: forceGate },
          uRespawnDist: { value: respawnDist },
          uRespawnJitter: { value: respawnJitter },
          uFadeStart: { value: fadeStart },
          uIdlePush: { value: idlePush },
        },
      });
      interactionScene = new Scene();
      interactionQuad = new Mesh(new PlaneGeometry(2, 2), fieldMaterial);
      interactionScene.add(interactionQuad);

      handlePointerMove = (event) => {
        const rect = gl.domElement.getBoundingClientRect();
        const x = (event.clientX - rect.left) / Math.max(1, rect.width);
        const y = 1 - (event.clientY - rect.top) / Math.max(1, rect.height);
        if (pointer.prevX < 0) {
          pointer.prevX = x;
          pointer.prevY = y;
        }
        pointer.velX = (x - pointer.prevX) * velocityScale;
        pointer.velY = (y - pointer.prevY) * velocityScale;
        pointer.prevX = x;
        pointer.prevY = y;
        pointer.uvX = x;
        pointer.uvY = y;
        pointer.moved = true;
      };
      handlePointerLeave = () => {
        pointer.prevX = -1;
        pointer.moved = false;
      };
      gl.domElement.addEventListener('pointermove', handlePointerMove);
      gl.domElement.addEventListener('pointerleave', handlePointerLeave);
    }

    return () => {
      previewTween?.kill();
      morphTween?.kill();
      scrollTrigger?.kill();
      if (interactive) {
        if (handlePointerMove) gl.domElement.removeEventListener('pointermove', handlePointerMove);
        if (handlePointerLeave) gl.domElement.removeEventListener('pointerleave', handlePointerLeave);
        fieldRead?.dispose();
        fieldWrite?.dispose();
        displacementRead?.dispose();
        displacementWrite?.dispose();
        fieldMaterial?.dispose();
        displacementMaterial?.dispose();
        interactionQuad?.geometry.dispose();
      }
      scene.remove(points);
      for (const texture of shapeTextures.values()) texture.dispose();
      for (const texture of digitTextures.values()) texture.dispose();
      geometry.dispose();
      particleMaterial.dispose();
      positionMaterial.dispose();
      positionQuad.geometry.dispose();
      firstPositionTarget.dispose();
      secondPositionTarget.dispose();
      apiRef.current.setPreview = () => {};
      apiRef.current.morphToDigit = () => {};
      apiRef.current._readScrollAndApply = null;
      apiRef.current.digitMode = false;
      pointsRef.current = null;
      materialRef.current = null;
    };
  }, [
    gl, scene, color, triggerRef, intensityRef, colorFromObjRef, colorToObjRef, reduced,
    apiRef, count, pointSize, waveSpeed, camera, interactive, trailDecay, trailDiffuse,
    trailAdvect, splatRadius, velocityScale, forceStrength, forceGate, damping,
    fadeStart, fadeEnd, respawnDist, respawnJitter, idlePush,
  ]);

  useEffect(() => {
    if (!materialRef.current) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    materialRef.current.uniforms.uPixelRatio.value = pixelRatio;
    const extent = Math.sqrt(Math.max(1, size.width) * Math.max(1, size.height));
    materialRef.current.uniforms.uContainerScale.value = Math.max(0.5, Math.min(2.2, extent / Math.sqrt(350000)));
  }, [size.width, size.height]);

  const rotation = useRef(0);
  useFrame((_state, frameDelta) => {
    const simulate = apiRef.current._readScrollAndApply;
    if (!simulate) return;
    const time = performance.now() / 1000;
    const delta = Math.min(0.05, Math.max(0.001, frameDelta));
    simulate(time, delta);
    if (pointsRef.current && !apiRef.current.digitMode) {
      rotation.current += 0.11 * delta;
      pointsRef.current.rotation.y = rotation.current;
    }
  });

  if (digit != null) return null;
  return (
    <OrbitControls
      enableZoom={false}
      enablePan={!intensityRef}
      enableDamping
      dampingFactor={0.12}
      rotateSpeed={0.6}
    />
  );
}
