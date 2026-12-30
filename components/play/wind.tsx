"use client";

import { ArrowUpRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Say } from "./say";
import { CREAM, Sketch, type Make } from "./sketch";

type P = { la: number; lo: number; age: number; x: number; y: number };

/** A made-up wind over a globe: bands that blow east and west, bent by a few drifting whirls. */
const globe: Make = ({ still }) => {
  const some = (): P => ({ la: Math.asin(Math.random() * 2 - 1), lo: Math.random() * Math.PI * 2, age: Math.random() * 90, x: NaN, y: NaN });
  const ps = Array.from({ length: 1500 }, some);
  const whirls = [[0.7, 0.6, 1], [-0.75, 1.9, -1], [0.55, 3.1, 1.2], [-0.5, 4.3, -1.1], [0.95, 5.2, 0.9], [-0.2, 5.6, -0.7], [0.25, 2.2, 0.8]];
  const wind = (la: number, lo: number) => {
    let e = -0.55 * Math.cos(la * 6) + 0.25 * Math.sin(lo * 3 + la * 4);
    let n = 0.3 * Math.sin(lo * 4 + la * 3);
    for (const [a, o, s] of whirls) {
      const dy = la - a;
      const dx = Math.atan2(Math.sin(lo - o), Math.cos(lo - o)) * Math.cos(la);
      const f = 6.5 * s * Math.exp(-(dx * dx + dy * dy) / 0.075);
      e -= dy * f;
      n += dx * f;
    }
    return [e, n];
  };
  let spin = 0;
  const step = (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number) => {
    const R = Math.min(w, h) * 0.47;
    spin += dt * 0.07;
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt * 2.6)})`;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    const paths = [new Path2D(), new Path2D(), new Path2D()];
    for (const p of ps) {
      const [e, n] = wind(p.la, p.lo);
      p.la += n * dt * 0.34;
      p.lo += (e * dt * 0.34) / Math.max(0.25, Math.cos(p.la));
      p.age += dt * 30;
      if (p.age > 100 || Math.abs(p.la) > 1.45) Object.assign(p, some(), { age: 0 });
      const lo = p.lo + spin;
      const tilt = 0.32;
      const cx = Math.cos(p.la) * Math.sin(lo);
      const cy = Math.sin(p.la) * Math.cos(tilt) - Math.cos(p.la) * Math.cos(lo) * Math.sin(tilt);
      const cz = Math.sin(p.la) * Math.sin(tilt) + Math.cos(p.la) * Math.cos(lo) * Math.cos(tilt);
      const x = w / 2 + cx * R;
      const y = h / 2 - cy * R;
      if (cz > 0.02 && !Number.isNaN(p.x)) {
        const path = paths[Math.min(2, Math.floor(Math.hypot(e, n) * 2.2))];
        path.moveTo(p.x, p.y);
        path.lineTo(x, y);
      }
      p.x = cz > 0 ? x : NaN;
      p.y = y;
    }
    paths.forEach((path, i) => {
      ctx.strokeStyle = `rgba(${CREAM},${[0.5, 0.85, 1][i]})`;
      ctx.lineWidth = [0.9, 1.3, 1.8][i];
      ctx.stroke(path);
    });
  };
  return {
    size: () => ps.forEach((p) => (p.x = NaN)),
    draw(ctx, w, h, _, dt) {
      if (still) for (let i = 0; i < 80; i++) step(ctx, w, h, 1 / 60);
      else step(ctx, w, h, dt);
    },
  };
};

export function Wind() {
  return (
    <>
      <div className="surprise-stage">
        <Sketch make={globe} />
      </div>
      <Say title="You can watch the wind blow round the whole world." sub="This is only our sketch. The real one is a website, and it’s free.">
        <a href="https://earth.nullschool.net/" target="_blank" rel="noreferrer" className={cn(buttonVariants({ variant: "glass", size: "xl" }), "h-11 rounded-full")}>
          See the real wind
          <ArrowUpRight aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </Say>
    </>
  );
}
