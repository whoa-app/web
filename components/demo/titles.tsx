"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { Day } from "@/components/demo/day";

/** `t` is seconds since the title began and stops by itself. `settled` turns true as the day's line arrives. */
type Title = { letters: string[]; t: MotionValue<number>; settled: boolean };

/** 0 until `from`, 1 after `to`, with no corner at either end. */
function ease(t: number, from: number, to: number) {
  const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return x * x * x * (x * (6 * x - 15) + 10);
}

/* ---- rise: towers on a skyline, over water ---- */

/** How tall each letter stands before it settles, as multiples of its real height. */
const TOWERS = [2.3, 4.1, 5.6, 2.9, 7.2, 4.7, 3.2, 5.2, 2.6, 3.8];

function Rise({ letters, settled }: Title) {
  return (
    <>
      {letters.map((letter, i) => (
        <Tower key={i} letter={letter} i={i} middle={(letters.length - 1) / 2} settled={settled} />
      ))}
      <span className="opening-fade" />
    </>
  );
}

function Tower({ letter, i, middle, settled }: { letter: string; i: number; middle: number; settled: boolean }) {
  const scaleY = useMotionValue(0);
  const mirror = useTransform(scaleY, (s) => -s);
  const water = useTransform(scaleY, [1, 2.2], [0, 1]);

  useEffect(() => {
    const run = settled
      ? animate(scaleY, 1, { duration: 0.8, delay: i * 0.035, ease: [0.7, 0, 0.15, 1] })
      : animate(scaleY, TOWERS[i % TOWERS.length], { duration: 0.95, delay: 0.1 + Math.abs(i - middle) * 0.07, ease: [0.16, 1, 0.3, 1] });
    return () => run.stop();
  }, [i, middle, scaleY, settled]);

  return (
    <span className="tower">
      <motion.span className="stand" style={{ scaleY }}>
        {letter}
      </motion.span>
      <motion.span className="stand water" style={{ scaleY: mirror, opacity: water }}>
        {letter}
      </motion.span>
    </span>
  );
}

/* ---- float: nothing weighs anything ---- */

/** Where each letter hangs: up (-1, just under the X) or down (1, the foot of the screen), across in its own heights, its lean, its turn in degrees a second, and how near it is. */
const HANGS = [
  [-0.3, 0.16, -24, 13, 0.82],
  [0.42, 0.1, 15, -17, 1.12],
  [-0.72, -0.08, 32, -11, 0.7],
  [0.16, 0.12, -34, 15, 1.2],
  [-0.46, -0.18, 20, 12, 0.92],
  [0.62, -0.1, -14, -14, 0.78],
  [-0.1, 0.1, 26, -16, 1.06],
];

function Float({ letters, t }: Title) {
  const word = useRef<HTMLSpanElement>(null);
  const room = useRef({ up: 0, down: 0, size: 1 });
  useLayoutEffect(() => {
    const el = word.current!;
    const top = el.closest<HTMLElement>(".opening-words")!.offsetTop;
    const below = el.closest<HTMLElement>(".opening")!.clientHeight - top - el.offsetHeight;
    const up = Math.max(0, top - 72);
    const down = Math.max(0, below - el.offsetHeight * 0.35);
    // on a short screen they hang smaller, so there is still space between them
    const size = Math.min(1, Math.max(0.5, (up + down) / (el.offsetHeight * 3)));
    const spare = (el.offsetHeight * (1 - size)) / 2;
    room.current = { up: up + spare, down: down + spare, size };
  }, []);
  return letters.map((letter, i) => <Weightless key={i} at={i ? undefined : word} letter={letter} i={i} t={t} room={room} />);
}

