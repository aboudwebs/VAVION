/**
 * Procedural geometry for the hero sculpture:
 *  - a tapered, slightly cupped ribbon that winds around a vertical axis
 *  - a glass torus threaded onto the ribbon
 *  - the floor height used by the grid
 *
 * Everything is generated in code (no GLB / image) so it stays tiny and can be
 * tuned from the SCULPTURE constants below. Pure TypeScript, no DOM access.
 */

export interface MeshData {
  positions: Float32Array; // xyz
  normals: Float32Array; // xyz
  uvs: Float32Array; // x = 0..1 along the ribbon, y = -1..1 across its width
  indices: Uint16Array;
}

/** Tweak the look of the sculpture here. Units are arbitrary "world" units. */
export const SCULPTURE = {
  /** How many full turns the ribbon makes from tip to top. */
  turns: 1.55,
  /** -1 or 1: handedness of the spiral. */
  direction: -1,
  /** Starting angle of the spiral (radians). */
  theta0: 0.4,
  /** Height of the pointed bottom tip and of the (off-screen) top end. */
  yBottom: -2.25,
  yTop: 3.7,
  /** Distance of the ribbon from the vertical axis at the bottom / top. */
  radiusBottom: 0.8,
  radiusTop: 1.2,
  /** Half of the ribbon width at its widest. */
  halfWidth: 0.55,
  /** How much the ribbon is cupped across its width (0 = flat). */
  cup: 0.16,
  /** Position of the glass ring along the ribbon (0 = tip, 1 = top). */
  ringAt: 0.33,
  /** Glass ring: radius of the circle and thickness of the tube. */
  ringRadius: 1.0,
  ringTube: 0.2,
  /** Extra tilt of the ring relative to the ribbon direction (radians). */
  ringTilt: 0.2,
  /** Y of the floor plane that carries the grid. */
  floorY: -2.31,
} as const;

export interface QualityLevel {
  ribbonLength: number;
  ribbonWidth: number;
  ringMajor: number;
  ringMinor: number;
}

export const QUALITY: Record<"lite" | "full", QualityLevel> = {
  full: { ribbonLength: 360, ribbonWidth: 10, ringMajor: 128, ringMinor: 40 },
  lite: { ribbonLength: 170, ribbonWidth: 6, ringMajor: 64, ringMinor: 20 },
};

// ---------------------------------------------------------------- tiny vec3

type V3 = [number, number, number];

const TAU = Math.PI * 2;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

// ------------------------------------------------------------------- ribbon

export interface RibbonFrame {
  center: V3;
  tangent: V3; // along the ribbon
  width: V3; // across the ribbon (unit)
  normal: V3; // face normal (unit)
  halfWidth: number;
}

/** Centre line + orientation of the ribbon at parameter s in [0, 1]. */
export function ribbonFrame(s: number): RibbonFrame {
  const S = SCULPTURE;
  const point = (t: number): V3 => {
    const th = S.theta0 + S.direction * TAU * S.turns * t;
    const rho = lerp(S.radiusBottom, S.radiusTop, smooth(0, 1, t));
    return [rho * Math.cos(th), lerp(S.yBottom, S.yTop, t), rho * Math.sin(th)];
  };

  const center = point(s);
  const e = 1e-3;
  const tangent = norm(sub(point(Math.min(1, s + e)), point(Math.max(0, s - e))));

  // The width direction leans between "along the axis" (a cylinder-like band)
  // and "radial" (a stair-ramp-like band) so the ribbon twists as it climbs.
  const th = S.theta0 + S.direction * TAU * S.turns * s;
  const phi = 0.55 + 0.45 * Math.sin(TAU * 0.9 * s + 0.5);
  const width = norm([Math.cos(th) * Math.sin(phi), Math.cos(phi), Math.sin(th) * Math.sin(phi)]);

  // Pointed tip at the bottom, long gentle taper; the top end is off screen.
  const hw = S.halfWidth * Math.pow(smooth(0, 0.5, s), 0.85) * (1 - smooth(0.9, 1, s));

  // Keep the width direction perpendicular to the tangent so shading is stable.
  const w = norm(sub(width, mul(tangent, dot(width, tangent))));
  const normal = norm(cross(tangent, w));
  return { center, tangent, width: w, normal, halfWidth: hw };
}

