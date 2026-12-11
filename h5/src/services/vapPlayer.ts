export type VapInfo = {
  w: number;
  h: number;
  fps: number;
  f: number;
  videoW: number;
  videoH: number;
  rgbFrame: number[];
  aFrame: number[];
};
/** One muted local decoder and one GPU texture. Vue owns play/replay; no business writes. */
export class VapPlayer {
  readonly video = document.createElement("video");
  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private texture: WebGLTexture;
  private buffer: WebGLBuffer;
  private tick = 0;
  private videoTick: number | undefined;
  private lastTime = -1;
  private disposed = false;
  private rejectReady?: (error: Error) => void;
  frames = 0;
  constructor(
    readonly canvas: HTMLCanvasElement,
    readonly info: VapInfo,
    source: string,
    private ended: () => void,
    private failed: () => void,
  ) {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) throw new Error("expression.gpu");
    this.gl = gl;
    try {
      canvas.width = info.w;
      canvas.height = info.h;
      const shader = (type: number, source: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, source);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          gl.deleteShader(s);
          throw new Error("expression.gpu");
        }
        return s;
      };
      const v = shader(
        gl.VERTEX_SHADER,
        "attribute vec2 p; varying vec2 uv; void main(){uv=vec2((p.x+1.0)/2.0,(1.0-p.y)/2.0);gl_Position=vec4(p,0.,1.);}",
      );
      const f = shader(
        gl.FRAGMENT_SHADER,
        `precision mediump float; varying vec2 uv; uniform sampler2D tex;
      uniform vec4 rgb; uniform vec4 mask;
      void main(){vec3 c=texture2D(tex,rgb.xy+uv*rgb.zw).rgb;float a=texture2D(tex,mask.xy+uv*mask.zw).r;gl_FragColor=vec4(c,a);}`,
      );
      const program = gl.createProgram()!;
      this.program = program;
      gl.attachShader(program, v);
      gl.attachShader(program, f);
      gl.linkProgram(program);
      gl.deleteShader(v);
      gl.deleteShader(f);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw new Error("expression.gpu");
      gl.useProgram(program);
      this.buffer = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      );
      const p = gl.getAttribLocation(program, "p");
      gl.enableVertexAttribArray(p);
      gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      for (const [name, rect] of [
        ["rgb", info.rgbFrame],
        ["mask", info.aFrame],
      ] as const) {
        gl.uniform4f(
          gl.getUniformLocation(program, name),
          rect[0]! / info.videoW,
          rect[1]! / info.videoH,
          rect[2]! / info.videoW,
          rect[3]! / info.videoH,
        );
      }
      this.texture = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const video = this.video;
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.loop = false;
      video.addEventListener("ended", this.onEnd);
      video.addEventListener("error", this.onError);
      canvas.addEventListener("webglcontextlost", this.onLost);
      video.src = source;
    } catch (error) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      throw error;
    }
  }
  private cancelFrame() {
    cancelAnimationFrame(this.tick);
    if (this.videoTick !== undefined)
      this.video.cancelVideoFrameCallback?.(this.videoTick);
    this.videoTick = undefined;
  }
  private onEnd = () => {
    this.cancelFrame();
    this.draw();
    if (!this.disposed) this.ended();
  };
  private onError = () => {
    this.cancelFrame();
    this.video.pause();
    this.rejectReady?.(new Error("expression.playFailed"));
    if (!this.disposed) this.failed();
  };
  private onLost = (event: Event) => {
    event.preventDefault();
    this.video.pause();
    cancelAnimationFrame(this.tick);
    this.onError();
  };
  private draw = () => {
    if (
      this.disposed ||
      this.video.readyState < 2 ||
      this.video.currentTime === this.lastTime
    )
      return;
    this.lastTime = this.video.currentTime;
    const gl = this.gl;
    try {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        this.video,
      );
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      this.frames++;
    } catch {
      this.onError();
    }
  };
  private loop = () => {
    if (this.disposed || this.video.paused) return;
    this.draw();
    if (this.disposed || this.video.paused) return;
    if (this.video.requestVideoFrameCallback)
      this.videoTick = this.video.requestVideoFrameCallback(this.loop);
    else this.tick = requestAnimationFrame(this.loop);
  };
  async play() {
    if (this.disposed) throw new Error("expression.cancelled");
    // Loaded-data alone does not prove playback. The probe requires increasing time and actual draw calls.
    await new Promise<void>((resolve, reject) => {
      if (this.video.readyState >= 2) {
        resolve();
        return;
      }
      let timer: ReturnType<typeof setTimeout>;
      const cleanup = () => {
        clearTimeout(timer);
        this.video.removeEventListener("loadeddata", ready);
        this.rejectReady = undefined;
      };
      const ready = () => {
        cleanup();
        resolve();
      };
      this.rejectReady = (e) => {
        cleanup();
        reject(e);
      };
      this.video.addEventListener("loadeddata", ready);
      timer = setTimeout(
        () => this.rejectReady?.(new Error("expression.playFailed")),
        12000,
      );
      this.video.load();
    });
    if (this.disposed) throw new Error("expression.cancelled");
    await this.video.play();
    this.loop();
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.rejectReady?.(new Error("expression.cancelled"));
    this.cancelFrame();
    const v = this.video;
    v.pause();
    v.removeEventListener("ended", this.onEnd);
    v.removeEventListener("error", this.onError);
    v.removeAttribute("src");
    v.load();
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    this.gl.deleteTexture(this.texture);
    this.gl.deleteBuffer(this.buffer);
    this.gl.deleteProgram(this.program);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
