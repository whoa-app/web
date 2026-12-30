"use client";

import { useEffect, useRef } from "react";
import { useStill } from "@/lib/still";
import { CREAM, Sketch, type Make } from "./sketch";

const STOPS: { at: number; head: string; text: string }[] = [
  { at: 332, head: "The deepest scuba dive.", text: "Ahmed Gabr, 2014. Still the record." },
  { at: 564, head: "An emperor penguin.", text: "Holding its breath." },
  { at: 1000, head: "The last of the sunlight.", text: "Below here it’s night, all day." },
  { at: 2992, head: "A beaked whale.", text: "The deepest dive of any mammal. It still has to go back up to breathe." },
  { at: 3682, head: "The average ocean.", text: "We’re only a third of the way down." },
  { at: 8336, head: "The deepest fish anyone has filmed.", text: "A snailfish, at home." },
  { at: 10898, head: "A plastic bag.", text: "We got here first." },
  { at: 10935, head: "The bottom.", text: "You can come up now." },
];
const N = STOPS.length;
const LAST = 0.965;
const where = (i: number) => 0.09 + (i / (N - 1)) * (LAST - 0.09);
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** How deep a point in the scroll is. It lingers at each stop. */
function depthAt(p: number) {
  let i = STOPS.findIndex((_, k) => p < where(k));
  if (i < 0) return STOPS[N - 1].at;
  const from = i ? STOPS[i - 1].at : 0;
  const a = i ? where(i - 1) : 0;
  const u = clamp(((p - a) / (where(i) - a) - (i ? 0.14 : 0)) / (i ? 0.72 : 0.86));
  i = STOPS[i].at;
  return from + (i - from) * u * u * (3 - 2 * u);
}

/** Shared by the scroll handler and the drawing. */
const dive = { depth: 0, p: 0 };

