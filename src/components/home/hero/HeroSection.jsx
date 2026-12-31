'use client';

// Variable Mapping: y -> MEDIA_HEIGHT, w -> MEDIA_PAD_Y, b -> CELL_ASPECT, C -> LENS_COEFFS, j -> easeExpoOut, M -> EMPTY_HOVER, E -> QUAD_VERT, R -> GRID_FRAG, L -> POST_FRAG, N -> hitTestCell, P -> frostMask, S -> cellToItemIndex, k -> GridScene, A -> GridFallback, _ -> LensGrid, U -> SUB_REVEAL_PROPS

import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import {
  CanvasTexture,
  Color,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector4,
  VideoTexture,
  WebGLRenderTarget,
} from 'three';
import { EASE_ANNNIMATE_IN_OUT } from '@/components/animations/Isometricscene'; // NOTE: module id: 576720
import { useRevealTimeline } from '@/hooks/useRevealTimeline'; // NOTE: module id: 228414
import Button from '@/components/ui/Button'; // NOTE: module id: 687989
import AnimatedText from '@/components/animations/AnimatedText'; // NOTE: module id: 218091
import AnimatedHeading from '@/components/animations/AnimatedHeading'; // NOTE: module id: 963160
import Reveal from '@/components/animations/Reveal'; // NOTE: module id: 460391
import TransitionLink from '@/components/navigations/TransitionLink'; // NOTE: module id: 101836
import AvatarStack from '@/components/home/hero/AvatarStack'; // NOTE: module id: 192739
import CylinderCarousel, {
  GLASS_GLSL,
  sansFamily,
} from '@/components/home/hero/CylinderCarousel'; // NOTE: module id: 184422
import { loadImageBitmap } from '@/lib/utils/imageBitmapCache'; // NOTE: module id: 457714
import { TransitionRouterContext } from '@/providers/TransitionRouterContext'; // NOTE: module id: 676040
import { t } from '@/lib/i18n/translate'; // NOTE: module id: 398682
import { useHeroCtaLabel } from '@/hooks/useHeroCtaLabel'; // NOTE: module id: 335900
import { analytics } from '@/lib/utils/logger'; // NOTE: module id: 943348
import {
  EXP_STORAGE_KEY,
  formatExperimentProps,
  IS_EXP_ENABLED,
} from '@/lib/config/experiment'; // NOTE: module id: 499046

const MEDIA_HEIGHT = Math.round(538 / (1280 / 804));
const MEDIA_PAD_Y = (444 - MEDIA_HEIGHT) / 2;
const CELL_ASPECT = 640 / 444;
const LENS_COEFFS = [0.12, 0.07, 0.035, 0.03];
const easeExpoOut = gsap.parseEase('expo.out');
const EMPTY_HOVER = { x: 1e6, y: 1e6, t: 0, on: false, item: -1 };

