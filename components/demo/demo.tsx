"use client";

import { AnimatePresence, animate, motion, motionValue, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Ball, SOURCES as ballSources } from "@/components/demo/ball";
import { CardBody } from "@/components/demo/card-body";
import { Fact, SOURCES as factSources } from "@/components/demo/fact";
import { Finish } from "@/components/demo/finish";
import { Hello, SOURCES as helloSources } from "@/components/demo/hello";
import { Opening } from "@/components/demo/opening";
import { openPhoto } from "@/components/demo/photo";
import { loadPicture } from "@/components/demo/pictures";
import { Progress } from "@/components/demo/progress";
import { Squares, SOURCES as squaresSources } from "@/components/demo/squares";
import { StringOpening, SOURCES as stringSources } from "@/components/demo/string";
import { SwipeCard, type Leave } from "@/components/demo/swipe-card";
import { Deeper } from "@/components/demo/why";
import type { Card, Kept, Source, Swipe } from "@/components/demo/day";
import { days } from "@/components/demo/days";
import { eyeBus } from "@/lib/eye-bus";
import { current, localDate } from "@/lib/today";
import "./demo.css";

/** What comes before the cards. A new kind is a component here and a name in `day.ts`. `redo` takes it back to its start, once it's been told. */
const OPENINGS = {
  lift: { First: Fact, sources: factSources, redo: "See it again" },
  hello: { First: Hello, sources: helloSources, redo: "See it again" },
  squares: { First: Squares, sources: squaresSources, redo: "Start over" },
  ball: { First: Ball, sources: ballSources, redo: "Try again" },
  string: { First: StringOpening, sources: stringSources, redo: "See it again" },
};

const picturesOf = (card: Card) => {
  if (card.type === "poll") return card.options.map((o) => o.picture);
  return card.type === "video" || card.type === "look" ? [card.picture, card.after.picture] : [card.picture];
};
const labelOf = (card?: Card) => (card ? `${card.kind}: ${card.type === "poll" ? card.question : `${card.light} ${card.bold}`}` : "");

/** The button that takes a card back to how it first looked. Cards that turn over have their own. */
function redoOf(card: Card, kept: Kept, vote: string | null, photo: string | null) {
  if (card.type === "guess") return kept !== null && (card.answer ? "Try again" : "See it again");
  if (card.type === "poll") return vote !== null && "Pick again";
  if (card.type === "steps") return kept !== null && "Start over";
  return card.type === "turn" && photo !== null && "Remove photo";
}

/** The sources wait until nothing in them can give an answer away. */
function sourcesOf(card: Card, kept: Kept, vote: string | null) {
  const told = card.type === "poll" ? vote !== null : card.type === "guess" || card.type === "steps" ? kept !== null : card.type === "video" || card.type === "look" || card.type === "pair" ? kept === true : true;
  return told ? card.sources : null;
}

type Props = {
  /** A day in `days/`. It has to stay the same while this is on screen. */
  day: string;
  /** Whether anyone can see it. The day opens the first time this is true. */
  active: boolean;
  /** Set when it fills the screen. */
  onClose?: () => void;
};

