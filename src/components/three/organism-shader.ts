export const organismVertex = /* glsl */ `
uniform float uTime;
uniform float uPhase;      // 0 = core, 1 = swarm, 2 = resolve
uniform float uPixelRatio;
uniform float uSize;

attribute vec3 aTarget;
attribute float aSeed;

varying float vGlow;
varying float vDepth;

// Cheap deterministic drift — no texture fetch, no noise library.
vec3 drift(vec3 p, float seed, float t) {
  float a = sin(t * 0.6 + seed * 6.283) * 0.5;
  float b = cos(t * 0.45 + seed * 12.9) * 0.5;
  float c = sin(t * 0.33 + seed * 3.7) * 0.5;
  return vec3(a, b, c);
}

void main() {
  float swarm = clamp(uPhase, 0.0, 1.0);
  float resolve = clamp(uPhase - 1.0, 0.0, 1.0);

  // Breathing core: never static, even at rest.
  float breathe = 1.0 + sin(uTime * 0.7 + aSeed * 6.283) * 0.035;
  vec3 core = position * breathe;

  // Fragmenting threat swarm.
  vec3 scattered = aTarget + drift(aTarget, aSeed, uTime) * 0.9;

  // Resolved lattice: pulled back, tighter, ordered.
  vec3 lattice = normalize(position) * (1.55 + sin(aSeed * 30.0) * 0.05);

  vec3 pos = mix(core, scattered, smoothstep(0.0, 1.0, swarm));
  pos = mix(pos, lattice, smoothstep(0.0, 1.0, resolve));

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float pulse = 0.6 + 0.4 * sin(uTime * 1.6 + aSeed * 18.0);
  vGlow = mix(pulse, 1.0, resolve * 0.6);
  vDepth = clamp(-mv.z / 8.0, 0.0, 1.0);

  gl_PointSize = uSize * uPixelRatio * (1.0 + swarm * 0.35) * (2.6 / -mv.z);
}
`;

export const organismFragment = /* glsl */ `
uniform vec3 uSignal;
uniform vec3 uDim;
uniform float uPhase;

varying float vGlow;
varying float vDepth;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;

  float falloff = smoothstep(0.5, 0.0, d);
  float danger = clamp(uPhase, 0.0, 1.0) * (1.0 - clamp(uPhase - 1.0, 0.0, 1.0));
  // Deep navy -> steel blue -> ice blue, with a near-white nucleus at peak glow.
  vec3 color = mix(uDim, vec3(0.290, 0.498, 0.655), smoothstep(0.0, 0.65, vGlow));
  color = mix(color, uSignal, smoothstep(0.55, 1.0, vGlow));
  color = mix(color, vec3(0.965, 0.980, 0.992), smoothstep(0.88, 1.0, vGlow) * falloff);
  color = mix(color, vec3(0.78, 0.22, 0.20), danger * 0.35);

  float alpha = falloff * (0.20 + vGlow * 0.62) * (1.0 - vDepth * 0.6);
  gl_FragColor = vec4(color, alpha);

}
`;
