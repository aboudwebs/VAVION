/**
 * GLSL ES 3.00 shaders (WebGL2). Lighting is analytic: a small procedural
 * "studio" environment (soft white key light, orange strip light, orange floor
 * bounce) is sampled with the reflection vector, so the metal and glass look
 * lit without any texture or HDRI file.
 */

const HEAD = "#version 300 es\nprecision highp float;\n";

/** Shared helpers: procedural environment, tone mapping, dithering. */
const COMMON = /* glsl */ `
float softbox(vec3 r, vec3 c, float size, float soft) {
  return smoothstep(1.0 - size, 1.0 - size + soft, dot(r, c));
}

vec3 env(vec3 r) {
  float h = r.y * 0.5 + 0.5;
  vec3 col = mix(vec3(0.006, 0.005, 0.005), vec3(0.040, 0.036, 0.034), h);
  // broad soft key light, upper left, in front (neutral, slightly warm)
  col += vec3(0.95, 0.92, 0.88) * 0.80 * softbox(r, normalize(vec3(-0.55, 0.78, 0.45)), 0.45, 0.35);
  // orange strip light, behind on the right (gives the glowing orange edges)
  col += vec3(1.00, 0.38, 0.08) * 2.10 * softbox(r, normalize(vec3(0.78, 0.20, -0.62)), 0.20, 0.16);
  // orange bounce from the floor
  col += vec3(1.00, 0.36, 0.08) * 0.70 * softbox(r, vec3(0.0, -1.0, 0.0), 0.55, 0.45);
  // thin crisp highlight for a sharp glint
  col += vec3(1.00, 0.97, 0.92) * 2.40 * softbox(r, normalize(vec3(-0.90, 0.35, -0.10)), 0.05, 0.05);
  return col;
}

vec3 tonemap(vec3 c) {
  // ACES filmic approximation (Narkowicz)
  c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
`;

/** Vertex shader shared by the ribbon and the glass ring. */
export const MESH_VERT =
  HEAD +
  /* glsl */ `
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUV;
uniform mat4 uViewProj;
uniform mat4 uModel;
out vec3 vWorld;
out vec3 vNormal;
out vec2 vUV;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  vWorld = w.xyz;
  vNormal = mat3(uModel) * aNormal;
  vUV = aUV;
  gl_Position = uViewProj * w;
}
`;

/** Dark graphite metal with glowing orange edges. */
export const RIBBON_FRAG =
  HEAD +
  COMMON +
  /* glsl */ `
in vec3 vWorld;
in vec3 vNormal;
in vec2 vUV;
uniform vec3 uCam;
uniform float uDpr;
uniform float uExposure;
out vec4 outColor;

void main() {
  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(uCam - vWorld);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);

  vec3 albedo = vec3(0.060, 0.056, 0.053);
  vec3 F = albedo + (vec3(1.0) - albedo) * pow(1.0 - ndv, 5.0);
  // slightly rough metal: average a sharp and a blurred reflection
  vec3 refl = 0.5 * (env(R) + env(normalize(mix(R, N, 0.55))));
  vec3 L = normalize(vec3(-0.45, 0.8, 0.55));
  float dif = 0.5 + 0.5 * dot(N, L);
  vec3 col = albedo * (0.12 + 0.60 * dif) + refl * F;

  // glowing edge: a crisp line + a soft halo, sized in CSS pixels
  float v = vUV.y;
  float fw = max(fwidth(v), 1e-5);
  float d = (1.0 - abs(v)) / fw / uDpr;
  float line = 1.0 - smoothstep(0.5, 1.7, d);
  float halo = exp(-d * 0.30);
  float facing = 0.65 + 0.35 * (1.0 - ndv);
  col += vec3(1.0, 0.30, 0.04) * (line * 1.35 + halo * 0.22) * facing;

  col = tonemap(col * uExposure);
  col += (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(col, 1.0);
}
`;

/** Amber glass, rendered in two passes (back faces, then front faces). */
export const RING_FRAG =
  HEAD +
  COMMON +
  /* glsl */ `
in vec3 vWorld;
in vec3 vNormal;
in vec2 vUV;
uniform vec3 uCam;
uniform float uBackPass;
uniform float uExposure;
out vec4 outColor;

void main() {
  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(uCam - vWorld);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float edge = 1.0 - ndv;
  float rim = pow(edge, 2.2);
  vec3 R = reflect(-V, N);
  vec3 refl = env(R);

  vec3 amber = vec3(1.0, 0.31, 0.05);
  vec3 col = amber * (0.17 + 1.45 * rim + 0.34 * ndv * ndv) + refl * (0.07 + 0.60 * pow(edge, 3.0));
  float a = 0.20 + 0.70 * rim + 0.25 * pow(edge, 3.0);
  // only really bright reflections (strip light, thin glint) become solid
  float glint = smoothstep(1.1, 2.2, dot(refl, vec3(0.30, 0.50, 0.20)));
  a = max(a, glint);
  col += refl * glint * 0.6;
  if (uBackPass > 0.5) {
    col *= 0.50;
    a *= 0.70;
  }
  a = clamp(a, 0.0, 0.94);

  col = tonemap(col * uExposure);
  col += (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(col * a, a); // premultiplied alpha
}
`;

export const FLOOR_VERT =
  HEAD +
  /* glsl */ `
layout(location = 0) in vec3 aPos;
uniform mat4 uViewProj;
out vec3 vWorld;
void main() {
  vWorld = aPos;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`;

/** Faint orange perspective grid with a pool of light under the sculpture. */
export const FLOOR_FRAG =
  HEAD +
  COMMON +
  /* glsl */ `
in vec3 vWorld;
uniform float uExposure;
out vec4 outColor;
void main() {
  vec2 p = vWorld.xz;
  vec2 q = p / 0.8;
  vec2 g = abs(fract(q - 0.5) - 0.5) / max(fwidth(q), vec2(1e-4));
  float line = 1.0 - clamp(min(g.x, g.y), 0.0, 1.0);
  float r2 = dot(p, p);
  float fade = exp(-r2 * 0.075);
  float pool = exp(-r2 * 0.28);
  vec3 col = vec3(1.0, 0.36, 0.08) * (line * 0.42 * fade + pool * 0.16) * uExposure;
  col += (hash12(gl_FragCoord.xy) - 0.5) / 255.0 * step(0.002, col.r);
  float a = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  outColor = vec4(col, a); // premultiplied: colour never exceeds alpha
}
`;
