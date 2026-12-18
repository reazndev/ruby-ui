/*
 * Living ASCII: a still picture rebuilt as swaying strands, drawn as stroke glyphs that turn with
 * the strands under them. WebGL2 only; without it the picture shows as it is. Framework-free.
 *
 * Ported from living-ascii by Yusen (MIT, https://github.com/yusen-dev/living-ascii), from three.js
 * to the raw WebGL2 the other pixel effects use. Per frame:
 *   1. field: the undergrowth, then every strand as an instanced ribbon (multisampled, linear color)
 *   2. strands mode: grade the field onto the canvas. Done.
 *   3. ascii mode: the same strands again, writing their heading; one texel per 5×7 cell with the
 *      cell's color and mean heading; then the glyphs at device pixels.
 */
import { RUBY_DURATION } from '../../foundations/motion/motion';
import { GlProgram, glDraw, glProgram } from './gl';
import { GLYPH_H, GLYPH_W, glyphAtlas } from './living-glyphs';
import { LivingMaps, deriveMaps } from './living-maps';
import { ATTR, DIR_FRAG, GLYPH_FRAG, GRADE_FRAG, GROUND_FRAG, REDUCE_FRAG, SEGMENTS, STRAND_FRAG, STRAND_VERT } from './living-shaders';
import { PixelSource, coverCrop, findSource, onSourceChange, sourceFailed, sourcePolled, sourceReady, sourceSize } from './source';
import { PixelFrame, PixelSurface, PointerEventInfo } from './surface';

export type LivingAsciiMode = 'ascii' | 'strands';

export interface LivingAsciiOptions {
  /** `ascii`: stroke glyphs over the strands. `strands`: the swaying strands alone. */
  mode: LivingAsciiMode;
  /** Wind direction in degrees (0 blows right, 90 up), or `auto` to follow the picture's own texture. */
  wind: number | 'auto';
  /** How far the strands bend. 1 is the tuned amount. */
  sway: number;
  /** The pointer brushes through the strands. */
  pointer: boolean;
}

export const LIVING_ASCII_DEFAULTS: LivingAsciiOptions = { mode: 'ascii', wind: 'auto', sway: 1, pointer: true };

/** Seconds per loop. Every moving term repeats a whole number of times in it. */
const LOOP = 12;
/** Strands per square unit, as tuned on the original 1080×1772 frame (160k strands). */
const DENSITY = 160000 / (1080 * 1772);
/** Where the light in the picture comes from, in radians. */
const LIGHT = (130 * Math.PI) / 180;
/** Most pixels the strands mode renders at; past it the field is drawn smaller and scaled up. */
const MAX_STRAND_PIXELS = 2.5e6;

const FIELD_UNIFORMS = ['uImg', 'uMap', 'uRes', 'uView', 'uCrop', 'uWind', 'uSheen', 'uT', 'uLight', 'uAmp', 'uGust', 'uGustDir'];

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A color target, optionally multisampled with a depth buffer, resolved into `tex`. */
class Target {
  readonly fbo: WebGLFramebuffer;
  readonly tex: WebGLTexture;
  private readonly ms: { fbo: WebGLFramebuffer; color: WebGLRenderbuffer } | null;
  private readonly depth: WebGLRenderbuffer | null;
  private readonly samples: number;
  width = 0;
  height = 0;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly format: number,
    options: { samples: number; depth: boolean },
  ) {
    this.fbo = gl.createFramebuffer()!;
    this.tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.ms = options.samples > 1 ? { fbo: gl.createFramebuffer()!, color: gl.createRenderbuffer()! } : null;
    this.depth = options.depth ? gl.createRenderbuffer()! : null;
    this.samples = options.samples;
  }

  resize(width: number, height: number): void {
    if (width === this.width && height === this.height) return;
    const gl = this.gl;
    Object.assign(this, { width, height });
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    const half = this.format === gl.RGBA16F;
    gl.texImage2D(gl.TEXTURE_2D, 0, this.format, width, height, 0, gl.RGBA, half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tex, 0);
    if (this.ms) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.ms.color);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, this.samples, this.format, width, height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms.fbo);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.ms.color);
    }
    if (this.depth) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.depth);
      if (this.ms) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, this.samples, gl.DEPTH_COMPONENT24, width, height);
      else gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.depth);
    }
  }

  /** Binds the target to draw into, cleared. */
  begin(): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms?.fbo ?? this.fbo);
    gl.viewport(0, 0, this.width, this.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | (this.depth ? gl.DEPTH_BUFFER_BIT : 0));
  }

  /** Resolves the multisampled pixels into `tex`. */
  end(): void {
    if (!this.ms) return;
    const gl = this.gl;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms.fbo);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fbo);
    gl.blitFramebuffer(0, 0, this.width, this.height, 0, 0, this.width, this.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  }
}