const water: Make = ({ still }) => {
  const snow = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), z: 0.25 + Math.random() * 0.75, s: Math.random() * 7 }));
  // shy things in the dark: they shut their eyes when the light finds them, and while they pass behind the words
  const eyes = Array.from({ length: 7 }, (_, i) => ({ x: 0.12 + ((i * 0.37) % 0.78), y: 0.16 + ((i * 0.53) % 0.66), at: 0.42 + i * 0.075, open: 0, s: 0.8 + ((i * 0.7) % 0.6) }));
  const lamp = { x: 0, y: 0, tx: 0, ty: 0, mouse: false };
  let last = 0;
  return {
    move: (x, y) => Object.assign(lamp, { tx: x, ty: y, mouse: true }),
    leave: () => (lamp.mouse = false),
    draw(ctx, w, h, t, dt) {
      if (still) return false;
      const { depth, p } = dive;
      const moved = (p - last) * 5.2 * h;
      last = p;
      if (!lamp.mouse) Object.assign(lamp, { tx: w * (0.5 + 0.3 * Math.sin(t * 0.55)), ty: h * (0.5 + 0.22 * Math.sin(t * 0.83 + 1)) });
      const k = 1 - Math.exp(-dt * 7);
      lamp.x += (lamp.tx - lamp.x) * k;
      lamp.y += (lamp.ty - lamp.y) * k;
      const day = clamp(1 - depth / 1000);
      const on = clamp((depth - 850) / 350);
      const R = Math.min(Math.max(w, h) * 0.34, 380);
      ctx.clearRect(0, 0, w, h);
      if (on) {
        const g = ctx.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, R);
        g.addColorStop(0, `rgba(170,205,225,${0.2 * on})`);
        g.addColorStop(0.45, `rgba(120,160,185,${0.075 * on})`);
        g.addColorStop(1, "rgba(120,160,185,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      for (const s of snow) {
        s.y += (dt * 0.012 * s.z * h - moved * s.z * 0.5) / h;
        s.y = ((s.y % 1) + 1) % 1;
        const x = (s.x + Math.sin(t * 0.3 + s.s) * 0.008) * w;
        const y = s.y * h;
        const near = Math.max(0, 1 - Math.hypot(x - lamp.x, y - lamp.y) / R);
        const a = 0.34 * day + on * (0.03 + near * 0.85);
        if (a < 0.02) continue;
        ctx.fillStyle = `rgba(${CREAM},${a * s.z})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.6 + s.z * 1.5, 0, 7);
        ctx.fill();
      }
      for (const e of eyes) {
        const x = e.x * w;
        const y = e.y * h - (p - e.at) * h * 2.4;
        const lit = Math.hypot(x - lamp.x, y - lamp.y) < R * 0.42;
        const words = (w < 700 || x < w * 0.62) && (y < h * 0.32 || (y > h * 0.5 && y < h * 0.76));
        const there = Math.abs(p - e.at) < 0.2 && on > 0.9 && !words;
        const blink = Math.sin(t * 1.3 + e.at * 90) > 0.985;
        e.open += ((there && !lit && !blink ? 1 : 0) - e.open) * (1 - Math.exp(-dt * (lit || blink || words ? 26 : 4)));
        if (e.open < 0.03) continue;
        const r = 5.5 * e.s;
        const a = Math.atan2(lamp.y - y, lamp.x - x);
        for (const side of [-1, 1]) {
          ctx.fillStyle = `rgba(${CREAM},${0.85 * Math.min(1, e.open * 1.4)})`;
          ctx.beginPath();
          ctx.ellipse(x + side * r * 1.5, y, r, r * e.open, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = "#040607";
          ctx.beginPath();
          ctx.ellipse(x + side * r * 1.5 + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4 * e.open, r * 0.5, r * 0.5 * e.open, 0, 0, 7);
          ctx.fill();
        }
      }
    },
  };
};

/** The page itself sinks to the bottom of the sea. Ordinary scrolling, nothing is held. */
export function Deep({ children }: { children: React.ReactNode }) {
  const still = useStill();
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const mark = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (still) return;
    let raf = 0;
    const set = () => {
      raf = 0;
      const r = track.current!.getBoundingClientRect();
      if (r.top > innerHeight || r.bottom < 0) return;
      const p = clamp(-r.top / (r.height - innerHeight));
      const depth = depthAt(p);
      Object.assign(dive, { p, depth });
      count.current!.textContent = Math.round(depth).toLocaleString("en");
      stage.current!.style.setProperty("--dark", clamp(depth / 1000).toFixed(3));
      mark.current!.style.transform = `translateY(${(depth / 10935) * mark.current!.parentElement!.clientHeight}px)`;
      const step = where(1) - where(0);
      STOPS.forEach((_, i) => {
        const li = list.current!.children[i] as HTMLElement;
        const off = (p - where(i)) / step;
        const bottom = i === N - 1 && off > 0;
        const o = bottom ? 1 : clamp(1.75 - Math.abs(off) * 3.6);
        li.style.opacity = o.toFixed(3);
        li.style.visibility = o ? "visible" : "hidden";
        li.style.transform = `translateY(${bottom ? 0 : (-off * 5.5).toFixed(2)}rem)`;
      });
    };
    const queue = () => {
      raf ||= requestAnimationFrame(set);
    };
    set();
    const items = [...list.current!.children] as HTMLElement[];
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      items.forEach((li) => li.removeAttribute("style"));
    };
  }, [still]);

  return (
    <section className="sea" data-quiet data-still={still || undefined}>
      <div className="wrap sea-lead">{children}</div>
      <div ref={track} className="sea-track">
        <div ref={stage} className="sea-stage">
          <Sketch make={water} />
          <div className="wrap sea-face">
            <p aria-hidden className="sea-count">
              <span ref={count}>0</span>
              <small>metres</small>
            </p>
            <ol ref={list} className="sea-stops">
              {STOPS.map((s) => (
                <li key={s.at}>
                  <span className="sea-at">{s.at.toLocaleString("en")} metres</span>
                  <p className="sea-head">{s.head}</p>
                  <p className="body mt-2">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div aria-hidden className="sea-rail">
            <i ref={mark} />
          </div>
        </div>
      </div>
    </section>
  );
}
