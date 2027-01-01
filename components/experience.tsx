"use client";

import { useEffect, useRef, useState } from "react";
import { EyeEngine, type EyeEvent, type EyeFrame } from "@/lib/eye-engine";
import { eyeBus, markEyeLoaded } from "@/lib/eye-bus";
import { Button } from "@/components/ui/button";
import { LiveEye } from "@/components/live-eye";
import { WaitlistForm } from "@/components/waitlist";

type Box = { x: number; y: number; w: number; h: number };

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const LETTERS = ["w", "h", "o", "a", "?"];

/** Position on the page, ignoring any transform an entrance animation has applied. */
function box(el: HTMLElement): Box {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/**
 * A phone's address bar changes the height of the screen as the page scrolls. The hero holds the height it was
 * given, and the canvas is as tall as the phone, so nothing is laid out again on the way. It takes the new height
 * when the width changes, or when the page rests at the top (see `settle`).
 */
function holdSize(root: HTMLElement, canvas: HTMLCanvasElement) {
  if (!matchMedia("(pointer: coarse)").matches) return null;
  root.style.minHeight = "";
  root.style.removeProperty("--size");
  canvas.style.height = "";
  const held = { width: innerWidth, h: innerHeight, view: canvas.clientHeight };
  const { width, height } = screen;
  const tall = innerWidth > innerHeight ? Math.min(width, height) : Math.max(width, height);
  root.style.minHeight = getComputedStyle(root).minHeight;
  root.style.setProperty("--size", getComputedStyle(root.querySelector(".whoa")!).fontSize);
  canvas.style.height = `${Math.max(held.view, tall)}px`;
  return held;
}

function measurePage(root: HTMLElement, canvas: HTMLCanvasElement) {
  const $ = (s: string) => root.querySelector<HTMLElement>(s)!;
  const word = box($(".whoa"));
  const pad = word.h * 0.25;
  return {
    o: box($(".whoa-o")),
    word: { x: word.x - pad, y: word.y - pad, w: word.w + pad * 2, h: word.h + pad * 2, base: box($(".whoa-base")).y },
    copy: box($(".hero-copy")),
    hero: box(root),
    join: box(document.getElementById("join")!),
    joinCopy: box(document.getElementById("join-copy")!),
    w: canvas.clientWidth,
    h: innerHeight,
  };
}

/** The live eye behind the whole page, and the hero it lands in. */
/** `children` are the ways on from here, at the foot of the hero. */
export function Experience({ children }: { children: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hero = useRef<HTMLElement>(null);
  const [on, setOn] = useState<EyeEvent[]>([]);
  const [failed, setFailed] = useState(false);
  const landed = on.includes("impact");

  useEffect(() => {
    const root = hero.current!;
    const node = canvas.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let held = holdSize(root, node);
    let layout = measurePage(root, node);
    let engine: EyeEngine | null = null;
    let live = true;
    let intro = !eyeBus.played && !still && !location.hash && scrollY < 40;
    /** Skips the intro. Before the eye has loaded, the words show without it. */
    const hurry = () => {
      if (!intro) return;
      intro = false;
      if (eyeBus.current) engine?.skip();
      else show("words", "impact", "lettered");
    };

    const show = (...e: EyeEvent[]) => {
      if (!live) return;
      setOn((s) => [...new Set([...s, ...e])]);
      if (e.includes("lettered")) intro = false;
    };
    const giveUp = () => {
      if (live) setFailed(true);
      show("start", "words", "impact", "lettered");
    };

    const frame = (): EyeFrame => {
      const y = scrollY;
      const { o, word, copy, w, join, joinCopy: c } = layout;
      const h = held?.h ?? layout.h;
      const common = { oRadius: o.w / 2 };
      if (y > layout.hero.h) {
        const half = Math.max(c.w, Math.min(w * 0.9, c.h)) / 2;
        const x = c.x + c.w / 2;
        const top = c.y + c.h / 2 - y;
        return { ...common, x, y: top, pupil: half * 1.12, calm: [x, top, c.w / 2, c.h / 2], dive: clamp((join.y - y - h * 0.12) / (h * 0.62)), word: null };
      }
      return {
        ...common,
        x: o.x + o.w / 2,
        y: o.y + o.h / 2 - y,
        pupil: word.w / 2,
        calm: [copy.x + copy.w / 2, copy.y + copy.h / 2 - y, copy.w / 2, copy.h / 2],
        // on a tall screen the next words come up through the ring, so it clears sooner
        dive: clamp((y - h * 0.02) / (h * (w < h ? 0.36 : 0.72))),
        word: { ...word, y: word.y - y, base: word.base - y },
      };
    };

    /** Draws "whoa?" into a texture, letter by letter, where the browser laid it out. */
    const letter = async () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const whoa = root.querySelector<HTMLElement>(".whoa")!;
      const img = root.querySelector<HTMLImageElement>(".whoa-o img")!;
      await img.decode().catch(() => {});
      if (!live || !engine) return;
      const { word, o } = layout;
      const c = document.createElement("canvas");
      c.width = Math.round(word.w * dpr);
      c.height = Math.round(word.h * dpr);
      const ctx = c.getContext("2d")!;
      const css = getComputedStyle(whoa);
      ctx.scale(dpr, dpr);
      ctx.translate(-word.x, -word.y);
      ctx.font = `600 ${css.fontSize} ${css.fontFamily}`;
      ctx.fillStyle = css.color;
      whoa.querySelectorAll<HTMLElement>(".whoa-letter").forEach((l) => ctx.fillText(l.textContent!, box(l).x, word.base));
      const r = o.w / 2;
      ctx.translate(o.x + r, o.y + r);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.89, 0, 7);
      ctx.clip();
      if (img.naturalWidth) ctx.drawImage(img, -r, -r, r * 2, r * 2);
      engine.setWord(c);
    };

    let queued = 0;
    let size = "";
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(queued);
      queued = requestAnimationFrame(() => {
        if (held && held.width !== innerWidth) held = holdSize(root, node);
        layout = measurePage(root, node);
        const now = `${node.clientWidth}x${node.clientHeight}`;
        if (now !== size) engine?.resize(held?.view);
        size = now;
        engine?.redraw();
        void letter();
      });
    });

    // back at the top with the bar in a different place, the hero fills the screen again
    let resting = 0;
    const settle = () => {
      clearTimeout(resting);
      if (!held || scrollY > 0) return;
      resting = window.setTimeout(() => {
        if (!held || intro || scrollY > 0 || held.h === innerHeight) return;
        held = holdSize(root, node);
        layout = measurePage(root, node);
        engine?.redraw();
        void letter();
      }, 250);
    };

    let lastY = scrollY;
    const onScroll = () => {
      settle();
      // the page never waits for the intro
      if (scrollY > 2) hurry();
      // past the hero the page stops dead at its end, or the bounce would show the eye under the footer
      document.documentElement.toggleAttribute("data-deep", scrollY > innerHeight);
      engine?.stir(Math.abs(scrollY - lastY) / 260);
      engine?.redraw();
      lastY = scrollY;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") engine?.movePointer(e.clientX, e.clientY);
    };
    const onLeave = () => engine?.leavePointer();
    let press = { x: 0, y: 0 };
    const onDown = (e: PointerEvent) => {
      press = { x: e.clientX, y: e.clientY };
      if (e.pointerType !== "touch") onPress(e);
    };
    // a finger may be about to scroll, so only a tap counts
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === "touch" && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 10) onPress(e);
    };
    const onPress = (e: PointerEvent) => {
      if (!(e.target as Element).closest("a,button,input,form,[data-quiet]")) engine?.wave(0.8);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hurry();
    };
    // tabbing on into the page
    const onFocus = (e: FocusEvent) => {
      if (!(e.target as Element).closest(".skip")) hurry();
    };

    (async () => {
      const late = (ms: number) => new Promise<never>((_, no) => setTimeout(() => no(new Error("The eye took too long to load")), ms));
      try {
        const family = getComputedStyle(root).fontFamily;
        await Promise.race([document.fonts.load(`600 40px ${family}`), late(6000)]);
        if (!live) return;
        layout = measurePage(root, node);
        engine = new EyeEngine(node, { still, frame, onEvent: (e) => show(e), onFail: giveUp });
        engine.resize(held?.view);
        await Promise.race([engine.load(), late(8000)]);
        markEyeLoaded();
        await letter();
        if (!live) return;
        eyeBus.current = engine;
        observer.observe(document.body);
        observer.observe(node);
        engine.start(intro);
        eyeBus.played = true;
      } catch {
        engine?.destroy();
        engine = null;
        markEyeLoaded();
        giveUp();
      }
    })();

    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", settle);
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    addEventListener("pointerup", onUp, { passive: true });
    addEventListener("keydown", onKey);
    addEventListener("focusin", onFocus);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      live = false;
      cancelAnimationFrame(queued);
      observer.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", settle);
      clearTimeout(resting);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      removeEventListener("keydown", onKey);
      removeEventListener("focusin", onFocus);
      document.documentElement.removeAttribute("data-deep");
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (eyeBus.current === engine) eyeBus.current = null;
      engine?.destroy();
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} aria-hidden className="stage" data-failed={failed || undefined} data-live={on.includes("start") || undefined} />
      <section ref={hero} id="top" className="hero" data-on={on.join(" ")} data-plain={failed || undefined}>
        <h1 aria-label="What makes you go whoa?">
          <span aria-hidden className="motto">
            <span className="font-light">What</span> <span>makes</span> <span className="font-semibold">you</span>{" "}
            <span className="font-light">go</span>
          </span>
          <span aria-hidden className="whoa">
            {LETTERS.map((l) =>
              l === "o" ? (
                <span key={l} className="whoa-o">
                  <LiveEye src="/eye/iris.webp" range={0.06} className="live-eye-ring" />
                </span>
              ) : (
                <span key={l} className="whoa-letter">
                  {l}
                </span>
              ),
            )}
            <i className="whoa-base" />
          </span>
        </h1>
        <Button variant="glass" className="skip" data-gone={landed || undefined} tabIndex={landed ? -1 : 0} onClick={(e) => {
            eyeBus.current?.skip();
            // left focused, it would swallow the space bar once hidden
            e.currentTarget.blur();
          }}
        >
          Skip intro
        </Button>
        <div className="hero-copy">
          <p className="hero-line">
            Every day, one theme full of surprises. <span>Explore them all, then add your own.</span>
          </p>
          <WaitlistForm />
        </div>
        <div className="more">{children}</div>
      </section>
    </>
  );
}
