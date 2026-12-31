'use client';

// Variable Mapping: i -> SIMPLEX_NOISE_GLSL, o -> VERTEX_SHADER, s -> FRAGMENT_SHADER, c -> hexToRgb, u -> smoothstep, d -> createFbmNoise2D, f -> wrappedDist, m -> createSeededRng, h -> wrapDelta, p -> compileShader, g -> DEFAULT_PALETTE, y -> containerRef, w -> controllerRef

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746

export const SIMPLEX_NOISE_GLSL = `
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
      vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
      float snoise(vec3 v) {
        const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
        const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 i = floor(v + dot(v, C.yyy));
        vec3 x0 = v - i + dot(i, C.xxx);
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min(g.xyz, l.zxy);
        vec3 i2 = max(g.xyz, l.zxy);
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy;
        vec3 x3 = x0 - D.yyy;
        i = mod289(i);
        vec4 p = permute(permute(permute(
                  i.z + vec4(0.0, i1.z, i2.z, 1.0))
                + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                + i.x + vec4(0.0, i1.x, i2.x, 1.0));
        float n_ = 0.142857142857;
        vec3 ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_);
        vec4 x = x_ * ns.x + ns.yyyy;
        vec4 y = y_ * ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);
        vec4 b0 = vec4(x.xy, y.xy);
        vec4 b1 = vec4(x.zw, y.zw);
        vec4 s0 = floor(b0) * 2.0 + 1.0;
        vec4 s1 = floor(b1) * 2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
        vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
        vec3 p0 = vec3(a0.xy, h.x);
        vec3 p1 = vec3(a0.zw, h.y);
        vec3 p2 = vec3(a1.xy, h.z);
        vec3 p3 = vec3(a1.zw, h.w);
        vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
        p0 *= norm.x;
        p1 *= norm.y;
        p2 *= norm.z;
        p3 *= norm.w;
        vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
        m = m * m;
        return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
      }
    `;

export const VERTEX_SHADER = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

