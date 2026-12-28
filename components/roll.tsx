"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PlayToggle, usePlayback } from "@/components/playback";
import { FAME } from "@/lib/fame";
import { useDue } from "@/lib/use-due";

const HOLD = 2100;
/** Frames kept either side of the middle one. The rest are round the back of the roll. */
const SIDE = 5;

/** A turning roll of film that winds on one portrait frame at a time. */
export function Roll() {
  const ref = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  const { wants, playing, toggle } = usePlayback(ref);
  const due = useDue(ref);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setAt((n) => n + 1), HOLD);
    return () => clearInterval(t);
  }, [playing]);

  return (
    <section ref={ref} className="roll" data-quiet>
      <h2 className="wrap display-lg text-center text-balance">
        <span className="font-light">Each day, the best photos enter</span> the roll of fame.
      </h2>
      <div aria-hidden className="roll-view">
        <div className="roll-film" style={{ "--at": at } as React.CSSProperties}>
          {Array.from({ length: SIDE * 2 + 1 }, (_, i) => at - SIDE + i).map((n) => {
            const i = ((n % FAME.length) + FAME.length) % FAME.length;
            return (
              <div key={n} className="roll-frame" data-on={n === at || undefined} style={{ "--n": n } as React.CSSProperties}>
                <div>
                  {due && <Image src={`/photos/${FAME[i].src}.webp`} alt="" fill sizes="420px" loading="eager" fetchPriority="low" style={{ objectPosition: FAME[i].at }} />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <PlayToggle wants={wants} name="the roll" onToggle={toggle} />
    </section>
  );
}
