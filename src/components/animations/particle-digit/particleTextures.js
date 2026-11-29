import { ClampToEdgeWrapping, DataTexture, FloatType, NearestFilter, RGBAFormat } from 'three';

// Variable Mapping: E -> particleNoise, P -> generators, T -> getTextureDimensions, S -> createPositionTexture
function particleNoise(index, seed = 1) {
  const value = 43758.5453 * Math.sin(12.9898 * (index + 1) + 78.233 * seed);
  return value - Math.floor(value);
}

function createSphereGenerator({ radius = 0.95, amplitude = 0.55, jitter = 0.05 } = {}) {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  return (index, count) => {
    const inclination = Math.acos(1 - 2 * (count > 1 ? index / (count - 1) : 0.5));
    const azimuth = goldenAngle * index;
    const distance = radius * (1 + (jitter > 0 ? (particleNoise(index, 2) - 0.5) * 2 * jitter : 0));
    return [
      distance * Math.sin(inclination) * Math.cos(azimuth),
      distance * Math.cos(inclination),
      distance * Math.sin(inclination) * Math.sin(azimuth),
      amplitude,
    ];
  };
}

function createGridGenerator({ extent = 2, jitterFrac = 0.16 } = {}) {
  return (index, count) => {
    const side = Math.max(2, Math.round(Math.cbrt(count)));
    const cell = index % (side * side * side);
    const spacing = extent / (side - 1);
    const center = (side - 1) / 2;
    const layer = Math.floor(cell / (side * side));
    const row = Math.floor((cell - layer * side * side) / side);
    const jitter = jitterFrac * spacing;
    return [
      (cell % side - center) * spacing + (particleNoise(index, 71) - 0.5) * 2 * jitter,
      (row - center) * spacing + (particleNoise(index, 73) - 0.5) * 2 * jitter,
      (layer - center) * spacing + (particleNoise(index, 79) - 0.5) * 2 * jitter,
      0,
    ];
  };
}

const generators = { sphere: createSphereGenerator(), grid: createGridGenerator() };

// NOTE: module id: 628271
export function getTextureDimensions(count) {
  const texels = Math.max(1, Math.floor(count));
  const texW = Math.max(1, Math.ceil(Math.sqrt(texels)));
  return { texW, texH: Math.max(1, Math.ceil(texels / texW)) };
}

function createPositionTexture(generator, count) {
  const { texW, texH } = getTextureDimensions(count);
  const data = new Float32Array(texW * texH * 4);
  for (let index = 0; index < count; index++) {
    const [x, y, z, amplitude] = generator(index, count);
    const offset = 4 * index;
    data[offset] = x;
    data[offset + 1] = y;
    data[offset + 2] = z;
    data[offset + 3] = amplitude;
  }

  const texture = new DataTexture(data, texW, texH, RGBAFormat, FloatType);
  texture.minFilter = NearestFilter;
  texture.magFilter = NearestFilter;
  texture.wrapS = ClampToEdgeWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

// NOTE: module id: 628271
export function getShapeTexture(cache, name, count) {
  const cached = cache.get(name);
  if (cached) return cached;
  const generator = generators[name];
  if (!generator) return null;
  const texture = createPositionTexture(generator, count);
  cache.set(name, texture);
  return texture;
}

function sampleText(text, resolution = 512, fontScale = 0.92) {
  if (typeof document === 'undefined') return [];

  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const context = canvas.getContext('2d');
  const fontProbe = document.createElement('span');
  fontProbe.style.fontFamily = 'var(--font-mono)';
  document.body.appendChild(fontProbe);
  const font = getComputedStyle(fontProbe).fontFamily;
  document.body.removeChild(fontProbe);
  const fontFamily = (font && font.trim()) || 'ui-monospace, SFMono-Regular, Menlo, monospace';

  context.clearRect(0, 0, resolution, resolution);
  context.fillStyle = '#ffffff';
  const label = String(text);
  let fontSize = Math.round(resolution * fontScale);
  context.font = `700 ${fontSize}px ${fontFamily}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  const maxWidth = 0.9 * resolution;
  const measuredWidth = context.measureText(label).width;
  if (measuredWidth > maxWidth) {
    fontSize = Math.floor((maxWidth / measuredWidth) * fontSize);
    context.font = `700 ${fontSize}px ${fontFamily}`;
  }
  context.fillText(label, resolution / 2, 0.57 * resolution);

  const { data } = context.getImageData(0, 0, resolution, resolution);
  const points = [];
  for (let row = 0; row < resolution; row++) {
    for (let column = 0; column < resolution; column++) {
      if (data[(row * resolution + column) * 4 + 3] > 96) {
        points.push([column / resolution * 2 - 1, -(row / resolution * 2 - 1)]);
      }
    }
  }
  return points;
}

function createDigitGenerator(digit, {
  extent = 1.4,
  jitter = 0.012,
  depth = 0.34,
  waveAmp = 0.35,
  fringeShare = 0.28,
  fringeAmpMultiplier = 2.6,
} = {}) {
  const points = sampleText(digit);
  return (index, count) => {
    if (points.length === 0) return [0, 0, 0, waveAmp];

    const stride = points.length / count;
    const pointIndex = Math.min(points.length - 1, Math.floor(index * stride + particleNoise(index, 31) * stride));
    const [x, y] = points[pointIndex];
    const jitterX = (particleNoise(index, 11) - 0.5) * 2 * jitter;
    const jitterY = (particleNoise(index, 13) - 0.5) * 2 * jitter;
    const z = (particleNoise(index, 17) - 0.5) * 2 * depth;
    const isFringe = particleNoise(index, 41) < fringeShare;
    return [(x + jitterX) * extent, (y + jitterY) * extent, z, isFringe ? waveAmp * fringeAmpMultiplier : waveAmp];
  };
}

// NOTE: module id: 628271
export function getDigitTexture(cache, digit, count) {
  const key = `digit-${digit}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const texture = createPositionTexture(createDigitGenerator(String(digit)), count);
  cache.set(key, texture);
  return texture;
}