const FRAGMENT_SHADER = `
      precision highp float;
      uniform sampler2D uPaint;
      uniform float uTime;
      uniform float uPx;
      uniform vec4 uFrame;
      uniform float uStir;
      uniform float uWarp;
      uniform float uBulge;
      uniform float uGrain;
      uniform float uShade;
      uniform float uSoft;
      uniform vec4 uRip[3];
      uniform float uRipTime;
      uniform vec3 uRimColor;
      uniform float uRim;
      varying vec2 vUv;
      ${SIMPLEX_NOISE_GLSL}
      const float SPHERE_SCALE = 1.5;
      const float SPHERE_POWER = 1.1;
      const float WARP_SCALE = 1.1;
      const float WARP_PUSH = 0.12;
      const float WARP_STREAK = 0.07;
      const float WOBBLE = 0.05;
      const float RIPPLE_WIDTH = 0.12;
      const float RIPPLE_PUSH = 0.03;
      const float RIPPLE_GLOW = 0.05;
      const float RIPPLE_SHADE = 0.06;
      const float RIPPLE_KICK = 2.4;
      const float STIR_WARP = 1.2;
      const float STIR_TWIST = 0.7;
      const float RIPPLE_REACH = 1.60;
      const float RIPPLE_DAMP = 3.00;
      const float RIM_WIDTH = 0.65;
      const vec3 SHADE_TINT = vec3(0.8, 0.83, 0.92);
      const vec2 LIGHT = vec2(0.57, 0.82);
      float hash2(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float fbm(vec3 p) {
        float sum = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 3; i++) {
          sum += amp * snoise(p);
          p = p * 2.03 + 11.7;
          amp *= 0.5;
        }
        return sum;
      }
      vec3 frame(vec4 fr, vec2 uv) {
        vec2 p = (uv - 0.5) / fr.x;
        float c = cos(fr.y);
        float s = sin(fr.y);
        p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
        return texture2D(uPaint, p + 0.5 + fr.zw).rgb;
      }
      float travel(float age) {
        float a = clamp(age / uRipTime, 0.0, 1.0);
        return (1.0 - exp(-RIPPLE_DAMP * a)) / (1.0 - exp(-RIPPLE_DAMP)) * RIPPLE_REACH;
      }
      float across(vec2 a, vec2 b) {
        vec3 pa = vec3(a, sqrt(max(1.0 - dot(a, a), 0.0)));
        vec3 pb = vec3(b, sqrt(max(1.0 - dot(b, b), 0.0)));
        float arc = acos(clamp(dot(pa, pb), -1.0, 1.0)) / 1.5707963;
        return mix(length(a - b), arc, clamp(uBulge, 0.0, 1.0));
      }
      vec3 overlay(vec3 a, vec3 b) {
        return mix(2.0 * a * b, 1.0 - 2.0 * (1.0 - a) * (1.0 - b), step(0.5, a));
      }
      void main() {
        vec2 rim = (vUv - 0.5) * 2.0;
        float dist = length(rim);
        float depth = pow(sqrt(1.0 - clamp(dist * dist, 0.0, 1.0)), SPHERE_POWER);
        depth = max(mix(1.0, depth, uBulge), 0.05);
        vec2 uv = rim / ((depth + 1.0) * SPHERE_SCALE) * 0.5 + 0.5;
        float glow = 0.0;
        float slope = 0.0;
        for (int i = 0; i < 3; i++) {
          vec4 rp = uRip[i];
          if (rp.w <= 0.0) continue;
          vec2 d = rim - rp.xy;
          float rd = max(across(rim, rp.xy), 0.001);
          float a = clamp(rp.z / uRipTime, 0.0, 1.0);
          float radius = travel(rp.z);
          float width = RIPPLE_WIDTH * (1.0 + radius * 0.6);
          float fade = rp.w * RIPPLE_KICK * exp(-2.0 * a) / sqrt(1.0 + radius)
            * (1.0 - smoothstep(0.85, 1.0, a)) * smoothstep(0.0, 0.15, rd);
          float band = (rd - radius) / width;
          float wave = band * exp(-band * band);
          uv += d / max(length(d), 0.001) * wave * RIPPLE_PUSH * fade;
          glow += max(wave, 0.0) * fade;
          slope += wave * fade;
        }
        float t = uTime;
        float twist = uStir * STIR_TWIST * (1.0 - dist * dist);
        vec2 tc = uv - 0.5;
        uv = vec2(cos(twist) * tc.x - sin(twist) * tc.y, sin(twist) * tc.x + cos(twist) * tc.y) + 0.5;
        float stir = 1.0 + uStir * STIR_WARP;
        vec2 w = uv * WARP_SCALE;
        vec2 q = vec2(fbm(vec3(w, t * 0.4)), fbm(vec3(w + vec2(5.2, 1.3), t * 0.4)));
        vec2 r = vec2(fbm(vec3(w + 1.6 * q + vec2(1.7, 9.2), t)), fbm(vec3(w + 1.6 * q + vec2(8.3, 2.8), t * 0.9)));
        float f = fbm(vec3(w + 1.6 * r, t * 0.5));
        uv += (rim * f * WARP_PUSH + r * WARP_STREAK) * uWarp * stir;
        uv += vec2(snoise(vec3(vUv * 0.7, t * 0.6)), snoise(vec3(vUv * 0.7 + 54.0, t * 0.6))) * WOBBLE * uWarp * stir;
        vec3 col = frame(uFrame, uv);
        col = clamp(col * 1.06, 0.0, 1.0);
        col = mix(col, vec3(1.0), clamp(glow * RIPPLE_GLOW, 0.0, 1.0));
        col *= 1.0 - clamp(slope, -1.0, 1.0) * RIPPLE_SHADE;
        float facing = dot(rim, LIGHT);
        float shade = smoothstep(0.35, 1.05, dist) * (0.5 - 0.5 * facing);
        col = mix(col, col * SHADE_TINT, shade * uShade);
        float rimMix = smoothstep(1.0 - RIM_WIDTH, 1.0, dist);
        col = mix(col, uRimColor, rimMix * rimMix * uRim);
        float g = hash2(floor(gl_FragCoord.xy));
        col = mix(col, overlay(col, vec3(0.5 + (g - 0.5) * 0.28)), uGrain);
        float soft = max(uPx * 2.0, uSoft * 0.18);
        float alpha = 1.0 - smoothstep(1.0 - soft, 1.0 + uPx, dist);
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `;

