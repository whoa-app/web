"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Source } from "@/components/demo/day";
import { Words } from "@/components/demo/card-body";

type Step = "setting" | "down" | "back" | "twice";

const WORDS: Record<Step, { light: string; bold: string; detail?: string }> = {
  setting: { light: "In Dubai,", bold: "the sun sets." },
  down: { light: "Now take", bold: "the lift up." },
  back: { light: "And it’s", bold: "back." },
  twice: {
    light: "Here, the sun",
    bold: "sets twice.",
    detail: "The Burj Khalifa is so tall you can watch the sunset from the ground, ride up, and watch it again.",
  },
};

/** How much of the tower the lift travels, from the ground to just under the tip. */
const TRAVEL = 0.8;

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);

export const SOURCES: Source[] = [
  { title: "Can you watch the sunset twice?", by: "India Today", why: "How the trick works at the Burj Khalifa", url: "https://www.indiatoday.in/information/story/burj-khalifa-sunset-why-sun-sets-later-on-upper-floors-2931761-2026-06-22" },
  { title: "Sunset comes later upstairs", by: "RNZ", why: "Why people high up waited longer to eat in Ramadan", url: "https://www.rnz.co.nz/news/world/81937/height-calculations-included-in-ramadan-rules" },
];

/** Opens the day, before its cards: the sun goes down, and the lift brings it back. */
export function Fact({ calm, next, onTold, onDone }: { calm: boolean; next: string; onTold: (told: boolean) => void; onDone: () => void }) {
  const [step, setStep] = useState<Step>("setting");
  const [held, setHeld] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const tower = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; y: number; from: number; moved: boolean; lift: boolean } | null>(null);

  /** The sun's own way down, and how far up the lift is. Above 0 the sun is in sight. */
  const time = useMotionValue(1);
  const lift = useMotionValue(0);
  const height = useTransform(() => time.get() + lift.get() * 1.7);
  const sunY = useTransform(height, (h) => `${-4 - 14 * h}cqh`);
  const light = useTransform(height, (h) => 0.2 + 0.8 * clamp((h + 1) / 1.5));
  const dark = useTransform(height, (h) => 1 - clamp((h + 1) / 1.2));
  const liftY = useTransform(lift, (l) => `calc(${-l * TRAVEL} * var(--tower))`);
  const [floor, setFloor] = useState(0);
  /** Where the lift is heading, so quick key presses add up while it is still moving. */
  const heading = useRef(0);
  useMotionValueEvent(lift, "change", (l) => setFloor(Math.round(l * 100)));

  useEffect(() => {
    let on = true;
    const down = animate(time, -1, calm ? { delay: 1, duration: 0 } : { delay: 0.5, duration: 2.8, ease: [0.45, 0, 0.6, 1] });
    down.then(() => on && setStep("down"));
    return () => {
      on = false;
      down.stop();
    };
  }, [calm, time]);

  // it stays a moment, then goes down again by itself
  useEffect(() => {
    if (step !== "back") return;
    let on = true;
    const again = animate(time, -2.8, calm ? { delay: 1.8, duration: 0 } : { delay: 1.3, duration: 3, ease: [0.45, 0, 0.6, 1] });
    again.then(() => on && setStep("twice"));
    return () => {
      on = false;
      again.stop();
    };
  }, [step, calm, time]);

  useEffect(() => {
    if (step === "twice" && stage.current?.contains(document.activeElement)) start.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => onTold(step === "twice"), [step, onTold]);

  const rise = useCallback(
    (to: number) => {
      const top = clamp(to) > 0.9;
      heading.current = clamp(to);
      if (top) {
        drag.current = null;
        setHeld(false);
        setStep("back");
      }
      animate(lift, top ? 1 : clamp(to), calm ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 26 });
    },
    [calm, lift],
  );

  const ride = () => {
    setHeld(true);
    animate(lift, 0.92, { duration: calm ? 0 : 1.5, ease: [0.4, 0, 0.3, 1] }).then(() => rise(1));
  };

  const down = (e: PointerEvent) => {
    if (step !== "down" || held || !e.isPrimary || e.button !== 0) return;
    const onLift = !!(e.target as Element).closest(".fact-lift");
    if ((e.target as Element).closest("button")) return;
    lift.stop();
    heading.current = lift.get();
    drag.current = { id: e.pointerId, y: e.clientY, from: lift.get(), moved: false, lift: onLift };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved) {
      if (Math.abs(e.clientY - d.y) < 5) return;
      d.moved = true;
      stage.current?.setPointerCapture(e.pointerId);
    }
    const to = clamp(d.from + (d.y - e.clientY) / (tower.current!.offsetHeight * TRAVEL));
    if (to > 0.96) rise(1);
    else {
      heading.current = to;
      lift.set(to);
    }
  };
  const up = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) {
      if (d.lift && e.type === "pointerup") ride();
    } else if (lift.get() > 0.8) rise(1);
  };

  const key = (e: KeyboardEvent) => {
    if (step !== "down" || held) return;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") rise(heading.current + 0.2);
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") rise(heading.current - 0.2);
    else if (e.key === "End" || e.key === "Enter" || e.key === " ") ride();
    else return;
    e.preventDefault();
  };

  return (
    <motion.div
      ref={stage}
      className="fact lift"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: calm ? 0.2 : 0.5 } }}
      exit={{ opacity: 0, transition: { duration: 0.35, delay: calm ? 0 : 0.35 } }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <motion.div className="fact-sky" style={{ opacity: light }} />
      <motion.div className="fact-sun" style={{ y: sunY }} />
      <Town dark={dark} />
      <div ref={tower} className="fact-tower">
        <Tower light={light} dark={dark} />
        <motion.div
          className="fact-lift"
          data-call={(step === "down" && floor < 4 && !held) || undefined}
          style={{ y: liftY }}
          data-start
          role="slider"
          tabIndex={0}
          aria-label="Lift. Take it to the top"
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={floor}
          aria-valuetext={floor > 95 ? "At the top" : floor < 5 ? "On the ground" : `${floor}% of the way up`}
          aria-disabled={step !== "down"}
          onKeyDown={key}
        >
          <motion.i animate={{ scale: step === "setting" ? 0 : 1 }} initial={false} transition={{ duration: calm ? 0 : 0.35 }}>
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m3.5 9.75 4.5-4.5 4.5 4.5" />
            </svg>
          </motion.i>
        </motion.div>
      </div>
      <div className="fact-land" />
      <div aria-live="polite">
        <Words key={step} fresh kind="First, a whoa fact" {...WORDS[step]}>
          {step === "twice" && (
            <button ref={start} className="button glass" onClick={onDone}>
              {next}
            </button>
          )}
        </Words>
      </div>
      {step !== "twice" && (
        <button className="skip" onClick={onDone}>
          Skip
        </button>
      )}
    </motion.div>
  );
}

