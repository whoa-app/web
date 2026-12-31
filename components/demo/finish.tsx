"use client";

import { motion } from "motion/react";
import { SIZES, srcOf, srcSetOf } from "@/components/demo/pictures";
import type { Card, Picture, Swipe } from "@/components/demo/day";
import { WaitlistForm } from "@/components/waitlist";

const TALL = [74, 100, 86, 66, 92];
const SHORT = [20, 27, 17, 24, 21];

type Props = { cards: Card[]; on: boolean; swipes: Swipe[]; vote: string | null; photo: string | null; calm: boolean; onAgain: () => void };

/** The day's cards, standing together as a skyline. A whoa is a tall one. */
export function Finish({ cards, on, swipes, vote, photo, calm, onAgain }: Props) {
  return (
    <section className="finish" inert={!on} data-current={on || undefined} tabIndex={-1} aria-label="That’s your daily whoa">
      <div className="slabs" aria-hidden>
        {cards.map((card, i) => {
          const whoa = swipes[i] === "whoa";
          const picture: Picture | null =
            card.type === "poll" ? (card.options.find((o) => o.id === vote) ?? card.options[0]).picture : card.type === "turn" ? null : card.picture;
          const empty = card.type === "turn" && !photo;
          return (
            <div key={card.type} className="slab" style={{ height: `${(whoa ? TALL : SHORT)[i % 5]}%` }}>
              {on && (
                <motion.div
                  className={empty ? "slab-face empty" : "slab-face"}
                  initial={calm ? { opacity: 0 } : { y: "102%" }}
                  animate={calm ? { opacity: 1 } : { y: 0 }}
                  transition={calm ? { duration: 0.4 } : { type: "spring", stiffness: 95, damping: 17, delay: 0.18 + i * 0.075 }}
                >
                  {!empty && (
                    // eslint-disable-next-line @next/next/no-img-element -- already the right sizes and format
                    <img
                      src={picture ? srcOf(picture) : photo!}
                      srcSet={picture ? srcSetOf(picture) : undefined}
                      sizes={SIZES}
                      alt=""
                      style={{ objectPosition: picture?.focus }}
                    />
                  )}
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
      <motion.div
        className="finish-words"
        initial={false}
        animate={on ? { opacity: 1, y: 0 } : { opacity: 0, y: calm ? 0 : 14 }}
        transition={on ? { duration: 0.7, delay: calm ? 0.1 : 0.75, ease: [0.22, 1, 0.3, 1] } : { duration: 0 }}
      >
        <h3 className="title">
          That’s your <b>daily whoa.</b>
        </h3>
        <p className="detail">
          This was a preview.{" "}
          <button className="again" onClick={onAgain}>
            Play it again
          </button>{" "}
          or be there for the real thing.
        </p>
        <WaitlistForm className="demo-join" />
      </motion.div>
    </section>
  );
}
