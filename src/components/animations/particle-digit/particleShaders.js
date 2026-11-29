// NOTE: module id: 628271
export const fullscreenVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

// NOTE: module id: 628271
export const positionFragmentShader = `
  precision highp float;
  precision highp sampler2D;

  uniform sampler2D uPositions;
  uniform sampler2D uFromState;
  uniform sampler2D uToState;
  uniform float uProgress;
  uniform float uTime;
  uniform float uDt;
  uniform float uSpringK;
  uniform float uDrift;
  uniform float uDriftScale;
  uniform float uDriftSpeed;
  uniform float uWaveScale;
  uniform float uWaveSpeed;
  uniform float uWaveHeight;
  uniform float uInit;

  varying vec2 vUv;

  // --- 3D simplex noise (Ashima / Stefan Gustavson, MIT) ----------------
  vec3 mod289v3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289v4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute4(vec4 x) { return mod289v4(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise3(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289v3(i);
    vec4 p = permute4(permute4(permute4(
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
    vec3 g0 = vec3(a0.xy, h.x);
    vec3 g1 = vec3(a0.zw, h.y);
    vec3 g2 = vec3(a1.xy, h.z);
    vec3 g3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(g0, g0), dot(g1, g1), dot(g2, g2), dot(g3, g3)));
    g0 *= norm.x; g1 *= norm.y; g2 *= norm.z; g3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(g0, x0), dot(g1, x1), dot(g2, x2), dot(g3, x3)));
  }

  vec3 snoiseVec3(vec3 x) {
    float s  = snoise3(x);
    float s1 = snoise3(vec3(x.y - 19.1, x.z + 33.4, x.x + 47.2));
    float s2 = snoise3(vec3(x.z + 74.2, x.x - 124.5, x.y + 99.4));
    return vec3(s, s1, s2);
  }

  vec3 curlNoise3(vec3 p) {
    const float e = 0.1;
    vec3 dx = vec3(e, 0.0, 0.0);
    vec3 dy = vec3(0.0, e, 0.0);
    vec3 dz = vec3(0.0, 0.0, e);
    vec3 p_x0 = snoiseVec3(p - dx);
    vec3 p_x1 = snoiseVec3(p + dx);
    vec3 p_y0 = snoiseVec3(p - dy);
    vec3 p_y1 = snoiseVec3(p + dy);
    vec3 p_z0 = snoiseVec3(p - dz);
    vec3 p_z1 = snoiseVec3(p + dz);
    float x = (p_y1.z - p_y0.z) - (p_z1.y - p_z0.y);
    float y = (p_z1.x - p_z0.x) - (p_x1.z - p_x0.z);
    float z = (p_x1.y - p_x0.y) - (p_y1.x - p_y0.x);
    return vec3(x, y, z) / (2.0 * e);
  }

  void main() {
    vec4 fromData = texture2D(uFromState, vUv);
    vec4 toData = texture2D(uToState, vUv);

    if (uInit > 0.5) {
      gl_FragColor = vec4(fromData.rgb, 1.0);
      return;
    }

    vec3 pos = texture2D(uPositions, vUv).rgb;
    vec3 target = mix(fromData.rgb, toData.rgb, uProgress);
    float waveAmp = mix(fromData.a, toData.a, uProgress);

    vec3 qCrest = pos * uWaveScale * 0.55
      + vec3(uTime * 0.08, uTime * 0.06, -uTime * 0.07);
    float crestH = 0.0;
    if (waveAmp > 0.001) {
      float h = snoise3(qCrest + 31.7);
      crestH = max(0.0, h - 0.05) * 1.8;
    }

    float springAlpha = 1.0 - exp(-uSpringK * uDt);
    float r_pos = length(pos);
    vec3 outward = r_pos > 0.001 ? pos / r_pos : vec3(0.0, 1.0, 0.0);
    vec3 toTarget = target - pos;
    float effectiveTargetR = length(target) + crestH * waveAmp * uWaveHeight;
    float radialErr = effectiveTargetR - r_pos;
    vec3 radialSpring = outward * radialErr * springAlpha;
    vec3 tangentOffset = toTarget - dot(toTarget, outward) * outward;
    float tangentGate = mix(1.0, 0.18, smoothstep(0.05, 0.6, waveAmp));
    vec3 tangentSpring = tangentOffset * springAlpha * tangentGate;
    vec3 newPos = pos + radialSpring + tangentSpring;

    if (waveAmp > 0.001) {
      vec3 q = pos * uWaveScale
        + vec3(uTime * 0.6, uTime * 0.4, -uTime * 0.5) * uWaveSpeed;
      vec3 curl = curlNoise3(q);
      vec3 small = curlNoise3(q * 2.4 + 17.3) * 0.25;
      vec3 fullCurl = (curl + small) * 0.2;
      float radialPart = dot(fullCurl, outward);
      vec3 tangentFlow = fullCurl - radialPart * outward;
      float flowMod = mix(1.0, 0.3, clamp(crestH, 0.0, 1.0));
      vec3 motion = (tangentFlow + outward * radialPart * 0.05) * flowMod;
      newPos += motion * waveAmp * uDt * 1.2;
    }

    if (uDrift > 0.001) {
      vec3 qd = pos * uDriftScale + vec3(uTime * uDriftSpeed);
      newPos += curlNoise3(qd) * uDrift * uDt;
    }

    gl_FragColor = vec4(newPos, 1.0);
  }
`;

