/*
 * WebGL2 plumbing shared by the shader effects. Framework-free.
 */

/** A triangle that covers the viewport, from gl_VertexID alone (no buffers). `vUv` runs 0..1 upwards. */
export const FULLSCREEN_VERT = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export interface GlProgram {
  readonly gl: WebGL2RenderingContext;
  readonly program: WebGLProgram;
  readonly vao: WebGLVertexArrayObject;
  readonly loc: Record<string, WebGLUniformLocation | null>;
}

/** Compiles a fragment shader, over the full-screen triangle unless another vertex shader is given. Null when it does not link. */
export function glProgram(
  gl: WebGL2RenderingContext,
  frag: string,
  uniforms: readonly string[],
  tag: string,
  vert = FULLSCREEN_VERT,
): GlProgram | null {
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (gl.getShaderParameter(s, gl.COMPILE_STATUS) !== true) {
      reportError(new Error(`[${tag}] ${gl.getShaderInfoLog(s) ?? 'Shader compilation failed.'}`));
    }
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, vert));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS) !== true) {
    return null;
  }
  return {
    gl,
    program,
    vao: gl.createVertexArray(),
    loc: Object.fromEntries(uniforms.map((n) => [n, gl.getUniformLocation(program, n)])),
  };
}

/** Draws the full-screen triangle with the program's uniforms already set. */
export function glDraw({ gl, vao }: GlProgram): void {
  gl.bindVertexArray(vao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
