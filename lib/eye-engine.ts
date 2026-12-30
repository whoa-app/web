import { EYE_VERT, FINAL_FRAG, IRIS_VERT, LIQUID_FRAG, QUAD_VERT, TILE_FRAG } from "./eye-shaders";

const TILE_COUNT = 29;
const EYE_TILES = 7600;
const IRIS_TILES = 1597;
/** Pull back from one photo, in seconds. The iris lands in the "o" at IMPACT. */
const PULL = 1.72;
const IMPACT = 2.5;
const PUPIL = 600;

export type EyeFrame = {
  /** Where the iris is centred, in CSS pixels from the top left of the viewport. */
  x: number;
  y: number;
  /** Radius of the dark pupil, in CSS pixels. */
  pupil: number;
  /** Area kept quiet for text: centre and half size. */
  calm: [number, number, number, number];
  /** 0 is the resting eye, 1 is fully inside the pupil. */
  dive: number;
  /** Radius of the "o" the eye falls into. */
  oRadius: number;
  /** The "whoa?" lettering: rectangle, baseline and whether it's on screen. */
  word: { x: number; y: number; w: number; h: number; base: number } | null;
};

export type EyeEvent = "start" | "words" | "impact" | "lettered";

type Options = {
  still: boolean;
  frame: () => EyeFrame;
  onEvent: (e: EyeEvent) => void;
  onFail: () => void;
};

