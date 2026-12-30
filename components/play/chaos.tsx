"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Say } from "./say";
import { Sketch, type Make, type SketchHandle } from "./sketch";

/** Two angles from straight down, and how fast each is turning. */
type S = Float64Array;
const G = 14;
const H = 1 / 240;
const HAIR = 0.008;

/** Two equal arms, equal weights. */
function pull(s: S, out: S) {
  const [a, b, va, vb] = s;
  const d = a - b;
  const den = 3 - Math.cos(2 * d);
  out[0] = va;
  out[1] = vb;
  out[2] = (-3 * G * Math.sin(a) - G * Math.sin(a - 2 * b) - 2 * Math.sin(d) * (vb * vb + va * va * Math.cos(d))) / den;
  out[3] = (2 * Math.sin(d) * (2 * va * va + 2 * G * Math.cos(a) + vb * vb * Math.cos(d))) / den;
}
const [k1, k2, k3, k4, mid] = Array.from({ length: 5 }, () => new Float64Array(4));
function step(s: S) {
  pull(s, k1);
  for (let i = 0; i < 4; i++) mid[i] = s[i] + (k1[i] * H) / 2;
  pull(mid, k2);
  for (let i = 0; i < 4; i++) mid[i] = s[i] + (k2[i] * H) / 2;
  pull(mid, k3);
  for (let i = 0; i < 4; i++) mid[i] = s[i] + k3[i] * H;
  pull(mid, k4);
  for (let i = 0; i < 4; i++) s[i] += (H / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
}
const pair = (a: number, b: number): S[] => [Float64Array.of(a, b, 0, 0), Float64Array.of(a + HAIR, b + HAIR, 0, 0)];

/** Whether a pair let go from here ends up half an arm apart within `SOON` seconds. */
const SOON = 2.8;
function parts(a: number, b: number) {
  const [p, q] = pair(a, b);
  for (let i = 0; i < SOON / H; i++) {
    step(p);
    step(q);
    const x = Math.sin(p[0]) + Math.sin(p[1]) - Math.sin(q[0]) - Math.sin(q[1]);
    const y = Math.cos(p[0]) + Math.cos(p[1]) - Math.cos(q[0]) - Math.cos(q[1]);
    if (x * x + y * y > 0.25) return true;
  }
  return false;
}

/** A low drop only swings, and the pair would stay together. This finds the nearest one, going up, that parts them. */
function raise(to: number, bend: number): [number, number] {
  const side = to < 0 ? -1 : 1;
  for (let up = 0; up < 4.6; up += 0.05)
    for (const fold of [bend, -bend]) {
      const a = to + side * up + fold;
      const b = to + side * up - fold;
      if (parts(a, b)) return [a, b];
    }
  return [2.1, 2.5];
}

/** Seconds spent going up to the drop, then holding still before it. */
const LIFT = 0.55;
const HOLD = 0.3;
const TRAIL = 260;
const COLOURS = ["246,241,234", "232,92,62"];

const pendulums: Make = ({ still }) => {
  let two: S[] = [];
  let trails: [number, number][][] = [[], []];
  let over = 0;
  let w = 1;
  let h = 1;
  const arm = () => Math.min(w * 0.23, h * 0.235);
  const hang = () => [w / 2, h * 0.5];
  /** The way up to the drop, while it lasts. */
  let lift: { from: [number, number]; to: [number, number]; t: number } | null = null;
  const drop = (a: number, b: number, from: [number, number] = [a, b]) => {
    two = pair(a, b);
    trails = [[], []];
    over = 0;
    lift = still ? null : { from, to: [a, b], t: from[0] === a && from[1] === b ? LIFT : 0 };
    if (still) for (let i = 0; i < 1100; i++) go();
  };
  const ends = ([a, b]: S) => {
    const [x, y] = hang();
    const L = arm();
    const ex = x + Math.sin(a) * L;
    const ey = y + Math.cos(a) * L;
    return [ex, ey, ex + Math.sin(b) * L, ey + Math.cos(b) * L];
  };
  const go = () => {
    two.forEach((s, i) => {
      step(s);
      step(s);
      const [, , x, y] = ends(s);
      trails[i].push([x, y]);
      if (trails[i].length > (still ? 1100 : TRAIL)) trails[i].shift();
    });
  };
  const again = () => {
    const [a, b] = raise(1.85 + Math.random(), (Math.random() - 0.5) * 0.6);
    // the short way round
    const back = (to: number, now: number) => to - Math.atan2(Math.sin(to - now), Math.cos(to - now));
    drop(a, b, [back(a, two[0][0]), back(b, two[0][1])]);
  };
  return {
    size(nw, nh) {
      [w, h] = [nw, nh];
      drop(...raise(2.3, -0.2));
    },
    poke: again,
    tap(px, py) {
      // both arms point at the finger, folded if it's close
      const [x, y] = hang();
      const L = arm();
      const d = Math.min(Math.hypot(px - x, py - y), L * 1.999);
      const to = Math.atan2(px - x, py - y);
      const bend = Math.acos(d / 2 / L);
      drop(...raise(to, bend), [to + bend, to - bend]);
    },
    draw(ctx, _w, _h, _t, dt) {
      if (lift) {
        lift.t += dt;
        const k = Math.min(1, lift.t / LIFT);
        const e = 1 - (1 - k) ** 3;
        const [a, b] = lift.from.map((f, i) => f + (lift!.to[i] - f) * e);
        two = pair(a, b);
        if (lift.t >= LIFT + HOLD) {
          two = pair(...lift.to);
          lift = null;
        }
      } else if (!still) {
        over += dt;
        while (over >= 1 / 120) {
          go();
          over -= 1 / 120;
        }
      }
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = ctx.lineJoin = "round";
      trails.forEach((t, i) => {
        const bits = 26;
        const n = Math.ceil(t.length / bits);
        for (let k = 0; k < bits; k++) {
          const from = Math.max(0, k * n - 1);
          const part = t.slice(from, (k + 1) * n);
          if (part.length < 2) continue;
          ctx.strokeStyle = `rgba(${COLOURS[i]},${still ? 0.5 : ((k + 1) / bits) ** 1.6 * 0.95})`;
          ctx.lineWidth = still ? 1.2 : 0.8 + 2.4 * ((k + 1) / bits);
          ctx.beginPath();
          part.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.stroke();
        }
      });
      const [x, y] = hang();
      // red goes underneath and a little wider, so there are two to see from the start
      [1, 0].forEach((i) => {
        const [ax, ay, bx, by] = ends(two[i]);
        ctx.strokeStyle = `rgba(${COLOURS[i]},${i ? 0.9 : 0.75})`;
        ctx.lineWidth = i ? 5 : 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.fillStyle = `rgb(${COLOURS[i]})`;
        for (const [cx, cy, r] of i ? [[ax, ay, 7.5], [bx, by, 12]] : [[ax, ay, 4], [bx, by, 7.5]]) {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, 7);
          ctx.fill();
        }
      });
    },
  };
};

export function Chaos() {
  const run = useRef<SketchHandle>(null);
  return (
    <>
      <div className="surprise-stage">
        <Sketch make={pendulums} handle={run} className="cursor-pointer touch-manipulation" />
      </div>
      <Say title="Two pendulums, let go a hair apart." sub="Watch red and white part ways. Tap to choose a new drop.">
        <Button variant="glass" size="xl" className="h-11" onClick={() => run.current?.poke()}>
          Drop them again
        </Button>
      </Say>
    </>
  );
}
