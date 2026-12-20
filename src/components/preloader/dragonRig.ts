import { MotionPathPlugin } from "gsap/MotionPathPlugin";

export const LOGO_SIZE = 1024;
export const EMBLEM_CENTER = { x: 511, y: 526 };

// Tight bounding box of dragon-isolated.png (with 4px padding)
export const DRAGON_BOUNDS = {
  minX: 320,
  minY: 273,
  maxX: 711,
  maxY: 799,
};

export interface Vec2 {
  x: number;
  y: number;
}

export interface ViewportMetrics {
  width: number;
  height: number;
  logoLeft: number;
  logoTop: number;
  logoSizePx: number;
}

export interface OuterFlightPaths {
  orbitRawPath: ReturnType<typeof MotionPathPlugin.stringToRawPath>;
  orbitLength: number;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  vp: ViewportMetrics;
}

export interface DivePathData {
  rawPath: ReturnType<typeof MotionPathPlugin.stringToRawPath>;
  entryFraction: number;
  totalLength: number;
}

interface SpineSample {
  x: number;
  y: number;
  tx: number; // unit forward vector (tail -> head direction)
  ty: number;
  nx: number; // unit right-hand normal (-ty, tx)
  ny: number;
  angle: number; // atan2(ty, tx)
  s: number; // normalized [0, 1], 0 = head snout, 1 = tail tip
}

interface MeshVertex {
  rx: number; // exact rest X in 1024x1024 space
  ry: number; // exact rest Y in 1024x1024 space
  u: number; // texture U [0..1]
  v: number; // texture V [0..1]
  s: number; // primary spine parameter [0..1]
  localF: number; // projection along forward tangent F_rest(s)
  localN: number; // projection along normal N_rest(s)
  limbKind: 0 | 1 | 2 | 3 | 4; // 0=body, 1=head, 2=frontClaw, 3=midClaw, 4=hindClaw
  limbPhase: number;
  headDetailFactor: number;
}

export interface DragonAnimationState {
  orbitProgress: number;
  diveProgress: number; // 0..1 along combined dive path when returning
  isDiving: boolean;
  wavePhase: number;
  waveAmp: number; // 0..1
  restMorph: number; // 0 = full flight pose, 1 = exact rest pose
  flightStretch: number; // subtle elongation during flight (~1.14), 1.0 at rest
  opacity: number; // 0..1
}

// Anatomical rest spine control points measured directly from dragon-isolated.png (snout -> tail tip)
const REST_SPINE_CONTROL_POINTS: Vec2[] = [
  { x: 575, y: 365 }, // P0: snout
  { x: 510, y: 390 }, // P1: head center
  { x: 452, y: 422 }, // P2: head-neck joint
  { x: 426, y: 468 }, // P3: upper neck
  { x: 446, y: 512 }, // P4: shoulder bend
  { x: 508, y: 538 }, // P5: mid-chest
  { x: 576, y: 558 }, // P6: mid-torso
  { x: 615, y: 605 }, // P7: lower bend
  { x: 616, y: 656 }, // P8: hip
  { x: 576, y: 698 }, // P9: tail base
  { x: 564, y: 745 }, // P10: tail mid
  { x: 607, y: 791 }, // P11: tail tip
];

const SPINE_SAMPLES_COUNT = 140;

