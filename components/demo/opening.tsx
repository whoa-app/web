"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Day } from "@/components/demo/day";

/** How tall each letter stands before it settles, as multiples of its real height. */
const TOWERS = [2.3, 4.1, 5.6, 2.9, 7.2, 4.7, 3.2, 5.2, 2.6, 3.8];

/** Where each letter floats in from: across and down, as parts of its own height, and its lean. */
const DRIFTS = [[-1.4, -3.2, -70], [0.9, 2.6, 48], [-0.5, -4.4, 84], [1.6, 1.9, -56], [0.8, -2.7, 62], [-1.2, 3.1, -44], [0.4, -3.8, 72]];

/** The largest size that fits every letter across, as a part of the width. */
function sizeOf(letters: string[], el: HTMLElement) {
  const pen = document.createElement("canvas").getContext("2d")!;
  pen.font = `700 100px ${getComputedStyle(el).fontFamily}`;
  const wide = letters.reduce((sum, l) => sum + pen.measureText(l).width / 100, 0);
  return Math.min(1.58 / letters.length, 0.97 / wide);
}

const RISE = 0.95;
const SETTLE = 0.8;

export function Opening({ day, label, calm, onDone }: { day: Day; label: string; calm: boolean; onDone: () => void }) {
  const { theme, line } = day;
  const drift = day.letters === "drift";
  const cover = useRef<HTMLButtonElement>(null);
  const [size, setSize] = useState(0);
  const letters = [...theme.toUpperCase()];
  const [settled, setSettled] = useState(calm);
  const [ready, setReady] = useState(false);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    let on = true;
    const waits: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, run: () => void) => waits.push(setTimeout(run, ms));
    // the letters have to stand up in the right typeface
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(() => {
      if (!on) return;
      setSize(sizeOf([...theme.toUpperCase()], cover.current!));
      setReady(true);
      if (calm) {
        later(1900, () => done.current());
        return;
      }
      later(1650, () => setSettled(true));
      later(3350, () => done.current());
    });
    return () => {
      on = false;
      waits.forEach(clearTimeout);
    };
  }, [calm, theme]);

  return (
    <motion.div className="opening" exit={{ opacity: 0, transition: { duration: 0.35, delay: calm ? 0 : 0.35 } }}>
      <button ref={cover} className="cover" onClick={onDone} aria-label={`${label}: ${theme}. ${line} Skip ahead`} />
      {ready && (
        <div className="opening-words" aria-hidden style={{ "--size": size } as React.CSSProperties}>
          <p className="opening-theme">
            {letters.map((letter, i) =>
              drift ? (
                <Floating key={i} letter={letter} i={i} settled={settled} calm={calm} />
              ) : (
                <Letter key={i} letter={letter} i={i} middle={(letters.length - 1) / 2} settled={settled} calm={calm} />
              ),
            )}
          </p>
          {!drift && <span className="opening-fade" />}
          <motion.p className="opening-today" initial={{ opacity: 0 }} animate={settled ? { opacity: 1 } : undefined} transition={{ duration: 0.6, delay: calm ? 0 : 0.35 }}>
            {label}
          </motion.p>
          <motion.p
            className="opening-line"
            initial={{ opacity: 0, y: calm ? 0 : 10 }}
            animate={settled ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.6, delay: calm ? 0 : 0.45, ease: [0.22, 1, 0.3, 1] }}
          >
            {line}
          </motion.p>
        </div>
      )}
    </motion.div>
  );
}

function Letter({ letter, i, middle, settled, calm }: { letter: string; i: number; middle: number; settled: boolean; calm: boolean }) {
  const scaleY = useMotionValue(calm ? 1 : 0);
  const mirror = useTransform(scaleY, (s) => -s);
  const water = useTransform(scaleY, [1, 2.2], [0, 1]);

  useEffect(() => {
    if (calm) return;
    const run = settled
      ? animate(scaleY, 1, { duration: SETTLE, delay: i * 0.035, ease: [0.7, 0, 0.15, 1] })
      : animate(scaleY, TOWERS[i % TOWERS.length], { duration: RISE, delay: 0.1 + Math.abs(i - middle) * 0.07, ease: [0.16, 1, 0.3, 1] });
    return () => run.stop();
  }, [calm, i, middle, scaleY, settled]);

  return (
    <span className="tower">
      <motion.span className="stand" style={{ scaleY }}>
        {letter}
      </motion.span>
      {!calm && (
        <motion.span className="stand water" style={{ scaleY: mirror, opacity: water }}>
          {letter}
        </motion.span>
      )}
    </span>
  );
}

/** Nothing holds it down, then everything falls into line. */
function Floating({ letter, i, settled, calm }: { letter: string; i: number; settled: boolean; calm: boolean }) {
  const [x, y, lean] = DRIFTS[i % DRIFTS.length];
  const away = { x: `${x}em`, y: `${y}em`, rotate: lean };
  const near = { x: `${x * 0.55}em`, y: `${y * 0.55}em`, rotate: lean * 0.45 };
  const home = { x: "0em", y: "0em", rotate: 0, opacity: 1 };
  return (
    <motion.span
      className="stand"
      style={{ transformOrigin: "50% 50%" }}
      initial={calm ? home : { ...away, opacity: 0 }}
      animate={settled ? home : { ...near, opacity: 1 }}
      transition={
        settled
          ? { duration: calm ? 0 : 1.15, delay: calm ? 0 : i * 0.04, ease: [0.6, 0, 0.1, 1] }
          : { duration: 1.8, ease: "linear", opacity: { duration: 0.6, delay: i * 0.08 } }
      }
    >
      {letter}
    </motion.span>
  );
}
