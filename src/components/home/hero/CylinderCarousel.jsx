'use client';

// Variable Mapping: m -> ASPECT_RATIO, h -> VISIBLE_ANGLE, p -> CULL_ANGLE, g -> ARC_SPAN, v -> ANGLE_SCALE, x -> slotToAngle, y -> getEdgeScale, w -> arcTable, b -> rebuildArcTable, C -> sampleResult, j -> sampleArc, M -> BRAND_COLOR, E -> SLIDE_GEOMETRY, R -> BEND_REACH, L -> SLIDE_VERT, N -> SLIDE_FRAG, P -> POST_VERT, S -> GLASS_GLSL, k -> POST_FRAG, A -> sansFamily, _ -> CarouselScene, H -> INTRO_OFFSET, z -> INTRO_DURATION, T -> INTRO_STAGGER, I -> INTRO_LEAD, U -> easeExpoOut

import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import {
  CanvasTexture,
  Color,
  MathUtils,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  Vector2,
  VideoTexture,
  WebGLRenderTarget,
} from 'three';
import { loadImageBitmap } from '@/lib/utils/imageBitmapCache'; // NOTE: module id: 457714
import { useBreakpoint } from '@/hooks/useBreakpoint'; // NOTE: module id: 400701
import { TransitionRouterContext } from '@/providers/TransitionRouterContext'; // NOTE: module id: 676040
import TransitionLink from '@/components/navigations/TransitionLink'; // NOTE: module id: 101836
import CarouselFallback from '@/components/home/hero/CarouselFallback'; // NOTE: module id: 260518

const ASPECT_RATIO = 1280 / 804;
const VISIBLE_ANGLE = (86 * Math.PI) / 180;
const CULL_ANGLE = (115 * Math.PI) / 180;
const ARC_SPAN = 2.28 * VISIBLE_ANGLE;
const ANGLE_SCALE = VISIBLE_ANGLE / Math.pow(ARC_SPAN, 1);

const slotToAngle = (slot) => ANGLE_SCALE * Math.pow(Math.abs(slot), 1);
const getEdgeScale = (psi) => 1 + 0.35 * Math.min(1, Math.abs(psi) / VISIBLE_ANGLE);

let arcTable = [];

function rebuildArcTable(gapFn) {
  const table = [{ x: 0, z: -2.28, psi: 0 }];
  let arc = 0;
  let x = 0;
  let z = -2.28;
  const stepWidth = (slot) => {
    const psi = slotToAngle(slot);

    return getEdgeScale(psi) + gapFn(psi);
  };

  for (let i = 1; i <= 512; i++) {
    const step = stepWidth(arc + (0.5 * stepWidth(arc)) / 64) / 64;
    const psi = slotToAngle(arc + step / 2);

    x += Math.cos(psi) * step;
    z += Math.sin(psi) * step;
    arc += step;
    table.push({ x, z, psi: slotToAngle(arc) });
  }

  arcTable = table;
}

rebuildArcTable(() => 0.04);

const sampleResult = { x: 0, z: 0, psi: 0 };

function sampleArc(slot) {
  const indexFloat = Math.min(Math.abs(slot) * 64, arcTable.length - 1.001);
  const index = Math.floor(indexFloat);
  const frac = indexFloat - index;
  const p0 = arcTable[index];
  const p1 = arcTable[index + 1];
  const sign = slot < 0 ? -1 : 1;

  sampleResult.x = sign * (p0.x + (p1.x - p0.x) * frac);
  sampleResult.z = p0.z + (p1.z - p0.z) * frac;
  sampleResult.psi = sign * (p0.psi + (p1.psi - p0.psi) * frac);

  return sampleResult;
}

const BRAND_COLOR = new Color('#fb460d');
const SLIDE_GEOMETRY = new PlaneGeometry(1, 1 / ASPECT_RATIO, 48, 1);
const BEND_REACH = 1.04 / 2.28;