function Weightless({ letter, i, t, room, at }: { letter: string; i: number; t: MotionValue<number>; room: React.RefObject<{ up: number; down: number; size: number }>; at?: React.Ref<HTMLSpanElement> }) {
  const [rise, across, lean, turn, near] = HANGS[i % HANGS.length];
  // the low ones go first, to be out of the way of the day's line
  const from = (rise > 0 ? 0.5 : 0.95) + i * 0.05;
  const away = useTransform(t, (s) => 1 - ease(s, from, from + 1.5));
  const opacity = useTransform(t, (s) => ease(s, i * 0.06, 0.55 + i * 0.06));
  const transform = useTransform(() => {
    const s = t.get();
    const left = away.get();
    const bob = Math.sin(s * 1.5 + i * 2.1) * 0.05;
    const y = (rise < 0 ? room.current.up : room.current.down) * (rise + bob) * left;
    return `translate(${across * left}em, ${y}px) rotate(${(lean + turn * s) * left}deg) scale(${1 + (near * room.current.size - 1) * left})`;
  });
  return (
    <motion.span ref={at} className="stand floating" style={{ transform, opacity }}>
      {letter}
    </motion.span>
  );
}

/* ---- tilt: the letters never lean, the stripes only make it look that way ---- */

function Tilt({ letters, t }: Title) {
  const opacity = useTransform(t, (s) => ease(s, 0, 0.5));
  const stripes = useTransform(t, (s) => 1 - ease(s, 1.45, 2.25));
  return letters.map((letter, i) => (
    <motion.span key={i} className="stand tilt" style={{ opacity }}>
      {letter}
      <motion.i style={{ opacity: stripes }} />
    </motion.span>
  ));
}

/* ---- swell: seen through the sea, until it goes still ---- */

function Swell({ letters, t }: Title) {
  const word = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef<(s: number) => void>(undefined);
  // the real letters fade in over the still water, which then goes
  const still = useTransform(t, (s) => ease(s, STILL, STILL + 0.2));
  const moving = useTransform(still, (s): number => (s < 1 ? 1 : 0));

  useLayoutEffect(() => {
    const to = canvas.current!;
    const spans = [...word.current!.children] as HTMLElement[];
    const style = getComputedStyle(word.current!);
    const em = parseFloat(style.fontSize);
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const edge = em * 0.5;
    const from = document.createElement("canvas");
    from.width = to.width = Math.round((word.current!.offsetWidth + edge * 2) * dpr);
    from.height = to.height = Math.round((em * 0.67 + edge * 2) * dpr);
    const pen = from.getContext("2d")!;
    pen.scale(dpr, dpr);
    pen.font = `700 ${em}px ${style.fontFamily}`;
    pen.fillStyle = style.color;
    // an empty inline block sits on the baseline
    const foot = document.createElement("span");
    foot.style.display = "inline-block";
    spans[0].append(foot);
    // text stands on whole pixels, so the canvas must too
    const snap = (n: number) => Math.round(n * dpr) / dpr;
    to.style.width = `${to.width / dpr}px`;
    to.style.height = `${to.height / dpr}px`;
    const loose = to.getBoundingClientRect();
    to.style.translate = `${snap(loose.left) - loose.left}px ${snap(loose.top) - loose.top}px`;
    const box = to.getBoundingClientRect();
    const baseline = snap(foot.getBoundingClientRect().bottom) - box.top;
    foot.remove();
    for (const span of spans) pen.fillText(span.textContent!, span.getBoundingClientRect().left - box.left, baseline);
    const water = to.getContext("2d")!;
    const { width, height } = to;
    draw.current = (s) => {
      const force = 1 - ease(s, 0.7, STILL);
      const deep = (1 - ease(s, 0.1, 2.1)) * em * 0.42 * dpr;
      const light = ease(s, 0, 0.6) * (0.4 + 0.6 * ease(s, 0.7, 2.2));
      water.clearRect(0, 0, width, height);
      for (let y = 0; y < height; y++) {
        const v = y / (em * dpr);
        const across = Math.sin(v * 5.2 - s * 3.1) * 0.1 + Math.sin(v * 11.5 + s * 4.3) * 0.032;
        const up = Math.sin(v * 6.4 - s * 2.6) * 0.045;
        const row = y - deep + up * force * em * dpr;
        if (row < 0 || row >= height - 1) continue;
        water.globalAlpha = light;
        water.drawImage(from, 0, row, width, 1, across * force * em * dpr, y, width, 1);
      }
    };
    draw.current(t.get());
  }, [letters, t]);

  useMotionValueEvent(t, "change", (s) => s < STILL && draw.current?.(s));

  return (
    <span ref={word} className="swell">
      {letters.map((letter, i) => (
        <motion.span key={i} className="stand" style={{ opacity: still }}>
          {letter}
        </motion.span>
      ))}
      <motion.canvas ref={canvas} style={{ opacity: moving }} />
    </span>
  );
}

