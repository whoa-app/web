"use client";

import { useState } from "react";

/** The brightest part of the picture's upper two thirds, from 0 to 1 across and down. */
function brightest(img: HTMLImageElement): [number, number] {
  const size = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const pen = canvas.getContext("2d", { willReadFrequently: true })!;
  pen.drawImage(img, 0, 0, size, size);
  const { data } = pen.getImageData(0, 0, size, size);
  let best = -1;
  let at: [number, number] = [0.5, 0.35];
  for (let y = 0; y < size * 0.66; y++)
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const light = data[i] * 0.3 + data[i + 1] * 0.6 + data[i + 2] * 0.1;
      if (light > best) {
        best = light;
        at = [(x + 0.5) / size, (y + 0.5) / size];
      }
    }
  return at;
}

/** A photo in the dark, until its own light arrives and spreads from the brightest part of it. */
export function Light({ src, moving }: { src: string; moving: boolean }) {
  const [from, setFrom] = useState<string | null>(null);

  const start = (img: HTMLImageElement) => {
    const [x, y] = brightest(img);
    // from the picture to the part of it on screen
    const { offsetWidth: w, offsetHeight: h, naturalWidth: nw, naturalHeight: nh } = img;
    const fit = Math.max(w / nw, h / nh);
    const px = Math.min(Math.max(x * nw * fit - (nw * fit - w) / 2, 0), w);
    const py = Math.min(Math.max(y * nh * fit - (nh * fit - h) / 2, 0), h);
    setFrom(`${Math.round(px)}px ${Math.round(py)}px`);
  };

  return (
    <div className="lit-photo" data-moving={moving || undefined} data-on={from ? "" : undefined} style={{ "--from": from ?? "50% 35%" } as React.CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a photo on this device */}
      <img className="pic" src={src} alt="The photo you added" onLoad={(e) => start(e.currentTarget)} />
      <span />
      {/* eslint-disable-next-line @next/next/no-img-element -- a photo on this device */}
      <img className="pic" src={src} alt="" />
    </div>
  );
}
