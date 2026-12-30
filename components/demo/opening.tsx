"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** How tall each letter stands before it settles, as multiples of its real height. */
const TOWERS = [2.3, 4.1, 5.6, 2.9, 7.2, 4.7, 3.2, 5.2, 2.6, 3.8];

const RISE = 0.95;
const SETTLE = 0.8;

export function Opening({ theme, line, calm, onDone }: { theme: string; line: string; calm: boolean; onDone: () => void }) {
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
  }, [calm]);

  return (
    <motion.div className="opening" exit={{ opacity: 0, transition: { duration: 0.35, delay: calm ? 0 : 0.35 } }}>
      <button className="cover" onClick={onDone} aria-label={`Today: ${theme}. ${line} Skip to the first card`} />
      {ready && (
        <div className="opening-words" aria-hidden style={{ "--letters": letters.length } as React.CSSProperties}>
          <p className="opening-theme">
            {letters.map((letter, i) => (
              <Letter key={i} letter={letter} i={i} middle={(letters.length - 1) / 2} settled={settled} calm={calm} />
            ))}
          </p>
          <span className="opening-fade" />
          <motion.p className="opening-today" initial={{ opacity: 0 }} animate={settled ? { opacity: 1 } : undefined} transition={{ duration: 0.6, delay: calm ? 0 : 0.35 }}>
            Today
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
