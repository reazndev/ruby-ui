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
import { glDraw, type GlProgram } from './gl';
import { LivingGl } from './living-gl';
import { GLYPH_H, GLYPH_W, glyphAtlas } from './living-glyphs';
import { deriveMaps, type LivingMaps } from './living-maps';
import {
  coverCrop,
  findSource,
  onSourceChange,
  type PixelSource,
  sourcePolled,
  sourceSize,
} from './source';
import { type PixelFrame, PixelSurface, type PointerEventInfo } from './surface';
import { RUBY_DURATION } from '../../foundations/motion/motion';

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

export const LIVING_ASCII_DEFAULTS: LivingAsciiOptions = {
  mode: 'ascii',
  wind: 'auto',
  sway: 1,
  pointer: true,
};

/** Seconds per loop. Every moving term repeats a whole number of times in it. */
const LOOP = 12;
/** Where the light in the picture comes from, in radians. */
const LIGHT = (130 * Math.PI) / 180;
/** Most pixels the strands mode renders at; past it the field is drawn smaller and scaled up. */
const MAX_STRAND_PIXELS = 2.5e6;

/** Texture units, fixed for the whole effect. */
const UNIT = { img: 0, map: 1, field: 2, dir: 3, cells: 4, atlas: 5 } as const;

/** Draws Living ASCII over the host's media child. */
export class LivingAscii {
  private readonly surface: PixelSurface;
  private options = LIVING_ASCII_DEFAULTS;
  private gl: LivingGl | null = null;
  private src: PixelSource | null = null;
  private dirty = true;
  private maps: LivingMaps | null = null;
  private frameCount = 0;
  /** Device pixels per unit (a glyph pixel). */
  private scale = 1;
  private aim = { x: 0, y: 0, on: false, t: 0 };
  private readonly gust = { strength: 0, dx: 0, dy: 0, tx: 0, ty: 0 };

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
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: true,
      failIfMajorPerformanceCaveat: true,
    });
    this.gl = gl ? new LivingGl(gl) : null;
    const { signal } = this.listeners;
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal });
    canvas.addEventListener(
      'webglcontextrestored',
      () => {
        this.gl = gl ? new LivingGl(gl) : null;
        this.dirty = true;
        this.surface.invalidate();
      },
      { signal },
    );
  }
  private unlisten = () => {
    /* There is nothing to dispose before setup. */
  };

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
    const src = this.surface.drawable(this.source(), f, state?.ready === true);
    if (!src || !state) {
      return false;
    }

    const polled = this.upload(state, src);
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

  private upload(state: LivingGl, src: PixelSource): boolean {
    const polled = sourcePolled(src);
    if (this.dirty) {
      this.maps = deriveMaps(src);
      state.uploadMaps(this.maps);
    }
    if (this.dirty || polled) {
      state.uploadImage(src);
    }
    this.dirty = false;

    return polled;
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
  private drawField(
    state: LivingGl,
    f: PixelFrame,
    src: PixelSource,
    units: readonly [number, number],
  ): void {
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
        : () => {
            /* There is nothing to dispose before setup. */
          };
    }
    return src;
  }
}