function catmullRom(p0: Vec2, p1: Vec2, p2: Vec2, p3: Vec2, t: number): Vec2 {
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x:
      0.5 *
      (2 * p1.x +
        (-p0.x + p2.x) * t +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y:
      0.5 *
      (2 * p1.y +
        (-p0.y + p2.y) * t +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
  };
}

function buildUniformRestSpine(
  points: Vec2[],
  count: number
): { samples: SpineSample[]; totalLength: number } {
  const dense: Vec2[] = [];
  const subSteps = 24;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    for (let j = 0; j < subSteps; j++) {
      dense.push(catmullRom(p0, p1, p2, p3, j / subSteps));
    }
  }
  dense.push(points[points.length - 1]);

  const cumLen = new Float64Array(dense.length);
  for (let i = 1; i < dense.length; i++) {
    cumLen[i] =
      cumLen[i - 1] + Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y);
  }
  const totalLength = cumLen[dense.length - 1];

  const samples: SpineSample[] = [];
  let cursor = 0;
  for (let i = 0; i < count; i++) {
    const s = i / (count - 1);
    const targetLen = s * totalLength;
    while (cursor < dense.length - 2 && cumLen[cursor + 1] < targetLen) {
      cursor++;
    }
    const segLen = Math.max(1e-6, cumLen[cursor + 1] - cumLen[cursor]);
    const frac = Math.min(1, Math.max(0, (targetLen - cumLen[cursor]) / segLen));
    samples.push({
      x: dense[cursor].x + (dense[cursor + 1].x - dense[cursor].x) * frac,
      y: dense[cursor].y + (dense[cursor + 1].y - dense[cursor].y) * frac,
      tx: 1,
      ty: 0,
      nx: 0,
      ny: 1,
      angle: 0,
      s,
    });
  }

  for (let i = 0; i < count; i++) {
    const prev = samples[Math.min(count - 1, i + 1)];
    const next = samples[Math.max(0, i - 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len;
    const ty = dy / len;
    samples[i].tx = tx;
    samples[i].ty = ty;
    samples[i].nx = -ty;
    samples[i].ny = tx;
    samples[i].angle = Math.atan2(ty, tx);
  }

  return { samples, totalLength };
}

function wrap01(v: number): number {
  const m = v % 1;
  return m < 0 ? m + 1 : m;
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function measureOrbitLength(orbitRawPath: ReturnType<typeof MotionPathPlugin.stringToRawPath>): number {
  const steps = 180;
  let len = 0;
  let prev = MotionPathPlugin.getPositionOnPath(orbitRawPath, 0, false) as { x: number; y: number };
  for (let i = 1; i <= steps; i++) {
    const p = MotionPathPlugin.getPositionOnPath(orbitRawPath, i / steps, false) as {
      x: number;
      y: number;
    };
    len += Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  return len;
}

/**
 * Builds the outer circular/elliptical flight path around the centered logo in viewport CSS coordinates,
 * ensuring the dragon soars cleanly through the black space outside the logo without viewport clipping.
 */
export function buildOuterFlightPaths(vp: ViewportMetrics): OuterFlightPaths {
  const logoScale = vp.logoSizePx / LOGO_SIZE;
  const cx = vp.logoLeft + EMBLEM_CENTER.x * logoScale;
  const cy = vp.logoTop + EMBLEM_CENTER.y * logoScale;

  const safeMargin = Math.max(34, vp.logoSizePx * 0.13);
  const desiredRx = vp.logoSizePx * 0.64;
  const desiredRy = vp.logoSizePx * 0.58;

  const rx = Math.max(vp.logoSizePx * 0.48, Math.min(desiredRx, vp.width * 0.5 - safeMargin));
  const ry = Math.max(vp.logoSizePx * 0.46, Math.min(desiredRy, vp.height * 0.5 - safeMargin));

  const d = `M ${cx.toFixed(2)},${(cy - ry).toFixed(2)} A ${rx.toFixed(2)},${ry.toFixed(2)} 0 1,1 ${(cx - 0.1).toFixed(2)},${(cy - ry).toFixed(2)} Z`;
  const orbitRawPath = MotionPathPlugin.stringToRawPath(d);
  MotionPathPlugin.cacheRawPathMeasurements(orbitRawPath);
  const orbitLength = measureOrbitLength(orbitRawPath);

  return { orbitRawPath, orbitLength, cx, cy, rx, ry, vp };
}

/**
 * Builds a combined MotionPath rawPath for the return dive in viewport CSS coordinates:
 * keeps the trailing body seamlessly on the outer elliptical orbit at diveProgress=entryFraction,
 * then curves smoothly inward to the exact rest snout position P0=(575, 365) inside the logo.
 */
export function buildReturnDivePath(
  outerPaths: OuterFlightPaths,
  entryProgress: number
): DivePathData {
  const { orbitRawPath, orbitLength, rx, ry, vp } = outerPaths;
  const logoScale = vp.logoSizePx / LOGO_SIZE;

  const preArcSpan = 0.42;
  const pStart = MotionPathPlugin.getPositionOnPath(
    orbitRawPath,
    wrap01(entryProgress - preArcSpan),
    false
  ) as { x: number; y: number };
  const start = MotionPathPlugin.getPositionOnPath(orbitRawPath, wrap01(entryProgress), true) as {
    x: number;
    y: number;
    angle: number;
  };

  const startRad = (start.angle * Math.PI) / 180;
  const target = {
    x: vp.logoLeft + REST_SPINE_CONTROL_POINTS[0].x * logoScale,
    y: vp.logoTop + REST_SPINE_CONTROL_POINTS[0].y * logoScale,
  };
  const targetAngleRad = Math.atan2(
    REST_SPINE_CONTROL_POINTS[0].y - REST_SPINE_CONTROL_POINTS[2].y,
    REST_SPINE_CONTROL_POINTS[0].x - REST_SPINE_CONTROL_POINTS[2].x
  );

  const dist = Math.hypot(target.x - start.x, target.y - start.y);
  const c1 = {
    x: start.x + Math.cos(startRad) * (dist * 0.48),
    y: start.y + Math.sin(startRad) * (dist * 0.48),
  };
  const c2 = {
    x: target.x - Math.cos(targetAngleRad) * (dist * 0.44),
    y: target.y - Math.sin(targetAngleRad) * (dist * 0.44),
  };

  const d =
    `M ${pStart.x.toFixed(3)},${pStart.y.toFixed(3)} ` +
    `A ${rx.toFixed(3)},${ry.toFixed(3)} 0 0,1 ${start.x.toFixed(3)},${start.y.toFixed(3)} ` +
    `C ${c1.x.toFixed(3)},${c1.y.toFixed(3)} ${c2.x.toFixed(3)},${c2.y.toFixed(3)} ${target.x.toFixed(3)},${target.y.toFixed(3)}`;

  const rawPath = MotionPathPlugin.stringToRawPath(d);
  MotionPathPlugin.cacheRawPathMeasurements(rawPath);

  const preLen = orbitLength * preArcSpan;
  let diveLen = 0;
  let prevB = start;
  for (let i = 1; i <= 40; i++) {
    const t = i / 40;
    const mt = 1 - t;
    const bx =
      mt * mt * mt * start.x + 3 * mt * mt * t * c1.x + 3 * mt * t * t * c2.x + t * t * t * target.x;
    const by =
      mt * mt * mt * start.y + 3 * mt * mt * t * c1.y + 3 * mt * t * t * c2.y + t * t * t * target.y;
    diveLen += Math.hypot(bx - prevB.x, by - prevB.y);
    prevB = { x: bx, y: by, angle: 0 };
  }

  const totalLength = Math.max(1, preLen + diveLen);
  const entryFraction = preLen / totalLength;
  return { rawPath, entryFraction, totalLength };
}

export class DragonMeshRig {
  readonly vertices: MeshVertex[] = [];
  readonly indices: Uint16Array;
  readonly vertexPositions: Float32Array; // interleaved [x, y, u, v] in viewport CSS pixels
  readonly restSpine: SpineSample[];
  readonly restSpineLength: number;
  private readonly animSpineX = new Float64Array(SPINE_SAMPLES_COUNT);
  private readonly animSpineY = new Float64Array(SPINE_SAMPLES_COUNT);
  private readonly animSpineAngle = new Float64Array(SPINE_SAMPLES_COUNT);
  private readonly animSpineScale = new Float64Array(SPINE_SAMPLES_COUNT);

  constructor(alphaMaskData?: Uint8ClampedArray, imgWidth = LOGO_SIZE, imgHeight = LOGO_SIZE) {
    const { samples, totalLength } = buildUniformRestSpine(
      REST_SPINE_CONTROL_POINTS,
      SPINE_SAMPLES_COUNT
    );
    this.restSpine = samples;
    this.restSpineLength = totalLength;

    const cols = 56;
    const rows = 74;
    const minX = DRAGON_BOUNDS.minX;
    const minY = DRAGON_BOUNDS.minY;
    const spanX = DRAGON_BOUNDS.maxX - DRAGON_BOUNDS.minX;
    const spanY = DRAGON_BOUNDS.maxY - DRAGON_BOUNDS.minY;

    const quadVisible = (gx: number, gy: number): boolean => {
      if (!alphaMaskData) return true;
      const x0 = Math.max(0, Math.floor(minX + (gx / cols) * spanX));
      const x1 = Math.min(imgWidth - 1, Math.ceil(minX + ((gx + 1) / cols) * spanX));
      const y0 = Math.max(0, Math.floor(minY + (gy / rows) * spanY));
      const y1 = Math.min(imgHeight - 1, Math.ceil(minY + ((gy + 1) / rows) * spanY));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (alphaMaskData[(y * imgWidth + x) * 4 + 3] > 6) return true;
        }
      }
      return false;
    };

    const gridVertIdx = new Int32Array((rows + 1) * (cols + 1)).fill(-1);
    const triIndices: number[] = [];

    const ensureVertex = (gx: number, gy: number): number => {
      const key = gy * (cols + 1) + gx;
      if (gridVertIdx[key] !== -1) return gridVertIdx[key];
      const rx = minX + (gx / cols) * spanX;
      const ry = minY + (gy / rows) * spanY;
      const vert = this.bindVertex(rx, ry);
      const idx = this.vertices.length;
      this.vertices.push(vert);
      gridVertIdx[key] = idx;
      return idx;
    };

    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        if (!quadVisible(gx, gy)) continue;
        const v00 = ensureVertex(gx, gy);
        const v10 = ensureVertex(gx + 1, gy);
        const v01 = ensureVertex(gx, gy + 1);
        const v11 = ensureVertex(gx + 1, gy + 1);
        triIndices.push(v00, v10, v11, v00, v11, v01);
      }
    }

    this.indices = new Uint16Array(triIndices);
    this.vertexPositions = new Float32Array(this.vertices.length * 4);
  }

  private bindVertex(rx: number, ry: number): MeshVertex {
    let startIdx = 0;
    let endIdx = SPINE_SAMPLES_COUNT - 1;
    if (ry >= 457 && rx > 475) {
      startIdx = Math.round(0.26 * (SPINE_SAMPLES_COUNT - 1));
    } else if (ry < 442) {
      endIdx = Math.round(0.24 * (SPINE_SAMPLES_COUNT - 1));
    }

    let bestIdx = startIdx;
    let bestDistSq = Infinity;
    for (let i = startIdx; i <= endIdx; i++) {
      const dx = rx - this.restSpine[i].x;
      const dy = ry - this.restSpine[i].y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = i;
      }
    }

    const sp = this.restSpine[bestIdx];
    const dx = rx - sp.x;
    const dy = ry - sp.y;
    const localF = dx * sp.tx + dy * sp.ty;
    const localN = dx * sp.nx + dy * sp.ny;

    let limbKind: MeshVertex["limbKind"] = 0;
    let limbPhase = 0;
    if (sp.s <= 0.16) {
      limbKind = 1;
    } else if (ry >= 460 && ry <= 518 && rx > 490) {
      limbKind = 2;
      limbPhase = -1.1;
    } else if (ry >= 556 && ry <= 614 && rx < 480) {
      limbKind = 3;
      limbPhase = -2.1;
    } else if (ry >= 605 && ry <= 692 && rx > 645) {
      limbKind = 4;
      limbPhase = -3.1;
    }

    const distFromHead = Math.hypot(rx - 515, ry - 380);
    const headDetailFactor = limbKind === 1 ? smoothstep(58, 130, distFromHead) : 0;

    return {
      rx,
      ry,
      u: rx / LOGO_SIZE,
      v: ry / LOGO_SIZE,
      s: sp.s,
      localF,
      localN,
      limbKind,
      limbPhase,
      headDetailFactor,
    };
  }

  private setRestPoseInViewport(vp: ViewportMetrics): void {
    const logoScale = vp.logoSizePx / LOGO_SIZE;
    for (let i = 0; i < this.vertices.length; i++) {
      const v = this.vertices[i];
      const base = i * 4;
      this.vertexPositions[base] = vp.logoLeft + v.rx * logoScale;
      this.vertexPositions[base + 1] = vp.logoTop + v.ry * logoScale;
      this.vertexPositions[base + 2] = v.u;
      this.vertexPositions[base + 3] = v.v;
    }
  }

  update(
    state: DragonAnimationState,
    vp: ViewportMetrics,
    outerPaths: OuterFlightPaths,
    divePath?: DivePathData
  ): void {
    if (state.restMorph >= 0.9999 && state.waveAmp <= 0.0001) {
      this.setRestPoseInViewport(vp);
      return;
    }

    const logoScale = vp.logoSizePx / LOGO_SIZE;
    const morph = Math.min(1, Math.max(0, state.restMorph));
    const waveAmp = state.waveAmp;
    const isDiving = Boolean(state.isDiving && divePath);
    const activePath = isDiving && divePath ? divePath.rawPath : outerPaths.orbitRawPath;
    const headProgress = isDiving ? state.diveProgress : state.orbitProgress;
    const activeTotalLen = isDiving && divePath ? divePath.totalLength : outerPaths.orbitLength;

    // Larger, majestic dragon body arc in outer flight space (scales down seamlessly to rest pose)
    const baseFlightArc = 465 * logoScale * state.flightStretch;
    const pathArcFraction = baseFlightArc / activeTotalLen;

    for (let i = 0; i < SPINE_SAMPLES_COUNT; i++) {
      const sp = this.restSpine[i];
      const s = sp.s;

      const uSample = isDiving
        ? Math.max(0, Math.min(1, headProgress - s * pathArcFraction))
        : wrap01(headProgress - s * pathArcFraction);

      const pos = MotionPathPlugin.getPositionOnPath(activePath, uSample, true) as {
        x: number;
        y: number;
        angle: number;
      };

      const flightAngle = (pos.angle * Math.PI) / 180;
      const depthNorm = (pos.y - (outerPaths.cy - outerPaths.ry)) / Math.max(1, outerPaths.ry * 2);
      // Larger flying scale (0.76..0.92 of logo rest size) with subtle 2.5D depth
      const flightScale = (0.76 + 0.16 * Math.min(1, Math.max(0, depthNorm))) * logoScale;
      const scale = flightScale + (logoScale - flightScale) * morph;

      const bodyRamp = smoothstep(0.11, 0.30, s);
      const tailExtra = Math.pow(Math.max(0, s - 0.62) / 0.38, 1.8) * 9.5;
      const envelope = (2.4 * (1 - bodyRamp) + (24.0 * bodyRamp + tailExtra)) * logoScale;

      const phase = 10.6 * s - state.wavePhase;
      const primaryWave = Math.sin(phase);
      const secondaryWave = 0.2 * Math.sin(phase * 1.85 + 0.9);
      const waveOffset = (primaryWave + secondaryWave) * envelope * waveAmp * (1 - morph * 0.92);

      const nxFlight = -Math.sin(flightAngle);
      const nyFlight = Math.cos(flightAngle);

      const fx = pos.x + nxFlight * waveOffset;
      const fy = pos.y + nyFlight * waveOffset;

      const restX = vp.logoLeft + sp.x * logoScale;
      const restY = vp.logoTop + sp.y * logoScale;

      const waveSlope =
        s < 0.14
          ? Math.cos(phase) * 0.045 * waveAmp * (1 - morph)
          : Math.cos(phase) * 0.16 * waveAmp * (1 - morph);

      this.animSpineX[i] = fx + (restX - fx) * morph;
      this.animSpineY[i] = fy + (restY - fy) * morph;
      this.animSpineAngle[i] = lerpAngle(flightAngle + waveSlope, sp.angle, morph);
      this.animSpineScale[i] = scale;
    }

    for (let i = 0; i < this.vertices.length; i++) {
      const v = this.vertices[i];
      const sIdx = Math.min(
        SPINE_SAMPLES_COUNT - 1,
        Math.max(0, Math.round(v.s * (SPINE_SAMPLES_COUNT - 1)))
      );

      const sx = this.animSpineX[sIdx];
      const sy = this.animSpineY[sIdx];
      let ang = this.animSpineAngle[sIdx];
      const sc = this.animSpineScale[sIdx];

      if (v.limbKind >= 2) {
        ang += Math.sin(state.wavePhase * 0.9 + v.limbPhase) * 0.075 * waveAmp * (1 - morph);
      }

      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);

      let extraN = 0;
      if (v.headDetailFactor > 0) {
        extraN =
          Math.sin(state.wavePhase * 1.25 - 1.1) * 4.5 * v.headDetailFactor * waveAmp * (1 - morph);
      }

      const lx = v.localF * sc;
      const ly = (v.localN + extraN) * sc;

      const base = i * 4;
      this.vertexPositions[base] = sx + lx * cosA - ly * sinA;
      this.vertexPositions[base + 1] = sy + lx * sinA + ly * cosA;
      this.vertexPositions[base + 2] = v.u;
      this.vertexPositions[base + 3] = v.v;
    }
  }
}