/** A day, playable. Nothing here is saved or sent: closing the page forgets it. */
export function Demo({ day: id, active, onClose }: Props) {
  const day = days[id];
  const { cards } = day;
  const first = day.opening && OPENINGS[day.opening];
  // decided once, so midnight doesn't change the words while someone is in here
  const [label] = useState(() => {
    const now = current(Object.values(days), localDate());
    return now.day.id !== id ? "Another day" : now.today ? "Today" : "The latest";
  });
  const calm = useReducedMotion() ?? false;
  const [swipes, setSwipes] = useState<Swipe[]>([]);
  const [vote, setVote] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  /** The theme, then a fact to begin with, then the cards. */
  const [stage, setStage] = useState<"theme" | "fact" | "cards">("theme");
  const opening = stage !== "cards";
  const [begun, setBegun] = useState(active);
  const [hint, setHint] = useState(true);
  /** Cards that have finished flying away. */
  const [gone, setGone] = useState(0);
  /** What's been done on each card, by its place. The vote and the photo have their own. */
  const [kept, setKept] = useState<Record<number, Kept>>({});
  /** Cards brought back: how many times, and the side each came from. */
  const [returned, setReturned] = useState<Record<number, { times: number; from: 1 | -1 }>>({});
  const [said, setSaid] = useState("");
  /** The opening has shown what it had to, and how many times it's been started over. */
  const [told, setTold] = useState(false);
  const [round, setRound] = useState(0);
  const [deeper, setDeeper] = useState<Source[] | null>(null);
  if (active && !begun) setBegun(true);

  const index = swipes.length;
  const finished = index >= cards.length;

  const at = finished || opening ? undefined : cards[index];
  const atKept = kept[index] ?? null;
  const redo = stage === "fact" ? told && first?.redo : at && redoOf(at, atKept, vote, photo);
  const sources = (stage === "fact" ? told && first?.sources : at && sourcesOf(at, atKept, vote)) || null;
  if (deeper && deeper !== sources) setDeeper(null);

  const leave = useRef<Leave | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  /** How far each waiting card has come forward, from 0 to 1. */
  const [lifts] = useState(() => cards.map((_, i) => motionValue(i === 0 ? 1 : 0)));
  /** How far the card in hand is pulled to the right. */
  const pull = useMotionValue(0);
  const badge = useTransform(pull, [10, 45], [0, 1]);
  const close = useTransform(badge, (b) => 1 - b);

  // everything is fetched up front, in the order it will be seen
  useEffect(() => {
    let on = true;
    (async () => {
      for (const card of cards) {
        await Promise.all(picturesOf(card).map(loadPicture));
        if (!on) return;
      }
    })();
    return () => {
      on = false;
    };
  }, [cards]);

  const addPhoto = useCallback(async (file: File) => {
    const blob = await openPhoto(file);
    setPhoto((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(blob);
    });
  }, []);

  const swiped = useCallback(
    (i: number, swipe: Swipe) => {
      setSwipes((all) => (all.length === i ? [...all, swipe] : all));
      if (swipe !== "next") setHint(false);
      setSaid(swipe === "next" ? labelOf(cards[i + 1]) : swipe === "whoa" ? "Whoa." : "Passed.");
      const next = lifts[i + 1];
      if (next) animate(next, 1, calm ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 });
      if (swipe === "whoa") {
        navigator.vibrate?.(12);
        pull.set(60);
        animate(pull, 0, { delay: 0.5, duration: 0.3, ease: "easeOut" });
      } else {
        pull.set(0);
      }
    },
    [calm, cards, lifts, pull],
  );

  const back = useCallback(() => {
    const to = index - 1;
    setSaid(to < 0 ? "" : labelOf(cards[to]));
    if (to < 0) {
      setStage(first ? "fact" : "theme");
      return;
    }
    // the card in hand steps back again, as the one before it comes in
    lifts.slice(index).forEach((lift, i) => {
      lift.stop();
      if (i) lift.set(0);
    });
    pull.stop();
    pull.set(0);
    setReturned((all) => ({ ...all, [to]: { times: (all[to]?.times ?? 0) + 1, from: swipes[to] === "whoa" ? 1 : -1 } }));
    setGone((g) => Math.min(g, to));
    setSwipes((all) => all.slice(0, to));
  }, [first, cards, index, lifts, pull, swipes]);

  // the next card takes focus, so a keyboard or screen reader carries on from there
  const last = useRef(index);
  useEffect(() => {
    const swiped = last.current !== index;
    last.current = index;
    // the opening moves on by itself, which mustn't take focus from the rest of the page
    if (stage === "theme" || !(swiped || onClose || frame.current?.contains(document.activeElement))) return;
    // someone stepping through with the arrows can keep going
    if (stage === "cards" && document.activeElement?.closest(".steps")) return;
    frame.current?.querySelector<HTMLElement>(stage === "fact" ? "[data-start]" : "[data-current]")?.focus({ preventScroll: true });
  }, [index, stage, onClose]);

  // starting over gives the focus back to what was pressed the first time
  const refocus = useRef<string | null>(null);
  useEffect(() => {
    if (refocus.current === null) return;
    const acts = [...(frame.current?.querySelectorAll<HTMLElement>(stage === "fact" ? "[data-start]" : "[data-current] [data-act]") ?? [])];
    (acts.find((el) => el.dataset.act === refocus.current) ?? acts[0])?.focus({ preventScroll: true });
    refocus.current = null;
  });
  const startOver = () => {
    setSaid("Back to the start.");
    refocus.current = at?.type === "turn" ? "photo" : String(at?.type === "poll" ? vote : atKept);
    if (stage === "fact") {
      setRound((n) => n + 1);
      return;
    }
    if (at?.type === "poll") setVote(null);
    if (at?.type === "turn") {
      setPhoto((old) => {
        if (old) URL.revokeObjectURL(old);
        return null;
      });
    }
    setKept((all) => ({ ...all, [index]: null }));
  };

  const deeperButton = useRef<HTMLButtonElement>(null);
  const closeDeeper = () => {
    setDeeper(null);
    requestAnimationFrame(() => deeperButton.current?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    if (opening || !active || deeper) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target instanceof HTMLTextAreaElement) return;
      const isBack = e.key === "Backspace";
      if (!isBack && (finished || (e.key !== "ArrowRight" && e.key !== "ArrowLeft"))) return;
      // the arrows are only the demo's while nothing else on the page is using them
      const at = document.activeElement;
      if (at && at !== document.body && !frame.current?.contains(at)) return;
      // it still deletes, in the email field
      if (isBack && at instanceof HTMLInputElement && at.type !== "file") return;
      e.preventDefault();
      if (isBack) back();
      else leave.current?.(e.key === "ArrowRight" ? "whoa" : "pass");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [opening, finished, active, deeper, back]);

  // on a touch screen, focus moves unseen until a key is pressed
  useEffect(() => {
    const el = frame.current;
    if (!el || !matchMedia("(hover: none)").matches) return;
    el.dataset.touch = "";
    const onKey = () => delete el.dataset.touch;
    window.addEventListener("keydown", onKey, { once: true });
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // the big eye behind the page pauses while a card is moving
  useEffect(() => pull.on("change", () => eyeBus.current?.rest(160)), [pull]);

  const again = () => {
    lifts.forEach((l, i) => l.set(i === 0 ? 1 : 0));
    setGone(0);
    setSwipes([]);
    setVote(null);
    setKept({});
    setReturned({});
    setSaid("");
  };

  return (
      <div className="demo" ref={frame} data-full={onClose ? "" : undefined}>
        <Finish cards={cards} on={finished} swipes={swipes} vote={vote} photo={photo} calm={calm} onAgain={again} />

        <motion.div
          className="cards"
          initial={false}
          animate={opening ? (calm ? { opacity: 0 } : { y: "101%" }) : { y: 0, opacity: 1 }}
          transition={{ duration: calm ? 0.3 : 0.75, ease: [0.22, 1, 0.3, 1] }}
          inert={opening || deeper !== null}
        >
          {cards.map((card, i) => {
            const depth = i - index;
            if (i < gone || depth > 2) return null;
            return (
              <SwipeCard
                key={`${i} ${returned[i]?.times ?? 0}`}
                from={returned[i]?.from}
                depth={depth}
                label={labelOf(card)}
                lift={lifts[i]}
                nextLift={lifts[i + 1]}
                pull={pull}
                calm={calm}
                nudge={hint && depth === 0 && !opening && active && kept[i] === undefined}
                leaveRef={leave}
                onSwipe={(swipe) => swiped(i, swipe)}
                onGone={() => setGone((g) => Math.max(g, i + 1))}
              >
                <CardBody
                  card={card}
                  day={id}
                  depth={opening ? depth + 1 : depth}
                  active={active}
                  calm={calm}
                  vote={vote}
                  onVote={setVote}
                  photo={photo}
                  onPhoto={addPhoto}
                  kept={kept[i] ?? null}
                  onKeep={(it) => setKept((all) => ({ ...all, [i]: it }))}
                />
              </SwipeCard>
            );
          })}
        </motion.div>

        <AnimatePresence>
          {stage === "theme" && begun && <Opening key="theme" day={day} label={label} calm={calm} onDone={() => setStage(first ? "fact" : "cards")} />}
          {stage === "fact" && first && (
            <div key="fact" inert={deeper !== null}>
              <first.First key={round} active={active} calm={calm} next="Show me more" onTold={setTold} onDone={() => setStage("cards")} />
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>{deeper && <Deeper sources={deeper} calm={calm} onClose={closeDeeper} />}</AnimatePresence>

        <div className="chrome">
          <span className="wordmark" aria-hidden>
            whoa
          </span>
          <Progress count={cards.length} swipes={swipes} shown={!opening && !finished} />
          {onClose && (
            <motion.button className="close" style={{ opacity: close }} onClick={onClose} aria-label="Close the demo">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                <path d="m5.5 5.5 13 13m0-13-13 13" />
              </svg>
            </motion.button>
          )}
          <motion.span className="badge glass" style={{ opacity: badge }} aria-hidden>
            whoa
          </motion.span>
        </div>

        <AnimatePresence>
          {(!opening || redo || sources) && (
            <motion.div
              key={stage}
              className="steps"
              data-deeper={deeper ? "" : undefined}
              initial={{ opacity: 0, visibility: "hidden" }}
              animate={{ opacity: 1, visibility: "visible", transition: { delay: 0.6, duration: 0.4 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              {!opening && (
                <button className="step" aria-label="Previous" aria-keyshortcuts="Backspace" onClick={back}>
                  <Chevron d="m14.5 5.5-6.5 6.5 6.5 6.5" />
                </button>
              )}
              {!opening && !finished && (
                <button className="step" aria-label="Next" onClick={() => leave.current?.("next")}>
                  <Chevron d="m9.5 5.5 6.5 6.5-6.5 6.5" />
                </button>
              )}
              {redo && (
                <button className="redo" onClick={startOver}>
                  {redo}
                </button>
              )}
              {sources && (
                <button ref={deeperButton} className="go-deeper" aria-expanded={deeper !== null} onClick={() => setDeeper(sources)}>
                  Go deeper
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {hint && !opening && !finished && !redo && !deeper && (
            <motion.p
              className="hint"
              data-short={sources ? "" : undefined}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 1.1, duration: 0.5 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <span className="touch-only">Swipe right for whoa<i>, left to pass</i></span>
              <span className="mouse-only">Drag right for whoa<i>, left to pass</i></span>
            </motion.p>
          )}
        </AnimatePresence>
      <p className="sr-only" aria-live="polite">
        {finished ? "That’s your daily whoa." : said}
      </p>
      </div>
  );
}

function Chevron({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}
