"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Words } from "@/components/demo/card-body";
import type { Source, Why } from "@/components/demo/day";
import { Explained, WhyButton } from "@/components/demo/why";

/** Minutes for light to reach Voyager 1, from JPL Horizons. It wavers as the Earth goes round the Sun. */
const LIGHT_MINUTES: [string, number][] = [
  ["2026-12-26", 1443.09], ["2027-01-25", 1443.65], ["2027-02-24", 1442.98], ["2027-03-26", 1441.92], ["2027-04-25", 1441.4],
  ["2027-05-25", 1442.16], ["2027-06-24", 1444.61], ["2027-07-24", 1448.73], ["2027-08-23", 1454.09], ["2027-09-22", 1459.96],
  ["2027-10-22", 1465.47], ["2027-11-21", 1469.81], ["2027-12-21", 1472.43], ["2028-02-19", 1472.77], ["2028-04-19", 1471.03],
  ["2028-06-18", 1473.67], ["2028-08-17", 1482.69], ["2028-10-16", 1494.17], ["2028-12-15", 1501.71], ["2029-02-13", 1502.54],
  ["2029-04-14", 1500.7], ["2029-06-13", 1502.77], ["2029-08-12", 1511.3], ["2029-10-11", 1522.82], ["2029-12-10", 1530.92],
];

/** How long light takes to get there, in ms, for something sent at `at`. */
function lightTime(at: number) {
  const table = LIGHT_MINUTES.map(([day, m]) => [Date.parse(day), m]);
  const i = table.findIndex(([t]) => t > at);
  if (i === 0) return table[0][1] * 60000;
  if (i === -1) return table[table.length - 1][1] * 60000;
  const [[t0, m0], [t1, m1]] = [table[i - 1], table[i]];
  return (m0 + ((m1 - m0) * (at - t0)) / (t1 - t0)) * 60000;
}

/** "tomorrow, 9:44 pm", in the visitor's own time zone and clock. */
function when(at: number, now: number) {
  const day = (t: number) => {
    const d = new Date(t);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
  };
  const date = new Date(at);
  const cycle = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hourCycle;
  const time = date.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hourCycle: cycle?.startsWith("h1") ? "h12" : "h23" });
  const name = day(at) - day(now) === 1 ? "tomorrow" : date.toLocaleDateString("en", { weekday: "long" });
  return `${name}, ${time.toLowerCase().replace(/\s/g, "\u00a0")}`;
}

type Step = "ready" | "sent" | "moon" | "sun" | "neptune" | "far" | "done";

/** When the hello passes each one, in seconds of this animation. The Moon's is the real time. */
const PASS = { moon: 1.3, sun: 3.3, neptune: 5.3, far: 7.2 };
const END = 8.6;
/** Each one flies in as its words appear, and is beside the hello this much later. */
const ARRIVE = 0.3;
/** How far the hello has really gone at those times, in seconds at the speed of light. It dwells after each one, so the count still suits the words. */
const CLOCK: [number, number][] = [
  [0, 0],
  [PASS.moon, 1.3],
  [PASS.moon + 1.2, 6],
  [PASS.sun, 499],
  [PASS.sun + 1.4, 1200],
  [PASS.neptune, 4.1 * 3600],
  [PASS.neptune + 1.2, 6 * 3600],
  [END, 24.05 * 3600],
];

const WORDS: Record<Exclude<Step, "done">, { light: string; bold: string; detail?: string }> = {
  ready: { light: "Say hello to", bold: "Voyager 1.", detail: "It left Earth in 1977. Nothing we’ve made has ever gone further." },
  sent: { light: "There it goes,", bold: "at light speed.", detail: "Nothing can go faster." },
  moon: { light: "Past the Moon,", bold: "1.3 seconds.", detail: "Sped up from here." },
  sun: { light: "As far as the Sun,", bold: "8 minutes.", detail: "150 million kilometres." },
  neptune: { light: "Beyond Neptune,", bold: "4 hours.", detail: "The last planet." },
  far: { light: "And still going,", bold: "24 hours.", detail: "A whole day in the dark." },
};
const JOURNEY: [Step, number][] = [["moon", PASS.moon], ["sun", PASS.sun], ["neptune", PASS.neptune], ["far", PASS.far], ["done", END]];

function clock(p: number) {
  const i = Math.max(1, CLOCK.findIndex(([t]) => t >= p));
  const [[t0, s0], [t1, s1]] = [CLOCK[i - 1], CLOCK[i]];
  const part = Math.min(Math.max((p - t0) / (t1 - t0), 0), 1);
  // the distances grow hundreds of times over, so it counts in multiples
  const s = i === 1 ? s1 * part : s0 * (s1 / s0) ** part;
  if (s < 60) return `${s < 10 ? s.toFixed(1) : Math.round(s)} seconds`;
  if (s < 3600) return `${Math.round(s / 60)} minutes`;
  const hours = Math.round(s / 3600);
  return `${hours} ${hours === 1 ? "hour" : "hours"}`;
}

