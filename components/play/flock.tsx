"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Say } from "./say";
import { CREAM, RED, Sketch, type Make, type SketchHandle } from "./sketch";

/** How many others each bird keeps track of, however far away they are. */
const SEVEN = 7;
/** Each bird looks round for its seven once in this many steps. */
const LOOK = 6;
const STEP = 1 / 60;
const SHADES = [0.34, 0.6, 0.95];

/** `healed` is called once the flock has been split and has closed up again. */
const murmuration = (healed: () => void): Make => ({ still }) => {
  let n = 0;
  let w = 1;
  let h = 1;
  /** The size everything else is measured against. */
  let u = 1;
  let p = new Float32Array(0);
  let v = new Float32Array(0);
  let friends = new Int32Array(0);
  let next = new Int32Array(0);
  let heads = new Int32Array(0);
  let cell = 1;
  let cols = 1;
  let rows = 1;
  let t = 0;
  let over = 0;
  let count = 0;
  let red = 0;
  /** Half the length and height of the flock, and the room each bird keeps. */
  let wide = 1;
  let tall = 1;
  let close = 1;

  /** Where the finger is, and the falcon chasing it. */
  let at: [number, number] | null = null;
  let falcon: { x: number; y: number; vx: number; vy: number; until: number } | null = null;
  let dive: { x: number; y: number; vx: number; vy: number; through: boolean } | null = null;
  /** Seconds since the flock was split, or -1, and how long it has been left alone since. */
  let split = -1;
  let peace = 0;

  const cellOf = (x: number, y: number) =>
    Math.min(rows - 1, Math.max(0, Math.floor(y / cell) + 2)) * cols + Math.min(cols - 1, Math.max(0, Math.floor(x / cell) + 2));

  const sort = () => {
    heads.fill(-1);
    for (let i = 0; i < n; i++) {
      const c = cellOf(p[i * 3], p[i * 3 + 1]);
      next[i] = heads[c];
      heads[c] = i;
    }
  };

  const far = new Float32Array(SEVEN);
  const look = (i: number) => {
    const x = p[i * 3];
    const y = p[i * 3 + 1];
    const z = p[i * 3 + 2];
    const home = cellOf(x, y);
    const cx = home % cols;
    const cy = (home - cx) / cols;
    let found = 0;
    for (let ring = 1; ring <= 4 && found < SEVEN; ring++) {
      found = 0;
      far.fill(Infinity);
      for (let r = Math.max(0, cy - ring); r <= Math.min(rows - 1, cy + ring); r++)
        for (let c = Math.max(0, cx - ring); c <= Math.min(cols - 1, cx + ring); c++)
          for (let j = heads[r * cols + c]; j >= 0; j = next[j]) {
            if (j === i) continue;
            const d = (p[j * 3] - x) ** 2 + (p[j * 3 + 1] - y) ** 2 + (p[j * 3 + 2] - z) ** 2;
            if (d >= far[SEVEN - 1]) continue;
            let k = SEVEN - 1;
            for (; k > 0 && far[k - 1] > d; k--) {
              far[k] = far[k - 1];
              friends[i * SEVEN + k] = friends[i * SEVEN + k - 1];
            }
            far[k] = d;
            friends[i * SEVEN + k] = j;
            found++;
          }
    }
  };

  const middle = () => {
    let x = 0;
    let y = 0;
    for (let i = 0; i < n; i++) {
      x += p[i * 3];
      y += p[i * 3 + 1];
    }
    return [x / n, y / n];
  };

  const hunt = () => {
    if (dive) {
      // it follows them until it's among them, then carries straight on
      if (!dive.through) {
        const [x, y] = middle();
        const d = Math.hypot(x - dive.x, y - dive.y) + 0.01;
        dive.through = d < u * 0.08;
        dive.vx = ((x - dive.x) / d) * u * 1.3;
        dive.vy = ((y - dive.y) / d) * u * 1.3;
      }
      dive.x += dive.vx * STEP;
      dive.y += dive.vy * STEP;
      if (dive.through && (dive.x < -u * 0.1 || dive.x > w + u * 0.1 || dive.y < -u * 0.1 || dive.y > h + u * 0.1)) dive = null;
    }
    const to = dive ?? (at && { x: at[0], y: at[1] });
    if (to) {
      falcon ??= { x: to.x, y: to.y, vx: 0, vy: 0, until: 0 };
      const { x, y } = falcon;
      const k = dive ? 1 : 0.3;
      falcon.x += (to.x - x) * k;
      falcon.y += (to.y - y) * k;
      falcon.vx += ((falcon.x - x) / STEP - falcon.vx) * 0.25;
      falcon.vy += ((falcon.y - y) / STEP - falcon.vy) * 0.25;
      falcon.until = Math.max(falcon.until, t + 0.05);
    } else if (falcon && t > falcon.until) falcon = null;
  };

  const go = () => {
    t += STEP;
    count++;
    hunt();
    if (count % 2) sort();
    for (let i = count % LOOK; i < n; i += LOOK) look(i);

    // the roost they circle, which wanders
    const rx = w / 2 + Math.sin(t * 0.37) * Math.min(w * 0.08, u * 0.4);
    const ry = h / 2 + Math.sin(t * 0.53 + 1) * h * 0.09;
    const pace = u * 0.3;
    const fear = u * 0.24;
    // a long cloud that tilts and stretches as it goes
    const lean = Math.sin(t * 0.31) * 0.45;
    const lc = Math.cos(lean);
    const ls = Math.sin(lean);
    let scared = 0;
    const swell = 1 + Math.sin(t * 0.6) * 0.14;
    const long = wide * swell;
    const slim = tall / swell;

    for (let i = 0; i < n; i++) {
      const a = i * 3;
      const x = p[a];
      const y = p[a + 1];
      const z = p[a + 2];
      let mx = 0, my = 0, mz = 0, cx = 0, cy = 0, cz = 0, sx = 0, sy = 0, sz = 0;
      for (let k = 0; k < SEVEN; k++) {
        const j = friends[i * SEVEN + k] * 3;
        mx += v[j];
        my += v[j + 1];
        mz += v[j + 2];
        const dx = p[j] - x;
        const dy = p[j + 1] - y;
        const dz = p[j + 2] - z;
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.01;
        // the pull is the same however far off they are
        if (d > close) {
          cx += dx / d;
          cy += dy / d;
          cz += dz / d;
        } else {
          const s = (1 - d / close) / d;
          sx -= dx * s;
          sy -= dy * s;
          sz -= dz * s;
        }
      }
      let ax = (mx / SEVEN - v[a]) * 3 + (cx * 0.3 + sx * 3.2) * pace;
      let ay = (my / SEVEN - v[a + 1]) * 3 + (cy * 0.3 + sy * 3.2) * pace;
      let az = (mz / SEVEN - v[a + 2]) * 3 + (cz * 0.3 + sz * 3.2) * pace;

      const dx = rx - x;
      const dy = ry - y;
      const hx = (dx * lc + dy * ls) / long;
      const hy = (dy * lc - dx * ls) / slim;
      const hz = -z / tall;
      const away = Math.sqrt(hx * hx + hy * hy + hz * hz) + 0.01;
      const home = (pace * (0.25 + Math.max(0, away - 0.55) * 9)) / away;
      ax += (hx * lc - hy * ls) * home;
      ay += (hx * ls + hy * lc) * home;
      az += hz * home;
      // air that isn't quite still
      ax += Math.sin(y / (u * 0.16) + t * 0.9) * pace * 0.4;
      ay += Math.sin(x / (u * 0.2) - t * 0.7 + z / (u * 0.2)) * pace * 0.4;
      // and never out of sight
      const rim = u * 0.07;
      if (x < rim) ax += (1 - x / rim) * pace * 8;
      else if (x > w - rim) ax -= (1 - (w - x) / rim) * pace * 8;
      if (y < rim) ay += (1 - y / rim) * pace * 8;
      else if (y > h - rim) ay -= (1 - (h - y) / rim) * pace * 8;

      let top = pace;
      if (falcon) {
        const dx = x - falcon.x;
        const dy = y - falcon.y;
        const d = Math.sqrt(dx * dx + dy * dy) + 0.01;
        if (d < fear) {
          scared++;
          const s = (1 - d / fear) * pace * 26;
          ax += (dx / d) * s;
          ay += (dy / d) * s;
          top = pace * (1 + (1 - d / fear) * 1.5);
        }
      }
      let vx = v[a] + ax * STEP;
      let vy = v[a + 1] + ay * STEP;
      let vz = v[a + 2] + az * STEP;
      const speed = Math.sqrt(vx * vx + vy * vy + vz * vz) + 0.01;
      const keep = 1 + (top / speed - 1) * 0.12;
      vx *= keep;
      vy *= keep;
      vz *= keep;
      v[a] = vx;
      v[a + 1] = vy;
      v[a + 2] = vz;
      p[a] = x + vx * STEP;
      p[a + 1] = y + vy * STEP;
      p[a + 2] = z + vz * STEP;
    }

    if (split < 0 && scared > n * 0.05) split = peace = 0;
    if (split < 0) return;
    split += STEP;
    peace = scared > n * 0.02 ? 0 : peace + STEP;
    // a pointer left in the middle never lets it close, so that doesn't wait for ever
    if (peace < 1.3 && split < 5) return;
    split = -1;
    healed();
  };

  const start = () => {
    p = new Float32Array(n * 3);
    v = new Float32Array(n * 3);
    friends = new Int32Array(n * SEVEN);
    next = new Int32Array(n);
    wide = Math.min(w * 0.36, u * 0.72);
    tall = u * 0.24;
    close = 1.15 * Math.cbrt((4.19 * wide * tall * tall) / n);
    cell = close * 1.6;
    cols = Math.ceil(w / cell) + 4;
    rows = Math.ceil(h / cell) + 4;
    heads = new Int32Array(cols * rows);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.2832;
      const r = Math.sqrt(Math.random());
      p[i * 3] = w / 2 + Math.cos(a) * r * wide * 0.8;
      p[i * 3 + 1] = h / 2 + Math.sin(a) * r * tall * 0.8;
      p[i * 3 + 2] = (Math.random() - 0.5) * tall;
      v[i * 3] = u * 0.3;
      v[i * 3 + 1] = (Math.random() - 0.5) * u * 0.1;
    }
    sort();
    for (let i = 0; i < n; i++) look(i);
    for (let i = 0; i < 150; i++) go();
    // one near the middle, so its seven are easy to see
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      const d = (p[i * 3] - w / 2) ** 2 + (p[i * 3 + 1] - h / 2) ** 2;
      if (d < best) [best, red] = [d, i];
    }
  };

  /** Without motion: the flock as it is a moment after. */
  const parted = (x: number, y: number) => {
    falcon = { x, y, vx: u, vy: -u * 0.2, until: t + 0.7 };
    for (let i = 0; i < 40; i++) go();
    healed();
  };

  return {
    size(nw, nh) {
      [w, h] = [nw, nh];
      u = Math.min(h, w * 1.15);
      n = Math.round(Math.min(2800, Math.max(1700, (w * h) / 150)));
      dive = falcon = null;
      split = -1;
      start();
    },
    move(x, y) {
      if (!still) at = [x, y];
    },
    leave() {
      at = null;
    },
    tap(x, y) {
      if (still) return parted(x, y);
      const [mx, my] = middle();
      falcon = { x, y, vx: falcon?.vx ?? 0, vy: falcon?.vy ?? 0, until: t + 0.7 };
      // from out in the open, it goes for them
      dive = Math.hypot(mx - x, my - y) > u * 0.2 ? { x, y, vx: 0, vy: 0, through: false } : null;
    },
    poke() {
      const [x, y] = middle();
      if (still) return parted(x, y);
      // in from whichever side has the longer run
      dive = { x: x < w / 2 ? w + u * 0.08 : -u * 0.08, y: h * 0.1, vx: 0, vy: 0, through: false };
      falcon = null;
    },
    draw(ctx, _w, _h, _t, dt) {
      if (!still) {
        over += dt;
        for (let i = 0; over >= STEP && i < 3; i++) {
          go();
          over -= STEP;
        }
        if (over > STEP) over = 0;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      const deep = tall;
      const long = Math.max(3.2, u * 0.0095) / (u * 0.3);
      SHADES.forEach((shade, s) => {
        ctx.strokeStyle = `rgba(${CREAM},${shade})`;
        ctx.lineWidth = 0.9 + s * 0.4;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const a = i * 3;
          const near = p[a + 2] / deep;
          if ((near < -0.35 ? 0 : near < 0.35 ? 1 : 2) !== s) continue;
          ctx.moveTo(p[a], p[a + 1]);
          ctx.lineTo(p[a] - v[a] * long, p[a + 1] - v[a + 1] * long);
        }
        ctx.stroke();
      });

      const rx = p[red * 3];
      const ry = p[red * 3 + 1];
      ctx.strokeStyle = ctx.fillStyle = RED;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let k = 0; k < SEVEN; k++) {
        const j = friends[red * SEVEN + k] * 3;
        ctx.moveTo(rx, ry);
        ctx.lineTo(p[j], p[j + 1]);
      }
      ctx.stroke();
      ctx.beginPath();
      for (let k = 0; k < SEVEN; k++) {
        const j = friends[red * SEVEN + k] * 3;
        ctx.moveTo(p[j], p[j + 1]);
        ctx.arc(p[j], p[j + 1], 1.8, 0, 7);
      }
      ctx.moveTo(rx, ry);
      ctx.arc(rx, ry, 4, 0, 7);
      ctx.fill();

      if (falcon) {
        const turn = Math.atan2(falcon.vy, falcon.vx);
        const s = Math.max(9, u * 0.03);
        ctx.save();
        ctx.translate(falcon.x, falcon.y);
        ctx.rotate(turn);
        ctx.fillStyle = `rgb(${CREAM})`;
        ctx.beginPath();
        ctx.moveTo(s, 0);
        ctx.quadraticCurveTo(s * 0.35, -s * 0.2, -s * 0.75, -s * 1.15);
        ctx.quadraticCurveTo(-s * 0.3, -s * 0.35, -s * 0.95, 0);
        ctx.quadraticCurveTo(-s * 0.3, s * 0.35, -s * 0.75, s * 1.15);
        ctx.quadraticCurveTo(s * 0.35, s * 0.2, s, 0);
        ctx.fill();
        ctx.restore();
      }
    },
  };
};

