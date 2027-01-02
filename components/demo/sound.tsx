"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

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

type Sources = { mp4: string; webm: string };
const clips = new Map<string, HTMLVideoElement>();

/** A card is dropped once it's left, and Safari would download its whole clip again each time it came back. So the video itself is kept. */
function clipOf({ mp4, webm }: Sources) {
  const had = clips.get(mp4);
  if (had && !had.error && had.networkState !== HTMLMediaElement.NETWORK_NO_SOURCE) return had;
  const el = document.createElement("video");
  el.className = "pic clip";
  el.muted = el.defaultMuted = el.loop = el.playsInline = el.disablePictureInPicture = true;
  el.preload = "auto";
  el.ariaHidden = "true";
  for (const [src, type] of [[mp4, "video/mp4"], [webm, "video/webm"]]) {
    const source = document.createElement("source");
    source.src = src;
    source.type = type;
    el.append(source);
  }
  clips.set(mp4, el);
  return el;
}

/** Puts a card's clip in `frame` while the card is there. It stays unseen until it has started. */
export function useVideo(sources: Sources, aside?: boolean | string) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const { mp4, webm } = sources;

  useLayoutEffect(() => {
    const el = clipOf({ mp4, webm });
    const started = () => {
      el.dataset.seen = "";
      setPlaying(true);
    };
    const paused = () => setPlaying(false);
    delete el.dataset.seen;
    if (aside) el.dataset.aside = String(aside);
    el.addEventListener("playing", started);
    el.addEventListener("pause", paused);
    frame.current!.append(el);
    video.current = el;
    return () => {
      el.removeEventListener("playing", started);
      el.removeEventListener("pause", paused);
      el.pause();
      el.remove();
      video.current = null;
    };
  }, [mp4, webm, aside]);

  return { frame, video, playing };
}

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