const QUAD_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const GRID_FRAG = `
  uniform sampler2D uAtlas;
  uniform sampler2D uVideo;
  uniform float uHasAtlas;
  uniform float uVideoOn;
  uniform vec2 uRes;
  uniform vec2 uCell;
  uniform vec2 uPan;
  uniform vec4 uLens;
  uniform vec4 uHoverA;
  uniform vec4 uHoverB;
  uniform vec4 uMedia;
  uniform vec3 uBg;
  uniform vec2 uSlots;
  uniform float uCount;
  uniform float uStride;
  varying vec2 vUv;

  vec2 lens(vec2 s) {
    vec2 s2 = s * s;
    return vec2(
      s.x * (1.0 + uLens.z * s2.x) / (1.0 + uLens.y * s2.y),
      s.y * (1.0 + uLens.w * s2.y) / (1.0 + uLens.x * s2.x)
    );
  }

  float hoverAt(vec2 ci, vec4 h) {
    vec2 d = abs(ci - h.xy);
    return (d.x < 0.5 && d.y < 0.5) ? h.z : 0.0;
  }

  void main() {
    vec2 s = (vUv - 0.5) * 2.0 * vec2(uRes.x / uRes.y, 1.0);
    vec2 cell = lens(s) / uCell - uPan;
    vec2 ci = floor(cell);
    vec2 lc = cell - ci;
    float ha = hoverAt(ci, uHoverA);
    float h = max(ha, hoverAt(ci, uHoverB));

    vec2 m = (lc - uMedia.xy) / (uMedia.zw - uMedia.xy);
    float inMedia = step(0.0, m.x) * step(m.x, 1.0) * step(0.0, m.y) * step(m.y, 1.0);
    vec2 mz = 0.5 + (m - 0.5) / (1.0 + 0.04 * h);

    vec3 c = uBg;
    if (uHasAtlas > 0.5) {
      float idx = mod(ci.x + uStride * ci.y, uCount);
      vec2 slot = vec2(mod(idx, uSlots.x), floor(idx / uSlots.x));
      vec2 lu = inMedia > 0.5 ? uMedia.xy + mz * (uMedia.zw - uMedia.xy) : lc;
      lu = clamp(lu, 0.002, 0.998);
      c = texture2D(uAtlas, vec2((slot.x + lu.x) / uSlots.x, 1.0 - (slot.y + 1.0 - lu.y) / uSlots.y)).rgb;
    }
    if (ha > 0.0 && uVideoOn > 0.5 && inMedia > 0.5) c = texture2D(uVideo, mz).rgb;

    c += (1.0 - inMedia) * h * (0.08 + 0.1 * (1.0 - lc.y));

    vec2 fw = max(fwidth(cell), vec2(1e-5));
    vec2 edge = min(lc, 1.0 - lc) / fw;
    float line = 1.0 - smoothstep(0.0, 1.0, min(edge.x, edge.y));
    c = mix(c, vec3(1.0), 0.07 * line);

    gl_FragColor = vec4(c, 1.0);
  }
`;

const POST_FRAG = `
  #define FALL_FROM 0.12
  #define GLASS_FALL 0.18
  #define GRAD_START 0.80
  #define GRAD_END 0.10
  uniform sampler2D tScene;
  uniform vec2 uRes;
  uniform float uCopyEnd;
  uniform float uFade;
  uniform vec3 uBg;
  varying vec2 vUv;
  ${GLASS_GLSL}

  void main() {
    vec4 col = texture2D(tScene, vUv);
    float y = 1.0 - vUv.y;
    float t = clamp((y - uCopyEnd + FALL_FROM) / (FALL_FROM + GLASS_FALL), 0.0, 1.0);
    float r = 1.0 - smoothstep(0.0, 1.0, pow(t, 1.5));
    if (r > 0.001) {
      vec4 frosted = frost(vUv, 14.0 * r);
      frosted.rgb = mix(frosted.rgb, frosted.rgb * 0.92 + 0.04 * frosted.a, 0.5 * r);
      col = mix(col, frosted, smoothstep(0.0, 0.1, r));
    }
    float gt = clamp((GRAD_START - y) / (GRAD_START - GRAD_END), 0.0, 1.0);
    col.rgb = mix(col.rgb, uBg, 1.0 - (1.0 - gt) * (1.0 - gt));
    col.rgb = mix(col.rgb, uBg, 0.55 * smoothstep(0.6, 1.4, length((vUv - 0.5) * 2.0)));
    gl_FragColor = vec4(mix(uBg, col.rgb, uFade), 1.0);
  }
`;

function hitTestCell(state, u, v) {
  const sx = (u - 0.5) * 2 * (state.w / state.h);
  const sy = (v - 0.5) * 2;
  const sx2 = sx * sx;
  const sy2 = sy * sy;
  const lens = state.lens;
  const lx = (sx * (1 + lens[2] * sx2)) / (1 + lens[1] * sy2);
  const ly = (sy * (1 + lens[3] * sy2)) / (1 + lens[0] * sx2);

  return {
    x: Math.floor(lx / state.cell.x - state.panU.x),
    y: Math.floor(ly / state.cell.y - state.panU.y),
  };
}

const frostMask = (state, v) => {
  const tVal =
    Math.min(1, Math.max(0, (1 - v - state.copyEnd + 0.12) / 0.3)) ** 1.5;

  return 1 - tVal * tVal * (3 - 2 * tVal);
};

const cellToItemIndex = (cell, count) =>
  (((cell.x + 3 * cell.y) % count) + count) % count;

