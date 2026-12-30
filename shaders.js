const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec3 u_color;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  vec2 curveUV(vec2 uv) {
    vec2 c = uv * 2.0 - 1.0;
    vec2 offset = abs(c.yx) / vec2(5.2, 4.4);
    c = c + c * offset * offset;
    return c * 0.5 + 0.5;
  }

  void main() {
    vec2 uv = curveUV(v_uv);
    float edgeMask = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);

    float scan = sin(uv.y * u_res.y * 1.45) * 0.5 + 0.5;
    float sweepY = fract(uv.y - u_time * 0.14);
    float humBar = smoothstep(0.0, 0.18, sweepY) * (1.0 - smoothstep(0.18, 0.42, sweepY));

    float grain = (hash(floor(uv * u_res * 0.5) + floor(u_time * 24.0)) - 0.5) * 0.07;

    vec2 centered = uv - 0.5;
    float dist = length(centered);
    float glassSpec = exp(-pow(length(uv - vec2(0.24, 0.78)) * 2.35, 2.0)) * 0.11;
    float tubeGlow = (1.0 - smoothstep(0.15, 0.88, dist)) * 0.08;
    float flicker = 0.96 + 0.04 * sin(u_time * 43.0);

    float intensity = (tubeGlow + humBar * 0.075 + scan * 0.025 + grain) * flicker;
    vec3 col = u_color * max(intensity, 0.0) + vec3(glassSpec * 0.85) * (0.4 + u_color * 0.6);

    float cornerFade = smoothstep(0.86, 0.42, dist);
    col *= edgeMask * (0.55 + 0.45 * cornerFade);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const THEME_RGB = {
  green: [0.24, 1.0, 0.45],
  amber: [1.0, 0.71, 0.18],
  white: [0.84, 0.92, 1.0]
};

export class CrtShaderOverlay {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas ? canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false }) : null;
    this.rafId = null;
    this.running = false;
    this.startTime = performance.now();
    this.color = THEME_RGB.green;

    if (!this.gl) return;
    this._initProgram();
  }

  _compile(type, source) {
    const gl = this.gl;
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  _initProgram() {
    const gl = this.gl;
    const vs = this._compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = this._compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    this.program = prog;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    this.uTime = gl.getUniformLocation(prog, "u_time");
    this.uRes = gl.getUniformLocation(prog, "u_res");
    this.uColor = gl.getUniformLocation(prog, "u_color");
  }

  setTheme(themeId) {
    this.color = THEME_RGB[themeId] || THEME_RGB.green;
  }

  resize() {
    if (!this.gl || !this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
    }
  }

  start() {
    if (!this.gl || !this.program || this.running) return;
    this.running = true;
    this.resize();
    const render = (now) => {
      if (!this.running) return;
      this.resize();
      const gl = this.gl;
      gl.useProgram(this.program);
      gl.uniform1f(this.uTime, (now - this.startTime) * 0.001);
      gl.uniform2f(this.uRes, this.canvas.width, this.canvas.height);
      gl.uniform3fv(this.uColor, this.color);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      this.rafId = requestAnimationFrame(render);
    };
    this.rafId = requestAnimationFrame(render);
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}