/** Programs, textures, the strand geometry and the render targets, made once per GL context. */
class LivingGl {
  readonly ground: GlProgram | null;
  readonly strand: GlProgram | null;
  readonly dir: GlProgram | null;
  readonly grade: GlProgram | null;
  readonly reduce: GlProgram | null;
  readonly glyphs: GlProgram | null;
  readonly img: WebGLTexture;
  readonly map: WebGLTexture;
  readonly atlas: WebGLTexture;
  readonly field: Target;
  readonly dirTarget: Target;
  readonly cells: Target;
  readonly vao: WebGLVertexArrayObject;
  private readonly instances: WebGLBuffer;
  strandCount = 0;
  private builtFor = '';

  constructor(readonly gl: WebGL2RenderingContext) {
    // Linear color with highlights above 1 needs a float target; without one it clamps, still fine.
    const float = gl.getExtension('EXT_color_buffer_float') !== null;
    const format = float ? gl.RGBA16F : gl.RGBA8;
    const maxSamples = gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES) as Int32Array | null;
    const samples = Math.min(4, maxSamples?.[0] ?? 0);

    this.ground = glProgram(gl, GROUND_FRAG, FIELD_UNIFORMS, 'rubyLivingAscii:ground');
    this.strand = glProgram(gl, STRAND_FRAG, FIELD_UNIFORMS, 'rubyLivingAscii:strand', STRAND_VERT);
    this.dir = glProgram(gl, DIR_FRAG, FIELD_UNIFORMS, 'rubyLivingAscii:dir', STRAND_VERT);
    this.grade = glProgram(gl, GRADE_FRAG, ['uField', 'uFrame'], 'rubyLivingAscii:grade');
    this.reduce = glProgram(gl, REDUCE_FRAG, ['uField', 'uDir'], 'rubyLivingAscii:reduce');
    this.glyphs = glProgram(gl, GLYPH_FRAG, ['uCells', 'uAtlas', 'uRes', 'uScale', 'uCover'], 'rubyLivingAscii:glyphs');