export function buildRibbon(lengthSegs: number, widthSegs: number): MeshData {
  const cols = widthSegs + 1;
  const count = (lengthSegs + 1) * cols;
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);

  let k = 0;
  for (let i = 0; i <= lengthSegs; i++) {
    const s = i / lengthSegs;
    const f = ribbonFrame(s);
    for (let j = 0; j <= widthSegs; j++, k++) {
      const v = -1 + (2 * j) / widthSegs;
      const across = f.halfWidth * v;
      const curl = -SCULPTURE.cup * f.halfWidth * v * v;
      const p = add(add(f.center, mul(f.width, across)), mul(f.normal, curl));
      const n = norm(add(f.normal, mul(f.width, 2 * SCULPTURE.cup * v)));
      positions.set(p, k * 3);
      normals.set(n, k * 3);
      uvs[k * 2] = s;
      uvs[k * 2 + 1] = v;
    }
  }

  const indices = new Uint16Array(lengthSegs * widthSegs * 6);
  let q = 0;
  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < widthSegs; j++) {
      const a = i * cols + j;
      const b = a + cols;
      const c = a + 1;
      const d = b + 1;
      indices[q++] = a;
      indices[q++] = b;
      indices[q++] = c;
      indices[q++] = c;
      indices[q++] = b;
      indices[q++] = d;
    }
  }
  return { positions, normals, uvs, indices };
}

// --------------------------------------------------------------------- ring

/** Centre and orthonormal basis (x, y, axis z) of the glass ring. */
export function ringFrame(): { center: V3; x: V3; y: V3; z: V3 } {
  const f = ribbonFrame(SCULPTURE.ringAt);
  const z0 = f.tangent;
  const helper: V3 = Math.abs(z0[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
  const x = norm(cross(helper, z0));
  const y0 = cross(z0, x);
  const c = Math.cos(SCULPTURE.ringTilt);
  const s = Math.sin(SCULPTURE.ringTilt);
  // rotate about x: threaded onto the ribbon, but not perfectly square to it
  const y = add(mul(y0, c), mul(z0, s));
  const z = sub(mul(z0, c), mul(y0, s));
  return { center: f.center, x, y, z };
}

export function buildRing(majorSegs: number, minorSegs: number): MeshData {
  const { center, x, y, z } = ringFrame();
  const R = SCULPTURE.ringRadius;
  const r = SCULPTURE.ringTube;
  const cols = minorSegs + 1;
  const count = (majorSegs + 1) * cols;
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);

  let k = 0;
  for (let i = 0; i <= majorSegs; i++) {
    const u = (TAU * i) / majorSegs;
    const dir = add(mul(x, Math.cos(u)), mul(y, Math.sin(u)));
    for (let j = 0; j <= minorSegs; j++, k++) {
      const v = (TAU * j) / minorSegs;
      const n = add(mul(dir, Math.cos(v)), mul(z, Math.sin(v)));
      const p = add(add(center, mul(dir, R)), mul(n, r));
      positions.set(p, k * 3);
      normals.set(n, k * 3);
      uvs[k * 2] = i / majorSegs;
      uvs[k * 2 + 1] = j / minorSegs;
    }
  }

  const indices = new Uint16Array(majorSegs * minorSegs * 6);
  let q = 0;
  for (let i = 0; i < majorSegs; i++) {
    for (let j = 0; j < minorSegs; j++) {
      const a = i * cols + j;
      const b = a + cols;
      const c = a + 1;
      const d = b + 1;
      indices[q++] = a;
      indices[q++] = b;
      indices[q++] = c;
      indices[q++] = c;
      indices[q++] = b;
      indices[q++] = d;
    }
  }
  return { positions, normals, uvs, indices };
}

/**
 * Largest distance from the vertical axis reached by any vertex below `maxY`.
 * The sculpture spins around that axis, so this is the half-width the camera
 * has to leave free for it to stay inside the canvas at every rotation angle.
 */
export function horizontalRadius(meshes: MeshData[], maxY: number): number {
  let max = 0;
  for (const mesh of meshes) {
    const p = mesh.positions;
    for (let i = 0; i < p.length; i += 3) {
      if (p[i + 1] > maxY) continue; // above the visible area
      max = Math.max(max, Math.hypot(p[i], p[i + 2]));
    }
  }
  return max;
}
