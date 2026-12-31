"use client";

import { useState } from "react";

/** The Moon in the picture behind: its middle and its width, as parts of a 9 by 16 picture. */
const MOON = { x: 0.254, y: 0.373, wide: 0.135 };

/** A photo that starts between the two fingers, where the Moon was, and comes all the way forward. */
export function Near({ src, moving }: { src: string; moving: boolean }) {
  const [from, setFrom] = useState<React.CSSProperties | null>(null);

  const start = (photo: HTMLImageElement) => {
    const { offsetWidth: w, offsetHeight: h } = photo;
    const behind = photo.closest(".lake")!.parentElement!.querySelector<HTMLElement>(":scope > .pic")!;
    const wide = Math.max(behind.offsetWidth, (behind.offsetHeight * 9) / 16);
    const tall = (wide * 16) / 9;
    setFrom({
      "--x": `${Math.round(behind.offsetLeft + behind.offsetWidth / 2 - w / 2 + (MOON.x - 0.5) * wide)}px`,
      "--y": `${Math.round(behind.offsetTop + behind.offsetHeight / 2 - h / 2 + (MOON.y - 0.5) * tall)}px`,
      "--small": (MOON.wide * wide) / Math.min(w, h),
      "--round": `${Math.min(w, h) / 2}px`,
    } as React.CSSProperties);
  };

  return (
    <div className="near-photo" data-moving={moving || undefined} data-on={from ? "" : undefined} style={from ?? undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a photo on this device */}
      <img className="pic" src={src} alt="The photo you added" onLoad={(e) => start(e.currentTarget)} />
    </div>
  );
}
