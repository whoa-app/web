"use client";

import { useEffect, useRef } from "react";

/** The photo fills the screen for a moment before the water comes in. */
const HOLD = 650;
const RISE = 1700;
const ease = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

/** A photo, then water rising to half its height with the photo reflected in it. */
export function Lake({ src, moving }: { src: string; moving: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  /** The photo whose water has already come in, so it happens once. */
  const filled = useRef<string | null>(null);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const top = document.createElement("canvas");
    const img = new Image();
    const scale = Math.min(devicePixelRatio, 2);
    let frame = 0;
    let last = 0;
    let start = 0;
    let rise = moving && filled.current !== src ? 0 : 1;

    /** Fits the photo to the space above the water. */
    const stand = (h: number) => {
      top.width = el.width;
      top.height = h;
      const fit = Math.max(top.width / img.naturalWidth, h / img.naturalHeight);
      const iw = img.naturalWidth * fit;
      const ih = img.naturalHeight * fit;
      top.getContext("2d")!.drawImage(img, (top.width - iw) / 2, (h - ih) * 0.32, iw, ih);
    };

    const draw = (now: number) => {
      const { width: w } = el;
      const h = Math.round(el.height * (1 - rise / 2));
      if (h !== top.height) stand(h);
      const deep = el.height - h;
      const row = Math.round(scale * 1.5);
      ctx.drawImage(top, 0, 0);
      for (let y = 0; y < deep; y += row) {
        const far = y / deep;
        const sway = (0.6 + far * 6) * scale;
        const x = Math.sin((y / scale) * (0.42 - far * 0.3) - now * 0.0021) * sway + Math.sin((y / scale) * 0.09 + now * 0.0011) * sway * 0.5;
        ctx.drawImage(top, 0, Math.max(h - y - row, 0), w, row, x - sway * 1.5, h + y, w + sway * 3, row);
      }
      const shade = ctx.createLinearGradient(0, h, 0, el.height);
      shade.addColorStop(0, "rgb(6 3 2 / 0.3)");
      shade.addColorStop(1, "rgb(6 3 2 / 0.8)");
      ctx.fillStyle = shade;
      ctx.fillRect(0, h, w, deep);
    };

    const size = () => {
      const w = Math.round(el.offsetWidth * scale);
      const h = Math.round(el.offsetHeight * scale);
      if (!w || !h || !img.naturalWidth) return;
      el.width = w;
      el.height = h;
      top.height = 0;
      draw(last);
    };

    const run = (now: number) => {
      frame = requestAnimationFrame(run);
      if (!img.naturalWidth || (rise === 1 && now - last < 30)) return;
      last = now;
      if (rise < 1) {
        start ||= now + HOLD;
        rise = ease(Math.min(Math.max((now - start) / RISE, 0), 1));
        if (rise === 1) filled.current = src;
      }
      draw(now);
    };

    img.onload = size;
    img.src = src;
    const resized = new ResizeObserver(size);
    resized.observe(el);
    if (moving) frame = requestAnimationFrame(run);
    return () => {
      img.onload = null;
      resized.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [src, moving]);

  return <canvas ref={canvas} role="img" aria-label="The photo you added, reflected in water" />;
}