/** The tower's half widths and where each one begins, stepping in turn as the real one does. */
const LEFT = [[62, 1.6], [92, 4], [130, 7], [172, 10], [216, 14], [262, 18], [310, 23], [354, 29], [400, 29]];
const RIGHT = [[62, 1.6], [76, 3.5], [112, 6], [152, 9], [194, 12], [240, 16], [288, 21], [334, 26], [400, 26]];
const steps = (side: number[][], way: 1 | -1) =>
  side.slice(0, -1).flatMap(([y, w], i) => [`${50 + way * w},${y}`, `${50 + way * w},${side[i + 1][0]}`]);
const OUTLINE = ["50.5,0", ...steps(RIGHT, 1), ...steps(LEFT, -1).reverse(), "49.5,0"].join(" ");

type Glow = ReturnType<typeof useTransform<number, number>>;

function Tower({ light, dark }: { light: Glow; dark: Glow }) {
  return (
    <svg viewBox="0 0 100 400" aria-hidden>
      <defs>
        <linearGradient id="tower-rim" x1="0" x2="1">
          <stop offset="0.2" stopColor="#ff9a63" />
          <stop offset="0.42" stopColor="#ff9a63" stopOpacity="0.16" />
          <stop offset="0.6" stopColor="#ff9a63" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={OUTLINE} fill="#0d0706" />
      <motion.polygon points={OUTLINE} fill="url(#tower-rim)" style={{ opacity: light }} />
      <motion.g style={{ opacity: dark }} fill="#ffd9ad">
        {WINDOWS.map(([x, y, o]) => (
          <rect key={`${x} ${y}`} x={x} y={y} width="1.3" height="2.2" opacity={o} />
        ))}
      </motion.g>
      <line x1="50" x2="50" y1="104" y2="396" stroke="#f6f1ea" strokeOpacity="0.3" strokeWidth="0.8" />
    </svg>
  );
}

/** The same scatter every time. */
const scatter = (n: number) => {
  const r = Math.sin(n * 127.1) * 43758.5453;
  return r - Math.floor(r);
};

const WINDOWS = Array.from({ length: 150 }, (_, i) => {
  const y = 110 + scatter(i) * 284;
  const width = (LEFT.findLast(([from]) => from <= y)?.[1] ?? 2) * 0.82;
  return [+(50 + (scatter(i + 500) * 2 - 1) * width).toFixed(1), +y.toFixed(1), +(0.25 + scatter(i + 900) * 0.6).toFixed(2)];
});

const BLOCKS = Array.from({ length: 34 }, (_, i) => ({ x: i * 12, h: 6 + scatter(i + 40) ** 2 * 30, w: 9 + scatter(i + 80) * 7 }));

function Town({ dark }: { dark: Glow }) {
  return (
    <svg className="fact-town" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden>
      {BLOCKS.map((b) => (
        <rect key={b.x} x={b.x} y={40 - b.h} width={b.w} height={b.h} fill="#0d0706" />
      ))}
      <motion.g style={{ opacity: dark }} fill="#ffd9ad">
        {BLOCKS.flatMap((b, i) =>
          [0, 1, 2].map((n) => (
            <rect key={`${i} ${n}`} x={b.x + 1.5 + scatter(i * 3 + n) * (b.w - 4)} y={40 - b.h * (0.25 + 0.27 * n)} width="1.2" height="1.6" opacity="0.6" />
          )),
        )}
      </motion.g>
    </svg>
  );
}
