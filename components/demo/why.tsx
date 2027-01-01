"use client";

import { AnimatePresence, motion } from "motion/react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { Source, Why } from "@/components/demo/day";
import { Diagram } from "@/components/demo/diagrams";

const Open = createContext<(why: Why) => void>(() => {});

/** Opens the explanation over whatever it's inside of. */
export function WhyButton({ why, className = "button solid" }: { why?: Why; className?: string }) {
  const open = useContext(Open);
  if (!why) return null;
  return (
    <button className={className} data-why aria-haspopup="true" onClick={() => open(why)}>
      {why.label ?? "See why"}
    </button>
  );
}

type Props = {
  /** It closes by itself when this turns false. */
  here: boolean;
  calm: boolean;
  onOpen?: () => void;
  children: React.ReactNode;
};

/** Gives an explanation the whole card, in full-size text, with the picture dark behind it. */
export function Explained({ here, calm, onOpen, children }: Props) {
  const [why, setWhy] = useState<Why | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  if (why && !here) setWhy(null);

  useEffect(() => {
    if (why) {
      opened.current = true;
    } else if (opened.current) {
      opened.current = false;
      if (here) body.current?.querySelector<HTMLElement>("[data-why]")?.focus({ preventScroll: true });
    }
  }, [why, here]);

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
          <Page key="why" title={why.ask} calm={calm} onClose={() => setWhy(null)}>
            <Diagram name={why.diagram} />
            {why.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </Page>
        )}
      </AnimatePresence>
    </>
  );
}

/** Where a card's facts come from, for anyone who wants more. */
export function Deeper({ sources, calm, onClose }: { sources: Source[]; calm: boolean; onClose: () => void }) {
  return (
    <Page className="why deeper" title="Go deeper" calm={calm} onClose={onClose}>
      <ul>
        {sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              <b>
                {s.title}
                <svg viewBox="0 0 16 16" aria-hidden>
                  <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
                </svg>
              </b>
              <span>
                {s.by} · {s.why}
              </span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </Page>
  );
}

type PageProps = { className?: string; title: string; calm: boolean; onClose: () => void; children: React.ReactNode };

/** Words over everything, which scroll when they don't fit, and the button back. */
function Page({ className = "why", title, calm, onClose, children }: PageProps) {
  const page = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  /** There's text below the edge. `past` is text above it. */
  const [more, setMore] = useState(false);
  const [past, setPast] = useState(false);

  useEffect(() => page.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    const el = words.current;
    if (!el) return;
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
  }, []);

  return (
    <motion.div
      ref={page}
      className={className}
      role="region"
      aria-label={title}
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
        onClose();
      }}
    >
      <div ref={words} className="why-words" data-more={more ? "" : undefined} data-past={past ? "" : undefined}>
        <h4 className="why-ask">{title}</h4>
        {children}
      </div>
      <div className="actions why-actions">
        <button className="button glass" onClick={onClose}>
          Go back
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
  );
}
