/** Longest the page can stay locked, counted only while the tab is visible. */
const LIMIT = 10;
const KEYS = new Set([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End"]);

/**
 * Runs before React loads, so the page holds still from the first paint.
 * The CSS for html[data-intro] stops the scrolling. If the app never starts, this lets go by itself.
 */
export const LOCK_EARLY = `(function(){try{var d=document,h=d.documentElement,n=0;
if(location.pathname!=="/"||location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
h.dataset.intro="early";
var t=setInterval(function(){if(h.dataset.intro!=="early")return clearInterval(t);
if(!d.hidden&&++n>=${LIMIT * 4}){h.dataset.intro="over";clearInterval(t)}},250)}catch(e){}})()`;

export type IntroLock = {
  readonly held: boolean;
  /** Starts the time limit again. */
  renew: () => void;
  release: () => void;
  destroy: () => void;
};

/** Holds the page still until release(), then ignores what is left of a scroll that began before it. */
export function lockIntro(onLimit: () => void): IntroLock {
  const html = document.documentElement;
  let held = html.dataset.intro !== "over" && !location.hash && scrollY < 40 && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let time = 0;
  let touching = false;
  const keys = new Set<string>();
  /** The wheel gesture still running when the page unlocks. */
  const wheel = { at: -1e9, size: 0, until: 0, last: 0 };

  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey) return;
    const now = performance.now();
    const size = Math.abs(e.deltaY) + Math.abs(e.deltaX);
    const same = now - wheel.at < 140 && size <= wheel.size * 1.6 + 6;
    if (!held && !(same && now < wheel.until)) {
      wheel.until = 0;
      return;
    }
    // a fading glide is left to run out, within reason
    if (!held && size < wheel.size) wheel.until = Math.max(wheel.until, Math.min(now + 400, wheel.last));
    wheel.at = now;
    wheel.size = size;
    e.preventDefault();
  };
  const onTouchStart = () => {
    touching = held;
  };
  const onTouchMove = (e: TouchEvent) => {
    if ((held || touching) && e.touches.length === 1 && e.cancelable) e.preventDefault();
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (!e.touches.length) touching = false;
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (!KEYS.has(e.key)) return;
    const on = e.target as Element;
    if (on.closest?.("input,textarea,select") || (e.key === " " && on.closest?.("button,a"))) return;
    if (held) keys.add(e.key);
    else if (!e.repeat) keys.delete(e.key);
    if (held || keys.has(e.key)) e.preventDefault();
  };
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key);
  // the middle button starts the browser's own scrolling
  const onMouseDown = (e: MouseEvent) => {
    if (held && e.button === 1) e.preventDefault();
  };

  const release = () => {
    if (!held) return;
    held = false;
    clearInterval(timer);
    wheel.until = performance.now() + 1400;
    wheel.last = performance.now() + 3500;
    delete html.dataset.intro;
  };
  const timer = setInterval(() => {
    if (document.hidden || (time += 0.25) < LIMIT) return;
    release();
    onLimit();
  }, 250);

  if (held) html.dataset.intro = "held";
  else {
    clearInterval(timer);
    delete html.dataset.intro;
  }

  const active = { passive: false } as const;
  if (held) {
    addEventListener("wheel", onWheel, active);
    addEventListener("touchstart", onTouchStart, { passive: true });
    addEventListener("touchmove", onTouchMove, active);
    addEventListener("touchend", onTouchEnd);
    addEventListener("touchcancel", onTouchEnd);
    addEventListener("keydown", onKeyDown);
    addEventListener("keyup", onKeyUp);
    addEventListener("mousedown", onMouseDown);
  }

  return {
    get held() {
      return held;
    },
    renew: () => {
      time = 0;
    },
    release,
    destroy: () => {
      release();
      removeEventListener("wheel", onWheel);
      removeEventListener("touchstart", onTouchStart);
      removeEventListener("touchmove", onTouchMove);
      removeEventListener("touchend", onTouchEnd);
      removeEventListener("touchcancel", onTouchEnd);
      removeEventListener("keydown", onKeyDown);
      removeEventListener("keyup", onKeyUp);
      removeEventListener("mousedown", onMouseDown);
    },
  };
}
