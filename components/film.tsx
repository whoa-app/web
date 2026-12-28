"use client";

import Image from "next/image";
import { useRef } from "react";
import { useInView } from "motion/react";
import { PlayToggle, usePlayback } from "@/components/playback";
import { FAME } from "@/lib/fame";
import { useDue } from "@/lib/use-due";

/** Seconds each photo holds in the film. */
const CUT = 0.6;

/** The frames off the roll slide into a phone, which plays them as one film. */
export function Film() {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const { wants, playing, toggle } = usePlayback(ref);
  const due = useDue(ref);
  // once the photos show, they all go in on their own, wherever the scrolling stops
  const seen = useInView(stage, { once: true, margin: "0px 0px -10% 0px" });

  return (
    <section ref={ref} className="film" data-quiet data-playing={playing || undefined}>
      <h2 className="wrap display-lg text-center text-balance">
        <span className="font-light">Each night, they become</span> one film.
      </h2>
      <div
        ref={stage}
        aria-hidden
        className="film-stage"
        data-in={seen || undefined}
        style={{ "--cut": `${CUT}s`, "--all": `${CUT * FAME.length}s` } as React.CSSProperties}
      >
        {FAME.map(({ src, at }, i) => (
          <div key={src} className={`film-card film-card-${i}`}>
            {due && <Image src={`/photos/${src}.webp`} alt="" fill sizes="200px" loading="eager" fetchPriority="low" style={{ objectPosition: at }} />}
          </div>
        ))}
        <div className="phone">
          <div className="phone-screen">
            {due && FAME.map(({ src, tall }, i) => (
              <Image
                key={src}
                src={`/photos/${src}.webp`}
                alt=""
                fill
                sizes="420px"
                loading="eager"
                fetchPriority="low"
                style={{ objectPosition: tall, animationDelay: `calc(var(--cut) * ${i - FAME.length})` }}
              />
            ))}
            <i className="phone-island" />
            <div className="phone-label">
              Tonight&rsquo;s <b>film</b>
              <i />
            </div>
          </div>
        </div>
      </div>
      <PlayToggle wants={wants} name="tonight's film" onToggle={toggle} />
    </section>
  );
}
