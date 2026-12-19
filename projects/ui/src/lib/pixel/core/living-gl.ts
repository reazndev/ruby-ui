import { type GlProgram, glProgram } from './gl';
import { GLYPH_H, glyphAtlas } from './living-glyphs';
import type { LivingMaps } from './living-maps';
import {
  ATTR,
  DIR_FRAG,
  GLYPH_FRAG,
  GRADE_FRAG,
  GROUND_FRAG,
  REDUCE_FRAG,
  SEGMENTS,
  STRAND_FRAG,
  STRAND_VERT,
} from './living-shaders';
import { mulberry32 } from './noise';
import type { PixelSource } from './source';

/** Strands per square unit, as tuned on the original 1080×1772 frame (160k strands). */
const DENSITY = 160000 / (1080 * 1772);

const FIELD_UNIFORMS = [
  'uImg',
  'uMap',
  'uRes',
  'uView',
  'uCrop',
  'uWind',
  'uSheen',
  'uT',
  'uLight',
  'uAmp',
  'uGust',
  'uGustDir',
];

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
    this.ms =
      options.samples > 1 ? { fbo: gl.createFramebuffer(), color: gl.createRenderbuffer() } : null;
    this.depth = options.depth ? gl.createRenderbuffer() : null;
    this.samples = options.samples;
  }

  resize(width: number, height: number): void {
    if (width === this.width && height === this.height) {
      return;
    }
    const gl = this.gl;
    Object.assign(this, { width, height });
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    const half = this.format === gl.RGBA16F;
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      this.format,
      width,
      height,
      0,
      gl.RGBA,
      half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
      null,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tex, 0);
    if (this.ms) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.ms.color);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, this.samples, this.format, width, height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms.fbo);
      gl.framebufferRenderbuffer(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.RENDERBUFFER,
        this.ms.color,
      );
    }
    if (this.depth) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.depth);
      if (this.ms) {
        gl.renderbufferStorageMultisample(
          gl.RENDERBUFFER,
          this.samples,
          gl.DEPTH_COMPONENT24,
          width,
          height,
        );
      } else {
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height);
      }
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
    if (!this.ms) {
      return;
    }
    const gl = this.gl;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms.fbo);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fbo);
    gl.blitFramebuffer(
      0,
      0,
      this.width,
      this.height,
      0,
      0,
      this.width,
      this.height,
      gl.COLOR_BUFFER_BIT,
      gl.NEAREST,
    );
  }
}

/** Programs, textures, the strand geometry and the render targets, made once per GL context. */
export class LivingGl {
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
    const maxSamples: unknown = gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES);
    const samples = Math.min(
      4,
      maxSamples instanceof Int32Array && maxSamples.length > 0 ? maxSamples[0] : 0,
    );

    this.ground = glProgram(gl, GROUND_FRAG, FIELD_UNIFORMS, 'rubyLivingAscii:ground');
    this.strand = glProgram(gl, STRAND_FRAG, FIELD_UNIFORMS, 'rubyLivingAscii:strand', STRAND_VERT);
    this.dir = glProgram(gl, DIR_FRAG, FIELD_UNIFORMS, 'rubyLivingAscii:dir', STRAND_VERT);
    this.grade = glProgram(gl, GRADE_FRAG, ['uField', 'uFrame'], 'rubyLivingAscii:grade');
    this.reduce = glProgram(gl, REDUCE_FRAG, ['uField', 'uDir'], 'rubyLivingAscii:reduce');
    this.glyphs = glProgram(
      gl,
      GLYPH_FRAG,
      ['uCells', 'uAtlas', 'uRes', 'uScale', 'uCover'],
      'rubyLivingAscii:glyphs',
    );

    this.img = this.texture(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR);
    this.map = this.texture(gl.LINEAR, gl.LINEAR);
    this.atlas = this.texture(gl.NEAREST, gl.NEAREST);
    const atlas = glyphAtlas();
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.R8,
      atlas.width,
      GLYPH_H,
      0,
      gl.RED,
      gl.UNSIGNED_BYTE,
      atlas.bytes,
    );

    this.field = new Target(gl, format, { samples, depth: true });
    this.dirTarget = new Target(gl, gl.RGBA8, { samples: 0, depth: true });
    this.cells = new Target(gl, format, { samples: 0, depth: false });

    // One ribbon: SEGMENTS + 1 pairs of vertices (left, right), shared by every strand.
    this.vao = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao);
    const base = Array.from({ length: SEGMENTS + 1 }, (_, i) => [-1, i, 1, i]).flat();
    const index = Array.from({ length: SEGMENTS }, (_, i) =>
      [0, 1, 2, 1, 3, 2].map((k) => k + i * 2),
    ).flat();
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
    if (key === this.builtFor) {
      return;
    }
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
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      maps.width,
      maps.height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      maps.bytes,
    );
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
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
}
