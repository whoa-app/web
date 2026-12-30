"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Say } from "./say";
import { CREAM, Sketch, type Make, type SketchHandle } from "./sketch";

const VOICES = 9;
/** Seconds to climb one octave. */
const CLIMB = 11;
const loud = (x: number) => Math.exp(-(((x - 0.45) / 0.2) ** 2));

/** Shepard's illusion: notes an octave apart climb together, fading in at the bottom and out at the top. */
class Rising {
  private ac = new AudioContext();
  private out = this.ac.createGain();
  private voices = Array.from({ length: VOICES }, () => {
    const osc = this.ac.createOscillator();
    const gain = this.ac.createGain();
    gain.gain.value = 0;
    osc.connect(gain).connect(this.out);
    osc.start();
    return { osc, gain, at: 0 };
  });

  constructor() {
    this.out.gain.value = 0;
    this.out.connect(this.ac.destination);
    void this.ac.resume();
    this.out.gain.linearRampToValueAtTime(0.2, this.ac.currentTime + 0.5);
  }

  set(climb: number) {
    const now = this.ac.currentTime;
    this.voices.forEach((v, i) => {
      const at = ((i + climb) % VOICES) / VOICES;
      const hz = 27.5 * 2 ** (at * VOICES);
      if (at < v.at) v.osc.frequency.setValueAtTime(hz, now);
      else v.osc.frequency.setTargetAtTime(hz, now, 0.02);
      v.gain.gain.setTargetAtTime(loud(at), now, 0.02);
      v.at = at;
    });
  }

  stop() {
    const now = this.ac.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(0, now, 0.05);
    setTimeout(() => void this.ac.close(), 350);
  }
}

export function RisingSound() {
  const sound = useRef<Rising | null>(null);
  const run = useRef<SketchHandle>(null);
  const [on, setOn] = useState(false);

  const [make] = useState((): Make => ({ still }) => {
    let climb = 0.35;
    return {
      draw(ctx, w, h, _, dt) {
        const playing = !!sound.current;
        if (playing) {
          climb += dt / CLIMB;
          sound.current!.set(climb);
        }
        const seen = still ? 0.35 : climb;
        ctx.clearRect(0, 0, w, h);
        const many = VOICES * 3;
        for (let i = 0; i < many; i++) {
          const at = (((i / 3 + seen) % VOICES) + VOICES) % VOICES / VOICES;
          const l = Math.exp(-(((at - 0.5) / 0.23) ** 2));
          const wide = Math.min(w * 0.86, 620) * (0.12 + 0.88 * l);
          ctx.fillStyle = `rgba(${CREAM},${(playing ? 1 : 0.8) * l * (i % 3 ? 0.5 : 1)})`;
          ctx.fillRect((w - wide) / 2, h * (1 - at) - 1, wide, i % 3 ? 1 : 1 + 6 * l);
        }
      },
    };
  });

  useEffect(() => {
    const stop = () => {
      sound.current?.stop();
      sound.current = null;
      setOn(false);
    };
    const hidden = () => document.hidden && stop();
    document.addEventListener("visibilitychange", hidden);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      sound.current?.stop();
      sound.current = null;
    };
  }, []);

  // scrolling away stops it
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!on) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) return;
      sound.current?.stop();
      sound.current = null;
      setOn(false);
    });
    io.observe(box.current!);
    // with reduced motion the drawing stands still, so something else has to keep the notes climbing
    const t0 = performance.now();
    const keep = matchMedia("(prefers-reduced-motion: reduce)").matches ? setInterval(() => sound.current?.set(0.35 + (performance.now() - t0) / 1000 / CLIMB), 30) : 0;
    return () => {
      io.disconnect();
      clearInterval(keep);
    };
  }, [on]);

  const toggle = () => {
    if (on) {
      sound.current?.stop();
      sound.current = null;
    } else sound.current = new Rising();
    setOn(!on);
    run.current?.wake();
  };

  return (
    <>
      <div ref={box} className="surprise-stage">
        <Sketch make={make} handle={run} />
      </div>
      <Say title="This sound never stops rising." sub="New notes fade in underneath as the top ones fade out.">
        <Button variant="glass" size="xl" className="h-11" onClick={toggle}>
          {on ? <Pause fill="currentColor" strokeWidth={0} /> : <Play fill="currentColor" strokeWidth={0} />}
          {on ? "Stop" : "Hear it"}
        </Button>
      </Say>
    </>
  );
}
