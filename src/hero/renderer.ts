/**
 * Tiny dependency-free WebGL2 renderer for the hero sculpture.
 *
 * Draw order: floor grid -> ribbon (opaque) -> glass ring (back faces, then
 * front faces). The canvas is transparent, so the page background shows through.
 *
 * Built for phones: capped pixel ratio, optional frame-rate cap, pauses when
 * off screen / tab hidden, and steps its own quality down (and finally asks to
 * be replaced by the static image) if the device cannot keep up.
 */
import { buildRibbon, buildRing, horizontalRadius, QUALITY, SCULPTURE, type MeshData } from "./geometry";
import { FLOOR_FRAG, FLOOR_VERT, MESH_VERT, RIBBON_FRAG, RING_FRAG } from "./shaders";

export type RenderTier = "lite" | "full";

export interface HeroOptions {
  tier: RenderTier;
  /** Allow software rendering (only useful for automated tests). */
  allowSoftware?: boolean;
}

export interface HeroHooks {
  /** The GL context was lost (GPU reset, memory pressure...). */
  onLost?: () => void;
  /** The device cannot keep up even at the lowest quality. */
  onSlow?: () => void;
}

export interface HeroRenderer {
  /** Match the drawing buffer to the canvas' CSS size. */
  resize(): void;
  /** Draw one frame at the given animation time (seconds). */
  render(time: number): void;
  /** Draw one frame at the current animation time (e.g. after a resize). */
  redraw(): void;
  /** Start / stop the animation loop. */
  setRunning(running: boolean): void;
  /** Pointer position in -1..1 (0 = centre); gives a gentle parallax. */
  setPointer(x: number, y: number): void;
  dispose(): void;
}

// ------------------------------------------------------------------ tuning

/** Turntable speed in radians per second (0.17 is one full turn about every 37 s). */
const SPIN_SPEED = 0.17;
/** Rotation of the sculpture in the very first frame (radians). */
const START_YAW = 0;
const FOV = (26 * Math.PI) / 180;
/** An average frame slower than this (about 19 fps) counts as "too slow". Battery-saver
 *  modes that cap the display at 30 fps stay well below it. */
const SLOW_FRAME_MS = 52;

// -------------------------------------------------------------- matrix math

type Mat4 = Float32Array;

const identity = (): Mat4 => {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
};

function multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) sum += a[k * 4 + r] * b[c * 4 + k];
      out[c * 4 + r] = sum;
    }
  }
  return out;
}

function rotationY(angle: number): Mat4 {
  const m = identity();
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  m[0] = c;
  m[2] = -s;
  m[8] = s;
  m[10] = c;
  return m;
}

function rotationX(angle: number): Mat4 {
  const m = identity();
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  m[5] = c;
  m[6] = s;
  m[9] = -s;
  m[10] = c;
  return m;
}

function translation(x: number, y: number, z: number): Mat4 {
  const m = identity();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}