// NOTE: module id: 628271
export const pointerFieldFragmentShader = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uField;
  uniform float uDecay;
  uniform float uDiffuse;
  uniform float uAdvect;
  uniform vec2 uTexel;
  uniform vec2 uPoint;
  uniform vec2 uVelocity;
  uniform float uRadius;
  uniform float uSplatActive;

  void main() {
    vec2 here = texture2D(uField, vUv).xy;
    vec2 srcUV = vUv - here * uAdvect * uTexel;
    vec4 c = texture2D(uField, srcUV);
    vec4 n = texture2D(uField, srcUV + vec2(0.0, uTexel.y));
    vec4 s = texture2D(uField, srcUV - vec2(0.0, uTexel.y));
    vec4 e = texture2D(uField, srcUV + vec2(uTexel.x, 0.0));
    vec4 w = texture2D(uField, srcUV - vec2(uTexel.x, 0.0));
    vec4 blurred = (c * 4.0 + n + s + e + w) * 0.125;
    vec4 v = mix(c, blurred, uDiffuse) * uDecay;
    if (uSplatActive > 0.5) {
      vec2 d = vUv - uPoint;
      float g = exp(-dot(d, d) / max(1e-6, uRadius * uRadius));
      v.xy += uVelocity * g;
    }
    gl_FragColor = v;
  }
`;

// NOTE: module id: 628271
export const displacementFragmentShader = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uStateTex;
  uniform sampler2D uHomeTex;
  uniform sampler2D uField;
  uniform mat4 uViewProjection;
  uniform float uDt;
  uniform float uDamping;
  uniform float uForce;
  uniform float uForceGate;
  uniform float uRespawnDist;
  uniform float uRespawnJitter;
  uniform float uFadeStart;
  uniform float uIdlePush;

  void main() {
    vec4 st = texture2D(uStateTex, vUv);
    vec2 disp = st.xy;
    vec2 vel = st.zw;
    vec3 home = texture2D(uHomeTex, vUv).xyz;
    vec2 worldXY = home.xy + disp;

    // Project current world position -> screen UV [0,1] to read the field.
    vec4 clip = uViewProjection * vec4(worldXY, home.z, 1.0);
    vec2 scrUV = (clip.xy / clip.w) * 0.5 + 0.5;

    vec2 force = vec2(0.0);
    if (scrUV.x > 0.0 && scrUV.x < 1.0 && scrUV.y > 0.0 && scrUV.y < 1.0) {
      vec2 raw = texture2D(uField, scrUV).xy;
      float gate = smoothstep(uForceGate, uForceGate * 2.0, length(raw));
      force = raw * uForce * gate;
    }

    // Clip the inward component (relative to the field centre = origin) so
    // the cursor can push particles outward / sideways but never inward.
    float wl = length(worldXY);
    if (wl > 1e-5) {
      vec2 outDir = worldXY / wl;
      float outComp = dot(force, outDir);
      vec2 tang = force - outDir * outComp;
      force = tang + outDir * max(0.0, outComp);
    }
    vel += force;

    // Recycle bias: any displaced particle gets a tiny outward nudge so it
    // coasts past the respawn threshold instead of stalling mid-flight.
    float dl = length(disp);
    float pushScale = smoothstep(uFadeStart, uFadeStart * 2.0, dl);
    if (pushScale > 0.0 && length(home.xy) > 1e-5) {
      vel += normalize(home.xy) * uIdlePush * pushScale;
    }

    vel *= uDamping;
    disp += vel * uDt;

    // Respawn home once displaced past the (jittered) threshold. By then
    // the render has already faded the particle to ~0, so the snap is
    // invisible and a fresh particle appears at home -> self-heal.
    float jitter = mix(1.0, 1.0 + uRespawnJitter,
      fract(sin(vUv.x * 12.9898 + vUv.y * 78.233) * 43758.5453));
    if (length(disp) > uRespawnDist * jitter) {
      disp = vec2(0.0);
      vel = vec2(0.0);
    }

    gl_FragColor = vec4(disp, vel);
  }
`;

// NOTE: module id: 628271
export const particlesVertexShader = `
  attribute vec2 aIndex;

  uniform sampler2D uPositions;
  uniform sampler2D uDispTex;
  uniform float uInteractive;
  uniform float uFadeStart;
  uniform float uFadeEnd;
  uniform float uProgress;
  uniform float uPixelRatio;
  uniform float uSizeScale;
  uniform float uContainerScale;

  varying float vMoveBoost;
  varying float vDispAlive;

  void main() {
    vec3 p = texture2D(uPositions, aIndex).xyz;

    // Cursor-drift displacement layer (rides on top of the morph
    // position). Fades by displacement so the recycle snap is invisible.
    float dispAlive = 1.0;
    if (uInteractive > 0.5) {
      vec2 disp = texture2D(uDispTex, aIndex).xy;
      p += vec3(disp, 0.0);
      dispAlive = 1.0 - smoothstep(uFadeStart, uFadeEnd, length(disp));
    }
    vDispAlive = dispAlive;
    vMoveBoost = 4.0 * uProgress * (1.0 - uProgress);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float size = uSizeScale * uContainerScale * uPixelRatio * (14.0 / -mv.z);
    size *= 1.0 + 0.12 * vMoveBoost;
    gl_PointSize = clamp(size, 0.0, 96.0);
  }
`;

// NOTE: module id: 628271
export const particlesFragmentShader = `
  precision mediump float;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vMoveBoost;
  varying float vDispAlive;

  void main() {
    vec2 d = gl_PointCoord - 0.5;
    float a = 1.0 - smoothstep(0.42, 0.5, length(d));
    float alpha = uOpacity * a * vDispAlive;
    if (alpha <= 0.001) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;
