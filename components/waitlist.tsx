"use client";

import { createContext, useContext, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LiveEye } from "@/components/live-eye";
import { eyeBus } from "@/lib/eye-bus";
import { EMAIL } from "@/lib/email";
import { joinWaitlist } from "@/lib/join-waitlist";
import { cn } from "@/lib/utils";

const Joined = createContext<{ email: string | null; setEmail: (e: string | null) => void }>({ email: null, setEmail: () => {} });

/** Both forms on the page share this, so joining in one shows in the other. */
export function WaitlistProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  return <Joined.Provider value={{ email, setEmail }}>{children}</Joined.Provider>;
}

export function WaitlistForm({ className }: { className?: string }) {
  const { email: joined, setEmail: setJoined } = useContext(Joined);
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const mine = useRef(false);
  const busy = useRef(false);
  const id = useId();
  const still = useReducedMotion();

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy.current) return;
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setError(value ? "That email doesn’t look right." : "Enter your email to join.");
      input.current?.focus();
      return;
    }
    setError("");
    busy.current = true;
    setPending(true);
    try {
      await joinWaitlist(value);
      mine.current = true;
      setJoined(value);
      eyeBus.current?.wave(1.3, 1700);
    } catch {
      setError("That didn’t go through. Try again in a moment.");
      input.current?.focus({ preventScroll: true });
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  const swap = {
    initial: still ? { opacity: 0 } : { opacity: 0, scale: 0.96 },
    animate: { opacity: 1, scale: 1 },
    exit: still ? { opacity: 0 } : { opacity: 0, scale: 0.98 },
    transition: { duration: 0.24, ease: [0.23, 1, 0.32, 1] as const },
  };

  return (
    <div className={cn("w-full max-w-[27.5rem]", className)}>
      <AnimatePresence mode="wait" initial={false}>
        {joined ? (
          <motion.div
            key="done"
            ref={done}
            {...swap}
            tabIndex={-1}
            role="status"
            className="glass flex min-h-16 items-center gap-3.5 rounded-full py-2 pr-5 pl-2.5 text-left outline-none"
            onAnimationComplete={() => {
              if (!mine.current) return;
              mine.current = false;
              done.current?.focus({ preventScroll: true });
            }}
          >
            <LiveEye src="/eye/iris.webp" className="live-eye-ring size-11 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-base leading-tight font-medium">You&rsquo;re on the list.</span>
              <span className="mt-0.5 block truncate text-sm text-muted-foreground" title={joined}>
                {joined}
              </span>
            </span>
            <Button
              variant="link"
              className="-mr-1 h-11 px-2 text-sm font-normal text-muted-foreground pointer-fine:hover:text-foreground"
              onClick={() => {
                setEmail(joined);
                setJoined(null);
              }}
            >
              Change
            </Button>
          </motion.div>
        ) : (
          <motion.form key="form" {...swap} noValidate onSubmit={submit} aria-busy={pending}>
            <Label htmlFor={id} className="sr-only">
              Email
            </Label>
            <div className="field glass" data-invalid={error ? "" : undefined}>
              <Input
                ref={input}
                className="h-full flex-1 rounded-full border-0 bg-transparent px-4 text-[17px] shadow-none focus-visible:ring-0 aria-invalid:ring-0 md:text-[17px] dark:bg-transparent max-[22.5rem]:h-12 max-[22.5rem]:flex-none max-[22.5rem]:text-center"
                id={id}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="send"
                maxLength={254}
                placeholder="Your email"
                value={email}
                readOnly={pending}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : undefined}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
              />
              <Button type="submit" variant="cream" size="xl" className="h-full max-[22.5rem]:h-12 max-[22.5rem]:w-full" aria-disabled={pending}>
                {pending ? "Joining…" : "Join the waitlist"}
              </Button>
            </div>
            <p id={`${id}-error`} role="alert" className="field-error">
              {error}
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