/** Perspective projection; shiftX/shiftY move the picture by that much in NDC. */
function perspective(fovY: number, aspect: number, near: number, far: number, shiftX: number, shiftY: number): Mat4 {
  const f = 1 / Math.tan(fovY / 2);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[8] = -shiftX;
  m[9] = -shiftY;
  m[10] = (far + near) / (near - far);
  m[11] = -1;
  m[14] = (2 * far * near) / (near - far);
  return m;
}

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** World units visible above / below the centre (the ribbon's top end is cropped). */
const VIEW_HALF_HEIGHT = 2.6;

/**
 * Camera distance and horizontal placement for a canvas aspect ratio.
 *  - `core`  : how far the ribbon reaches from the spin axis
 *  - `reach` : how far the glass ring swings out at its widest
 * The sculpture is pushed towards the text side, like the original still image,
 * leaving room for most of the ring's swing (the CSS fades the canvas edge, so
 * the ring is never cut hard when it swings out a little further).
 */
function layout(aspect: number, core: number, reach: number) {
  const fit = (core + reach) / 2;
  const need = fit + 0.3;
  let halfH = VIEW_HALF_HEIGHT;
  if (halfH * aspect < need) halfH = need / aspect; // very narrow: zoom out to fit
  const halfW = halfH * aspect;
  const dist = halfH / Math.tan(FOV / 2);
  const shiftX = clamp(0.97 - fit / halfW, 0, 0.5);
  return { dist, shiftX };
}

// ---------------------------------------------------------------- GL helpers

interface GLMesh {
  vao: WebGLVertexArrayObject;
  count: number;
  buffers: WebGLBuffer[];
}

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("createShader failed");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${log}`);
  }
  return shader;
}

function link(gl: WebGL2RenderingContext, vert: string, frag: string): WebGLProgram {
  const program = gl.createProgram();
  if (!program) throw new Error("createProgram failed");
  const vs = compile(gl, gl.VERTEX_SHADER, vert);
  const fs = compile(gl, gl.FRAGMENT_SHADER, frag);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Program link error: ${log}`);
  }
  return program;
}

function uniformsOf<K extends string>(gl: WebGL2RenderingContext, program: WebGLProgram, names: readonly K[]) {
  const out = {} as Record<K, WebGLUniformLocation | null>;
  for (const name of names) out[name] = gl.getUniformLocation(program, name);
  return out;
}

function uploadMesh(gl: WebGL2RenderingContext, mesh: MeshData): GLMesh {
  const vao = gl.createVertexArray();
  if (!vao) throw new Error("createVertexArray failed");
  gl.bindVertexArray(vao);
  const buffers: WebGLBuffer[] = [];

  const attribute = (location: number, data: Float32Array, size: number) => {
    const buffer = gl.createBuffer();
    if (!buffer) throw new Error("createBuffer failed");
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
    buffers.push(buffer);
  };
  attribute(0, mesh.positions, 3);
  attribute(1, mesh.normals, 3);
  attribute(2, mesh.uvs, 2);

  const index = gl.createBuffer();
  if (!index) throw new Error("createBuffer failed");
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
  buffers.push(index);

  gl.bindVertexArray(null);
  return { vao, count: mesh.indices.length, buffers };
}

// ----------------------------------------------------------------- renderer

