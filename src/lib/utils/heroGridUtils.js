// Variable Mapping: y -> MEDIA_HEIGHT, w -> MEDIA_PADDING_Y, b -> CELL_ASPECT, C -> BASE_LENS, j -> introEase, M -> EMPTY_HOVER, E -> VERTEX_SHADER, R -> GRID_FRAGMENT_SHADER, L -> POST_FRAGMENT_SHADER, N -> pickCell, P -> frostAmountAt, S -> cellToItemIndex

import gsap from 'gsap';
import { GLASS_GLSL } from '@/components/home/hero/CylinderCarousel'; // NOTE: module id: 184422

// NOTE: module id: 758001
export const MEDIA_HEIGHT = Math.round(538 / (1280 / 804));
export const MEDIA_PADDING_Y = (444 - MEDIA_HEIGHT) / 2;
export const CELL_ASPECT = 640 / 444;
export const BASE_LENS = [0.12, 0.07, 0.035, 0.03];
export const introEase = gsap.parseEase('expo.out');
export const EMPTY_HOVER = { x: 1e6, y: 1e6, t: 0, on: false, item: -1 };

export const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const GRID_FRAGMENT_SHADER = `
  uniform sampler2D uAtlas;
  uniform sampler2D uVideo;
  uniform float uHasAtlas;
  uniform float uVideoOn;
  uniform vec2 uRes;
  uniform vec2 uCell;   // cell size in screen units (the screen is 2 tall)
  uniform vec2 uPan;    // in cells
  uniform vec4 uLens;   // kx, ky, fx, fy
  uniform vec4 uHoverA; // cell x, cell y, amount: the hovered cell
  uniform vec4 uHoverB; // the cell fading out
  uniform vec4 uMedia;  // media rect in cell units, y up: x0, y0, x1, y1
  uniform vec3 uBg;
  uniform vec2 uSlots;  // atlas columns, rows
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
    vec2 lc = cell - ci; // 0..1 inside the cell, y up
    float ha = hoverAt(ci, uHoverA);
    float h = max(ha, hoverAt(ci, uHoverB));

    // m runs 0..1 across the media rect; the hovered media pushes in a little
    vec2 m = (lc - uMedia.xy) / (uMedia.zw - uMedia.xy);
    float inMedia = step(0.0, m.x) * step(m.x, 1.0) * step(0.0, m.y) * step(m.y, 1.0);
    vec2 mz = 0.5 + (m - 0.5) / (1.0 + 0.04 * h);

    vec3 c = uBg;
    if (uHasAtlas > 0.5) {
      float idx = mod(ci.x + uStride * ci.y, uCount);
      vec2 slot = vec2(mod(idx, uSlots.x), floor(idx / uSlots.x));
      vec2 lu = inMedia > 0.5 ? uMedia.xy + mz * (uMedia.zw - uMedia.xy) : lc;
      // half a texel in, so the linear filter never reads the next slot
      lu = clamp(lu, 0.002, 0.998);
      c = texture2D(uAtlas, vec2((slot.x + lu.x) / uSlots.x, 1.0 - (slot.y + 1.0 - lu.y) / uSlots.y)).rgb;
    }
    if (ha > 0.0 && uVideoOn > 0.5 && inMedia > 0.5) c = texture2D(uVideo, mz).rgb;

    // hover: the cell lifts to a lit grey, brightest at its foot
    c += (1.0 - inMedia) * h * (0.08 + 0.1 * (1.0 - lc.y));

    // hairlines between the cells, ~1px wherever the lens puts them
    vec2 fw = max(fwidth(cell), vec2(1e-5));
    vec2 edge = min(lc, 1.0 - lc) / fw;
    float line = 1.0 - smoothstep(0.0, 1.0, min(edge.x, edge.y));
    c = mix(c, vec3(1.0), 0.07 * line);

    gl_FragColor = vec4(c, 1.0);
  }
`;

export const POST_FRAGMENT_SHADER = `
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
    float y = 1.0 - vUv.y; // from the top
    float t = clamp((y - uCopyEnd + FALL_FROM) / (FALL_FROM + GLASS_FALL), 0.0, 1.0);
    float r = 1.0 - smoothstep(0.0, 1.0, pow(t, 1.5));
    if (r > 0.001) {
      vec4 frosted = frost(vUv, 14.0 * r);
      frosted.rgb = mix(frosted.rgb, frosted.rgb * 0.92 + 0.04 * frosted.a, 0.5 * r);
      col = mix(col, frosted, smoothstep(0.0, 0.1, r));
    }
    // the gradient: clear at GRAD_START, easing into the page colour by GRAD_END
    float gt = clamp((GRAD_START - y) / (GRAD_START - GRAD_END), 0.0, 1.0);
    col.rgb = mix(col.rgb, uBg, 1.0 - (1.0 - gt) * (1.0 - gt));
    // the edges fall off into the page
    col.rgb = mix(col.rgb, uBg, 0.55 * smoothstep(0.6, 1.4, length((vUv - 0.5) * 2.0)));
    gl_FragColor = vec4(mix(uBg, col.rgb, uFade), 1.0);
  }
`;

export function pickCell(state, u, v) {
  const sx = (u - 0.5) * 2 * (state.w / state.h);
  const sy = (v - 0.5) * 2;
  const sx2 = sx * sx;
  const sy2 = sy * sy;
  const lens = state.lens;
  const distortedX = (sx * (1 + lens[2] * sx2)) / (1 + lens[1] * sy2);
  const distortedY = (sy * (1 + lens[3] * sy2)) / (1 + lens[0] * sx2);

  return {
    x: Math.floor(distortedX / state.cell.x - state.panU.x),
    y: Math.floor(distortedY / state.cell.y - state.panU.y),
  };
}

export function frostAmountAt(state, v) {
  const t = Math.min(1, Math.max(0, (1 - v - state.copyEnd + 0.12) / 0.3)) ** 1.5;
  return 1 - t * t * (3 - 2 * t);
}

export function cellToItemIndex(cell, count) {
  return (((cell.x + 3 * cell.y) % count) + count) % count;
}
