"use client";

import { animate, motion, useMotionValue } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Day } from "@/components/demo/day";
import { TITLES } from "@/components/demo/titles";

/** The largest size that fits every letter across, as a part of the width. */
function sizeOf(letters: string[], el: HTMLElement) {
  const pen = document.createElement("canvas").getContext("2d")!;
  pen.font = `700 100px ${getComputedStyle(el).fontFamily}`;
  const wide = letters.reduce((sum, l) => sum + pen.measureText(l).width / 100, 0);
  return Math.min(1.58 / letters.length, 0.97 / wide);
}

/** Seconds until the title is at rest. */
const REST = 3;

export function Opening({ day, label, calm, onDone }: { day: Day; label: string; calm: boolean; onDone: () => void }) {
  const { theme, line } = day;
  const Title = TITLES[day.letters];
  const t = useMotionValue(0);
  const cover = useRef<HTMLButtonElement>(null);
  const [size, setSize] = useState(0);
  const letters = useMemo(() => [...theme.toUpperCase()], [theme]);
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

  useEffect(() => {
    if (!ready || calm) return;
    const run = animate(t, REST, { duration: REST, ease: "linear" });
    return () => run.stop();
  }, [ready, calm, t]);

  return (
    <motion.div className="opening" exit={{ opacity: 0, transition: { duration: 0.35, delay: calm ? 0 : 0.35 } }}>
      <button ref={cover} className="cover" onClick={onDone} aria-label={`${label}: ${theme}. ${line} Skip ahead`} />
      {ready && (
        <div className="opening-words" aria-hidden style={{ "--size": size } as React.CSSProperties}>
          <p className="opening-theme">
            {calm ? (
              letters.map((letter, i) => (
                <span key={i} className="stand">
                  {letter}
                </span>
              ))
            ) : (
              <Title letters={letters} t={t} settled={settled} />
            )}
          </p>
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