function GridScene({ items, state, active }) {
  const { gl, size } = useThree();
  const count = items.length;
  const rows = Math.ceil(count / 4);
  const videosRef = useRef([]);

  const resources = useMemo(() => {
    const computed = getComputedStyle(gl.domElement);
    const getVar = (name, fallback) =>
      computed.getPropertyValue(name).trim() || fallback;
    const colors = {
      bg: getVar('--background', '#141314'),
      fg: getVar('--foreground', '#eeeeee'),
    };
    const rt = new WebGLRenderTarget(1, 1, { depthBuffer: false });
    const quad = new PlaneGeometry(2, 2);
    const hexMatch =
      /^#([0-9a-f]{6})$/i.exec(colors.bg) || /^#([0-9a-f]{6})$/i.exec('#141314');
    const hexInt = parseInt(hexMatch[1], 16);
    const bgColor = new Color(
      ((hexInt >> 16) & 255) / 255,
      ((hexInt >> 8) & 255) / 255,
      (hexInt & 255) / 255,
    );

    const grid = new ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: GRID_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uAtlas: { value: null },
        uVideo: { value: null },
        uHasAtlas: { value: 0 },
        uVideoOn: { value: 0 },
        uRes: { value: new Vector2(1, 1) },
        uCell: { value: new Vector2(1, 1) },
        uPan: { value: new Vector2() },
        uLens: { value: new Vector4(...LENS_COEFFS) },
        uHoverA: { value: new Vector4(EMPTY_HOVER.x, EMPTY_HOVER.y, 0, 0) },
        uHoverB: { value: new Vector4(EMPTY_HOVER.x, EMPTY_HOVER.y, 0, 0) },
        uMedia: {
          value: new Vector4(
            51 / 640,
            MEDIA_PAD_Y / 444,
            589 / 640,
            (MEDIA_PAD_Y + MEDIA_HEIGHT) / 444,
          ),
        },
        uBg: { value: bgColor },
        uSlots: { value: new Vector2(4, rows) },
        uCount: { value: count },
        uStride: { value: 3 },
      },
    });

    const post = new ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: POST_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tScene: { value: rt.texture },
        uRes: { value: new Vector2(1, 1) },
        uCopyEnd: { value: 0.5 },
        uFade: { value: 0 },
        uBg: { value: bgColor },
      },
    });

    const makeMesh = (mat) => {
      const mesh = new Mesh(quad, mat);

      mesh.frustumCulled = false;

      return mesh;
    };

    const gridScene = new Scene();

    gridScene.add(makeMesh(grid));

    const postScene = new Scene();

    postScene.add(makeMesh(post));

    return {
      rt,
      quad,
      grid,
      post,
      gridScene,
      postScene,
      colors,
      cam: new OrthographicCamera(-1, 1, 1, -1, 0, 1),
    };
  }, [gl, count, rows]);

  useEffect(
    () => () => {
      resources.rt.dispose();
      resources.quad.dispose();
      resources.grid.dispose();
      resources.post.dispose();
    },
    [resources],
  );

  useEffect(() => {
    const dpr = gl.getPixelRatio();

    resources.rt.setSize(
      Math.round(size.width * dpr),
      Math.round(size.height * dpr),
    );
    resources.grid.uniforms.uRes.value.set(size.width * dpr, size.height * dpr);
    resources.post.uniforms.uRes.value.set(size.width * dpr, size.height * dpr);

    const st = state.current;
    const aspect = size.width / size.height;

    st.w = size.width;
    st.h = size.height;
    st.cellPx = size.width * (aspect < 1 ? 0.62 : aspect < 1.3 ? 0.36 : 0.26);
  }, [size, gl, resources, state]);

  useEffect(() => {
    let isMounted = true;
    let atlasTexture = null;
    const bitmapsPromise = items.map((item) =>
      loadImageBitmap(item.image, { maxWidth: 720 }).catch(() => null),
    );

    Promise.all([document.fonts.ready, ...bitmapsPromise]).then(
      ([, ...bitmaps]) => {
        if (!isMounted) {
          return;
        }

        const { bg, fg } = resources.colors;
        const canvas = document.createElement('canvas');

        canvas.width = 2560;
        canvas.height = 444 * rows;

        const ctx = canvas.getContext('2d');

        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = `500 19px ${sansFamily()}`;
        ctx.textBaseline = 'middle';
        ctx.fillStyle = fg;

        items.forEach((item, index) => {
          const x0 = (index % 4) * 640;
          const y0 = Math.floor(index / 4) * 444;
          const bitmap = bitmaps[index];

          if (bitmap) {
            const scale = Math.max(538 / bitmap.width, MEDIA_HEIGHT / bitmap.height);
            const sw = 538 / scale;
            const sh = MEDIA_HEIGHT / scale;

            ctx.save();
            ctx.translate(x0 + 51, y0 + MEDIA_PAD_Y + MEDIA_HEIGHT);
            ctx.scale(1, -1);
            ctx.drawImage(
              bitmap,
              (bitmap.width - sw) / 2,
              (bitmap.height - sh) / 2,
              sw,
              sh,
              0,
              0,
              538,
              MEDIA_HEIGHT,
            );
            ctx.restore();
          }

          ctx.fillText(
            item.title,
            x0 + 51,
            y0 + MEDIA_PAD_Y + MEDIA_HEIGHT + MEDIA_PAD_Y / 2,
          );
        });

        atlasTexture = new CanvasTexture(canvas);
        atlasTexture.colorSpace = SRGBColorSpace;
        atlasTexture.generateMipmaps = false;
        atlasTexture.minFilter = LinearFilter;
        resources.grid.uniforms.uAtlas.value = atlasTexture;
        resources.grid.uniforms.uHasAtlas.value = 1;
      },
    );

    return () => {
      isMounted = false;
      atlasTexture?.dispose();
    };
  }, [items, resources, rows]);

  useEffect(
    () => () => {
      videosRef.current.forEach((entry) => {
        if (entry) {
          entry.v.pause();
          entry.v.removeAttribute('src');
          entry.v.load();
          entry.tex.dispose();
        }
      });
      videosRef.current = [];
    },
    [items],
  );

  useFrame((_, delta) => {
    const st = state.current;
    const dt = Math.min(delta, 0.1);
    const dtFrames = 60 * dt;

    if (!st.reduce) {
      st.pan.x += 0.05 * dt;
    }

    if (!st.dragging) {
      st.pan.x += st.vel.x * dtFrames;
      st.pan.y += st.vel.y * dtFrames;

      const damping = Math.pow(0.94, dtFrames);

      st.vel.x *= damping;
      st.vel.y *= damping;
    }

    const speed = Math.hypot(st.vel.x, st.vel.y);

    st.bend += (1 + Math.min(0.6, 6 * speed) - st.bend) * (1 - Math.pow(0.9, dtFrames));

    const leanLerp = 1 - Math.pow(0.95, dtFrames);

    st.lean.x += (st.leanTo.x - st.lean.x) * leanLerp;
    st.lean.y += (st.leanTo.y - st.lean.y) * leanLerp;

    let scale = 1;
    let lensExtra = 0;
    let panIntroY = 0;
    let fade = 1;

    if (st.intro) {
      if (st.introT == null) {
        fade = 0;
      } else {
        st.introT += dt;
        const progress = easeExpoOut(Math.min(1, st.introT / 1.6));

        scale = 0.7 + 0.3 * progress;
        lensExtra = 1.6 * (1 - progress);
        panIntroY = -0.6 * (1 - progress);
        fade = easeExpoOut(Math.min(1, st.introT / 0.6));

        if (st.introT >= 1.6) {
          st.intro = false;
        }
      }
    }

    const scrollLens = st.reduce ? 1 : 1 - st.scrollP;

    fade *= 1 - 0.5 * Math.min(1, st.scrollP / 0.35);

    for (let i = 0; i < 4; i++) {
      st.lens[i] = LENS_COEFFS[i] * (st.bend + lensExtra) * scrollLens;
    }

    st.cell.x = (st.cellPx * scale) / (st.h / 2);
    st.cell.y = st.cell.x / CELL_ASPECT;
    st.panU.x = st.pan.x + st.lean.x;
    st.panU.y = st.pan.y + st.lean.y + panIntroY;

    let hoveredCell = null;

    if (!st.dragging && !st.intro) {
      if (st.touch) {
        if (speed < 0.004) {
          hoveredCell = hitTestCell(st, 0.5, (1 - st.copyEnd - 0.18) / 2);
        }
      } else if (st.pointer && frostMask(st, st.pointer.v) < 0.3) {
        hoveredCell = hitTestCell(st, st.pointer.u, st.pointer.v);
      }
    }

    const prevHover = st.hoverA;
    const hoverChanged = hoveredCell
      ? !prevHover.on ||
        hoveredCell.x !== prevHover.x ||
        hoveredCell.y !== prevHover.y
      : prevHover.on;

    if (hoverChanged) {
      st.hoverB = prevHover;
      st.hoverA = hoveredCell
        ? {
            x: hoveredCell.x,
            y: hoveredCell.y,
            t: 0,
            on: true,
            item: cellToItemIndex(hoveredCell, count),
          }
        : { ...EMPTY_HOVER };
      st.setCursor?.(!!hoveredCell && !st.touch);
    }

    const hoverLerp = 1 - Math.pow(0.82, dtFrames);

    st.hoverA.t += (!!st.hoverA.on - st.hoverA.t) * hoverLerp;
    st.hoverB.t -= st.hoverB.t * hoverLerp;

    const targetVideoIndex =
      st.hoverA.on && active && !st.reduce ? st.hoverA.item : -1;

    if (targetVideoIndex !== st.playing) {
      if (st.playing >= 0) {
        videosRef.current[st.playing]?.v.pause();
      }

      st.playing = -1;

      const entry =
        targetVideoIndex >= 0
          ? (() => {
              let existing = videosRef.current[targetVideoIndex];

              if (!existing && items[targetVideoIndex]?.video) {
                const video = document.createElement('video');

                video.crossOrigin = 'anonymous';
                video.muted = true;
                video.loop = true;
                video.playsInline = true;
                video.preload = 'auto';
                video.src = items[targetVideoIndex].video;

                const tex = new VideoTexture(video);

                tex.colorSpace = SRGBColorSpace;
                existing = { v: video, tex, ready: false };
                video.addEventListener(
                  'loadeddata',
                  () => {
                    existing.ready = true;
                  },
                  { once: true },
                );
                videosRef.current[targetVideoIndex] = existing;
              }

              return existing;
            })()
          : null;

      if (entry) {
        entry.v.currentTime = 0;
        entry.v.play().catch(() => {});
        st.playing = targetVideoIndex;
      }
    }

    const activeVideo = st.playing >= 0 ? videosRef.current[st.playing] : null;
    const gridUniforms = resources.grid.uniforms;

    gridUniforms.uVideoOn.value = +!!activeVideo?.ready;

    if (activeVideo?.ready) {
      gridUniforms.uVideo.value = activeVideo.tex;
    }

    gridUniforms.uLens.value.fromArray(st.lens);
    gridUniforms.uCell.value.set(st.cell.x, st.cell.y);
    gridUniforms.uPan.value.set(st.panU.x, st.panU.y);
    gridUniforms.uHoverA.value.set(st.hoverA.x, st.hoverA.y, st.hoverA.t, 0);
    gridUniforms.uHoverB.value.set(st.hoverB.x, st.hoverB.y, st.hoverB.t, 0);

    const postUniforms = resources.post.uniforms;

    postUniforms.uCopyEnd.value = st.copyEnd;
    postUniforms.uFade.value = fade;

    gl.setRenderTarget(resources.rt);
    gl.render(resources.gridScene, resources.cam);
    gl.setRenderTarget(null);
    gl.render(resources.postScene, resources.cam);
  }, 1);

  return null;
}