    this.img = this.texture(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR);
    this.map = this.texture(gl.LINEAR, gl.LINEAR);
    this.atlas = this.texture(gl.NEAREST, gl.NEAREST);
    const atlas = glyphAtlas();
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, atlas.width, GLYPH_H, 0, gl.RED, gl.UNSIGNED_BYTE, atlas.bytes);

    this.field = new Target(gl, format, { samples, depth: true });
    this.dirTarget = new Target(gl, gl.RGBA8, { samples: 0, depth: true });
    this.cells = new Target(gl, format, { samples: 0, depth: false });

    // One ribbon: SEGMENTS + 1 pairs of vertices (left, right), shared by every strand.
    this.vao = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao);
    const base = Array.from({ length: SEGMENTS + 1 }, (_, i) => [-1, i, 1, i]).flat();
    const index = Array.from({ length: SEGMENTS }, (_, i) => [0, 1, 2, 1, 3, 2].map((k) => k + i * 2)).flat();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(base), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(ATTR.strand);
    gl.vertexAttribPointer(ATTR.strand, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
    // Per strand, interleaved: root (2), params (4), depth (1).
    this.instances = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instances);
    const stride = 7 * 4;
    (
      [
        [ATTR.root, 2, 0],
        [ATTR.param, 4, 2],
        [ATTR.depth, 1, 6],
      ] as const
    ).forEach(([loc, size, offset]) => {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset * 4);
      gl.vertexAttribDivisor(loc, 1);
    });
    gl.bindVertexArray(null);
  }

  get ready(): boolean {
    return !!(this.ground && this.strand && this.dir && this.grade && this.reduce && this.glyphs);
  }

  /**
   * Scatters the strands over a field of `w`×`h` units: stratified jitter, so coverage is even,
   * overshooting the frame a little. Seeded, so the same size always gets the same strands.
   */
  buildStrands(w: number, h: number): void {
    const key = `${w}x${h}`;
    if (key === this.builtFor) return;
    this.builtFor = key;
    const count = Math.max(1, Math.round(DENSITY * w * h));
    const cols = Math.ceil(Math.sqrt(count * (w / h)));
    const rows = Math.ceil(count / cols);
    const rand = mulberry32(640);
    const data = new Float32Array(count * 7);
    for (let i = 0; i < count; i++) {
      const cx = i % cols;
      const cy = Math.floor(i / cols) % rows;
      data.set(
        [
          -0.04 + ((cx + rand()) / cols) * 1.06,
          -0.03 + ((cy + rand()) / rows) * 1.05,
          48 + 62 * rand(),
          3.0 + 2.4 * rand(),
          rand() * Math.PI * 2,
          (rand() - 0.5) * 0.6,
          rand(),
        ],
        i * 7,
      );
    }
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instances);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    this.strandCount = count;
  }

  uploadMaps(maps: LivingMaps): void {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, maps.width, maps.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, maps.bytes);
  }

  uploadImage(src: PixelSource): void {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.img);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  /** Binds `tex` to texture unit `unit`. */
  bind(unit: number, tex: WebGLTexture): void {
    this.gl.activeTexture(this.gl.TEXTURE0 + unit);
    this.gl.bindTexture(this.gl.TEXTURE_2D, tex);
  }

  drawStrands(): void {
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.drawElementsInstanced(gl.TRIANGLES, SEGMENTS * 6, gl.UNSIGNED_SHORT, 0, this.strandCount);
    gl.bindVertexArray(null);
  }

  private texture(min: number, mag: number): WebGLTexture {
    const gl = this.gl;
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
}

/** Texture units, fixed for the whole effect. */
const UNIT = { img: 0, map: 1, field: 2, dir: 3, cells: 4, atlas: 5 } as const;

/** Draws Living ASCII over the host's media child. */
export class LivingAscii {
  private readonly surface: PixelSurface;
  private options = LIVING_ASCII_DEFAULTS;
  private gl: LivingGl | null = null;
  private src: PixelSource | null = null;
  private unlisten = () => {};
  private dirty = true;
  private maps: LivingMaps | null = null;
  private frameCount = 0;
  /** Device pixels per unit (a glyph pixel). */
  private scale = 1;
  private aim = { x: 0, y: 0, on: false, t: 0 };
  private gust = { strength: 0, dx: 0, dy: 0, tx: 0, ty: 0 };

  /** The canvas's own listeners, dropped in destroy(). */
  private readonly listeners = new AbortController();

