"use client";

import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Words } from "@/components/demo/card-body";
import type { Why } from "@/components/demo/day";
import { Explained, WhyButton } from "@/components/demo/why";

type Props = { active: boolean; calm: boolean; next: string; onDone: () => void };

const WHY: Why = {
  ask: "Why does half sound higher?",
  diagram: "musicString",
  lines: [
    "A plucked string moves back and forth. Faster movement makes a higher note.",
    "Keep its thickness and pull the same. Half the length vibrates twice as fast.",
    "That gives the same note one octave higher, like two Cs on a piano.",
    "Half the string. Twice the vibration.",
  ],
};

export function StringOpening({ active, calm, next, onDone }: Props) {
  const [length, setLength] = useState(100);
  const [done, setDone] = useState(false);
  const [touched, setTouched] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [soundError, setSoundError] = useState("");
  const start = useRef<HTMLButtonElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const tones = useRef<{ tone: OscillatorNode; gain: GainNode }[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const session = useRef(0);

  const stop = useCallback(() => {
    session.current += 1;
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    tones.current.forEach(({ tone, gain }) => {
      const now = gain.context.currentTime;
      gain.gain.cancelAndHoldAtTime(now);
      gain.gain.linearRampToValueAtTime(0, now + 0.03);
      tone.stop(now + 0.035);
    });
    tones.current = [];
    setPlaying(false);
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
    setPlaying(true);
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
      timer.current = setTimeout(stop, 1550);
    }).catch((error: unknown) => {
      stop();
      setSoundError("Sound could not start. You can still see the change.");
      console.error("Music opening audio could not start", error);
    });
  };

  const reveal = () => {
    stop();
    setTouched(true);
    setLength(50);
    setDone(true);
  };
  const end = 20 + length * 2.4;

  return (
    <motion.div className="fact music-string" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Explained here={active} calm={calm} onOpen={stop}>
        <div className="string-instrument">
          <svg className="diagram" viewBox="0 0 280 135" role="img" aria-label={`A string at ${length}% of its full length. The pull and thickness stay the same.`} data-playing={playing && !calm ? "" : undefined}>
            <path className="d-line" d="M20 48V90M260 48V90" />
            <path className="d-dash" d="M20 69H260" strokeOpacity=".45" />
            <path className="d-red string-note" d={`M20 69Q${(20 + end) / 2} ${playing ? 57 : 69} ${end} 69`} />
            <motion.g animate={!calm && !touched && active ? { x: [0, -12, 0] } : { x: 0 }} transition={{ delay: 1.2, duration: 1.1 }}>
              <circle className="d-hot-fill" cx={end} cy="69" r="7" />
            </motion.g>
            <text x="140" y="26" className="d-strong">{length}% of the string</text>
            <text x="140" y="122">{done ? "Same pull · same thickness" : "Slide the end below"}</text>
          </svg>
          <input
            type="range"
            min="25"
            max="100"
            value={length}
            disabled={done}
            aria-label="Length of the vibrating string"
            aria-valuetext={`${length}% of the full length`}
            onPointerDown={() => setTouched(true)}
            onKeyDown={(e) => {
              e.stopPropagation();
              setTouched(true);
            }}
            onChange={(e) => {
              stop();
              setTouched(true);
              setLength(Number(e.target.value));
            }}
          />
        </div>
        <Words
          kind="First, a whoa fact"
          light={done ? "Half the string." : "Shorten the string."}
          bold={done ? "An octave up." : "What happens?"}
          detail={done ? "It vibrates twice as fast. Compare the full string with half." : "Drag the end. Compare the full string with yours."}
        >
          <div className="actions">
            {done ? <button ref={start} className="button solid" onClick={() => { stop(); onDone(); }}>{next}</button> : <button className="button solid" data-start onClick={reveal}>Show me</button>}
            <button className="button glass" onClick={play}>{playing ? "Stop" : "Play the notes"}</button>
            {done && <WhyButton why={WHY} className="button glass" />}
          </div>
          <p className="note" role={soundError ? "alert" : undefined}>{soundError || "Sound on · Full string, then yours."}</p>
        </Words>
        {!done && <button className="skip" onClick={() => { stop(); onDone(); }}>Skip</button>}
      </Explained>
    </motion.div>
  );
}
