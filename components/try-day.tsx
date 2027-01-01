"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useInView } from "motion/react";
import type { Preview } from "@/components/demo/days";
import { buttonVariants } from "@/components/ui/button";
import { eyeBus } from "@/lib/eye-bus";
import { current, useDate } from "@/lib/today";
import { cn } from "cn";

export const loadDemo = () => import("@/components/demo/demo");
export const Demo = dynamic(() => loadDemo().then((m) => m.Demo), { ssr: false });

/** Room for the demo to run inside the phone on the page. Keep in step with .try in globals.css. */
const ROOMY = "(min-width: 48rem) and (min-height: 37.5rem)";

export function useRoomy() {
  return useSyncExternalStore(
    (changed) => {
      const q = matchMedia(ROOMY);
      q.addEventListener("change", changed);
      return () => q.removeEventListener("change", changed);
    },
    () => matchMedia(ROOMY).matches,
    () => false,
  );
}

/** Away for this long, and a day left half done makes way for a new one. */
const AWAY = 30 * 60e3;

/** A day of whoa to play with: in the phone where there's room, over the whole screen on a real one. */
export function TryDay({ days, children }: { days: Preview[]; children: React.ReactNode }) {
  const date = useDate();
  // once someone has started a day it stays, even past midnight
  const [held, setHeld] = useState<string | null>(null);
  const from = held ?? date;
  const now = from ? current(days, from) : null;
  const day = now?.day;
  const hold = () => setHeld((h) => h ?? date);
  const phone = useRef<HTMLDivElement>(null);
  const roomy = useRoomy();
  const near = useInView(phone, { once: true });
  const seen = useInView(phone, { amount: 0.4 });
  const [full, setFull] = useState(false);

  const closed = useCallback(() => {
    setFull(false);
    setHeld(null);
  }, []);

  useEffect(() => {
    if (!held || full) return;
    let left = 0;
    const onSeen = () => {
      if (document.hidden) left = Date.now();
      else if (left && Date.now() - left > AWAY) setHeld(null);
    };
    document.addEventListener("visibilitychange", onSeen);
    return () => document.removeEventListener("visibilitychange", onSeen);
  }, [held, full]);

  // ready before the tap
  useEffect(() => {
    if (near) void loadDemo();
  }, [near]);

  return (
    <section id="try" className="wrap try" data-quiet>
      <div className="try-words">{children}</div>
      <div ref={phone} className="phone">
        <div className="phone-screen" onPointerDownCapture={hold} onKeyDownCapture={hold}>
          {!day ? null : roomy && near && !full ? (
            <Demo key={day.id} day={day.id} active={seen} />
          ) : (
            <button
              type="button"
              className="try-open"
              onClick={() => {
                hold();
                setFull(true);
              }}
              aria-label={`Try the day: ${day.theme}`}
            >
              <Image src={day.cover} alt="" fill sizes="22rem" />
              <span className="try-cover">
                <span className="text-[0.9375rem] font-medium">{now?.today ? "Today" : "The latest"}</span>
                <span className="try-theme">{day.theme}</span>
                <span className={cn(buttonVariants({ variant: "cream", size: "xl", className: "mt-5 w-full" }))}>Try it</span>
              </span>
            </button>
          )}
        </div>
      </div>
      {day && <FullScreen key={day.id} day={day} open={full} from={phone} onClosed={closed} />}
    </section>
  );
}

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

/** Grows out of the phone on the page, and goes back into it. */
function FullScreen({ day, open, from, onClosed }: { day: Preview; open: boolean; from: React.RefObject<HTMLDivElement | null>; onClosed: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const ghost = useRef<HTMLImageElement>(null);
  const [used, setUsed] = useState(false);
  if (open && !used) setUsed(true);

  // The back button, or a swipe in from the edge of the screen, closes it instead of leaving the page.
  const close = useCallback(() => history.back(), []);

  useEffect(() => {
    if (!open) return;
    const el = dialog.current!;
    const html = document.documentElement;
    let leaving = false;
    const move = (way: "in" | "out") => {
      const r = from.current!.getBoundingClientRect();
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const edges = [r.top, innerWidth - r.right, innerHeight - r.bottom, r.left].map((n) => `${Math.max(n, 0)}px`).join(" ");
      const small = calm ? { opacity: 0 } : { clipPath: `inset(${edges} round ${r.width * 0.15}px)` };
      const whole = calm ? { opacity: 1 } : { clipPath: "inset(0px 0px 0px 0px round 0px)" };
      return el.animate(way === "in" ? [small, whole] : [whole, small], {
        duration: calm ? 160 : way === "in" ? 460 : 320,
        easing: calm ? "linear" : EASE,
        fill: way === "out" ? "forwards" : "none",
      });
    };
    // The page stays where it was: going back would otherwise jump to the link that led here.
    const y = scrollY;
    const restoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const hold = () => {
      if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: "instant" });
    };
    history.pushState({ ...history.state, demo: true }, "");
    html.dataset.demo = "";
    el.showModal();
    move("in");
    // the photo on the phone gives way to the day, rather than cutting to black
    ghost.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: "ease-in-out" });
    const rest = setInterval(() => eyeBus.current?.rest(900), 500);
    const onBack = async () => {
      if (leaving) return;
      leaving = true;
      addEventListener("scroll", hold);
      const out = move("out");
      await out.finished.catch(() => {});
      el.close();
      out.cancel();
      hold();
      onClosed();
    };
    addEventListener("popstate", onBack);
    return () => {
      removeEventListener("popstate", onBack);
      removeEventListener("scroll", hold);
      history.scrollRestoration = restoration;
      clearInterval(rest);
      delete html.dataset.demo;
      if (el.open) el.close();
    };
  }, [open, from, onClosed]);

  return (
    <dialog
      ref={dialog}
      className="try-full"
      aria-label={`A day full of whoas: ${day.theme}`}
      onCancel={(e) => {
        // the file picker sends one of these too when it's dismissed
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        close();
      }}
    >
      {used && <Demo day={day.id} active={open} onClose={close} />}
      {used && <Image ref={ghost} src={day.cover} alt="" fill sizes="22rem" className="try-ghost" />}
    </dialog>
  );
}