const WHY: Why = {
  label: "Why it takes so long",
  ask: "Why does a hello take a whole day?",
  diagram: "voyager",
  lines: [
    "Voyager 1 left Earth in 1977, and it’s still flying away. It’s now about 26 billion kilometres (16 billion miles) from us.",
    "Your hello would go at the speed of light. Nothing is faster. It gets as far as the Sun in 8 minutes.",
    "It’s like shouting across a valley, and hearing the echo two days later.",
    "Even light needs a whole day to get there. And another to get back.",
  ],
};

export const SOURCES: Source[] = [
  { title: "One light-day away", by: "NASA", why: "The day Voyager 1 got that far", url: "https://www.nasa.gov/news-release/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth/" },
  { title: "Where is it now?", by: "NASA", why: "Live numbers that keep going up", url: "https://science.nasa.gov/mission/voyager/where-are-voyager-1-and-voyager-2-now/" },
];

type Props = { active: boolean; calm: boolean; next: string; onTold: (told: boolean) => void; onDone: () => void };

/** Opens the day, before its cards: a hello leaves for Voyager 1, at the speed of light. Nothing is really sent. */
export function Hello({ active, calm, next, onTold, onDone }: Props) {
  const [step, setStep] = useState<Step>("ready");
  const [times, setTimes] = useState({ there: "", back: "" });
  const stage = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const p = useMotionValue(0);
  const flying = step !== "ready" && step !== "done";

  useMotionValueEvent(p, "change", (now) => {
    if (time.current) time.current.textContent = clock(now);
    const at = JOURNEY.findLast(([, t]) => now >= t)?.[0];
    if (at) setStep(at);
  });

  const send = () => {
    const now = Date.now();
    const there = now + lightTime(now);
    setTimes({ there: when(there, now), back: when(there + lightTime(there), now) });
    setStep("sent");
    stage.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!flying) return;
    if (!calm) {
      if (!active) return;
      const from = p.get();
      const trip = animate(p, END, { duration: END - from, ease: "linear" });
      return () => trip.stop();
    }
    // no travelling: one still picture after another
    const next = JOURNEY.find(([, t]) => t > p.get());
    const wait = setTimeout(() => next && p.set(next[1]), step === "sent" ? 1300 : 2000);
    return () => clearTimeout(wait);
  }, [flying, calm, active, p, calm ? step : null]); // eslint-disable-line react-hooks/exhaustive-deps -- only the still version goes step by step

  useEffect(() => onTold(step === "done"), [step, onTold]);

  useEffect(() => {
    if (step === "done" && stage.current?.contains(document.activeElement)) start.current?.focus({ preventScroll: true });
  }, [step]);

  const beside = (t: number) => (calm ? t : t + ARRIVE);

  return (
    <motion.div
      ref={stage}
      className="fact hello"
      data-step={step}
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: calm ? 0.2 : 0.5 } }}
      exit={{ opacity: 0, transition: { duration: 0.35, delay: calm ? 0 : 0.35 } }}
    >
      <Explained here={active} calm={calm}>
        <Stars p={p} moving={active && !calm} flying={flying} />
        <Passing p={p} at={0} speed={52} className="hello-earth" src="/play/earth.webp" />
        <Passing p={p} at={beside(PASS.moon)} speed={62} className="hello-moon" src="/play/moon.webp" />
        <Passing p={p} at={beside(PASS.sun)} speed={62} className="hello-sun" />
        <Passing p={p} at={beside(PASS.neptune)} speed={62} className="hello-neptune" src="/space/neptune.webp" />
        <Voyager p={p} />
        <div className="hello-scrim" />
        <div className="hello-pill" aria-hidden>
          <motion.i initial={false} animate={step === "ready" ? { opacity: 0, scale: calm ? 1 : 0.6 } : { opacity: 1, scale: 1 }} transition={calm ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 20 }}>
            hello
          </motion.i>
          <span ref={time} style={{ opacity: flying ? 1 : 0 }}>
            0.0 seconds
          </span>
        </div>
        <div aria-live="polite">
          {step === "done" ? (
            <Words
              key="done"
              fresh
              kind="First, a whoa fact"
              light="It gets there"
              bold={`${times.there}.`}
              detail={`Voyager 1 is so far away that light needs more than a day to get there. Even an instant reply couldn’t reach you before ${times.back}.`}
            >
              <div className="actions">
                <button ref={start} className="button solid" onClick={onDone}>
                  {next}
                </button>
                <WhyButton why={WHY} className="button glass" />
              </div>
              <p className="note">Just imagined. Nothing was really sent.</p>
            </Words>
          ) : (
            <Words key={step} fresh={step !== "ready"} kind="First, a whoa fact" {...WORDS[step]}>
              {step === "ready" && (
                <button className="button solid" data-start onClick={send}>
                  Say hello
                </button>
              )}
            </Words>
          )}
        </div>
        {step !== "done" && (
          <button className="skip" onClick={onDone}>
            Skip
          </button>
        )}
      </Explained>
    </motion.div>
  );
}

