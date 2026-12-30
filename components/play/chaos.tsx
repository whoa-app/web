"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Say } from "./say";
import { Sketch, type Make, type SketchHandle } from "./sketch";

type S = [number, number, number, number];
const G = 14;

/** Two equal arms, equal weights. */
function pull([a, b, va, vb]: S): S {
  const d = a - b;
  const den = 3 - Math.cos(2 * d);
  return [
    va,
    vb,
    (-3 * G * Math.sin(a) - G * Math.sin(a - 2 * b) - 2 * Math.sin(d) * (vb * vb + va * va * Math.cos(d))) / den,
    (2 * Math.sin(d) * (2 * va * va + 2 * G * Math.cos(a) + vb * vb * Math.cos(d))) / den,
  ];
}
function step(s: S, h: number): S {
  const add = (k: S, f: number) => s.map((v, i) => v + k[i] * f) as S;
  const k1 = pull(s);
  const k2 = pull(add(k1, h / 2));
  const k3 = pull(add(k2, h / 2));
  const k4 = pull(add(k3, h));
  return s.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])) as S;
}

const HAIR = 0.008;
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
  const drop = (a: number, b: number) => {
    two = [
      [a, b, 0, 0],
      [a + HAIR, b + HAIR, 0, 0],
    ];
    trails = [[], []];
    over = 0;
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
    two = two.map((s) => step(step(s, 1 / 240), 1 / 240));
    two.forEach((s, i) => {
      const [, , x, y] = ends(s);
      trails[i].push([x, y]);
      if (trails[i].length > (still ? 1100 : TRAIL)) trails[i].shift();
    });
  };
  const again = () => drop(1.7 + Math.random() * 0.9, 2 + Math.random() * 1.1);
  return {
    size(nw, nh) {
      [w, h] = [nw, nh];
      drop(2.1, 2.5);
    },
    poke: again,
    tap(px, py) {
      // both arms point at the finger, folded if it's close
      const [x, y] = hang();
      const L = arm();
      const d = Math.min(Math.hypot(px - x, py - y), L * 1.999);
      const to = Math.atan2(px - x, py - y);
      const bend = Math.acos(d / 2 / L);
      drop(to + bend, to - bend);
    },
    draw(ctx, _w, _h, _t, dt) {
      if (!still) {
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
      [1, 0].forEach((i) => {
        const [ax, ay, bx, by] = ends(two[i]);
        ctx.strokeStyle = `rgba(${COLOURS[i]},.55)`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.fillStyle = `rgb(${COLOURS[i]})`;
        for (const [cx, cy, r] of [[ax, ay, 5], [bx, by, 9]]) {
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
      <Say title="Two pendulums, let go a hair apart." sub="Watch them part ways. Tap anywhere to drop them from there.">
        <Button variant="glass" size="xl" className="h-11" onClick={() => run.current?.poke()}>
          Drop them again
        </Button>
      </Say>
    </>
  );
}
