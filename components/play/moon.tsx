"use client";

import { useRef, useState } from "react";
import { animate } from "motion/react";
import { Button } from "@/components/ui/button";
import { useStill } from "@/lib/still";
import { CREAM, Sketch, type Make, type SketchHandle } from "./sketch";

/** Everything is in Earths: 1 is Earth's width. */
const MOON = 0.2725;
const TRUTH = 30.1;
const START = 1.35;
const FAR = 33;
const NEAR = 9;

// The Moon is dragged along a track from 0 to 1. The last stretch pulls the view back, so any distance is in reach.
const spanAt = (f: number) => NEAR * (FAR / NEAR) ** Math.min(1, Math.max(0, (f - 0.7) / 0.3));
const farAt = (f: number) => f * spanAt(f) - 0.5;
const trackAt = (d: number) => {
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (farAt(mid) < d) lo = mid;
    else hi = mid;
  }
  return lo;
};

type View = { d: number; span: number; guess: number | null };

export function Moon({ children }: { children: React.ReactNode }) {
  const still = useStill();
  const view = useRef<View>({ d: START, span: NEAR, guess: null });
  const run = useRef<SketchHandle>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const grab = useRef<{ from: number; at: number; moved: boolean } | null>(null);
  const stop = useRef<() => void>(() => {});
  const [guess, setGuess] = useState<number | null>(null);
  const [far, setFar] = useState(START);
  const [done, setDone] = useState(false);

  const layout = () => {
    const w = box.current!.clientWidth;
    const h = box.current!.clientHeight;
    const wide = w > h * 1.3;
    const long = wide ? w : h;
    const words = box.current!.previousElementSibling as HTMLElement;
    const edge = wide ? words.offsetLeft + parseFloat(getComputedStyle(words).paddingLeft) : 20;
    const px = (long - edge * 2) / view.current.span;
    // Earth sits against the near edge, bottom or left
    const place = (d: number): [number, number] => (wide ? [edge + (d + 0.5) * px, h / 2] : [w / 2, h - edge - (d + 0.5) * px]);
    return { wide, track: long - edge * 2, px, place };
  };

  const [make] = useState((): Make => ({ canvas }) => {
    const pics = ["earth", "moon"].map((n) => {
      const img = new Image();
      img.onload = () => run.current?.wake();
      return Object.assign(img, { name: n });
    });
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        pics.forEach((p) => (p.src = `/play/${p.name}.webp`));
      },
      { rootMargin: "100%" },
    );
    near.observe(canvas);
    return {
      draw(ctx, w, h) {
        const { d, span, guess: g } = view.current;
        const { px, place } = layout();
        const disc = (i: number, at: number, size: number) => {
          const [x, y] = place(at);
          const s = size * px;
          if (pics[i].naturalWidth) ctx.drawImage(pics[i], x - s / 2, y - s / 2, s, s);
        };
        ctx.clearRect(0, 0, w, h);
        ctx.imageSmoothingQuality = "high";
        // the empty places where Earths would fit
        if (g !== null)
          for (let i = 1; i <= 29; i++) {
            const a = Math.min(1, Math.max(0, (d - i - 0.4) * 1.5)) * (1 - 0.35 * (span / FAR));
            if (a <= 0) continue;
            const [x, y] = place(i);
            ctx.strokeStyle = `rgba(${CREAM},${a * 0.5})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(x, y, px / 2 - 0.75, 0, 7);
            ctx.stroke();
          }
        disc(0, 0, 1);
        if (g !== null) {
          const [x, y] = place(g);
          ctx.strokeStyle = "#e85c3e";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, Math.max(6, (MOON * px) / 2 + 3), 0, 7);
          ctx.stroke();
        }
        disc(1, d, MOON);
        const [x, y] = place(d);
        handle.current!.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
        return false;
      },
    };
  });

  const set = (d: number) => {
    view.current.d = Math.min(FAR - 1, Math.max(0.75, d));
    view.current.span = spanAt(trackAt(view.current.d));
    setFar(view.current.d);
    run.current?.wake();
  };

  const commit = () => {
    if (guess !== null) return;
    const from = { ...view.current };
    view.current.guess = from.d;
    setGuess(from.d);
    const show = (u: number) => {
      // first the view pulls back, then the Moon leaves
      const back = Math.min(1, u / 0.55);
      const go = Math.max(0, (u - 0.3) / 0.7);
      const e = back * back * (3 - 2 * back);
      view.current.span = from.span * (FAR / from.span) ** e;
      view.current.d = from.d + (TRUTH - from.d) * (1 - (1 - go) ** 3);
      run.current?.wake();
    };
    if (still) {
      show(1);
      setDone(true);
      return;
    }
    const run1 = animate(0, 1, { duration: 3, ease: "linear", onUpdate: show, onComplete: () => setDone(true) });
    stop.current = () => run1.stop();
  };

  const reset = () => {
    stop.current();
    view.current = { d: START, span: NEAR, guess: null };
    setGuess(null);
    setDone(false);
    setFar(START);
    run.current?.wake();
    handle.current?.focus({ preventScroll: true });
  };

  const shown = guess === null ? "" : guess < 1.05 ? "1 Earth" : `${guess.toFixed(guess < 9.95 && Math.round(guess) !== +guess.toFixed(1) ? 1 : 0)} Earths`;

  return (
    <section className="moon" data-quiet>
      <div className="wrap moon-words">{children}</div>
      <div ref={box} className="moon-sky">
        <Sketch make={make} handle={run} />
        <button
          ref={handle}
          type="button"
          role="slider"
          aria-label="How far away the Moon is, in Earths"
          aria-valuemin={1}
          aria-valuemax={FAR - 1}
          aria-valuenow={Math.round(far * 10) / 10}
          aria-valuetext={`${far.toFixed(1)} Earths away`}
          aria-describedby="moon-how"
          disabled={guess !== null}
          className="moon-handle"
          data-hint={far === START || undefined}
          onPointerDown={(e) => {
            if (e.button) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            grab.current = { from: trackAt(view.current.d), at: layout().wide ? e.clientX : -e.clientY, moved: false };
          }}
          onPointerMove={(e) => {
            const g = grab.current;
            if (!g) return;
            const { wide, track } = layout();
            const by = (wide ? e.clientX : -e.clientY) - g.at;
            if (Math.abs(by) > 6) g.moved = true;
            set(farAt(g.from + by / track));
          }}
          onPointerUp={() => {
            const moved = grab.current?.moved;
            grab.current = null;
            if (moved) commit();
          }}
          onPointerCancel={() => (grab.current = null)}
          onKeyDown={(e) => {
            const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
            if (by) set(view.current.d + by * (view.current.d + by / 2 < 5 ? 0.5 : 1));
            else if (e.key === "Enter" || e.key === " ") commit();
            else return;
            e.preventDefault();
          }}
        />
      </div>
      <div className="wrap moon-end">
        <p id="moon-how" className="body" hidden={guess !== null}>
          Drag the Moon to where you think it belongs. The sizes are right.
        </p>
        <div role="status">
          {done && (
            <div className="arrive">
              <p className="display-md">
                <span className="font-light">You said {shown} away.</span> It&rsquo;s 30.
              </p>
              <p className="body mt-3">{Math.abs(guess! - TRUTH) < 2 ? "You knew that. " : ""}Your guess is the red ring. Every circle is a whole Earth.</p>
            </div>
          )}
        </div>
        {done && (
          <Button variant="glass" size="xl" className="arrive h-11" onClick={reset}>
            Try again
          </Button>
        )}
      </div>
    </section>
  );
}
