"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useStill } from "@/lib/still";

/** Every answer comes from somewhere else on this page, and is sourced in lib/credits.ts. */
const ASKED = [
  { q: "are sharks older than trees", a: "Yes." },
  { q: "who’s in charge of all those starlings", a: "Nobody." },
  { q: "how long is a day on venus", a: "Longer than its year." },
  { q: "are there more ways to shuffle a deck than atoms on earth", a: "Yes." },
];
const LONGEST = ASKED.reduce((a, b) => (b.q.length > a.length ? b.q : a), "");
/** The one left in the box, answered, when the line lands. */
const LEFT = 1;

/** Searches nobody would make, typed out and answered. Then the line lands under them. */
export function Search() {
  const still = useStill();
  const box = useRef<HTMLElement>(null);
  const line = useRef<HTMLHeadingElement>(null);
  /** Goes up whenever something new takes over the typing. */
  const turn = useRef(0);
  const next = useRef(LEFT + 1);
  const [typed, setTyped] = useState("");
  const [answer, setAnswer] = useState("");
  const [landed, setLanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [spoken, setSpoken] = useState("");

  /** Types `text` over whatever is there. False if something else took over. */
  const type = useCallback(async (text: string, mine: number) => {
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
    for (let i = 1; i <= text.length; i++) {
      if (turn.current !== mine) return false;
      setTyped(text.slice(0, i));
      // a beat between words, like fingers have
      await wait(text[i - 1] === " " ? 62 : 24 + ((i * 7) % 5) * 5);
    }
    await wait(260);
    return turn.current === mine;
  }, []);

  const wipe = useCallback(async (from: string, mine: number) => {
    setAnswer("");
    for (let i = from.length; i >= 0; i -= 2) {
      if (turn.current !== mine) return false;
      setTyped(from.slice(0, i));
      await new Promise((done) => setTimeout(done, 13));
    }
    setTyped("");
    return turn.current === mine;
  }, []);

  useEffect(() => {
    if (still) return;
    const turns = turn;
    let begun = false;
    let over = false;
    const land = () => {
      if (over) return;
      over = begun = true;
      turns.current++;
      setTyped(ASKED[LEFT].q);
      setAnswer(ASKED[LEFT].a);
      setLanded(true);
    };
    const run = async () => {
      const mine = ++turn.current;
      const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
      const { q, a } = ASKED[0];
      if (!(await type(q, mine))) return;
      setAnswer(a);
      await wait(450);
      if (!(await wipe(q, mine))) return;
      if (!(await type(ASKED[LEFT].q, mine))) return;
      setAnswer(ASKED[LEFT].a);
      await wait(120);
      if (turn.current === mine) land();
    };
    const start = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || begun) return;
      begun = true;
      void run();
    }, { rootMargin: "0px 0px -18% 0px" });
    // someone scrolling past doesn't have to wait: it skips to the end
    const passing = new IntersectionObserver(([e]) => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) land();
    }, { rootMargin: "0px 0px -58% 0px" });
    start.observe(box.current!.querySelector(".search-line")!);
    passing.observe(line.current!);
    return () => {
      turns.current++;
      start.disconnect();
      passing.disconnect();
    };
  }, [still, type, wipe]);

  const another = async () => {
    const mine = ++turn.current;
    const { q, a } = ASKED[next.current % ASKED.length];
    next.current++;
    setSpoken(`${q}? ${a}`);
    if (still) {
      setTyped(q);
      setAnswer(a);
      return;
    }
    setBusy(true);
    if ((await wipe(typed, mine)) && (await type(q, mine))) setAnswer(a);
    if (turn.current === mine) setBusy(false);
  };

  // nothing moves: the search is just there, already answered
  const shown = still && !typed ? ASKED[LEFT] : { q: typed, a: answer };
  return (
    <section ref={box} className="wrap search" data-landed={landed || still || undefined}>
      <div className="search-box">
        <p className="search-line" aria-hidden>
          <span className="search-room">{LONGEST}</span>
          <span>
            {shown.q}
            <i data-busy={busy || undefined} />
          </span>
        </p>
        <div className="search-foot">
          <p className="search-answer" aria-hidden data-on={shown.a ? "" : undefined}>
            {shown.a}
          </p>
          <Button variant="glass" size="xl" className="search-more" onClick={another}>
            Another
            <span className="sr-only"> odd question</span>
          </Button>
        </div>
        <p className="sr-only">Are sharks older than trees? Yes. Who’s in charge of all those starlings? Nobody.</p>
        <p className="sr-only" role="status">
          {spoken}
        </p>
      </div>
      <h2 ref={line} className="display-lg search-say">
        <span className="font-light">You&rsquo;d never look that up.</span> <span>That&rsquo;s the fun.</span>
      </h2>
    </section>
  );
}
