"use client";

import { AnimatePresence, motion } from "motion/react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { Why } from "@/components/demo/day";
import { Diagram } from "@/components/demo/diagrams";

const Open = createContext<(why: Why) => void>(() => {});

/** Opens the explanation over whatever it's inside of. */
export function WhyButton({ why, className = "button solid" }: { why?: Why; className?: string }) {
  const open = useContext(Open);
  if (!why) return null;
  return (
    <button className={className} data-why aria-haspopup="true" onClick={() => open(why)}>
      See why
    </button>
  );
}

type Props = {
  /** It closes by itself when this turns false. */
  here: boolean;
  calm: boolean;
  onOpen?: () => void;
  /** Goes beside the button that closes it. */
  next?: React.ReactNode;
  children: React.ReactNode;
};

/** Gives an explanation the whole card, in full-size text, with the picture dark behind it. */
export function Explained({ here, calm, onOpen, next, children }: Props) {
  const [why, setWhy] = useState<Why | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  /** There's text below the edge. `past` is text above it. */
  const [more, setMore] = useState(false);
  const [past, setPast] = useState(false);
  const opened = useRef(false);
  if (why && !here) setWhy(null);

  useEffect(() => {
    if (why) {
      opened.current = true;
      page.current?.focus({ preventScroll: true });
    } else if (opened.current) {
      opened.current = false;
      if (here) body.current?.querySelector<HTMLElement>("[data-why]")?.focus({ preventScroll: true });
    }
  }, [why, here]);

  useEffect(() => {
    const el = words.current;
    if (!why || !el) return;
    const look = () => {
      setMore(el.scrollTop + el.clientHeight < el.scrollHeight - 16);
      setPast(el.scrollTop > 4);
    };
    const sizes = new ResizeObserver(look);
    sizes.observe(el);
    el.addEventListener("scroll", look, { passive: true });
    return () => {
      sizes.disconnect();
      el.removeEventListener("scroll", look);
    };
  }, [why]);

  return (
    <>
      <div ref={body} className="explained" data-open={why ? "" : undefined} inert={why !== null}>
        <Open
          value={(it) => {
            setWhy(it);
            onOpen?.();
          }}
        >
          {children}
        </Open>
      </div>
      <AnimatePresence>
        {why && (
          <motion.div
            ref={page}
            className="why"
            role="region"
            aria-label={why.ask}
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: calm ? 0.12 : 0.3 }}
            onKeyDown={(e) => {
              if (e.key !== "Escape") return;
              // only this closes, not the whole demo
              e.preventDefault();
              e.stopPropagation();
              setWhy(null);
            }}
          >
            <div ref={words} className="why-words" data-more={more ? "" : undefined} data-past={past ? "" : undefined}>
              <h4 className="why-ask">{why.ask}</h4>
              {why.diagram && <Diagram name={why.diagram} />}
              {why.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <div className="actions why-actions">
              {next}
              <button className="button glass" onClick={() => setWhy(null)}>
                Close
              </button>
              {more && (
                <button
                  className="why-more"
                  onClick={() => words.current?.scrollBy({ top: words.current.clientHeight * 0.7, behavior: calm ? "auto" : "smooth" })}
                >
                  More
                  <svg viewBox="0 0 12 12" aria-hidden>
                    <path d="M2 4.5 6 8.5 10 4.5" />
                  </svg>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
