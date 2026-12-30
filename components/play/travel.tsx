"use client";

import { useEffect, useRef, useState } from "react";
import { useStill } from "@/lib/still";
import { Say } from "./say";
import { CREAM, Sketch, type Make } from "./sketch";

/** Earth's mean speed round the Sun, in km a second. */
const SPEED = 29.78;
const travelled = () => Math.floor(((Date.now() - performance.timeOrigin) / 1000) * SPEED).toLocaleString("en");

const stars: Make = ({ still }) => {
  const s = Array.from({ length: 130 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random(), v: 0.4 + Math.random() }));
  return {
    draw(ctx, w, h, t, dt) {
      ctx.clearRect(0, 0, w, h);
      const R = Math.hypot(w, h) / 2;
      const rush = still ? 0.6 : 0.35 + 0.65 * Math.min(1, t / 1.4);
      ctx.lineCap = "round";
      for (const p of s) {
        if (!still) p.r += dt * p.v * (0.05 + p.r * 0.75) * rush;
        if (p.r > 1) p.r = 0.04 + Math.random() * 0.1;
        const from = p.r * R;
        const to = from + p.r * p.v * 46 * rush;
        const c = Math.cos(p.a);
        const n = Math.sin(p.a);
        ctx.strokeStyle = `rgba(${CREAM},${Math.min(1, p.r * 1.5) * 0.75})`;
        ctx.lineWidth = 0.6 + p.r * 1.6;
        ctx.beginPath();
        ctx.moveTo(w / 2 + c * from, h / 2 + n * from);
        ctx.lineTo(w / 2 + c * to, h / 2 + n * to);
        ctx.stroke();
      }
    },
  };
};

export function Travel() {
  const number = useRef<HTMLSpanElement>(null);
  const [start] = useState(travelled);
  const still = useStill();

  useEffect(() => {
    const el = number.current!;
    let raf = 0;
    let shown = "";
    const tick = () => {
      const now = travelled();
      if (now !== shown) {
        // each figure keeps its own width, so the number doesn't shiver
        if (now.length !== shown.length) el.replaceChildren(...[...now].map((c) => Object.assign(document.createElement("i"), { className: c === "," ? "" : "digit" })));
        [...now].forEach((c, i) => c !== shown[i] || now.length !== shown.length ? (el.children[i].textContent = c) : null);
        shown = now;
      }
      if (!still) raf = requestAnimationFrame(tick);
    };
    tick();
    const slow = still ? setInterval(tick, 1000) : 0;
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(slow);
    };
  }, [still]);

  return (
    <>
      <div className="surprise-stage">
        <Sketch make={stars} />
        <p className="travel">
          <span className="sr-only">About {start} kilometres</span>
          <span aria-hidden ref={number} className="travel-number" />
          <span aria-hidden className="font-light">
            kilometres
          </span>
        </p>
      </div>
      <Say title="That’s how far you’ve gone round the Sun." sub="Since you opened this page." />
    </>
  );
}
