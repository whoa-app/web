"use client";

import Image from "next/image";
import Link from "next/link";
import type { Preview } from "@/components/demo/days";
import { buttonVariants } from "@/components/ui/button";
import { current, longDate, nearDate, useDate } from "@/lib/today";
import { cn } from "cn";

/** Every day so far, newest first, with the next one waiting at the top. */
export function Timeline({ days }: { days: Preview[] }) {
  const date = useDate();
  const newest = [...days].sort((a, b) => b.date.localeCompare(a.date));
  const next = date ? newest.findLast((d) => d.date > date) : undefined;
  const now = date ? current(days, date).day : undefined;
  const shown = date ? newest.filter((d) => d === next || d === now || d.date <= date) : newest;

  return (
    <ol className="days" data-wait={!date || undefined}>
      {shown.map((d) => {
        const state = d === now ? "now" : d === next ? "next" : "past";
        const near = date && nearDate(d.date, date);
        const full = longDate(d.date, near ? d.date : (date ?? undefined));
        const row = (
          <>
            <span className="days-pic">
              <Image src={d.cover} alt="" fill sizes={state === "now" ? "(min-width: 48rem) 34rem, 85vw" : "7rem"} />
            </span>
            <span className="days-words">
              <span className="days-when">
                {near && <b>{near}</b>} <span>{full}</span>
              </span>
              <span className="days-theme">{d.theme}</span>
              {state === "next" && <span className="days-note">{near ? "Opens at midnight" : "Opens soon"}</span>}
              {state === "now" && <span className={cn(buttonVariants({ variant: "cream", size: "xl", className: "mt-5" }))}>Try it</span>}
            </span>
          </>
        );
        return (
          <li key={d.id} data-state={state}>
            {state === "next" ? (
              <div className="days-row">{row}</div>
            ) : (
              <Link href={`/${d.id}`} className="days-row">
                {row}
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}
