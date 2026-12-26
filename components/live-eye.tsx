"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { follow } from "@/lib/gaze";

/** A round eye that watches the pointer and blinks now and then. */
export function LiveEye({ src, range = 0.07, className }: { src: string; range?: number; className?: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const iris = useRef<HTMLSpanElement>(null);
  const lids = useRef<HTMLSpanElement>(null);

  useEffect(() => follow(box.current!, iris.current!, range), [range]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const next = () => {
      timer = window.setTimeout(() => {
        const [top, bottom] = lids.current!.children;
        const blink = { duration: 210, easing: "cubic-bezier(0.77,0,0.175,1)" };
        const close = (from: string) => [{ transform: `translateY(${from})` }, { transform: "translateY(0)", offset: 0.45 }, { transform: `translateY(${from})` }];
        top.animate(close("-102%"), blink);
        bottom.animate(close("102%"), blink);
        next();
      }, 3200 + Math.random() * 6500);
    };
    next();
    return () => clearTimeout(timer);
  }, []);

  return (
    <span ref={box} aria-hidden className={cn("live-eye", className)}>
      <span ref={iris} className="live-eye-iris">
        {/* eslint-disable-next-line @next/next/no-img-element -- small, already the right size, and drawn into the canvas */}
        <img src={src} alt="" draggable={false} decoding="async" />
      </span>
      <span ref={lids} className="live-eye-lids">
        <i />
        <i />
      </span>
    </span>
  );
}
