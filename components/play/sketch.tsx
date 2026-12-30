"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { useStill } from "@/lib/still";
import { cn } from "@/lib/utils";

export type Draw = {
  size?: (w: number, h: number) => void;
  /** t and dt are in seconds. Returning false stops the loop until something wakes it. */
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number) => boolean | void;
  move?: (x: number, y: number) => void;
  leave?: () => void;
  tap?: (x: number, y: number) => void;
  poke?: () => void;
};
export type Make = (o: { still: boolean; wake: () => void; canvas: HTMLCanvasElement }) => Draw;
export type SketchHandle = { poke: () => void; wake: () => void };

/** A canvas that runs only while it can be seen. `make` must keep its identity between renders. */
export function Sketch({ make, className, handle }: { make: Make; className?: string; handle?: Ref<SketchHandle> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const run = useRef<SketchHandle>({ poke: () => {}, wake: () => {} });
  const still = useStill();

  useImperativeHandle(handle, () => ({ poke: () => run.current.poke(), wake: () => run.current.wake() }), []);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    let last = 0;
    let t = 0;
    let w = 0;
    let h = 0;
    let seen = false;
    const wake = () => {
      if (raf || !seen || !w || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const sketch = make({ still, wake, canvas });
    function frame(now: number) {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      t += dt;
      const more = sketch.draw(ctx, w, h, t, dt);
      if (more !== false && !still && seen && !document.hidden) raf = requestAnimationFrame(frame);
    }
    run.current = {
      wake,
      poke: () => {
        sketch.poke?.();
        wake();
      },
    };
    const resize = new ResizeObserver(() => {
      if (canvas.clientWidth === w && canvas.clientHeight === h) return;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sketch.size?.(w, h);
      wake();
    });
    const view = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake();
    });
    const at = (e: PointerEvent, f?: (x: number, y: number) => void) => {
      if (!f) return;
      const r = canvas.getBoundingClientRect();
      f((e.clientX - r.left) * (w / r.width), (e.clientY - r.top) * (h / r.height));
      wake();
    };
    const move = (e: PointerEvent) => at(e, sketch.move);
    const leave = () => {
      sketch.leave?.();
      wake();
    };
    // a click, so a finger that's only passing by to scroll does nothing
    const tap = (e: MouseEvent) => at(e as PointerEvent, sketch.tap);
    resize.observe(canvas);
    view.observe(canvas);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);
    canvas.addEventListener("click", tap);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      view.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
      canvas.removeEventListener("click", tap);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [make, still]);

  return <canvas ref={ref} aria-hidden className={cn("sketch", className)} />;
}

export const CREAM = "246,241,234";
export const RED = "#c9462c";
