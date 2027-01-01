"use client";

import { animate, AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Card, Kept, Option, Picture } from "@/components/demo/day";
import { Dots } from "@/components/demo/dots";
import { Lake } from "@/components/demo/lake";
import { Light } from "@/components/demo/light";
import { Near } from "@/components/demo/near";
import { Sink } from "@/components/demo/sink";
import { Explained, WhyButton } from "@/components/demo/why";
import { SIZES, srcOf, srcSetOf } from "@/components/demo/pictures";

type Of<T extends Card["type"]> = Extract<Card, { type: T }>;

type Props = {
  card: Card;
  /** The day it's in, for a link to it. */
  day: string;
  depth: number;
  /** Whether anyone can see it. */
  active: boolean;
  calm: boolean;
  vote: string | null;
  onVote: (id: string) => void;
  photo: string | null;
  onPhoto: (file: File) => Promise<void>;
  /** What was done on this card, and how to change it. It outlives the card. */
  kept: Kept;
  onKeep: (it: Kept) => void;
};

type Keeps = Pick<Props, "kept" | "onKeep">;

export function CardBody(props: Props) {
  const { card, depth, calm, kept, onKeep } = props;
  // reading one of these before doing anything else is noted, so the card stops leaning
  const keepsNothing = card.type === "site" || card.type === "poll" || card.type === "talk";
  return (
    <Explained here={depth === 0} calm={calm} onOpen={() => keepsNothing && kept === null && onKeep(true)}>
      <Body {...props} />
    </Explained>
  );
}

function Body({ card, day, depth, active, calm, vote, onVote, photo, onPhoto, kept, onKeep }: Props) {
  const keeps = { kept, onKeep };
  switch (card.type) {
    case "site":
      return <Site card={card} />;
    case "guess":
      return <Guess card={card} {...keeps} />;
    case "video":
      return <Video card={card} depth={depth} active={active} calm={calm} {...keeps} />;
    case "look":
      return <Look card={card} {...keeps} />;
    case "pair":
      return <Pair card={card} {...keeps} />;
    case "poll":
      return <Poll card={card} calm={calm} vote={vote} onVote={onVote} />;
    case "talk":
      return <Talk card={card} day={day} {...keeps} />;
    case "steps":
      return <Steps card={card} {...keeps} />;
    case "turn":
      return <Turn card={card} here={depth === 0} moving={active && !calm && depth === 0} photo={photo} onPhoto={onPhoto} {...keeps} />;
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
      data-aside={picture.aside}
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
        <div className="actions">
          <a className="button glass" href={card.url} target="_blank" rel="noopener noreferrer" draggable={false}>
            {card.action}
            <Arrow />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <WhyButton why={card.why} />
        </div>
        <p className="note">{card.note}</p>
      </Words>
    </>
  );
}

