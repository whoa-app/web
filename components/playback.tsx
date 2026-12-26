"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState, type RefObject } from "react";
import { Button } from "@/components/ui/button";

/** Plays while on screen. With reduced motion it waits to be asked. */
export function usePlayback(ref: RefObject<HTMLElement | null>) {
  const [asked, setAsked] = useState<boolean | null>(null);
  const [still, setStill] = useState(false);
  const [seen, setSeen] = useState(false);
  const wants = asked ?? !still;

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const io = new IntersectionObserver(([e]) => {
      setStill(query.matches);
      setSeen(e.isIntersecting);
    });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [ref]);

  return { wants, playing: wants && seen, toggle: () => setAsked(!wants) };
}

export function PlayToggle({ wants, name, onToggle }: { wants: boolean; name: string; onToggle: () => void }) {
  const Icon = wants ? Pause : Play;
  return (
    <Button variant="glass" className="mx-auto flex size-12" aria-label={`${wants ? "Pause" : "Play"} ${name}`} onClick={onToggle}>
      <Icon className={wants ? "size-4" : "ml-0.5 size-4"} fill="currentColor" strokeWidth={0} />
    </Button>
  );
}
