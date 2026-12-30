"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Card, Option, Picture } from "@/components/demo/today";
import { SIZES, srcOf, srcSetOf } from "@/components/demo/pictures";

type Of<T extends Card["type"]> = Extract<Card, { type: T }>;

type Props = {
  card: Card;
  depth: number;
  /** Whether anyone can see it. */
  active: boolean;
  calm: boolean;
  vote: string | null;
  onVote: (id: string) => void;
  photo: string | null;
  onPhoto: (file: File) => Promise<void>;
};

export function CardBody({ card, depth, active, calm, vote, onVote, photo, onPhoto }: Props) {
  switch (card.type) {
    case "site":
      return <Site card={card} />;
    case "photo":
      return <Photo card={card} />;
    case "video":
      return <Video card={card} depth={depth} active={active} calm={calm} />;
    case "poll":
      return <Poll card={card} vote={vote} onVote={onVote} />;
    case "turn":
      return <Turn card={card} photo={photo} onPhoto={onPhoto} />;
  }
}

export function Pic({ picture, className = "", style }: { picture: Picture; className?: string; style?: React.CSSProperties }) {
  const [tries, setTries] = useState(0);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already the right sizes and format
    <img
      key={tries}
      className={`pic ${className}`}
      src={srcOf(picture)}
      srcSet={srcSetOf(picture)}
      sizes={SIZES}
      width={picture.ratio[0]}
      height={picture.ratio[1]}
      alt={picture.alt}
      draggable={false}
      style={{ ...style, backgroundImage: `url(${picture.tiny})` }}
      onError={() => setTimeout(() => setTries((n) => n + 1), Math.min(500 * 2 ** tries, 8000))}
    />
  );
}

function Words({ kind, light, bold, detail, children }: { kind: string; light: string; bold: string; detail?: string; children?: React.ReactNode }) {
  return (
    <div className="words">
      <p className="kind">{kind}</p>
      <h3 className="title">
        {light} <b>{bold}</b>
      </h3>
      {detail && <p className="detail">{detail}</p>}
      {children}
    </div>
  );
}

function Site({ card }: { card: Of<"site"> }) {
  return (
    <>
      <Pic picture={card.picture} />
      <div className="scrim deep" />
      <Words {...card}>
        <a className="button glass" href={card.url} target="_blank" rel="noopener noreferrer" draggable={false}>
          {card.action}
          <Arrow />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <p className="note">{card.note}</p>
      </Words>
    </>
  );
}

function Photo({ card }: { card: Of<"photo"> }) {
  return (
    <>
      <Pic picture={card.picture} />
      <div className="scrim" />
      <Words {...card} />
    </>
  );
}

function Video({ card, depth, active, calm }: { card: Of<"video">; depth: number; active: boolean; calm: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [wanted, setWanted] = useState(!calm);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  // it starts one card early, so it is already moving when it comes into view
  const near = active && (depth === 0 || depth === 1);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (!near || !wanted) {
      el.pause();
      return;
    }
    const play = () => {
      if (!document.hidden) el.play().catch(() => {});
    };
    play();
    document.addEventListener("visibilitychange", play);
    return () => document.removeEventListener("visibilitychange", play);
  }, [near, wanted]);

  const toggle = () => {
    if (playing) {
      setWanted(false);
      return;
    }
    setWanted(true);
    // asked for by a tap, which some phones require in low power mode
    void video.current?.play().catch(() => {});
  };

  return (
    <>
      <Pic picture={card.picture} />
      <video
        ref={video}
        className="pic clip"
        data-seen={seen || undefined}
        muted
        loop
        playsInline
        disablePictureInPicture
        preload="auto"
        aria-hidden
        onPlaying={() => {
          setPlaying(true);
          setSeen(true);
        }}
        onPause={() => setPlaying(false)}
      >
        <source src={card.video.mp4} type="video/mp4" />
        <source src={card.video.webm} type="video/webm" />
      </video>
      <div className="scrim" />
      <button className="cover" onClick={toggle} aria-label={playing ? "Pause the video" : "Play the video"}>
        <PlayMark shown={!playing && depth === 0} />
      </button>
      <Words {...card} />
    </>
  );
}

/** Waits a moment, so it doesn't flash up while the video is starting by itself. */
function PlayMark({ shown }: { shown: boolean }) {
  return (
    <AnimatePresence>
      {shown && (
        <motion.span
          className="play glass"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: 0.6, duration: 0.2 } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden>
            <path d="M8 5.2v13.6a.6.6 0 0 0 .92.5l10.5-6.8a.6.6 0 0 0 0-1L8.92 4.7A.6.6 0 0 0 8 5.2Z" />
          </svg>
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function Poll({ card, vote, onVote }: { card: Of<"poll">; vote: string | null; onVote: (id: string) => void }) {
  const [first, second] = card.options;
  const side = vote === first.id ? "first" : vote === second.id ? "second" : undefined;
  const half = (option: Option, where: "first" | "second") => (
    <button
      className={`half ${where}`}
      aria-pressed={vote === option.id}
      aria-label={option.id === first.id ? `${option.lead} ${option.bold}` : `${option.lead} ${option.bold}`.replace(/^or |\?$/g, "")}
      onClick={() => onVote(option.id)}
    >
      <Pic picture={option.picture} />
      <span className="half-shade" />
      <span className="half-scrim" />
      <span className="half-words">
        {where === "first" && <span className="kind">{card.kind}</span>}
        <span className="title">
          {option.lead} <b>{option.bold}</b>
        </span>
        <span className="picked" aria-hidden>
          <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 8.6 3.2 3.2L13 4.8" />
          </svg>
          Your pick
        </span>
      </span>
    </button>
  );
  return (
    <div className="poll" data-side={side} role="group" aria-label={card.question}>
      {half(first, "first")}
      {half(second, "second")}
      <span className="seam" aria-hidden>
        <span>Tap one</span>
      </span>
      <span className="sr-only" aria-live="polite">
        {side && `Your pick is saved: ${side === "first" ? "sunrise" : "lights"}.`}
      </span>
    </div>
  );
}

function Turn({ card, photo, onPhoto }: { card: Of<"turn">; photo: string | null; onPhoto: (file: File) => Promise<void> }) {
  const [state, setState] = useState<"idle" | "opening" | "failed">("idle");

  const choose = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setState("opening");
    try {
      await onPhoto(file);
      setState("idle");
    } catch {
      setState("failed");
    }
  };

  return (
    <>
      <Pic picture={card.picture} />
      {!photo && <div className="finder" aria-hidden />}
      <AnimatePresence>
        {photo && (
          <motion.img
            key={photo}
            className="pic"
            src={photo}
            alt="The photo you added"
            draggable={false}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.3, 1] }}
          />
        )}
      </AnimatePresence>
      <div className="scrim" />
      <Words kind={card.kind} light={photo ? card.done.light : card.light} bold={photo ? card.done.bold : card.bold}>
        <div className="actions">
          {!photo && (
            <label className="button solid touch-only">
              Take a photo
              <input type="file" accept="image/*" capture="environment" onChange={choose} />
            </label>
          )}
          <label className="button glass">
            {photo ? "Choose another" : "Choose a photo"}
            <input type="file" accept="image/*" onChange={choose} />
          </label>
        </div>
        <p className="note" role="status">
          {state === "opening"
            ? "Opening your photo…"
            : state === "failed"
              ? "That photo couldn’t be opened. Try another one."
              : "Stays on this device. Nothing is uploaded."}
        </p>
      </Words>
    </>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
    </svg>
  );
}