function Guess({ card, kept, onKeep }: { card: Of<"guess"> } & Keeps) {
  const guess = kept as string | null;
  // already answered when they came back to it, so the words are just there
  const [before, setBefore] = useState(guess);
  if (before && !guess) setBefore(null);
  const pick = (choice: string, button: HTMLElement) => {
    onKeep(choice);
    // the buttons go away, so the card takes the focus back
    button.closest<HTMLElement>("[data-current]")?.focus({ preventScroll: true });
  };
  return (
    <>
      <div className="guess-view" data-reveal={card.reveal} data-out={guess ? "" : undefined}>
        {card.reveal === "dots" ? <Dots out={guess !== null} /> : <Pic picture={card.picture} />}
      </div>
      <div className="scrim deep" />
      <div aria-live="polite">
        {guess ? (
          <Words key="done" fresh={!before} kind={!card.answer ? `You saw ${guess.toLowerCase()}` : guess === card.answer ? "You got it" : `Not ${/ [A-Z]/.test(guess) ? guess : guess.toLowerCase()}`} {...card.done}>
            <WhyButton why={card.why} />
            <p className="note">{card.done.note ?? card.note}</p>
          </Words>
        ) : (
          <Words key="ask" kind={card.kind} light={card.light} bold={card.bold}>
            <div className="actions">
              {card.choices.map((choice) => (
                <button key={choice} data-act={choice} className="button glass" onClick={(e) => pick(choice, e.currentTarget)}>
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

function Video({ card, depth, active, calm, kept, onKeep }: { card: Of<"video">; depth: number; active: boolean; calm: boolean } & Keeps) {
  const video = useRef<HTMLVideoElement>(null);
  const [wanted, setWanted] = useState(!calm);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const after = kept === true;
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
        data-aside={card.picture.aside}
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
      <Turned
        card={card}
        after={after}
        onTurn={() => {
          if (after) {
            // back to how it began, from the first moment
            if (video.current) video.current.currentTime = 0;
            setWanted(!calm);
          }
          onKeep(!after);
        }}
      />
    </>
  );
}

/** The words of a card with another side to it, and the button that turns it over. */
function Turned({ card, after, onTurn }: { card: Of<"video" | "look" | "pair">; after: boolean; onTurn: () => void }) {
  // already turned when they came back to it, so the words are just there
  const [before, setBefore] = useState(after);
  if (before && !after) setBefore(false);
  const buttons = useRef<HTMLDivElement>(null);

  // two buttons can take two rows on a small phone, and the words sit above both
  useLayoutEffect(() => {
    const el = buttons.current!;
    const measure = () => el.parentElement!.style.setProperty("--switch", `${el.offsetHeight}px`);
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(el);
    return () => sizes.disconnect();
  }, [after]);

  return (
    <>
      <div aria-live="polite">
        <Words key={String(after)} fresh={after && !before} {...(after ? { ...card.after, kind: card.kind } : card)} />
      </div>
      <div className="actions film-switch" ref={buttons}>
        <button className="button glass" onClick={onTurn}>
          {after ? card.after.hide : card.after.show}
        </button>
        {after && <WhyButton why={card.why} />}
      </div>
    </>
  );
}

/** One place from two spots. */
function Look({ card, kept, onKeep }: { card: Of<"look"> } & Keeps) {
  const after = kept === true;
  return (
    <>
      <div className="before" data-on={after || undefined} aria-hidden={after}>
        <Pic picture={card.picture} />
      </div>
      <div className="after" data-on={after || undefined} aria-hidden={!after}>
        <Pic picture={card.after.picture} />
      </div>
      <div className="scrim clear" />
      <Turned card={card} after={after} onTurn={() => onKeep(!after)} />
    </>
  );
}

/** One photo, twice. The second slides over the first, to show they're the same. */
function Pair({ card, kept, onKeep }: { card: Of<"pair"> } & Keeps) {
  const after = kept === true;
  return (
    <>
      <div className="pair" data-on={after || undefined}>
        <Pic picture={card.picture} />
        <Pic picture={{ ...card.picture, alt: "The same photo again" }} />
      </div>
      <Turned card={card} after={after} onTurn={() => onKeep(!after)} />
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

/** The least room, in px, between the words and the line. */
const GAP = 28;
/** How much of the card the first picture gets: before a pick, and with either side picked. */
const SHARE = { none: 0.5, first: 0.6, second: 0.38 };

/** Puts the line where both halves' words clear it, whatever the screen and text size. */
function placeLine(poll: HTMLElement) {
  const [first, second] = [...poll.querySelectorAll<HTMLElement>(".half")];
  const words = (half: HTMLElement) => half.querySelector<HTMLElement>(".half-words")!;
  const label = poll.querySelector<HTMLElement>(".seam span");
  const side = poll.dataset.side as "first" | "second" | undefined;
  const all = poll.offsetHeight;
  const beside = second.offsetLeft > 0;

  // the words' height once the result is fully open, even while it's still opening
  const tall = (half: HTMLElement) => {
    const result = half.querySelector<HTMLElement>(".result")!;
    const last = result.firstElementChild!.lastElementChild as HTMLElement;
    const open = last.offsetTop + last.offsetHeight - half.querySelector<HTMLElement>(".picked")!.offsetTop;
    return words(half).offsetHeight - result.offsetHeight + (side ? open : 0);
  };

  // before a pick, a label sits on the line, half of it on each side. One drawing for both leaves room for "See why"
  const half = label ? label.offsetHeight / 2 + 12 : 0;
  const above = Math.max(GAP, half);
  const below = poll.dataset.one == null && !beside ? half || GAP : 64;

  let said = 0;
  let line = 0;
  let under = 0;
  // only when both halves can't fit otherwise: smaller titles first, then the rest
  for (const [fit, small] of [[1, 1], [0.88, 1], [0.76, 1], [0.7, 0.85], [0.64, 0.7], [0.56, 0.6]]) {
    poll.style.setProperty("--fit", `${fit}`);
    poll.style.setProperty("--small", `${small}`);
    said = words(first).offsetTop + tall(first);
    under = tall(second) + parseFloat(getComputedStyle(words(second)).bottom);
    const least = said + above;
    const most = all - under - below;
    line = Math.max(least, Math.min(all * SHARE[side ?? "none"], most));
    if (beside ? said + 16 <= all && under + 64 <= all : least <= most) break;
  }
  poll.style.setProperty("--line", `${Math.round(line)}px`);
  poll.style.setProperty("--said", `${Math.round(said)}px`);
  poll.style.setProperty("--under", `${Math.round(under)}px`);
  // one drawing for both gets smaller when there's little room between the words
  const room = all - under - 64 - said;
  poll.style.setProperty("--draw", `${Math.min(1, Math.max(0.5, room / (0.55 * poll.offsetWidth)))}`);
}

/** Counts up to `to` when `run` turns true. */
function Percent({ to, run }: { to: number; run: boolean }) {
  const el = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (!run) return;
    const write = (n: number) => (el.current!.textContent = `${Math.round(n)}%`);
    write(0);
    const count = animate(0, to, { delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.3, 1], onUpdate: write });
    return () => {
      count.stop();
      write(to);
    };
  }, [run, to]);
  return <span ref={el}>{to}%</span>;
}

function Poll({ card, calm, vote, onVote }: { card: Of<"poll">; calm: boolean; vote: string | null; onVote: (id: string) => void }) {
  const [first, second] = card.options;
  const side = vote === first.id ? "first" : vote === second.id ? "second" : undefined;
  const poll = useRef<HTMLDivElement>(null);
  // no counting on the way back to a poll that's already answered
  const [fresh, setFresh] = useState(vote === null);
  if (!fresh && vote === null) setFresh(true);

  useLayoutEffect(() => placeLine(poll.current!), [side]);
  useEffect(() => {
    const el = poll.current!;
    const sizes = new ResizeObserver(() => placeLine(el));
    // the words too: they change with the font and the text size
    for (const part of [el, ...el.querySelectorAll(".kind, .ask, .title, .picked, .fact-line, .seam span")]) sizes.observe(part);
    return () => sizes.disconnect();
  }, []);

  const half = (option: Option, where: "first" | "second") => (
    <button
      className={`half ${where}`}
      data-act={option.id}
      data-dark={option.dark}
      aria-pressed={vote === option.id}
      aria-label={option.bold}
      onClick={() => onVote(option.id)}
    >
      {!card.drawing && <Pic picture={option.picture} />}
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
                <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m3 8.6 3.2 3.2L13 4.8" />
                </svg>
              )}
              <span>
                {vote === option.id && "Your pick · "}
                <Percent to={option.share} run={fresh && !calm && side !== undefined} />
                {` · ${card.measure}`}
              </span>
            </span>
            <span className="fact-line">{option.fact}</span>
            {/* a button can't go inside a button, so this keeps its place */}
            {option.why && <span className="why-room" />}
          </span>
        </span>
      </span>
    </button>
  );
  return (
    <div ref={poll} className="poll" data-side={side} data-one={card.drawing && ""} role="group" aria-label={card.question}>
      {card.drawing && <Pic picture={card.drawing} />}
      {half(first, "first")}
      {side && <WhyButton why={first.why} className="button solid poll-why first" />}
      {half(second, "second")}
      {side && <WhyButton why={second.why} className="button solid poll-why second" />}
      <span className="seam" aria-hidden>
        {!side && <span>Tap one</span>}
      </span>
      {side && <WhyButton why={card.why} className="button solid poll-why both" />}
      <span className="sr-only" aria-live="polite">
        {side && `${card.options.map((o) => `${o.bold}, ${o.share}%. ${card.measure}. ${o.fact}`).join(" ")}`}
      </span>
    </div>
  );
}

/** A question with no right answer: somewhere to think out loud, and someone to ask. */
function Talk({ card, day, kept, onKeep }: { card: Of<"talk">; day: string } & Keeps) {
  const [sent, setSent] = useState<"copied" | "failed" | null>(null);
  const question = `${card.light} ${card.bold}`;

  const ask = async () => {
    const url = `${location.origin}/${day}`;
    if (navigator.share) {
      try {
        await navigator.share({ text: question, url });
        return;
      } catch (e) {
        // they closed the share sheet
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${question} ${url}`);
      setSent("copied");
    } catch {
      setSent("failed");
    }
  };

  return (
    <>
      <Pic picture={card.picture} />
      <div className="scrim deep" />
      <Words {...card}>
        <textarea
          className="take"
          rows={2}
          maxLength={280}
          placeholder={card.hint}
          aria-label="Your answer"
          value={typeof kept === "string" ? kept : ""}
          onFocus={() => kept === null && onKeep("")}
          onChange={(e) => onKeep(e.target.value)}
          // once someone is writing, a drag selects the words. Before that it still swipes the card
          onPointerDown={(e) => document.activeElement === e.currentTarget && e.stopPropagation()}
        />
        <div className="actions">
          <button className="button solid" aria-label="Ask someone this question" onClick={ask}>
            Ask
          </button>
          <WhyButton why={card.why} className="button glass" />
        </div>
        <p className="note" role="status">
          {sent === "copied" ? "Question copied. Paste it to someone." : sent === "failed" ? "That couldn’t be copied. Try asking out loud." : "Only you see what you write. It goes when you leave."}
        </p>
      </Words>
    </>
  );
}

/** One picture, changed a step at a time. */
function Steps({ card, kept, onKeep }: { card: Of<"steps"> } & Keeps) {
  const on = kept as number | null;
  const said = on === null ? card : card.steps[on];
  return (
    <>
      <Pic picture={card.picture} />
      {card.effect === "sink" && <Sink picture={card.picture} depth={on} />}
      <div className="scrim" />
      <Words kind={card.kind} light={said.light} bold={said.bold} detail={said.detail}>
        {/* See why is here from the start, or the steps would move from under a finger */}
        <div className="actions">
          {card.steps.map((step, i) => (
            <button key={step.label} data-act={i} className="button glass" aria-pressed={on === i} onClick={() => onKeep(i)}>
              {step.label}
            </button>
          ))}
          <WhyButton why={card.why} />
        </div>
        <p className="note">{card.note}</p>
      </Words>
      <p className="sr-only" aria-live="polite">
        {on !== null && `${said.light} ${said.bold} ${said.detail ?? ""}`}
      </p>
    </>
  );
}

type TurnProps = { card: Of<"turn">; here: boolean; moving: boolean } & Pick<Props, "photo" | "onPhoto"> & Keeps;

function Turn({ card, here, moving, photo, onPhoto, kept, onKeep }: TurnProps) {
  const [state, setState] = useState<"idle" | "opening" | "failed">("idle");
  const chosen = kept as number | null;
  /** Whether the photo makes its entrance: only when it's new, not on the way back to it. */
  const [fresh, setFresh] = useState(false);
  if (fresh && !here) setFresh(false);
  const said = !photo ? card : chosen === null ? card.done : card.choices![chosen];
  const asking = photo && card.choices;
  const why = !photo ? undefined : chosen === null ? card.why : card.choices?.[chosen].why;

  const choose = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setState("opening");
    try {
      await onPhoto(file);
      onKeep(null);
      setFresh(true);
      setState("idle");
    } catch {
      setState("failed");
    }
  };

  return (
    <>
      <Pic picture={card.picture} />
      <AnimatePresence initial={false}>
        {photo && (
          <motion.div
            key={photo}
            className="lake"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.3, 1] }}
          >
            {card.effect === "lake" && <Lake src={photo} moving={moving} />}
            {card.effect === "light" && <Light key={chosen} src={photo} moving={moving && fresh} />}
            {card.effect === "near" && <Near src={photo} moving={moving && fresh} />}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="scrim" />
      <Words kind={card.kind} light={said.light} bold={said.bold} detail={said.detail}>
        {asking && (
          <div className="actions">
            {asking.map((c, i) => (
              <button key={c.label} className="button glass" aria-pressed={chosen === i} onClick={() => {
                  setFresh(true);
                  onKeep(i);
                }}>
                {c.label}
              </button>
            ))}
            <WhyButton why={why} />
          </div>
        )}
        <div className="actions" data-quiet={asking ? "" : undefined}>
          {!photo && (
            <label className="button solid touch-only">
              Take a photo
              <input type="file" accept="image/*" capture="environment" onChange={choose} />
            </label>
          )}
          <label className={asking ? "again" : "button glass"}>
            {photo ? "Choose another" : "Choose a photo"}
            <input type="file" accept="image/*" data-act="photo" onChange={choose} />
          </label>
          {!asking && <WhyButton why={why} />}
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
