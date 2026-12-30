"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { eyeBus } from "@/lib/eye-bus";
import { useStill } from "@/lib/still";
import { Cards } from "./cards";
import { Chaos } from "./chaos";
import { Flock } from "./flock";
import { Grey } from "./grey";
import { RisingSound } from "./rising";
import { Sharks } from "./sharks";
import { Travel } from "./travel";
import { Vanish } from "./vanish";
import { Wind } from "./wind";

/** `say` is what a screen reader hears. `moves` marks the ones that are nothing without motion. */
const SURPRISES: { id: string; View: React.ComponentType; say: string; moves?: true }[] = [
  { id: "travel", View: Travel, say: "A live count of how far you’ve gone round the Sun since you opened this page." },
  { id: "grey", View: Grey, say: "An illusion. This bar is all one grey." },
  { id: "cards", View: Cards, say: "A shuffled deck. This order has almost certainly never existed before. There are more ways to shuffle a deck than atoms on Earth." },
  { id: "rising", View: RisingSound, say: "A sound to play. It never stops rising." },
  { id: "wind", View: Wind, say: "A website to visit: the wind, blowing round the whole world." },
  { id: "vanish", View: Vanish, say: "An illusion. Stare at the middle and the yellow dots disappear.", moves: true },
  { id: "sharks", View: Sharks, say: "Sharks are older than trees." },
  { id: "chaos", View: Chaos, say: "Two pendulums, let go a hair apart. They soon part ways." },
  { id: "flock", View: Flock, say: "A flock of starlings. No one’s in charge, yet thousands turn as one. Each bird follows about seven neighbours. Send a falcon through, and the flock closes up again." },
];
const COUNT = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/** One button. Every press is something else you didn't ask for. */
export function BigButton({ children }: { children: React.ReactNode }) {
  const still = useStill();
  const [n, setN] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const list = still ? SURPRISES.filter((s) => !s.moves) : SURPRISES;
  const now = list[n - 1];
  const over = n > list.length;

  const press = () => {
    const r = button.current!.getBoundingClientRect();
    eyeBus.current?.ripple(r.left + r.width / 2, r.top + r.height / 2);
    setN(over ? 1 : n + 1);
  };

  return (
    <section id="play" className="press" data-quiet data-on={n > 0 || undefined}>
      <div className="press-lead" inert={n > 0}>
        {children}
      </div>
      <p className="press-count" aria-hidden>
        {now && `${n} of ${list.length}`}
      </p>
      <p className="sr-only" role="status">
        {now ? `${now.say} ${n} of ${list.length}.` : over ? "That’s all of them." : ""}
      </p>
      <AnimatePresence mode="popLayout" initial={false}>
        {n > 0 && (
          <motion.div
            key={now?.id ?? "over"}
            className="surprise"
            initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: 0.42, ease: [0.23, 1, 0.32, 1] } }}
            exit={{ opacity: 0, scale: still ? 1 : 1.03, transition: { duration: 0.16 } }}
          >
            {now ? (
              <now.View />
            ) : (
              <div className="grid flex-1 place-content-center px-5 text-center">
                <p className="display-lg">
                  <span className="font-light">That&rsquo;s</span> all {COUNT[list.length]}.
                </p>
                <p className="body mx-auto mt-5 text-balance">whoa ends every day too. On purpose.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <button ref={button} type="button" className="big" onClick={press}>
        <span className="sr-only">{n ? (over ? "Start again" : "Next surprise") : "Surprise me"}</span>
        <span aria-hidden className="big-face">
          whoa
        </span>
        {n > 0 && <i key={n} aria-hidden className="big-ring" />}
      </button>
    </section>
  );
}