const STILL = 2.55;

/* ---- pluck: the whole word is one string, pulled and let go ---- */

/** When the string is let go. */
const LET_GO = 0.95;
/** Where along the string it's held, from 0 to 1. */
const HELD = 0.36;

/** How far the string is from rest at x, from 0 to 1 along it. Positive is down. */
function bend(x: number, s: number) {
  if (s < LET_GO) {
    const pull = ease(s, 0.25, LET_GO - 0.05);
    return pull * (x < HELD ? x / HELD : (1 - x) / (1 - HELD));
  }
  // a plucked string is many simple waves at once, and the quick ones die first
  const after = s - LET_GO;
  const fade = 1 - ease(s, 1.9, 2.6);
  let sum = 0;
  for (let n = 1; n <= 5; n++) {
    const size = (2 * Math.sin(n * Math.PI * HELD)) / (n * n * Math.PI * Math.PI * HELD * (1 - HELD));
    sum += size * Math.sin(n * Math.PI * x) * Math.cos(2 * Math.PI * 3.1 * n * after) * Math.exp(-after * (1.5 + n * n * 0.55));
  }
  return sum * fade;
}

function Pluck({ letters, t }: Title) {
  const word = useRef<HTMLSpanElement>(null);
  const line = useRef<SVGPathElement>(null);
  const opacity = useTransform(t, (s) => ease(s, 0, 0.45));
  const string = useTransform(t, (s) => 0.55 * ease(s, 0, 0.45) * (1 - ease(s, 1.7, 2.4)));
  const draw = useRef<(s: number) => void>(undefined);

  useLayoutEffect(() => {
    const el = word.current!;
    const path = line.current!;
    const spans = [...el.querySelectorAll<HTMLElement>(".stand")];
    const { offsetWidth: width, offsetHeight: height } = el;
    const middles = spans.map((span) => (span.offsetLeft - spans[0].offsetLeft + span.offsetWidth / 2) / width);
    const below = el.closest<HTMLElement>(".opening")!.clientHeight - el.closest<HTMLElement>(".opening-words")!.offsetTop - height;
    const far = Math.min(height * 1.5, below - height * 0.4);
    draw.current = (s) => {
      spans.forEach((span, i) => {
        const x = middles[i];
        const slope = ((bend(x + 0.02, s) - bend(x - 0.02, s)) * far) / (0.04 * width);
        span.style.transform = `translateY(${bend(x, s) * far}px) rotate(${Math.atan(slope) * 0.8}rad)`;
      });
      let d = "";
      for (let k = 0; k <= 48; k++) d += `${k ? "L" : "M"}${(k / 48) * width} ${height / 2 + bend(k / 48, s) * far}`;
      path.setAttribute("d", d);
    };
    draw.current(t.get());
    return () => {
      draw.current = undefined;
    };
  }, [letters, t]);

  useMotionValueEvent(t, "change", (s) => draw.current?.(s));

  return (
    <span ref={word} className="pluck">
      <motion.svg style={{ opacity: string }}>
        <path ref={line} />
      </motion.svg>
      {letters.map((letter, i) => (
        <motion.span key={i} className="stand floating" style={{ opacity }}>
          {letter}
        </motion.span>
      ))}
    </span>
  );
}

/** One per theme, and each comes from its theme. A new day brings its own. */
export const TITLES: Record<Day["letters"], (title: Title) => React.ReactNode> = {
  rise: Rise,
  float: Float,
  tilt: Tilt,
  swell: Swell,
  pluck: Pluck,
};
