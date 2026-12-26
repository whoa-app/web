"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const OTHERS = [
  { src: "tree", alt: "Trees reflected in a puddle on a path" },
  { src: "glassb", alt: "Towers reflected in a curved glass building" },
  { src: "castle", alt: "A tower reflected in a puddle by the kerb" },
  { src: "lens", alt: "Someone reflected in a pair of sunglasses" },
  { src: "church", alt: "A brick church and its reflection in a wet car park" },
  { src: "dome", alt: "A tower block reflected in water on cobbles" },
];

/** The daily loop: take the shot, and everyone else's appear around it. */
export function Prompt() {
  const stage = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLSpanElement>(null);
  const [shot, setShot] = useState(false);

  const shoot = () => {
    setShot((s) => !s);
    if (!shot && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      flash.current?.animate([{ opacity: 0.75 }, { opacity: 0 }], { duration: 420, easing: "cubic-bezier(0.23,1,0.32,1)" });
  };

  // Plays once by itself as the camera comes into view, so nobody has to find the button.
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
        setShot(true);
        io.disconnect();
      },
      { rootMargin: "0px 0px -14% 0px" },
    );
    io.observe(stage.current!);
    return () => io.disconnect();
  }, []);

  return (
    <section className="prompt">
      <h2 className="wrap display-lg text-center text-balance">
        One photo prompt a day. <span className="font-light">The same for everyone.</span>
      </h2>
      <div ref={stage} className="stage-cards" data-shot={shot || undefined}>
        {OTHERS.map((p, i) => (
          <div key={p.src} className={`other other-${i}`}>
            <Image src={`/photos/${p.src}.webp`} alt={p.alt} fill sizes="260px" loading="eager" fetchPriority="low" />
          </div>
        ))}
        <div className="camera">
          <Image src="/photos/blossom.webp" alt="Cherry trees reflected in still water" fill sizes="360px" loading="eager" fetchPriority="low" />
          <Image src="/photos/blossom-soft.webp" alt="" fill sizes="360px" loading="eager" fetchPriority="low" className="camera-soft" />
          <span ref={flash} aria-hidden className="camera-flash" />
          <p className="camera-prompt glass">
            <span className="text-muted-foreground">Prompt</span> <b className="ml-[0.2em] font-medium [word-spacing:0.08em]">A reflection</b>
          </p>
          <button type="button" className="shutter" onClick={shoot} aria-label={shot ? "Take it again" : "Take the shot"}>
            <i />
          </button>
        </div>
      </div>
      <p className="wrap display-md text-center text-balance">
        <span className="font-light">Take your shot.</span> Then see everyone else&rsquo;s.
      </p>
    </section>
  );
}