const SLIDE_VERT = `
  uniform float uPsi;
  uniform float uScale;
  uniform float uR;
  uniform float uEdgeScale;
  uniform float uVisible;
  uniform float uBendReach;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float t = position.x * uScale;
    float psi = uPsi + t / uR;
    vec3 bent = vec3(uR * sin(psi), 0.0, -uR * cos(psi));
    vec3 planar = vec3(uR * sin(uPsi) + t * cos(uPsi), 0.0, -uR * cos(uPsi) + t * sin(uPsi));
    float bend = smoothstep(0.0, 1.0, abs(uPsi) / uBendReach);
    vec3 p = mix(planar, bent, bend);
    float h = 1.0 + uEdgeScale * min(1.0, abs(atan(p.x, -p.z)) / uVisible);
    p.y = position.y * h;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`;

const SLIDE_FRAG = `
  uniform sampler2D uMap;
  uniform sampler2D uOverlay;
  uniform float uHasMap;
  uniform float uHasOverlay;
  uniform float uAlpha;
  uniform float uAspect;
  uniform float uRadius;
  uniform vec3 uBrand;
  varying vec2 vUv;

  void main() {
    vec3 c = uHasMap > 0.5 ? texture2D(uMap, vUv).rgb : vec3(0.08);

    if (uHasOverlay > 0.5) {
      vec4 ov = texture2D(uOverlay, vUv);
      c = mix(c, ov.rgb, ov.a);
    }

    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    vec2 q = abs(p) - (vec2(uAspect, 1.0) * 0.5 - uRadius);
    float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
    float a = 1.0 - smoothstep(-0.003, 0.003, sd);

    gl_FragColor = vec4(c, a * uAlpha);
  }
`;

const POST_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const GLASS_GLSL = `
  vec4 smear(vec2 uv, vec2 dir, float spread) {
    vec4 acc = vec4(0.0);
    for (int i = 0; i < 12; i++) {
      float k = float(i) / 11.0 - 0.5;
      acc += texture2D(tScene, uv + dir * k * spread);
    }
    return acc / 12.0;
  }

  vec4 frost(vec2 uv, float radiusPx) {
    vec4 acc = texture2D(tScene, uv);
    float wsum = 1.0;
    for (int i = 1; i < 32; i++) {
      float fi = float(i);
      float rr = sqrt(fi / 31.0);
      float a = fi * 2.39996;
      vec2 o = vec2(cos(a), sin(a)) * rr * radiusPx / uRes;
      float w = 1.0 - 0.6 * rr;
      acc += texture2D(tScene, uv + o) * w;
      wsum += w;
    }
    return acc / wsum;
  }

  float glassH(vec2 p) {
    return sin(p.x * 7.0 + sin(p.y * 4.0) * 1.5) * 0.5 + sin(p.y * 9.0 - p.x * 3.0) * 0.5;
  }
`;

const POST_FRAG = `
  uniform sampler2D tScene;
  uniform vec2 uRes;
  uniform float uGlass;
  varying vec2 vUv;
  ${GLASS_GLSL}

  void main() {
    float aspect = uRes.x / uRes.y;
    float side = sign(vUv.x - 0.5);
    float dx = abs(vUv.x - 0.5);

    float dE = (0.5 - dx) * aspect;
    float r = 1.0 - clamp(dE / 0.2, 0.0, 1.0);
    float g = r * uGlass;
    float g2 = r * r * r * uGlass;

    vec4 col = texture2D(tScene, vUv);
    if (g > 0.001) {
      vec2 uv = vUv;
      uv.x -= side * 0.035 * g2;
      uv.y = 0.5 + (vUv.y - 0.5) / (1.0 + 0.14 * g2);
      vec2 q = vUv * vec2(aspect, 1.0);
      float e = 0.002;
      vec2 slope = vec2(glassH(q + vec2(e, 0.0)) - glassH(q - vec2(e, 0.0)), glassH(q + vec2(0.0, e)) - glassH(q - vec2(0.0, e))) / (2.0 * e);
      uv += slope * 0.004 * g;
      vec4 frosted = 0.7 * frost(uv, 42.0 * g) + 0.3 * smear(uv, vec2(side, 0.0), 0.06 * g2);
      frosted.rgb = mix(frosted.rgb, frosted.rgb * 0.88 + 0.07 * frosted.a, 0.6 * g);
      col = mix(col, frosted, smoothstep(0.0, 0.1, g));
    }

    gl_FragColor = col;
  }
`;

