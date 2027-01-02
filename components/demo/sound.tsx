"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

const KEY = "whoa-sound";
let off: boolean | undefined;

/** Muting one video mutes them all, until the tab is closed. */
function isOff() {
  if (off === undefined) {
    try {
      off = sessionStorage.getItem(KEY) === "off";
    } catch {
      off = false;
    }
  }
  return off;
}

function remember(now: boolean) {
  off = now;
  try {
    sessionStorage.setItem(KEY, now ? "off" : "on");
  } catch {
    // private windows can refuse, and then it lasts until the page is reloaded
  }
}

const rewind = (el: HTMLVideoElement) => {
  if (el.currentTime > 0) el.currentTime = 0;
};

/** The one video that can be heard. */
let heard: HTMLVideoElement | null = null;

/**
 * Plays a looping video while `on`, and lets it be heard only while it's `here`, the card in hand.
 * A browser can refuse sound that nobody asked for. Then it plays without, and `silent` says so.
 */
export function useClip(video: RefObject<HTMLVideoElement | null>, { on, here }: { on: boolean; here: boolean }) {
  const [silent, setSilent] = useState(true);

  const mute = useCallback((el: HTMLVideoElement, now: boolean) => {
    if (!now && heard !== el) {
      if (heard) heard.muted = true;
      heard = el;
    }
    el.muted = now;
    setSilent(now);
  }, []);

  // it starts one card early without sound, so it begins again when it can be heard
  useEffect(() => {
    const el = video.current;
    if (el && here && !isOff()) rewind(el);
  }, [video, here]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let current = true;
    const play = async () => {
      if (document.hidden) {
        el.pause();
        return;
      }
      mute(el, !here || isOff());
      if (!on) {
        el.pause();
        return;
      }
      try {
        await el.play();
      } catch (e) {
        if (!current || document.hidden || el.muted || (e as DOMException).name !== "NotAllowedError") return;
        mute(el, true);
        el.play().catch(() => {});
      }
    };
    void play();
    const stop = () => el.pause();
    document.addEventListener("visibilitychange", play);
    window.addEventListener("pagehide", stop);
    return () => {
      current = false;
      el.pause();
      document.removeEventListener("visibilitychange", play);
      window.removeEventListener("pagehide", stop);
    };
  }, [video, on, here, mute]);

  // iPhones allow sound one video at a time, and only from a tap. Any tap on the way here will do.
  useEffect(() => {
    const events = ["touchend", "click", "keydown"] as const;
    const stop = () => events.forEach((e) => document.removeEventListener(e, allow, true));
    const allow = () => {
      const el = video.current;
      if (!el || navigator.userActivation?.isActive === false) return;
      const was = el.muted;
      el.muted = !was;
      el.muted = was;
      stop();
    };
    events.forEach((e) => document.addEventListener(e, allow, { capture: true, passive: true }));
    return stop;
  }, [video]);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    remember(!el.muted);
    mute(el, !el.muted);
    if (on && el.paused) void el.play().catch(() => {});
  };

  /** From the first moment. Call it inside the tap that asked, which some phones require in low power mode. */
  const replay = () => {
    const el = video.current;
    if (!el) return;
    rewind(el);
    mute(el, isOff());
    // if it's refused, the effect above tries again without sound
    void el.play().catch(() => {});
  };

  return { silent, toggle, replay };
}

export function SoundButton({ shown, silent, onClick }: { shown: boolean; silent: boolean; onClick: () => void }) {
  return (
    <button className="sound glass" onClick={onClick} aria-label={silent ? "Turn the sound on" : "Mute the sound"} data-shown={shown || undefined}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 9.6v4.8h3.1l4.4 3.7V5.9L7.1 9.6Z" fill="currentColor" />
        {silent ? <path d="m15.5 9.7 4.6 4.6m0-4.6-4.6 4.6" /> : <path d="M15 9.3a4 4 0 0 1 0 5.4m2.6-8a7.7 7.7 0 0 1 0 10.6" />}
      </svg>
    </button>
  );
}