  constructor(
    host: HTMLElement,
    private readonly speed: () => number,
  ) {
    this.surface = new PixelSurface(host, 'living', {
      speed,
      draw: (f) => this.draw(f),
      pointer: (e) => this.onPointer(e),
    });
    const canvas = this.surface.canvas;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, failIfMajorPerformanceCaveat: true });
    this.gl = gl ? new LivingGl(gl) : null;
    const { signal } = this.listeners;
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal });
    canvas.addEventListener('webglcontextrestored', () => {
      this.gl = gl ? new LivingGl(gl) : null;
      this.dirty = true;
      this.surface.invalidate();
    }, { signal });
  }

  set(options: Partial<LivingAsciiOptions>): void {
    this.options = { ...this.options, ...options };
    this.surface.invalidate();
  }

  destroy(): void {
    this.unlisten();
    this.gl?.gl.getExtension('WEBGL_lose_context')?.loseContext();
    this.surface.destroy();
    this.listeners.abort();
  }

  /** Tracks the pointer in units (y up) and its motion, which the strands lean along. */
  private onPointer(e: PointerEventInfo): void {
    const x = e.x / this.scale;
    const y = (this.surface.canvas.height - e.y) / this.scale;
    const now = performance.now();
    if (e.type === 'move' && this.aim.on) {
      const dt = Math.max(8, now - this.aim.t);
      // About 1.5 units per ms counts as a full flick.
      const k = 1 / (1.5 * dt);
      const vx = (x - this.aim.x) * k;
      const vy = (y - this.aim.y) * k;
      const len = Math.hypot(vx, vy);
      Object.assign(this.gust, len > 1 ? { tx: vx / len, ty: vy / len } : { tx: vx, ty: vy });
    }
    this.aim = { x, y, on: e.type !== 'leave', t: now };
  }

  private draw(f: PixelFrame): boolean {
    const state = this.gl;
    const src = this.source();
    const failed = !!src && sourceFailed(src);
    this.surface.hide(failed || !state?.ready);
    if (!state?.ready || !src || failed || !sourceReady(src) || !f.width) return false;

    const polled = sourcePolled(src);
    if (this.dirty) {
      this.maps = deriveMaps(src);
      state.uploadMaps(this.maps);
    }
    if (this.dirty || polled) state.uploadImage(src);
    this.dirty = false;

    this.scale = Math.max(1, Math.round(f.dpr));
    const units = [Math.ceil(f.width / this.scale), Math.ceil(f.height / this.scale)] as const;
    state.buildStrands(...units);

    const easing = this.stepGust(f);
    const { mode } = this.options;
    if (mode === 'strands') {
      const k = Math.min(1, Math.sqrt(MAX_STRAND_PIXELS / (f.width * f.height)));
      state.field.resize(Math.round(f.width * k), Math.round(f.height * k));
      this.drawField(state, f, src, units);
      this.drawGrade(state, f);
    } else {
      state.field.resize(...units);
      state.dirTarget.resize(...units);
      state.cells.resize(Math.ceil(units[0] / GLYPH_W), Math.ceil(units[1] / GLYPH_H));
      this.drawField(state, f, src, units);
      this.drawGlyphs(state, f, units);
    }
    this.frameCount = (this.frameCount + 1) % 997;
    return polled || easing || f.speed > 0;
  }

  /** Eases the gust toward the pointer, and its direction toward the pointer's motion. Returns true while it moves. */
  private stepGust(f: PixelFrame): boolean {
    const g = this.gust;
    const target = this.options.pointer && this.aim.on ? 1 : 0;
    const span = f.speed * RUBY_DURATION.enter;
    const k = span > 0 ? Math.min(1, f.dt / span) : 1;
    g.strength += (target - g.strength) * k;
    // The motion fades unless the pointer keeps moving.
    const fade = span > 0 ? Math.min(1, f.dt / (span * 2)) : 1;
    g.tx -= g.tx * fade;
    g.ty -= g.ty * fade;
    g.dx += (g.tx - g.dx) * k;
    g.dy += (g.ty - g.dy) * k;
    return Math.abs(target - g.strength) > 0.002 || Math.hypot(g.dx, g.dy) > 0.01;
  }

  /** The undergrowth, then the strands, into the multisampled field target. */
  private drawField(state: LivingGl, f: PixelFrame, src: PixelSource, units: readonly [number, number]): void {
    const { gl, field } = state;
    const maps = this.maps!;
    const wind = this.options.wind === 'auto' ? maps.dominant : (this.options.wind * Math.PI) / 180;
    const [sw, sh] = sourceSize(src);
    const [cx, cy, cw, ch] = coverCrop(sw, sh, units[0], units[1]);
    const g = this.gust;
    state.bind(UNIT.img, state.img);
    state.bind(UNIT.map, state.map);

    const setField = ({ program, loc }: GlProgram) => {
      gl.useProgram(program);
      gl.uniform1i(loc['uImg'], UNIT.img);
      gl.uniform1i(loc['uMap'], UNIT.map);
      gl.uniform2f(loc['uRes'], units[0], units[1]);
      gl.uniform2f(loc['uView'], field.width, field.height);
      gl.uniform4f(loc['uCrop'], cx / sw, cy / sh, cw / sw, ch / sh);
      gl.uniform2f(loc['uWind'], Math.cos(wind), Math.sin(wind));
      gl.uniform3f(loc['uSheen'], maps.tint[0] * 0.36, maps.tint[1] * 0.36, maps.tint[2] * 0.36);
      gl.uniform1f(loc['uT'], (f.time / LOOP) % 1);
      gl.uniform1f(loc['uLight'], LIGHT);
      gl.uniform1f(loc['uAmp'], this.options.sway);
      gl.uniform3f(loc['uGust'], this.aim.x, this.aim.y, g.strength);
      gl.uniform2f(loc['uGustDir'], g.dx, g.dy);
    };

    field.begin();
    setField(state.ground!);
    glDraw(state.ground!);
    gl.enable(gl.DEPTH_TEST);
    setField(state.strand!);
    state.drawStrands();
    gl.disable(gl.DEPTH_TEST);
    field.end();

    if (this.options.mode === 'ascii') {
      state.dirTarget.begin();
      gl.enable(gl.DEPTH_TEST);
      setField(state.dir!);
      state.drawStrands();
      gl.disable(gl.DEPTH_TEST);
    }
  }

  private drawGrade(state: LivingGl, f: PixelFrame): void {
    const { gl } = state;
    const prog = state.grade!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, f.width, f.height);
    gl.useProgram(prog.program);
    state.bind(UNIT.field, state.field.tex);
    gl.uniform1i(prog.loc['uField'], UNIT.field);
    gl.uniform1f(prog.loc['uFrame'], f.speed > 0 ? this.frameCount : 0);
    glDraw(prog);
  }

  private drawGlyphs(state: LivingGl, f: PixelFrame, units: readonly [number, number]): void {
    const { gl, cells } = state;
    const reduce = state.reduce!;
    cells.begin();
    gl.useProgram(reduce.program);
    state.bind(UNIT.field, state.field.tex);
    state.bind(UNIT.dir, state.dirTarget.tex);
    gl.uniform1i(reduce.loc['uField'], UNIT.field);
    gl.uniform1i(reduce.loc['uDir'], UNIT.dir);
    glDraw(reduce);

    const glyphs = state.glyphs!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, f.width, f.height);
    gl.useProgram(glyphs.program);
    state.bind(UNIT.cells, cells.tex);
    state.bind(UNIT.atlas, state.atlas);
    gl.uniform1i(glyphs.loc['uCells'], UNIT.cells);
    gl.uniform1i(glyphs.loc['uAtlas'], UNIT.atlas);
    gl.uniform2f(glyphs.loc['uRes'], units[0], units[1]);
    gl.uniform1f(glyphs.loc['uScale'], this.scale);
    gl.uniform1fv(glyphs.loc['uCover'], glyphAtlas().covers);
    glDraw(glyphs);
  }

  private source(): PixelSource | null {
    const src = findSource(this.surface.host);
    if (src !== this.src) {
      this.unlisten();
      this.src = src;
      this.dirty = true;
      this.unlisten = src
        ? onSourceChange(src, () => {
            this.dirty = true;
            this.surface.invalidate();
          })
        : () => {};
    }
    return src;
  }
}