export function sansFamily() {
  const probe = document.createElement('span');

  probe.style.fontFamily = 'var(--font-sans)';
  document.body.appendChild(probe);

  const fontFamily = getComputedStyle(probe).fontFamily;

  document.body.removeChild(probe);

  return fontFamily || 'system-ui, sans-serif';
}

function createOverlayTexture(title, fontFamily) {
  const width = 640;
  const height = Math.round(width / ASPECT_RATIO);
  const canvas = document.createElement('canvas');

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0.62 * height, 0, height);

  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0.62 * height, width, 0.38 * height);
  ctx.fillStyle = '#ffffff';
  ctx.font = `500 22px ${fontFamily}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, 22, height - 20);

  const texture = new CanvasTexture(canvas);

  texture.colorSpace = SRGBColorSpace;

  return texture;
}

const INTRO_OFFSET = 7;
const INTRO_DURATION = 1.6;
const INTRO_STAGGER = 0.08;
const INTRO_LEAD = 3;
const easeExpoOut = gsap.parseEase('expo.out');

function CarouselScene({ ring, state, glass, pickRef, active }) {
  const { gl, camera, size, scene } = useThree();
  const meshRefs = useRef([]);
  const hitDataRef = useRef([]);

  const materials = useMemo(
    () =>
      ring.map(
        () =>
          new ShaderMaterial({
            vertexShader: SLIDE_VERT,
            fragmentShader: SLIDE_FRAG,
            transparent: true,
            uniforms: {
              uMap: { value: null },
              uOverlay: { value: null },
              uHasMap: { value: 0 },
              uHasOverlay: { value: 0 },
              uAlpha: { value: 1 },
              uAspect: { value: ASPECT_RATIO },
              uPsi: { value: 0 },
              uScale: { value: 1 },
              uR: { value: 2.28 },
              uEdgeScale: { value: 0.35 },
              uVisible: { value: VISIBLE_ANGLE },
              uBendReach: { value: BEND_REACH },
              uRadius: { value: 0 },
              uBrand: { value: BRAND_COLOR },
            },
          }),
      ),
    [ring],
  );

  const imageTexturesRef = useRef([]);
  const videoEntriesRef = useRef([]);
  const videoReadyRef = useRef([]);

  const post = useMemo(() => {
    const rt = new WebGLRenderTarget(1, 1, { depthBuffer: true });
    const mat = new ShaderMaterial({
      vertexShader: POST_VERT,
      fragmentShader: POST_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tScene: { value: rt.texture },
        uRes: { value: new Vector2(1, 1) },
        uGlass: { value: 1 },
      },
    });
    const quad = new Mesh(new PlaneGeometry(2, 2), mat);
    const postScene = new Scene();

    postScene.add(quad);

    return {
      rt,
      mat,
      postScene,
      postCam: new OrthographicCamera(-1, 1, 1, -1, 0, 1),
    };
  }, []);

  useEffect(() => {
    const projectedScale = (psi, dist) =>
      (dist * (3.72 * Math.cos(psi) + 2.28)) /
      Math.pow(3.72 + 2.28 * Math.cos(psi), 2);
    let gapFn = () => 0.04;
    let halfWidth = 1;
    let edgePsi = 0;

    for (let pass = 0; pass < 4; pass++) {
      rebuildArcTable(gapFn);
      const psi2 = sampleArc(2).psi;

      edgePsi = psi2 - gapFn(psi2) / 2 / 2.28;
      halfWidth =
        (2.28 * Math.sin(edgePsi)) / (3.72 + 2.28 * Math.cos(edgePsi)) / 1.33;

      const dist = size.width / 2 / halfWidth;

      gapFn = (psi) => 8 / projectedScale(psi, dist);
    }

    rebuildArcTable(gapFn);
    state.current.edgePsi = edgePsi;
    state.current.gap0 = gapFn(0);
    state.current.gapAt = gapFn;
    camera.fov =
      (2 * Math.atan(halfWidth / (size.width / size.height)) * 180) / Math.PI;
    camera.position.set(0, 0, 3.72);
    camera.updateProjectionMatrix();
    state.current.wpx = (size.width / 2) * (1 / 6 / halfWidth);

    const dpr = gl.getPixelRatio();

    post.rt.setSize(Math.round(size.width * dpr), Math.round(size.height * dpr));
    post.mat.uniforms.uRes.value.set(size.width * dpr, size.height * dpr);
  }, [size, camera, gl, post, materials, state]);

  useEffect(() => {
    let isMounted = true;

    document.fonts.ready.then(() => {
      if (!isMounted) {
        return;
      }

      const fontFamily = sansFamily();

      ring.forEach((item, index) => {
        materials[index].uniforms.uOverlay.value = createOverlayTexture(
          item.title,
          fontFamily,
        );
        materials[index].uniforms.uHasOverlay.value = 1;
      });
    });

    ring.forEach((item, index) => {
      const mat = materials[index];

      loadImageBitmap(item.image, { maxWidth: 720 })
        .then((bitmap) => {
          if (!isMounted) {
            return;
          }

          const texture = new Texture(bitmap);

          texture.flipY = false;
          texture.colorSpace = SRGBColorSpace;
          texture.needsUpdate = true;
          imageTexturesRef.current[index] = texture;

          if (!videoReadyRef.current[index]) {
            mat.uniforms.uMap.value = texture;
            mat.uniforms.uHasMap.value = 1;
          }
        })
        .catch(() => {});
    });

    return () => {
      isMounted = false;
    };
  }, [ring, materials]);

  useEffect(() => {
    const entries = ring.map((item, index) => {
      if (!item.video) {
        return null;
      }

      const video = document.createElement('video');

      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'none';
      video.src = item.video;

      const tex = new VideoTexture(video);

      tex.colorSpace = SRGBColorSpace;
      video.addEventListener(
        'loadeddata',
        () => {
          videoReadyRef.current[index] = true;
          materials[index].uniforms.uMap.value = tex;
          materials[index].uniforms.uHasMap.value = 1;
        },
        { once: true },
      );

      return { v: video, tex };
    });

    videoEntriesRef.current = entries;

    return () => {
      entries.forEach((entry) => {
        if (entry) {
          entry.v.pause();
          entry.v.removeAttribute('src');
          entry.v.load();
          entry.tex.dispose();
        }
      });
      videoEntriesRef.current = [];
      videoReadyRef.current = [];
    };
  }, [ring, materials]);

  useEffect(() => {
    if (!active) {
      videoEntriesRef.current.forEach((entry) => entry?.v.pause());
    }
  }, [active]);

  useFrame((_, delta) => {
    const st = state.current;
    const dtFrames = 60 * Math.min(delta, 0.1);

    if (st.autoplay && !st.reduce) {
      st.offset += (st.speed * dtFrames) / 60;
    }

    if (st.intro && st.introT != null) {
      st.introT += Math.min(delta, 0.1);

      if (st.introT > INTRO_DURATION + 2 * INTRO_LEAD * INTRO_STAGGER) {
        st.intro = false;
      }
    }

    if (!st.dragging && Math.abs(st.velocity) > 2e-5) {
      st.offset += st.velocity * dtFrames;
      st.velocity *= Math.pow(0.94, dtFrames);
    }

    const total = ring.length;

    meshRefs.current.forEach((mesh, index) => {
      if (!mesh) {
        return;
      }

      const baseSlot =
        MathUtils.euclideanModulo(index + st.offset + total / 2, total) -
        total / 2;
      let introShift = 0;

      if (st.intro) {
        introShift =
          st.introT == null
            ? INTRO_OFFSET
            : INTRO_OFFSET *
              (1 -
                easeExpoOut(
                  MathUtils.clamp(
                    (st.introT - (INTRO_LEAD - baseSlot) * INTRO_STAGGER) /
                      INTRO_DURATION,
                    0,
                    1,
                  ),
                ));
      }

      const slot = baseSlot - introShift;
      const psiStart = sampleArc(slot - 0.5).psi;
      const psiEnd = sampleArc(slot + 0.5).psi;
      const psi = (psiStart + psiEnd) / 2;
      const absPsi = Math.abs(psi);
      let isInIntroView = true;

      if (st.intro) {
        const psiA = Math.abs(sampleArc(baseSlot - 0.5).psi);
        const psiB = Math.abs(sampleArc(baseSlot + 0.5).psi);

        isInIntroView =
          baseSlot * (baseSlot + 1) <= 0 ||
          Math.min(psiA, psiB) < (st.edgePsi || 1.2);
      }

      const alpha =
        absPsi > CULL_ANGLE || slot < -total / 2 || !isInIntroView ? 0 : 1;

      mesh.visible = alpha > 0;

      const scale = Math.max(
        0.2,
        2.28 * (psiEnd - psiStart) - (st.gapAt ? st.gapAt(psi) : 0.04),
      );
      const halfAngle = (0.5 * scale) / 2.28;

      hitDataRef.current[index] = { psi, half: halfAngle, on: alpha > 0 };

      const uniforms = materials[index].uniforms;

      uniforms.uAlpha.value = alpha;
      uniforms.uPsi.value = psi;
      uniforms.uScale.value = scale;

      const videoEntry = videoEntriesRef.current[index];

      if (videoEntry) {
        const shouldPlay =
          alpha > 0 &&
          absPsi - halfAngle < (st.edgePsi || 1.2) + 0.15 &&
          !st.reduce;

        if (shouldPlay && videoEntry.v.paused) {
          videoEntry.v.play().catch(() => {});
        } else if (!shouldPlay && !videoEntry.v.paused) {
          videoEntry.v.pause();
        }
      }
    });

    post.mat.uniforms.uGlass.value = +!!glass;
    gl.setRenderTarget(post.rt);
    gl.clear();
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.clear();
    gl.render(post.postScene, post.postCam);
  }, 1);

  useEffect(() => {
    const raycaster = new Raycaster();
    const pointer = new Vector2();

    pickRef.current = (clientX, clientY) => {
      const rect = gl.domElement.getBoundingClientRect();

      pointer.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -(((clientY - rect.top) / rect.height) * 2) + 1,
      );
      raycaster.setFromCamera(pointer, camera);

      const { origin, direction } = raycaster.ray;
      const a = direction.x * direction.x + direction.z * direction.z;
      const b = 2 * (origin.x * direction.x + origin.z * direction.z);
      const disc =
        b * b -
        4 * a * (origin.x * origin.x + origin.z * origin.z - 2.28 * 2.28);

      if (disc < 0 || a === 0) {
        return null;
      }

      for (const dist of [
        (-b - Math.sqrt(disc)) / (2 * a),
        (-b + Math.sqrt(disc)) / (2 * a),
      ]) {
        if (dist <= 0) {
          continue;
        }

        const hitX = origin.x + direction.x * dist;
        const hitY = origin.y + direction.y * dist;
        const angle = Math.atan2(hitX, -(origin.z + direction.z * dist));

        if (Math.abs(hitY) > (0.5 * getEdgeScale(angle)) / ASPECT_RATIO) {
          continue;
        }

        const hitIndex = hitDataRef.current.findIndex(
          (entry) => entry?.on && Math.abs(angle - entry.psi) <= entry.half,
        );

        if (hitIndex >= 0) {
          return ring[hitIndex].slug;
        }
      }

      return null;
    };

    return () => {
      pickRef.current = null;
    };
  }, [gl, camera, ring, pickRef]);

  return ring.map((item, index) => (
    <mesh
      key={`${item.slug}-${index}`}
      ref={(el) => {
        meshRefs.current[index] = el;
      }}
      geometry={SLIDE_GEOMETRY}
      material={materials[index]}
      frustumCulled={false}
    />
  ));
}

// NOTE: module id: 184422
export default function CylinderCarousel({
  items = [],
  autoplay = true,
  speed = 0.22,
  className = '',
  onIntro,
}) {
  const containerRef = useRef(null);
  const router = useContext(TransitionRouterContext);
  const isGlass = useBreakpoint('lg');
  const [hasWebGL, setHasWebGL] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const pickRef = useRef(null);
  const navigateRef = useRef(null);
  const stateRef = useRef({
    offset: 0,
    velocity: 0,
    dragging: false,
    autoplay,
    speed,
    reduce: false,
    intro: !!onIntro,
    introT: null,
  });

  stateRef.current.autoplay = autoplay;
  stateRef.current.speed = speed;

  const ring = useMemo(() => {
    const result = [];

    while (items.length && result.length < 12) {
      result.push(...items);
    }

    return result;
  }, [items]);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');

      if (!canvas.getContext('webgl2') && !canvas.getContext('webgl')) {
        setHasWebGL(false);
      }
    } catch {
      setHasWebGL(false);
    }

    stateRef.current.reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
  }, []);

  useEffect(() => {
    if (!onIntro) {
      return;
    }

    const st = stateRef.current;

    onIntro(() => {
      if (st.reduce) {
        st.intro = false;
      } else {
        st.introT = 0;
      }
    });
  }, [onIntro]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    let lastX = 0;
    let lastTime = 0;
    let downX = 0;
    const pixelsToOffset = (px) =>
      px / (stateRef.current.wpx || 300) / (1 + (stateRef.current.gap0 ?? 0.04));

    const onPointerDown = (event) => {
      const st = stateRef.current;

      st.dragging = true;
      st.velocity = 0;
      lastX = event.clientX;
      downX = event.clientX;
      lastTime = performance.now();
    };

    const onPointerMove = (event) => {
      const st = stateRef.current;

      if (!st.dragging) {
        if (container.contains(event.target)) {
          setIsHovering(!!pickRef.current?.(event.clientX, event.clientY));
        }

        return;
      }

      const now = performance.now();
      const deltaOffset = pixelsToOffset(event.clientX - lastX);

      st.offset += deltaOffset;
      st.velocity = (deltaOffset / Math.max(1, now - lastTime)) * (1000 / 60);
      lastX = event.clientX;
      lastTime = now;
    };

    const onPointerUp = () => {
      stateRef.current.dragging = false;
    };

    const onClick = (event) => {
      if (Math.abs(event.clientX - downX) > 6) {
        return;
      }

      const slug = pickRef.current?.(event.clientX, event.clientY);

      if (slug) {
        navigateRef.current(slug);
      }
    };

    const onPointerLeave = () => {
      setIsHovering(false);
    };

    let lastScrollY = window.scrollY;

    const onScroll = () => {
      const scrollY = window.scrollY;

      stateRef.current.offset += 0.6 * pixelsToOffset(scrollY - lastScrollY);
      lastScrollY = scrollY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    container.addEventListener('click', onClick);
    container.addEventListener('pointerleave', onPointerLeave);
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const observer = new IntersectionObserver(
      ([entry]) => setIsActive(entry.isIntersecting),
      { rootMargin: '200px 0px' },
    );

    observer.observe(container);

    return () => {
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('click', onClick);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      observer.disconnect();
    };
  }, [hasWebGL]);

  navigateRef.current = (slug) => {
    const path = `/animations/${slug}`;

    if (router?.push) {
      router.push(path);
    } else {
      window.location.assign(path);
    }
  };

  if (!hasWebGL) {
    return (
      <CarouselFallback
        items={items}
        autoplay={autoplay}
        speed={speed}
        className={className}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative h-full min-h-[320px] w-full touch-pan-y select-none ${isHovering ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'} ${className}`}
    >
      <Canvas
        style={{
          position: 'absolute',
          left: 0,
          top: '-35%',
          width: '100%',
          height: '170%',
          pointerEvents: 'none',
        }}
        frameloop={isActive ? 'always' : 'never'}
        dpr={[1, 1.5]}
        camera={{ fov: 40, near: 0.01, far: 20, position: [0, 0, 3.72] }}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => {
          gl.setClearColor(0, 0);
          gl.domElement.addEventListener('webglcontextlost', (event) =>
            event.preventDefault(),
          );
        }}
      >
        <CarouselScene
          ring={ring}
          state={stateRef}
          glass={isGlass}
          pickRef={pickRef}
          active={isActive}
        />
      </Canvas>
      <ul className="sr-only">
        {items.map((item) => (
          <li key={item.slug}>
            <TransitionLink href={`/animations/${item.slug}`}>{item.title}</TransitionLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
