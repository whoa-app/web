"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { eyeBus } from "@/lib/eye-bus";
import { useStill } from "@/lib/still";

const MOST = 60;
/** The type cards on the wall that give up their place. */
const PLACES = [3, 7, 19];

/** The visitor's words as one of the eye's cards. */
function card(text: string, family: string) {
  const c = document.createElement("canvas");
  [c.width, c.height] = [320, 480];
  const g = c.getContext("2d")!;
  g.fillStyle = "#f6f1ea";
  g.fillRect(0, 0, 320, 480);
  g.fillStyle = "#0a0908";
  g.textBaseline = "top";
  // the largest size that fits
  for (let size = 96; size >= 22; size -= 2) {
    g.font = `600 ${size}px ${family}`;
    const lines: string[] = [];
    for (const word of text.split(/\s+/)) {
      const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
      if (lines.length && g.measureText(longer).width <= 268) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    const fits = lines.every((l) => g.measureText(l).width <= 268) && lines.length * size * 0.98 <= 380;
    if (!fits && size > 22) continue;
    lines.forEach((l, i) => g.fillText(l, 26, (480 - lines.length * size * 0.98) / 2 + i * size * 0.98, 268));
    break;
  }
  return c;
}

/** The part of each day that's yours: one line, which goes into the eye. It never leaves the page. */
export function Yours({ children }: { children: React.ReactNode }) {
  const id = useId();
  const still = useStill();
  const form = useRef<HTMLFormElement>(null);
  const [text, setText] = useState("");
  const [sent, setSent] = useState("");
  const [empty, setEmpty] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const line = text.trim();
    if (!line) {
      setEmpty(true);
      form.current!.querySelector("textarea")!.focus();
      return;
    }
    const engine = eyeBus.current;
    (document.activeElement as HTMLElement)?.blur();
    engine?.setTiles(PLACES, card(line, getComputedStyle(form.current!).fontFamily));
    setSent(engine ? "It’s in. Look for it below." : "That’s a good one.");
    if (!engine) return;
    setTimeout(() => {
      document.getElementById("join")!.scrollIntoView({ behavior: still ? "auto" : "smooth" });
      setTimeout(() => eyeBus.current?.wave(1.2, 1300), 900);
    }, 500);
  };

  return (
    <section className="wrap yours" data-quiet>
      {children}
      <form ref={form} onSubmit={submit} className="mt-10">
        <label htmlFor={id} className="sr-only">
          What last made you go whoa?
        </label>
        <textarea
          id={id}
          rows={2}
          maxLength={MOST}
          enterKeyHint="done"
          autoComplete="off"
          placeholder="Start with one line"
          className="yours-line display-md"
          value={text}
          aria-describedby={`${id}-note`}
          aria-invalid={empty}
          onChange={(e) => {
            setText(e.target.value.replace(/\n/g, " "));
            setEmpty(false);
            setSent("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              form.current!.requestSubmit();
            }
          }}
        />
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button type="submit" variant="cream" size="xl">
            Put it in the eye
          </Button>
          <p id={`${id}-note`} role="status" className="text-sm text-muted-foreground">
            {empty ? "Write something first." : sent || "It stays on this page. Nothing is sent."}
          </p>
        </div>
      </form>
    </section>
  );
}