function GridFallback({ items, copyEnd }) {
  return (
    <>
      <div className="absolute inset-0 grid grid-cols-2 content-center gap-px overflow-hidden lg:grid-cols-4">
        {items.map((item) => (
          <img
            key={item.slug}
            src={item.image}
            alt=""
            className="block aspect-[1280/804] object-cover"
            style={{ width: '100%', height: '100%' }}
          />
        ))}
      </div>
      <div
        className="absolute inset-x-0 top-0 bg-linear-to-b from-background via-background/90 to-transparent"
        style={{ height: `${(copyEnd + 0.18) * 100}%` }}
      />
    </>
  );
}

function LensGrid({ items = [], onIntro, glassRef, className = '' }) {
  const containerRef = useRef(null);
  const router = useContext(TransitionRouterContext);
  const [hasWebGL, setHasWebGL] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [copyEnd, setCopyEnd] = useState(0.45);
  const stateRef = useRef({
    pan: { x: -0.5, y: -0.5 },
    panU: { x: -0.5, y: -0.5 },
    vel: { x: 0, y: 0 },
    lean: { x: 0, y: 0 },
    leanTo: { x: 0, y: 0 },
    cell: { x: 1, y: 1 },
    lens: [...LENS_COEFFS],
    bend: 1,
    w: 1,
    h: 1,
    cellPx: 300,
    copyEnd: 0.45,
    scrollP: 0,
    dragging: false,
    pointer: null,
    touch: false,
    reduce: false,
    intro: !!onIntro,
    introT: null,
    hoverA: { ...EMPTY_HOVER },
    hoverB: { ...EMPTY_HOVER },
    playing: -1,
  });

  stateRef.current.copyEnd = copyEnd;

  useEffect(() => {
    try {
      if (!document.createElement('canvas').getContext('webgl2')) {
        setHasWebGL(false);
      }
    } catch {
      setHasWebGL(false);
    }

    stateRef.current.reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    stateRef.current.touch = window.matchMedia('(hover: none)').matches;
    stateRef.current.setCursor = (isPointer) => {
      if (containerRef.current) {
        containerRef.current.style.cursor = isPointer ? 'pointer' : '';
      }
    };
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
    const glassEl = glassRef?.current;

    if (!container || !glassEl) {
      return;
    }

    const observer = new ResizeObserver(() => {
      const height = container.offsetHeight || 1;

      setCopyEnd(Math.min(0.8, (glassEl.offsetTop + glassEl.offsetHeight) / height));
    });

    observer.observe(container);
    observer.observe(glassEl);

    return () => observer.disconnect();
  }, [glassRef]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container || !hasWebGL) {
      return;
    }

    const st = stateRef.current;
    let lastX = 0;
    let lastY = 0;
    let lastTime = 0;
    let downX = 0;
    let downY = 0;
    let left = 0;
    let top = 0;

    const measure = () => {
      const rect = container.getBoundingClientRect();

      left = rect.left;
      top = rect.top + window.scrollY;
    };

    measure();

    const toUv = (event) => ({
      u: (event.clientX - left) / st.w,
      v: 1 - (event.clientY - (top - window.scrollY)) / st.h,
    });

    const onPointerDown = (event) => {
      st.dragging = true;
      st.vel.x = 0;
      st.vel.y = 0;
      lastX = downX = event.clientX;
      lastY = downY = event.clientY;
      lastTime = performance.now();
    };

    const onPointerMove = (event) => {
      if (!st.dragging) {
        if (event.pointerType === 'mouse' && container.contains(event.target)) {
          st.pointer = toUv(event);
          st.leanTo.x = -(0.06 * (2 * (st.pointer.u - 0.5)));
          st.leanTo.y = -(0.06 * (2 * (st.pointer.v - 0.5)));
        }

        return;
      }

      const now = performance.now();
      const dx = (event.clientX - lastX) / st.cellPx;
      const dy = st.touch ? 0 : -(event.clientY - lastY) / (st.cellPx / CELL_ASPECT);

      st.pan.x += dx;
      st.pan.y += dy;

      const velScale = 1000 / 60 / Math.max(1, now - lastTime);

      st.vel.x = dx * velScale;
      st.vel.y = dy * velScale;
      lastX = event.clientX;
      lastY = event.clientY;
      lastTime = now;
    };

    const onPointerUp = () => {
      st.dragging = false;
    };

    const onPointerLeave = () => {
      st.pointer = null;
      st.leanTo.x = 0;
      st.leanTo.y = 0;
    };

    const onClick = (event) => {
      if (Math.hypot(event.clientX - downX, event.clientY - downY) > 6) {
        return;
      }

      const uv = toUv(event);

      if (frostMask(st, uv.v) >= 0.3 || !items.length) {
        return;
      }

      const slug = items[cellToItemIndex(hitTestCell(st, uv.u, uv.v), items.length)].slug;
      const path = `/animations/${slug}`;

      if (router?.push) {
        router.push(path);
      } else {
        window.location.assign(path);
      }
    };

    let lastScrollY = window.scrollY;

    const onScroll = () => {
      const scrollY = window.scrollY;

      st.pan.y -= ((scrollY - lastScrollY) / (st.cellPx / CELL_ASPECT)) * 0.4;
      st.scrollP = Math.min(1, Math.max(0, (scrollY - top) / st.h));
      lastScrollY = scrollY;
    };

    st.scrollP = Math.min(
      1,
      Math.max(0, (lastScrollY - top) / container.offsetHeight),
    );

    const resizeObserver = new ResizeObserver(measure);

    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => setIsActive(entry.isIntersecting),
      { rootMargin: '200px 0px' },
    );

    intersectionObserver.observe(container);
    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointerleave', onPointerLeave);
    container.addEventListener('click', onClick);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('click', onClick);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('scroll', onScroll);
    };
  }, [hasWebGL, items, router]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing ${className}`}
    >
      {hasWebGL ? (
        <Canvas
          frameloop={isActive ? 'always' : 'never'}
          dpr={[1, 1.5]}
          gl={{ alpha: false, antialias: false, powerPreference: 'low-power' }}
          onCreated={({ gl }) =>
            gl.domElement.addEventListener('webglcontextlost', (event) =>
              event.preventDefault(),
            )
          }
        >
          <GridScene items={items} state={stateRef} active={isActive} />
        </Canvas>
      ) : (
        <GridFallback items={items} copyEnd={copyEnd} />
      )}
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

const SUB_REVEAL_PROPS = {
  type: 'lines',
  mask: 'lines',
  duration: 0.6,
  stagger: 0.03,
  ease: 'power2.out',
  animationProps: { yPercent: 100 },
  triggerMode: 'pageEnter',
};

// NOTE: module id: 758001
export default function HeroSection({
  items = [],
  freeCount = 0,
  variant = 'slider',
  headline = 'award',
  teaser = null,
}) {
  const isGrid = variant === 'grid';
  const ctaLabel = useHeroCtaLabel(t);

  useEffect(() => {
    if (!IS_EXP_ENABLED) {
      return;
    }

    const experiment = { hero: variant, headline };

    try {
      window.sessionStorage.setItem(EXP_STORAGE_KEY, JSON.stringify(experiment));
    } catch {}

    analytics.register(formatExperimentProps(experiment));
    analytics.track(
      'homepage_experiment_viewed',
      formatExperimentProps(experiment),
    );
  }, [variant, headline]);

  const trackCta = (cta) => () =>
    analytics.track('hero_cta_clicked', {
      cta,
      ...formatExperimentProps({ hero: variant, headline }),
    });

  const sectionRef = useRef(null);
  const copyWrapperRef = useRef(null);
  const copyInnerRef = useRef(null);
  const mediaRef = useRef(null);
  const desktopTeaserRef = useRef(null);
  const mobileTeaserRef = useRef(null);
  const introTriggerRef = useRef(null);
  const registerIntro = useCallback((fn) => {
    introTriggerRef.current = fn;
  }, []);

  useRevealTimeline(sectionRef, {
    mode: 'hero',
    build: () => {
      const wrapper = copyWrapperRef.current;
      const centerCopy = () => {
        const sectionRect = sectionRef.current.getBoundingClientRect();
        const innerRect = copyInnerRef.current.getBoundingClientRect();
        const currentY = Number(gsap.getProperty(wrapper, 'y')) || 0;

        gsap.set(wrapper, {
          y:
            sectionRect.top +
            sectionRect.height / 2 -
            (innerRect.top - currentY + innerRect.height / 2),
        });
      };

      centerCopy();

      return gsap
        .timeline({ paused: true })
        .call(centerCopy, null, 0)
        .to(
          wrapper,
          { y: 0, duration: 1.1, ease: EASE_ANNNIMATE_IN_OUT },
          0.4,
        )
        .fromTo(
          [
            mediaRef.current,
            desktopTeaserRef.current,
            mobileTeaserRef.current,
          ].filter(Boolean),
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.3, ease: 'power2.out' },
          0.4 + 0.55,
        )
        .call(() => introTriggerRef.current?.(), null, 0.4 + 0.55);
    },
  });

  return (
    <section
      ref={sectionRef}
      data-theme="dark"
      className="relative flex h-[calc(100svh-var(--anm-top-strip-h,0px))] min-h-[680px] flex-col overflow-hidden bg-background pt-112 text-foreground lg:pt-136"
    >
      {isGrid && (
        <div ref={mediaRef} className="invisible absolute inset-0">
          <LensGrid
            items={items}
            onIntro={registerIntro}
            glassRef={copyWrapperRef}
          />
        </div>
      )}
      <div
        ref={copyWrapperRef}
        className={`v2-container relative z-10 shrink-0 text-center ${isGrid ? 'pointer-events-none' : ''}`}
      >
        <div ref={copyInnerRef}>
          <AnimatedHeading
            as="h1"
            sizeClass="text-h1"
            className="hero-headline mx-auto max-w-[22ch] font-medium text-balance"
            trigger="pageEnter"
          >
            {t(
              headline === 'client'
                ? 'home-v3.hero.headlineClient'
                : 'home-v3.hero.headline',
            )}
          </AnimatedHeading>
          <AnimatedText
            tag="p"
            className={`text-body-lg mx-auto mt-24 max-w-[46rem] ${isGrid ? 'text-foreground-reading' : 'text-foreground-muted'}`}
            {...SUB_REVEAL_PROPS}
            delay={0.4}
          >
            {t('home-v3.hero.sub')}
          </AnimatedText>
          <Reveal
            className={`mt-32 flex flex-wrap items-center justify-center gap-12 ${isGrid ? 'pointer-events-auto' : ''}`}
            delay={0.55}
          >
            <Button
              href="/checkout?plan=solo&cycle=quarterly"
              theme="brand"
              onClick={trackCta('get_access')}
            >
              {ctaLabel || t('home-v3.hero.cta')}
            </Button>
            <Button
              href="/starter-pack"
              theme="surface"
              onClick={trackCta('free_components')}
            >
              {t('home-v3.hero.ctaFree', { count: freeCount })}
            </Button>
          </Reveal>
          <AvatarStack
            tone={isGrid ? 'light' : 'muted'}
            delay={0.65}
            className="mt-24 justify-center"
          />
        </div>
      </div>
      {!isGrid && (
        <div ref={mediaRef} className="invisible mt-16 min-h-0 flex-1 lg:mt-24">
          <CylinderCarousel items={items} onIntro={registerIntro} />
        </div>
      )}
      {teaser && (
        <div
          ref={desktopTeaserRef}
          className="invisible absolute right-32 bottom-32 z-20 hidden w-280 bg-surface xl:block min-[1536px]:w-320 min-[1800px]:w-400"
        >
          <TransitionLink
            href="/black-friday"
            aria-label={teaser.label}
            className="absolute inset-0"
          />
          <video
            autoPlay
            muted
            loop
            playsInline
            className="pointer-events-none block aspect-square w-full object-cover"
          >
            <source
              src={teaser.video}
              type="video/mp4"
              media="(min-width: 1280px)"
            />
          </video>
          <div className="pointer-events-none relative p-16 text-left">
            <p
              className={`text-foreground ${teaser.cta ? 'text-body-lg font-medium' : 'text-body-sm'}`}
            >
              {teaser.label}
            </p>
            {teaser.cta && (
              <Button
                href="/black-friday"
                theme="brand"
                size="sm"
                className="pointer-events-auto mt-12"
              >
                {teaser.cta}
              </Button>
            )}
          </div>
        </div>
      )}
      {teaser && (
        <div
          ref={mobileTeaserRef}
          className="invisible absolute inset-x-16 bottom-16 z-20 flex items-center gap-16 bg-surface p-8 sm:right-auto sm:w-400 xl:hidden"
        >
          <TransitionLink
            href="/black-friday"
            aria-label={teaser.label}
            className="absolute inset-0"
          />
          <img
            src={teaser.poster}
            alt=""
            width={72}
            height={96}
            className="h-96 w-72 shrink-0 object-cover"
          />
          <div className="pointer-events-none relative text-left">
            <p
              className={`text-body text-foreground ${teaser.cta ? 'font-medium' : ''}`}
            >
              {teaser.label}
            </p>
            {teaser.cta && (
              <Button
                href="/black-friday"
                theme="brand"
                size="sm"
                className="pointer-events-auto mt-8"
              >
                {teaser.cta}
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