/** Something the hello goes past: it comes in from above, and is beside the hello at `at`. */
function Passing({ p, at, speed, className, src }: { p: MotionValue<number>; at: number; speed: number; className: string; src?: string }) {
  const y = useTransform(p, (now) => {
    const t = now - at;
    // the Earth is left behind slowly at first; the rest come in fast, then ease past
    const y = at === 0 ? speed * t * Math.min(1, 0.35 + t * 0.6) : t < 0 ? speed * t - 340 * t * t : speed * t;
    return `${y.toFixed(2)}cqh`;
  });
  const visibility = useTransform(p, (now) => (Math.abs(now - at) < 2 ? "visible" : "hidden"));
  return (
    <motion.div className={`hello-body ${className}`} style={{ y, visibility }} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
      {src && <img src={src} alt="" draggable={false} />}
    </motion.div>
  );
}

/** It waits at the end of the trip, dish towards the Earth. */
function Voyager({ p }: { p: MotionValue<number> }) {
  const part = useTransform(p, [PASS.neptune + 0.9, END], [0, 1]);
  const y = useTransform(part, (t) => `${(-46 * (1 - t) ** 3).toFixed(2)}cqh`);
  return (
    <motion.svg className="hello-voyager" style={{ y, opacity: part }} viewBox="0 0 200 120" fill="none" stroke="#f6f1ea" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {/* the long arm, and the two shorter ones */}
      <path d="M88 52 8 20M88 58 14 29" opacity="0.55" />
      <path d="m24 26.5 6 9m10-3 6 9m10-3 6 9m10-3 6 9" opacity="0.4" />
      <path d="m112 52 58-20m-58 26 60-18" opacity="0.7" />
      <path d="m170 28 10-3 4 13-10 4z" fill="#f6f1ea" fillOpacity="0.16" />
      <path d="m116 44 34-34" opacity="0.45" />
      {/* the body */}
      <path d="M86 46h28l4 6-4 8H86l-4-8z" fill="#030303" />
      <path d="M93 46v14m7-14v14m7-14v14" opacity="0.5" />
      {/* the dish */}
      <path d="M64 66c8 17 64 17 72 0" fill="#f6f1ea" fillOpacity="0.92" transform="matrix(1 0 0 -1 0 146)" />
      <ellipse cx="100" cy="80" rx="36" ry="6.5" fill="#171412" />
      <path d="m82 82 18 18 18-18m-18 18v5" opacity="0.8" />
    </motion.svg>
  );
}

/** The same scatter every time. */
const scatter = (n: number) => {
  const r = Math.sin(n * 91.7) * 43758.5453;
  return r - Math.floor(r);
};
const STARS = Array.from({ length: 150 }, (_, i) => ({ x: scatter(i), y: scatter(i + 300), near: 0.15 + scatter(i + 600) ** 3 * 0.85 }));

/** Drifting while it waits, streaking while the hello is on its way. */
function Stars({ p, moving, flying }: { p: MotionValue<number>; moving: boolean; flying: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({ gone: 0, speed: 0.012, flying });
  useEffect(() => {
    state.current.flying = flying;
  }, [flying]);

  useEffect(() => {
    const el = canvas.current!;
    const pen = el.getContext("2d")!;
    const scale = Math.min(devicePixelRatio, 2);
    let frame = 0;
    let last = 0;
    const draw = () => {
      const { width: w, height: h } = el;
      const { gone, speed } = state.current;
      pen.clearRect(0, 0, w, h);
      pen.strokeStyle = "#f6f1ea";
      pen.lineCap = "round";
      for (const s of STARS) {
        const long = speed * s.near * h * 0.11;
        const y = ((s.y + gone * s.near) % 1) * (h + long * 2) - long;
        pen.globalAlpha = 0.25 + s.near * 0.65;
        pen.lineWidth = (0.7 + s.near * 1.3) * scale;
        pen.beginPath();
        pen.moveTo(s.x * w, y);
        pen.lineTo(s.x * w, y - Math.max(long, 0.1));
        pen.stroke();
      }
    };
    const size = () => {
      el.width = Math.round(el.offsetWidth * scale);
      el.height = Math.round(el.offsetHeight * scale);
      draw();
    };
    const run = (now: number) => {
      frame = requestAnimationFrame(run);
      const passed = Math.min((now - (last || now)) / 1000, 0.05);
      last = now;
      const s = state.current;
      // faster and faster, then slowing as it arrives
      const going = p.get();
      const wanted = !s.flying ? 0.012 : going < PASS.moon ? 0.9 : going < PASS.far ? 1.9 : 0.35;
      s.speed += (wanted - s.speed) * Math.min(passed * 2.4, 1);
      s.gone += s.speed * passed;
      draw();
    };
    const sizes = new ResizeObserver(size);
    sizes.observe(el);
    if (moving) frame = requestAnimationFrame(run);
    return () => {
      sizes.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [moving, p]);

  return <canvas ref={canvas} className="hello-stars" aria-hidden />;
}