export function Flock() {
  const run = useRef<SketchHandle>(null);
  const [healed, setHealed] = useState(false);
  const [make] = useState(() => murmuration(() => setHealed(true)));
  return (
    <>
      <div className="surprise-stage">
        <Sketch make={make} handle={run} className="touch-pan-y cursor-pointer" />
      </div>
      <Say
        title={
          <>
            <span className="inline-block">No one’s in charge.</span> <span className="inline-block">Yet thousands turn as one.</span>
          </>
        }
        sub={
          <span className="flock-sub" data-healed={healed || undefined}>
            <span aria-hidden={healed}>
              <span className="inline-block">Each starling follows about seven neighbours.</span>{" "}
              <span className="inline-block">In red, one bird and its seven.</span>
            </span>
            <span aria-hidden>
              <span className="inline-block">No one gave the order.</span>{" "}
              <span className="inline-block">In a real flock, each turn passes from bird to bird.</span>
            </span>
            <span className="sr-only" aria-live="polite">
              {healed && "The flock closed up again. No one gave the order. In a real flock, each turn passes from bird to bird."}
            </span>
          </span>
        }
      >
        <Button variant="glass" size="xl" className="h-11" onClick={() => run.current?.poke()}>
          Send a falcon
        </Button>
      </Say>
    </>
  );
}
