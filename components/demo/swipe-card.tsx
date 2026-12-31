"use client";

import { animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, type PointerEvent, type RefObject } from "react";
import type { Swipe } from "@/components/demo/day";

export type Leave = (swipe: Swipe) => void;

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi);

/** Moves this small could still be a tap. */
const SLOP = 8;
/** Coming back, without going past its place. */
const RETURN = { type: "spring", stiffness: 240, damping: 31 } as const;
const HOME = { type: "spring", stiffness: 320, damping: 28 } as const;

type Drag = {
  id: number;
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  way: "unsure" | "across" | "other";
  trail: { x: number; t: number }[];
};

type Props = {
  /** 0 is the card in hand, 1 the one behind it, below 0 is on its way out. */
  depth: number;
  /** The side it comes back from, when someone returns to it. */
  from?: 1 | -1;
  label: string;
  lift: MotionValue<number>;
  nextLift?: MotionValue<number>;
  pull: MotionValue<number>;
  calm: boolean;
  nudge: boolean;
  leaveRef: RefObject<Leave | null>;
  onSwipe: (swipe: Swipe) => void;
  onGone: () => void;
  children: React.ReactNode;
};

export function SwipeCard({ depth, from, label, lift, nextLift, pull, calm, nudge, leaveRef, onSwipe, onGone, children }: Props) {
  const card = useRef<HTMLElement>(null);
  const drag = useRef<Drag | null>(null);
  const dragged = useRef(false);
  const left = useRef(false);
  const returning = useRef(false);
  const here = useRef(true);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-400, 400], calm ? [0, 0] : [-9, 9]);
  const scale = useTransform(lift, [0, 1], calm ? [1, 1] : [0.93, 1]);
  const shade = useTransform(lift, [0, 1], [0.6, 0]);
  const current = depth === 0;

  // the card behind comes forward as this one moves aside
  useEffect(
    () =>
      x.on("change", (now) => {
        if (left.current) return;
        if (!returning.current) pull.set(now);
        const width = card.current?.offsetWidth || 390;
        nextLift?.set(clamp(Math.abs(now) / (width * 0.6), 0, 1));
      }),
    [x, pull, nextLift],
  );

  const round = (on: boolean) => card.current?.toggleAttribute("data-moving", on);

  useLayoutEffect(() => {
    here.current = true;
    const el = card.current!;
    if (from && depth === 0 && calm) {
      nextLift?.set(0);
      el.animate([{ opacity: 0 }, { opacity: 1 }], 200);
    } else if (from && depth === 0) {
      returning.current = true;
      round(true);
      x.set(from * el.offsetWidth * 1.15);
      animate(x, 0, RETURN).then(() => {
        if (!returning.current) return;
        returning.current = false;
        round(false);
      });
    }
    return () => {
      here.current = false;
    };
    // only as it arrives
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = useCallback(
    (swipe: Swipe, speed = 0) => {
      const el = card.current;
      if (left.current || !el) return;
      left.current = true;
      returning.current = false;
      x.stop();
      y.stop();
      round(true);

      const way = swipe === "whoa" ? 1 : -1;
      const width = el.offsetWidth;
      const from = { x: x.get(), y: y.get() };
      const to = way * width * 1.3;
      const far = Math.abs(to - from.x);
      const slowest = 320 + far * 0.24;
      const quick = Math.abs(speed);
      const duration = calm ? 160 : clamp((far / Math.max(quick, 1)) * 1500, 260, slowest);
      // the curve starts at the finger's own speed, so letting go is not felt
      const pace = clamp((quick * duration) / 1000 / far, 0.5, 3.2);

      // one animation the browser runs on its own, so nothing on the page can make it stutter
      const flight = el.animate(
        calm
          ? [{ opacity: 1 }, { opacity: 0 }]
          : [
              { transform: `translate3d(${from.x}px, ${from.y}px, 0) rotate(${rotate.get()}deg)` },
              { transform: `translate3d(${to}px, ${swipe === "next" ? 0 : from.y * 2.2}px, 0) rotate(${swipe === "next" ? 0 : way * 13}deg)` },
            ],
        { duration, easing: calm ? "linear" : `cubic-bezier(.3, ${0.3 * pace}, .7, .95)`, fill: "forwards" },
      );
      onSwipe(swipe);
      const gone = () => {
        // it may have been called back on the way out
        if (here.current) onGone();
      };
      flight.finished.then(gone, gone);
    },
    [calm, onGone, onSwipe, rotate, x, y],
  );

  useEffect(() => {
    if (!current) return;
    leaveRef.current = go;
    return () => {
      if (leaveRef.current === go) leaveRef.current = null;
    };
  }, [current, go, leaveRef]);

  // a small lean to the right, to show that the card moves
  useEffect(() => {
    if (!nudge || calm) return;
    const lean = async () => {
      if (drag.current || left.current) return;
      round(true);
      await animate(x, 58, { duration: 0.55, ease: [0.3, 0, 0.2, 1] });
      if (drag.current || left.current) return;
      await animate(x, 0, { ...HOME, delay: 0.25 });
      if (!drag.current && !left.current) round(false);
    };
    const first = setTimeout(lean, 1400);
    const more = setInterval(lean, 6000);
    return () => {
      clearTimeout(first);
      clearInterval(more);
    };
  }, [nudge, calm, x]);

  const down = (e: PointerEvent) => {
    dragged.current = false;
    if (!current || left.current || drag.current || !e.isPrimary || e.button !== 0) return;
    returning.current = false;
    x.stop();
    y.stop();
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, fromX: x.get(), fromY: y.get(), way: "unsure", trail: [{ x: e.clientX, t: e.timeStamp }] };
  };

  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || d.way === "other") return;
    if (d.way === "unsure") {
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (Math.hypot(dx, dy) < SLOP) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        d.way = "other";
        home(0);
        return;
      }
      d.way = "across";
      dragged.current = true;
      // it follows from the edge of the threshold, so it doesn't jump, and a flick
      // so quick that it arrives as one single move still counts in full
      d.x += Math.sign(dx) * SLOP;
      card.current?.setPointerCapture(e.pointerId);
      round(true);
    }
    d.trail.push({ x: e.clientX, t: e.timeStamp });
    while (d.trail.length > 2 && e.timeStamp - d.trail[0].t > 90) d.trail.shift();
    x.set(d.fromX + e.clientX - d.x);
    y.set(d.fromY + (e.clientY - d.y) * 0.3);
  };

  const home = (speed: number) => {
    if (calm) {
      x.set(0);
      y.set(0);
      round(false);
      return;
    }
    animate(y, 0, HOME);
    animate(x, 0, { ...HOME, velocity: speed }).then(() => {
      if (!drag.current && !left.current && Math.abs(x.get()) < 1) round(false);
    });
  };

  const up = (e: PointerEvent, cancelled = false) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.way !== "across") {
      if (d.way === "unsure" && x.get()) home(0);
      return;
    }
    const first = d.trail[0];
    const last = d.trail[d.trail.length - 1];
    // a finger that stopped before letting go has no speed left
    const resting = !last || e.timeStamp - last.t > 80;
    const speed = resting || last.t === first.t ? 0 : ((last.x - first.x) / (last.t - first.t)) * 1000;
    const at = x.get();
    const width = card.current?.offsetWidth || 390;
    const thrown = Math.abs(speed) > 220 && Math.abs(at) > 30 && Math.sign(speed) === Math.sign(at);
    const carried = Math.abs(at) > width * 0.3 && !(Math.abs(speed) > 220 && Math.sign(speed) !== Math.sign(at));
    if (!cancelled && (thrown || carried)) go(at > 0 ? "whoa" : "pass", speed);
    else home(speed);
  };

  return (
    <motion.article
      ref={card}
      className="card"
      style={{ x, y, rotate, scale, zIndex: 10 - depth }}
      role="group"
      aria-roledescription="card"
      aria-label={label}
      tabIndex={-1}
      inert={!current}
      data-current={current || undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={(e) => up(e)}
      onPointerCancel={(e) => up(e, true)}
      onLostPointerCapture={(e) => {
        // a button inside loses the finger to the card when a swipe begins: that isn't the end of it
        if (e.target === e.currentTarget) up(e, true);
      }}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        // letting go of a drag over a link or a button is not a tap on it
        if (!dragged.current) return;
        dragged.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {children}
      <motion.div className="shade" style={{ opacity: shade }} />
      <div className="sr-only">
        <button tabIndex={-1} onClick={() => go("pass")}>
          Pass
        </button>
        <button tabIndex={-1} onClick={() => go("whoa")}>
          Whoa
        </button>
      </div>
    </motion.article>
  );
}
