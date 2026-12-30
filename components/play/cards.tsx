"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Say } from "./say";
import { RED, Sketch, type Make, type SketchHandle } from "./sketch";

const RANKS = "A 2 3 4 5 6 7 8 9 10 J Q K".split(" ");
const SUITS = ["♠", "♥", "♣", "♦"];

/** A fair shuffle: every order is as likely as any other. */
function shuffled(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  const r = new Uint32Array(1);
  for (let i = n - 1; i > 0; i--) {
    const top = Math.floor(2 ** 32 / (i + 1)) * (i + 1);
    do crypto.getRandomValues(r);
    while (r[0] >= top);
    const j = r[0] % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const deck: Make = ({ still, canvas }) => {
  const family = getComputedStyle(canvas).fontFamily;
  const cards = Array.from({ length: 52 }, (_, i) => ({ x: 0, y: 0, vx: 0, vy: 0, a: 0, slot: i, tilt: (Math.random() - 0.5) * 0.5 }));
  let since = still ? 9 : -0.35;
  let cols = 13;
  let cw = 0;
  let gap = 0;
  let placed = false;
  const deal = () => shuffled(52).forEach((slot, i) => (cards[i].slot = slot));
  if (still) deal();
  return {
    size(w, h) {
      // the widest card that fits
      cw = 0;
      for (const c of [7, 8, 9, 10, 13, 18, 26]) {
        const rows = Math.ceil(52 / c);
        const fit = Math.min((w - 40) / (c * 1.14), h / (rows * 1.4 * 1.1));
        if (fit > cw) [cw, cols] = [fit, c];
      }
      cw = Math.min(cw, 72);
      gap = cw * 0.14;
      placed = false;
    },
    poke() {
      since = still ? 9 : 0;
      if (still) deal();
    },
    draw(ctx, w, h, _, dt) {
      const ch = cw * 1.4;
      const rows = Math.ceil(52 / cols);
      const left = (w - (cols * (cw + gap) - gap)) / 2 + cw / 2;
      const top = (h - (rows * (ch + gap) - gap)) / 2 + ch / 2;
      const was = since;
      since += dt;
      if (was < 0.42 && since >= 0.42 && !still) deal();
      const inHand = since > 0 && since < 0.42;
      let busy = since < 1.6;
      ctx.clearRect(0, 0, w, h);
      const order = cards.map((c, i) => [c, i] as const).sort((a, b) => a[0].slot - b[0].slot);
      for (const [c, i] of order) {
        const waiting = inHand || (since >= 0.42 && since < 0.42 + c.slot * 0.011);
        const short = c.slot >= (rows - 1) * cols ? ((rows * cols - 52) * (cw + gap)) / 2 : 0;
        const tx = waiting ? w / 2 + c.tilt * 14 : left + (c.slot % cols) * (cw + gap) + short;
        const ty = waiting ? h / 2 + ((i % 9) - 4) * 0.8 : top + Math.floor(c.slot / cols) * (ch + gap);
        const ta = waiting ? c.tilt : 0;
        if (!placed || still) Object.assign(c, { x: tx, y: ty, vx: 0, vy: 0, a: ta });
        else {
          c.vx += ((tx - c.x) * 260 - c.vx * 27) * dt;
          c.vy += ((ty - c.y) * 260 - c.vy * 27) * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.a += (ta - c.a) * (1 - Math.exp(-dt * 13));
        }
        if (Math.abs(c.vx) + Math.abs(c.vy) > 1) busy = true;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.a);
        ctx.beginPath();
        ctx.roundRect(-cw / 2, -ch / 2, cw, ch, cw * 0.13);
        ctx.fillStyle = "#f6f1ea";
        ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,.28)";
        ctx.lineWidth = 0.75;
        ctx.stroke();
        ctx.fillStyle = Math.floor(i / 13) % 2 ? RED : "#0a0908";
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.font = `600 ${cw * 0.46}px ${family}`;
        ctx.fillText(RANKS[i % 13], 0, -ch * 0.04);
        ctx.font = `${cw * 0.46}px "Apple Symbols", "Segoe UI Symbol", "Noto Sans Symbols 2", sans-serif`;
        ctx.fillText(SUITS[Math.floor(i / 13)] + "\uFE0E", 0, ch * 0.33);
        ctx.restore();
      }
      placed = true;
      return busy;
    },
  };
};

export function Cards() {
  const run = useRef<SketchHandle>(null);
  return (
    <>
      <div className="surprise-stage">
        <Sketch make={deck} handle={run} />
      </div>
      <Say title="This order has almost certainly never existed before." sub="There are more ways to shuffle a deck than atoms on Earth.">
        <Button variant="glass" size="xl" className="h-11" onClick={() => run.current?.poke()}>
          Shuffle again
        </Button>
      </Say>
    </>
  );
}