export function createHeroRenderer(
  canvas: HTMLCanvasElement,
  options: HeroOptions,
  hooks: HeroHooks = {},
): HeroRenderer | null {
  const { tier } = options;
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: tier === "full",
    depth: true,
    stencil: false,
    powerPreference: "default",
    // On machines that would fall back to software rendering, keep the still image.
    failIfMajorPerformanceCaveat: !options.allowSoftware,
  });
  if (!gl) return null;

  let core = 1.4; // how far the ribbon reaches from the spin axis
  let reach = 2.1; // ... and the glass ring at its widest
  let ribbon: GLMesh;
  let ring: GLMesh;
  let floor: GLMesh;
  let meshProgram: WebGLProgram;
  let ringProgram: WebGLProgram;
  let floorProgram: WebGLProgram;

  try {
    const q = QUALITY[tier];
    const ribbonData = buildRibbon(q.ribbonLength, q.ribbonWidth);
    const ringData = buildRing(q.ringMajor, q.ringMinor);
    core = horizontalRadius([ribbonData], VIEW_HALF_HEIGHT);
    reach = Math.max(core, horizontalRadius([ribbonData, ringData], VIEW_HALF_HEIGHT));
    ribbon = uploadMesh(gl, ribbonData);
    ring = uploadMesh(gl, ringData);

    const y = SCULPTURE.floorY;
    const S = 14;
    floor = uploadMesh(gl, {
      positions: new Float32Array([-S, y, -S, S, y, -S, -S, y, S, S, y, S]),
      normals: new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]),
      uvs: new Float32Array(8),
      indices: new Uint16Array([0, 2, 1, 1, 2, 3]),
    });

    meshProgram = link(gl, MESH_VERT, RIBBON_FRAG);
    ringProgram = link(gl, MESH_VERT, RING_FRAG);
    floorProgram = link(gl, FLOOR_VERT, FLOOR_FRAG);
  } catch (error) {
    console.warn("[hero] WebGL setup failed, keeping the still image.", error);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }

  const ribbonU = uniformsOf(gl, meshProgram, ["uViewProj", "uModel", "uCam", "uDpr", "uExposure"] as const);
  const ringU = uniformsOf(gl, ringProgram, ["uViewProj", "uModel", "uCam", "uBackPass", "uExposure"] as const);
  const floorU = uniformsOf(gl, floorProgram, ["uViewProj", "uExposure"] as const);

  // ---- state
  const dprCap = tier === "full" ? 2 : 1.5;
  const fpsCap = tier === "full" ? 60 : 30;
  let quality = 1; // resolution multiplier, lowered by the self-check on slow devices
  let exposure = 1; // brightness, set from the CSS variable --hero-exposure
  let pxRatio = 1;
  let viewProj = identity();
  let camZ = 12;
  let disposed = false;

  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;

  function resize() {
    if (disposed) return;
    const cssW = canvas.clientWidth;
    const cssH = canvas.clientHeight;
    if (cssW < 2 || cssH < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap) * quality;
    const w = Math.max(1, Math.round(cssW * dpr));
    const h = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    pxRatio = w / cssW;
    const cssExposure = parseFloat(getComputedStyle(canvas).getPropertyValue("--hero-exposure"));
    exposure = Number.isFinite(cssExposure) && cssExposure > 0 ? cssExposure : 1;

    const aspect = w / h;
    const { dist, shiftX } = layout(aspect, core, reach);
    camZ = dist;
    const proj = perspective(FOV, aspect, 1, dist + 24, shiftX, 0);
    viewProj = multiply(proj, translation(0, 0, -dist));
  }

  function render(time: number) {
    if (disposed || gl!.isContextLost() || canvas.width < 2) return;
    const g = gl!;

    const yaw = START_YAW + time * SPIN_SPEED + smoothX * 0.3;
    const pitch = Math.sin(time * 0.45) * 0.025 + smoothY * 0.1;
    const bob = Math.sin(time * 0.7) * 0.05;
    const model = multiply(translation(0, bob, 0), multiply(rotationX(pitch), rotationY(yaw)));

    g.viewport(0, 0, canvas.width, canvas.height);
    g.clearColor(0, 0, 0, 0);
    g.depthMask(true);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.enable(g.DEPTH_TEST);
    g.depthFunc(g.LEQUAL);

    // 1) floor grid: additive-looking glow, never writes depth
    g.enable(g.BLEND);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.depthMask(false);
    g.useProgram(floorProgram);
    g.uniformMatrix4fv(floorU.uViewProj, false, viewProj);
    g.uniform1f(floorU.uExposure, exposure);
    g.bindVertexArray(floor.vao);
    g.drawElements(g.TRIANGLES, floor.count, g.UNSIGNED_SHORT, 0);

    // 2) ribbon: opaque, two-sided
    g.disable(g.BLEND);
    g.depthMask(true);
    g.useProgram(meshProgram);
    g.uniformMatrix4fv(ribbonU.uViewProj, false, viewProj);
    g.uniformMatrix4fv(ribbonU.uModel, false, model);
    g.uniform3f(ribbonU.uCam, 0, 0, camZ);
    g.uniform1f(ribbonU.uDpr, pxRatio);
    g.uniform1f(ribbonU.uExposure, exposure);
    g.bindVertexArray(ribbon.vao);
    g.drawElements(g.TRIANGLES, ribbon.count, g.UNSIGNED_SHORT, 0);

    // 3) glass ring: far side first, then near side, blended over everything
    g.enable(g.BLEND);
    g.depthMask(false);
    g.enable(g.CULL_FACE);
    g.useProgram(ringProgram);
    g.uniformMatrix4fv(ringU.uViewProj, false, viewProj);
    g.uniformMatrix4fv(ringU.uModel, false, model);
    g.uniform3f(ringU.uCam, 0, 0, camZ);
    g.uniform1f(ringU.uExposure, exposure);
    g.bindVertexArray(ring.vao);
    g.cullFace(g.FRONT);
    g.uniform1f(ringU.uBackPass, 1);
    g.drawElements(g.TRIANGLES, ring.count, g.UNSIGNED_SHORT, 0);
    g.cullFace(g.BACK);
    g.uniform1f(ringU.uBackPass, 0);
    g.drawElements(g.TRIANGLES, ring.count, g.UNSIGNED_SHORT, 0);
    g.disable(g.CULL_FACE);

    g.bindVertexArray(null);
  }

  // ---- animation loop with a self-check for slow devices
  let running = false;
  let raf = 0;
  let clock = 0;
  let lastRender = 0;

  // Self-check: after a 1 s warm-up, measure the real frame interval in 2 s windows.
  // If it is clearly too slow, lower the resolution step by step; if it is still too
  // slow at the lowest step, ask to be replaced by the still image.
  const QUALITY_STEPS = [1, 0.8, 0.65, 0.5];
  let qualityStep = 0;
  let windowStart = -1;
  let windowSum = 0;
  let windowCount = 0;
  let warmedUp = false;

  function watch(now: number, interval: number) {
    if (windowStart < 0) {
      windowStart = now;
      windowSum = 0;
      windowCount = 0;
      return;
    }
    if (!warmedUp) {
      if (now - windowStart < 1000) return;
      warmedUp = true;
      windowStart = now;
      return;
    }
    windowSum += interval;
    windowCount++;
    if (now - windowStart < 2000) return;

    const slow = windowCount > 0 && windowSum / windowCount > SLOW_FRAME_MS;
    windowStart = now;
    windowSum = 0;
    windowCount = 0;
    if (!slow) return;
    if (qualityStep < QUALITY_STEPS.length - 1) {
      quality = QUALITY_STEPS[++qualityStep];
      resize();
    } else {
      hooks.onSlow?.();
    }
  }

  function loop(now: number) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    const minGap = 1000 / fpsCap;
    if (now - lastRender < minGap - 2) return;
    const interval = now - lastRender;
    clock += Math.min(interval, 100) / 1000;
    lastRender = now;

    const k = 1 - Math.exp(-Math.min(interval, 100) / 250);
    smoothX += (pointerX - smoothX) * k;
    smoothY += (pointerY - smoothY) * k;

    render(clock);
    watch(now, interval);
  }

  function setRunning(next: boolean) {
    if (disposed || next === running) return;
    running = next;
    if (running) {
      lastRender = performance.now();
      windowStart = -1; // a pause is not slowness: start measuring again
      raf = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(raf);
    }
  }

  function onContextLost(event: Event) {
    event.preventDefault();
    setRunning(false);
    hooks.onLost?.();
  }
  canvas.addEventListener("webglcontextlost", onContextLost);

  function dispose() {
    if (disposed) return;
    setRunning(false);
    disposed = true;
    canvas.removeEventListener("webglcontextlost", onContextLost);
    for (const mesh of [ribbon, ring, floor]) {
      for (const buffer of mesh.buffers) gl!.deleteBuffer(buffer);
      gl!.deleteVertexArray(mesh.vao);
    }
    gl!.deleteProgram(meshProgram);
    gl!.deleteProgram(ringProgram);
    gl!.deleteProgram(floorProgram);
    gl!.getExtension("WEBGL_lose_context")?.loseContext();
  }

  resize();

  return {
    resize,
    render,
    redraw: () => render(clock),
    setRunning,
    setPointer(x: number, y: number) {
      pointerX = clamp(x, -1, 1);
      pointerY = clamp(y, -1, 1);
    },
    dispose,
  };
}