export function hexToRgb(hex) {
  const num = parseInt(hex.replace('#', ''), 16);

  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function smoothstep(edge0, edge1, x) {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1);

  return t * t * (3 - 2 * t);
}

export function createFbmNoise2D(rng) {
  const octaves = [];

  for (let i = 0; i < 4; i++) {
    const size = 3 << i;
    const grid = new Float32Array(size * size);

    for (let j = 0; j < grid.length; j++) {
      grid[j] = rng();
    }

    octaves.push((x, y) => {
      const x0 = Math.floor(x);
      const y0 = Math.floor(y);
      const fx = x - x0;
      const fy = y - y0;
      const ix0 = ((x0 % size) + size) % size;
      const iy0 = ((y0 % size) + size) % size;
      const ix1 = (ix0 + 1) % size;
      const iy1 = (iy0 + 1) % size;
      const a = grid[iy0 * size + ix0];
      const b = grid[iy0 * size + ix1];
      const c = grid[iy1 * size + ix0];
      const d = grid[iy1 * size + ix1];
      const ux = fx * fx * (3 - 2 * fx);
      const uy = fy * fy * (3 - 2 * fy);

      return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
    });
  }

  return (x, y) => {
    let sum = 0;
    let amp = 0.5;
    let norm = 0;

    for (let i = 0; i < 4; i++) {
      const freq = 3 << i;

      sum += amp * octaves[i](x * freq, y * freq);
      norm += amp;
      amp *= 0.5;
    }

    return sum / norm;
  };
}

function wrappedDist(a, b) {
  const delta = Math.abs(a - b);

  return Math.min(delta, 1 - delta);
}

export function createSeededRng(seed) {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);

    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

function wrapDelta(value) {
  return value - Math.round(value);
}