export class DragonWebGLRenderer {
  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private vbo: WebGLBuffer;
  private ibo: WebGLBuffer;
  private texture: WebGLTexture;
  private uResolutionLoc: WebGLUniformLocation | null;
  private uOpacityLoc: WebGLUniformLocation | null;
  private indexCount: number;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, image: HTMLImageElement, rig: DragonMeshRig) {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      throw new Error("WebGL unavailable");
    }
    this.gl = gl;
    this.indexCount = rig.indices.length;

    const vsSource = `
      attribute vec2 aPos;
      attribute vec2 aUv;
      uniform vec2 uResolution;
      varying vec2 vUv;
      void main() {
        vec2 zeroToOne = aPos / uResolution;
        vec2 clip = zeroToOne * 2.0 - 1.0;
        gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
        vUv = aUv;
      }
    `;

    const fsSource = `
      precision mediump float;
      uniform sampler2D uTex;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        vec4 c = texture2D(uTex, vUv);
        gl_FragColor = vec4(c.rgb, c.a * uOpacity);
      }
    `;

    const vs = this.compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = this.compileShader(gl.FRAGMENT_SHADER, fsSource);
    const program = gl.createProgram();
    if (!program) throw new Error("Failed to create WebGL program");
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error("WebGL link error");
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    this.program = program;

    const vbo = gl.createBuffer();
    const ibo = gl.createBuffer();
    if (!vbo || !ibo) throw new Error("Failed to create WebGL buffers");
    this.vbo = vbo;
    this.ibo = ibo;

    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, rig.vertexPositions, gl.DYNAMIC_DRAW);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, rig.indices, gl.STATIC_DRAW);

    const texture = gl.createTexture();
    if (!texture) throw new Error("Failed to create WebGL texture");
    this.texture = texture;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);

    gl.useProgram(program);
    const aPosLoc = gl.getAttribLocation(program, "aPos");
    const aUvLoc = gl.getAttribLocation(program, "aUv");
    gl.enableVertexAttribArray(aPosLoc);
    gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(aUvLoc);
    gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 16, 8);

    this.uResolutionLoc = gl.getUniformLocation(program, "uResolution");
    this.uOpacityLoc = gl.getUniformLocation(program, "uOpacity");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  private compileShader(type: number, source: string): WebGLShader {
    const shader = this.gl.createShader(type);
    if (!shader) throw new Error("Failed to create shader");
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);
    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      throw new Error("Shader compile error: " + this.gl.getShaderInfoLog(shader));
    }
    return shader;
  }

  render(
    rig: DragonMeshRig,
    opacity: number,
    viewWidth: number,
    viewHeight: number,
    pixelWidth: number,
    pixelHeight: number
  ): void {
    if (this.disposed) return;
    const gl = this.gl;
    gl.viewport(0, 0, pixelWidth, pixelHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(this.program);
    gl.uniform2f(this.uResolutionLoc, viewWidth, viewHeight);
    gl.uniform1f(this.uOpacityLoc, opacity);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, rig.vertexPositions);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    const gl = this.gl;
    gl.deleteBuffer(this.vbo);
    gl.deleteBuffer(this.ibo);
    gl.deleteTexture(this.texture);
    gl.deleteProgram(this.program);
  }
}
