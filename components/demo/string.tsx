"use client";

import { animate, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Words } from "@/components/demo/card-body";
import type { Source, Why } from "@/components/demo/day";
import { Explained, WhyButton } from "@/components/demo/why";

type Props = { active: boolean; calm: boolean; next: string; onTold: (told: boolean) => void; onDone: () => void };

const WHY: Why = {
  label: "Why higher",
  ask: "Why does half sound higher?",
  diagram: "musicString",
  lines: [
    "Pluck a string and it shakes back and forth, too fast to count. That shaking is the sound.",
    "A short string shakes faster, like a short swing. Half as long shakes twice as fast.",
    "Twice as fast sounds like the same note, only higher. Musicians call that an octave.",
    "Half the string. Twice the shake.",
  ],
};

export const SOURCES: Source[] = [
  { title: "Play with real string lengths", by: "Chrome Music Lab", why: "Pluck them and hear the change", url: "https://musiclab.chromeexperiments.com/Strings/" },
  { title: "Make a harp from one string", by: "Exploratorium", why: "Try this at home, with your own head", url: "https://www.exploratorium.edu/snacks/head-harp" },
];

const LEAST = 25;
const keep = (n: number) => Math.round(Math.min(100, Math.max(LEAST, n)));

/** What happens when a string gets shorter? Drag its end, and listen. */
export function StringOpening({ active, calm, next, onTold, onDone }: Props) {
  const [length, setLength] = useState(100);
  const [done, setDone] = useState(false);
  const [touched, setTouched] = useState(false);
  const [playing, setPlaying] = useState<"full" | "yours" | null>(null);
  const held = useRef<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [soundError, setSoundError] = useState("");
  const start = useRef<HTMLButtonElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const tones = useRef<{ tone: OscillatorNode; gain: GainNode }[]>([]);
  const session = useRef(0);

  const stop = useCallback(() => {
    session.current += 1;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    tones.current.forEach(({ tone, gain }) => {
      const now = gain.context.currentTime;
      const level = gain.gain.value;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(level, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.03);
      tone.stop(now + 0.035);
    });
    tones.current = [];
    setPlaying(null);
  }, []);

  useEffect(() => stop, [active, stop]);

  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop();
    };
    window.addEventListener("pagehide", stop);
    document.addEventListener("visibilitychange", hide);
    return () => {
      stop();
      const context = audio.current;
      audio.current = null;
      void context?.close();
      window.removeEventListener("pagehide", stop);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [stop]);

  useEffect(() => {
    if (done) start.current?.focus({ preventScroll: true });
  }, [done]);

  useEffect(() => onTold(done), [done, onTold]);

  // a small pull, once, to show that it moves
  useEffect(() => {
    if (!active || calm || touched) return;
    const nudge = animate(100, [100, 88, 100], { delay: 1.2, duration: 1.3, ease: "easeInOut", onUpdate: (n) => setLength(keep(n)) });
    return () => nudge.stop();
  }, [active, calm, touched]);

  // then it slides to half by itself
  const slide = useRef<ReturnType<typeof animate> | null>(null);
  useEffect(() => () => slide.current?.stop(), []);

  const play = () => {
    if (playing) {
      stop();
      return;
    }
    stop();
    setSoundError("");
    const context = audio.current ?? new AudioContext();
    audio.current = context;
    const token = session.current;
    setPlaying("full");
    void context.resume().then(() => {
      if (token !== session.current) return;
      const now = context.currentTime;
      [220, 22000 / length].forEach((frequency, i) => {
        const tone = context.createOscillator();
        const gain = context.createGain();
        const at = now + i * 0.85;
        tone.frequency.value = frequency;
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(0.15, at + 0.03);
        gain.gain.setValueAtTime(0.15, at + 0.57);
        gain.gain.linearRampToValueAtTime(0, at + 0.6);
        tone.connect(gain).connect(context.destination);
        tone.onended = () => {
          tone.disconnect();
          gain.disconnect();
          tones.current = tones.current.filter((item) => item.tone !== tone);
        };
        tones.current.push({ tone, gain });
        tone.start(at);
        tone.stop(at + 0.62);
      });
      timers.current = [setTimeout(() => setPlaying("yours"), 850), setTimeout(stop, 1550)];
    }).catch((error: unknown) => {
      stop();
      setSoundError("Sound could not start. You can still see the change.");
      console.error("Music opening audio could not start", error);
    });
  };

  const reveal = () => {
    stop();
    setTouched(true);
    setDone(true);
    slide.current = animate(length, 50, { duration: calm ? 0 : 0.9, ease: [0.6, 0, 0.1, 1], onUpdate: (n) => setLength(keep(n)) });
  };
  const change = (n: number) => {
    stop();
    setTouched(true);
    setLength(keep(n));
  };
  /** Where a finger is along the string, as a percentage. */
  const reach = (e: React.PointerEvent<SVGSVGElement>) =>
    (new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse()).x - 20) / 2.4;
  const end = 20 + length * 2.4;
  const to = playing === "full" ? 260 : end;

  return (
    <motion.div className="fact music-string" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Explained here={active} calm={calm} onOpen={stop}>
        <div className="string-instrument">
          <svg
            className="diagram"
            viewBox="0 0 280 135"
            data-playing={playing && !calm ? "" : undefined}
            data-done={done || undefined}
            onPointerDown={(e) => {
              if (done || !e.isPrimary) return;
              setTouched(true);
              e.currentTarget.setPointerCapture(e.pointerId);
              held.current = length - reach(e);
            }}
            onPointerMove={(e) => {
              if (held.current !== null && !done) change(held.current + reach(e));
            }}
            onPointerUp={() => (held.current = null)}
            onPointerCancel={() => (held.current = null)}
          >
            <path className="d-line" d="M20 48V90M260 48V90" />
            <path className="d-dash" d="M20 69H260" strokeOpacity=".45" />
            <path className="d-red string-note" d={`M20 69Q${(20 + to) / 2} ${playing ? 55 : 69} ${to} 69`} />
            <g
              role="slider"
              aria-label="Length of the string"
              aria-valuemin={LEAST}
              aria-valuemax={100}
              aria-valuenow={length}
              aria-valuetext={`${length}% of the full length`}
              aria-disabled={done}
              tabIndex={done ? -1 : 0}
              className="string-end"
              transform={`translate(${end} 69)`}
              onKeyDown={(e) => {
                const step = ({ ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5 } as Record<string, number>)[e.key];
                const edge = ({ Home: LEAST, End: 100 } as Record<string, number>)[e.key];
                if (done || (!step && edge === undefined)) return;
                e.preventDefault();
                e.stopPropagation();
                change(edge ?? length + step);
              }}
            >
              <circle r="12" />
              <path d="M-3-4l-4 4 4 4M3-4l4 4-4 4" />
            </g>
            <text x="140" y="24" className="d-strong">{playing === "full" ? "The full string" : length === 50 ? "Half the string" : length === 100 ? "The full string" : `${length}% of the string`}</text>
            <text x="140" y="124">Same string, pulled just as tight</text>
          </svg>
        </div>
        <Words
          kind="First, a whoa fact"
          light={done ? "Half the string." : "Shorten the string."}
          bold={done ? "Same note, higher." : "What happens?"}
          detail={done ? "This works on any string. Make it half as long and it shakes twice as fast, so you hear the same note, only higher." : "Drag the end, then play the notes."}
        >
          <div className="actions">
            {done ? <button ref={start} className="button solid" onClick={() => { stop(); onDone(); }}>{next}</button> : <button className="button solid" data-start onClick={reveal}>Show me</button>}
            <button className="button glass" onClick={play}>{playing ? "Stop" : "Play the notes"}</button>
            {done && <WhyButton why={WHY} className="button glass" />}
          </div>
          {(!done || soundError) && <p className="note" role={soundError ? "alert" : undefined}>{soundError || "Plays a sound: the full string, then yours"}</p>}
        </Words>
        {!done && <button className="skip" onClick={() => { stop(); onDone(); }}>Skip</button>}
      </Explained>
    </motion.div>
  );
}
