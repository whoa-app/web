"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Card, Option, Picture } from "@/components/demo/today";
import { Lake } from "@/components/demo/lake";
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
    case "guess":
      return <Guess card={card} />;
    case "video":
      return <Video card={card} depth={depth} active={active} calm={calm} />;
    case "poll":
      return <Poll card={card} vote={vote} onVote={onVote} />;
    case "turn":
      return <Turn card={card} moving={active && !calm && depth === 0} photo={photo} onPhoto={onPhoto} />;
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

type WordsProps = { kind: string; light: string; bold: string; detail?: string; fresh?: boolean; children?: React.ReactNode };

/** `fresh` words fade in, for an answer that takes the place of a question. */
export function Words({ kind, light, bold, detail, fresh, children }: WordsProps) {
  return (
    <div className="words" data-fresh={fresh || undefined}>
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

function Guess({ card }: { card: Of<"guess"> }) {
  const [guess, setGuess] = useState<string | null>(null);
  const pick = (choice: string, button: HTMLElement) => {
    setGuess(choice);
    // the buttons go away, so the card takes the focus back
    button.closest<HTMLElement>("[data-current]")?.focus({ preventScroll: true });
  };
  return (
    <>
      <div className="guess-view" data-out={guess ? "" : undefined}>
        <Pic picture={card.picture} />
      </div>
      <div className="scrim deep" />
      <div aria-live="polite">
        {guess ? (
          <Words key="done" fresh kind={guess === card.answer ? "You got it" : `Not ${guess.toLowerCase()}`} {...card.done}>
            <p className="note">{card.note}</p>
          </Words>
        ) : (
          <Words key="ask" kind={card.kind} light={card.light} bold={card.bold}>
            <div className="actions">
              {card.choices.map((choice) => (
                <button key={choice} className="button glass" onClick={(e) => pick(choice, e.currentTarget)}>
                  {choice}
                </button>
              ))}
            </div>
            <p className="note">{card.note}</p>
          </Words>
        )}
      </div>
    </>
  );
}

function Video({ card, depth, active, calm }: { card: Of<"video">; depth: number; active: boolean; calm: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [wanted, setWanted] = useState(!calm);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const [after, setAfter] = useState(false);
  // it starts one card early, so it is already moving when it comes into view
  const near = active && !after && (depth === 0 || depth === 1);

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
      <div className="after" data-on={after || undefined} aria-hidden={!after}>
        <Pic picture={card.after.picture} />
      </div>
      <div className="scrim deep" />
      {!after && (
        <button className="cover" onClick={toggle} aria-label={playing ? "Pause the video" : "Play the video"}>
          <PlayMark shown={!playing && depth === 0} />
        </button>
      )}
      <div aria-live="polite">
        <Words key={String(after)} fresh={after} {...(after ? { ...card.after, kind: card.kind } : card)} />
      </div>
      <button className="button glass film-switch" onClick={() => setAfter(!after)}>
        {after ? card.after.hide : card.after.show}
      </button>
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
      aria-label={option.bold}
      onClick={() => onVote(option.id)}
    >
      <Pic picture={option.picture} />
      <span className="half-shade" />
      <span className="half-scrim" />
      <span className="half-words">
        {where === "first" && (
          <>
            <span className="kind">{card.kind}</span>
            <span className="ask">{card.question}</span>
          </>
        )}
        <span className="title">
          {option.lead} <b>{option.bold}</b>
        </span>
        <span className="result" aria-hidden>
          <span>
            <span className="picked">
              {vote === option.id && (
                <>
                  <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m3 8.6 3.2 3.2L13 4.8" />
                  </svg>
                  Your pick ·{" "}
                </>
              )}
              {option.share}%
            </span>
            <span className="fact-line">{option.fact}</span>
          </span>
        </span>
      </span>
    </button>
  );
  return (
    <div className="poll" data-side={side} role="group" aria-label={card.question}>
      {half(first, "first")}
      {half(second, "second")}
      <span className="seam" aria-hidden>
        <span>{side ? card.measure : "Tap one"}</span>
      </span>
      <span className="sr-only" aria-live="polite">
        {side && `${card.options.map((o) => `${o.bold}, ${o.share}%. ${o.fact}`).join(" ")} ${card.measure}`}
      </span>
    </div>
  );
}

function Turn({ card, moving, photo, onPhoto }: { card: Of<"turn">; moving: boolean; photo: string | null; onPhoto: (file: File) => Promise<void> }) {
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
      <AnimatePresence>
        {photo && (
          <motion.div
            key={photo}
            className="lake"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.3, 1] }}
          >
            <Lake src={photo} moving={moving} />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="scrim" />
      <Words kind={card.kind} light={photo ? card.done.light : card.light} bold={photo ? card.done.bold : card.bold} detail={photo ? card.done.detail : card.detail}>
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