type Program = { p: WebGLProgram; u: Map<string, WebGLUniformLocation> };
type Uniforms = Record<string, number | number[]>;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const u = clamp((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const glide = (x: number) => {
  const u = clamp(x);
  return smooth(0, 1, u) * 0.55 + 0.45 * (1 - (1 - u) ** 3) * u ** 0.6;
};

async function loadImage(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

export class EyeEngine {
  private gl: WebGL2RenderingContext;
  private eye: Program;
  private iris: Program;
  private liquid: Program;
  private final: Program;
  private tex: Record<"T" | "E" | "B" | "W", WebGLTexture>;
  private msaa: { fb: WebGLFramebuffer; color: WebGLRenderbuffer; depth: WebGLRenderbuffer };
  private flat: { fb: WebGLFramebuffer; tex: WebGLTexture };
  private low: { fb: WebGLFramebuffer; tex: WebGLTexture };
  private raf = 0;
  private last = 0;
  private skipFrame = false;
  private clock = -1;
  private time = 0;
  private fired = new Set<EyeEvent>();
  private waves: { at: number; g: number; v: number }[] = [];
  private hits: { x: number; y: number; at: number }[] = [];
  private nextWave = 9;
  private pointer = { x: 0, y: 0, tx: 0, ty: 0, on: 0, ton: 0 };
  private dive = 0;
  private scrollPush = 0;
  private w = 1;
  private h = 1;
  /** Height the picture is composed for. A phone's canvas is taller, so its address bar never resizes it. */
  private view = 1;
  private dpr = 1;
  private maxDpr = 2;
  private slow = { n: 0, sum: 0 };
  private dead = false;
  private restUntil = 0;
  /** On a phone the photos keep their size: they turn and part, but never swell or drift outwards. */
  private touch = matchMedia("(pointer: coarse)").matches;

  constructor(
    private canvas: HTMLCanvasElement,
    private opts: Options,
  ) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("WebGL2 is not available");
    this.gl = gl;
    this.eye = this.program(EYE_VERT, TILE_FRAG);
    this.iris = this.program(IRIS_VERT, TILE_FRAG);
    this.liquid = this.program(QUAD_VERT, LIQUID_FRAG);
    this.final = this.program(QUAD_VERT, FINAL_FRAG);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.tex = { T: gl.createTexture(), E: gl.createTexture(), B: gl.createTexture(), W: gl.createTexture() };
    this.msaa = { fb: gl.createFramebuffer(), color: gl.createRenderbuffer(), depth: gl.createRenderbuffer() };
    this.flat = { fb: gl.createFramebuffer(), tex: gl.createTexture() };
    this.low = { fb: gl.createFramebuffer(), tex: gl.createTexture() };
    gl.bindTexture(gl.TEXTURE_2D, this.tex.W);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    canvas.addEventListener("webglcontextlost", this.lost);
    document.addEventListener("visibilitychange", this.visibility);
    this.resize();
  }

  async load() {
    const [tiles, eye, first] = await Promise.all(["tiles", "eye", "first"].map((n) => loadImage(`/eye/${n}.webp`)));
    if (this.dead) return;
    const { gl } = this;
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const finish = (target: number) => {
      gl.generateMipmap(target);
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (aniso) gl.texParameterf(target, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    };
    const wide = tiles.naturalWidth;
    const tall = tiles.naturalHeight / TILE_COUNT;
    const cut = document.createElement("canvas");
    cut.width = wide;
    cut.height = tall;
    const ctx = cut.getContext("2d")!;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex.T);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(tall)) + 1, gl.RGBA8, wide, tall, TILE_COUNT);
    for (let i = 0; i < TILE_COUNT; i++) {
      ctx.drawImage(tiles, 0, -i * tall);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, wide, tall, 1, gl.RGBA, gl.UNSIGNED_BYTE, cut);
    }
    finish(gl.TEXTURE_2D_ARRAY);
    for (const [name, img] of [["E", eye], ["B", first]] as const) {
      gl.bindTexture(gl.TEXTURE_2D, this.tex[name]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      finish(gl.TEXTURE_2D);
    }
  }

  /** Swaps some of the photos and cards for another picture, 320 by 480. */
  setTiles(places: number[], source: HTMLCanvasElement) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex.T);
    for (const i of places) gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, source.width, source.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    this.redraw();
  }

  /** The "whoa?" lettering, drawn exactly where the page puts it, for the liquid entrance and the reflection. */
  setWord(source: HTMLCanvasElement) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, this.tex.W);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.redraw();
  }

  /** intro false starts on the settled eye. */
  start(intro: boolean) {
    this.clock = this.opts.still ? IMPACT + 9 : intro ? 0 : IMPACT + 3;
    if (!intro || this.opts.still) (["start", "words", "impact", "lettered"] as const).forEach((e) => this.fire(e));
    this.last = 0;
    this.visibility();
  }

  /** Jumps to the landing. The burst of light covers the cut. */
  skip() {
    if (this.clock >= 0 && this.clock < IMPACT) this.clock = IMPACT - 0.0001;
  }

  /** Sends a wave out through the tiles. */
  wave(g = 1, v = 1500) {
    if (this.opts.still || this.clock < IMPACT) return;
    this.waves = [...this.waves.slice(-3), { at: this.clock, g, v }];
    const f = this.opts.frame();
    this.ripple(f.x, f.y);
    this.nextWave = this.clock + 9;
  }

  ripple(x: number, y: number) {
    this.hits = [...this.hits.slice(-2), { x, y, at: this.time }];
  }

  /** Holds the picture still for a moment on touch screens, to leave the phone's graphics chip free for a gesture. */
  rest(ms: number) {
    if (this.touch) this.restUntil = Math.max(this.restUntil, performance.now() + ms);
  }

  movePointer(x: number, y: number) {
    if (!this.pointer.on && !this.pointer.ton) Object.assign(this.pointer, { x, y });
    Object.assign(this.pointer, { tx: x, ty: y, ton: 1 });
  }

  leavePointer() {
    this.pointer.ton = 0;
  }

  stir(amount: number) {
    this.scrollPush = Math.min(3, this.scrollPush + amount);
  }

  resize(view = this.canvas.clientHeight) {
    const { gl, canvas } = this;
    this.w = canvas.clientWidth || 1;
    this.h = canvas.clientHeight || 1;
    this.view = view || 1;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);
    const W = Math.round(this.w * this.dpr);
    const H = Math.round(this.h * this.dpr);
    canvas.width = W;
    canvas.height = H;
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.msaa.fb);
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.msaa.color);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, W, H);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.msaa.color);
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.msaa.depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, W, H);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.msaa.depth);
    this.target(this.flat, W, H);
    this.target(this.low, Math.max(2, Math.ceil(this.w / 2.5)), Math.max(2, Math.ceil(this.h / 2.5)));
    // resizing empties the canvas, so fill it before it's shown
    if (!this.opts.still && this.clock >= 0) this.draw(0);
    this.redraw();
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener("webglcontextlost", this.lost);
    document.removeEventListener("visibilitychange", this.visibility);
    const { gl } = this;
    Object.values(this.tex).forEach((t) => gl.deleteTexture(t));
    [this.flat, this.low].forEach((t) => (gl.deleteTexture(t.tex), gl.deleteFramebuffer(t.fb)));
    gl.deleteRenderbuffer(this.msaa.color);
    gl.deleteRenderbuffer(this.msaa.depth);
    gl.deleteFramebuffer(this.msaa.fb);
    [this.eye, this.iris, this.liquid, this.final].forEach((x) => gl.deleteProgram(x.p));
  }

  /** Reduced motion draws only when something changes. */
  redraw() {
    if (!this.opts.still || this.clock < 0 || this.raf || this.dead) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      this.draw(0);
    });
  }

  private lost = (e: Event) => {
    e.preventDefault();
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.opts.onFail();
  };

  private visibility = () => {
    if (this.opts.still) return this.redraw();
    cancelAnimationFrame(this.raf);
    this.last = 0;
    if (!document.hidden && this.clock >= 0 && !this.dead) this.raf = requestAnimationFrame(this.tick);
  };

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    if (now < this.restUntil) {
      this.last = 0;
      return;
    }
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    // deep in the page only the liquid shows, so half the frames are enough
    if (this.dive >= 1 && (this.skipFrame = !this.skipFrame)) return;
    this.watchSpeed(this.last ? now - this.last : 0);
    this.last = now;
    this.clock += dt;
    this.draw(dt);
  };

  /** Lowers the resolution on devices that can't keep up. */
  private watchSpeed(ms: number) {
    if (!ms || ms > 200 || this.dive >= 1 || this.maxDpr <= 1) return;
    this.slow.sum += ms;
    if (++this.slow.n < 45) return;
    const average = this.slow.sum / this.slow.n;
    this.slow = { n: 0, sum: 0 };
    if (average > 23) {
      this.maxDpr = Math.max(1, Math.min(this.maxDpr, this.dpr) * 0.75);
      this.resize(this.view);
    }
  }

  private fire(e: EyeEvent) {
    if (this.fired.has(e)) return;
    this.fired.add(e);
    this.opts.onEvent(e);
  }

  private draw(dt: number) {
    const { gl, w, view: h } = this;
    const still = this.opts.still;
    const f = this.opts.frame();
    const t = this.clock;
    const tc = t - IMPACT;
    this.dive = f.dive;
    this.scrollPush *= Math.exp(-dt * 3);
    this.time += dt * (1 + this.scrollPush);

    this.fire("start");
    if (t > 1.25) this.fire("words");
    if (tc >= 0 && !this.fired.has("impact")) {
      this.waves = [{ at: t, g: 1.1, v: 1900 }];
      this.ripple(f.x, f.y);
      this.nextWave = t + 4;
      this.fire("impact");
    }
    if (tc > 0.95) this.fire("lettered");
    if (t > this.nextWave && f.dive < 0.3) this.wave(0.55);

    const p = this.pointer;
    const follow = 1 - Math.exp(-dt * 7);
    p.x += (p.tx - p.x) * follow;
    p.y += (p.ty - p.y) * follow;
    p.on += (p.ton - p.on) * (1 - Math.exp(-dt * 4));

    // liquid
    const S = Math.max(w * 0.62, h * 0.5625);
    const hit = [0, 1, 2].flatMap((i) => {
      const a = this.hits[i];
      return a ? [(a.x - w / 2) / S, (a.y - h / 2) / S, this.time - a.at] : [0, 0, 99];
    });
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.low.fb);
    gl.viewport(0, 0, Math.ceil(w / 2.5), Math.ceil(this.h / 2.5));
    this.use(this.liquid, {
      res: [w, this.h],
      view: h,
      s: 4 + this.time * 0.22,
      k: smooth(-0.1, 0.9, tc),
      hit,
      ptr: [(p.x - w / 2) / S, (p.y - h / 2) / S],
      ptrOn: p.on,
    });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // tiles
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.msaa.fb);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.bind(0, gl.TEXTURE_2D_ARRAY, this.tex.T);
    this.bind(1, gl.TEXTURE_2D, this.tex.E);
    this.bind(2, gl.TEXTURE_2D, this.tex.B);
    const shared = { T: 0, E: 1, B: 2, layers: TILE_COUNT, baspect: 2 / 3, edge: this.touch ? [-1.2, 0] : [-1, 0.5] };
    let blur = [0, 0];
    let halo = [0, 0, 1, 0];
    let centre = [f.x, f.y];
    let k: number;

    if (tc < 0) {
      k = Math.max((Math.min(w, h) * 0.65) / 704, Math.hypot(w, h) / 2 / 1290);
      const full = (Math.max(h, 1) * 1.14) / (36 * k);
      const at = (s: number) => glide((s - 0.05) / PULL);
      const u = at(t);
      const zoom = full * (1 / full) ** u;
      const drift = t < 2.1 ? 1 + 0.035 * smooth(PULL, IMPACT, t) : 1.035;
      const fall = clamp((t - 2.1) / 0.4) ** 3;
      const burst = clamp((t - 2.02) / 0.46) ** 1.6;
      const cen = [w / 2 / k, h / 2 / k + (f.y / k - h / 2 / k) * 0.35 * u];
      this.use(this.eye, {
        ...shared,
        half_: [w / 2 / k, this.h / 2 / k],
        mid: [w / 2 / k, h / 2 / k],
        zoom: zoom * drift,
        phi: 2.6 * (1 - u) ** 1.5,
        bend: smooth(0, 0.12, u) * (1 - smooth(0.72, 1, u)),
        burst,
        fall,
        turn: 2 * Math.PI * fall,
        shade: 0.3 + 0.7 * smooth(0.04, 0.3, u),
        cen,
        oc: [f.x / k, f.y / k],
        osc: f.oRadius / 352 / k,
        csize: 36 - 2 * smooth(0.18, 0.5, u),
        mixv: 0.93 * smooth(0.42, 0.97, u),
        sharp: 0.55 * smooth(0.8, 1, u) + 0.45 * smooth(2.1, 2.4, t),
        blink: smooth(1.8, 1.89, t) * (1 - smooth(1.93, 2.07, t)),
        rad: 0.24 * smooth(0, 0.15, u),
      });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, EYE_TILES);
      centre = [cen[0] * k + (f.x - cen[0] * k) * fall, cen[1] * k + (f.y - cen[1] * k) * fall];
      const speed = (Math.log(full) * (at(t + 0.01) - at(t - 0.01))) / 0.02;
      blur = [speed * 0.018 + 0.1 * burst * (1 - fall), 2.6 * 1.5 * Math.sqrt(1 - u) * ((at(t + 0.01) - at(t - 0.01)) / 0.02) * 0.018];
      halo = [centre[0], centre[1], zoom * k, 0.5 * smooth(0.55, 0.9, u) * (1 - smooth(2, 2.12, t))];
    } else {
      k = f.pupil / PUPIL;
      const ex = 1 - Math.exp(-tc * 5.2);
      const wv = [0, 1, 2, 3].flatMap((i) => {
        const a = this.waves[i];
        if (!a) return [-900, 0];
        const s = Math.max(0, t - a.at);
        const front = a.v * s ** 0.85;
        return front > 5200 ? [-900, 0] : [front, a.g * Math.exp(-s * 0.9)];
      });
      if (f.dive < 1) {
        const reach = still ? 0 : 1;
        this.use(this.iris, {
          ...shared,
          half_: [w / 2 / k, this.h / 2 / k],
          mid: [w / 2 / k, h / 2 / k],
          swell: this.touch ? 0 : 1,
          spin: 1.5 * ex + 0.03 * tc - 1.5,
          flow: -330 + 330 * ex + (this.touch ? 0 : 6 * tc) + IRIS_TILES,
          pupil: (170 + (PUPIL - 170) * (1 - Math.exp(-tc * 3.6))) * (1 + 1.1 * f.dive * reach),
          fade: 1 - smooth(still ? 0 : 0.45, 1, f.dive),
          count: IRIS_TILES,
          dive: f.dive * reach,
          oc: [f.x / k, f.y / k],
          look: [((p.x - w / 2) / w) * 90 * p.on, ((p.y - h / 2) / h) * 90 * p.on],
          ptr: [p.x / k, p.y / k],
          ptrOn: p.on,
          calm: f.calm.map((v) => v / k),
          calmK: smooth(0.7, 1.3, tc),
          wv,
          mixv: -1,
          sharp: 0,
          blink: 0,
          rad: 0.24,
        });
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, IRIS_TILES);
      }
      const settle = Math.exp(-tc * 5.2) * 0.018;
      blur = [0.0031 * 330 * 5.2 * settle, 1.5 * 5.2 * settle];
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.msaa.fb);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.flat.fb);
    gl.blitFramebuffer(0, 0, this.canvas.width, this.canvas.height, 0, 0, this.canvas.width, this.canvas.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);

    // everything together
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    this.bind(0, gl.TEXTURE_2D, this.flat.tex);
    this.bind(2, gl.TEXTURE_2D, this.low.tex);
    this.bind(3, gl.TEXTURE_2D, this.tex.W);
    const after = Math.max(0, tc);
    this.use(this.final, {
      C: 0, E: 1, L: 2, W: 3,
      res: [w, this.h],
      cen: centre,
      blur,
      seed: (this.time * 7.3) % 10,
      k,
      flashA: tc >= 0 ? 0.62 * Math.exp(-tc * 5.5) : 0.35 * smooth(-0.2, 0, tc),
      flashR: (180 + after * 2600) * k,
      ringR: 2300 * after ** 0.8 * k,
      ringA: tc > 0 ? 0.4 * Math.exp(-tc * 3.2) : 0,
      halo,
      time: this.time,
      wt: after,
      wordOn: f.word && tc >= 0 ? 1 - smooth(1.1, 1.25, tc) : 0,
      refl: f.word ? smooth(0.5, 1.3, tc) * (1 - smooth(0.1, 0.6, f.dive)) : 0,
      wr: f.word ? [f.word.x, f.word.y, f.word.w, f.word.h] : [0, 0, 1, 1],
      base: f.word?.base ?? 0,
      eyeO: [f.x, f.y, f.oRadius],
    });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  private bind(unit: number, target: number, t: WebGLTexture) {
    this.gl.activeTexture(this.gl.TEXTURE0 + unit);
    this.gl.bindTexture(target, t);
  }

  private target(t: { fb: WebGLFramebuffer; tex: WebGLTexture }, w: number, h: number) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
  }

  private program(vert: string, frag: string): Program {
    const { gl } = this;
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "Shader failed");
      gl.attachShader(p, s);
      gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "Link failed");
    const u = new Map<string, WebGLUniformLocation>();
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const info = gl.getActiveUniform(p, i)!;
      u.set(info.name.replace("[0]", ""), gl.getUniformLocation(p, info.name)!);
      if (info.type === gl.SAMPLER_2D || info.type === gl.SAMPLER_2D_ARRAY) samplers.add(info.name);
    }
    return { p, u };
  }

  private use({ p, u }: Program, values: Uniforms) {
    const { gl } = this;
    gl.useProgram(p);
    for (const [name, v] of Object.entries(values)) {
      const l = u.get(name);
      if (!l) continue;
      if (typeof v === "number") {
        if (samplers.has(name)) gl.uniform1i(l, v);
        else gl.uniform1f(l, v);
      } else if (name === "hit") gl.uniform3fv(l, v);
      else if (name === "wv" || v.length === 2) gl.uniform2fv(l, v);
      else if (v.length === 3) gl.uniform3fv(l, v);
      else gl.uniform4fv(l, v);
    }
  }
}

const samplers = new Set<string>();
