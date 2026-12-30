"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";

/** How loud the recording is, from start to end. */
const LOUD = [6, 14, 19, 24, 26, 28, 24, 25, 32, 26, 24, 26, 31, 44, 66, 91, 100, 64, 30, 28, 28, 31, 27, 24, 22, 24, 23, 26, 26, 27, 29, 24, 22, 25, 26, 25, 24, 36, 22, 23, 24, 26, 23, 22, 24, 23, 25, 62, 19, 21, 16, 13, 12, 9, 6, 3];
const CHOICES = ["A whale", "A ship", "Ice"] as const;
const ANSWER = "Ice";

/** An eye that shuts while a sound plays, and opens on the answer. */
export function Listen({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const bars = useRef<HTMLSpanElement>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<"idle" | "playing" | "heard">("idle");
  const [failed, setFailed] = useState(false);
  const [pick, setPick] = useState<string | null>(null);

  useEffect(() => {
    const quiet = () => {
      audio.current?.pause();
      setState((s) => (s === "playing" ? "idle" : s));
    };
    const io = new IntersectionObserver(([e]) => !e.isIntersecting && quiet());
    const hidden = () => document.hidden && quiet();
    io.observe(box.current!);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", hidden);
      audio.current?.pause();
    };
  }, []);

  useEffect(() => {
    if (state !== "playing") return;
    let raf = 0;
    const lit = bars.current!.children;
    const tick = () => {
      const a = audio.current!;
      const at = (a.currentTime / (a.duration || 5.6)) * LOUD.length;
      for (let i = 0; i < lit.length; i++) lit[i].toggleAttribute("data-on", i <= at);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  const play = async () => {
    const a = (audio.current ??= new Audio("/play/bloop.mp3"));
    a.onended = () => setState("heard");
    a.currentTime = 0;
    setFailed(false);
    setState("playing");
    try {
      await a.play();
    } catch (e) {
      // pausing it on purpose lands here too
      if ((e as Error).name === "AbortError") return;
      setFailed(true);
      setState("idle");
    }
  };

  const shut = state !== "idle" && !pick;

  return (
    <section ref={box} className="wrap listen" data-quiet>
      {children}
      <div className="listen-eye" data-shut={shut || undefined}>
        <span aria-hidden className="live-eye live-eye-ring">
          <span className="live-eye-iris">
            {/* eslint-disable-next-line @next/next/no-img-element -- already loaded for the hero */}
            <img src="/eye/iris.webp" alt="" draggable={false} decoding="async" />
          </span>
          <span className="live-eye-lids">
            <i />
            <i />
          </span>
          <span ref={bars} className="listen-bars">
            {LOUD.map((v, i) => (
              <i key={i} style={{ height: `${Math.max(4, v)}%` }} />
            ))}
          </span>
        </span>
      </div>
      <div className="listen-end">
        {state === "idle" && !pick && (
          <>
            <Button variant="cream" size="xl" onClick={play}>
              <Play fill="currentColor" strokeWidth={0} />
              Play the sound
            </Button>
            {failed && <p className="body mt-4">It didn&rsquo;t play. Try once more.</p>}
          </>
        )}
        {state !== "idle" && !pick && (
          <div className="arrive">
            <p className="body mx-auto mb-4 text-foreground!">What made that?</p>
            <div className="flex flex-wrap justify-center gap-2">
              {CHOICES.map((c) => (
                <Button key={c} variant="glass" size="xl" onClick={() => setPick(c)}>
                  {c}
                </Button>
              ))}
            </div>
          </div>
        )}
        <div role="status">
          {pick && (
            <div className="arrive">
              <p className="display-md">
                <span className="font-light">{pick === ANSWER ? "Yes." : "No."}</span> Ice.
              </p>
              <p className="body mx-auto mt-4">
                An iceberg, cracking and breaking away from a glacier in Antarctica. Sensors more than 3,000 km apart picked it up. It&rsquo;s sped up 16 times here.
              </p>
            </div>
          )}
        </div>
        {pick && (
          <Button variant="glass" size="xl" className="arrive mt-6 h-11" onClick={play}>
            <Play fill="currentColor" strokeWidth={0} />
            Hear it again
          </Button>
        )}
      </div>
    </section>
  );
}
