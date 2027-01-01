"use client";

import { animate, motion, useMotionValue, useMotionValueEvent } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Words } from "@/components/demo/card-body";
import type { Source, Why } from "@/components/demo/day";
import { Explained, WhyButton } from "@/components/demo/why";

type Props = { active: boolean; calm: boolean; next: string; onTold: (told: boolean) => void; onDone: () => void };

const WHY: Why = {
  label: "Why it’s so small",
  ask: "How can so much sea fit in there?",
  diagram: "water",
  lines: [
    "The sea covers most of the Earth, but it’s only a thin layer on top.",
    "If Earth were the size of a football, the sea would be thinner than a sheet of paper.",
    "This ball holds all of it: the sea, the ice, the rivers, even the water under the ground.",
    "The blue planet is really a ball of rock and metal, barely damp.",
  ],
};

/** All the water there is, as a ball: 1,385 km across, beside an Earth of 12,742 km. */
const TRUE = 1385 / 12742;
const START = 0.62;
const LEAST = 0.04;
const R = 160;
const keep = (n: number) => Math.min(1, Math.max(LEAST, n));

/** What the guess would have held, in words. */
function verdict(guess: number) {
  const times = (guess / TRUE) ** 3;
  if (times < 0.5) return "Yours was even smaller.";
  if (times < 2) return "You were very close.";
  const round = times < 20 ? Math.round(times) : Math.round(times / 10) * 10;
  return `Yours would hold ${round} times as much.`;
}

export const SOURCES: Source[] = [
  { title: "All the water in one ball", by: "US Geological Survey", why: "The picture this comes from", url: "https://www.usgs.gov/media/images/all-earths-water-a-single-sphere" },
  { title: "How much water is there?", by: "US Geological Survey", why: "Where it all is, from sea to sky", url: "https://www.usgs.gov/water-science-school/science/how-much-water-there-earth" },
];

/** How big a ball would all the water on Earth make? Drag to guess, then see. */
export function Ball({ active, calm, next, onTold, onDone }: Props) {
  const [guess, setGuess] = useState<number | null>(null);
  const done = guess !== null;
  const [touched, setTouched] = useState(false);
  const [now, setNow] = useState(START);
  const size = useMotionValue(START);
  const ball = useRef<SVGGElement>(null);
  const grip = useRef<SVGGElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const held = useRef<number | null>(null);

  useMotionValueEvent(size, "change", (s) => {
    ball.current?.setAttribute("transform", `scale(${s})`);
    const at = s * R * Math.SQRT1_2;
    grip.current?.setAttribute("transform", `translate(${at} ${at})`);
  });

  useEffect(() => onTold(done), [done, onTold]);

  useEffect(() => {
    if (done) start.current?.focus({ preventScroll: true });
  }, [done]);

  // a small squeeze, once, to show that it moves
  useEffect(() => {
    if (!active || calm || touched) return;
    const nudge = animate(size, [START, START * 0.82, START], { delay: 1.2, duration: 1.4, ease: "easeInOut" });
    return () => nudge.stop();
  }, [active, calm, touched, size]);

  /** How far from the middle a finger is, where 1 is the edge of the Earth. */
  const reach = (e: React.PointerEvent<SVGSVGElement>) => {
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse());
    return Math.hypot(at.x, at.y) / R;
  };
  const go = (n: number) => {
    size.set(keep(n));
    setNow(keep(n));
  };
  const tell = () => {
    size.stop();
    setTouched(true);
    setGuess(size.get());
    void animate(size, TRUE, calm ? { duration: 0 } : { duration: 1.6, ease: [0.6, 0, 0.1, 1] });
  };

  return (
    <motion.div
      className="fact ball"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: calm ? 0.2 : 0.5 } }}
      exit={{ opacity: 0, transition: { duration: 0.35, delay: calm ? 0 : 0.35 } }}
    >
      <Explained here={active} calm={calm}>
        <svg
          className="globe"
          viewBox="-172 -172 344 344"
          data-done={done || undefined}
          onPointerDown={(e) => {
            if (done || !e.isPrimary) return;
            setTouched(true);
            size.stop();
            e.currentTarget.setPointerCapture(e.pointerId);
            held.current = size.get() - reach(e);
          }}
          onPointerMove={(e) => {
            if (held.current !== null && !done) go(held.current + reach(e));
          }}
          onPointerUp={() => (held.current = null)}
          onPointerCancel={() => (held.current = null)}
        >
          <defs>
            <radialGradient id="ball-water" cx=".36" cy=".3" r=".8">
              <stop offset="0" stopColor="#8cc6e8" />
              <stop offset=".45" stopColor="#2f7fb8" />
              <stop offset="1" stopColor="#0d3a63" />
            </radialGradient>
          </defs>
          <image href="/play/earth.webp" x={-R} y={-R} width={2 * R} height={2 * R} />
          {done && <circle className="ball-guess" r={guess * R} />}
          <g
            role="slider"
            aria-label="How big a ball all the water on Earth would make"
            aria-valuemin={LEAST * 100}
            aria-valuemax={100}
            aria-valuenow={Math.round((done ? TRUE : now) * 100)}
            aria-valuetext={`${Math.round((done ? TRUE : now) * 100)}% as wide as the Earth`}
            aria-disabled={done}
            tabIndex={done ? -1 : 0}
            className="ball-water"
            onKeyDown={(e) => {
              const step = ({ ArrowUp: 0.03, ArrowRight: 0.03, ArrowDown: -0.03, ArrowLeft: -0.03 } as Record<string, number>)[e.key];
              const end = ({ Home: LEAST, End: 1 } as Record<string, number>)[e.key];
              if (done || (!step && end === undefined)) return;
              e.preventDefault();
              e.stopPropagation();
              size.stop();
              setTouched(true);
              go(end ?? size.get() + step);
            }}
          >
            <g ref={ball} transform={`scale(${START})`}>
              <circle r={R} fill="url(#ball-water)" />
            </g>
            <g ref={grip} className="ball-grip" transform={`translate(${START * R * Math.SQRT1_2} ${START * R * Math.SQRT1_2})`}>
              <circle r="13" />
              <path d="M-4.5-1V-4.5H-1M4.5 1V4.5H1M-4.5-4.5l9 9" />
            </g>
          </g>
        </svg>
        <div aria-live="polite">
          {done ? (
            <Words key="done" fresh kind="First, a whoa fact" light="All of it fits in" bold="this drop." detail={`Every drop on Earth would make a ball 1,385 km across. Earth is nine times wider. ${verdict(guess)}`}>
              <div className="actions">
                <button ref={start} className="button solid" onClick={onDone}>
                  {next}
                </button>
                <WhyButton why={WHY} className="button glass" />
              </div>
            </Words>
          ) : (
            <Words key="ask" kind="First, a whoa fact" light="All the water on Earth," bold="in one ball." detail="How big would it be? Drag to guess.">
              <button className="button solid" data-start onClick={tell}>
                That’s my guess
              </button>
            </Words>
          )}
        </div>
        {!done && (
          <button className="skip" onClick={onDone}>
            Skip
          </button>
        )}
      </Explained>
    </motion.div>
  );
}