export function compileShader(gl, type, source) {
  const shader = gl.createShader(type);

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

export const FRAME_INTERVAL = 0.03;
export const WARP_SPEED = 0.12;
export const GRAIN_AMOUNT = 0.35;
export const RIM_AMOUNT = 0.3;
export const PAINT_SIZE = 256;
export const MAX_RIPPLES = 3;
export const RIPPLE_TIME = 1.6;
export const STIR_SAMPLES = 3;
export const PAINT_SEED = 7;
export const STIR_ATTACK = 0.12;
export const STIR_RELEASE = 0.7;
export const WARP_AMOUNT = 0.8;

const DEFAULT_PALETTE = [
  '#3a0f05',
  '#fd551d',
  '#ff7a3d',
  '#ff9e6b',
  '#ffd2b8',
  '#fff4ec',
];

// NOTE: module id: 719070
export function PaintOrb({
  index = 0,
  count = 3,
  palette = DEFAULT_PALETTE,
  className,
}) {
  const containerRef = useRef(null);
  const controllerRef = useRef(null);

  useGSAP(
    () => {
      const container = containerRef.current;

      if (!container) {
        return;
      }

      const canvas = document.createElement('canvas');

      canvas.className = 'pointer-events-none absolute inset-0 block size-full';
      canvas.setAttribute('aria-hidden', 'true');
      container.appendChild(canvas);

      const frameCount = Math.max(count, 2);
      const ripples = [];

      for (let i = 0; i < MAX_RIPPLES; i++) {
        ripples.push({ x: 0, y: 0, age: 0, w: 0 });
      }

      const rippleBuffer = new Float32Array(12);
      const frameBuffer = new Float32Array(4);
      const matchMedia = gsap.matchMedia();
      let nextRippleIndex = 0;
      let keyframes = null;
      let targetFrame = 0;
      let currentFrame = 0;
      let stir = 0;
      let glState = null;
      let isRunning = false;
      let isVisible = false;
      let isDirty = false;
      let lastDrawTime = 0;
      let isReducedMotion = false;
      let resizeTimer = null;

      function resize() {
        if (!glState) {
          return;
        }

        const clientWidth = canvas.clientWidth;

        if (!clientWidth) {
          return;
        }

        const size = Math.round(
          clientWidth * Math.min(window.devicePixelRatio || 1, 1.5),
        );

        canvas.width = size;
        canvas.height = size;
        glState.ctx.viewport(0, 0, size, size);
        glState.ctx.uniform1f(glState.uPx, 2 / size);
      }

      function interpolateFrame(pos) {
        const clamped = Math.min(Math.max(pos, 0), frameCount - 1);
        const index0 = Math.min(Math.floor(clamped), frameCount - 2);
        const frac = clamped - index0;
        const f0 = keyframes[index0];
        const f1 = keyframes[index0 + 1];

        for (let i = 0; i < 4; i++) {
          frameBuffer[i] = f0[i] + (f1[i] - f0[i]) * frac;
        }

        return frameBuffer;
      }

      function render() {
        isDirty = false;
        const ctx = glState.ctx;

        ctx.uniform1f(glState.uTime, glState.time);
        ctx.uniform4fv(glState.uFrame, interpolateFrame(currentFrame));
        ctx.uniform1f(glState.uStir, +stir);
        ripples.forEach((rip, idx) => {
          rippleBuffer[idx * 4] = rip.x;
          rippleBuffer[idx * 4 + 1] = rip.y;
          rippleBuffer[idx * 4 + 2] = rip.age;
          rippleBuffer[idx * 4 + 3] = rip.w;
        });
        ctx.uniform4fv(glState.uRip, rippleBuffer);
        ctx.clearColor(0, 0, 0, 0);
        ctx.clear(ctx.COLOR_BUFFER_BIT);
        ctx.drawArrays(ctx.TRIANGLE_STRIP, 0, 4);
      }

      function destroy(contextLost) {
        if (!glState) {
          return;
        }

        gsap.ticker.remove(onTick);
        isRunning = false;

        if (!contextLost) {
          glState.ctx.deleteTexture(glState.tex);
          glState.ctx.deleteBuffer(glState.buf);
          glState.ctx.deleteProgram(glState.prog);
          glState.ctx.getExtension('WEBGL_lose_context')?.loseContext();
        }

        glState = null;
        container.removeAttribute('data-gl');
      }

      function requestRender() {
        if (!glState) {
          return;
        }

        if (!isRunning) {
          currentFrame = targetFrame;
          stir = 0;
          render();
        }

        isDirty = true;
      }

      function onTick(time) {
        const dt = gsap.ticker.deltaRatio(60) / 60;

        glState.time += WARP_SPEED * dt * 1;
        ripples.forEach((rip) => {
          if (rip.w) {
            rip.age += dt;

            if (rip.age > RIPPLE_TIME) {
              rip.w = 0;
            }

            isDirty = true;
          }
        });

        const prevFrame = currentFrame;

        currentFrame += (targetFrame - currentFrame) * (1 - Math.exp(-dt / 0.35));

        const speed = Math.min(
          (Math.abs(currentFrame - prevFrame) / Math.max(dt, 0.001)) * 0.9,
          1,
        );

        stir +=
          (speed - stir) *
          (1 - Math.exp(-dt / (speed > stir ? STIR_ATTACK : STIR_RELEASE)));

        if (Math.abs(targetFrame - currentFrame) > 5e-4 || stir > 0.002) {
          isDirty = true;
        }

        if (isDirty || time - lastDrawTime >= FRAME_INTERVAL) {
          lastDrawTime = time;
          render();
        }
      }

      function syncTicker() {
        const shouldRun =
          !!glState && !isReducedMotion && isVisible && !document.hidden;

        if (shouldRun !== isRunning) {
          isRunning = shouldRun;

          if (shouldRun) {
            gsap.ticker.add(onTick);
          } else {
            gsap.ticker.remove(onTick);
          }
        }
      }

      function spawnRipple(x, y) {
        if (!glState || !isRunning) {
          return;
        }

        const rip = ripples[nextRippleIndex];

        nextRippleIndex = (nextRippleIndex + 1) % MAX_RIPPLES;
        rip.x = x;
        rip.y = y;
        rip.age = 0;
        rip.w = 1;
        isDirty = true;
      }

      function onResize() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          resize();

          if (glState && !isRunning) {
            render();
          }
        }, 150);
      }

      function onContextLost(event) {
        event.preventDefault();
        destroy(true);
      }

      function onClick(event) {
        const rect = container.getBoundingClientRect();
        const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = -(((event.clientY - rect.top) / rect.height - 0.5) * 2);

        if (nx * nx + ny * ny <= 1) {
          spawnRipple(nx, ny);
        }
      }

      function createPaintCanvas(anchors) {
        const paintCanvas = document.createElement('canvas');

        paintCanvas.width = PAINT_SIZE;
        paintCanvas.height = PAINT_SIZE;

        const ctx = paintCanvas.getContext('2d');
        const imageData = ctx.createImageData(PAINT_SIZE, PAINT_SIZE);
        const rng = createSeededRng(PAINT_SEED);
        const baseNoise = createFbmNoise2D(rng);
        const warpX = createFbmNoise2D(rng);
        const warpY = createFbmNoise2D(rng);
        const rgbPalette = palette.map(hexToRgb);
        const maxPaletteIndex = rgbPalette.length - 1;
        const heights = new Float32Array(PAINT_SIZE * PAINT_SIZE);

        for (let y = 0; y < PAINT_SIZE; y++) {
          for (let x = 0; x < PAINT_SIZE; x++) {
            const u = x / PAINT_SIZE;
            const v = y / PAINT_SIZE;
            const val = smoothstep(
              0.2,
              0.56,
              baseNoise(
                u + 0.3 * (warpX(u, v) - 0.5),
                v + 0.3 * (warpY(u, v) - 0.5),
              ),
            );
            const idx = y * PAINT_SIZE + x;
            const scaled = val * maxPaletteIndex;
            const c0 = Math.min(Math.floor(scaled), maxPaletteIndex - 1);
            const frac = scaled - c0;

            heights[idx] = val;

            for (let ch = 0; ch < 3; ch++) {
              imageData.data[idx * 4 + ch] =
                rgbPalette[c0][ch] +
                (rgbPalette[c0 + 1][ch] - rgbPalette[c0][ch]) * frac;
            }

            imageData.data[idx * 4 + 3] = 255;
          }
        }

        ctx.putImageData(imageData, 0, 0);

        const candidates = [];

        for (let gy = 0; gy < 24; gy++) {
          for (let gx = 0; gx < 24; gx++) {
            const u = (gx + 0.5) / 24;
            const v = (gy + 0.5) / 24;

            candidates.push([
              heights[
                Math.floor(v * PAINT_SIZE) * PAINT_SIZE +
                  Math.floor(u * PAINT_SIZE)
              ],
              u,
              v,
            ]);
          }
        }

        candidates.sort((a, b) => a[0] - b[0]);
        candidates.forEach((cand) => {
          if (
            anchors.length < 6 &&
            anchors.every(
              (anchor) =>
                Math.hypot(
                  wrappedDist(cand[1], anchor[0]),
                  wrappedDist(cand[2], anchor[1]),
                ) >= 0.22,
            )
          ) {
            anchors.push([cand[1], cand[2]]);
          }
        });

        return paintCanvas;
      }

      function buildKeyframes(anchors) {
        const rng = createSeededRng(108);
        const frames = [];
        const visited = [0];
        let current = anchors[0].slice();

        for (let i = 0; i < frameCount; i++) {
          if (i > 0) {
            const target = [current[0] + 0.06, current[1] - 0.32];
            let bestIndex = -1;
            let bestDist = 0.25;

            anchors.forEach((anchor, idx) => {
              if (visited.indexOf(idx) !== -1) {
                return;
              }

              const dist = Math.hypot(
                wrapDelta(anchor[0] - target[0]),
                wrapDelta(anchor[1] - target[1]),
              );

              if (dist < bestDist) {
                bestDist = dist;
                bestIndex = idx;
              }
            });

            current =
              bestIndex === -1
                ? target
                : [
                    target[0] + wrapDelta(anchors[bestIndex][0] - target[0]),
                    target[1] + wrapDelta(anchors[bestIndex][1] - target[1]),
                  ];

            if (bestIndex !== -1) {
              visited.push(bestIndex);
            }

            if (visited.length >= anchors.length) {
              visited.length = 0;
            }
          }

          frames.push([
            0.7 + 0.2 * rng(),
            (rng() - 0.5) * 0.6,
            current[0] - 0.5 + (rng() - 0.5) * 0.2,
            current[1] - 0.5 + (rng() - 0.5) * 0.2,
          ]);
        }

        return frames;
      }

      function initWebGL() {
        const gl = canvas.getContext('webgl', {
          alpha: true,
          antialias: false,
          premultipliedAlpha: true,
          powerPreference: 'low-power',
          failIfMajorPerformanceCaveat: true,
        });

        if (!gl) {
          return null;
        }

        const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
        const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);

        if (!vs || !fs) {
          return null;
        }

        const prog = gl.createProgram();

        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);

        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          return null;
        }

        gl.useProgram(prog);

        const buf = gl.createBuffer();

        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
          gl.STATIC_DRAW,
        );

        const aPos = gl.getAttribLocation(prog, 'aPos');

        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        const tex = gl.createTexture();

        gl.bindTexture(gl.TEXTURE_2D, tex);

        const anchors = [];

        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          createPaintCanvas(anchors),
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);

        gl.uniform1f(gl.getUniformLocation(prog, 'uPx'), 0.01);
        gl.uniform1f(gl.getUniformLocation(prog, 'uWarp'), WARP_AMOUNT);
        gl.uniform1f(gl.getUniformLocation(prog, 'uBulge'), 1);
        gl.uniform1f(gl.getUniformLocation(prog, 'uRipTime'), RIPPLE_TIME);
        gl.uniform3fv(
          gl.getUniformLocation(prog, 'uRimColor'),
          hexToRgb(palette[1]).map((c) => c / 255),
        );
        gl.uniform1f(gl.getUniformLocation(prog, 'uRim'), RIM_AMOUNT);
        gl.uniform1f(gl.getUniformLocation(prog, 'uGrain'), GRAIN_AMOUNT);
        gl.uniform1f(gl.getUniformLocation(prog, 'uShade'), 0.5);
        gl.uniform1f(gl.getUniformLocation(prog, 'uSoft'), 0.3);

        keyframes = buildKeyframes(anchors);

        return {
          ctx: gl,
          prog,
          buf,
          tex,
          time: 0,
          uTime: gl.getUniformLocation(prog, 'uTime'),
          uFrame: gl.getUniformLocation(prog, 'uFrame'),
          uStir: gl.getUniformLocation(prog, 'uStir'),
          uPx: gl.getUniformLocation(prog, 'uPx'),
          uRip: gl.getUniformLocation(prog, 'uRip'),
        };
      }

      const intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
          syncTicker();
        },
        { rootMargin: '200px 0px' },
      );

      window.addEventListener('resize', onResize);
      document.addEventListener('visibilitychange', syncTicker);
      canvas.addEventListener('webglcontextlost', onContextLost);
      container.addEventListener('click', onClick);
      intersectionObserver.observe(container);

      glState = initWebGL();

      if (glState) {
        container.setAttribute('data-gl', 'true');
        resize();
      }

      requestRender();

      matchMedia.add(
        {
          isReduced: '(prefers-reduced-motion: reduce)',
          isFull: '(prefers-reduced-motion: no-preference)',
        },
        (context) => {
          isReducedMotion = !!context.conditions.isReduced;
          syncTicker();
          requestRender();
        },
      );

      controllerRef.current = {
        goTo(nextIndex) {
          if (nextIndex !== targetFrame) {
            targetFrame = nextIndex;
            requestRender();
            spawnRipple(0, 0);
          }
        },
      };

      return () => {
        controllerRef.current = null;
        clearTimeout(resizeTimer);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', syncTicker);
        canvas.removeEventListener('webglcontextlost', onContextLost);
        container.removeEventListener('click', onClick);
        intersectionObserver.disconnect();
        matchMedia.revert();
        destroy(false);
        canvas.remove();
      };
    },
    { scope: containerRef, dependencies: [count, palette], revertOnUpdate: true },
  );

  useEffect(() => {
    controllerRef.current?.goTo(index);
  }, [index]);

  return (
    <div
      ref={containerRef}
      className={cn('group relative aspect-square cursor-pointer', className)}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff4ec_0%,#ff9e6b_22%,#fd551d_50%,#3a0f05_100%)] group-data-[gl=true]:hidden"
      />
    </div>
  );
}
