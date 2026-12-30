"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Say } from "./say";
import { CREAM, Sketch, type Make, type SketchHandle } from "./sketch";

type Dot = { x: number; y: number; vx: number; vy: number; hx: number; hy: number; s: number };

const word: Make = ({ canvas }) => {
  const family = getComputedStyle(canvas).fontFamily;
  let dots: Dot[] = [];
  let w = 1;
  let h = 1;
  let at: [number, number] | null = null;
  const burst = (x: number, y: number, power: number, reach: number) => {
    for (const d of dots) {
      const dx = d.x - x;
      const dy = d.y - y;
      const r = Math.hypot(dx, dy) || 1;
      const f = power * Math.exp(-((r / reach) ** 2)) * d.s;
      d.vx += (dx / r) * f;
      d.vy += (dy / r) * f;
    }
  };
  return {
    size(nw, nh) {
      [w, h] = [nw, nh];
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      const px = Math.min(w / 2.95, h * 0.62);
      g.font = `600 ${px}px ${family}`;
      g.textAlign = "center";
      g.fillText("whoa", w / 2, h / 2 + px * 0.27);
      const { data } = g.getImageData(0, 0, w, h);
      const gap = Math.max(4.5, px / 27);
      const fresh: Dot[] = [];
      for (let y = 0; y < h; y += gap)
        for (let x = 0; x < w; x += gap) {
          if (data[(Math.floor(y) * Math.floor(w) + Math.floor(x)) * 4 + 3] < 128) continue;
          const a = Math.random() * 7;
          fresh.push({ hx: x, hy: y, x: w / 2 + Math.cos(a) * w * Math.random(), y: h / 2 + Math.sin(a) * h * Math.random(), vx: 0, vy: 0, s: 0.6 + Math.random() * 0.8 });
        }
      dots = fresh;
    },
    move(x, y) {
      at = [x, y];
    },
    leave() {
      at = null;
    },
    tap: (x, y) => burst(x, y, 2600, Math.max(w, h) * 0.32),
    poke: () => burst(w / 2, h / 2, 3000, w * 0.6),
    draw(ctx, _w, _h, _t, dt) {
      ctx.clearRect(0, 0, w, h);
      const r = Math.max(1.6, Math.min(w / 2.95, h * 0.62) / 27 / 2.7);
      ctx.fillStyle = `rgb(${CREAM})`;
      ctx.beginPath();
      if (at) burst(at[0], at[1], 9000 * dt, 62);
      for (const d of dots) {
        d.vx += ((d.hx - d.x) * 46 * d.s - d.vx * 7.5) * dt;
        d.vy += ((d.hy - d.y) * 46 * d.s - d.vy * 7.5) * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        ctx.moveTo(d.x + r, d.y);
        ctx.arc(d.x, d.y, r, 0, 6.2832);
      }
      ctx.fill();
    },
  };
};

export function Dots() {
  const run = useRef<SketchHandle>(null);
  return (
    <>
      <div className="surprise-stage">
        <Sketch make={word} handle={run} className="touch-pan-y cursor-pointer" />
      </div>
      <Say title="Poke it." sub="It always finds its way back.">
        <Button variant="glass" size="xl" className="h-11" onClick={() => run.current?.poke()}>
          Blow it apart
        </Button>
      </Say>
    </>
  );
}
